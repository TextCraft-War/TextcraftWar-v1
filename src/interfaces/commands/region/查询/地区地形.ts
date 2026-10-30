import type { Context } from "koishi";
import { 玩家联军检查 } from "#ctx/coalition";
import { 地区编号转经纬度, 地区解析, 当前地区解析, 格式化经纬度 } from "#ctx/region";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 查看地区地形(ctx: Context) {
    ctx.command("查看地区地形 [地区编号:string]")
        .alias("查看城市地形")
        .alias("城市地形")
        .alias("城市地貌")
        .alias("地区地形")
        .alias("地区地貌")
        .action(async ({ session }, 地区编号参数) => {
            try {
                const { username } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 2,
                    是否必须在成员列表: true,
                });

                const 规范地区编号 = 地区编号参数?.trim();
                const { 地区编号, 地区地形资料 } = 规范地区编号
                    ? await 地区解析(ctx, 规范地区编号)
                    : await 当前地区解析(ctx, session);

                const 经纬度 = 地区编号转经纬度(地区编号);

                return 取文案(session, "textwar.region.terrain.reply", {
                    user: username,
                    regionId: 地区编号,
                    coords: `(${地区地形资料.栅格X}, ${地区地形资料.栅格Y}) ${格式化经纬度(经纬度)}`,
                    size: `${地区地形资料.东西宽度公里.toFixed(0)}×${地区地形资料.南北高度公里.toFixed(0)} km`,
                    area: (地区地形资料.面积平方公里 / 1000).toFixed(1),
                    ocean: 取文案(
                        session,
                        地区地形资料.是否为海洋
                            ? "textwar.region.terrain.ocean-yes"
                            : "textwar.region.terrain.ocean-no",
                    ),
                    avgElevation: 格式化(地区地形资料.平均海拔),
                    maxElevation: 格式化(地区地形资料.最大海拔),
                    minElevation: 格式化(地区地形资料.最小海拔),
                    ruggedness: 格式化(地区地形资料.地区崎岖度),
                    water: 地区地形资料.水域,
                    snow: 地区地形资料.雪地,
                    grass: 地区地形资料.草地,
                    wasteland: 地区地形资料.荒地,
                    forest: 地区地形资料.森林,
                    urban: 地区地形资料.城镇,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
