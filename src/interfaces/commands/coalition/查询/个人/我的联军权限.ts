import type { Context } from "koishi";
import { 玩家联军检查, 联军权限动作列表, 获取联军权限配置 } from "#ctx/coalition";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";

export function 我的联军权限(ctx: Context) {
    ctx.command("我的联军权限")
        .alias("我的权限")
        .action(async ({ session }) => {
            try {
                const { username, 联军编号, 权限等级 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 1,
                    是否必须在成员列表: true,
                });

                const 联军权限配置 = await 获取联军权限配置(ctx, 联军编号);
                const 权限详情 = 联军权限动作列表
                    .map((动作) =>
                        取文案(session, "textwar.coalition.query.my-permissions.entry", {
                            action: 动作,
                            level: 联军权限配置[动作],
                        }),
                    )
                    .join("\n");

                return 带横幅回复(session, "textwar.coalition.query.my-permissions.reply", {
                    user: username,
                    level: 权限等级,
                    id: 联军编号,
                    detail: 权限详情,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
