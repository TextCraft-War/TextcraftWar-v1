import type { Context } from "koishi";
import { Logger } from "koishi";
import { 取文案, 指令错误转文本 } from "#/共享/i18n";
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
                                      .map((日志) =>
                                          取文案(session, "textwar.region.reactor.log-entry", {
                                              time: 日志.时间,
                                              maker: 日志.制备者,
                                              product: 日志.制备物,
                                              count: 日志.数量,
                                          }),
                                      )
                                      .join("\n") ||
                                  取文案(session, "textwar.region.reactor.log-empty");

                              const 百分比 = ((反应堆信息.建造进度 / 建造需求) * 100).toFixed(1);
                              return 取文案(session, "textwar.region.reactor.facility-entry", {
                                  id: 编号,
                                  status: 取文案(
                                      session,
                                      反应堆信息.是否制备中
                                          ? "textwar.region.reactor.status-busy"
                                          : "textwar.region.reactor.status-idle",
                                  ),
                                  progress: 百分比,
                                  time:
                                      反应堆信息.建造时间 ||
                                      取文案(session, "textwar.region.reactor.time-missing"),
                                  logs: 最近日志,
                              });
                          })
                          .join("\n")
                    : 取文案(session, "textwar.region.reactor.facility-empty");

                return 取文案(session, "textwar.region.reactor.reply", {
                    title: 取文案(session, "textwar.region.reactor.title"),
                    name: 展示地区名称,
                    regionId: 地区编号,
                    commander:
                        地区战略资料.地区司令 ||
                        取文案(session, "textwar.region.station.mine.no-governor"),
                    count: 取文案(session, "textwar.region.reactor.count", {
                        count: 反应堆列表.length,
                    }),
                    facilities: 反应堆展示,
                });
            } catch (error) {
                logger.error(`[查询错误]:`, error);
                return 指令错误转文本(session, error);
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
                                      .map((日志) =>
                                          取文案(session, "textwar.region.centrifuge.log-entry", {
                                              time: 日志.时间,
                                              maker: 日志.制备者,
                                              product: 日志.制备物,
                                              count: 日志.数量,
                                          }),
                                      )
                                      .join("\n") ||
                                  取文案(session, "textwar.region.centrifuge.log-empty");

                              const 百分比 = ((离心机组信息.建造进度 / 建造需求) * 100).toFixed(1);

                              return 取文案(session, "textwar.region.centrifuge.facility-entry", {
                                  id: 编号,
                                  status: 取文案(
                                      session,
                                      离心机组信息.是否制备中
                                          ? "textwar.region.centrifuge.status-busy"
                                          : "textwar.region.centrifuge.status-idle",
                                  ),
                                  progress: 百分比,
                                  time:
                                      离心机组信息.建造时间 ||
                                      取文案(session, "textwar.region.centrifuge.time-missing"),
                                  logs: 最近日志,
                              });
                          })
                          .join("\n")
                    : 取文案(session, "textwar.region.centrifuge.facility-empty");

                return 取文案(session, "textwar.region.centrifuge.reply", {
                    title: 取文案(session, "textwar.region.centrifuge.title"),
                    name: 展示地区名称,
                    regionId: 地区编号,
                    commander:
                        地区战略资料.地区司令 ||
                        取文案(session, "textwar.region.station.mine.no-governor"),
                    count: 取文案(session, "textwar.region.centrifuge.count", {
                        count: 离心机组列表.length,
                    }),
                    facilities: 离心机组展示,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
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
                                      .map((日志) =>
                                          取文案(session, "textwar.region.bio-lab.log-entry", {
                                              time: 日志.时间,
                                              maker: 日志.制备者,
                                              product: 日志.制备物,
                                              count: 日志.数量,
                                          }),
                                      )
                                      .join("\n") ||
                                  取文案(session, "textwar.region.bio-lab.log-empty");

                              const 百分比 = ((实验室信息.建造进度 / 建造需求) * 100).toFixed(1);
                              return 取文案(session, "textwar.region.bio-lab.facility-entry", {
                                  id: 编号,
                                  status: 取文案(
                                      session,
                                      实验室信息.是否制备中
                                          ? "textwar.region.bio-lab.status-busy"
                                          : "textwar.region.bio-lab.status-idle",
                                  ),
                                  progress: 百分比,
                                  time:
                                      实验室信息.建造时间 ||
                                      取文案(session, "textwar.region.bio-lab.time-missing"),
                                  logs: 最近日志,
                              });
                          })
                          .join("\n")
                    : 取文案(session, "textwar.region.bio-lab.facility-empty");

                return 取文案(session, "textwar.region.bio-lab.reply", {
                    title: 取文案(session, "textwar.region.bio-lab.title"),
                    name: 展示地区名称,
                    regionId: 地区编号,
                    commander:
                        地区战略资料.地区司令 ||
                        取文案(session, "textwar.region.station.mine.no-governor"),
                    count: 取文案(session, "textwar.region.bio-lab.count", {
                        count: 实验室列表.length,
                    }),
                    facilities: 实验室展示,
                });
            } catch (error) {
                logger.error(`[查询错误]:`, error);
                return 指令错误转文本(session, error);
            }
        });
}

export const 战略查询指令 = [查看地区核反应堆, 查看地区生物实验室, 查看地区离心机组];
