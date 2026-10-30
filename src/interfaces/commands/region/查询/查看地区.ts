import type { Context, Session } from "koishi";
import { 地区编号转经纬度, 地区解析, 当前地区解析, 格式化经纬度 } from "#ctx/region";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

const 去尾零 = (value: string) => value.replace(/\.0$/, "");

const 紧凑数值 = (session: Session | undefined, n: number) => {
    const abs = Math.abs(n);
    if (abs >= 1e8)
        return `${去尾零((n / 1e8).toFixed(1))}${取文案(session, "textwar.region.info.unit-yi")}`;
    if (abs >= 1e4)
        return `${去尾零((n / 1e4).toFixed(1))}${取文案(session, "textwar.region.info.unit-wan")}`;
    return 格式化(n);
};

const 百分比 = (已用: number, 上限: number) =>
    上限 > 0 ? `${((已用 / 上限) * 100).toFixed(1)}%` : "0%";

const 格式化容量 = (session: Session | undefined, 当前值: number, 已用值: number, 上限值: number) =>
    `${紧凑数值(session, 当前值)} / ${紧凑数值(session, 上限值)} (${百分比(已用值, 上限值)})`;

const 容量配置 = [
    {
        标签键: "textwar.region.info.label-infra",
        当前字段: "当前总基础设施",
        已用字段: "使用的基础设施",
        上限字段: "基础设施上限",
    },
    {
        标签键: "textwar.region.info.label-airfield",
        当前字段: "当前总机场容量",
        已用字段: "使用的机场容量",
        上限字段: "机场容量上限",
    },
    {
        标签键: "textwar.region.info.label-road",
        当前字段: "当前总公路容量",
        已用字段: "使用的公路容量",
        上限字段: "公路容量上限",
    },
    {
        标签键: "textwar.region.info.label-residential",
        当前字段: "当前总居民区容量",
        已用字段: "使用的居民区容量",
        上限字段: "居民区容量上限",
    },
    {
        标签键: "textwar.region.info.label-warehouse",
        当前字段: "当前总仓库容量",
        已用字段: "使用的仓库容量",
        上限字段: "仓库容量上限",
    },
    {
        标签键: "textwar.region.info.label-harbor",
        当前字段: "当前总港口容量",
        已用字段: "使用的港口容量",
        上限字段: "港口容量上限",
    },
] as const;

export function 查看地区(ctx: Context) {
    ctx.command("查看地区 [地区编号:string]")
        .alias("查看城市")
        .action(async ({ session }, 地区编号参数) => {
            try {
                const 规范地区编号 = 地区编号参数?.trim();
                const { 地区编号, 地区资料, 展示地区名称 } = 规范地区编号
                    ? await 地区解析(ctx, 规范地区编号)
                    : await 当前地区解析(ctx, session);

                const 容量行 = 容量配置.map(({ 标签键, 当前字段, 已用字段, 上限字段 }) => {
                    const 当前 = 地区资料[当前字段 as keyof typeof 地区资料] as number;
                    const 已用 = 地区资料[已用字段 as keyof typeof 地区资料] as number;
                    const 上限 = 地区资料[上限字段 as keyof typeof 地区资料] as number;
                    return 取文案(session, "textwar.region.info.capacity-entry", {
                        label: 取文案(session, 标签键),
                        value: 格式化容量(session, 当前, 已用, 上限),
                    });
                });

                const 经纬度 = 地区编号转经纬度(地区编号);

                return 取文案(session, "textwar.region.info.reply", {
                    name: 展示地区名称,
                    regionId: 地区编号,
                    coords: `(${地区资料.栅格X}, ${地区资料.栅格Y}) ${格式化经纬度(经纬度)}`,
                    terrain: 地区资料.地区地形,
                    country:
                        地区资料.控制国家?.trim() ||
                        取文案(session, "textwar.region.station.mine.no-country"),
                    governor:
                        地区资料.地区总督 ||
                        取文案(session, "textwar.region.station.mine.no-governor"),
                    capacities: 容量行.join("\n"),
                    steelPlants: 格式化(地区资料.炼钢厂数量),
                    aluminumPlants: 格式化(地区资料.电解铝厂数量),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
