import type { Context } from "koishi";
import { 尝试发送地区刷新信号塔通报 } from "#ctx/beacon";
import { 串行执行, 地区键 } from "#shared/串行队列";

export interface 地区工业刷新结果 {
    刷新工业地区数量: number;
    刷新炼钢空闲数量: number;
    刷新电解铝空闲数量: number;
}

export interface 每小时地区刷新结果 {
    工业结果: 地区工业刷新结果;
    地区报告已发送数量: number;
    地区报告发送失败数量: number;
}

async function 执行每小时地区工业刷新(ctx: Context): Promise<地区工业刷新结果> {
    const 地区列表 = await ctx.database.get("征战地区表", {});

    if (!地区列表.length) {
        return {
            刷新工业地区数量: 0,
            刷新炼钢空闲数量: 0,
            刷新电解铝空闲数量: 0,
        };
    }

    let 刷新工业地区数量 = 0;
    let 刷新炼钢空闲数量 = 0;
    let 刷新电解铝空闲数量 = 0;

    for (const { 地区编号 } of 地区列表) {
        // 逐地区在地区键内重读再写：防止「写回满额」覆盖并发炼钢/电解铝的占用扣减
        const 单区结果 = await 串行执行(地区键(地区编号), async () => {
            const [地区] = await ctx.database.get("征战地区表", { 地区编号 });
            if (!地区) return null;

            const 目标空闲炼钢厂 = 地区.炼钢厂数量 ?? 0;
            const 目标空闲电解铝厂 = 地区.电解铝厂数量 ?? 0;

            const 原空闲炼钢厂 = 地区.空闲的炼钢厂 ?? 0;
            const 原空闲电解铝厂 = 地区.空闲的电解铝厂 ?? 0;

            if (原空闲炼钢厂 === 目标空闲炼钢厂 && 原空闲电解铝厂 === 目标空闲电解铝厂) {
                return null;
            }

            await ctx.database.set(
                "征战地区表",
                { 地区编号 },
                {
                    空闲的炼钢厂: 目标空闲炼钢厂,
                    空闲的电解铝厂: 目标空闲电解铝厂,
                },
            );

            return {
                刷新炼钢空闲数量: Math.max(0, 目标空闲炼钢厂 - 原空闲炼钢厂),
                刷新电解铝空闲数量: Math.max(0, 目标空闲电解铝厂 - 原空闲电解铝厂),
            };
        });

        if (单区结果) {
            刷新工业地区数量 += 1;
            刷新炼钢空闲数量 += 单区结果.刷新炼钢空闲数量;
            刷新电解铝空闲数量 += 单区结果.刷新电解铝空闲数量;
        }
    }

    return {
        刷新工业地区数量,
        刷新炼钢空闲数量,
        刷新电解铝空闲数量,
    };
}

export async function 执行每小时地区刷新(ctx: Context): Promise<每小时地区刷新结果> {
    const [工业结果] = await Promise.all([执行每小时地区工业刷新(ctx)]);

    const 地区报告结果 = await 尝试发送地区刷新信号塔通报(ctx, {
        刷新工业地区数量: 工业结果.刷新工业地区数量,
        刷新炼钢空闲数量: 工业结果.刷新炼钢空闲数量,
        刷新电解铝空闲数量: 工业结果.刷新电解铝空闲数量,
    });

    return {
        工业结果,
        地区报告已发送数量: 地区报告结果?.已发送.length ?? 0,
        地区报告发送失败数量: 地区报告结果?.发送失败.length ?? 0,
    };
}
