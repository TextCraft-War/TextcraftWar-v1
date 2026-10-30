import type { Context, Session } from "koishi";
import { 获取玩家展示名称 } from "#ctx/player/domain/名称";

import { 合并玩家资料 } from "#ctx/player/domain/查询";

import { 抛文案错误 } from "#shared/i18n";
import type { 玩家解析结果 } from "#shared/kernel/跨域类型";
import { 会话检查 } from "#shared/session";

export async function 玩家检查(ctx: Context, session: Session | undefined): Promise<玩家解析结果> {
    会话检查(session);

    const platform = session.platform;
    const userId = session.userId;

    const [玩家配置记录] = await ctx.database.get("征战玩家配置表", {
        [platform]: userId,
    });

    if (!玩家配置记录) {
        抛文案错误("textwar.shared.session.not-registered");
    }

    const [[玩家档案记录], [玩家战争记录]] = await Promise.all([
        ctx.database.get("征战玩家表", { id: 玩家配置记录.id }),
        ctx.database.get("征战玩家战争表", { id: 玩家配置记录.id }),
    ]);

    if (!玩家档案记录) {
        抛文案错误("textwar.shared.session.data-missing-profile");
    }

    if (!玩家战争记录) {
        抛文案错误("textwar.shared.session.data-missing-war");
    }

    return {
        id: 玩家配置记录.id,
        uid: 玩家配置记录.uid,
        username: 获取玩家展示名称(玩家配置记录),
        用户资料: 合并玩家资料(玩家档案记录, 玩家战争记录),
        用户配置: 玩家配置记录,
    };
}
