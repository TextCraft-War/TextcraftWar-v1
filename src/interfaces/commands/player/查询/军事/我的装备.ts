import type { Context } from "koishi";
import type { PlayerWarData } from "#ctx/player";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的装备(ctx: Context) {
    ctx.command("我的装备")
        .alias("装备")
        .action(async ({ session }) => {
            try {
                const { username, 用户资料 } = await 玩家检查(ctx, session);

                const d = 用户资料 as unknown as PlayerWarData;

                const 行 = [
                    取文案(session, "textwar.player.query.equipment.group-basic"),
                    取文案(session, "textwar.player.query.equipment.entry-infantry", {
                        value: 格式化(d.步兵装备),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-truck", {
                        value: 格式化(d.卡车),
                    }),
                    取文案(session, "textwar.player.query.equipment.group-artillery"),
                    取文案(session, "textwar.player.query.equipment.entry-field-gun", {
                        value: 格式化(d.野战炮),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-gun", {
                        value: 格式化(d.火炮),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-rocket-artillery", {
                        value: 格式化(d.火箭炮),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-train-gun", {
                        value: 格式化(d.列车炮),
                    }),
                    取文案(session, "textwar.player.query.equipment.group-tank"),
                    取文案(session, "textwar.player.query.equipment.entry-amphibious-tank", {
                        value: 格式化(d.两栖坦克),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-light-tank", {
                        value: 格式化(d.轻型坦克),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-medium-tank", {
                        value: 格式化(d.中型坦克),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-heavy-tank", {
                        value: 格式化(d.重型坦克),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-modern-tank", {
                        value: 格式化(d.现代坦克),
                    }),
                    取文案(session, "textwar.player.query.equipment.group-support"),
                    取文案(session, "textwar.player.query.equipment.entry-apc", {
                        value: 格式化(d.装甲运兵车),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-amphibious-apc", {
                        value: 格式化(d.两栖装甲运兵车),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-tank-destroyer", {
                        value: 格式化(d.坦克歼击车),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-self-propelled-aa", {
                        value: 格式化(d.自行防空车),
                    }),
                    取文案(session, "textwar.player.query.equipment.group-air"),
                    取文案(session, "textwar.player.query.equipment.entry-scout", {
                        value: 格式化(d.侦察机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-fighter", {
                        value: 格式化(d.战斗机),
                        patrol: 格式化(d.巡航中的战斗机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-awacs", {
                        value: 格式化(d.预警机),
                        patrol: 格式化(d.巡航中的预警机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-tactical-bomber", {
                        value: 格式化(d.战术轰炸机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-strategic-bomber", {
                        value: 格式化(d.战略轰炸机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-stealth-bomber", {
                        value: 格式化(d.隐形轰炸机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-heavy-transport", {
                        value: 格式化(d.大型运输机),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-light-transport", {
                        value: 格式化(d.小型运输机),
                    }),
                    取文案(session, "textwar.player.query.equipment.group-ammo"),
                    取文案(session, "textwar.player.query.equipment.entry-rocket", {
                        value: 格式化(d.火箭弹),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-aa-ammo", {
                        value: 格式化(d.防空弹药),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-light-bomb", {
                        value: 格式化(d.轻型航弹),
                    }),
                    取文案(session, "textwar.player.query.equipment.entry-heavy-bomb", {
                        value: 格式化(d.重型航弹),
                    }),
                ].join("\n");

                return 取文案(session, "textwar.player.query.equipment.reply", {
                    user: username,
                    list: 行,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
