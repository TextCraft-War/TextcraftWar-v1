import type { Context } from "koishi";
import { 用户检查, 目标解析 } from "#/共享";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#/共享/i18n";
import { 地区解析, 当前地区解析 } from "#/地区";
import { 玩家联军检查 } from "#/联军";
import { 玩家检查 } from "./查询与守卫.js";

export function 他的UID(ctx: Context) {
    ctx.command("他的UID <目标:string>")
        .alias("查看他的UID")
        .alias("他的唯一标识符")
        .alias("他的编号")
        .action(async ({ session }, 目标) => {
            try {
                const { 目标用户名, 目标用户资料 } = await 目标解析(ctx, session, 目标);

                return 取文案(session, "textwar.common.cross-platform.his-uid.reply", {
                    user: 目标用户名,
                    uid: 目标用户资料.uid,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 我的UID(ctx: Context) {
    ctx.command("我的UID")
        .alias("我的唯一标识符")
        .alias("UID")
        .alias("我的编号")
        .action(async ({ session }) => {
            try {
                const { uid } = await 玩家检查(ctx, session);
                return 取文案(session, "textwar.common.cross-platform.my-uid.reply", { uid });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 我的账户配置(ctx: Context) {
    ctx.command("我的账户配置")
        .alias("我的账号")
        .alias("我的账号配置")
        .alias("我的配置")
        .action(async ({ session }) => {
            try {
                const { 用户配置 } = await 玩家检查(ctx, session);
                return 取文案(session, "textwar.common.cross-platform.my-config.reply", {
                    user: 用户配置.username,
                    uid: 用户配置.uid,
                    qq: 用户配置.onebot ?? 取文案(session, "textwar.common.shared.not-bound"),
                    tg: 用户配置.telegram ?? 取文案(session, "textwar.common.shared.not-bound"),
                    discord: 用户配置.discord ?? 取文案(session, "textwar.common.shared.not-bound"),
                    lastRename:
                        用户配置.上次改名日期 ?? 取文案(session, "textwar.common.shared.no-record"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 地区配置(ctx: Context) {
    ctx.command("地区配置 [地区编号:string]")
        .alias("城市配置")
        .action(async ({ session }, 地区编号参数) => {
            try {
                const 规范地区编号 = 地区编号参数?.trim();
                const { 地区编号, 地区配置资料, 展示地区名称 } = 规范地区编号
                    ? await 地区解析(ctx, 规范地区编号)
                    : await 当前地区解析(ctx, session);

                return 取文案(session, "textwar.common.cross-platform.region-config.reply", {
                    regionId: 地区编号,
                    name: 展示地区名称,
                    qq: 地区配置资料.onebot ?? 取文案(session, "textwar.common.shared.not-bound"),
                    tg: 地区配置资料.telegram ?? 取文案(session, "textwar.common.shared.not-bound"),
                    discord:
                        地区配置资料.discord ?? 取文案(session, "textwar.common.shared.not-bound"),
                    lastRename:
                        地区配置资料.上次改名日期 ??
                        取文案(session, "textwar.common.shared.no-record"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 绑定地区(ctx: Context) {
    ctx.command("绑定地区 <地区编号:string>").action(async ({ session }, 地区编号) => {
        try {
            const { 联军资料, username } = await 玩家联军检查(ctx, session, {
                最低权限等级: 4,
                是否必须在成员列表: true,
            });

            const 规范地区编号 = 地区编号?.trim();
            if (!规范地区编号) {
                return 取文案(session, "textwar.common.cross-platform.bind-region.missing-region");
            }

            用户检查(session);
            const platform = session.platform;
            const 群聊ID = session?.guildId?.trim();
            if (!群聊ID) {
                return 取文案(session, "textwar.common.cross-platform.bind-region.require-group");
            }

            const { 地区编号: 目标地区编号, 地区配置资料 } = await 地区解析(ctx, 规范地区编号);

            if (!联军资料.联军地区列表.includes(目标地区编号)) {
                return 取文案(session, "textwar.common.cross-platform.bind-region.not-owned");
            }

            const 当前群绑定列表 = await ctx.database.get("征战地区配置表", {
                [platform]: 群聊ID,
            });
            const 当前群其他绑定 = 当前群绑定列表.find((记录) => 记录.地区编号 !== 目标地区编号);
            if (当前群其他绑定) {
                return 取文案(
                    session,
                    "textwar.common.cross-platform.bind-region.group-already-bound",
                    {
                        regionId: 当前群其他绑定.地区编号,
                    },
                );
            }

            const 已绑定群聊 = 地区配置资料[platform as "onebot" | "discord" | "telegram"];
            if (已绑定群聊 && 已绑定群聊 !== 群聊ID) {
                return 取文案(
                    session,
                    "textwar.common.cross-platform.bind-region.region-already-bound",
                );
            }

            await ctx.database.set(
                "征战地区配置表",
                {
                    地区编号: 目标地区编号,
                },
                {
                    [platform]: 群聊ID,
                },
            );

            return 带横幅回复(session, "textwar.common.cross-platform.bind-region.reply", {
                user: username,
                regionId: 目标地区编号,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

interface BindTask {
    ownerId: number;
    targetPlatform: string;
    targetUserId: string;
    timer: NodeJS.Timeout;
}

const 绑定任务池 = new Map<string, BindTask>();

export function 绑定账户(ctx: Context) {
    ctx.command("绑定账户", "获取一个跨平台绑定令牌来绑定账号").action(async ({ session }) => {
        try {
            const { id, username } = await 玩家检查(ctx, session);

            for (const [code, task] of 绑定任务池.entries()) {
                if (task.ownerId === id) {
                    clearTimeout(task.timer);
                    绑定任务池.delete(code);
                }
            }

            const code = Math.floor(100000 + Math.random() * 900000).toString();

            const timer = setTimeout(() => 绑定任务池.delete(code), 5 * 60 * 1000);
            绑定任务池.set(code, {
                ownerId: id,
                targetPlatform: "",
                targetUserId: "",
                timer,
            });

            return 带横幅回复(session, "textwar.common.cross-platform.bind-account.reply", {
                user: username,
                code,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });

    ctx.command("确认绑定 <code:string>").action(async ({ session }, code) => {
        try {
            const task = 绑定任务池.get(code);
            if (!task)
                return 取文案(session, "textwar.common.cross-platform.bind-account.invalid-code");

            用户检查(session);
            if (!session.userId)
                return 取文案(session, "textwar.common.cross-platform.bind-account.no-user");
            if (!session.platform)
                return 取文案(session, "textwar.common.cross-platform.bind-account.no-platform");
            const platform = session.platform;
            const userId = session.userId;

            const [existing] = await ctx.database.get("征战玩家表", {
                [platform]: userId,
            });
            if (existing)
                return 取文案(session, "textwar.common.cross-platform.bind-account.already-bound");

            task.targetPlatform = platform;
            task.targetUserId = userId;

            return 带横幅回复(session, "textwar.common.cross-platform.bind-account.verified");
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });

    ctx.command("最终同意").action(async ({ session }) => {
        const { id, username } = await 玩家检查(ctx, session);

        const entry = Array.from(绑定任务池.entries()).find(
            ([_, t]) => t.ownerId === id && t.targetUserId !== "",
        );

        if (!entry) return 取文案(session, "textwar.common.cross-platform.bind-account.no-pending");
        const [code, task] = entry;

        try {
            await ctx.database.set("征战玩家配置表", task.ownerId, {
                [task.targetPlatform]: task.targetUserId,
            });

            clearTimeout(task.timer);
            绑定任务池.delete(code);

            return 带横幅回复(session, "textwar.common.cross-platform.bind-account.done", {
                user: username,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export const 跨端指令 = [我的UID, 他的UID, 绑定账户, 我的账户配置, 绑定地区, 地区配置];
