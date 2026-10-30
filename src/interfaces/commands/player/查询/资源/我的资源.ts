import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的资源(ctx: Context) {
    ctx.command("我的资源").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            // 格式化数字显示

            return 取文案(session, "textwar.player.query.resources.reply", {
                user: username,
                oil: 格式化(用户资料.石油),
                steel: 格式化(用户资料.钢铁),
                aluminium: 格式化(用户资料.金属铝),
                ironOre: 格式化(用户资料.铁矿石),
                bauxite: 格式化(用户资料.铝土矿),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
