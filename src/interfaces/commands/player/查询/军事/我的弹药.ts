import type { Context } from "koishi";
import type { PlayerWarData } from "#ctx/player";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 我的弹药(ctx: Context) {
    ctx.command("我的弹药").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            const 战争数据 = 用户资料 as unknown as PlayerWarData;

            const 行 = [
                取文案(session, "textwar.player.query.equipment.entry-rocket", {
                    value: 格式化(战争数据.火箭弹),
                }),
                取文案(session, "textwar.player.query.equipment.entry-aa-ammo", {
                    value: 格式化(战争数据.防空弹药),
                }),
                取文案(session, "textwar.player.query.equipment.entry-light-bomb", {
                    value: 格式化(战争数据.轻型航弹),
                }),
                取文案(session, "textwar.player.query.equipment.entry-heavy-bomb", {
                    value: 格式化(战争数据.重型航弹),
                }),
            ].join("\n");

            return 取文案(session, "textwar.player.query.ammo.reply", {
                user: username,
                list: 行,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
