import type { Context } from "koishi";
import {
    HP分级,
    加载联军名称缓存,
    向地区绑定群推送,
    组织度分级,
    聚合军队面板,
} from "../军队与权限.js";
import { type Army, type Battle, 军队命令, 军队状态, 战报显示精确数值, 战斗状态 } from "../类型.js";
import { 同步地区归属列表 } from "../行军与移动.js";
import type { 军队本轮统计 } from "./判定与伤害.js";
import { 结算单场战斗 } from "./单场结算.js";

// ==================== 战报生成 ====================

function 格式化军队战况(统计: 军队本轮统计): string {
    const { 军队 } = 统计;
    if (战报显示精确数值) {
        return `■ ${军队.名称}：组织度 ${(军队.当前组织度比例 * 100).toFixed(0)}% / HP ${(军队.当前HP比例 * 100).toFixed(0)}%`;
    }
    return `■ ${军队.名称}：${组织度分级(军队.当前组织度比例)} / ${HP分级(军队.当前HP比例)}`;
}

export async function 推送战报(
    ctx: Context,
    战斗: Battle,
    攻方: 军队本轮统计[],
    守方: 军队本轮统计[],
    事件列表: string[],
    是否终局: boolean,
): Promise<void> {
    const 名称缓存 = await 加载联军名称缓存(ctx, [战斗.进攻方联军编号, 战斗.防守方联军编号]);
    const 攻方名称 = 名称缓存.get(战斗.进攻方联军编号);
    const 守方名称 = 名称缓存.get(战斗.防守方联军编号);

    const 文本行: string[] = [
        `【战报】${战斗.地区编号}地区 第${战斗.回合数}回合${是否终局 ? "（终局）" : ""}`,
        `进攻方：${攻方名称} | 防守方：${守方名称}`,
        ...攻方.map(格式化军队战况),
        ...守方.map(格式化军队战况),
        ...事件列表,
    ];
    const 文本 = 文本行.join("\n");

    await 向地区绑定群推送(ctx, 战斗.地区编号, 文本);

    const 联军列表 = await ctx.database.get("征战联军表", {
        联军编号: { $in: [战斗.进攻方联军编号, 战斗.防守方联军编号] },
    });
    for (const 联军 of 联军列表) {
        if (联军.联军首都 && 联军.联军首都 !== 战斗.地区编号) {
            await 向地区绑定群推送(ctx, 联军.联军首都, 文本);
        }
    }
}

// ==================== 战斗结束 ====================

export async function 结束战斗(
    ctx: Context,
    战斗: Battle,
    攻方剩余: (Army | 军队本轮统计)[],
    守方剩余: (Army | 军队本轮统计)[],
    事件列表: string[],
): Promise<void> {
    const 取军队 = (item: Army | 军队本轮统计): Army => ("军队" in item ? item.军队 : item);

    let 结果: string;
    if (攻方剩余.length > 0 && 守方剩余.length === 0) {
        结果 = "进攻方胜";
    } else if (守方剩余.length > 0 && 攻方剩余.length === 0) {
        结果 = "防守方胜";
    } else {
        结果 = "双方同归于尽";
    }

    await ctx.database.set(
        "征战战斗表",
        { id: 战斗.id },
        {
            回合数: 战斗.回合数,
            状态: 战斗状态.已结束,
            结束时间: new Date().toISOString(),
            结果,
        },
    );

    const 剩余参战军队 = await ctx.database.get("征战军队表", {
        当前战斗编号: 战斗.id,
    });
    const 脱战时刻 = new Date().toISOString();
    await Promise.all(
        剩余参战军队.map((军队) =>
            ctx.database.set(
                "征战军队表",
                { id: 军队.id },
                {
                    状态: 军队状态.驻扎,
                    所在地区编号: 战斗.地区编号,
                    目标地区编号: null,
                    预计到达时间: null,
                    当前战斗编号: null,
                    战斗阵营: null,
                    当前HP比例: 1,
                    当前命令: 军队命令.正常,
                    命令下达者军衔: 0,
                    驻扎日期: 军队.驻扎日期 ?? 脱战时刻,
                },
            ),
        ),
    );

    if (结果 === "进攻方胜") {
        const [战区] = await ctx.database.get("征战地区表", {
            地区编号: 战斗.地区编号,
        });
        const 旧控制国 = 战区?.控制国家 ?? "";
        await ctx.database.set(
            "征战地区表",
            { 地区编号: 战斗.地区编号 },
            { 控制国家: 战斗.进攻方联军编号 },
        );
        await 同步地区归属列表(ctx, 战斗.地区编号, 战斗.进攻方联军编号, 旧控制国);
        事件列表.push(`🏴 ${战斗.地区编号}地区已易主`);
    }

    事件列表.push(`⚔️ 战斗结束：${结果}`);

    const 攻方统计 = 攻方剩余.map((item) => {
        const 军队 = 取军队(item);
        return {
            军队,
            面板: 聚合军队面板(军队),
            本轮组织度损失: 0,
            本轮HP损失: 0,
            本轮造成组织度伤害: 0,
        };
    });
    const 守方统计 = 守方剩余.map((item) => {
        const 军队 = 取军队(item);
        return {
            军队,
            面板: 聚合军队面板(军队),
            本轮组织度损失: 0,
            本轮HP损失: 0,
            本轮造成组织度伤害: 0,
        };
    });
    await 推送战报(ctx, 战斗, 攻方统计, 守方统计, 事件列表, true);
}

// ==================== 战斗结算入口 ====================

export async function 结算所有战斗(ctx: Context): Promise<void> {
    const 进行中战斗 = await ctx.database.get("征战战斗表", {
        状态: 战斗状态.进行中,
    });
    for (const 战斗 of 进行中战斗) {
        try {
            await 结算单场战斗(ctx, 战斗);
        } catch (error) {
            ctx.logger("战斗结算").error(
                `战斗 #${战斗.id} 结算失败：${error instanceof Error ? error.message : error}`,
            );
        }
    }
}
