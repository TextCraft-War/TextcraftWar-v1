import type { Context } from "koishi";
import { 玩家联军检查 } from "#ctx/coalition";
import { 军队命名工作流, 军队解析 } from "#ctx/military";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 军队命名(ctx: Context) {
    ctx.command("军队命名 <编号:number> <名称:text>")
        .alias("命名军队")
        .action(async ({ session }, 编号, 名称) => {
            try {
                会话检查(session);
                const 结果 = await 玩家联军检查(ctx, session);
                const 军队 = await 军队解析(ctx, 编号);
                if (军队.所属联军编号 !== 结果.联军编号) {
                    return 取文案(session, "textwar.military.name-army.not-own-army");
                }

                const { 工单编号, 完整名称 } = await 军队命名工作流(
                    ctx,
                    结果.联军资料,
                    军队,
                    结果,
                    名称,
                );

                return 取文案(session, "textwar.military.name-army.reply", {
                    ticket: 工单编号,
                    id: 军队.id,
                    number: 军队.番号,
                    name: 完整名称,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
