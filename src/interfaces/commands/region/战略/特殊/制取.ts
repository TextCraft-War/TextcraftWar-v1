/** biome-ignore-all lint/suspicious/noExplicitAny: 动态流程不好做静态类型 */

import dayjs from "dayjs";
import type { Context } from "koishi";
import { 特殊建筑库 } from "#/interfaces/commands/region/建筑/config";
import 制取配置 from "#/interfaces/commands/region/战略/特殊/config";
import { 格式化, 解析制取上下文 } from "#/interfaces/commands/region/战略/特殊/共享";
import { 更新玩家资料 } from "#ctx/player";
import { 更新地区战略资料 } from "#ctx/region";
import { 取文案, 带横幅回复, 抛文案错误, 指令错误转文本 } from "#shared/i18n";

/** 校验玩家资源是否满足消耗，不足时抛出文案错误 */
function 校验资源充足(用户资料: any, 资源消耗: Record<string, number>): void {
    for (const [key, need] of Object.entries(资源消耗)) {
        const have = 用户资料[key] ?? 0;
        if (have < need) {
            抛文案错误("textwar.region.refine.resource-insufficient", {
                resource: key,
                needed: 格式化(need),
                owned: 格式化(have),
            });
        }
    }
}

/** 构建扣除消耗后的玩家更新载荷 */
function 构建玩家更新(用户资料: any, 资源消耗: Record<string, number>): Record<string, number> {
    const 玩家更新: Record<string, number> = {};
    for (const [key, need] of Object.entries(资源消耗)) {
        玩家更新[key] = 用户资料[key] - need;
    }
    return 玩家更新;
}

/** 选择制取目标建筑：指定编号时校验存在/完工/空闲，否则自动挑选空闲已建成建筑 */
function 选择制取建筑(
    映射: Record<number, any>,
    建筑编号: number | undefined,
    生产力需求: number,
    显示名: string,
): { 编号: number } {
    if (Number.isFinite(Number(建筑编号))) {
        const 编号 = Math.max(1, Math.floor(Number(建筑编号) || 1));
        if (!映射[编号]) {
            抛文案错误("textwar.region.refine.building-not-found", {
                id: 编号,
                name: 显示名,
                ids: Object.keys(映射)
                    .sort((a, b) => Number(a) - Number(b))
                    .join("、"),
            });
        }
        if (映射[编号].建造进度 < 生产力需求) {
            抛文案错误("textwar.region.refine.building-incomplete", { id: 编号 });
        }
        if (映射[编号].是否制备中) {
            抛文案错误("textwar.region.refine.building-busy", { id: 编号 });
        }
        return { 编号 };
    }

    const 空闲已建成 = Object.entries(映射).find(
        ([, v]) => !v?.是否制备中 && v?.建造进度 >= 生产力需求,
    );
    if (!空闲已建成) {
        抛文案错误("textwar.region.refine.no-idle-building", { name: 显示名 });
    }
    return { 编号: Number(空闲已建成[0]) };
}

export function 制取地区资源(ctx: Context) {
    ctx.command("制取 <制取物:string> [建筑编号:number]")
        .alias("开始制取")
        .alias("制备")
        .action(async ({ session }, 制取物输入, 建筑编号) => {
            try {
                const 制取物 = 制取物输入?.trim();
                if (!制取物 || !(制取物 in 制取配置)) {
                    抛文案错误("textwar.region.refine.invalid-product", {
                        products: Object.keys(制取配置).join("、"),
                    });
                }

                const 上下文 = await 解析制取上下文(
                    ctx,
                    session,
                    制取物,
                    "textwar.region.refine.action",
                );
                const { id, username, 地区编号, 展示地区名称, 用户资料, 设施信息, 原始映射 } =
                    上下文;

                const 生产力需求 = 特殊建筑库[设施信息.设施类型].生产力需求;
                if (Object.keys(原始映射).length === 0) {
                    抛文案错误("textwar.region.refine.no-facility", {
                        name: 设施信息.显示名,
                    });
                }

                const 同类设施 = Object.entries(原始映射).map(([编号, 数据]) => ({
                    建筑编号: Number(编号),
                    ...(数据 as any),
                }));

                const 玩家制取中的 = 同类设施.find((设施) => {
                    const 最近日志 = (设施.日志 ?? []).slice(-1)[0];
                    return 设施.是否制备中 && 最近日志?.制备者 === username;
                });

                if (玩家制取中的) {
                    抛文案错误("textwar.region.refine.busy-own", {
                        name: 设施信息.显示名,
                        id: 玩家制取中的.建筑编号,
                    });
                }

                const 映射: Record<number, any> = { ...原始映射 };
                const 选择结果 = 选择制取建筑(映射, 建筑编号, 生产力需求, 设施信息.显示名);
                const 目标编号 = 选择结果.编号;

                const 设施 = 映射[目标编号];

                const cfg = (制取配置 as any)[制取物];
                const 资源消耗: Record<string, number> = cfg.资源消耗 ?? {};

                校验资源充足(用户资料, 资源消耗);

                const 玩家更新 = 构建玩家更新(用户资料, 资源消耗);

                // 标记制备中并写入日志
                const 时间 = dayjs().format("YYYY-MM-DD HH:mm");

                const 日志项 = {
                    制备者: username,
                    制备物: 制取物,
                    数量: cfg.产出数量,
                    时间,
                };

                映射[目标编号] = {
                    ...设施,
                    是否制备中: true,
                    建造时间: 时间,
                    日志: [...(设施?.日志 ?? []), 日志项],
                };

                // 保存到数据库
                await Promise.all([
                    更新玩家资料(ctx, id, 玩家更新 as any),
                    更新地区战略资料(ctx, 地区编号, {
                        [设施信息.设施类型]: 映射,
                    } as any),
                ]);

                return 带横幅回复(session, "textwar.region.refine.reply", {
                    user: username,
                    region: 展示地区名称,
                    regionId: 地区编号,
                    id: 目标编号,
                    product: 制取物,
                    count: 格式化(cfg.产出数量),
                    costs: Object.entries(资源消耗)
                        .map(([k, v]) =>
                            取文案(session, "textwar.region.refine.cost-entry", {
                                resource: k,
                                value: 格式化(v),
                            }),
                        )
                        .join("、"),
                    time: 时间,
                    hours: 格式化(cfg.所需小时),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
