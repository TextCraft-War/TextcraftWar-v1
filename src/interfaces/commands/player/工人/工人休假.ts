import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";

export function 工人休假(ctx: Context) {
    ctx.command("工人休假 <数量:number>").action(async ({ session }, 数量) => {
        try {
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            // 格式化数字显示

            // 输入验证
            if (!数量 || 数量 <= 0 || !Number.isInteger(数量)) {
                return 取文案(session, "textwar.player.worker.vacation.invalid-count");
            }

            if (数量 > 用户资料.工人) {
                return 取文案(session, "textwar.player.worker.vacation.workers-short", {
                    have: 格式化(用户资料.工人),
                    count: 格式化(数量),
                });
            }

            if (用户资料.小时是否生产 === true) {
                return 取文案(session, "textwar.player.worker.vacation.already-produced");
            }

            // 计算休假后的数据
            const 新工人数 = 用户资料.工人 - 数量;
            const 总工人数 = 用户资料.工人 + 用户资料.地下工人 + 用户资料.休假工人;
            const 新休假工人数 = 用户资料.休假工人 + 数量;
            const 未休假工人数 = 用户资料.工人 + 用户资料.地下工人;

            // 计算稳定度提升
            // 比值 = 休假工人 / 未休假工人数（修改后的数据）
            const 总休假比值 = Math.min(100, (新休假工人数 / 总工人数) * 100);
            const 新休假比值 = Math.min(100, (数量 / 未休假工人数) * 100);
            const 稳定度提升 = Math.floor(新休假比值 * 10) / 100;
            const 新稳定度 = Math.min(100, 用户资料.稳定度 + 稳定度提升);

            // 更新数据库
            await ctx.database.set(
                "征战玩家表",
                {
                    id: id,
                },
                {
                    工人: 新工人数,
                    休假工人: 新休假工人数,
                    稳定度: 新稳定度,
                },
            );

            return 带横幅回复(session, "textwar.player.worker.vacation.reply", {
                user: username,
                oldWorkers: 格式化(用户资料.工人),
                newWorkers: 格式化(新工人数),
                oldVacation: 格式化(用户资料.休假工人),
                newVacation: 格式化(新休假工人数),
                oldStability: 用户资料.稳定度.toFixed(2),
                newStability: 新稳定度.toFixed(2),
                ratio: 总休假比值.toFixed(2),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
