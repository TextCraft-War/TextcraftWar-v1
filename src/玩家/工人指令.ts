import type { Context } from "koishi";
import { 格式化 } from "#/共享";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#/共享/i18n";
import { 玩家检查 } from "./查询与守卫.js";

export function 召回工人(ctx: Context) {
    ctx.command("召回工人 <数量:number> ")
        .alias("召回")
        .action(async ({ session }, 数量) => {
            try {
                const { id, username, 用户资料 } = await 玩家检查(ctx, session);

                if (!数量 || 数量 <= 0 || !Number.isInteger(数量)) {
                    return 取文案(session, "textwar.player.worker.recall.invalid-count");
                }

                if (数量 > 用户资料.休假工人) {
                    return 取文案(session, "textwar.player.worker.recall.workers-short", {
                        have: 格式化(用户资料.休假工人),
                        count: 格式化(数量),
                    });
                }

                if (用户资料.小时是否生产 === false) {
                    return 取文案(session, "textwar.player.worker.recall.not-produced");
                }

                const 新工人数 = 用户资料.工人 + 数量;
                const 新休假工人数 = 用户资料.休假工人 - 数量;

                await ctx.database.set(
                    "征战玩家表",
                    { id },
                    {
                        工人: 新工人数,
                        休假工人: 新休假工人数,
                    },
                );

                return 取文案(session, "textwar.player.worker.recall.reply", {
                    user: username,
                    old: 格式化(用户资料.休假工人),
                    new: 格式化(新休假工人数),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 工人休假(ctx: Context) {
    ctx.command("工人休假 <数量:number>").action(async ({ session }, 数量) => {
        try {
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            if (!数量 || 数量 <= 0 || !Number.isInteger(数量)) {
                return 取文案(session, "textwar.player.worker.vacation.invalid-count");
            }

            if (数量 > 用户资料.工人) {
                return 取文案(session, "textwar.player.worker.vacation.workers-short", {
                    have: 格式化(用户资料.工人),
                    count: 格式化(数量),
                });
            }

            if (用户资料.小时是否生产 === true) {
                return 取文案(session, "textwar.player.worker.vacation.already-produced");
            }

            const 新工人数 = 用户资料.工人 - 数量;
            const 总工人数 = 用户资料.工人 + 用户资料.地下工人 + 用户资料.休假工人;
            const 新休假工人数 = 用户资料.休假工人 + 数量;
            const 未休假工人数 = 用户资料.工人 + 用户资料.地下工人;

            const 总休假比值 = Math.min(100, (新休假工人数 / 总工人数) * 100);
            const 新休假比值 = Math.min(100, (数量 / 未休假工人数) * 100);
            const 稳定度提升 = Math.floor(新休假比值 * 10) / 100;
            const 新稳定度 = Math.min(100, 用户资料.稳定度 + 稳定度提升);

            await ctx.database.set(
                "征战玩家表",
                { id },
                {
                    工人: 新工人数,
                    休假工人: 新休假工人数,
                    稳定度: 新稳定度,
                },
            );

            return 带横幅回复(session, "textwar.player.worker.vacation.reply", {
                user: username,
                oldWorkers: 格式化(用户资料.工人),
                newWorkers: 格式化(新工人数),
                oldVacation: 格式化(用户资料.休假工人),
                newVacation: 格式化(新休假工人数),
                oldStability: 用户资料.稳定度.toFixed(2),
                newStability: 新稳定度.toFixed(2),
                ratio: 总休假比值.toFixed(2),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 招募工人(ctx: Context) {
    ctx.command("招募工人 <数量:number>").action(async ({ session }, 数量) => {
        try {
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);
            const [全球数据] = await ctx.database.get("征战全球数据表", {
                id: "global",
            });
            if (!全球数据) {
                return 取文案(session, "textwar.player.worker.hire.data-missing");
            }

            if (!数量) {
                return `\n${带横幅回复(session, "textwar.player.worker.hire.usage", {
                    user: username,
                })}`;
            }

            if (数量 <= 0 || !Number.isInteger(数量)) {
                return 取文案(session, "textwar.player.worker.hire.invalid-count");
            }

            if (数量 > 用户资料.工人招募限额) {
                return 取文案(session, "textwar.player.worker.hire.over-limit");
            }

            if (数量 > 全球数据.全球劳动力市场) {
                return 取文案(session, "textwar.player.worker.hire.market-short");
            }

            const 花费 = 数量 * 全球数据.全球平均工资 * 6;
            if (花费 > 用户资料.生活资料) {
                return 取文案(session, "textwar.player.worker.hire.supplies-short");
            }

            const 新生活资料 = 用户资料.生活资料 - 花费;
            const 新工人数量 = 用户资料.工人 + 数量;
            const 新招募限额 = 用户资料.工人招募限额 - 数量;
            const 新全球劳动力市场 = 全球数据.全球劳动力市场 - 数量;

            await ctx.database.set(
                "征战玩家表",
                { id },
                {
                    生活资料: 新生活资料,
                    工人: 新工人数量,
                    工人招募限额: 新招募限额,
                },
            );
            await ctx.database.set(
                "征战全球数据表",
                { id: "global" },
                {
                    全球劳动力市场: 新全球劳动力市场,
                },
            );

            return 带横幅回复(session, "textwar.player.worker.hire.reply", {
                user: username,
                oldWorkers: 格式化(用户资料.工人),
                newWorkers: 格式化(新工人数量),
                oldLimit: 格式化(用户资料.工人招募限额),
                newLimit: 格式化(新招募限额),
                oldSupplies: 格式化(用户资料.生活资料),
                newSupplies: 格式化(新生活资料),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 查看全球劳动力市场(ctx: Context) {
    ctx.command("查看全球劳动力市场")
        .alias("全球劳动力市场")
        .alias("劳动力市场")
        .alias("人才市场")
        .action(async ({ session }) => {
            try {
                await 玩家检查(ctx, session);

                const [全球数据] = await ctx.database.get("征战全球数据表", {
                    id: "global",
                });
                const 全球劳动力 = 全球数据?.全球劳动力市场 ?? 0;

                return 取文案(session, "textwar.player.worker.market.reply", {
                    workers: 格式化(全球劳动力),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 设置工资(ctx: Context) {
    ctx.command("设置工资 <工资:number>").action(async ({ session }, 工资) => {
        try {
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            if (工资 === undefined || 工资 === null) {
                return 取文案(session, "textwar.player.worker.wage.missing-value");
            }

            if (!Number.isInteger(工资)) {
                return 取文案(session, "textwar.player.worker.wage.not-integer");
            }

            if (工资 < 0 || 工资 > 用户资料.生产技术) {
                return 取文案(session, "textwar.player.worker.wage.out-of-range", {
                    user: username,
                    max: 用户资料.生产技术,
                    value: 工资,
                });
            }

            await ctx.database.set(
                "征战玩家表",
                { id },
                {
                    工人工资: 工资,
                },
            );

            const 最低工资 = Math.floor(用户资料.生产技术 / 2);
            const 工资状态 =
                工资 >= 最低工资
                    ? 取文案(session, "textwar.player.worker.wage.stable")
                    : 取文案(session, "textwar.player.worker.wage.unstable");

            return 取文案(session, "textwar.player.worker.wage.reply", {
                user: username,
                wage: 工资,
                min: 最低工资,
                status: 工资状态,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export const 工人指令 = [招募工人, 设置工资, 查看全球劳动力市场, 工人休假, 召回工人];
