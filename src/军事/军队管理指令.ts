import type { Context } from "koishi";
import { 会话检查, 目标解析 } from "#/共享";
import { 取文案, 指令错误转文本 } from "#/共享/i18n";
import { 玩家联军检查, 获取联军操作权限 } from "#/联军";
import { 授衔工作流, 褫夺军衔工作流 } from "./军衔系统.js";
import { 军队解析, 获取玩家军队列表, 获取联军军衔记录 } from "./军队与权限.js";
import {
    任命指挥官工作流,
    军队命名工作流,
    组建军队工作流,
    解散军队工作流,
} from "./工作流/组建与解散.js";
import { 军衔, 军衔名称映射, 军衔权益表, 解析军衔名称 } from "./类型.js";

// ==================== 组建、解散与命名 ====================

export function 组建军队(ctx: Context) {
    ctx.command("组建军队 [名称:text]")
        .alias("建立军队")
        .action(async ({ session }, 名称) => {
            try {
                会话检查(session);
                const 结果 = await 玩家联军检查(ctx, session);
                const {
                    军队编号,
                    番号,
                    名称: 默认名称,
                    审核工单编号,
                } = await 组建军队工作流(ctx, 结果.联军资料, 结果, 名称);

                return 取文案(session, "textwar.military.build-army.found.reply", {
                    user: 结果.username,
                    id: 军队编号,
                    number: 番号,
                    name: 默认名称,
                    pending: 审核工单编号
                        ? 取文案(session, "textwar.military.build-army.found.custom-pending", {
                              ticket: 审核工单编号,
                          })
                        : 取文案(session, "textwar.military.build-army.found.custom-hint"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 解散军队(ctx: Context) {
    ctx.command("解散军队 <编号:number>").action(async ({ session }, 编号) => {
        try {
            会话检查(session);
            const 结果 = await 玩家联军检查(ctx, session);
            const 军队 = await 军队解析(ctx, 编号);
            if (军队.所属联军编号 !== 结果.联军编号) {
                return 取文案(session, "textwar.military.build-army.disband.not-own-army");
            }

            if (军队.指挥官UID !== 结果.uid) {
                const 所需等级 = await 获取联军操作权限(ctx, 结果.联军编号, "分配军队");
                if (结果.权限等级 < 所需等级) {
                    return 取文案(
                        session,
                        "textwar.military.build-army.disband.permission-denied",
                        {
                            level: 所需等级,
                        },
                    );
                }
            }

            await 解散军队工作流(ctx, 军队, 结果);
            return 取文案(session, "textwar.military.build-army.disband.reply", {
                id: 军队.id,
                name: 军队.名称,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 军队命名(ctx: Context) {
    ctx.command("军队命名 <编号:number> <名称:text>")
        .alias("命名军队")
        .action(async ({ session }, 编号, 名称) => {
            try {
                会话检查(session);
                const 结果 = await 玩家联军检查(ctx, session);
                const 军队 = await 军队解析(ctx, 编号);
                if (军队.所属联军编号 !== 结果.联军编号) {
                    return 取文案(session, "textwar.military.name-army.not-own-army");
                }

                const { 工单编号, 完整名称 } = await 军队命名工作流(
                    ctx,
                    结果.联军资料,
                    军队,
                    结果,
                    名称,
                );

                return 取文案(session, "textwar.military.name-army.reply", {
                    ticket: 工单编号,
                    id: 军队.id,
                    number: 军队.番号,
                    name: 完整名称,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

// ==================== 军衔与指挥官任命 ====================

export function 授衔(ctx: Context) {
    ctx.command("授衔 <目标:string> <军衔名:string>")
        .alias("授予军衔")
        .action(async ({ session }, 目标, 军衔名) => {
            try {
                会话检查(session);
                const 结果 = await 玩家联军检查(ctx, session);
                const 目标玩家 = await 目标解析(ctx, session, 目标);

                const 目标军衔 = 解析军衔名称(军衔名 ?? "");
                if (!目标军衔) {
                    return 取文案(session, "textwar.military.rank.award.invalid-rank", {
                        list: Object.values(军衔名称映射).join(" / "),
                    });
                }

                const { 途径 } = await 授衔工作流(
                    ctx,
                    结果.联军资料,
                    结果,
                    目标玩家.目标用户资料.uid,
                    目标玩家.目标用户名,
                    目标军衔,
                );

                return 取文案(session, "textwar.military.rank.award.reply", {
                    target: 目标玩家.目标用户名,
                    rank: 军衔名称映射[目标军衔],
                    via:
                        途径 === "政治授予"
                            ? 取文案(session, "textwar.military.rank.award.via-political")
                            : 取文案(session, "textwar.military.rank.award.via-military"),
                    user: 结果.username,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 褫夺军衔(ctx: Context) {
    ctx.command("褫夺军衔 <目标:string>")
        .alias("剥夺军衔")
        .action(async ({ session }, 目标) => {
            try {
                会话检查(session);
                const 结果 = await 玩家联军检查(ctx, session);
                const 目标玩家 = await 目标解析(ctx, session, 目标);

                const { 无主军队数 } = await 褫夺军衔工作流(
                    ctx,
                    结果.联军资料,
                    结果,
                    目标玩家.目标用户资料.uid,
                    目标玩家.目标用户名,
                );

                return 取文案(session, "textwar.military.rank.revoke.reply", {
                    target: 目标玩家.目标用户名,
                    detail:
                        无主军队数 > 0
                            ? 取文案(session, "textwar.military.rank.revoke.has-armies", {
                                  count: 无主军队数,
                              })
                            : 取文案(session, "textwar.military.rank.revoke.no-armies"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 我的军衔(ctx: Context) {
    ctx.command("我的军衔").action(async ({ session }) => {
        try {
            会话检查(session);
            const 结果 = await 玩家联军检查(ctx, session);
            const 记录 = await 获取联军军衔记录(ctx, 结果.联军编号, 结果.uid);

            if (!记录) {
                return 取文案(session, "textwar.military.rank.mine.none-reply", {
                    user: 结果.username,
                });
            }

            const 权益 = 军衔权益表[记录.军衔];
            const 已有军队 = await 获取玩家军队列表(ctx, 结果.联军编号, 结果.uid);
            const 格式化上限 = (n: number) =>
                n === Infinity
                    ? 取文案(session, "textwar.military.rank.mine.unlimited")
                    : n.toLocaleString("zh-CN");

            return [
                取文案(session, "textwar.military.rank.mine.reply", {
                    user: 结果.username,
                    rank: 军衔名称映射[记录.军衔],
                    source: 记录.来源,
                    armies: 已有军队.length,
                    limit: 格式化上限(权益.可建军数量),
                    cap: 格式化上限(权益.单军兵力上限),
                }),
                记录.军衔 >= 军衔.少将
                    ? 取文案(session, "textwar.military.rank.mine.privilege")
                    : "",
            ]
                .filter(Boolean)
                .join("\n");
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 任命指挥官(ctx: Context) {
    ctx.command("任命指挥官 <编号:number> <目标:string>").action(
        async ({ session }, 编号, 目标) => {
            try {
                会话检查(session);
                const 结果 = await 玩家联军检查(ctx, session);

                const 所需等级 = await 获取联军操作权限(ctx, 结果.联军编号, "任命指挥官");
                if (结果.权限等级 < 所需等级) {
                    return 取文案(session, "textwar.military.rank.commander.permission-denied", {
                        level: 所需等级,
                    });
                }

                const 军队 = await 军队解析(ctx, 编号);
                if (军队.所属联军编号 !== 结果.联军编号) {
                    return 取文案(session, "textwar.military.rank.commander.not-own-army");
                }

                const 目标玩家 = await 目标解析(ctx, session, 目标);
                await 任命指挥官工作流(ctx, 军队, 目标玩家.目标用户资料.uid, 目标玩家.目标用户名);

                return 取文案(session, "textwar.military.rank.commander.reply", {
                    target: 目标玩家.目标用户名,
                    id: 军队.id,
                    name: 军队.名称,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        },
    );
}

export const 军队管理指令 = [组建军队, 解散军队, 军队命名, 授衔, 褫夺军衔, 我的军衔, 任命指挥官];
