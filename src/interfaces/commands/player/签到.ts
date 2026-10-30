import type { Context } from "koishi";
import { TRandom } from "#/infrastructure";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 串行执行, 玩家键 } from "#shared/串行队列";

export function 签到(ctx: Context) {
    ctx.command("签到")
        .alias("阅读报告")
        .action(async ({ session }) => {
            try {
                const { id, uid, username, 用户资料: 档案快照 } = await 玩家检查(ctx, session);

                // 签到标记与资源读改写须在玩家键内以最新档案完成，
                // 防止并发签到重复领奖、00:05 每日重置与签到互踩
                return await 串行执行(玩家键(uid), async () => {
                    const [最新档案] = await ctx.database.get("征战玩家表", { id });
                    const 用户资料 = 最新档案 ?? 档案快照;

                    if (用户资料.今日是否签到 === true) {
                        return 带横幅回复(session, "textwar.player.checkin.already", {
                            user: username,
                        });
                    }

                    const 增加的工人 = TRandom(50, 100, 200);
                    const 增加的石油 = TRandom(50, 150, 250);
                    const 增加的钢铁 = TRandom(50, 100, 300);
                    const 增加的生活资料 = TRandom(10000, 20000, 50000);

                    await ctx.database.set(
                        "征战玩家表",
                        {
                            id: id,
                        },
                        {
                            今日是否签到: true,
                            工人: 用户资料.工人 + 增加的工人,
                            石油: 用户资料.石油 + 增加的石油,
                            钢铁: 用户资料.钢铁 + 增加的钢铁,
                            生活资料: 用户资料.生活资料 + 增加的生活资料,
                        },
                    );

                    if (用户资料.厂房 < 10000) {
                        await ctx.database.set(
                            "征战玩家表",
                            {
                                id: id,
                            },
                            {
                                厂房: 10000,
                            },
                        );
                    }

                    return 取文案(session, "textwar.player.checkin.reply", {
                        user: username,
                        workers: 格式化(增加的工人),
                        oil: 格式化(增加的石油),
                        steel: 格式化(增加的钢铁),
                        supplies: 格式化(增加的生活资料),
                    });
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
