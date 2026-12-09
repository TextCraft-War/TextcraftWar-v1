import type { Context, Session } from "koishi";
import { 会话检查, 格式化, 目标联军解析, 目标解析 } from "#/共享";
import { 取文案, 带横幅回复, 抛文案错误, 指令错误转文本 } from "#/共享/i18n";
import { 玩家检查 } from "#/玩家";
import {
    玩家联军权限设置,
    联军权限动作列表,
    获取指定等级成员UID列表,
    获取联军权限配置,
} from "./权限与政体.js";
import { 玩家联军检查, 获取联军展示名称, 获取联军贡献排行数据 } from "./查询与守卫.js";
import type { CoalitionArmy } from "./类型.js";

// ==================== 基础与个人联军查询 ====================

export function 我的联军(ctx: Context) {
    ctx.command("我的联军")
        .alias("查看我的联军")
        .action(async ({ session }) => {
            try {
                const { username, 联军资料 } = await 玩家联军检查(ctx, session);
                const 展示联军名称 = 获取联军展示名称(联军资料);

                return 带横幅回复(session, "textwar.coalition.query.mine.reply", {
                    user: username,
                    name: 展示联军名称,
                    id: 联军资料.联军编号,
                    polity: 联军资料.联军政治体制,
                    members: 格式化(联军资料.联军成员数量),
                    capital: 联军资料.联军首都,
                    gdp: 格式化(联军资料.当天内资本增量),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 我的联军权限(ctx: Context) {
    ctx.command("我的联军权限")
        .alias("我的权限")
        .action(async ({ session }) => {
            try {
                const { username, 联军编号, 权限等级 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 1,
                    是否必须在成员列表: true,
                });

                const 联军权限配置 = await 获取联军权限配置(ctx, 联军编号);
                const 权限详情 = 联军权限动作列表
                    .map((动作) =>
                        取文案(session, "textwar.coalition.query.my-permissions.entry", {
                            action: 动作,
                            level: 联军权限配置[动作],
                        }),
                    )
                    .join("\n");

                return 带横幅回复(session, "textwar.coalition.query.my-permissions.reply", {
                    user: username,
                    level: 权限等级,
                    id: 联军编号,
                    detail: 权限详情,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 他的联军(ctx: Context) {
    ctx.command("他的联军 <目标:string>")
        .alias("查看他的联军")
        .alias("他的国家")
        .action(async ({ session }, 目标) => {
            try {
                const { 目标用户名, 联军资料, 展示联军名称 } = await 目标联军解析(
                    ctx,
                    session,
                    目标,
                );

                return 带横幅回复(session, "textwar.coalition.query.info.reply", {
                    user: 目标用户名,
                    name: 展示联军名称,
                    id: 联军资料.联军编号,
                    members: 格式化(联军资料.联军成员数量),
                    capital: 联军资料.联军首都,
                    gdp: 格式化(联军资料.当天内资本增量),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 联军编号(ctx: Context) {
    ctx.command("联军编号 [目标:string]")
        .alias("联军ID")
        .alias("国家编号")
        .action(async ({ session }, 目标) => {
            try {
                const 输入目标 = 目标?.trim();

                let 查询用户名: string;
                let 联军编号: string | null;

                if (输入目标) {
                    const { 目标用户名, 目标用户资料 } = await 目标解析(ctx, session, 输入目标);
                    查询用户名 = 目标用户名;
                    联军编号 = 目标用户资料.所在联军;
                } else {
                    const { username, 用户资料 } = await 玩家检查(ctx, session);
                    查询用户名 = username;
                    联军编号 = 用户资料.所在联军;
                }

                if (!联军编号) {
                    抛文案错误("textwar.coalition.query.not-in-coalition", {
                        user: 查询用户名,
                    });
                }

                return 带横幅回复(session, "textwar.coalition.query.number.reply", {
                    user: 查询用户名,
                    id: 联军编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 联军生活资料查询(ctx: Context) {
    ctx.command("查看联军生活资料 [目标:string]")
        .alias("联军生活资料")
        .alias("查看生活资料")
        .action(async ({ session }, 目标) => {
            try {
                const 输入目标 = 目标?.trim();

                let 查询用户名: string;
                let 联军编号: string | null;

                if (输入目标) {
                    const { 目标用户名, 目标用户资料 } = await 目标解析(ctx, session, 输入目标);
                    查询用户名 = 目标用户名;
                    联军编号 = 目标用户资料.所在联军;
                } else {
                    const { username, 用户资料 } = await 玩家检查(ctx, session);
                    查询用户名 = username;
                    联军编号 = 用户资料.所在联军;
                }

                if (!联军编号) {
                    抛文案错误("textwar.coalition.query.not-in-coalition", {
                        user: 查询用户名,
                    });
                }

                const [联军资料] = await ctx.database.get("征战联军表", {
                    联军编号,
                });
                if (!联军资料) {
                    抛文案错误("textwar.coalition.query.data-missing");
                }

                return 带横幅回复(session, "textwar.coalition.query.supplies.reply", {
                    user: 查询用户名,
                    id: 联军资料.联军编号,
                    supplies: 格式化(联军资料.联军生活资料 ?? 0),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

// ==================== 生产总值查询 ====================

type 增量区间 = "当天" | "三天" | "七天";
type 联军增量字段 = Pick<CoalitionArmy, "当天内资本增量" | "三天内资本增量" | "七天内资本增量">;

function 解析增量区间(输入?: string): 增量区间 {
    const 文本 = 输入?.trim().toLowerCase() ?? "";

    if (["当天", "今日", "今天", "1", "1天", "day", "d1"].includes(文本)) {
        return "当天";
    }

    if (["三天", "3", "3天", "三日", "3day", "d3"].includes(文本)) {
        return "三天";
    }

    if (["七天", "7", "7天", "七日", "7day", "d7"].includes(文本)) {
        return "七天";
    }

    抛文案错误("textwar.coalition.query.gdp.range-invalid");
}

function 读取资本增量(联军资料: 联军增量字段, 区间: 增量区间): number {
    if (区间 === "当天") return 联军资料.当天内资本增量 ?? 0;
    if (区间 === "三天") return 联军资料.三天内资本增量 ?? 0;
    return 联军资料.七天内资本增量 ?? 0;
}

async function 查询对象联军资本增量(
    ctx: Context,
    session: Session | undefined,
    区间: 增量区间,
    目标?: string,
): Promise<{ 查询用户名: string; 联军编号: string; 资本增量: number }> {
    const 输入目标 = 目标?.trim();

    let 查询用户名: string;
    let 联军编号: string | null;

    if (输入目标) {
        const { 目标用户名, 目标用户资料 } = await 目标解析(ctx, session, 输入目标);
        查询用户名 = 目标用户名;
        联军编号 = 目标用户资料.所在联军;
    } else {
        const { username, 用户资料 } = await 玩家检查(ctx, session);
        查询用户名 = username;
        联军编号 = 用户资料.所在联军;
    }

    if (!联军编号) {
        抛文案错误("textwar.coalition.query.not-in-coalition", { user: 查询用户名 });
    }

    const [联军资料] = await ctx.database.get("征战联军表", { 联军编号 });
    if (!联军资料) {
        抛文案错误("textwar.coalition.query.data-missing");
    }

    return {
        查询用户名,
        联军编号,
        资本增量: 读取资本增量(联军资料, 区间),
    };
}

export function 联军生产总值查询(ctx: Context) {
    ctx.command("查看生产总值 <几天内:string> [目标:string]")
        .alias("生产总值")
        .alias("查看资本增量")
        .alias("资本增量")
        .alias("查看GDP")
        .alias("GDP")
        .action(async ({ session }, 几天内, 目标) => {
            try {
                const 区间 = 解析增量区间(几天内);
                const { 查询用户名, 联军编号, 资本增量 } = await 查询对象联军资本增量(
                    ctx,
                    session,
                    区间,
                    目标,
                );

                return 带横幅回复(session, "textwar.coalition.query.gdp.reply", {
                    user: 查询用户名,
                    id: 联军编号,
                    range: 区间,
                    value: 格式化(资本增量),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });

    ctx.command("当天生产总值 [目标:string]")
        .alias("当天资本增量")
        .alias("当天GDP")
        .action(async ({ session }, 目标) => {
            try {
                const { 查询用户名, 联军编号, 资本增量 } = await 查询对象联军资本增量(
                    ctx,
                    session,
                    "当天",
                    目标,
                );

                return 带横幅回复(session, "textwar.coalition.query.gdp.reply", {
                    user: 查询用户名,
                    id: 联军编号,
                    range: "当天",
                    value: 格式化(资本增量),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });

    ctx.command("三天生产总值 [目标:string]")
        .alias("三天资本增量")
        .alias("三天GDP")
        .action(async ({ session }, 目标) => {
            try {
                const { 查询用户名, 联军编号, 资本增量 } = await 查询对象联军资本增量(
                    ctx,
                    session,
                    "三天",
                    目标,
                );

                return 带横幅回复(session, "textwar.coalition.query.gdp.reply", {
                    user: 查询用户名,
                    id: 联军编号,
                    range: "三天",
                    value: 格式化(资本增量),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });

    ctx.command("七天生产总值 [目标:string]")
        .alias("七天资本增量")
        .alias("七天GDP")
        .action(async ({ session }, 目标) => {
            try {
                const { 查询用户名, 联军编号, 资本增量 } = await 查询对象联军资本增量(
                    ctx,
                    session,
                    "七天",
                    目标,
                );

                return 带横幅回复(session, "textwar.coalition.query.gdp.reply", {
                    user: 查询用户名,
                    id: 联军编号,
                    range: "七天",
                    value: 格式化(资本增量),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

// ==================== 列表查询 ====================

export function 地区列表(ctx: Context) {
    ctx.command("地区列表")
        .alias("联军地区列表")
        .alias("国家地区列表")
        .alias("联军地区")
        .alias("国家地区")
        .action(async ({ session }) => {
            try {
                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "地区列表");
                const { username, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 权限等级需求,
                    是否必须在成员列表: true,
                });

                return 带横幅回复(session, "textwar.coalition.query.regions.reply", {
                    user: username,
                    regions: 联军资料.联军地区列表.join("\n    - "),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 成员列表(ctx: Context) {
    ctx.command("成员列表")
        .alias("联军成员列表")
        .alias("国家成员列表")
        .alias("联军成员")
        .alias("国家成员")
        .action(async ({ session }) => {
            try {
                会话检查(session);
                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "成员列表");
                const { username, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 权限等级需求,
                    是否必须在成员列表: true,
                });

                const 成员列表 = Object.keys(联军资料.联军成员列表 ?? {});
                const 成员文本 = 成员列表.length
                    ? 成员列表.map((成员) => `    - ${成员}`).join("\n")
                    : 取文案(session, "textwar.coalition.query.members.empty");

                return 带横幅回复(session, "textwar.coalition.query.members.reply", {
                    user: username,
                    list: 成员文本,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 贡献排行(ctx: Context) {
    ctx.command("贡献排行")
        .alias("联军贡献排行")
        .alias("国家贡献排行")
        .action(async ({ session }) => {
            try {
                会话检查(session);
                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "贡献排行");
                const { username, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 权限等级需求,
                    是否必须在成员列表: true,
                });

                const 排行列表 = 获取联军贡献排行数据(联军资料)
                    .slice(0, 15)
                    .map((成员) => ({
                        成员ID: 成员.成员UID,
                        联军贡献: 成员.联军贡献,
                    }));

                const 排行文本 = 排行列表.length
                    ? 排行列表
                          .map(
                              (成员, 索引) =>
                                  `  ${索引 + 1}.  ${成员.成员ID} - ${格式化(成员.联军贡献)}`,
                          )
                          .join("\n")
                    : 取文案(session, "textwar.coalition.query.contributions.empty");

                return 带横幅回复(session, "textwar.coalition.query.contributions.reply", {
                    user: username,
                    list: 排行文本,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

const 等级映射: Record<string, 1 | 2 | 3 | 4> = {
    "1": 1,
    "2": 2,
    "3": 3,
    "4": 4,
    一级: 1,
    二级: 2,
    三级: 3,
    四级: 4,
};

function 格式化权限列表(
    联军资料: Parameters<typeof 获取指定等级成员UID列表>[0],
    等级: 1 | 2 | 3 | 4,
    暂无成员文本: string,
): string {
    const 成员列表 = 获取指定等级成员UID列表(联军资料, 等级);
    if (!成员列表.length) {
        return 暂无成员文本;
    }

    return 成员列表.map((uid) => `    - ${uid}`).join("\n");
}

function 创建固定等级命令(ctx: Context, 命令名: string, 等级: 1 | 2 | 3 | 4) {
    ctx.command(命令名).action(async ({ session }) => {
        try {
            会话检查(session);
            const 权限等级需求 = await 玩家联军权限设置(ctx, session, "成员列表");
            const { username, 联军资料 } = await 玩家联军检查(ctx, session, {
                最低权限等级: 权限等级需求,
                是否必须在成员列表: true,
            });

            return 带横幅回复(session, "textwar.coalition.query.permission-list.reply", {
                user: username,
                level: 等级,
                list: 格式化权限列表(
                    联军资料,
                    等级,
                    取文案(session, "textwar.coalition.query.permission-list.empty"),
                ),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 权限列表(ctx: Context) {
    创建固定等级命令(ctx, "一级权限列表", 1);
    创建固定等级命令(ctx, "二级权限列表", 2);
    创建固定等级命令(ctx, "三级权限列表", 3);
    创建固定等级命令(ctx, "四级权限列表", 4);

    ctx.command("权限列表 [等级:string]")
        .alias("查看权限列表")
        .action(async ({ session }, 输入等级) => {
            try {
                会话检查(session);
                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "成员列表");
                const { username, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 权限等级需求,
                    是否必须在成员列表: true,
                });

                const 标准输入 = 输入等级?.trim();
                if (!标准输入) {
                    return 取文案(session, "textwar.coalition.query.permission-list.missing-level");
                }

                const 权限等级 = 等级映射[标准输入];
                if (!权限等级) {
                    return 取文案(session, "textwar.coalition.query.permission-list.invalid-level");
                }

                return 带横幅回复(session, "textwar.coalition.query.permission-list.reply", {
                    user: username,
                    level: 权限等级,
                    list: 格式化权限列表(
                        联军资料,
                        权限等级,
                        取文案(session, "textwar.coalition.query.permission-list.empty"),
                    ),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export const 联军查询指令 = [
    我的联军,
    他的联军,
    联军编号,
    联军生活资料查询,
    联军生产总值查询,
    成员列表,
    地区列表,
    贡献排行,
    权限列表,
    我的联军权限,
];
