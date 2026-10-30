import type { Context } from "koishi";
import type { Player, PlayerWarData } from "#ctx/player";
import { 更新玩家资料, 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

interface 地堡配置 {
    name: string;
    投入字段: keyof PlayerWarData;
    完成字段: keyof PlayerWarData;
    需求生产力: number;
}

const 地堡库: Record<string, 地堡配置> = {
    地下工厂: {
        name: "地下工厂",
        投入字段: "地下工厂投入",
        完成字段: "是否有地下工厂",
        需求生产力: 20000000,
    },
    地下机库: {
        name: "地下机库",
        投入字段: "地下机库投入",
        完成字段: "是否有地下机库",
        需求生产力: 10000000,
    },
    地下弹药库: {
        name: "地下弹药库",
        投入字段: "地下弹药库投入",
        完成字段: "是否有地下弹药库",
        需求生产力: 2000000,
    },
};

export function 修建地堡(ctx: Context) {
    ctx.command("修建地堡 <地堡类型>")
        .alias("建造地堡")
        .action(async ({ session }, 地堡类型) => {
            try {
                const { id, username, 用户资料 } = await 玩家检查(ctx, session);

                if (!地堡类型) {
                    return 取文案(session, "textwar.player.bunker.build.usage", {
                        types: Object.keys(地堡库).join("/"),
                    });
                }

                const 配置 = 地堡库[地堡类型];
                if (!配置) {
                    return 取文案(session, "textwar.player.bunker.build.not-found", {
                        types: Object.keys(地堡库).join("/"),
                    });
                }

                if (用户资料.生产次数 <= 0) {
                    return 取文案(session, "textwar.player.bunker.build.no-attempts");
                }

                // 检查是否已完成
                if (用户资料[配置.完成字段] as boolean) {
                    return 取文案(session, "textwar.player.bunker.build.already-built", {
                        name: 配置.name,
                    });
                }

                // 获取现有生产力投入
                const 已投入 = 用户资料[配置.投入字段] as number;
                const 当前生产力 = 用户资料.工人 * 用户资料.生产技术;
                const 工资 = 用户资料.工人 * 用户资料.工人工资;

                if (当前生产力 <= 0) {
                    return 取文案(session, "textwar.player.bunker.build.zero-productivity");
                }

                if (工资 > 用户资料.生活资料) {
                    return 取文案(session, "textwar.player.bunker.build.supplies-short");
                }

                // 计算还需要多少投入
                const 剩余投入 = 配置.需求生产力 - 已投入;
                const 实际投入 = Math.min(当前生产力, 剩余投入);
                const 新投入 = 已投入 + 实际投入;
                const 进度百分比 = (新投入 / 配置.需求生产力) * 100;

                // 更新对象
                const 更新对象: Partial<Player & PlayerWarData> = {
                    [配置.投入字段]: 新投入,
                    生活资料: 用户资料.生活资料 - 工资,
                    生产次数: 用户资料.生产次数 - 1,
                };

                // 如果完成，设置完成标志
                if (新投入 >= 配置.需求生产力) {
                    Object.assign(更新对象, {
                        [配置.完成字段]: true,
                    });
                }

                await 更新玩家资料(ctx, id, 更新对象);

                const 完成提示 =
                    新投入 >= 配置.需求生产力
                        ? 取文案(session, "textwar.player.bunker.build.status-done")
                        : 取文案(session, "textwar.player.bunker.build.status-progress", {
                              percent: 进度百分比.toFixed(2),
                          });

                return 取文案(session, "textwar.player.bunker.build.reply", {
                    user: username,
                    name: 配置.name,
                    invested: 格式化(实际投入),
                    wage: 格式化(工资),
                    old: 格式化(已投入),
                    new: 格式化(新投入),
                    status: 完成提示,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
