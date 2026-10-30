import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 设置工资(ctx: Context) {
    ctx.command("设置工资 <工资:number>").action(async ({ session }, 工资) => {
        try {
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            // 验证工资输入
            if (工资 === undefined || 工资 === null) {
                return 取文案(session, "textwar.player.worker.wage.missing-value");
            }

            // 检查工资是否为整数
            if (!Number.isInteger(工资)) {
                return 取文案(session, "textwar.player.worker.wage.not-integer");
            }

            // 检查工资范围
            if (工资 < 0 || 工资 > 用户资料.生产技术) {
                return 取文案(session, "textwar.player.worker.wage.out-of-range", {
                    user: username,
                    max: 用户资料.生产技术,
                    value: 工资,
                });
            }

            // 更新工资
            await ctx.database.set(
                "征战玩家表",
                {
                    id: id,
                },
                {
                    工人工资: 工资,
                },
            );

            const 最低工资 = Math.floor(用户资料.生产技术 / 2);
            const 工资状态 =
                工资 >= 最低工资
                    ? 取文案(session, "textwar.player.worker.wage.stable")
                    : 取文案(session, "textwar.player.worker.wage.unstable");

            return 取文案(session, "textwar.player.worker.wage.reply", {
                user: username,
                wage: 工资,
                min: 最低工资,
                status: 工资状态,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
