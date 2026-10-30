import type { Context, Session } from "koishi";
import { 获取联军权限等级 } from "#ctx/coalition/domain/权限";

import { 玩家检查 } from "#ctx/player";
import { 抛文案错误 } from "#shared/i18n";
import type { 玩家联军检查选项, 玩家联军解析结果 } from "#shared/kernel/跨域类型";
import { 会话检查 } from "#shared/session";

export async function 玩家联军检查(
    ctx: Context,
    session: Session | undefined,
    options?: 玩家联军检查选项,
): Promise<玩家联军解析结果> {
    会话检查(session);

    const 玩家结果 = await 玩家检查(ctx, session);

    const 联军编号 = 玩家结果.用户资料.所在联军;
    if (!联军编号) {
        抛文案错误("textwar.shared.session.not-in-coalition");
    }

    const [联军资料] = await ctx.database.get("征战联军表", { 联军编号 });
    if (!联军资料) {
        抛文案错误("textwar.shared.session.data-missing");
    }

    const 是否必须在成员列表 = options?.是否必须在成员列表 ?? true;
    if (是否必须在成员列表 && !联军资料.联军成员列表?.[玩家结果.uid]) {
        抛文案错误("textwar.shared.session.not-in-member-list");
    }

    const 权限等级 = 获取联军权限等级(联军资料, 玩家结果.uid);
    const 最低权限等级 = options?.最低权限等级;

    if (typeof 最低权限等级 === "number" && 权限等级 < 最低权限等级) {
        抛文案错误("textwar.shared.session.permission-denied", { level: 最低权限等级 });
    }

    return {
        ...玩家结果,
        联军资料,
        联军编号,
        权限等级,
    };
}
