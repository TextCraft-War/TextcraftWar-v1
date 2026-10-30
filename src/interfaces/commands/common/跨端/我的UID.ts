import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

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
