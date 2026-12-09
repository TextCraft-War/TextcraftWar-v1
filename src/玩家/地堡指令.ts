import type { Context } from "koishi";
import { 格式化, type 玩家完整资料 } from "#/共享";
import { 取文案, 指令错误转文本 } from "#/共享/i18n";
import { 更新玩家资料, 玩家检查 } from "./查询与守卫.js";
import type { Player, PlayerWarData } from "./类型.js";

interface 地堡配置 {
    name: string;
    投入字段: keyof PlayerWarData;
    完成字段: keyof PlayerWarData;
    需求生产力: number;
}

const 地堡库: Record<string, 地堡配置> = {
    地下工厂: {
        name: "地下工厂",
        投入字段: "地下工厂投入",
        完成字段: "是否有地下工厂",
        需求生产力: 20000000,
    },
    地下机库: {
        name: "地下机库",
        投入字段: "地下机库投入",
        完成字段: "是否有地下机库",
        需求生产力: 10000000,
    },
    地下弹药库: {
        name: "地下弹药库",
        投入字段: "地下弹药库投入",
        完成字段: "是否有地下弹药库",
        需求生产力: 2000000,
    },
};

interface 物资配置 {
    name: string;
    字段: keyof 玩家完整资料;
    地堡: keyof PlayerWarData;
    地下字段: keyof 玩家完整资料;
}

const 物资库: Record<string, 物资配置> = {
    侦察机: { name: "侦察机", 字段: "侦察机", 地堡: "是否有地下机库", 地下字段: "地下侦察机" },
    战斗机: { name: "战斗机", 字段: "战斗机", 地堡: "是否有地下机库", 地下字段: "地下战斗机" },
    预警机: { name: "预警机", 字段: "预警机", 地堡: "是否有地下机库", 地下字段: "地下预警机" },
    战术轰炸机: {
        name: "战术轰炸机",
        字段: "战术轰炸机",
        地堡: "是否有地下机库",
        地下字段: "地下战术轰炸机",
    },
    战略轰炸机: {
        name: "战略轰炸机",
        字段: "战略轰炸机",
        地堡: "是否有地下机库",
        地下字段: "地下战略轰炸机",
    },
    隐形轰炸机: {
        name: "隐形轰炸机",
        字段: "隐形轰炸机",
        地堡: "是否有地下机库",
        地下字段: "地下隐形轰炸机",
    },
    大型运输机: {
        name: "大型运输机",
        字段: "大型运输机",
        地堡: "是否有地下机库",
        地下字段: "地下大型运输机",
    },
    小型运输机: {
        name: "小型运输机",
        字段: "小型运输机",
        地堡: "是否有地下机库",
        地下字段: "地下小型运输机",
    },
    防空弹药: {
        name: "防空弹药",
        字段: "防空弹药",
        地堡: "是否有地下弹药库",
        地下字段: "地下防空弹药",
    },
    火箭弹: { name: "火箭弹", 字段: "火箭弹", 地堡: "是否有地下弹药库", 地下字段: "地下火箭弹" },
};

export function 修建地堡(ctx: Context) {
    ctx.command("修建地堡 <地堡类型>")
        .alias("建造地堡")
        .action(async ({ session }, 地堡类型) => {
            try {
                const { id, username, 用户资料 } = await 玩家检查(ctx, session);

                if (!地堡类型) {
                    return 取文案(session, "textwar.player.bunker.build.usage", {
                        types: Object.keys(地堡库).join("/"),
                    });
                }

                const 配置 = 地堡库[地堡类型];
                if (!配置) {
                    return 取文案(session, "textwar.player.bunker.build.not-found", {
                        types: Object.keys(地堡库).join("/"),
                    });
                }

                if (用户资料.生产次数 <= 0) {
                    return 取文案(session, "textwar.player.bunker.build.no-attempts");
                }

                if (用户资料[配置.完成字段] as boolean) {
                    return 取文案(session, "textwar.player.bunker.build.already-built", {
                        name: 配置.name,
                    });
                }

                const 已投入 = 用户资料[配置.投入字段] as number;
                const 当前生产力 = 用户资料.工人 * 用户资料.生产技术;
                const 工资 = 用户资料.工人 * 用户资料.工人工资;

                if (当前生产力 <= 0) {
                    return 取文案(session, "textwar.player.bunker.build.zero-productivity");
                }

                if (工资 > 用户资料.生活资料) {
                    return 取文案(session, "textwar.player.bunker.build.supplies-short");
                }

                const 剩余投入 = 配置.需求生产力 - 已投入;
                const 实际投入 = Math.min(当前生产力, 剩余投入);
                const 新投入 = 已投入 + 实际投入;
                const 进度百分比 = (新投入 / 配置.需求生产力) * 100;

                const 更新对象: Partial<Player & PlayerWarData> = {
                    [配置.投入字段]: 新投入,
                    生活资料: 用户资料.生活资料 - 工资,
                    生产次数: 用户资料.生产次数 - 1,
                };

                if (新投入 >= 配置.需求生产力) {
                    Object.assign(更新对象, { [配置.完成字段]: true });
                }

                await 更新玩家资料(ctx, id, 更新对象);

                const 完成提示 =
                    新投入 >= 配置.需求生产力
                        ? 取文案(session, "textwar.player.bunker.build.status-done")
                        : 取文案(session, "textwar.player.bunker.build.status-progress", {
                              percent: 进度百分比.toFixed(2),
                          });

                return 取文案(session, "textwar.player.bunker.build.reply", {
                    user: username,
                    name: 配置.name,
                    invested: 格式化(实际投入),
                    wage: 格式化(工资),
                    old: 格式化(已投入),
                    new: 格式化(新投入),
                    status: 完成提示,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 转移地堡物资(ctx: Context) {
    ctx.command("转入地面 <物资> <数量:number>").action(async ({ session }, 物资, 数量) => {
        try {
            const { id, 用户资料 } = await 玩家检查(ctx, session);

            if (!物资 || !数量) {
                return 取文案(session, "textwar.player.bunker.transfer.usage-ground", {
                    items: Object.keys(物资库).join("/"),
                });
            }

            if (数量 <= 0 || !Number.isInteger(数量)) {
                return 取文案(session, "textwar.player.bunker.transfer.invalid-count");
            }

            const 配置 = 物资库[物资];
            if (!配置) {
                return 取文案(session, "textwar.player.bunker.transfer.not-found", {
                    items: Object.keys(物资库).join("/"),
                });
            }

            const 地下数值 = 用户资料[配置.地下字段] as number;
            if (数量 > 地下数值) {
                return 取文案(session, "textwar.player.bunker.transfer.underground-short", {
                    name: 配置.name,
                    count: 格式化(地下数值),
                });
            }

            const 地面数值 = 用户资料[配置.字段] as number;

            await 更新玩家资料(ctx, id, {
                [配置.地下字段]: 地下数值 - 数量,
                [配置.字段]: 地面数值 + 数量,
            });

            return 取文案(session, "textwar.player.bunker.transfer.reply-ground", {
                name: 配置.name,
                old: 格式化(地面数值),
                new: 格式化(地面数值 + 数量),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });

    ctx.command("转入地下 <物资> <数量:number>").action(async ({ session }, 物资, 数量) => {
        try {
            const { id, 用户资料 } = await 玩家检查(ctx, session);

            if (!物资 || !数量) {
                return 取文案(session, "textwar.player.bunker.transfer.usage-underground", {
                    items: Object.keys(物资库).join("/"),
                });
            }

            if (数量 <= 0 || !Number.isInteger(数量)) {
                return 取文案(session, "textwar.player.bunker.transfer.invalid-count");
            }

            const 配置 = 物资库[物资];
            if (!配置) {
                return 取文案(session, "textwar.player.bunker.transfer.not-found", {
                    items: Object.keys(物资库).join("/"),
                });
            }

            if (!(用户资料[配置.地堡] as boolean)) {
                return 取文案(session, "textwar.player.bunker.transfer.bunker-not-built");
            }

            const 源数值 = 用户资料[配置.字段] as number;
            if (数量 > 源数值) {
                return 取文案(session, "textwar.player.bunker.transfer.ground-short", {
                    name: 配置.name,
                    count: 格式化(源数值),
                });
            }

            const 目标数值 = 用户资料[配置.地下字段] as number;

            await 更新玩家资料(ctx, id, {
                [配置.字段]: 源数值 - 数量,
                [配置.地下字段]: 目标数值 + 数量,
            });

            return 取文案(session, "textwar.player.bunker.transfer.reply-underground", {
                name: 配置.name,
                old: 格式化(源数值),
                new: 格式化(源数值 - 数量),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的地堡(ctx: Context) {
    ctx.command("我的地堡").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            const 工厂状态 = 用户资料.是否有地下工厂
                ? 取文案(session, "textwar.player.bunker.mine.built")
                : 取文案(session, "textwar.player.bunker.mine.not-built");
            const 机库状态 = 用户资料.是否有地下机库
                ? 取文案(session, "textwar.player.bunker.mine.built")
                : 取文案(session, "textwar.player.bunker.mine.not-built");
            const 弹药库状态 = 用户资料.是否有地下弹药库
                ? 取文案(session, "textwar.player.bunker.mine.built")
                : 取文案(session, "textwar.player.bunker.mine.not-built");

            return 取文案(session, "textwar.player.bunker.mine.reply", {
                user: username,
                factory: 工厂状态,
                hangar: 机库状态,
                ammo: 弹药库状态,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的地下工厂(ctx: Context) {
    ctx.command("我的地下工厂").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.bunker.underground-factory.reply", {
                user: username,
                workers: 格式化(用户资料.地下工人),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的地下机库(ctx: Context) {
    ctx.command("我的地下机库").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.bunker.underground-hangar.reply", {
                user: username,
                scout: 格式化(用户资料.地下侦察机),
                fighter: 格式化(用户资料.地下战斗机),
                awacs: 格式化(用户资料.地下预警机),
                tacticalBomber: 格式化(用户资料.地下战术轰炸机),
                strategicBomber: 格式化(用户资料.地下战略轰炸机),
                stealthBomber: 格式化(用户资料.地下隐形轰炸机),
                heavyTransport: 格式化(用户资料.地下大型运输机),
                lightTransport: 格式化(用户资料.地下小型运输机),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的地下弹药库(ctx: Context) {
    ctx.command("我的地下弹药库")
        .alias("我的弹药库")
        .alias("弹药库")
        .action(async ({ session }) => {
            try {
                const { username, 用户资料 } = await 玩家检查(ctx, session);

                return 取文案(session, "textwar.player.bunker.underground-ammo.reply", {
                    user: username,
                    rockets: 格式化(用户资料.地下火箭弹),
                    ammo: 格式化(用户资料.地下防空弹药),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export const 地堡指令 = [
    修建地堡,
    转移地堡物资,
    我的地堡,
    我的地下工厂,
    我的地下机库,
    我的地下弹药库,
];
