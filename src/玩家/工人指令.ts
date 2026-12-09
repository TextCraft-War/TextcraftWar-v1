import type { Context } from "koishi";
import { 带横幅回复, 格式化 } from "#/共享";
import { 玩家检查 } from "./查询与守卫.js";

export function 召回工人(ctx: Context) {
    ctx.command("召回工人 <数量:number> ")
        .alias("召回")
        .action(async ({ session }, 数量) => {
            try {
                const { id, username, 用户资料 } = await 玩家检查(ctx, session);

                if (!数量 || 数量 <= 0 || !Number.isInteger(数量)) {
                    return `请输入要召回的工人数量
例如：\`召回工人 1000\``;
                }

                if (数量 > 用户资料.休假工人) {
                    return `工人不足！当前休假工人：${格式化(用户资料.休假工人)}，无法召回${格式化(数量)}个工人`;
                }

                if (用户资料.小时是否生产 === false) {
                    return "当前小时内还未生产过，无法召回工人";
                }

                const 新工人数 = 用户资料.工人 + 数量;
                const 新休假工人数 = 用户资料.休假工人 - 数量;

                await ctx.database.set(
                    "征战玩家表",
                    { id },
                    {
                        工人: 新工人数,
                        休假工人: 新休假工人数,
                    },
                );

                return `====[工人召回]====
${username} 同志：
□ 休假工人：${格式化(用户资料.休假工人)} → ${格式化(新休假工人数)}`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

export function 工人休假(ctx: Context) {
    ctx.command("工人休假 <数量:number>").action(async ({ session }, 数量) => {
        try {
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            if (!数量 || 数量 <= 0 || !Number.isInteger(数量)) {
                return `请输入要休假的工人数量（正整数）
例如：\`工人休假 1000\``;
            }

            if (数量 > 用户资料.工人) {
                return `工人不足！当前工人：${格式化(用户资料.工人)}，无法休假${格式化(数量)}个工人`;
            }

            if (用户资料.小时是否生产 === true) {
                return "当前小时内生产过了，无法休假工人";
            }

            const 新工人数 = 用户资料.工人 - 数量;
            const 总工人数 = 用户资料.工人 + 用户资料.地下工人 + 用户资料.休假工人;
            const 新休假工人数 = 用户资料.休假工人 + 数量;
            const 未休假工人数 = 用户资料.工人 + 用户资料.地下工人;

            const 总休假比值 = Math.min(100, (新休假工人数 / 总工人数) * 100);
            const 新休假比值 = Math.min(100, (数量 / 未休假工人数) * 100);
            const 稳定度提升 = Math.floor(新休假比值 * 10) / 100;
            const 新稳定度 = Math.min(100, 用户资料.稳定度 + 稳定度提升);

            await ctx.database.set(
                "征战玩家表",
                { id },
                {
                    工人: 新工人数,
                    休假工人: 新休假工人数,
                    稳定度: 新稳定度,
                },
            );

            return 带横幅回复(`${username} 同志：
■ 工人：${格式化(用户资料.工人)} → ${格式化(新工人数)}
■ 休假工人：${格式化(用户资料.休假工人)} → ${格式化(新休假工人数)}
■ 稳定度：${用户资料.稳定度.toFixed(2)} → ${新稳定度.toFixed(2)}
□ 休假比值：${总休假比值.toFixed(2)}%`);
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 招募工人(ctx: Context) {
    ctx.command("招募工人 <数量:number>").action(async ({ session }, 数量) => {
        try {
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);
            const [全球数据] = await ctx.database.get("征战全球数据表", {
                id: "global",
            });
            if (!全球数据) {
                return "全球劳动力市场数据缺失，请联系管理员";
            }

            if (!数量) {
                return `\n${带横幅回复(`${username} 同志：
每天从全球劳力市场招募工人
价格为全球平均工资的6倍
■示例：招募工人 10`)}`;
            }

            if (数量 <= 0 || !Number.isInteger(数量)) {
                return "请输入正确的数量";
            }

            if (数量 > 用户资料.工人招募限额) {
                return "超出每日招募限额";
            }

            if (数量 > 全球数据.全球劳动力市场) {
                return "可招募的工人不足";
            }

            const 花费 = 数量 * 全球数据.全球平均工资 * 6;
            if (花费 > 用户资料.生活资料) {
                return "你的生活资料不足";
            }

            const 新生活资料 = 用户资料.生活资料 - 花费;
            const 新工人数量 = 用户资料.工人 + 数量;
            const 新招募限额 = 用户资料.工人招募限额 - 数量;
            const 新全球劳动力市场 = 全球数据.全球劳动力市场 - 数量;

            await ctx.database.set(
                "征战玩家表",
                { id },
                {
                    生活资料: 新生活资料,
                    工人: 新工人数量,
                    工人招募限额: 新招募限额,
                },
            );
            await ctx.database.set(
                "征战全球数据表",
                { id: "global" },
                {
                    全球劳动力市场: 新全球劳动力市场,
                },
            );

            return 带横幅回复(`${username} 同志：
成功招募工人
■ 工人数量：${格式化(用户资料.工人)} → ${格式化(新工人数量)}
■ 每日限额：${格式化(用户资料.工人招募限额)} → ${格式化(新招募限额)}
■ 生活资料：
${格式化(用户资料.生活资料)} → ${格式化(新生活资料)}`);
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 查看全球劳动力市场(ctx: Context) {
    ctx.command("查看全球劳动力市场")
        .alias("全球劳动力市场")
        .alias("劳动力市场")
        .alias("人才市场")
        .action(async ({ session }) => {
            try {
                await 玩家检查(ctx, session);

                const [全球数据] = await ctx.database.get("征战全球数据表", {
                    id: "global",
                });
                const 全球劳动力 = 全球数据?.全球劳动力市场 ?? 0;

                return `=====[全球资源]=====
□ 全球劳动力市场:
${格式化(全球劳动力)}
■ 命令示例：招募工人 10`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

export function 设置工资(ctx: Context) {
    ctx.command("设置工资 <工资:number>").action(async ({ session }, 工资) => {
        try {
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            if (工资 === undefined || 工资 === null) {
                return `请输入要设置的工资数额
例如：\`设置工资 5\``;
            }

            if (!Number.isInteger(工资)) {
                return "工资必须是整数！";
            }

            if (工资 < 0 || 工资 > 用户资料.生产技术) {
                return `【设置工资】
${username} 同志：
□ 工资不符合要求
□ 有效范围：0 ~ ${用户资料.生产技术}
□ 您设置的值：${工资}`;
            }

            await ctx.database.set(
                "征战玩家表",
                { id },
                {
                    工人工资: 工资,
                },
            );

            const 最低工资 = Math.floor(用户资料.生产技术 / 2);
            const 工资状态 = 工资 >= 最低工资 ? "✓ 稳定" : "✗ 不稳定";

            return `【设置工资】
${username} 同志：
===工资设置成功===
■ 当前工资：${工资}
■ 最低工资：${最低工资}
■ 状态：${工资状态}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export const 工人指令 = [招募工人, 设置工资, 查看全球劳动力市场, 工人休假, 召回工人];
