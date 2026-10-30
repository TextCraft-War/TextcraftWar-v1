import type { Context, Session } from "koishi";
import { 目标解析 } from "#/interfaces/commands/common/target/玩家";
import type { CoalitionArmy } from "#ctx/coalition";
import { 获取联军展示名称 } from "#ctx/coalition";
import type { Player } from "#ctx/player";
import { 抛文案错误 } from "#shared/i18n";

export async function 目标联军解析(
    ctx: Context,
    session: Session | undefined,
    目标: string,
): Promise<{
    目标用户ID: number;
    目标用户名: string;
    目标用户资料: Player;
    联军编号: string;
    联军资料: CoalitionArmy;
    展示联军名称: string;
}> {
    const 目标结果 = await 目标解析(ctx, session, 目标);

    const 联军编号 = 目标结果.目标用户资料.所在联军;
    if (!联军编号) {
        throw 抛文案错误("textwar.common.target.coalition.not-in-coalition", {
            user: 目标结果.目标用户名,
        });
    }

    const [联军资料] = await ctx.database.get("征战联军表", { 联军编号 });
    if (!联军资料) {
        throw 抛文案错误("textwar.common.target.coalition.data-missing");
    }

    return {
        ...目标结果,
        联军编号,
        联军资料,
        展示联军名称: 获取联军展示名称(联军资料),
    };
}
