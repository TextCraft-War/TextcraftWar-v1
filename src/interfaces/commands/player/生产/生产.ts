import type { Context } from "koishi";
import { 生成随机图片片段 } from "#/infrastructure";
import { 累计联军成员贡献, 记录联军资本增量 } from "#ctx/coalition";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";
import { 串行执行, 全球数据键, 玩家键 } from "#shared/串行队列";

const 图片概率 = 0.01;
const 图片池 = ["工厂.jpg", "工厂2.jpg", "工厂3.jpg", "工厂5.jpg"];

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

            const 图片片段 = 生成随机图片片段(图片池, 图片概率);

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
