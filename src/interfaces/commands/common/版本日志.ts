import type { Context } from "koishi";
import { 格式化版本列表, 格式化版本日志, 获取版本日志 } from "#/infrastructure";
import { 取文案 } from "#shared/i18n";

export function 查看版本日志(ctx: Context) {
    ctx.command("查看征战版本日志 [版本号]", "查看游戏版本日志")
        .alias("版本日志")
        .alias("查看版本日志")
        .action(async ({ session }, 版本号) => {
            // 如果提供了版本号
            if (版本号) {
                const 日志 = 获取版本日志(版本号);
                if (!日志) {
                    return 取文案(session, "textwar.common.changelog.not-found", {
                        version: 版本号,
                        list: 格式化版本列表(),
                    });
                }
                return 格式化版本日志(日志);
            }

            // 没有版本号时，显示最新版本 + 所有版本列表
            const 最新日志 = 获取版本日志();
            if (!最新日志) {
                return 取文案(session, "textwar.common.changelog.empty");
            }

            return 取文案(session, "textwar.common.changelog.reply", {
                latest: 格式化版本日志(最新日志),
                list: 格式化版本列表(),
            });
        });
}
