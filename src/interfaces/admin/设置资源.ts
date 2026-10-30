import type { Context } from "koishi";
import { 目标解析 } from "#/interfaces/commands/common/target";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 设置资源(ctx: Context) {
    ctx.command("设置资源 <目标> <资源类型> <数量>", {
        authority: 3,
    }).action(async ({ session }, 目标, 资源类型, 数量) => {
        try {
            const { 目标用户ID } = await 目标解析(ctx, session, 目标);

            // 类型转换：支持 true/false/1/0/字符串
            let value: number | boolean;
            if (数量 === "true") {
                value = true;
            } else if (数量 === "false") {
                value = false;
            } else if (!Number.isNaN(Number(数量))) {
                value = Number(数量);
            } else {
                return 取文案(session, "textwar.admin.set-resource.invalid-value");
            }

            await ctx.database.set(
                "征战玩家表",
                {
                    id: 目标用户ID,
                },
                {
                    [资源类型]: value,
                },
            );

            return 取文案(session, "textwar.admin.set-resource.reply", {
                target: 目标,
                type: 资源类型,
                value: typeof value === "number" ? 格式化(value) : String(value),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
