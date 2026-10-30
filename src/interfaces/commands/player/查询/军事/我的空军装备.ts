import type { Context } from "koishi";
import type { PlayerWarData } from "#ctx/player";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的空军装备(ctx: Context) {
    ctx.command("我的空军装备")
        .alias("空军装备")
        .action(async ({ session }) => {
            try {
                const { username, 用户资料 } = await 玩家检查(ctx, session);

                const 战争数据 = 用户资料 as unknown as PlayerWarData;

                const 行 = [
                    取文案(session, "textwar.player.query.equipment.entry-scout", {
                        value: 格式化(战争数据.侦察机),
                    }),
                    取文案(session, "textwar.player.query.air-gear.entry-fighter", {
                        value: 格式化(战争数据.战斗机),
                        patrol: 格式化(战争数据.巡航中的战斗机),
                    }),
                    取文案(session, "textwar.player.query.air-gear.entry-awacs", {
                        value: 格式化(战争数据.预警机),
                        patrol: 格式化(战争数据.巡航中的预警机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-tactical-bomber", {
                        value: 格式化(战争数据.战术轰炸机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-strategic-bomber", {
                        value: 格式化(战争数据.战略轰炸机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-stealth-bomber", {
                        value: 格式化(战争数据.隐形轰炸机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-heavy-transport", {
                        value: 格式化(战争数据.大型运输机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-light-transport", {
                        value: 格式化(战争数据.小型运输机),
                    }),
                ].join("\n");

                return 取文案(session, "textwar.player.query.air-gear.reply", {
                    user: username,
                    list: 行,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
