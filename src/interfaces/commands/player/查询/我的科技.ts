import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的科技(ctx: Context) {
    ctx.command("我的科技").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            // 格式化数字显示

            const 科技池进度 = Math.floor((用户资料.科技池投入 / 用户资料.科技池容量) * 100);

            return 取文案(session, "textwar.player.query.tech.reply", {
                user: username,
                level: 格式化(用户资料.科技等级),
                blueprints: 格式化(用户资料.科技蓝图),
                progress: 科技池进度,
                capacity: 格式化(用户资料.科技池容量),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
