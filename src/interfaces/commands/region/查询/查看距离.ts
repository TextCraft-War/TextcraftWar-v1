import type { Context } from "koishi";
import {
    地区编号转经纬度,
    地区解析,
    格式化经纬度,
    格式化距离,
    解析地区编号,
    计算方向,
    计算真实距离,
} from "#ctx/region";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 查看距离(ctx: Context) {
    ctx.command("距离 <起点地区编号:string> <终点地区编号:string>")
        .alias("计算距离")
        .action(async ({ session }, 起点编号, 终点编号) => {
            try {
                if (!起点编号 || !终点编号) {
                    return 取文案(session, "textwar.region.distance.missing-args");
                }

                const { 地区资料: 起点资料 } = await 地区解析(ctx, 起点编号.trim());
                const { 地区资料: 终点资料 } = await 地区解析(ctx, 终点编号.trim());

                const 起点 = 起点编号.trim();
                const 终点 = 终点编号.trim();

                const 距离 = 计算真实距离(起点, 终点);
                const 方向 = 计算方向(解析地区编号(起点), 解析地区编号(终点));
                const 起点经纬度 = 地区编号转经纬度(起点);
                const 终点经纬度 = 地区编号转经纬度(终点);

                return 取文案(session, "textwar.region.distance.reply", {
                    fromCoords: `${起点} (${起点资料.栅格X}, ${起点资料.栅格Y}) ${格式化经纬度(起点经纬度)}`,
                    toCoords: `${终点} (${终点资料.栅格X}, ${终点资料.栅格Y}) ${格式化经纬度(终点经纬度)}`,
                    distance: 格式化距离(距离),
                    direction: 方向,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
