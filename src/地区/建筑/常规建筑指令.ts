import type { Context, Session } from "koishi";
import { 会话检查 } from "#/共享";
import { 取文案, 指令错误转文本 } from "#/共享/i18n";
import type { Player } from "#/玩家";
import { 更新玩家资料, 玩家检查 } from "#/玩家";
import { 更新地区战略资料, 更新地区资料, 驻扎检查 } from "../查询与守卫.js";
import type { Fortress, Region } from "../类型.js";
import {
    堡垒升级库,
    type 建筑属性,
    所有建筑,
    执行资源与工资结算,
    执行预检查,
    格式化,
    组装消耗文本,
    解析建筑类型,
    解析轮次,
    计算最大可执行轮次,
    资源总消耗,
} from "./建筑配置.js";

// ==================== 常规地区建筑修建 ====================

export interface 地区容量 {
    当前值: number;
    上限值: number;
}

export function 读取地区容量(地区资料: Region, 建筑属性: 建筑属性): 地区容量 {
    const 当前值 = (地区资料[建筑属性.当前字段 as keyof typeof 地区资料] as number) ?? 0;
    const 上限值 = (地区资料[建筑属性.上限字段 as keyof typeof 地区资料] as number) ?? 0;
    return { 当前值, 上限值 };
}

export function 校验修建资格(
    session: Session,
    用户资料: Player,
    建筑属性: 建筑属性,
    容量: 地区容量,
): string | null {
    if (用户资料.科技等级 < 建筑属性.科技需求) {
        return 取文案(session, "textwar.region.build.tech-insufficient", {
            name: 建筑属性.显示名,
            tech: 建筑属性.科技需求,
        });
    }

    if (用户资料.生产次数 <= 0) {
        return 取文案(session, "textwar.region.build.no-production-count");
    }

    if (容量.当前值 >= 容量.上限值) {
        return 取文案(session, "textwar.region.build.at-capacity", {
            name: 建筑属性.显示名,
            current: 格式化(容量.当前值),
            capacity: 格式化(容量.上限值),
        });
    }

    return null;
}

export interface 修建结算结果 {
    实际轮次: number;
    增量: number;
    更新后当前值: number;
    工资消耗: number;
    资源消耗: Record<string, number>;
}

export async function 执行地区建筑修建(
    ctx: Context,
    session: Session,
    id: number,
    地区编号: string,
    用户资料: Player,
    建筑属性: 建筑属性,
    轮次: number,
    容量: 地区容量,
): Promise<修建结算结果 | string> {
    const 单轮生产力 = 用户资料.工人 * 用户资料.生产技术;
    if (单轮生产力 <= 0) {
        return 取文案(session, "textwar.region.build.zero-productivity");
    }

    if (单轮生产力 < 建筑属性.生产力需求) {
        return 取文案(session, "textwar.region.build.insufficient-per-round", {
            name: 建筑属性.显示名,
            required: 格式化(建筑属性.生产力需求),
        });
    }

    // 使用通用的最大轮次计算
    const 最大可执行轮次 = 计算最大可执行轮次(用户资料, 建筑属性.资源需求, 轮次);

    if (最大可执行轮次 <= 0) {
        return 取文案(session, "textwar.region.build.insufficient-resources");
    }

    const 单轮工资 = 用户资料.工人 * 用户资料.工人工资;
    const 剩余容量 = Math.max(0, 容量.上限值 - 容量.当前值);
    const 达到上限所需轮次 = Math.ceil(剩余容量 / 单轮生产力);
    const 实际轮次 = Math.min(最大可执行轮次, 达到上限所需轮次);
    const 增量 = Math.min(剩余容量, 单轮生产力 * 实际轮次);

    if (增量 <= 0) {
        return 取文案(session, "textwar.region.build.at-capacity", {
            name: 建筑属性.显示名,
            current: 格式化(容量.当前值),
            capacity: 格式化(容量.上限值),
        });
    }

    const 工资消耗 = 单轮工资 * 实际轮次;
    const 资源消耗 = 资源总消耗(建筑属性.资源需求 as Record<string, number>, 实际轮次);
    const 更新后当前值 = 容量.当前值 + 增量;

    await Promise.all([
        更新地区资料(ctx, 地区编号, {
            [建筑属性.当前字段]: 更新后当前值,
        }),
        更新玩家资料(ctx, id, {
            钢铁: 用户资料.钢铁 - (资源消耗["钢铁"] ?? 0),
            金属铝: 用户资料.金属铝 - (资源消耗["金属铝"] ?? 0),
            生活资料: 用户资料.生活资料 - 工资消耗,
            生产次数: 用户资料.生产次数 - 实际轮次,
        }),
    ]);

    return { 实际轮次, 增量, 更新后当前值, 工资消耗, 资源消耗 };
}

export function 构建修建回报(参数: {
    session: Session;
    username: string;
    展示地区名称: string;
    地区编号: string;
    建筑属性: 建筑属性;
    轮次: number;
    容量: 地区容量;
    结算: 修建结算结果;
}): string {
    const { session, username, 展示地区名称, 地区编号, 建筑属性, 轮次, 容量, 结算 } = 参数;

    const 正文 = 取文案(session, "textwar.region.build.reply", {
        user: username,
        region: 展示地区名称,
        regionId: 地区编号,
        type: 建筑属性.显示名,
        tech: 格式化(建筑属性.科技需求),
        actual: 格式化(结算.实际轮次),
        requested: 格式化(轮次),
        delta: 格式化(结算.增量),
        current: 格式化(容量.当前值),
        updated: 格式化(结算.更新后当前值),
        capacity: 格式化(容量.上限值),
        wage: 格式化(结算.工资消耗),
    });

    return [取文案(session, "textwar.banner"), 正文, ...组装消耗文本(session, 结算.资源消耗)].join(
        "\n",
    );
}

export function 修建地区建筑(ctx: Context) {
    ctx.command("修建地区建筑 <建筑类型:string> [轮次:number]")
        .alias("地区修建")
        .alias("建造地区建筑")
        .alias("建造")
        .alias("修建")
        .action(async ({ session }, 建筑类型输入, 轮次输入) => {
            try {
                会话检查(session);
                const { id, username, 当前驻扎地区, 地区编号, 展示地区名称, 地区资料 } =
                    await 驻扎检查(ctx, session);
                const { 用户资料 } = await 玩家检查(ctx, session);

                if (当前驻扎地区 !== 地区编号) {
                    return 取文案(session, "textwar.region.build.not-local-build", {
                        region: 当前驻扎地区 || 取文案(session, "textwar.region.build.no-region"),
                    });
                }

                const 建筑属性 = 解析建筑类型(建筑类型输入);
                if (!建筑属性) {
                    return 取文案(session, "textwar.region.build.usage", {
                        buildings: 所有建筑.map((项) => 项.name).join("/"),
                    });
                }

                const 轮次 = Number.isFinite(轮次输入) ? Math.floor(轮次输入 as number) : 1;
                if (轮次 <= 0) {
                    return 取文案(session, "textwar.region.build.invalid-rounds");
                }

                const 容量 = 读取地区容量(地区资料, 建筑属性);

                const 校验错误 = 校验修建资格(session, 用户资料, 建筑属性, 容量);
                if (校验错误) {
                    return 校验错误;
                }

                const 结算 = await 执行地区建筑修建(
                    ctx,
                    session,
                    id,
                    地区编号,
                    用户资料,
                    建筑属性,
                    轮次,
                    容量,
                );
                if (typeof 结算 === "string") {
                    return 结算;
                }

                return 构建修建回报({
                    session,
                    username,
                    展示地区名称,
                    地区编号,
                    建筑属性,
                    轮次,
                    容量,
                    结算,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

// ==================== 地区堡垒修建 ====================

export function 修建地区堡垒(ctx: Context) {
    ctx.command("修建地区堡垒 [轮次:number]")
        .alias("升级地区堡垒")
        .alias("修建堡垒")
        .alias("升级堡垒")
        .action(async ({ session }, 轮次输入) => {
            try {
                会话检查(session);
                const { id, username, 地区编号, 展示地区名称, 地区战略资料, 用户资料 } =
                    await 执行预检查(ctx, session, "修建地区堡垒");

                const 轮次 = 解析轮次(轮次输入);
                if (轮次 <= 0) {
                    return 取文案(session, "textwar.region.fortress.invalid-rounds");
                }

                // 计算当前等级（从堡垒名称映射到数字）
                const 堡垒名称表: Record<Fortress, number> = {
                    一级要塞: 1,
                    二级要塞: 2,
                    三级要塞: 3,
                    四级要塞: 4,
                    五级要塞: 5,
                    六级要塞: 6,
                    七级要塞: 7,
                };
                const 当前堡垒 = 地区战略资料.地区堡垒;
                const 当前等级 = 当前堡垒 ? 堡垒名称表[当前堡垒] : 0;
                const 目标等级 = 当前等级 + 1;
                const 升级配置 = 堡垒升级库[目标等级];

                if (!升级配置) {
                    return 取文案(session, "textwar.region.fortress.max-level", {
                        level: 格式化(当前等级),
                    });
                }

                if (用户资料.科技等级 < 升级配置.科技需求) {
                    return 取文案(session, "textwar.region.fortress.tech-insufficient", {
                        level: 目标等级,
                        tech: 格式化(升级配置.科技需求),
                    });
                }

                // 按需计算轮次：只执行满足生产力需求所需的最少轮次（防止多轮次过度付费）；
                // 生产力不足时在扣费前拒绝
                const 每轮生产力 = 用户资料.工人 * 用户资料.生产技术;
                const 所需轮次 = Math.max(1, Math.ceil(升级配置.生产力需求 / 每轮生产力));
                const 可负担轮次 = Math.min(
                    计算最大可执行轮次(用户资料, 升级配置.资源需求, 轮次),
                    所需轮次,
                );

                if (可负担轮次 <= 0) {
                    return 取文案(session, "textwar.region.fortress.insufficient-resources");
                }

                const 投入总生产力 = 每轮生产力 * 可负担轮次;
                const 是否有足够生产力 = 投入总生产力 >= 升级配置.生产力需求;
                if (!是否有足够生产力) {
                    return 取文案(session, "textwar.region.fortress.insufficient-productivity", {
                        level: 目标等级,
                        required: 格式化(升级配置.生产力需求),
                        perRound: 格式化(每轮生产力),
                        rounds: 可负担轮次,
                        total: 格式化(投入总生产力),
                    });
                }

                const { 工资消耗, 资源消耗 } = await 执行资源与工资结算(
                    ctx,
                    id,
                    用户资料,
                    可负担轮次,
                    升级配置.资源需求,
                );

                if (是否有足够生产力) {
                    const 等级表: Record<number, Fortress> = {
                        1: "一级要塞",
                        2: "二级要塞",
                        3: "三级要塞",
                        4: "四级要塞",
                        5: "五级要塞",
                        6: "六级要塞",
                        7: "七级要塞",
                    };
                    const 新堡垒 = 等级表[目标等级];
                    await 更新地区战略资料(ctx, 地区编号, {
                        地区堡垒: 新堡垒,
                    });
                }

                const 正文 = 取文案(session, "textwar.region.fortress.reply", {
                    user: username,
                    region: 展示地区名称,
                    regionId: 地区编号,
                    from: 格式化(当前等级),
                    to: 格式化(是否有足够生产力 ? 目标等级 : 当前等级),
                    target: 格式化(目标等级),
                    tech: 格式化(升级配置.科技需求),
                    invested: 格式化(投入总生产力),
                    wage: 格式化(工资消耗),
                });

                return [
                    取文案(session, "textwar.banner"),
                    正文,
                    ...组装消耗文本(session, 资源消耗),
                    取文案(
                        session,
                        是否有足够生产力
                            ? "textwar.region.fortress.status-done"
                            : "textwar.region.fortress.status-failed",
                    ),
                ].join("\n");
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export const 常规建筑指令 = [修建地区建筑, 修建地区堡垒];
