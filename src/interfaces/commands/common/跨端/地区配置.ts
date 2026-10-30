import type { Context } from "koishi";
import { 地区解析, 当前地区解析 } from "#ctx/region";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 地区配置(ctx: Context) {
    ctx.command("地区配置 [地区编号:string]")
        .alias("城市配置")
        .action(async ({ session }, 地区编号参数) => {
            try {
                const 规范地区编号 = 地区编号参数?.trim();
                const { 地区编号, 地区配置资料, 展示地区名称 } = 规范地区编号
                    ? await 地区解析(ctx, 规范地区编号)
                    : await 当前地区解析(ctx, session);

                return 取文案(session, "textwar.common.cross-platform.region-config.reply", {
                    regionId: 地区编号,
                    name: 展示地区名称,
                    qq: 地区配置资料.onebot ?? 取文案(session, "textwar.common.shared.not-bound"),
                    tg: 地区配置资料.telegram ?? 取文案(session, "textwar.common.shared.not-bound"),
                    discord:
                        地区配置资料.discord ?? 取文案(session, "textwar.common.shared.not-bound"),
                    lastRename:
                        地区配置资料.上次改名日期 ??
                        取文案(session, "textwar.common.shared.no-record"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
