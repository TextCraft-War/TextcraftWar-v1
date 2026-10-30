import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 使用科技蓝图(ctx: Context) {
    ctx.command("使用科技蓝图 <数量:number>").action(async ({ session }, 数量) => {
        try {
            会话检查(session);
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            // 格式化数字显示

            if (!数量 || 数量 <= 0 || !Number.isInteger(数量)) {
                return 取文案(session, "textwar.player.tech.use-blueprint.count-invalid");
            }

            if (数量 > 用户资料.科技蓝图) {
                return 取文案(session, "textwar.player.tech.use-blueprint.not-enough", {
                    have: 用户资料.科技蓝图,
                });
            }

            const 新科技蓝图 = 用户资料.科技蓝图 - 数量;
            const 新科技等级 = 用户资料.科技等级 + 数量;

            if (新科技等级 > 3000) {
                return 取文案(session, "textwar.player.tech.use-blueprint.cap", {
                    max: 3000 - 用户资料.科技等级,
                });
            }

            await ctx.database.set(
                "征战玩家表",
                {
                    id: id,
                },
                {
                    科技蓝图: 新科技蓝图,
                    科技等级: 新科技等级,
                },
            );

            return 取文案(session, "textwar.player.tech.use-blueprint.reply", {
                user: username,
                oldLevel: 用户资料.科技等级,
                newLevel: 新科技等级,
                oldBlueprints: 格式化(用户资料.科技蓝图),
                newBlueprints: 格式化(新科技蓝图),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
