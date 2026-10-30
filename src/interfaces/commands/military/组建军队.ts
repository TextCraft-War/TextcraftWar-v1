import type { Context } from "koishi";
import { 玩家联军检查, 获取联军操作权限 } from "#ctx/coalition";
import { 军队解析, 组建军队工作流, 解散军队工作流 } from "#ctx/military";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 组建军队(ctx: Context) {
    ctx.command("组建军队 [名称:text]")
        .alias("建立军队")
        .action(async ({ session }, 名称) => {
            try {
                会话检查(session);
                const 结果 = await 玩家联军检查(ctx, session);
                const {
                    军队编号,
                    番号,
                    名称: 默认名称,
                    审核工单编号,
                } = await 组建军队工作流(ctx, 结果.联军资料, 结果, 名称);

                return 取文案(session, "textwar.military.build-army.found.reply", {
                    user: 结果.username,
                    id: 军队编号,
                    number: 番号,
                    name: 默认名称,
                    pending: 审核工单编号
                        ? 取文案(session, "textwar.military.build-army.found.custom-pending", {
                              ticket: 审核工单编号,
                          })
                        : 取文案(session, "textwar.military.build-army.found.custom-hint"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 解散军队(ctx: Context) {
    ctx.command("解散军队 <编号:number>").action(async ({ session }, 编号) => {
        try {
            会话检查(session);
            const 结果 = await 玩家联军检查(ctx, session);
            const 军队 = await 军队解析(ctx, 编号);
            if (军队.所属联军编号 !== 结果.联军编号) {
                return 取文案(session, "textwar.military.build-army.disband.not-own-army");
            }

            // 指挥官本人 或 联军政治权限（分配军队）
            if (军队.指挥官UID !== 结果.uid) {
                const 所需等级 = await 获取联军操作权限(ctx, 结果.联军编号, "分配军队");
                if (结果.权限等级 < 所需等级) {
                    return 取文案(
                        session,
                        "textwar.military.build-army.disband.permission-denied",
                        {
                            level: 所需等级,
                        },
                    );
                }
            }

            await 解散军队工作流(ctx, 军队, 结果);
            return 取文案(session, "textwar.military.build-army.disband.reply", {
                id: 军队.id,
                name: 军队.名称,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
