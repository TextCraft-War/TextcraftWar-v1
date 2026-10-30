import type { Context } from "koishi";
import { 堡垒升级库 } from "#/interfaces/commands/region/建筑/config";
import {
    执行资源与工资结算,
    执行预检查,
    格式化,
    组装消耗文本,
    解析轮次,
    计算最大可执行轮次,
} from "#/interfaces/commands/region/建筑/utils";
import type { Fortress } from "#ctx/region";
import { 更新地区战略资料 } from "#ctx/region";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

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

                // 简化逻辑：直接升级，不跟踪中间进度
                // 按需计算轮次：只执行满足生产力需求所需的最少轮次（防止多轮次过度付费）；
                // 生产力不足时在扣费前拒绝（原死三元两分支相同，资源照扣不升级）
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

                // 只有生产力足够时才升级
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
