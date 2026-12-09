import type { Context } from "koishi";
import { 尝试发送地区刷新信号塔通报 } from "#/信号塔";
import { 串行执行, 地区键, 服务事件中心, 玩家键, 确保服务记录, 获取今天日期 } from "#/共享";
import type { Player } from "#/玩家";

export interface 服务记录初始化结果 {
    created: boolean;
    今天: string;
}

export interface 每日签到重置结果 {
    是否执行: boolean;
    今天: string;
    重置玩家数量: number;
    原因?: string;
}

export interface 每时生产重置结果 {
    重置玩家数量: number;
}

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

export async function 初始化服务记录(ctx: Context): Promise<服务记录初始化结果> {
    const 今天 = 获取今天日期();
    const [服务记录] = await ctx.database.get("征战服务表", { id: "service" });

    if (服务记录) {
        return { created: false, 今天 };
    }

    await 确保服务记录(ctx, {
        上次重置签到日期: 今天,
        上次全服统计日期: 今天,
    });

    return { created: true, 今天 };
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

let 正在执行每日重置 = false;

export async function 执行每日签到重置(ctx: Context): Promise<每日签到重置结果> {
    if (正在执行每日重置) {
        return {
            是否执行: false,
            今天: "",
            重置玩家数量: 0,
            原因: "每日签到重置正在执行中",
        };
    }

    正在执行每日重置 = true;

    try {
        const { created, 今天 } = await 初始化服务记录(ctx);
        const [服务记录] = await ctx.database.get("征战服务表", {
            id: "service",
        });

        if (!服务记录) {
            return {
                是否执行: false,
                今天,
                重置玩家数量: 0,
                原因: "服务记录缺失",
            };
        }

        const 上次重置时间 = 服务记录.上次重置签到日期;
        const 需要执行 = created || !上次重置时间 || 今天 > 上次重置时间;

        if (!需要执行) {
            return {
                是否执行: false,
                今天,
                重置玩家数量: 0,
                原因: `今日已重置（上次重置日期：${上次重置时间}）`,
            };
        }

        const 玩家列表 = await ctx.database.get("征战玩家表", {});
        for (const { uid } of 玩家列表) {
            await 串行执行(玩家键(uid), () =>
                ctx.database.set(
                    "征战玩家表",
                    { uid },
                    { 今日是否签到: false, 工人招募限额: 1000 },
                ),
            );
        }
        await ctx.database.set("征战联军表", {}, { 当天扩军累计: 0 });

        if (!created) {
            await ctx.database.set("征战服务表", { id: "service" }, { 上次重置签到日期: 今天 });
        }

        服务事件中心.emit("重置与调度:每日签到重置完成", {
            日期: 今天,
            重置玩家数量: 玩家列表.length,
        });

        return {
            是否执行: true,
            今天,
            重置玩家数量: 玩家列表.length,
        };
    } finally {
        正在执行每日重置 = false;
    }
}

export async function 执行每时生产重置(ctx: Context): Promise<每时生产重置结果> {
    const logger = ctx.logger("文游服务");
    const 玩家列表 = await ctx.database.get("征战玩家表", {});

    for (const { uid } of 玩家列表) {
        await 串行执行(玩家键(uid), async () => {
            const [玩家] = await ctx.database.get("征战玩家表", { uid });
            if (!玩家) return;

            const 更新: Partial<Player> = { 小时是否生产: false };
            const 旧次数 = 玩家.生产次数 ?? 0;

            if (旧次数 < 8) {
                更新.生产次数 = 旧次数 + 1;
            }

            await ctx.database.set("征战玩家表", { uid }, 更新);
        });
    }

    logger.info("生产次数已重置");

    服务事件中心.emit("重置与调度:每时生产重置完成", {
        重置玩家数量: 玩家列表.length,
    });

    return {
        重置玩家数量: 玩家列表.length,
    };
}

export function 每日重置签到检查(ctx: Context) {
    ctx.cron("*/5 * * * *", () => {
        执行每日签到重置(ctx).catch((error) => {
            ctx.logger("每日重置签到").error(error);
        });
    });
}

export function 每小时重置生产(ctx: Context) {
    ctx.cron("0 * * * *", () => {
        执行每时生产重置(ctx).catch((error) => {
            ctx.logger("每时重置生产").error(error);
        });
    });
}

export function 每小时刷新地区(ctx: Context) {
    ctx.cron("0 * * * *", () => {
        执行每小时地区刷新(ctx).catch((error) => {
            ctx.logger("每时刷新地区").error(error);
        });
    });
}

export const 重置调度服务列表 = [每小时刷新地区, 每小时重置生产, 每日重置签到检查];
