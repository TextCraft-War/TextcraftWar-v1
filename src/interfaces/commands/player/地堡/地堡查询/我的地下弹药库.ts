import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的地下弹药库(ctx: Context) {
    ctx.command("我的地下弹药库")
        .alias("我的弹药库")
        .alias("弹药库")
        .action(async ({ session }) => {
            try {
                const { username, 用户资料 } = await 玩家检查(ctx, session);

                // 格式化数字显示

                return 取文案(session, "textwar.player.bunker.underground-ammo.reply", {
                    user: username,
                    rockets: 格式化(用户资料.地下火箭弹),
                    ammo: 格式化(用户资料.地下防空弹药),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
