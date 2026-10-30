import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";

export function 招募工人(ctx: Context) {
    ctx.command("招募工人 <数量:number>").action(async ({ session }, 数量) => {
        try {
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);
            const [全球数据] = await ctx.database.get("征战全球数据表", {
                id: "global",
            });
            if (!全球数据) {
                return 取文案(session, "textwar.player.worker.hire.data-missing");
            }

            // 格式化数字显示

            if (!数量) {
                // 原模板未 trim：保留横幅前的行首换行，确保输出逐字一致
                return `\n${带横幅回复(session, "textwar.player.worker.hire.usage", {
                    user: username,
                })}`;
            }

            if (数量 <= 0 || !Number.isInteger(数量)) {
                return 取文案(session, "textwar.player.worker.hire.invalid-count");
            }

            if (数量 > 用户资料.工人招募限额) {
                return 取文案(session, "textwar.player.worker.hire.over-limit");
            }

            if (数量 > 全球数据.全球劳动力市场) {
                return 取文案(session, "textwar.player.worker.hire.market-short");
            }

            const 花费 = 数量 * 全球数据.全球平均工资 * 6;
            if (花费 > 用户资料.生活资料) {
                return 取文案(session, "textwar.player.worker.hire.supplies-short");
            }

            const 新生活资料 = 用户资料.生活资料 - 花费;
            const 新工人数量 = 用户资料.工人 + 数量;
            const 新招募限额 = 用户资料.工人招募限额 - 数量;
            const 新全球劳动力市场 = 全球数据.全球劳动力市场 - 数量;

            await ctx.database.set(
                "征战玩家表",
                {
                    id: id,
                },
                {
                    生活资料: 新生活资料,
                    工人: 新工人数量,
                    工人招募限额: 新招募限额,
                },
            );
            await ctx.database.set(
                "征战全球数据表",
                {
                    id: "global",
                },
                {
                    全球劳动力市场: 新全球劳动力市场,
                },
            );

            return 带横幅回复(session, "textwar.player.worker.hire.reply", {
                user: username,
                oldWorkers: 格式化(用户资料.工人),
                newWorkers: 格式化(新工人数量),
                oldLimit: 格式化(用户资料.工人招募限额),
                newLimit: 格式化(新招募限额),
                oldSupplies: 格式化(用户资料.生活资料),
                newSupplies: 格式化(新生活资料),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
