import type { Context, Session } from "koishi";
import { 尝试发送后台信号塔日志, 尝试发送新闻信号塔通报 } from "#ctx/beacon";
import { 执行联军资本增量日结, 推送联军生产总值排行新闻 } from "#ctx/coalition";
import { 执行每日全服统计 } from "#ctx/world";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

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
