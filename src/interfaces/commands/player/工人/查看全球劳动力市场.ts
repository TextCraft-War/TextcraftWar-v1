import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 查看全球劳动力市场(ctx: Context) {
    ctx.command("查看全球劳动力市场")
        .alias("全球劳动力市场")
        .alias("劳动力市场")
        .alias("人才市场")
        .action(async ({ session }) => {
            try {
                await 玩家检查(ctx, session);

                // 格式化数字显示

                const [全球数据] = await ctx.database.get("征战全球数据表", {
                    id: "global",
                });
                const 全球劳动力 = 全球数据?.全球劳动力市场 ?? 0;

                return 取文案(session, "textwar.player.worker.market.reply", {
                    workers: 格式化(全球劳动力),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
