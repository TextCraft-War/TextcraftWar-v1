import type { Context } from "koishi";
import { 地区编号转经纬度, 地区解析, 当前地区解析, 格式化经纬度 } from "#ctx/region";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 查看地区工业(ctx: Context) {
    ctx.command("地区工业 [地区编号:string]")
        .alias("查看地区工业")
        .alias("查看城市工业")
        .action(async ({ session }, 地区编号参数) => {
            try {
                const 规范地区编号 = 地区编号参数?.trim();
                const { 地区编号, 地区资料, 展示地区名称 } = 规范地区编号
                    ? await 地区解析(ctx, 规范地区编号)
                    : await 当前地区解析(ctx, session);

                const 经纬度 = 地区编号转经纬度(地区编号);

                const 电解铝在用 = Math.max(0, 地区资料.电解铝厂数量 - 地区资料.空闲的电解铝厂);
                const 炼钢在用 = Math.max(0, 地区资料.炼钢厂数量 - 地区资料.空闲的炼钢厂);

                return 取文案(session, "textwar.region.industry.reply", {
                    name: 展示地区名称,
                    regionId: 地区编号,
                    coords: `(${地区资料.栅格X}, ${地区资料.栅格Y}) ${格式化经纬度(经纬度)}`,
                    idleAluminum: 格式化(地区资料.空闲的电解铝厂),
                    totalAluminum: 格式化(地区资料.电解铝厂数量),
                    busyAluminum: 格式化(电解铝在用),
                    idleSteel: 格式化(地区资料.空闲的炼钢厂),
                    totalSteel: 格式化(地区资料.炼钢厂数量),
                    busySteel: 格式化(炼钢在用),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
