import type { Context } from "koishi";
import { Logger } from "koishi";
import { 特殊建筑库 } from "./建筑/建筑配置.js";
import { 地区查询权限检查 } from "./权限服务.js";

const logger = new Logger("战略设施查询");

export function 查看地区核反应堆(ctx: Context) {
    ctx.command("查看地区核反应堆 [地区编号:string]")
        .alias("查看城市核反应堆")
        .alias("核反应堆")
        .alias("地区核反应堆")
        .alias("城市核反应堆")
        .action(async ({ session }, 地区编号参数) => {
            try {
                const { 地区编号, 地区战略资料, 展示地区名称 } = await 地区查询权限检查(
                    ctx,
                    session,
                    "查看地区核反应堆",
                    地区编号参数,
                );

                const 反应堆列表 = Object.entries(地区战略资料.核反应堆 ?? {});

                const 建造需求 = 特殊建筑库.核反应堆.生产力需求;

                const 反应堆展示 = 反应堆列表.length
                    ? 反应堆列表
                          .sort(([a], [b]) => Number(a) - Number(b))
                          .map(([编号, 反应堆信息]) => {
                              const 最近日志 =
                                  (反应堆信息.日志 ?? [])
                                      .slice(0, 2)
                                      .map(
                                          (日志) =>
                                              `      · ${日志.时间}，${日志.制备者} 制备 ${日志.制备物} x${日志.数量}`,
                                      )
                                      .join("\n") || "      · 暂无制备记录";

                              const 百分比 = ((反应堆信息.建造进度 / 建造需求) * 100).toFixed(1);
                              return `  - 反应堆#${编号}
    · 状态：${反应堆信息.是否制备中 ? "制备中" : "空闲"}
    · 建造进度：${百分比}%
    · 建造时间：${反应堆信息.建造时间 || "未记录"}
    · 最近制备：
${最近日志}`;
                          })
                          .join("\n")
                    : "  - 暂无核反应堆";

                return `${"【地区核反应堆】"}
${展示地区名称}
■ 地区编号：${地区编号}
■ 司令：${地区战略资料.地区司令 || "暂无"}
${`■ 反应堆数量：${反应堆列表.length}`}
□ 反应堆详情：
${反应堆展示}`;
            } catch (error) {
                logger.error(`[查询错误]:`, error);
                return (error as Error).message;
            }
        });
}

export function 查看地区离心机组(ctx: Context) {
    ctx.command("查看地区离心机组 [地区编号:string]")
        .alias("查看城市离心机组")
        .alias("高速离心级联")
        .alias("地区离心机组")
        .alias("城市离心机组")
        .action(async ({ session }, 地区编号参数) => {
            try {
                const { 地区编号, 地区战略资料, 展示地区名称 } = await 地区查询权限检查(
                    ctx,
                    session,
                    "查看地区离心机组",
                    地区编号参数,
                );

                const 离心机组列表 = Object.entries(地区战略资料.高速离心级联 ?? {});

                const 建造需求 = 特殊建筑库.高速离心级联.生产力需求;

                const 离心机组展示 = 离心机组列表.length
                    ? 离心机组列表
                          .sort(([a], [b]) => Number(a) - Number(b))
                          .map(([编号, 离心机组信息]) => {
                              const 最近日志 =
                                  (离心机组信息.日志 ?? [])
                                      .slice(0, 2)
                                      .map(
                                          (日志) =>
                                              `      · ${日志.时间}，${日志.制备者} 制备 ${日志.制备物} x${日志.数量}`,
                                      )
                                      .join("\n") || "      · 暂无制备记录";

                              const 百分比 = ((离心机组信息.建造进度 / 建造需求) * 100).toFixed(1);

                              return `  - 离心机组#${编号}
    · 状态：${离心机组信息.是否制备中 ? "制备中" : "空闲"}
    · 建造进度：${百分比}%
    · 建造时间：${离心机组信息.建造时间 || "未记录"}
    · 最近制备：
${最近日志}`;
                          })
                          .join("\n")
                    : "  - 暂无高速离心级联";

                return `${"【地区高速离心级联】"}
${展示地区名称}
■ 地区编号：${地区编号}
■ 司令：${地区战略资料.地区司令 || "暂无"}
${`■ 离心机组数量：${离心机组列表.length}`}
□ 离心机组详情：
${离心机组展示}`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

export function 查看地区生物实验室(ctx: Context) {
    ctx.command("查看地区生物实验室 [地区编号:string]")
        .alias("查看城市生物实验室")
        .alias("生物实验室")
        .alias("菌毒种库")
        .alias("地区生物实验室")
        .alias("城市生物实验室")
        .action(async ({ session }, 地区编号参数) => {
            try {
                const { 地区编号, 地区战略资料, 展示地区名称 } = await 地区查询权限检查(
                    ctx,
                    session,
                    "查看地区生物实验室",
                    地区编号参数,
                );

                const 实验室列表 = Object.entries(地区战略资料.生物实验室 ?? {});

                logger.debug(
                    `[查询数据] 地区: ${地区编号}, 原始数据:`,
                    地区战略资料.生物实验室,
                    `实验室数量: ${实验室列表.length}`,
                );

                const 建造需求 = 特殊建筑库.生物实验室.生产力需求;

                const 实验室展示 = 实验室列表.length
                    ? 实验室列表
                          .sort(([a], [b]) => Number(a) - Number(b))
                          .map(([编号, 实验室信息]) => {
                              const 最近日志 =
                                  (实验室信息.日志 ?? [])
                                      .slice(0, 2)
                                      .map(
                                          (日志) =>
                                              `      · ${日志.时间}，${日志.制备者} 制备 ${日志.制备物} x${日志.数量}`,
                                      )
                                      .join("\n") || "      · 暂无制备记录";

                              const 百分比 = ((实验室信息.建造进度 / 建造需求) * 100).toFixed(1);
                              return `  - 实验室#${编号}
    · 状态：${实验室信息.是否制备中 ? "制备中" : "空闲"}
    · 建造进度：${百分比}%
    · 建造时间：${实验室信息.建造时间 || "未记录"}
    · 最近制备：
${最近日志}`;
                          })
                          .join("\n")
                    : "  - 暂无生物实验室";

                return `${"【地区生物实验室】"}
${展示地区名称}
■ 地区编号：${地区编号}
■ 司令：${地区战略资料.地区司令 || "暂无"}
${`■ 实验室数量：${实验室列表.length}`}
□ 实验室详情：
${实验室展示}`;
            } catch (error) {
                logger.error(`[查询错误]:`, error);
                return (error as Error).message;
            }
        });
}

export const 战略查询指令 = [查看地区核反应堆, 查看地区生物实验室, 查看地区离心机组];
