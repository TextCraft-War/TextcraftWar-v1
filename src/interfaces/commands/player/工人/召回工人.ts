import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 召回工人(ctx: Context) {
    ctx.command("召回工人 <数量:number> ")
        .alias("召回")
        .action(async ({ session }, 数量) => {
            try {
                const { id, username, 用户资料 } = await 玩家检查(ctx, session);

                // 格式化数字显示

                // 输入验证
                if (!数量 || 数量 <= 0 || !Number.isInteger(数量)) {
                    return 取文案(session, "textwar.player.worker.recall.invalid-count");
                }

                if (数量 > 用户资料.休假工人) {
                    return 取文案(session, "textwar.player.worker.recall.workers-short", {
                        have: 格式化(用户资料.休假工人),
                        count: 格式化(数量),
                    });
                }

                if (用户资料.小时是否生产 === false) {
                    return 取文案(session, "textwar.player.worker.recall.not-produced");
                }

                const 新工人数 = 用户资料.工人 + 数量;
                const 新休假工人数 = 用户资料.休假工人 - 数量;

                await ctx.database.set(
                    "征战玩家表",
                    {
                        id: id,
                    },
                    {
                        工人: 新工人数,
                        休假工人: 新休假工人数,
                    },
                );

                return 取文案(session, "textwar.player.worker.recall.reply", {
                    user: username,
                    old: 格式化(用户资料.休假工人),
                    new: 格式化(新休假工人数),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
