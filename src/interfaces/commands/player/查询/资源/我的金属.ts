import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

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
