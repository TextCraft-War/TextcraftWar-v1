import type { Context } from "koishi";
import { 尝试发送联军信号塔通报 } from "#ctx/beacon";
import {
    校验联军权限动作,
    校验联军权限等级,
    玩家联军权限设置,
    玩家联军检查,
    联军权限动作列表,
    获取政体可设置最小权限等级,
    设置联军操作权限,
} from "#ctx/coalition";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 设置联军权限(ctx: Context) {
    ctx.command("设置联军权限 <操作:string> <权限等级:number>")
        .alias("设置权限")
        .action(async ({ session }, 操作, 权限等级) => {
            try {
                会话检查(session);
                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "设置联军权限");
                const { username, 联军编号, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 权限等级需求,
                    是否必须在成员列表: true,
                });

                const 目标操作 = 操作?.trim();
                if (!目标操作 || !校验联军权限动作(目标操作)) {
                    return 取文案(
                        session,
                        "textwar.coalition.power.set-permission.invalid-action",
                        {
                            actions: 联军权限动作列表.join(" / "),
                        },
                    );
                }

                if (!校验联军权限等级(权限等级)) {
                    return 取文案(session, "textwar.coalition.power.invalid-level");
                }

                const 最小可设置等级 = 获取政体可设置最小权限等级(联军资料.联军政治体制, 目标操作);

                if (权限等级 < 最小可设置等级) {
                    return 取文案(session, "textwar.coalition.power.set-permission.min-level", {
                        polity: 联军资料.联军政治体制,
                        action: 目标操作,
                        minLevel: 最小可设置等级,
                    });
                }

                await 设置联军操作权限(ctx, 联军编号, 目标操作, 权限等级);

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.power.beacon-title"),
                    通报内容: 取文案(
                        session,
                        "textwar.coalition.power.set-permission.beacon-content",
                        {
                            user: username,
                            action: 目标操作,
                            level: 权限等级,
                        },
                    ),
                });

                return 带横幅回复(session, "textwar.coalition.power.set-permission.reply", {
                    user: username,
                    action: 目标操作,
                    level: 权限等级,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
