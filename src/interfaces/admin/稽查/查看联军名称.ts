import type { Context } from "koishi";
import { 目标联军解析 } from "#/interfaces/commands/common/target";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 查看联军名称(ctx: Context) {
    ctx.command("查看联军名称 <目标>", {
        authority: 2,
    }).action(async ({ session }, 目标) => {
        try {
            const { 联军资料 } = await 目标联军解析(ctx, session, 目标);

            return 取文案(session, "textwar.admin.audit.coalition-name.reply", {
                name: 联军资料.联军名称,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
