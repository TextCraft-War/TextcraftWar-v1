import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的钢铁(ctx: Context) {
    ctx.command("我的钢铁").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.query.shared.intel-reply", {
                user: username,
                list: [
                    取文案(session, "textwar.player.query.shared.entry-steel", {
                        value: 格式化(用户资料.钢铁),
                    }),
                    取文案(session, "textwar.player.query.shared.entry-iron-ore", {
                        value: 格式化(用户资料.铁矿石 ?? 0),
                    }),
                ].join("\n"),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
