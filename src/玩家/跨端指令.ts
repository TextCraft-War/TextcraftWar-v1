import type { Context } from "koishi";
import { 带横幅回复, 用户检查, 目标解析 } from "#/共享";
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

                return `${目标用户名} 的UID是：${目标用户资料.uid}`;
            } catch (error) {
                return (error as Error).message;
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
                return `你的UID是：${uid}`;
            } catch (error) {
                return (error as Error).message;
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
                return `===[征战文游]===
${用户配置.username} 同志！
以下是你的账号配置：
■ UID: ${用户配置.uid}
□ QQ: ${用户配置.onebot ?? "未绑定"}
□ TG: ${用户配置.telegram ?? "未绑定"}
□ Discord: ${用户配置.discord ?? "未绑定"}
上次改名日期: ${用户配置.上次改名日期 ?? "无记录"}`;
            } catch (error) {
                return (error as Error).message;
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

                return `===[征战文游]===
以下是此地区配置：
■ 地区编号: ${地区编号}
■ 地区名称: ${展示地区名称}
□ QQ: ${地区配置资料.onebot ?? "未绑定"}
□ TG: ${地区配置资料.telegram ?? "未绑定"}
□ Discord: ${地区配置资料.discord ?? "未绑定"}
上次改名日期: ${地区配置资料.上次改名日期 ?? "无记录"}`;
            } catch (error) {
                return (error as Error).message;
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
                return "请提供地区编号";
            }

            用户检查(session);
            const platform = session.platform;
            const 群聊ID = session?.guildId?.trim();
            if (!群聊ID) {
                return "请在群聊中使用该指令";
            }

            const { 地区编号: 目标地区编号, 地区配置资料 } = await 地区解析(ctx, 规范地区编号);

            if (!联军资料.联军地区列表.includes(目标地区编号)) {
                return "只能绑定本联军控制地区";
            }

            const 当前群绑定列表 = await ctx.database.get("征战地区配置表", {
                [platform]: 群聊ID,
            });
            const 当前群其他绑定 = 当前群绑定列表.find((记录) => 记录.地区编号 !== 目标地区编号);
            if (当前群其他绑定) {
                return `当前群已绑定地区：${当前群其他绑定.地区编号}`;
            }

            const 已绑定群聊 = 地区配置资料[platform as "onebot" | "discord" | "telegram"];
            if (已绑定群聊 && 已绑定群聊 !== 群聊ID) {
                return "该地区在当前平台已绑定其他群聊";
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

            return 带横幅回复(`${username} 同志！
地区绑定成功：${目标地区编号}`);
        } catch (error) {
            return (error as Error).message;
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

            return 带横幅回复(`${username} 同志!
您的验证码为：${code}
请在5分钟内在目标平台输入:
  确认绑定 ${code}`);
        } catch (error) {
            return (error as Error).message;
        }
    });

    ctx.command("确认绑定 <code:string>").action(async ({ session }, code) => {
        try {
            const task = 绑定任务池.get(code);
            if (!task) return "验证码无效或已过期";

            用户检查(session);
            if (!session.userId) return "无法获取用户信息";
            if (!session.platform) return "无法获取平台信息";
            const platform = session.platform;
            const userId = session.userId;

            const [existing] = await ctx.database.get("征战玩家表", {
                [platform]: userId,
            });
            if (existing) return "此社交账号已有关联角色，无法重复绑定";

            task.targetPlatform = platform;
            task.targetUserId = userId;

            return 带横幅回复(`安全令牌验证成功！
请用原平台账号输入:
  最终同意`);
        } catch (error) {
            return (error as Error).message;
        }
    });

    ctx.command("最终同意").action(async ({ session }) => {
        const { id, username } = await 玩家检查(ctx, session);

        const entry = Array.from(绑定任务池.entries()).find(
            ([_, t]) => t.ownerId === id && t.targetUserId !== "",
        );

        if (!entry) return "当前没有待确认的绑定申请。";
        const [code, task] = entry;

        try {
            await ctx.database.set("征战玩家配置表", task.ownerId, {
                [task.targetPlatform]: task.targetUserId,
            });

            clearTimeout(task.timer);
            绑定任务池.delete(code);

            return 带横幅回复(`${username} 同志!
双向握手成功
账号互通已完成！`);
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export const 跨端指令 = [我的UID, 他的UID, 绑定账户, 我的账户配置, 绑定地区, 地区配置];
