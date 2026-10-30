import type { Context } from "koishi";
import { 目标解析 } from "#/interfaces/commands/common/target";
import { 尝试发送联军信号塔通报 } from "#ctx/beacon";
import { 玩家联军权限设置, 玩家联军检查 } from "#ctx/coalition";
import { 更新玩家资料 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 带横幅回复, 抛文案错误, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 分配生活资料(ctx: Context) {
    ctx.command("分配生活资料 <数量:number> [目标:string]")
        .alias("联军分配生活资料")
        .alias("配给资料")
        .alias("分配资料")
        .alias("分配资本")
        .action(async ({ session }, 数量, 目标) => {
            try {
                会话检查(session);
                if (!Number.isInteger(数量) || 数量 <= 0) {
                    抛文案错误("textwar.coalition.assign.supplies.invalid-amount");
                }

                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "分配生活资料");
                const { id, uid, username, 用户资料, 联军编号, 联军资料 } = await 玩家联军检查(
                    ctx,
                    session,
                    {
                        最低权限等级: 权限等级需求,
                        是否必须在成员列表: true,
                    },
                );

                let 接收者ID = id;
                let 接收者UID = uid;
                let 接收者显示名 = username;
                let 接收者当前生活资料 = 用户资料.生活资料 ?? 0;

                const 输入目标 = 目标?.trim();
                if (输入目标) {
                    const { 目标用户ID, 目标用户名, 目标用户资料 } = await 目标解析(
                        ctx,
                        session,
                        输入目标,
                    );

                    if (目标用户资料.所在联军 !== 联军编号) {
                        抛文案错误("textwar.coalition.assign.supplies.target-not-in-coalition");
                    }

                    const [目标配置] = await ctx.database.get("征战玩家配置表", {
                        id: 目标用户ID,
                    });

                    接收者ID = 目标用户ID;
                    接收者UID = 目标配置?.uid ?? 目标用户名;
                    接收者显示名 = 目标用户名;
                    接收者当前生活资料 = 目标用户资料.生活资料 ?? 0;
                }

                if ((联军资料.联军生活资料 ?? 0) < 数量) {
                    抛文案错误("textwar.coalition.assign.supplies.insufficient", {
                        have: 格式化(联军资料.联军生活资料 ?? 0),
                        need: 格式化(数量),
                    });
                }

                // 先扣联军库存再入账接收者：先入账后扣款会在中途失败时凭空增发（防复制约定同 解散军队工作流）
                await ctx.database.set(
                    "征战联军表",
                    { 联军编号 },
                    { 联军生活资料: (联军资料.联军生活资料 ?? 0) - 数量 },
                );

                await 更新玩家资料(ctx, 接收者ID, {
                    生活资料: 接收者当前生活资料 + 数量,
                });

                const 旧记录 = 联军资料.生活资料分配记录 ?? [];
                const 新记录 = [
                    {
                        分配者: uid,
                        接收方: 接收者UID,
                        数量,
                        时间: new Date().toLocaleString("zh-CN", {
                            hour12: false,
                        }),
                    },
                    ...旧记录,
                ].slice(0, 100);

                await ctx.database.set(
                    "征战联军表",
                    { 联军编号 },
                    {
                        生活资料分配记录: 新记录,
                    },
                );

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.assign.supplies.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.assign.supplies.beacon-content", {
                        user: username,
                        target: 接收者显示名,
                        supplies: 格式化(数量),
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.assign.supplies.reply", {
                    user: username,
                    target: 接收者显示名,
                    supplies: 格式化(数量),
                    remaining: 格式化((联军资料.联军生活资料 ?? 0) - 数量),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
