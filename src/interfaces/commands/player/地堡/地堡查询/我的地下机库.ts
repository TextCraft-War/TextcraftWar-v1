import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的地下机库(ctx: Context) {
    ctx.command("我的地下机库").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            // 格式化数字显示

            return 取文案(session, "textwar.player.bunker.underground-hangar.reply", {
                user: username,
                scout: 格式化(用户资料.地下侦察机),
                fighter: 格式化(用户资料.地下战斗机),
                awacs: 格式化(用户资料.地下预警机),
                tacticalBomber: 格式化(用户资料.地下战术轰炸机),
                strategicBomber: 格式化(用户资料.地下战略轰炸机),
                stealthBomber: 格式化(用户资料.地下隐形轰炸机),
                heavyTransport: 格式化(用户资料.地下大型运输机),
                lightTransport: 格式化(用户资料.地下小型运输机),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
