import type { Context } from "koishi";
import { 目标解析 } from "#/interfaces/commands/common/target";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 他的全部资料(ctx: Context) {
    ctx.command("他的全部资料 <目标>", {
        authority: 3,
    }).action(async ({ session }, 目标) => {
        try {
            const { 目标用户名, 目标用户资料 } = await 目标解析(ctx, session, 目标);

            return 取文案(session, "textwar.admin.audit.profile.reply", {
                user: 目标用户名,
                supplies: 格式化(目标用户资料.生活资料),
                tech: 目标用户资料.科技等级,
                productionTech: 目标用户资料.生产技术,
                workers: 格式化(目标用户资料.工人),
                undergroundWorkers: 格式化(目标用户资料.地下工人),
                vacationWorkers: 格式化(目标用户资料.休假工人),
                oil: 格式化(目标用户资料.石油),
                steel: 格式化(目标用户资料.钢铁),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
