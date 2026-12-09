import type { Context } from "koishi";
import { 串行执行, 会话检查, 全球数据键, 格式化, 玩家键, 生成随机图片片段 } from "#/共享";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#/共享/i18n";
import { 累计联军成员贡献, 记录联军资本增量 } from "#/联军";
import { 玩家检查 } from "../查询与守卫.js";

const 生产图片概率 = 0.01;
const 生产图片池 = ["工厂.jpg", "工厂2.jpg", "工厂3.jpg", "工厂5.jpg"];

interface UpgradeRequest {
    targetLevel: number;
    time: number;
}

const UpgradeTimer: Record<string, UpgradeRequest> = {};
const ConfirmTimeout = 30000; // 30秒超时

export function 生产(ctx: Context) {
    ctx.command("生产").action(async ({ session }) => {
        try {
            会话检查(session);
            const { id, uid, username, 用户资料: 档案快照 } = await 玩家检查(ctx, session);

            // 玩家行读改写（生产次数/生活资料/稳定度）须在玩家键内以最新档案完成，
            // 防止与并发生产、每时生产重置互踩；联军贡献/资本增量由被调函数在联军键内自保护
            const 结果 = await 串行执行(玩家键(uid), async () => {
                const [最新档案] = await ctx.database.get("征战玩家表", { id });
                const 用户资料 = 最新档案 ?? 档案快照;

                // 检查生产次数
                if (用户资料.生产次数 <= 0) {
                    return { 文案键: "no-attempts" } as const;
                }

                // 检查厂房空间
                if (用户资料.厂房 < 用户资料.工人) {
                    return {
                        文案键: "no-space",
                        工人: 用户资料.工人,
                        厂房: 用户资料.厂房,
                    } as const;
                }

                // 计算最低工资
                const 最低工资 = Math.floor(用户资料.生产技术 / 2);
                const 当前工资 = 用户资料.工人工资;

                const 发出的工资 = 当前工资 * 用户资料.工人;

                const 原稳定度 = 用户资料.稳定度;
                let 新稳定度 = 用户资料.稳定度;

                // 如果当前工资小于最低工资，扣除稳定度
                if (当前工资 < 最低工资) {
                    const 扣除稳定度 = 最低工资 - 当前工资;
                    新稳定度 = Math.max(0, 新稳定度 - 扣除稳定度);
                }

                const 总产出 = 用户资料.生产技术 * 用户资料.工人;
                const 利润 = 总产出 - 发出的工资;

                let 联军税额 = 0;
                if (用户资料.所在联军 && 利润 > 0) {
                    const [联军资料] = await ctx.database.get("征战联军表", {
                        联军编号: 用户资料.所在联军,
                    });

                    if (联军资料) {
                        const 原始税率 = 联军资料.联军税率 ?? 0;
                        const 有效税率 = Math.min(Math.max(原始税率, 0), 1);
                        联军税额 = Math.floor(利润 * 有效税率);

                        await 记录联军资本增量(ctx, 联军资料.联军编号, 利润, 联军税额);
                        // 成本是政体动态权力分配与政变门槛的数据来源（以生产利润为口径）
                        await 累计联军成员贡献(ctx, 联军资料, uid, 利润);
                    }
                }

                const 到手利润 = 利润 - 联军税额;

                await ctx.database.set(
                    "征战玩家表",
                    {
                        id: id,
                    },
                    {
                        小时是否生产: true,
                        生活资料: 用户资料.生活资料 + 到手利润,
                        稳定度: 新稳定度,
                        生产次数: 用户资料.生产次数 - 1,
                    },
                );

                // 今日全球生产总值为全服共享读改写：在全球键内完成，防止并发生产丢产出
                await 串行执行(全球数据键(), async () => {
                    const globalData = await ctx.database.get("征战全球数据表", {
                        id: "global",
                    });
                    const currentTotal =
                        globalData.length > 0 ? (globalData[0]?.今日全球生产总值 ?? 0) : 0;

                    if (globalData.length === 0) {
                        await ctx.database.create("征战全球数据表", {
                            id: "global",
                            今日全球生产总值: 总产出,
                        });
                    } else {
                        await ctx.database.set(
                            "征战全球数据表",
                            {
                                id: "global",
                            },
                            {
                                今日全球生产总值: currentTotal + 总产出,
                            },
                        );
                    }
                });

                return {
                    文案键: "reply",
                    工人: 用户资料.工人,
                    总产出,
                    利润,
                    联军税额,
                    到手利润,
                    原稳定度,
                    新稳定度,
                } as const;
            });

            if (结果.文案键 !== "reply") {
                if (结果.文案键 === "no-attempts") {
                    return 取文案(session, "textwar.player.produce.work.no-attempts", {
                        user: username,
                    });
                }
                return 取文案(session, "textwar.player.produce.work.no-space", {
                    user: username,
                    workers: 格式化(结果.工人),
                    factory: 格式化(结果.厂房),
                });
            }

            const 图片片段 = 生成随机图片片段(生产图片池, 生产图片概率);

            const 文本消息 = 取文案(session, "textwar.player.produce.work.reply", {
                user: username,
                workers: 格式化(结果.工人),
                output: 格式化(结果.总产出),
                profit: 格式化(结果.利润),
                tax: 格式化(结果.联军税额),
                net: 格式化(结果.到手利润),
                oldStability: 格式化(结果.原稳定度),
                newStability: 格式化(结果.新稳定度),
            });

            return 图片片段 ? `${文本消息}\n${图片片段}` : 文本消息;
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 扩建厂房(ctx: Context) {
    ctx.command("扩建厂房 [数量:number]").action(async ({ session }, 数量) => {
        try {
            会话检查(session);
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            // 负数/非整数会使成本为负绕过钢铁校验（钢铁+厂房双向套利），必须拦截
            if (数量 !== undefined && (!Number.isInteger(数量) || 数量 <= 0)) {
                return 取文案(session, "textwar.player.produce.expand.invalid", { user: username });
            }

            // 如果使用不带参数的形式，则扩建5000个空间
            const 扩建数量 = 数量 || 5000;
            const 扩建成本 = Math.ceil(扩建数量 / 5); // 每5个空间需要1钢铁

            // 检查钢铁是否足够
            if (用户资料.钢铁 < 扩建成本) {
                return 取文案(session, "textwar.player.produce.expand.steel-short", {
                    user: username,
                    cost: 格式化(扩建成本),
                    have: 格式化(用户资料.钢铁),
                });
            }

            // 更新数据
            const 新厂房 = 用户资料.厂房 + 扩建数量;
            const 新钢铁 = 用户资料.钢铁 - 扩建成本;

            await ctx.database.set(
                "征战玩家表",
                {
                    id: id,
                },
                {
                    厂房: 新厂房,
                    钢铁: 新钢铁,
                },
            );

            return 取文案(session, "textwar.player.produce.expand.done", {
                user: username,
                oldFactory: 格式化(用户资料.厂房),
                newFactory: 格式化(新厂房),
                oldSteel: 格式化(用户资料.钢铁),
                newSteel: 格式化(新钢铁),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 改进生产技术到(ctx: Context) {
    ctx.command("改进生产技术到 <目标等级:number>").action(async ({ session }, 目标等级) => {
        try {
            会话检查(session);
            const { id, uid, username, 用户资料 } = await 玩家检查(ctx, session);

            // 验证输入
            if (!目标等级 || 目标等级 <= 0) {
                return 取文案(session, "textwar.player.produce.upgrade-tech.invalid-level");
            }

            const 当前等级 = 用户资料.生产技术;

            // 检查目标等级是否有效
            if (目标等级 > 150) {
                return 取文案(session, "textwar.player.produce.upgrade-tech.level-cap");
            }

            if (目标等级 <= 当前等级) {
                return 取文案(session, "textwar.player.produce.upgrade-tech.level-too-low", {
                    level: 当前等级,
                });
            }

            // 根据公式 T(P) = floor((19*P + 130)^2 / 22201) 计算所需科技等级
            const 所需科技等级 = ((19 * 目标等级 + 130) ** 2 / 22201) | 0;

            // 检查科技等级是否足够（校验字段与文案统一用 科技等级；原代码误比 生产技术）
            if (用户资料.科技等级 < 所需科技等级) {
                return 带横幅回复(session, "textwar.player.produce.upgrade-tech.tech-short", {
                    user: username,
                    need: 所需科技等级,
                    have: 用户资料.科技等级,
                });
            }

            // 计算所需的总生活资料
            let 所需生活资料 = 0;
            for (let i = 当前等级; i < 目标等级; i++) {
                所需生活资料 += 3500 * i;
            }

            // 检查生活资料是否足够
            if (用户资料.生活资料 < 所需生活资料) {
                const 还差 = 所需生活资料 - 用户资料.生活资料;
                return 取文案(session, "textwar.player.produce.upgrade-tech.supplies-short", {
                    need: 格式化(所需生活资料),
                    missing: 格式化(还差),
                });
            }

            // === 确认逻辑 ===
            const now = Date.now();
            const existingRequest = UpgradeTimer[uid];

            // 检查是否存在未超时的相同请求
            if (
                existingRequest &&
                now - existingRequest.time < ConfirmTimeout &&
                existingRequest.targetLevel === 目标等级
            ) {
                // === 执行升级 ===
                console.log(`用户 ${username} (${uid}) 确认改进生产技术到 ${目标等级}`);

                // 扣除生活资料
                const 减少后的生活资料 = 用户资料.生活资料 - 所需生活资料;

                // 更新数据库
                await ctx.database.set(
                    "征战玩家表",
                    {
                        id: id,
                    },
                    {
                        生活资料: 减少后的生活资料,
                        生产技术: 目标等级,
                    },
                );

                // 清除确认状态
                delete UpgradeTimer[uid];

                // 构建返回信息
                const 升级等级数 = 目标等级 - 当前等级;

                return 取文案(session, "textwar.player.produce.upgrade-tech.done", {
                    user: username,
                    from: 当前等级,
                    to: 目标等级,
                    levels: 升级等级数,
                    supplies: 格式化(减少后的生活资料),
                    cost: 格式化(所需生活资料),
                });
            } else {
                // === 发起确认 ===
                UpgradeTimer[uid] = {
                    targetLevel: 目标等级,
                    time: now,
                };

                // 设置超时清除
                setTimeout(() => {
                    if (UpgradeTimer[uid]?.time === now) {
                        delete UpgradeTimer[uid];
                        session
                            ?.send(
                                session.text("textwar.player.produce.upgrade-tech.timeout", {
                                    user: username,
                                    level: 目标等级,
                                }),
                            )
                            .catch(console.warn);
                    }
                }, ConfirmTimeout);

                return 取文案(session, "textwar.player.produce.upgrade-tech.confirm", {
                    from: 当前等级,
                    to: 目标等级,
                    tech: 所需科技等级,
                    supplies: 所需生活资料,
                });
            }
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export const 民用生产指令 = [生产, 扩建厂房, 改进生产技术到];
