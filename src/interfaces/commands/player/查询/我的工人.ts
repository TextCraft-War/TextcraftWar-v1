import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的工人(ctx: Context) {
    ctx.command("我的工人").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            // 格式化数字显示

            return 取文案(session, "textwar.player.query.workers.reply", {
                user: username,
                workers: 格式化(用户资料.工人),
                vacation: 格式化(用户资料.休假工人),
                wage: 用户资料.工人工资,
                tech: 用户资料.生产技术,
                productivity: 格式化(用户资料.工人 * 用户资料.生产技术),
                factory: 格式化(用户资料.厂房),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
