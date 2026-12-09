import type { Context, Session } from "koishi";
import { 执行每日全服统计 } from "#/世界";
import { 发送联军信号塔通报, 尝试发送后台信号塔日志, 尝试发送新闻信号塔通报 } from "#/信号塔";
import { 格式化, 格式化版本日志, 目标解析, 获取版本日志 } from "#/共享";
import { 取文案, 指令错误转文本 } from "#/共享/i18n";
import { 执行联军资本增量日结, 推送联军生产总值排行新闻 } from "#/联军";

function 构建排行文本(
    session: Session | undefined,
    排行: {
        排名: number;
        联军编号: string;
        展示联军名称: string;
        生产总值: number;
    }[],
): string {
    if (!排行.length) {
        return 取文案(session, "textwar.admin.beacon-debug.rank-empty");
    }

    return 排行
        .map((项) => {
            return 取文案(session, "textwar.admin.beacon-debug.rank-entry", {
                rank: 项.排名,
                name: 项.展示联军名称,
                code: 项.联军编号,
                gdp: 格式化(项.生产总值),
            });
        })
        .join("\n");
}

export function 信号塔调试(ctx: Context) {
    ctx.command("信号塔新闻测试 <标题:string> <内容:text>", {
        authority: 3,
    }).action(async ({ session }, 标题, 内容) => {
        try {
            const 结果 = await 尝试发送新闻信号塔通报(ctx, {
                标题,
                内容,
            });

            if (!结果) {
                return 取文案(session, "textwar.admin.beacon-debug.news-failed");
            }

            return 取文案(session, "textwar.admin.beacon-debug.news-done", {
                sent: 结果.已发送.length,
                failed: 结果.发送失败.length,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });

    ctx.command("信号塔后台测试 <内容:text>", {
        authority: 3,
    }).action(async ({ session }, 内容) => {
        try {
            const 结果 = await 尝试发送后台信号塔日志(ctx, {
                标题: 取文案(session, "textwar.admin.beacon-debug.backend-title"),
                级别: "INFO",
                内容,
            });

            if (!结果) {
                return 取文案(session, "textwar.admin.beacon-debug.backend-failed");
            }

            return 取文案(session, "textwar.admin.beacon-debug.backend-done", {
                sent: 结果.已发送.length,
                failed: 结果.发送失败.length,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });

    ctx.command("调试全服数据统计", {
        authority: 3,
    }).action(async ({ session }) => {
        try {
            const 结果 = await 执行每日全服统计(ctx, {
                忽略日期检查: true,
            });

            if (!结果.是否执行) {
                return 取文案(session, "textwar.admin.beacon-debug.stats-skipped", {
                    reason:
                        结果.原因 ?? 取文案(session, "textwar.admin.beacon-debug.unknown-reason"),
                });
            }

            return 取文案(session, "textwar.admin.beacon-debug.stats-done", {
                date: 结果.今天,
                players: 格式化(结果.玩家数量),
                wage: 格式化(结果.平均工资),
                tech: 格式化(结果.平均科技等级),
                gdp: 格式化(结果.昨日全球生产总值),
                sent: 结果.新闻已发送数量,
                failed: 结果.新闻发送失败数量,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });

    ctx.command("调试联军生产总值统计", {
        authority: 3,
    }).action(async ({ session }) => {
        try {
            const 结果 = await 执行联军资本增量日结(ctx, {
                忽略日期检查: true,
                推送新闻: true,
            });

            if (!结果.是否执行) {
                return 取文案(session, "textwar.admin.beacon-debug.coalition-stats-skipped", {
                    reason:
                        结果.原因 ?? 取文案(session, "textwar.admin.beacon-debug.unknown-reason"),
                });
            }

            return 取文案(session, "textwar.admin.beacon-debug.coalition-stats-done", {
                date: 结果.今天,
                count: 格式化(结果.联军数量),
                sent: 结果.新闻已发送数量,
                failed: 结果.新闻发送失败数量,
                list: 构建排行文本(session, 结果.排行榜),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });

    ctx.command("推送联军生产总值排行", {
        authority: 3,
    }).action(async ({ session }) => {
        try {
            const 联军列表 = await ctx.database.get("征战联军表", {});
            const 今天 = new Date();
            const 日期文本 = `${今天.getFullYear()}-${String(今天.getMonth() + 1).padStart(2, "0")}-${String(
                今天.getDate(),
            ).padStart(2, "0")}`;
            const 日期标题 = 取文案(session, "textwar.admin.beacon-debug.rank-news-title", {
                date: 日期文本,
            });

            const 推送结果 = await 推送联军生产总值排行新闻(ctx, {
                标题: 日期标题,
                联军列表,
            });

            return 取文案(session, "textwar.admin.beacon-debug.rank-push-done", {
                sent: 推送结果.新闻已发送数量,
                failed: 推送结果.新闻发送失败数量,
                list: 构建排行文本(session, 推送结果.排行榜),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 推送版本日志(ctx: Context) {
    ctx.command("推送版本日志 [版本号]", "向全服所有联军首都推送版本日志", {
        authority: 3,
    }).action(async ({ session }, 版本号) => {
        const 日志 = 获取版本日志(版本号);
        if (!日志) {
            return 取文案(session, "textwar.admin.push-changelog.not-found", {
                version: 版本号,
            });
        }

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

        const 推送结果 = {
            成功: [] as string[],
            失败: [] as Array<{ 联军编号: string; 原因: string }>,
        };

        for (const 联军资料 of 全部联军) {
            try {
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

export function 设置资源(ctx: Context) {
    ctx.command("设置资源 <目标> <资源类型> <数量>", {
        authority: 3,
    }).action(async ({ session }, 目标, 资源类型, 数量) => {
        try {
            const { 目标用户ID } = await 目标解析(ctx, session, 目标);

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
