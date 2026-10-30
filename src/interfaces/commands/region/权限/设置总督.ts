import type { Context, Session } from "koishi";
import { 尝试发送地区信号塔通报, 尝试发送联军信号塔通报 } from "#ctx/beacon";
import { 地区总督设置检查, 更新地区资料 } from "#ctx/region";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";

import { 校验地区职务目标 } from "./设置司令.js";

async function 执行设置总督(
    ctx: Context,
    session: Session | undefined,
    目标玩家参数: string | undefined,
    地区编号参数: string | undefined,
): Promise<string> {
    const 目标玩家名称 = 目标玩家参数?.trim();
    if (!目标玩家名称) {
        return 取文案(session, "textwar.region.perms.appoint.missing-target");
    }

    const { username, 地区编号, 展示地区名称, 地区资料 } = await 地区总督设置检查(
        ctx,
        session,
        地区编号参数,
    );

    await 校验地区职务目标(ctx, 目标玩家名称, 地区资料.控制国家?.trim());

    const 原总督 = (地区资料.地区总督 ?? "").trim();
    if (原总督 === 目标玩家名称) {
        return 取文案(session, "textwar.region.governor.same-state", {
            region: 展示地区名称,
            regionId: 地区编号,
            user: 目标玩家名称,
        });
    }

    await 更新地区资料(ctx, 地区编号, {
        地区总督: 目标玩家名称,
    });

    const 地区所属联军 = 地区资料.控制国家?.trim();
    if (地区所属联军) {
        await 尝试发送联军信号塔通报(ctx, {
            联军编号: 地区所属联军,
            通报标题: 取文案(session, "textwar.region.governor.beacon-title"),
            通报内容: 取文案(session, "textwar.region.governor.beacon-content", {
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
        操作类型: "设置总督",
        玩家名称: 目标玩家名称,
        地区名称: 展示地区名称,
        地区编号,
        操作者: username,
    });

    return 带横幅回复(session, "textwar.region.governor.reply", {
        user: username,
        region: 展示地区名称,
        regionId: 地区编号,
        old: 原总督 || 取文案(session, "textwar.region.station.mine.no-governor"),
        target: 目标玩家名称,
    });
}

export function 设置总督(ctx: Context) {
    ctx.command("设置总督 <目标玩家:string> [地区编号:string]")
        .alias("任命总督")
        .alias("地区总督")
        .action(async ({ session }, 目标玩家参数, 地区编号参数) => {
            try {
                return await 执行设置总督(ctx, session, 目标玩家参数, 地区编号参数);
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
