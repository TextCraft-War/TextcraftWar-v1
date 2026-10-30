import dayjs from "dayjs";
import type { Context } from "koishi";
import { 更新玩家资料 } from "#ctx/player";
import { 驻扎检查 } from "#ctx/region";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 驻扎(ctx: Context) {
    ctx.command("驻扎 [地区编号:string]")
        .alias("驻扎地区")
        .alias("设置驻扎")
        .action(async ({ session }, 地区编号参数) => {
            try {
                会话检查(session);
                const { id, username, 当前驻扎地区, 地区编号, 展示地区名称 } = await 驻扎检查(
                    ctx,
                    session,
                    地区编号参数,
                );

                if (当前驻扎地区 === 地区编号) {
                    return 取文案(session, "textwar.region.station.deploy.already", {
                        user: username,
                        region: 展示地区名称,
                        regionId: 地区编号,
                    });
                }

                await 更新玩家资料(ctx, id, {
                    驻扎地区: 地区编号,
                    上次驻扎日期: dayjs().format("YYYY-MM-DD HH:mm"),
                });

                const 旧驻扎提示 = 当前驻扎地区
                    ? `\n${取文案(session, "textwar.region.station.deploy.old-line", { old: 当前驻扎地区 })}`
                    : "";

                return [
                    取文案(session, "textwar.banner"),
                    取文案(session, "textwar.region.station.deploy.reply", {
                        user: username,
                        region: 展示地区名称,
                        regionId: 地区编号,
                    }) + 旧驻扎提示,
                ].join("\n");
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
