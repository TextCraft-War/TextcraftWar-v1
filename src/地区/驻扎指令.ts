import dayjs from "dayjs";
import type { Context } from "koishi";
import { 会话检查 } from "#/共享";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#/共享/i18n";
import { 更新玩家资料, 玩家检查 } from "#/玩家";
import { 地区解析, 驻扎检查 } from "./查询与守卫.js";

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

export const 驻扎指令 = [驻扎, 我的驻扎];
