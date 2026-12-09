import type { Context } from "koishi";
import { 格式化 } from "#/共享";
import { 取文案, 指令错误转文本 } from "#/共享/i18n";
import { 玩家检查 } from "./查询与守卫.js";

export function 我的资料(ctx: Context) {
    ctx.command("我的资料").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.query.profile.reply", {
                user: username,
                supplies: 格式化(用户资料.生活资料),
                workers: 格式化(用户资料.工人),
                tech: 用户资料.科技等级,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的全部资料(ctx: Context) {
    ctx.command("我的全部资料").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.query.full-profile.reply", {
                user: username,
                supplies: 格式化(用户资料.生活资料),
                tech: 用户资料.科技等级,
                produceTech: 用户资料.生产技术,
                workers: 格式化(用户资料.工人),
                underground: 格式化(用户资料.地下工人),
                vacation: 格式化(用户资料.休假工人),
                oil: 格式化(用户资料.石油),
                steel: 格式化(用户资料.钢铁),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的工人(ctx: Context) {
    ctx.command("我的工人").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.query.workers.reply", {
                user: username,
                workers: 格式化(用户资料.工人),
                vacation: 格式化(用户资料.休假工人),
                wage: 用户资料.工人工资,
                tech: 用户资料.生产技术,
                productivity: 格式化(用户资料.工人 * 用户资料.生产技术),
                factory: 格式化(用户资料.厂房),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的科技(ctx: Context) {
    ctx.command("我的科技").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            const 科技池进度 = Math.floor((用户资料.科技池投入 / 用户资料.科技池容量) * 100);

            return 取文案(session, "textwar.player.query.tech.reply", {
                user: username,
                level: 格式化(用户资料.科技等级),
                blueprints: 格式化(用户资料.科技蓝图),
                progress: 科技池进度,
                capacity: 格式化(用户资料.科技池容量),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的生产次数(ctx: Context) {
    ctx.command("我的生产次数")
        .alias("生产次数")
        .action(async ({ session }) => {
            try {
                const { username, 用户资料 } = await 玩家检查(ctx, session);

                return 取文案(session, "textwar.player.query.production-count.reply", {
                    user: username,
                    count: 用户资料.生产次数,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 我的资源(ctx: Context) {
    ctx.command("我的资源").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.query.resources.reply", {
                user: username,
                oil: 格式化(用户资料.石油),
                steel: 格式化(用户资料.钢铁),
                aluminium: 格式化(用户资料.金属铝),
                ironOre: 格式化(用户资料.铁矿石),
                bauxite: 格式化(用户资料.铝土矿),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的金属(ctx: Context) {
    ctx.command("我的金属").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.query.shared.intel-reply", {
                user: username,
                list: 取文案(session, "textwar.player.query.shared.entry-aluminium", {
                    value: 格式化(用户资料.金属铝),
                }),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的钢铁(ctx: Context) {
    ctx.command("我的钢铁").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.query.shared.intel-reply", {
                user: username,
                list: [
                    取文案(session, "textwar.player.query.shared.entry-steel", {
                        value: 格式化(用户资料.钢铁),
                    }),
                    取文案(session, "textwar.player.query.shared.entry-iron-ore", {
                        value: 格式化(用户资料.铁矿石 ?? 0),
                    }),
                ].join("\n"),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的铝(ctx: Context) {
    ctx.command("我的铝").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.query.shared.intel-reply", {
                user: username,
                list: [
                    取文案(session, "textwar.player.query.shared.entry-bauxite", {
                        value: 格式化(用户资料.铝土矿),
                    }),
                    取文案(session, "textwar.player.query.shared.entry-aluminium", {
                        value: 格式化(用户资料.金属铝 ?? 0),
                    }),
                ].join("\n"),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 我的铀(ctx: Context) {
    ctx.command("我的铀").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.query.shared.intel-reply", {
                user: username,
                list: [
                    取文案(session, "textwar.player.query.shared.entry-uranium-ore", {
                        value: 格式化(用户资料.铀矿),
                    }),
                    取文案(session, "textwar.player.query.shared.entry-enriched-uranium", {
                        value: 格式化(用户资料.浓缩铀),
                    }),
                    取文案(session, "textwar.player.query.shared.entry-plutonium", {
                        value: 格式化(用户资料.钚),
                    }),
                ].join("\n"),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export const 玩家查询指令 = [
    我的资料,
    我的全部资料,
    我的工人,
    我的科技,
    我的生产次数,
    我的资源,
    我的金属,
    我的钢铁,
    我的铝,
    我的铀,
];
