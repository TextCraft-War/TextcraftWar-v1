import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 地区解析 } from "#ctx/region";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 我的驻扎(ctx: Context) {
    ctx.command("我的驻扎")
        .alias("驻扎信息")
        .alias("查看驻扎")
        .action(async ({ session }) => {
            try {
                会话检查(session);
                const { username, 用户资料 } = await 玩家检查(ctx, session);

                const 驻扎地区 = 用户资料.驻扎地区?.trim();
                if (!驻扎地区) {
                    return 取文案(session, "textwar.region.station.mine.not-deployed", {
                        user: username,
                    });
                }

                const { 地区编号, 展示地区名称, 地区资料 } = await 地区解析(ctx, 驻扎地区, session);

                return 带横幅回复(session, "textwar.region.station.mine.reply", {
                    user: username,
                    region: 展示地区名称,
                    regionId: 地区编号,
                    governor:
                        地区资料.地区总督 ||
                        取文案(session, "textwar.region.station.mine.no-governor"),
                    country:
                        地区资料.控制国家?.trim() ||
                        取文案(session, "textwar.region.station.mine.no-country"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
