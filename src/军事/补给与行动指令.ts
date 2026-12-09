import dayjs from "dayjs";
import type { Context } from "koishi";
import { 会话检查, 格式化 } from "#/共享";
import { 取文案, 抛文案错误, 指令错误转文本 } from "#/共享/i18n";
import { 地区解析 } from "#/地区";
import { 更新玩家资料, 玩家检查 } from "#/玩家";
import { 玩家联军检查 } from "#/联军";
import { HP分级, 军队解析, 加载联军名称缓存, 组织度分级 } from "./军队与权限.js";
import {
    下达命令工作流,
    分配装备工作流,
    扩军工作流,
    裁军工作流,
    进军工作流,
} from "./工作流/补给与行动.js";
import { 军队命令, 军队状态 } from "./类型.js";

// ==================== 补给与编制调整 ====================

async function 解析本联军军队(
    ctx: Context,
    session: Parameters<typeof 玩家联军检查>[1],
    编号: number,
): Promise<{
    结果: Awaited<ReturnType<typeof 玩家联军检查>>;
    军队: Awaited<ReturnType<typeof 军队解析>>;
}> {
    const 结果 = await 玩家联军检查(ctx, session);
    const 军队 = await 军队解析(ctx, 编号);
    if (军队.所属联军编号 !== 结果.联军编号) {
        抛文案错误("textwar.military.supply.not-own-army");
    }
    return { 结果, 军队 };
}

export function 分配装备(ctx: Context) {
    ctx.command("分配装备 <编号:number> <装备:string> <数量:number>").action(
        async ({ session }, 编号, 装备, 数量) => {
            try {
                会话检查(session);
                const { 结果, 军队 } = await 解析本联军军队(ctx, session, 编号);

                const { 实际数量 } = await 分配装备工作流(ctx, 军队, 结果, 装备 ?? "", 数量);

                return 实际数量 > 0
                    ? 取文案(session, "textwar.military.supply.equip.issued", {
                          id: 军队.id,
                          equipment: 装备 ?? "",
                          count: 格式化(实际数量),
                      })
                    : 取文案(session, "textwar.military.supply.equip.reclaimed", {
                          id: 军队.id,
                          equipment: 装备 ?? "",
                          count: 格式化(-实际数量),
                      });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        },
    );
}

export function 发枪(ctx: Context) {
    ctx.command("发枪 <编号:number> <数量:number>")
        .alias("发放步枪")
        .action(async ({ session }, 编号, 数量) => {
            try {
                会话检查(session);
                if (!数量 || 数量 <= 0) {
                    return 取文案(session, "textwar.military.supply.rifle.invalid-count");
                }
                const { 结果, 军队 } = await 解析本联军军队(ctx, session, 编号);

                const { 实际数量 } = await 分配装备工作流(ctx, 军队, 结果, "步兵装备", 数量);

                return 取文案(session, "textwar.military.supply.rifle.reply", {
                    id: 军队.id,
                    count: 格式化(实际数量),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 扩军(ctx: Context) {
    ctx.command("扩军 <编号:number> <人力:number>")
        .alias("分配人力")
        .action(async ({ session }, 编号, 人力) => {
            try {
                会话检查(session);
                const { 结果, 军队 } = await 解析本联军军队(ctx, session, 编号);

                await 扩军工作流(ctx, 军队, 结果, 人力);
                return 取文案(session, "textwar.military.supply.expand.reply", {
                    id: 军队.id,
                    name: 军队.名称,
                    count: 格式化(人力),
                    total: 格式化(军队.士兵数量 + 人力),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 裁军(ctx: Context) {
    ctx.command("裁军 <编号:number> <人力:number>").action(async ({ session }, 编号, 人力) => {
        try {
            会话检查(session);
            const { 结果, 军队 } = await 解析本联军军队(ctx, session, 编号);

            const { 实际裁减 } = await 裁军工作流(ctx, 军队, 结果, 人力);
            return 取文案(session, "textwar.military.supply.cut.reply", {
                id: 军队.id,
                name: 军队.名称,
                count: 格式化(实际裁减),
                total: 格式化(军队.士兵数量 - 实际裁减),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

// ==================== 进军与战斗命令 ====================

export function 进军(ctx: Context) {
    ctx.command("进军 <编号:number> <地区编号:string>")
        .alias("军队进军")
        .alias("行军")
        .action(async ({ session }, 编号, 地区编号) => {
            try {
                会话检查(session);
                const 结果 = await 玩家联军检查(ctx, session);
                const 军队 = await 军队解析(ctx, 编号);
                if (军队.所属联军编号 !== 结果.联军编号) {
                    return 取文案(session, "textwar.military.action.not-own-army");
                }

                const { 行军分钟数, 预计到达时间 } = await 进军工作流(
                    ctx,
                    军队,
                    地区编号 ?? "",
                    结果.uid,
                );

                const 时长文本 =
                    行军分钟数 >= 60
                        ? 取文案(session, "textwar.military.action.move.duration-hours", {
                              hours: Math.floor(行军分钟数 / 60),
                              minutes: Math.round(行军分钟数 % 60),
                          })
                        : 取文案(session, "textwar.military.action.move.duration-minutes", {
                              minutes: Math.ceil(行军分钟数),
                          });

                return 取文案(session, "textwar.military.action.move.reply", {
                    id: 军队.id,
                    name: 军队.名称,
                    region: 地区编号,
                    duration: 时长文本,
                    eta: dayjs(预计到达时间).format("MM-DD HH:mm"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

type 战斗命令提示键 =
    | "textwar.military.action.order.retreat-accepted"
    | "textwar.military.action.order.hold-accepted"
    | "textwar.military.action.order.cancel-accepted";

function 注册战斗命令(ctx: Context, 指令名: string, 命令: 军队命令, 提示键: 战斗命令提示键) {
    ctx.command(`${指令名} <编号:number>`).action(async ({ session }, 编号) => {
        try {
            会话检查(session);
            const 结果 = await 玩家联军检查(ctx, session);
            const 军队 = await 军队解析(ctx, 编号);
            if (军队.所属联军编号 !== 结果.联军编号) {
                return 取文案(session, "textwar.military.action.not-own-army");
            }

            await 下达命令工作流(ctx, 军队, 命令, 结果.uid);
            return 取文案(session, "textwar.military.action.order.reply", {
                id: 军队.id,
                name: 军队.名称,
                result: 取文案(session, 提示键),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 撤退(ctx: Context) {
    注册战斗命令(ctx, "撤退", 军队命令.撤退, "textwar.military.action.order.retreat-accepted");
}

export function 死守(ctx: Context) {
    注册战斗命令(ctx, "死守", 军队命令.死守, "textwar.military.action.order.hold-accepted");
}

export function 取消死守(ctx: Context) {
    注册战斗命令(ctx, "取消死守", 军队命令.正常, "textwar.military.action.order.cancel-accepted");
}

// ==================== 侦察 ====================

export function 侦察(ctx: Context) {
    ctx.command("侦察 <地区编号:string>", "侦察目标地区的驻军与来袭敌情（需拥有1架侦察机）")
        .alias("侦察地区")
        .alias("侦察敌情")
        .action(async ({ session }, 地区编号参数) => {
            try {
                会话检查(session);
                const { id, username, 用户资料 } = await 玩家检查(ctx, session);
                const 地区编号 = 地区编号参数?.trim();
                if (!地区编号) {
                    return 取文案(session, "textwar.military.scout.need-region");
                }
                if ((用户资料.侦察机 ?? 0) < 1) {
                    return 取文案(session, "textwar.military.scout.no-scout", {
                        user: username,
                    });
                }

                await 地区解析(ctx, 地区编号);

                const 驻军 = await ctx.database.get("征战军队表", {
                    所在地区编号: 地区编号,
                });
                const 来袭军队 = (
                    await ctx.database.get("征战军队表", {
                        目标地区编号: 地区编号,
                    })
                ).filter(
                    (军队) =>
                        军队.状态 === 军队状态.移动中 && 军队.所属联军编号 !== 用户资料.所在联军,
                );

                const 名称缓存 = await 加载联军名称缓存(
                    ctx,
                    [...驻军, ...来袭军队].map((军队) => 军队.所属联军编号),
                );
                const 驻军行 = 驻军.map((军队) =>
                    取文案(session, "textwar.military.scout.garrison-entry", {
                        id: 军队.id,
                        number: 军队.番号,
                        coalition: 名称缓存.get(军队.所属联军编号)!,
                        status: 军队.状态,
                        soldiers: 格式化(军队.士兵数量),
                        organization: 组织度分级(军队.当前组织度比例),
                        hp: HP分级(军队.当前HP比例),
                    }),
                );
                const 来袭行 = 来袭军队.map((军队) =>
                    取文案(session, "textwar.military.scout.incoming-entry", {
                        id: 军队.id,
                        number: 军队.番号,
                        coalition: 名称缓存.get(军队.所属联军编号)!,
                        eta: dayjs(军队.预计到达时间).format("MM-DD HH:mm"),
                    }),
                );

                await 更新玩家资料(ctx, id, { 侦察机: (用户资料.侦察机 ?? 0) - 1 });

                return 取文案(session, "textwar.military.scout.reply", {
                    region: 地区编号,
                    garrisonCount: 驻军.length,
                    garrison:
                        驻军行.length > 0
                            ? 驻军行.join("\n")
                            : 取文案(session, "textwar.military.view-battle.empty-side"),
                    incomingCount: 来袭军队.length,
                    incoming:
                        来袭行.length > 0
                            ? 来袭行.join("\n")
                            : 取文案(session, "textwar.military.view-battle.empty-side"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export const 补给与行动指令 = [分配装备, 发枪, 扩军, 裁军, 进军, 撤退, 死守, 取消死守, 侦察];
