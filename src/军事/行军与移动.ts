import type { Context } from "koishi";
import {
    type Region,
    type RegionTerra,
    TerrainType,
    切比雪夫网格距离,
    解析地区编号,
    计算真实距离,
} from "#/地区";
import { 计算地貌速度修正, 计算行军地形修正 } from "./军队与权限.js";
import { 加载联军名称缓存, 向地区绑定群推送 } from "./战报与调度.js";
import {
    type Army,
    type Battle,
    两栖乘员占比要求,
    军队命令,
    军队状态,
    战斗状态,
    战斗阵营,
    时间倍率,
    水域进入占比阈值,
} from "./类型.js";
import { 陆军装备属性表 } from "./装备属性表.js";

// ==================== 行军计算 ====================

const 海洋地形列表: TerrainType[] = [
    TerrainType.浅海,
    TerrainType.中海,
    TerrainType.深海,
    TerrainType.超深海,
];

/** 进军校验：返回 null 表示可通行，否则返回拒绝原因 */
export function 校验进军目标(参数: {
    军队: Pick<Army, "列车炮" | "两栖坦克" | "两栖装甲运兵车" | "士兵数量">;
    出发地区: Pick<Region, "地区编号" | "栅格X" | "栅格Y" | "地区地形">;
    目标地区: Pick<Region, "地区编号" | "栅格X" | "栅格Y" | "地区地形">;
    目标地貌: Pick<RegionTerra, "水域">;
}): string | null {
    const { 军队, 出发地区, 目标地区, 目标地貌 } = 参数;

    const 坐标A = 解析地区编号(出发地区.地区编号);
    const 坐标B = 解析地区编号(目标地区.地区编号);
    if (切比雪夫网格距离(坐标A, 坐标B) !== 1) {
        return "目标地区不与所在地区相邻，无法进军";
    }

    if (海洋地形列表.includes(目标地区.地区地形)) {
        return "目标地区为海洋，陆军无法进入";
    }

    const 水域比例 = 目标地貌.水域 / 100;
    if (水域比例 > 水域进入占比阈值) {
        const 两栖乘员 =
            军队.两栖坦克 * 陆军装备属性表.两栖坦克.乘员数 +
            军队.两栖装甲运兵车 * 陆军装备属性表.两栖装甲运兵车.乘员数;
        const 占比 = 军队.士兵数量 > 0 ? 两栖乘员 / 军队.士兵数量 : 0;
        if (占比 < 两栖乘员占比要求) {
            return `目标地区水域占比过高（${目标地貌.水域.toFixed(2)}%），需要两栖装备乘员占比 ≥ ${两栖乘员占比要求 * 100}%（当前 ${(占比 * 100).toFixed(1)}%）`;
        }
    }

    return null;
}

/** 计算行军所需现实毫秒数 */
export function 计算行军毫秒数(参数: {
    基础速度: number;
    出发地区编号: string;
    目标地区编号: string;
    出发地形: TerrainType;
    目标地形: TerrainType;
    目标地貌: Pick<RegionTerra, "水域" | "雪地" | "草地" | "荒地" | "森林" | "城镇">;
}): number {
    const { 基础速度, 出发地区编号, 目标地区编号, 出发地形, 目标地形, 目标地貌 } = 参数;

    const 路程 = 计算真实距离(出发地区编号, 目标地区编号);
    const 地形修正 = 计算行军地形修正(出发地形, 目标地形);
    const 地貌修正 = 计算地貌速度修正(目标地貌);
    const 修正速度 = 基础速度 * 地形修正 * 地貌修正;

    if (修正速度 <= 0) {
        throw new Error("修正速度为 0，无法行军（请检查地形地貌修正配置）");
    }

    const 游戏小时 = 路程 / 修正速度;
    const 现实分钟 = (游戏小时 * 60) / 时间倍率;
    return 现实分钟 * 60 * 1000;
}

/** 撤退目的地选择：相邻友方地区（优先本国控制，其次无主地区） */
export function 选择撤退目的地(参数: {
    当前地区编号: string;
    所属联军编号: string;
    相邻地区列表: Pick<Region, "地区编号" | "地区地形" | "控制国家">[];
}): string | null {
    const { 所属联军编号, 相邻地区列表 } = 参数;
    const 陆地相邻 = 相邻地区列表.filter((地区) => !海洋地形列表.includes(地区.地区地形));

    const 本国控制 = 陆地相邻.filter((地区) => 地区.控制国家 === 所属联军编号);
    if (本国控制.length > 0) {
        return 本国控制[Math.floor(Math.random() * 本国控制.length)]!.地区编号;
    }

    const 无主地区 = 陆地相邻.filter((地区) => !地区.控制国家);
    if (无主地区.length > 0) {
        return 无主地区[Math.floor(Math.random() * 无主地区.length)]!.地区编号;
    }

    return null;
}

// ==================== 移动到达处理 ====================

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

/** 地区易主时同步新旧控制联军的 联军地区列表 */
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

/** 守方回退比较依据：优先取驻扎日期，存量军队未写入时回退建立日期 */
export function 取军队驻扎时间(军队: Army): string {
    return 军队.驻扎日期 ?? 军队.建立日期;
}

async function 处理单支军队到达(ctx: Context, 军队: Army, 目标地区编号: string): Promise<void> {
    const 驻扎时刻 = new Date().toISOString();
    const 基础更新 = {
        所在地区编号: 目标地区编号,
        目标地区编号: null,
        预计到达时间: null,
    };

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
        }
        return;
    }

    const [现存战斗] = await ctx.database.get("征战战斗表", {
        地区编号: 目标地区编号,
        状态: 战斗状态.进行中,
    });

    if (现存战斗) {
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

    const 敌军联军集合 = Array.from(new Set(敌军.map((item) => item.所属联军编号)));
    const 地区控制国 = 目标地区?.控制国家?.trim();
    const 防守方联军编号 =
        地区控制国 && 敌军联军集合.includes(地区控制国)
            ? 地区控制国
            : 敌军.reduce((最早, item) =>
                  取军队驻扎时间(item) < 取军队驻扎时间(最早) ? item : 最早,
              )!.所属联军编号;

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
