import type { Context } from "koishi";
import { 目标解析 } from "#/interfaces/commands/common/target";
import { 尝试发送联军信号塔通报 } from "#ctx/beacon";
import { 玩家联军检查, 联军政体, 获取联军成员权限等级, 设置成员权限等级 } from "#ctx/coalition";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

function 解析权限等级输入(输入: number): 1 | 2 | 3 | 4 | null {
    if (!Number.isInteger(输入)) {
        return null;
    }

    if (输入 < 1 || 输入 > 4) {
        return null;
    }

    return 输入 as 1 | 2 | 3 | 4;
}

export function 提权(ctx: Context) {
    ctx.command("设置权限等级 <目标:string> <权限等级:number>")
        .alias("提权")
        .alias("降权")
        .alias("设置成员权限")
        .action(async ({ session }, 目标, 权限等级) => {
            try {
                会话检查(session);
                const { uid, username, 联军资料, 联军编号 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 4,
                    是否必须在成员列表: true,
                });

                const 输入目标 = 目标?.trim();
                if (!输入目标) {
                    return 取文案(session, "textwar.coalition.power.specify-target");
                }

                const 输入等级 = 解析权限等级输入(权限等级);
                if (输入等级 === null) {
                    return 取文案(session, "textwar.coalition.power.invalid-level");
                }

                if (输入等级 === 4) {
                    return 取文案(session, "textwar.coalition.power.set-level.level4-reserved");
                }

                const { 目标用户名, 目标用户资料 } = await 目标解析(ctx, session, 输入目标);

                const 目标UID = 目标用户资料.uid;
                if (目标UID === uid) {
                    return 取文案(session, "textwar.coalition.power.set-level.self");
                }

                if (目标用户资料.所在联军 !== 联军编号) {
                    return 取文案(session, "textwar.coalition.power.not-in-coalition", {
                        target: 目标用户名,
                    });
                }

                const 目标当前权限等级 = 获取联军成员权限等级(联军资料, 目标UID);

                if (联军资料.联军政治体制 === 联军政体.民主制) {
                    return 取文案(session, "textwar.coalition.power.set-level.democracy-forbidden");
                }

                if (联军资料.联军政治体制 === 联军政体.威权制) {
                    if (目标当前权限等级 === 4) {
                        return 取文案(
                            session,
                            "textwar.coalition.power.set-level.authoritarian-level4",
                        );
                    }
                }

                const 权限列表更新 = 设置成员权限等级(联军资料, 目标UID, 输入等级);

                await ctx.database.set(
                    "征战联军表",
                    {
                        联军编号,
                    },
                    权限列表更新,
                );

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.power.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.power.set-level.beacon-content", {
                        user: username,
                        target: 目标用户名,
                        level: 输入等级,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.power.set-level.reply", {
                    user: username,
                    target: 目标用户名,
                    level: 输入等级,
                    code: 联军编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
