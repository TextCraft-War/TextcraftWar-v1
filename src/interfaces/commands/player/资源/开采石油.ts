import type { Context } from "koishi";
import { TRandom } from "#/infrastructure";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";

export function 开采石油(ctx: Context) {
    ctx.command("开采石油")
        .alias("生产石油")
        .action(async ({ session }) => {
            try {
                const { id, username, 用户资料 } = await 玩家检查(ctx, session);

                // 格式化数字显示

                if (用户资料.生产次数 <= 0) {
                    return 取文案(session, "textwar.player.resource.shared.no-attempts");
                }

                if (用户资料.工人 < 400) {
                    return 取文案(session, "textwar.player.resource.shared.workers-short", {
                        action: 取文案(session, "textwar.player.resource.shared.label-drill-oil"),
                    });
                }

                if (用户资料.生活资料 < 2000) {
                    return 取文案(session, "textwar.player.resource.shared.supplies-short", {
                        action: 取文案(session, "textwar.player.resource.shared.label-drill-oil"),
                    });
                }

                const 增加的石油 = TRandom(6, 13, 40);
                const 原本的石油 = 用户资料.石油;
                const 增加后的石油 = 用户资料.石油 + 增加的石油;

                await ctx.database.set(
                    "征战玩家表",
                    {
                        id: id,
                    },
                    {
                        石油: 增加后的石油,
                        生活资料: 用户资料.生活资料 - 2000,
                        生产次数: 用户资料.生产次数 - 1,
                    },
                );
                return 带横幅回复(session, "textwar.player.resource.drill-oil.reply", {
                    user: username,
                    from: 格式化(原本的石油),
                    to: 格式化(增加后的石油),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
