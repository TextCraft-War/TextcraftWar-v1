import type { Context, Session } from "koishi";
import { 格式化 } from "#/共享";
import { 玩家联军检查 } from "#/联军";
import {
    地区编号转经纬度,
    格式化经纬度,
    格式化距离,
    获取相邻地区,
    解析地区编号,
    计算方向,
    计算真实距离,
} from "./地理与坐标.js";
import { 地区解析, 当前地区解析 } from "./查询与守卫.js";

const 去尾零 = (value: string) => value.replace(/\.0$/, "");

const 紧凑数值 = (_session: Session | undefined, n: number) => {
    const abs = Math.abs(n);
    if (abs >= 1e8) return `${去尾零((n / 1e8).toFixed(1))}${"亿"}`;
    if (abs >= 1e4) return `${去尾零((n / 1e4).toFixed(1))}${"万"}`;
    return 格式化(n);
};

const 百分比 = (已用: number, 上限: number) =>
    上限 > 0 ? `${((已用 / 上限) * 100).toFixed(1)}%` : "0%";

const 格式化容量 = (session: Session | undefined, 当前值: number, 已用值: number, 上限值: number) =>
    `${紧凑数值(session, 当前值)} / ${紧凑数值(session, 上限值)} (${百分比(已用值, 上限值)})`;

const 容量配置 = [
    {
        标签: "基建",
        当前字段: "当前总基础设施",
        已用字段: "使用的基础设施",
        上限字段: "基础设施上限",
    },
    {
        标签: "机场",
        当前字段: "当前总机场容量",
        已用字段: "使用的机场容量",
        上限字段: "机场容量上限",
    },
    {
        标签: "公路",
        当前字段: "当前总公路容量",
        已用字段: "使用的公路容量",
        上限字段: "公路容量上限",
    },
    {
        标签: "居民",
        当前字段: "当前总居民区容量",
        已用字段: "使用的居民区容量",
        上限字段: "居民区容量上限",
    },
    {
        标签: "仓储",
        当前字段: "当前总仓库容量",
        已用字段: "使用的仓库容量",
        上限字段: "仓库容量上限",
    },
    {
        标签: "港口",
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

                const 容量行 = 容量配置.map(({ 标签, 当前字段, 已用字段, 上限字段 }) => {
                    const 当前 = 地区资料[当前字段 as keyof typeof 地区资料] as number;
                    const 已用 = 地区资料[已用字段 as keyof typeof 地区资料] as number;
                    const 上限 = 地区资料[上限字段 as keyof typeof 地区资料] as number;
                    return `· ${标签}: ${格式化容量(session, 当前, 已用, 上限)}`;
                });

                const 经纬度 = 地区编号转经纬度(地区编号);

                return `【城市情报】
${展示地区名称}
■ 地区编号：${地区编号}
■ 坐标：
${`(${地区资料.栅格X}, ${地区资料.栅格Y}) ${格式化经纬度(经纬度)}`}
■ 地区地形：${地区资料.地区地形}
□ 归属联军：${地区资料.控制国家?.trim() || "无"}
□ 地区总督：${地区资料.地区总督 || "暂无"}
${容量行.join("\n")}
■ 炼钢厂: ${格式化(地区资料.炼钢厂数量)}
■ 电解铝厂: ${格式化(地区资料.电解铝厂数量)}`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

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

                return `【地区地形情报】
${username} 同志！
■ 地区编号: ${地区编号}
■ 坐标: ${`(${地区地形资料.栅格X}, ${地区地形资料.栅格Y}) ${格式化经纬度(经纬度)}`}
■ 格子尺寸: ${`${地区地形资料.东西宽度公里.toFixed(0)}×${地区地形资料.南北高度公里.toFixed(0)} km`} (${(地区地形资料.面积平方公里 / 1000).toFixed(1)}k km²)
■ 海洋: ${地区地形资料.是否为海洋 ? "是" : "否"}
地区地形概况:
■ 平均海拔: ${格式化(地区地形资料.平均海拔)}
□ 最大海拔: ${格式化(地区地形资料.最大海拔)}
□ 最小海拔: ${格式化(地区地形资料.最小海拔)}
□ 地区崎岖度: ${格式化(地区地形资料.地区崎岖度)}
地区地貌占比：
□ 水域: ${地区地形资料.水域}%
□ 雪地: ${地区地形资料.雪地}%
□ 草地: ${地区地形资料.草地}%
□ 荒地: ${地区地形资料.荒地}%
□ 森林: ${地区地形资料.森林}%
□ 城镇: ${地区地形资料.城镇}%`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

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

                return `【地区工业】
${展示地区名称}
■ 地区编号：${地区编号}
■ 坐标：${`(${地区资料.栅格X}, ${地区资料.栅格Y}) ${格式化经纬度(经纬度)}`}
■ 电解铝厂：${格式化(地区资料.空闲的电解铝厂)} / ${格式化(地区资料.电解铝厂数量)}（空闲/总量）
□ 电解铝厂在用：${格式化(电解铝在用)}
■ 炼钢厂：${格式化(地区资料.空闲的炼钢厂)} / ${格式化(地区资料.炼钢厂数量)}（空闲/总量）
□ 炼钢厂在用：${格式化(炼钢在用)}`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

export function 查看距离(ctx: Context) {
    ctx.command("距离 <起点地区编号:string> <终点地区编号:string>")
        .alias("计算距离")
        .action(async (_, 起点编号, 终点编号) => {
            try {
                if (!起点编号 || !终点编号) {
                    return "请提供起点和终点地区编号，例如：距离 00000 15979";
                }

                const { 地区资料: 起点资料 } = await 地区解析(ctx, 起点编号.trim());
                const { 地区资料: 终点资料 } = await 地区解析(ctx, 终点编号.trim());

                const 起点 = 起点编号.trim();
                const 终点 = 终点编号.trim();

                const 距离 = 计算真实距离(起点, 终点);
                const 方向 = 计算方向(解析地区编号(起点), 解析地区编号(终点));
                const 起点经纬度 = 地区编号转经纬度(起点);
                const 终点经纬度 = 地区编号转经纬度(终点);

                return `【距离查询】
■ 起点：
${`${起点} (${起点资料.栅格X}, ${起点资料.栅格Y}) ${格式化经纬度(起点经纬度)}`}
■ 终点：
${`${终点} (${终点资料.栅格X}, ${终点资料.栅格Y}) ${格式化经纬度(终点经纬度)}`}
■ 直线距离：${格式化距离(距离)}
■ 方向：${方向}`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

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
                    return `  ${方向} ${编号} — ${格式化距离(距离)}`;
                });

                const 头部 = `【附近地区】
${展示地区名称}
■ 地区编号：${地区编号}
■ 坐标：${`(${地区资料.栅格X}, ${地区资料.栅格Y}) ${格式化经纬度(经纬度)}`}
■ 相邻地区：`;
                return 邻居行.length ? [头部, ...邻居行].join("\n") : 头部;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

export const 地区查询指令 = [查看地区, 查看地区地形, 查看地区工业, 查看距离, 查看附近地区];
