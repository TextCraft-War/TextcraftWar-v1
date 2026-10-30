import type { Context, Session } from "koishi";
import { 尝试发送地区信号塔通报, 尝试发送联军信号塔通报 } from "#ctx/beacon";
import { 地区司令设置检查, 更新地区战略资料 } from "#ctx/region";
import { 取文案, 带横幅回复, 抛文案错误, 指令错误转文本 } from "#shared/i18n";

/** 地区职务（总督/司令）目标校验：必须是已注册玩家，且地区有控制国时须为控制联军成员 */
export async function 校验地区职务目标(
    ctx: Context,
    目标玩家名称: string,
    地区控制国: string | undefined,
): Promise<void> {
    const [目标配置] = await ctx.database.get("征战玩家配置表", { username: 目标玩家名称 });
    if (!目标配置) {
        抛文案错误("textwar.region.perms.appoint.not-found", { user: 目标玩家名称 });
    }
    if (地区控制国) {
        const [目标档案] = await ctx.database.get("征战玩家表", { id: 目标配置.id });
        if (目标档案?.所在联军 !== 地区控制国) {
            抛文案错误("textwar.region.perms.appoint.not-member", { user: 目标玩家名称 });
        }
    }
}

async function 执行设置司令(
    ctx: Context,
    session: Session | undefined,
    目标玩家参数: string | undefined,
    地区编号参数: string | undefined,
): Promise<string> {
    const 目标玩家名称 = 目标玩家参数?.trim();
    if (!目标玩家名称) {
        return 取文案(session, "textwar.region.perms.appoint.missing-target");
    }

    const { username, 地区编号, 展示地区名称, 地区资料, 地区战略资料 } = await 地区司令设置检查(
        ctx,
        session,
        地区编号参数,
    );

    await 校验地区职务目标(ctx, 目标玩家名称, 地区资料.控制国家?.trim());

    const 原司令 = (地区战略资料.地区司令 ?? "").trim();
    if (原司令 === 目标玩家名称) {
        return 取文案(session, "textwar.region.commander.same-state", {
            region: 展示地区名称,
            regionId: 地区编号,
            user: 目标玩家名称,
        });
    }

    await 更新地区战略资料(ctx, 地区编号, {
        地区司令: 目标玩家名称,
    });

    const 地区所属联军 = 地区资料.控制国家?.trim();
    if (地区所属联军) {
        await 尝试发送联军信号塔通报(ctx, {
            联军编号: 地区所属联军,
            通报标题: 取文案(session, "textwar.region.commander.beacon-title"),
            通报内容: 取文案(session, "textwar.region.commander.beacon-content", {
                user: username,
                region: 展示地区名称,
                regionId: 地区编号,
                target: 目标玩家名称,
            }),
        });
    }

    // 发送地区信号塔通报（全局播报）
    await 尝试发送地区信号塔通报(ctx, {
        类型: "permission",
        操作类型: "设置司令",
        玩家名称: 目标玩家名称,
        地区名称: 展示地区名称,
        地区编号,
        操作者: username,
    });

    return 带横幅回复(session, "textwar.region.commander.reply", {
        user: username,
        region: 展示地区名称,
        regionId: 地区编号,
        old: 原司令 || 取文案(session, "textwar.region.station.mine.no-governor"),
        target: 目标玩家名称,
    });
}

export function 设置司令(ctx: Context) {
    ctx.command("设置司令 <目标玩家:string> [地区编号:string]")
        .alias("任命司令")
        .alias("地区司令")
        .action(async ({ session }, 目标玩家参数, 地区编号参数) => {
            try {
                return await 执行设置司令(ctx, session, 目标玩家参数, 地区编号参数);
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
