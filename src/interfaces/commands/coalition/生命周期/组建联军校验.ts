import type { Context } from "koishi";
import { 检查名称是否重复 } from "#ctx/naming";
import { 抛文案错误 } from "#shared/i18n";
import type { 玩家完整资料 } from "#shared/kernel/跨域类型";
import { 检查违禁词 } from "#shared/profanity/检查违禁词";

/** 校验文案键族：textwar.coalition.lifecycle.found（字典在 src/shared/i18n/字典/zh-CN/ 片段目录） */
export async function 校验小号身份(ctx: Context, session: unknown): Promise<void> {
    const amIAlt服务 = (
        ctx as Context & {
            amIAlt?: {
                isAlt: (session: unknown) => Promise<boolean>;
            };
        }
    ).amIAlt;

    if (amIAlt服务 && (await amIAlt服务.isAlt(session)) === true) {
        抛文案错误("textwar.coalition.lifecycle.found.alt-detected");
    }
}

export function 校验名称非空(
    联军名称: string | undefined,
    username: string,
): { 规范联军名称: string } {
    const 规范联军名称 = 联军名称?.trim();
    if (!规范联军名称) {
        抛文案错误("textwar.coalition.lifecycle.found.missing-name", { user: username });
    }

    return { 规范联军名称 };
}

export async function 校验玩家可组建联军(
    ctx: Context,
    uid: string,
    username: string,
    用户资料: 玩家完整资料,
): Promise<void> {
    if (用户资料.所在联军) {
        抛文案错误("textwar.coalition.lifecycle.found.already-in", {
            user: username,
            coalition: 用户资料.所在联军,
        });
    }

    const [已创建联军] = await ctx.database.get(
        "征战联军表",
        {
            联军元首: uid,
        },
        ["联军编号", "联军名称"],
    );

    if (已创建联军) {
        抛文案错误("textwar.coalition.lifecycle.found.already-created", {
            user: username,
            name: 已创建联军.联军名称,
            code: 已创建联军.联军编号,
        });
    }
}

export async function 校验名称合规(
    ctx: Context,
    规范联军名称: string,
    username: string,
): Promise<void> {
    if (规范联军名称.length < 2 || 规范联军名称.length > 12) {
        抛文案错误("textwar.coalition.lifecycle.found.invalid-length", { user: username });
    }

    const 合法字符 = /^[\u4e00-\u9fa5]+$/;
    if (!合法字符.test(规范联军名称)) {
        抛文案错误("textwar.coalition.lifecycle.found.non-chinese", { user: username });
    }

    const 命中违禁词 = 检查违禁词(规范联军名称);
    if (命中违禁词) {
        抛文案错误("textwar.coalition.lifecycle.found.profane");
    }

    const 重名类型 = await 检查名称是否重复(ctx, 规范联军名称);
    if (重名类型) {
        抛文案错误("textwar.coalition.lifecycle.found.duplicate", {
            user: username,
            type: 重名类型,
        });
    }
}
