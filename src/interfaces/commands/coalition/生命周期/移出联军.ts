import type { Context } from "koishi";
import { 目标解析 } from "#/interfaces/commands/common/target";
import { 尝试发送联军信号塔通报 } from "#ctx/beacon";
import { 玩家联军权限设置, 玩家联军检查, 移除联军成员, 获取联军权限等级 } from "#ctx/coalition";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 移出联军(ctx: Context) {
    ctx.command("移出联军 <目标:string>")
        .alias("踢出联军")
        .action(async ({ session }, 目标) => {
            try {
                会话检查(session);
                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "移出联军");
                const { uid, username, 联军资料, 联军编号, 权限等级 } = await 玩家联军检查(
                    ctx,
                    session,
                    {
                        最低权限等级: 权限等级需求,
                        是否必须在成员列表: true,
                    },
                );

                const 输入目标 = 目标?.trim();
                if (!输入目标) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.specify-target");
                }

                const { 目标用户ID, 目标用户名, 目标用户资料 } = await 目标解析(
                    ctx,
                    session,
                    输入目标,
                );

                const 目标UID = 目标用户资料.uid;
                if (目标UID === uid) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.self");
                }

                if (目标用户资料.所在联军 !== 联军编号) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.not-in-coalition", {
                        target: 目标用户名,
                    });
                }

                if (!联军资料.联军成员列表?.[目标UID]) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.not-in-members", {
                        target: 目标用户名,
                    });
                }

                if (联军资料.联军元首 === 目标UID) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.leader");
                }

                const 目标权限等级 = 获取联军权限等级(联军资料, 目标UID);
                if (权限等级 <= 目标权限等级) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.no-permission");
                }

                await 移除联军成员(ctx, {
                    联军编号,
                    联军资料,
                    目标UID,
                    目标用户ID,
                });

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.lifecycle.kick.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.lifecycle.kick.beacon-content", {
                        user: username,
                        target: 目标用户名,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.lifecycle.kick.reply", {
                    user: username,
                    target: 目标用户名,
                    code: 联军编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
