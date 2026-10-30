import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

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
