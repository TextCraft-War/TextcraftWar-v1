import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的地堡(ctx: Context) {
    ctx.command("我的地堡").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            const 工厂状态 = 用户资料.是否有地下工厂
                ? 取文案(session, "textwar.player.bunker.mine.built")
                : 取文案(session, "textwar.player.bunker.mine.not-built");
            const 机库状态 = 用户资料.是否有地下机库
                ? 取文案(session, "textwar.player.bunker.mine.built")
                : 取文案(session, "textwar.player.bunker.mine.not-built");
            const 弹药库状态 = 用户资料.是否有地下弹药库
                ? 取文案(session, "textwar.player.bunker.mine.built")
                : 取文案(session, "textwar.player.bunker.mine.not-built");

            return 取文案(session, "textwar.player.bunker.mine.reply", {
                user: username,
                factory: 工厂状态,
                hangar: 机库状态,
                ammo: 弹药库状态,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
