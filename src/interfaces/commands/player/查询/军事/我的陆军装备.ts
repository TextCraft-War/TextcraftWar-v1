import type { Context } from "koishi";
import type { PlayerWarData } from "#ctx/player";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的陆军装备(ctx: Context) {
    ctx.command("我的陆军装备")
        .alias("陆军装备")
        .action(async ({ session }) => {
            try {
                const { username, 用户资料 } = await 玩家检查(ctx, session);

                const 战争数据 = 用户资料 as unknown as PlayerWarData;

                const 行 = [
                    取文案(session, "textwar.player.query.equipment.group-basic"),
                    取文案(session, "textwar.player.query.equipment.entry-infantry", {
                        value: 格式化(战争数据.步兵装备),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-truck", {
                        value: 格式化(战争数据.卡车),
                    }),
                    取文案(session, "textwar.player.query.equipment.group-artillery"),
                    取文案(session, "textwar.player.query.equipment.entry-field-gun", {
                        value: 格式化(战争数据.野战炮),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-gun", {
                        value: 格式化(战争数据.火炮),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-rocket-artillery", {
                        value: 格式化(战争数据.火箭炮),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-train-gun", {
                        value: 格式化(战争数据.列车炮),
                    }),
                    取文案(session, "textwar.player.query.equipment.group-tank"),
                    取文案(session, "textwar.player.query.equipment.entry-amphibious-tank", {
                        value: 格式化(战争数据.两栖坦克),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-light-tank", {
                        value: 格式化(战争数据.轻型坦克),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-medium-tank", {
                        value: 格式化(战争数据.中型坦克),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-heavy-tank", {
                        value: 格式化(战争数据.重型坦克),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-modern-tank", {
                        value: 格式化(战争数据.现代坦克),
                    }),
                    取文案(session, "textwar.player.query.equipment.group-support"),
                    取文案(session, "textwar.player.query.equipment.entry-apc", {
                        value: 格式化(战争数据.装甲运兵车),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-amphibious-apc", {
                        value: 格式化(战争数据.两栖装甲运兵车),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-tank-destroyer", {
                        value: 格式化(战争数据.坦克歼击车),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-self-propelled-aa", {
                        value: 格式化(战争数据.自行防空车),
                    }),
                ].join("\n");

                return 取文案(session, "textwar.player.query.army-gear.reply", {
                    user: username,
                    list: 行,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
