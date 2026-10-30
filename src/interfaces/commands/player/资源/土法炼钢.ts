import type { Context } from "koishi";
import { TRandom } from "#/infrastructure";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";

export function 土法炼钢(ctx: Context) {
    ctx.command("土法炼钢 <数量:number>").action(async ({ session }, 数量) => {
        try {
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            // 格式化数字显示

            if (!数量) {
                return 取文案(session, "textwar.player.resource.crude-steel.usage");
            }

            if (数量 <= 0 || !Number.isInteger(数量)) {
                return 取文案(session, "textwar.player.resource.crude-steel.invalid-count");
            }

            if (100 < 数量) {
                return 取文案(session, "textwar.player.resource.crude-steel.max-limit");
            }

            if (用户资料.铁矿石 < 数量) {
                return 取文案(session, "textwar.player.resource.crude-steel.ore-short", {
                    have: 格式化(用户资料.铁矿石),
                });
            }

            if (用户资料.生产次数 <= 0) {
                return 取文案(session, "textwar.player.resource.shared.no-attempts");
            }

            if (用户资料.工人 < 400) {
                return 取文案(session, "textwar.player.resource.shared.workers-short", {
                    action: 取文案(session, "textwar.player.resource.shared.label-crude-steel"),
                });
            }

            if (用户资料.生活资料 < 2000) {
                return 取文案(session, "textwar.player.resource.shared.supplies-short", {
                    action: 取文案(session, "textwar.player.resource.shared.label-crude-steel"),
                });
            }

            const 原本的钢铁 = 用户资料.钢铁;
            const 原本的铁矿石 = 用户资料.铁矿石;

            const 增加的钢铁 = Math.floor(数量 * TRandom(0.5, 0.6, 0.8, false));
            const 增加后的的钢铁 = 用户资料.钢铁 + 增加的钢铁;
            const 减少后的铁矿石 = 用户资料.铁矿石 - 数量;

            await ctx.database.set(
                "征战玩家表",
                {
                    id: id,
                },
                {
                    钢铁: 增加后的的钢铁,
                    铁矿石: 减少后的铁矿石,
                    生活资料: 用户资料.生活资料 - 2000,
                    生产次数: 用户资料.生产次数 - 1,
                },
            );
            return 带横幅回复(session, "textwar.player.resource.crude-steel.reply", {
                user: username,
                steelFrom: 格式化(原本的钢铁),
                steelTo: 格式化(增加后的的钢铁),
                oreFrom: 格式化(原本的铁矿石),
                oreTo: 格式化(减少后的铁矿石),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
