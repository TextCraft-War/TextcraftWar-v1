import type { Context } from "koishi";
import { 玩家联军权限设置, 玩家联军检查 } from "#ctx/coalition";
import { 格式化 } from "#shared/format";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 分配历史记录(ctx: Context) {
    ctx.command("分配历史记录")
        .alias("查看分配历史")
        .alias("联军分配历史")
        .alias("资料分配记录")
        .action(async ({ session }) => {
            try {
                会话检查(session);
                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "分配历史记录");
                const { username, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 权限等级需求,
                    是否必须在成员列表: true,
                });

                const 历史列表 = (联军资料.生活资料分配记录 ?? []).slice(0, 20);

                const 文本 = 历史列表.length
                    ? 历史列表
                          .map((记录, 索引) =>
                              取文案(session, "textwar.coalition.assign.log.entry", {
                                  index: 索引 + 1,
                                  time: 记录.时间,
                                  assigner: 记录.分配者,
                                  receiver: 记录.接收方,
                                  amount: 格式化(记录.数量),
                              }),
                          )
                          .join("\n")
                    : 取文案(session, "textwar.coalition.assign.log.empty");

                return 带横幅回复(session, "textwar.coalition.assign.log.reply", {
                    user: username,
                    list: 文本,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
