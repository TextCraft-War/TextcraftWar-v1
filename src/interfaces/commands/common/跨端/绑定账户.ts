import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 用户检查 } from "#shared/session";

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

            // 1. 清理过期任务池
            for (const [code, task] of 绑定任务池.entries()) {
                if (task.ownerId === id) {
                    clearTimeout(task.timer);
                    绑定任务池.delete(code);
                }
            }

            // 2. 生成 6 位随机码
            const code = Math.floor(100000 + Math.random() * 900000).toString();

            // 3. 存入内存，5 分钟后自动删除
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

            // 检查这个 Discord 号是不是已经绑了别人
            const [existing] = await ctx.database.get("征战玩家表", {
                [platform]: userId,
            });
            if (existing)
                return 取文案(session, "textwar.common.cross-platform.bind-account.already-bound");

            // 记录下目标信息
            task.targetPlatform = platform;
            task.targetUserId = userId;

            return 带横幅回复(session, "textwar.common.cross-platform.bind-account.verified");
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });

    ctx.command("最终同意").action(async ({ session }) => {
        const { id, username } = await 玩家检查(ctx, session);

        // 在池子里找“属于我”且“对方已填好信息”的任务
        const entry = Array.from(绑定任务池.entries()).find(
            ([_, t]) => t.ownerId === id && t.targetUserId !== "",
        );

        if (!entry) return 取文案(session, "textwar.common.cross-platform.bind-account.no-pending");
        const [code, task] = entry;

        try {
            // 写入数据库对应的平台字段
            await ctx.database.set("征战玩家配置表", task.ownerId, {
                [task.targetPlatform]: task.targetUserId,
            });

            // 清理定时器和内存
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
