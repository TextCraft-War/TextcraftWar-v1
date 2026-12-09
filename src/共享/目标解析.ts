import type { Context, Session } from "koishi";
import type { Player, PlayerWarData } from "#/玩家";
import { 合并玩家资料 } from "#/玩家";
import type { CoalitionArmy } from "#/联军";
import { 获取联军展示名称 } from "#/联军";
import { 抛文案错误 } from "./i18n/index.js";
import { 会话检查 } from "./工具.js";

export async function 目标解析(
    ctx: Context,
    session: Session | undefined,
    目标: string,
): Promise<{
    目标用户ID: number;
    目标用户名: string;
    目标用户资料: Player & PlayerWarData;
}> {
    会话检查(session);

    async function 获取目标配置(config: { id: number; username: string }): Promise<{
        目标用户ID: number;
        目标用户名: string;
        目标用户资料: Player & PlayerWarData;
    }> {
        const [[目标用户资料], [目标用户战争资料]] = await Promise.all([
            ctx.database.get("征战玩家表", { id: config.id }),
            ctx.database.get("征战玩家战争表", { id: config.id }),
        ]);

        if (!目标用户资料) throw 抛文案错误("textwar.common.target.player.data-missing-profile");

        if (!目标用户战争资料) throw 抛文案错误("textwar.common.target.player.data-missing-war");

        return {
            目标用户ID: config.id,
            目标用户名: config.username,
            目标用户资料: 合并玩家资料(目标用户资料, 目标用户战争资料),
        };
    }

    const platform = session.platform;

    const atElement = session.elements?.find((el) => el.type === "at" && el.attrs?.["id"]);
    if (atElement?.attrs?.["id"]) {
        const 目标用户id = atElement.attrs["id"];
        const [config] = await ctx.database.get("征战玩家配置表", {
            [platform]: 目标用户id,
        });
        if (!config)
            throw 抛文案错误("textwar.common.target.player.not-registered-at", {
                platform,
                id: 目标用户id,
            });
        return 获取目标配置(config);
    }

    const 输入 = 目标?.trim();
    if (!输入) {
        throw 抛文案错误("textwar.common.target.player.specify-target");
    }

    let [config] = await ctx.database.get("征战玩家配置表", { uid: 输入 });
    if (config) return 获取目标配置(config);

    [config] = await ctx.database.get("征战玩家配置表", {
        [platform]: 输入,
    });
    if (config) return 获取目标配置(config);

    throw 抛文案错误("textwar.common.target.player.not-registered");
}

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
