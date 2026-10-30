import type { Context } from "koishi";
import { 尝试发送联军信号塔通报 } from "#ctx/beacon";
import { 玩家联军检查, 移除联军成员 } from "#ctx/coalition";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 退出联军(ctx: Context) {
    ctx.command("退出联军")
        .alias("退出国家")
        .alias("退军")
        .action(async ({ session }) => {
            try {
                会话检查(session);
                const { id, uid, username, 联军资料, 联军编号 } = await 玩家联军检查(ctx, session, {
                    是否必须在成员列表: true,
                });

                if (联军资料.联军元首 === uid) {
                    return 取文案(session, "textwar.coalition.lifecycle.leave.is-leader");
                }

                await 移除联军成员(ctx, {
                    联军编号,
                    联军资料,
                    目标UID: uid,
                    目标用户ID: id,
                });

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.lifecycle.leave.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.lifecycle.leave.beacon-content", {
                        user: username,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.lifecycle.leave.reply", {
                    user: username,
                    name: 联军资料.联军名称,
                    code: 联军编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
