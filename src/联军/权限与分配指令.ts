import type { Context, Session } from "koishi";
import { 尝试发送联军信号塔通报 } from "#/信号塔";
import { 会话检查, 格式化, 目标解析 } from "#/共享";
import { 取文案, 带横幅回复, 抛文案错误, 指令错误转文本 } from "#/共享/i18n";
import { 同步元首政体军衔 } from "#/军事";
import { 更新玩家资料 } from "#/玩家";
import {
    按政体动态分配权限,
    极权制降权到一级,
    校验联军权限动作,
    校验联军权限等级,
    玩家联军权限设置,
    联军权限动作列表,
    获取政体可设置最小权限等级,
    获取政体默认权限配置,
    获取联军成员权限等级,
    设置成员权限等级,
    设置联军操作权限,
    设置联军权限配置,
} from "./权限与政体.js";
import {
    玩家联军检查,
    获取成员联军贡献,
    获取排除成员后前N贡献总和,
    获取排除成员后平均贡献,
} from "./查询与守卫.js";
import { type CoalitionPermissionLevel, 联军政体 } from "./类型.js";

// ==================== 税率与生活资料分配 ====================

function 格式化税率显示(税率百分比: number): string {
    const 标准值 = Math.round(税率百分比 * 100) / 100;
    if (Number.isInteger(标准值)) {
        return `${标准值}%`;
    }
    return `${标准值.toFixed(2).replace(/0+$/, "").replace(/\.$/, "")}%`;
}

export function 设置税率(ctx: Context) {
    ctx.command("设置税率 <税率:number>")
        .alias("设置联军税率")
        .action(async ({ session }, 税率) => {
            try {
                会话检查(session);
                if (typeof 税率 !== "number" || !Number.isFinite(税率)) {
                    return 取文案(session, "textwar.coalition.tax.invalid-number");
                }

                if (税率 < 0 || 税率 > 100) {
                    return 取文案(session, "textwar.coalition.tax.out-of-range");
                }

                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "设置税率");
                const { username, 联军编号, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 权限等级需求,
                    是否必须在成员列表: true,
                });

                const 新税率百分比 = Math.round(税率 * 100) / 100;
                const 新税率 = 新税率百分比 / 100;
                const 旧税率百分比 = (联军资料.联军税率 ?? 0) * 100;

                await ctx.database.set(
                    "征战联军表",
                    { 联军编号 },
                    {
                        联军税率: 新税率,
                    },
                );

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.tax.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.tax.beacon-content", {
                        user: username,
                        old: 格式化税率显示(旧税率百分比),
                        new: 格式化税率显示(新税率百分比),
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.tax.reply", {
                    user: username,
                    code: 联军编号,
                    old: 格式化税率显示(旧税率百分比),
                    new: 格式化税率显示(新税率百分比),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 分配生活资料(ctx: Context) {
    ctx.command("分配生活资料 <数量:number> [目标:string]")
        .alias("联军分配生活资料")
        .alias("配给资料")
        .alias("分配资料")
        .alias("分配资本")
        .action(async ({ session }, 数量, 目标) => {
            try {
                会话检查(session);
                if (!Number.isInteger(数量) || 数量 <= 0) {
                    抛文案错误("textwar.coalition.assign.supplies.invalid-amount");
                }

                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "分配生活资料");
                const { id, uid, username, 用户资料, 联军编号, 联军资料 } = await 玩家联军检查(
                    ctx,
                    session,
                    {
                        最低权限等级: 权限等级需求,
                        是否必须在成员列表: true,
                    },
                );

                let 接收者ID = id;
                let 接收者UID = uid;
                let 接收者显示名 = username;
                let 接收者当前生活资料 = 用户资料.生活资料 ?? 0;

                const 输入目标 = 目标?.trim();
                if (输入目标) {
                    const { 目标用户ID, 目标用户名, 目标用户资料 } = await 目标解析(
                        ctx,
                        session,
                        输入目标,
                    );

                    if (目标用户资料.所在联军 !== 联军编号) {
                        抛文案错误("textwar.coalition.assign.supplies.target-not-in-coalition");
                    }

                    const [目标配置] = await ctx.database.get("征战玩家配置表", {
                        id: 目标用户ID,
                    });

                    接收者ID = 目标用户ID;
                    接收者UID = 目标配置?.uid ?? 目标用户名;
                    接收者显示名 = 目标用户名;
                    接收者当前生活资料 = 目标用户资料.生活资料 ?? 0;
                }

                if ((联军资料.联军生活资料 ?? 0) < 数量) {
                    抛文案错误("textwar.coalition.assign.supplies.insufficient", {
                        have: 格式化(联军资料.联军生活资料 ?? 0),
                        need: 格式化(数量),
                    });
                }

                // 先扣联军库存再入账接收者：先入账后扣款会在中途失败时凭空增发
                await ctx.database.set(
                    "征战联军表",
                    { 联军编号 },
                    { 联军生活资料: (联军资料.联军生活资料 ?? 0) - 数量 },
                );

                await 更新玩家资料(ctx, 接收者ID, {
                    生活资料: 接收者当前生活资料 + 数量,
                });

                const 旧记录 = 联军资料.生活资料分配记录 ?? [];
                const 新记录 = [
                    {
                        分配者: uid,
                        接收方: 接收者UID,
                        数量,
                        时间: new Date().toLocaleString("zh-CN", {
                            hour12: false,
                        }),
                    },
                    ...旧记录,
                ].slice(0, 100);

                await ctx.database.set(
                    "征战联军表",
                    { 联军编号 },
                    {
                        生活资料分配记录: 新记录,
                    },
                );

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.assign.supplies.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.assign.supplies.beacon-content", {
                        user: username,
                        target: 接收者显示名,
                        supplies: 格式化(数量),
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.assign.supplies.reply", {
                    user: username,
                    target: 接收者显示名,
                    supplies: 格式化(数量),
                    remaining: 格式化((联军资料.联军生活资料 ?? 0) - 数量),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 分配历史记录(ctx: Context) {
    ctx.command("分配历史记录")
        .alias("查看分配历史")
        .alias("联军分配历史")
        .alias("资料分配记录")
        .action(async ({ session }) => {
            try {
                会话检查(session);
                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "分配历史记录");
                const { username, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 权限等级需求,
                    是否必须在成员列表: true,
                });

                const 历史列表 = (联军资料.生活资料分配记录 ?? []).slice(0, 20);

                const 文本 = 历史列表.length
                    ? 历史列表
                          .map((记录, 索引) =>
                              取文案(session, "textwar.coalition.assign.log.entry", {
                                  index: 索引 + 1,
                                  time: 记录.时间,
                                  assigner: 记录.分配者,
                                  receiver: 记录.接收方,
                                  amount: 格式化(记录.数量),
                              }),
                          )
                          .join("\n")
                    : 取文案(session, "textwar.coalition.assign.log.empty");

                return 带横幅回复(session, "textwar.coalition.assign.log.reply", {
                    user: username,
                    list: 文本,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

// ==================== 政体与权限管理 ====================

function 是否有效政体(输入: string): 输入 is 联军政体 {
    return Object.values(联军政体).includes(输入 as 联军政体);
}

const 政体数字格式化 = (n: number) =>
    n.toLocaleString("zh-CN", {
        maximumFractionDigits: 2,
    });

export function 选择政体(ctx: Context) {
    ctx.command("选择政体 <政体:string>")
        .alias("设置政体")
        .action(async ({ session }, 政体) => {
            try {
                会话检查(session);
                const { uid, username, 联军资料, 联军编号 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 4,
                    是否必须在成员列表: true,
                });

                const 目标政体 = 政体?.trim();
                if (!目标政体 || !是否有效政体(目标政体)) {
                    return 取文案(session, "textwar.coalition.polity.invalid");
                }

                const 当前政体 = 联军资料.联军政治体制;
                if (当前政体 === 目标政体) {
                    return 取文案(session, "textwar.coalition.polity.already-current", {
                        polity: 目标政体,
                    });
                }

                const 我的贡献 = 获取成员联军贡献(联军资料, uid);

                if (当前政体 === 联军政体.民主制 && 目标政体 === 联军政体.极权制) {
                    const 前六总贡献 = 获取排除成员后前N贡献总和(联军资料, uid, 6);
                    if (我的贡献 <= 前六总贡献) {
                        return 取文案(session, "textwar.coalition.polity.fail-to-totalitarian", {
                            mine: 政体数字格式化(我的贡献),
                            top6: 政体数字格式化(前六总贡献),
                        });
                    }
                }

                if (当前政体 === 联军政体.民主制 && 目标政体 === 联军政体.威权制) {
                    const 平均贡献 = 获取排除成员后平均贡献(联军资料, uid);
                    if (我的贡献 <= 平均贡献) {
                        return 取文案(session, "textwar.coalition.polity.fail-to-authoritarian", {
                            mine: 政体数字格式化(我的贡献),
                            average: 政体数字格式化(平均贡献),
                        });
                    }
                }

                const 权限列表更新 =
                    目标政体 === 联军政体.极权制
                        ? 极权制降权到一级(联军资料, uid)
                        : 按政体动态分配权限({
                              ...联军资料,
                              联军政治体制: 目标政体,
                          });

                await Promise.all([
                    ctx.database.set(
                        "征战联军表",
                        {
                            联军编号,
                        },
                        {
                            联军政治体制: 目标政体,
                            ...权限列表更新,
                        },
                    ),
                    设置联军权限配置(ctx, 联军编号, 获取政体默认权限配置(目标政体)),
                ]);

                // 政体联动：元首自动军衔按新政体重算
                await 同步元首政体军衔(ctx, 联军编号);

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.power.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.polity.beacon-content", {
                        user: username,
                        old: 当前政体,
                        new: 目标政体,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.polity.reply", {
                    user: username,
                    polity: 目标政体,
                    code: 联军编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

function 解析权限等级输入(输入: number): 1 | 2 | 3 | 4 | null {
    if (!Number.isInteger(输入)) {
        return null;
    }

    if (输入 < 1 || 输入 > 4) {
        return null;
    }

    return 输入 as 1 | 2 | 3 | 4;
}

export function 提权(ctx: Context) {
    ctx.command("设置权限等级 <目标:string> <权限等级:number>")
        .alias("提权")
        .alias("降权")
        .alias("设置成员权限")
        .action(async ({ session }, 目标, 权限等级) => {
            try {
                会话检查(session);
                const { uid, username, 联军资料, 联军编号 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 4,
                    是否必须在成员列表: true,
                });

                const 输入目标 = 目标?.trim();
                if (!输入目标) {
                    return 取文案(session, "textwar.coalition.power.specify-target");
                }

                const 输入等级 = 解析权限等级输入(权限等级);
                if (输入等级 === null) {
                    return 取文案(session, "textwar.coalition.power.invalid-level");
                }

                if (输入等级 === 4) {
                    return 取文案(session, "textwar.coalition.power.set-level.level4-reserved");
                }

                const { 目标用户名, 目标用户资料 } = await 目标解析(ctx, session, 输入目标);

                const 目标UID = 目标用户资料.uid;
                if (目标UID === uid) {
                    return 取文案(session, "textwar.coalition.power.set-level.self");
                }

                if (目标用户资料.所在联军 !== 联军编号) {
                    return 取文案(session, "textwar.coalition.power.not-in-coalition", {
                        target: 目标用户名,
                    });
                }

                const 目标当前权限等级 = 获取联军成员权限等级(联军资料, 目标UID);

                if (联军资料.联军政治体制 === 联军政体.民主制) {
                    return 取文案(session, "textwar.coalition.power.set-level.democracy-forbidden");
                }

                if (联军资料.联军政治体制 === 联军政体.威权制) {
                    if (目标当前权限等级 === 4) {
                        return 取文案(
                            session,
                            "textwar.coalition.power.set-level.authoritarian-level4",
                        );
                    }
                }

                const 权限列表更新 = 设置成员权限等级(联军资料, 目标UID, 输入等级);

                await ctx.database.set(
                    "征战联军表",
                    {
                        联军编号,
                    },
                    权限列表更新,
                );

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.power.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.power.set-level.beacon-content", {
                        user: username,
                        target: 目标用户名,
                        level: 输入等级,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.power.set-level.reply", {
                    user: username,
                    target: 目标用户名,
                    level: 输入等级,
                    code: 联军编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 设置联军权限(ctx: Context) {
    ctx.command("设置联军权限 <操作:string> <权限等级:number>")
        .alias("设置权限")
        .action(async ({ session }, 操作, 权限等级) => {
            try {
                会话检查(session);
                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "设置联军权限");
                const { username, 联军编号, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 权限等级需求,
                    是否必须在成员列表: true,
                });

                const 目标操作 = 操作?.trim();
                if (!目标操作 || !校验联军权限动作(目标操作)) {
                    return 取文案(
                        session,
                        "textwar.coalition.power.set-permission.invalid-action",
                        {
                            actions: 联军权限动作列表.join(" / "),
                        },
                    );
                }

                if (!校验联军权限等级(权限等级)) {
                    return 取文案(session, "textwar.coalition.power.invalid-level");
                }

                const 最小可设置等级 = 获取政体可设置最小权限等级(联军资料.联军政治体制, 目标操作);

                if (权限等级 < 最小可设置等级) {
                    return 取文案(session, "textwar.coalition.power.set-permission.min-level", {
                        polity: 联军资料.联军政治体制,
                        action: 目标操作,
                        minLevel: 最小可设置等级,
                    });
                }

                await 设置联军操作权限(ctx, 联军编号, 目标操作, 权限等级);

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.power.beacon-title"),
                    通报内容: 取文案(
                        session,
                        "textwar.coalition.power.set-permission.beacon-content",
                        {
                            user: username,
                            action: 目标操作,
                            level: 权限等级,
                        },
                    ),
                });

                return 带横幅回复(session, "textwar.coalition.power.set-permission.reply", {
                    user: username,
                    action: 目标操作,
                    level: 权限等级,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

interface 政体职务规则 {
    操作者所需: CoalitionPermissionLevel;
    目标所需: CoalitionPermissionLevel;
    目标精确匹配: boolean;
    仅元首?: boolean;
}

interface 职务设置配置 {
    指令名: string;
    职务名: string;
    职务字段: "联军总理" | "联军元首";
    最低操作权限: CoalitionPermissionLevel;
    政体规则: Record<联军政体, 政体职务规则>;
}

const 职务配置列表: 职务设置配置[] = [
    {
        指令名: "设置总理",
        职务名: "总理",
        职务字段: "联军总理",
        最低操作权限: 3,
        政体规则: {
            [联军政体.民主制]: {
                操作者所需: 3,
                目标所需: 3,
                目标精确匹配: false,
            },
            [联军政体.威权制]: {
                操作者所需: 4,
                目标所需: 4,
                目标精确匹配: true,
            },
            [联军政体.极权制]: {
                操作者所需: 4,
                目标所需: 4,
                目标精确匹配: true,
                仅元首: true,
            },
        },
    },
    {
        指令名: "设置元首",
        职务名: "元首",
        职务字段: "联军元首",
        最低操作权限: 4,
        政体规则: {
            [联军政体.民主制]: {
                操作者所需: 4,
                目标所需: 4,
                目标精确匹配: true,
            },
            [联军政体.威权制]: {
                操作者所需: 4,
                目标所需: 4,
                目标精确匹配: true,
            },
            [联军政体.极权制]: {
                操作者所需: 4,
                目标所需: 4,
                目标精确匹配: true,
                仅元首: true,
            },
        },
    },
];

function 校验政体职务规则(参数: {
    session: Session;
    规则: 政体职务规则;
    政体名: string;
    职务名: string;
    操作者权限: number;
    目标权限: number;
    是否元首本人: boolean;
}): string | null {
    const { session, 规则, 政体名, 职务名, 操作者权限, 目标权限, 是否元首本人 } = 参数;

    if (规则.仅元首 && !是否元首本人) {
        return 取文案(session, "textwar.coalition.power.set-role.only-leader", {
            polity: 政体名,
            post: 职务名,
        });
    }
    if (操作者权限 < 规则.操作者所需) {
        return 取文案(session, "textwar.coalition.power.set-role.operator-level", {
            polity: 政体名,
            level: 规则.操作者所需,
            post: 职务名,
        });
    }
    if (规则.目标精确匹配 ? 目标权限 !== 规则.目标所需 : 目标权限 < 规则.目标所需) {
        return 规则.目标精确匹配
            ? 取文案(session, "textwar.coalition.power.set-role.target-exact", {
                  polity: 政体名,
                  level: 规则.目标所需,
                  post: 职务名,
              })
            : 取文案(session, "textwar.coalition.power.set-role.target-min", {
                  polity: 政体名,
                  level: 规则.目标所需,
                  post: 职务名,
              });
    }
    return null;
}

const 政体名称: Record<联军政体, string> = {
    [联军政体.民主制]: "民主制",
    [联军政体.威权制]: "威权制",
    [联军政体.极权制]: "极权制",
};

function 注册职务设置指令(ctx: Context, 配置: 职务设置配置) {
    ctx.command(`${配置.指令名} <目标:string>`).action(async ({ session }, 目标) => {
        try {
            会话检查(session);
            const { uid, username, 联军资料, 联军编号, 权限等级 } = await 玩家联军检查(
                ctx,
                session,
                {
                    最低权限等级: 配置.最低操作权限,
                    是否必须在成员列表: true,
                },
            );

            const 输入目标 = 目标?.trim();
            if (!输入目标) {
                return 取文案(session, "textwar.coalition.power.specify-target");
            }

            const { 目标用户名, 目标用户资料 } = await 目标解析(ctx, session, 输入目标);

            const 目标UID = 目标用户资料.uid;
            if (目标UID === uid) {
                return 取文案(session, "textwar.coalition.power.set-role.self");
            }
            if (目标用户资料.所在联军 !== 联军编号) {
                return 取文案(session, "textwar.coalition.power.not-in-coalition", {
                    target: 目标用户名,
                });
            }

            const 目标权限等级 = 获取联军成员权限等级(联军资料, 目标UID);
            const 政体 = 联军资料.联军政治体制;

            const 拒绝原因 = 校验政体职务规则({
                session,
                规则: 配置.政体规则[政体],
                政体名: 政体名称[政体],
                职务名: 配置.职务名,
                操作者权限: 权限等级,
                目标权限: 目标权限等级,
                是否元首本人: 联军资料.联军元首 === uid,
            });
            if (拒绝原因) {
                return 拒绝原因;
            }

            await ctx.database.set(
                "征战联军表",
                { 联军编号 },
                {
                    [配置.职务字段]: 目标UID,
                },
            );

            await 尝试发送联军信号塔通报(ctx, {
                联军编号,
                通报标题: 取文案(session, "textwar.coalition.power.beacon-title"),
                通报内容: 取文案(session, "textwar.coalition.power.set-role.beacon-content", {
                    user: username,
                    target: 目标用户名,
                    post: 配置.职务名,
                }),
            });

            return 带横幅回复(session, "textwar.coalition.power.set-role.reply", {
                user: username,
                target: 目标用户名,
                post: 配置.职务名,
                code: 联军编号,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 设置职务(ctx: Context) {
    for (const 配置 of 职务配置列表) {
        注册职务设置指令(ctx, 配置);
    }
}

export const 联军权限与分配指令 = [
    设置税率,
    分配生活资料,
    分配历史记录,
    选择政体,
    提权,
    设置联军权限,
    设置职务,
];
