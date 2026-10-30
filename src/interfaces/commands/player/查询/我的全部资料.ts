import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的全部资料(ctx: Context) {
    ctx.command("我的全部资料").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return 取文案(session, "textwar.player.query.full-profile.reply", {
                user: username,
                supplies: 格式化(用户资料.生活资料),
                tech: 用户资料.科技等级,
                produceTech: 用户资料.生产技术,
                workers: 格式化(用户资料.工人),
                underground: 格式化(用户资料.地下工人),
                vacation: 格式化(用户资料.休假工人),
                oil: 格式化(用户资料.石油),
                steel: 格式化(用户资料.钢铁),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
