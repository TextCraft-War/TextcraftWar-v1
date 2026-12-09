import type { Context, Session } from "koishi";
import { 执行每日全服统计 } from "#/世界";
import { 发送联军信号塔通报, 尝试发送后台信号塔日志, 尝试发送新闻信号塔通报 } from "#/信号塔";
import { 格式化, 格式化版本日志, 目标解析, 获取版本日志 } from "#/共享";
import { 执行联军资本增量日结, 推送联军生产总值排行新闻 } from "#/联军";

function 构建排行文本(
    _session: Session | undefined,
    排行: {
        排名: number;
        联军编号: string;
        展示联军名称: string;
        生产总值: number;
    }[],
): string {
    if (!排行.length) {
        return "暂无联军数据";
    }

    return 排行
        .map((项) => {
            return `${项.排名}. ${项.展示联军名称}（${项.联军编号}）：${格式化(项.生产总值)}`;
        })
        .join("\n");
}

export function 信号塔调试(ctx: Context) {
    ctx.command("信号塔新闻测试 <标题:string> <内容:text>", {
        authority: 3,
    }).action(async (_, 标题, 内容) => {
        try {
            const 结果 = await 尝试发送新闻信号塔通报(ctx, {
                标题,
                内容,
            });

            if (!结果) {
                return "新闻信号塔测试失败，请检查后台日志";
            }

            return `新闻通报已执行：成功 ${结果.已发送.length}，失败 ${结果.发送失败.length}`;
        } catch (error) {
            return (error as Error).message;
        }
    });

    ctx.command("信号塔后台测试 <内容:text>", {
        authority: 3,
    }).action(async (_, 内容) => {
        try {
            const 结果 = await 尝试发送后台信号塔日志(ctx, {
                标题: "后台测试消息",
                级别: "INFO",
                内容,
            });

            if (!结果) {
                return "后台信号塔测试失败，请检查后台日志";
            }

            return `后台日志已执行：成功 ${结果.已发送.length}，失败 ${结果.发送失败.length}`;
        } catch (error) {
            return (error as Error).message;
        }
    });

    ctx.command("调试全服数据统计", {
        authority: 3,
    }).action(async () => {
        try {
            const 结果 = await 执行每日全服统计(ctx, {
                忽略日期检查: true,
            });

            if (!结果.是否执行) {
                return `全服统计未执行：${结果.原因 ?? "未知原因"}`;
            }

            return `全服统计调试完成：
日期：${结果.今天}
玩家数量：${格式化(结果.玩家数量)}
平均工资：${格式化(结果.平均工资)}
平均科技等级：${格式化(结果.平均科技等级)}
昨日全球生产总值：${格式化(结果.昨日全球生产总值)}
新闻推送：成功 ${结果.新闻已发送数量} / 失败 ${结果.新闻发送失败数量}`;
        } catch (error) {
            return (error as Error).message;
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
                return `联军统计未执行：${结果.原因 ?? "未知原因"}`;
            }

            return `联军生产总值统计调试完成：
日期：${结果.今天}
联军数量：${格式化(结果.联军数量)}
新闻推送：成功 ${结果.新闻已发送数量} / 失败 ${结果.新闻发送失败数量}
TOP10：
${构建排行文本(session, 结果.排行榜)}`;
        } catch (error) {
            return (error as Error).message;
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
            const 日期标题 = `${日期文本} 全球联军生产总值TOP10`;

            const 推送结果 = await 推送联军生产总值排行新闻(ctx, {
                标题: 日期标题,
                联军列表,
            });

            return `联军生产总值排行推送完成：
成功：${推送结果.新闻已发送数量}
失败：${推送结果.新闻发送失败数量}
TOP10：
${构建排行文本(session, 推送结果.排行榜)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 推送版本日志(ctx: Context) {
    ctx.command("推送版本日志 [版本号]", "向全服所有联军首都推送版本日志", {
        authority: 3,
    }).action(async (_, 版本号) => {
        const 日志 = 获取版本日志(版本号);
        if (!日志) {
            return `找不到版本 ${版本号} 的日志`;
        }

        // biome-ignore lint/suspicious/noImplicitAnyLet: 数据库查询结果类型不明确，使用 let 定义
        let 全部联军;
        try {
            全部联军 = await ctx.database.get("征战联军表", {});
        } catch (error) {
            return `查询联军列表失败: ${String(error)}`;
        }

        if (全部联军.length === 0) {
            return "当前没有联军";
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
                        原因: "未设置首都地区",
                    });
                    continue;
                }

                await 发送联军信号塔通报(ctx, {
                    通报标题: "📋 版本更新通知",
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
            `📢 版本 ${日志.版本} 推送完成`,
            `成功: ${推送结果.成功.length}/${全部联军.length}`,
        ];

        if (推送结果.成功.length > 0) {
            返回行列.push(`✅ ${推送结果.成功.join(", ")}`);
        }

        if (推送结果.失败.length > 0) {
            返回行列.push("❌ 失败:");
            for (const 失败项 of 推送结果.失败) {
                返回行列.push(`  - ${失败项.联军编号}: ${失败项.原因}`);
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
                return "数量参数格式错误，只能为数字或布尔值";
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

            return `成功将 ${目标} 的 ${资源类型} 设置为 ${typeof value === "number" ? 格式化(value) : String(value)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}
