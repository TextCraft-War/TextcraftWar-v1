import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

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
