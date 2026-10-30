import type { Context } from "koishi";
import {
    地区编号转经纬度,
    地区解析,
    当前地区解析,
    格式化经纬度,
    格式化距离,
    获取相邻地区,
    计算方向,
} from "#ctx/region";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 查看附近地区(ctx: Context) {
    ctx.command("附近地区 [地区编号:string]")
        .alias("附近")
        .alias("周边")
        .action(async ({ session }, 地区编号参数) => {
            try {
                const 规范地区编号 = 地区编号参数?.trim();
                const { 地区编号, 地区资料, 展示地区名称 } = 规范地区编号
                    ? await 地区解析(ctx, 规范地区编号)
                    : await 当前地区解析(ctx, session);

                const 经纬度 = 地区编号转经纬度(地区编号);
                const 邻居列表 = await 获取相邻地区(ctx, 地区编号);

                const 邻居行 = 邻居列表.slice(0, 8).map(({ 地区编号: 编号, 距离 }) => {
                    const 方向 = 计算方向(
                        { gridX: 地区资料.栅格X, gridY: 地区资料.栅格Y },
                        {
                            gridX: Math.floor(parseInt(编号, 10) / 100),
                            gridY: parseInt(编号, 10) % 100,
                        },
                    );
                    return 取文案(session, "textwar.region.nearby.entry", {
                        direction: 方向,
                        regionId: 编号,
                        distance: 格式化距离(距离),
                    });
                });

                const 头部 = 取文案(session, "textwar.region.nearby.reply", {
                    name: 展示地区名称,
                    regionId: 地区编号,
                    coords: `(${地区资料.栅格X}, ${地区资料.栅格Y}) ${格式化经纬度(经纬度)}`,
                });
                return 邻居行.length ? [头部, ...邻居行].join("\n") : 头部;
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
