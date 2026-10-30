// 军事调度服务（详见 军事系统.prompt.md 第 8 章）
// 每 5 分钟：移动到达轮询 → 敌对共存扫描 → 战斗结算一轮 → 组织度恢复
import type { Context } from "koishi";
import { 恢复组织度 } from "#ctx/military/domain/battle/恢复组织度";

import { 结算所有战斗 } from "#ctx/military/domain/battle/结算入口";
import { 军队状态, 战斗状态, 战斗阵营 } from "#ctx/military/domain/types/枚举";
import { 加载联军名称缓存, 向地区绑定群推送 } from "#ctx/military/domain/战报推送";
import { 取军队驻扎时间, 处理移动到达, 联军处于战争保护期 } from "#ctx/military/domain/移动到达";

let 正在执行军事轮次 = false;

/**
 * 敌对共存扫描：同地区存在互为敌对联军的驻扎军队且无进行中战斗时自动开战
 * （修复战斗结束后双方残部永久和平共存：开战原本只在行军到达时触发）
 * 守方取地区控制国（若在场），攻方取军队数最多的敌对联军，保持双边战斗模型
 */
async function 扫描敌对驻扎(ctx: Context): Promise<void> {
    const 驻扎军队 = await ctx.database.get("征战军队表", { 状态: 军队状态.驻扎 });

    const 按地区分组 = new Map<string, typeof 驻扎军队>();
    for (const 军队 of 驻扎军队) {
        if (!军队.所在地区编号) continue;
        if (!按地区分组.has(军队.所在地区编号)) 按地区分组.set(军队.所在地区编号, []);
        按地区分组.get(军队.所在地区编号)?.push(军队);
    }

    for (const [地区编号, 军队列表] of 按地区分组) {
        // 组织度见底的军队暂不参战（战后残部留出恢复窗口）
        const 可参战军队 = 军队列表.filter((军队) => (军队.当前组织度比例 ?? 0) > 0.05);
        const 联军集合 = Array.from(new Set(可参战军队.map((军队) => 军队.所属联军编号)));
        if (联军集合.length < 2) continue;

        const [现存战斗] = await ctx.database.get("征战战斗表", {
            地区编号,
            状态: 战斗状态.进行中,
        });
        if (现存战斗) continue;

        const [地区] = await ctx.database.get("征战地区表", { 地区编号 });
        const 控制国家 = 地区?.控制国家?.trim();
        let 防守方联军编号: string;
        if (控制国家 && 联军集合.includes(控制国家)) {
            防守方联军编号 = 控制国家;
        } else {
            防守方联军编号 = 可参战军队.reduce((最早, 军队) =>
                取军队驻扎时间(军队) < 取军队驻扎时间(最早) ? 军队 : 最早,
            )!.所属联军编号;
        }

        const 守方 = 可参战军队.filter((军队) => 军队.所属联军编号 === 防守方联军编号);
        if (守方.length === 0) continue;
        if (await 联军处于战争保护期(ctx, 防守方联军编号)) continue;

        const 攻方联军计数 = new Map<string, number>();
        for (const 军队 of 可参战军队) {
            if (军队.所属联军编号 === 防守方联军编号) continue;
            const 当前 = 攻方联军计数.get(军队.所属联军编号) ?? 0;
            攻方联军计数.set(军队.所属联军编号, 当前 + 1);
        }
        if (攻方联军计数.size === 0) continue;

        const 进攻方联军编号 = [...攻方联军计数.entries()].sort((a, b) => b[1] - a[1])[0]![0];
        const 攻方 = 可参战军队.filter((军队) => 军队.所属联军编号 === 进攻方联军编号);

        const 战斗 = await ctx.database.create("征战战斗表", {
            地区编号,
            进攻方联军编号,
            防守方联军编号,
            回合数: 0,
            状态: 战斗状态.进行中,
            开始时间: new Date().toISOString(),
            结束时间: null,
            结果: null,
        });

        await Promise.all(
            [...守方, ...攻方].map((军队) =>
                ctx.database.set(
                    "征战军队表",
                    { id: 军队.id },
                    {
                        状态: 军队状态.战斗中,
                        当前战斗编号: 战斗.id,
                        战斗阵营:
                            军队.所属联军编号 === 防守方联军编号 ? 战斗阵营.防守 : 战斗阵营.进攻,
                    },
                ),
            ),
        );

        const 名称缓存 = await 加载联军名称缓存(ctx, [进攻方联军编号, 防守方联军编号]);
        await 向地区绑定群推送(
            ctx,
            地区编号,
            [
                `【战报】${地区编号}地区 敌对驻军冲突爆发！`,
                `进攻方：${名称缓存.get(进攻方联军编号)}`,
                `防守方：${名称缓存.get(防守方联军编号)}`,
            ].join("\n"),
        );
    }
}

async function 执行军事轮次(ctx: Context): Promise<void> {
    // 互斥锁：结算超载时避免下一轮 cron 双跑同一战斗（双倍战损）
    if (正在执行军事轮次) {
        ctx.logger("军事调度").warn("上一轮军事结算尚未完成，跳过本轮调度");
        return;
    }
    正在执行军事轮次 = true;
    try {
        await 处理移动到达(ctx);
        await 扫描敌对驻扎(ctx);
        await 结算所有战斗(ctx);
        await 恢复组织度(ctx);
    } finally {
        正在执行军事轮次 = false;
    }
}

export function 军事战斗调度(ctx: Context) {
    ctx.cron("*/5 * * * *", () => {
        执行军事轮次(ctx).catch((error) => {
            ctx.logger("军事调度").error(error);
        });
    });
}
