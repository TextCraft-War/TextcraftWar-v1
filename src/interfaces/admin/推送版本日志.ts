import type { Context } from "koishi";
import { 格式化版本日志, 获取版本日志 } from "#/infrastructure";
import { 发送联军信号塔通报 } from "#ctx/beacon";
import { 取文案 } from "#shared/i18n";

export function 推送版本日志(ctx: Context) {
    ctx.command("推送版本日志 [版本号]", "向全服所有联军首都推送版本日志", {
        authority: 3, // 三级权限
    }).action(async ({ session }, 版本号) => {
        // 获取版本日志
        const 日志 = 获取版本日志(版本号);
        if (!日志) {
            return 取文案(session, "textwar.admin.push-changelog.not-found", {
                version: 版本号,
            });
        }

        // 查询所有联军
        // biome-ignore lint/suspicious/noImplicitAnyLet: 数据库查询结果类型不明确，使用 let 定义
        let 全部联军;
        try {
            全部联军 = await ctx.database.get("征战联军表", {});
        } catch (error) {
            return 取文案(session, "textwar.admin.push-changelog.query-failed", {
                error: String(error),
            });
        }

        if (全部联军.length === 0) {
            return 取文案(session, "textwar.admin.push-changelog.no-coalition");
        }

        // 逐个推送版本日志到每个联军首都
        const 推送结果 = {
            成功: [] as string[],
            失败: [] as Array<{ 联军编号: string; 原因: string }>,
        };

        for (const 联军资料 of 全部联军) {
            try {
                // 跳过没有首都的联军
                if (!联军资料.联军首都) {
                    推送结果.失败.push({
                        联军编号: 联军资料.联军编号,
                        原因: 取文案(session, "textwar.admin.push-changelog.no-capital"),
                    });
                    continue;
                }

                await 发送联军信号塔通报(ctx, {
                    通报标题: 取文案(session, "textwar.admin.push-changelog.beacon-title"),
                    联军编号: 联军资料.联军编号,
                    通报内容: 格式化版本日志(日志),
                });

                推送结果.成功.push(联军资料.联军编号);
            } catch (error) {
                推送结果.失败.push({
                    联军编号: 联军资料.联军编号,
                    原因: String(error),
                });
            }
        }

        // 组装返回信息
        const 返回行列 = [
            取文案(session, "textwar.admin.push-changelog.done", {
                version: 日志.版本,
            }),
            取文案(session, "textwar.admin.push-changelog.success-count", {
                success: 推送结果.成功.length,
                total: 全部联军.length,
            }),
        ];

        if (推送结果.成功.length > 0) {
            返回行列.push(
                取文案(session, "textwar.admin.push-changelog.success-list", {
                    list: 推送结果.成功.join(", "),
                }),
            );
        }

        if (推送结果.失败.length > 0) {
            返回行列.push(取文案(session, "textwar.admin.push-changelog.failed-header"));
            for (const 失败项 of 推送结果.失败) {
                返回行列.push(
                    取文案(session, "textwar.admin.push-changelog.failed-entry", {
                        code: 失败项.联军编号,
                        reason: 失败项.原因,
                    }),
                );
            }
        }

        return 返回行列.join("\n");
    });
}
