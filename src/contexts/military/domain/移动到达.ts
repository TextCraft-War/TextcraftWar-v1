// 移动到达处理（详见 军事系统.prompt.md 5.4）
// 每 5 分钟轮询：到达无敌军 → 驻扎；到达有敌军 → 创建/加入战斗；撤退到达 → 驻扎
import type { Context } from "koishi";
import type { Army, Battle } from "#ctx/military/domain/types/数据类型";

import { 军队命令, 军队状态, 战斗状态, 战斗阵营 } from "#ctx/military/domain/types/枚举";

import { 加载联军名称缓存, 向地区绑定群推送 } from "#ctx/military/domain/战报推送";

/** 战争保护期判定：联军全体成员均处于注册保护期内时，不对其开启战端 */
export async function 联军处于战争保护期(ctx: Context, 联军编号: string): Promise<boolean> {
    if (!联军编号) return false;
    const [联军资料] = await ctx.database.get("征战联军表", { 联军编号 });
    if (!联军资料) return false;

    const 成员UID列表 = Object.keys(联军资料.联军成员列表 ?? {});
    if (成员UID列表.length === 0) return false;

    const 成员档案列表 = await ctx.database.get("征战玩家表", { uid: { $in: 成员UID列表 } });
    if (成员档案列表.length === 0) return false;

    const 现在 = Date.now();
    return 成员档案列表.every((档案) => (档案.战争保护期 ?? 0) > 现在);
}

/** 地区易主时同步新旧控制联军的 联军地区列表（绑定群聊/地区改名/地区列表指令的判权依据） */
export async function 同步地区归属列表(
    ctx: Context,
    地区编号: string,
    新联军编号: string,
    旧联军编号: string,
): Promise<void> {
    const 相关联军 = Array.from(new Set([新联军编号, 旧联军编号].filter(Boolean)));
    await Promise.all(
        相关联军.map(async (编号) => {
            const [联军] = await ctx.database.get("征战联军表", { 联军编号: 编号 });
            if (!联军) return;

            const 原列表 = 联军.联军地区列表 ?? [];
            const 新列表 =
                编号 === 新联军编号
                    ? Array.from(new Set([...原列表, 地区编号]))
                    : 原列表.filter((项) => 项 !== 地区编号);
            if (新列表.length === 原列表.length && 新列表.join(",") === 原列表.join(",")) return;

            await ctx.database.set("征战联军表", { 联军编号: 编号 }, { 联军地区列表: 新列表 });
        }),
    );
}

/** 守方回退比较依据：优先取驻扎日期（进驻当前地区的时间），存量军队未写入时回退建立日期 */
export function 取军队驻扎时间(军队: Army): string {
    return 军队.驻扎日期 ?? 军队.建立日期;
}

/** 军队到达目标地区后的入场处理（触发战斗或驻扎） */
async function 处理单支军队到达(ctx: Context, 军队: Army, 目标地区编号: string): Promise<void> {
    const 驻扎时刻 = new Date().toISOString();
    const 基础更新 = {
        所在地区编号: 目标地区编号,
        目标地区编号: null,
        预计到达时间: null,
    };

    // 撤退中到达友方地区 → 转驻扎
    if (军队.状态 === 军队状态.撤退中) {
        await ctx.database.set(
            "征战军队表",
            { id: 军队.id },
            {
                ...基础更新,
                状态: 军队状态.驻扎,
                当前命令: 军队命令.正常,
                命令下达者军衔: 0,
                驻扎日期: 驻扎时刻,
            },
        );
        return;
    }

    // 移动中到达：检查目标地区是否有他国军队（驻扎/战斗中均视为在场）
    const 在场军队 = await ctx.database.get("征战军队表", {
        所在地区编号: 目标地区编号,
    });
    const 敌军 = 在场军队.filter(
        (item) =>
            item.所属联军编号 !== 军队.所属联军编号 &&
            item.id !== 军队.id &&
            (item.状态 === 军队状态.驻扎 || item.状态 === 军队状态.战斗中),
    );

    const [目标地区] = await ctx.database.get("征战地区表", {
        地区编号: 目标地区编号,
    });

    // 无敌军 → 驻扎；无人防守的他国/无主地区直接占领（可调，第一阶段简化）
    if (敌军.length === 0) {
        await ctx.database.set(
            "征战军队表",
            { id: 军队.id },
            {
                ...基础更新,
                状态: 军队状态.驻扎,
                驻扎日期: 驻扎时刻,
            },
        );

        if (目标地区 && 目标地区.控制国家 !== 军队.所属联军编号) {
            await ctx.database.set(
                "征战地区表",
                { 地区编号: 目标地区编号 },
                { 控制国家: 军队.所属联军编号 },
            );
            await 同步地区归属列表(ctx, 目标地区编号, 军队.所属联军编号, 目标地区.控制国家 ?? "");
            // TODO(第二阶段): 占领通报（信号塔/战报推送）
        }
        return;
    }

    // 有敌军 → 触发战斗：查找该地区是否已有进行中战斗
    const [现存战斗] = await ctx.database.get("征战战斗表", {
        地区编号: 目标地区编号,
        状态: 战斗状态.进行中,
    });

    if (现存战斗) {
        // 只有交战双方联军可加入现存战斗；第三方就地驻扎（避免与敌国并肩作战的阵营错乱）
        if ([现存战斗.进攻方联军编号, 现存战斗.防守方联军编号].includes(军队.所属联军编号)) {
            const 阵营 =
                军队.所属联军编号 === 现存战斗.防守方联军编号 ? 战斗阵营.防守 : 战斗阵营.进攻;
            await ctx.database.set(
                "征战军队表",
                { id: 军队.id },
                {
                    ...基础更新,
                    状态: 军队状态.战斗中,
                    当前战斗编号: 现存战斗.id,
                    战斗阵营: 阵营,
                },
            );
        } else {
            await ctx.database.set(
                "征战军队表",
                { id: 军队.id },
                {
                    ...基础更新,
                    状态: 军队状态.驻扎,
                    驻扎日期: 驻扎时刻,
                },
            );
        }
        return;
    }

    // 创建新战斗：防守方优先取地区控制国（若在场），否则取驻扎最早的联军
    const 敌军联军集合 = Array.from(new Set(敌军.map((item) => item.所属联军编号)));
    const 地区控制国 = 目标地区?.控制国家?.trim();
    const 防守方联军编号 =
        地区控制国 && 敌军联军集合.includes(地区控制国)
            ? 地区控制国
            : 敌军.reduce((最早, item) =>
                  取军队驻扎时间(item) < 取军队驻扎时间(最早) ? item : 最早,
              )!.所属联军编号;

    // 战争保护期：新生联军不被开启战端（军队进驻但不交战）
    if (await 联军处于战争保护期(ctx, 防守方联军编号)) {
        await ctx.database.set(
            "征战军队表",
            { id: 军队.id },
            {
                ...基础更新,
                状态: 军队状态.驻扎,
                驻扎日期: 驻扎时刻,
            },
        );
        return;
    }

    const 战斗: Battle = await ctx.database.create("征战战斗表", {
        地区编号: 目标地区编号,
        进攻方联军编号: 军队.所属联军编号,
        防守方联军编号,
        回合数: 0,
        状态: 战斗状态.进行中,
        开始时间: new Date().toISOString(),
        结束时间: null,
        结果: null,
    });

    // 仅防守方联军的驻扎军队卷入战斗（异联军驻军不无差别并入防守侧）
    await Promise.all(
        敌军
            .filter((item) => item.状态 === 军队状态.驻扎 && item.所属联军编号 === 防守方联军编号)
            .map((item) =>
                ctx.database.set(
                    "征战军队表",
                    { id: item.id },
                    {
                        状态: 军队状态.战斗中,
                        当前战斗编号: 战斗.id,
                        战斗阵营: 战斗阵营.防守,
                    },
                ),
            ),
    );

    const 名称缓存 = await 加载联军名称缓存(ctx, [军队.所属联军编号, 防守方联军编号]);
    await 向地区绑定群推送(
        ctx,
        目标地区编号,
        [
            `【战报】${目标地区编号}地区 战斗打响！`,
            `进攻方：${名称缓存.get(军队.所属联军编号)}`,
            `防守方：${名称缓存.get(防守方联军编号)}`,
        ].join("\n"),
    );

    // 到达军队以进攻方入场
    await ctx.database.set(
        "征战军队表",
        { id: 军队.id },
        {
            ...基础更新,
            状态: 军队状态.战斗中,
            当前战斗编号: 战斗.id,
            战斗阵营: 战斗阵营.进攻,
        },
    );
}

/** 轮询所有到达的移动中/撤退中军队 */
export async function 处理移动到达(ctx: Context): Promise<void> {
    const 现在 = new Date().toISOString();
    const [移动中军队, 撤退中军队] = await Promise.all([
        ctx.database.get("征战军队表", { 状态: 军队状态.移动中 }),
        ctx.database.get("征战军队表", { 状态: 军队状态.撤退中 }),
    ]);
    const 候选军队 = [...移动中军队, ...撤退中军队];

    const 到达军队 = 候选军队.filter((军队) => 军队.预计到达时间 && 军队.预计到达时间 <= 现在);

    for (const 军队 of 到达军队) {
        if (!军队.目标地区编号) continue;
        try {
            await 处理单支军队到达(ctx, 军队, 军队.目标地区编号);
        } catch (error) {
            ctx.logger("移动到达").error(
                `军队 #${军队.id} 到达处理失败：${error instanceof Error ? error.message : error}`,
            );
        }
    }
}
