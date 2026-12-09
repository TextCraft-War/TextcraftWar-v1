import type { Context, Session } from "koishi";
import { 尝试发送地区信号塔通报, 尝试发送联军信号塔通报 } from "#/信号塔";
import { 取文案, 带横幅回复, 抛文案错误, 指令错误转文本 } from "#/共享/i18n";
import {
    地区司令设置检查,
    地区总督设置检查,
    地区机场权限设置检查,
    地区驻扎权限设置检查,
} from "./权限服务.js";
import { 更新地区战略资料, 更新地区资料 } from "./查询与守卫.js";

// ==================== 地区职务任命（司令 / 总督） ====================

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

// ==================== 行为权限管理（驻扎 / 机场 / 战机） ====================

type 驻扎权限模式 = "允许全部" | "仅联军";

function 解析驻扎权限模式(输入值?: string): 驻扎权限模式 | null {
    const 标准输入 = 输入值?.trim();
    if (!标准输入) return null;

    if (["允许", "开放", "允许全部", "全部", "是", "开", "on"].includes(标准输入)) {
        return "允许全部";
    }

    if (["限制", "仅联军", "联军", "否", "关", "off"].includes(标准输入)) {
        return "仅联军";
    }

    return null;
}

async function 执行驻扎权限设置(
    ctx: Context,
    session: Session | undefined,
    地区编号参数: string | undefined,
    权限模式: 驻扎权限模式,
): Promise<string> {
    const { username, 地区编号, 展示地区名称, 地区资料 } = await 地区驻扎权限设置检查(
        ctx,
        session,
        地区编号参数,
    );

    const 允许非联军成员驻扎 = 权限模式 === "允许全部";
    const 原状态 = 地区资料.允许非联军成员驻扎 ?? true;

    if (原状态 === 允许非联军成员驻扎) {
        return 取文案(session, "textwar.region.perms.garrison.same-state", {
            region: 展示地区名称,
            regionId: 地区编号,
        });
    }

    await 更新地区资料(ctx, 地区编号, {
        允许非联军成员驻扎,
    });

    return 带横幅回复(session, "textwar.region.perms.garrison.reply", {
        user: username,
        region: 展示地区名称,
        regionId: 地区编号,
        permission: 取文案(
            session,
            允许非联军成员驻扎
                ? "textwar.region.perms.garrison.allow"
                : "textwar.region.perms.garrison.deny",
        ),
    });
}

export function 设置驻扎权限(ctx: Context) {
    ctx.command("设置驻扎权限 <权限模式:string> [地区编号:string]")
        .alias("地区驻扎权限")
        .alias("设置地区驻扎权限")
        .action(async ({ session }, 权限模式参数, 地区编号参数) => {
            try {
                const 权限模式 = 解析驻扎权限模式(权限模式参数);
                if (!权限模式) {
                    return 取文案(session, "textwar.region.perms.garrison.invalid-args");
                }

                return await 执行驻扎权限设置(ctx, session, 地区编号参数, 权限模式);
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });

    ctx.command("允许驻扎 [地区编号:string]")
        .alias("允许外人驻扎")
        .action(async ({ session }, 地区编号参数) => {
            try {
                return await 执行驻扎权限设置(ctx, session, 地区编号参数, "允许全部");
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });

    ctx.command("禁止驻扎 [地区编号:string]")
        .alias("禁止外人驻扎")
        .action(async ({ session }, 地区编号参数) => {
            try {
                return await 执行驻扎权限设置(ctx, session, 地区编号参数, "仅联军");
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

type 机场权限模式 = "允许全部" | "仅联军";

function 解析机场权限模式(输入值?: string): 机场权限模式 | null {
    const 标准输入 = 输入值?.trim();
    if (!标准输入) return null;

    if (["允许", "开放", "允许全部", "全部", "是", "开", "on"].includes(标准输入)) {
        return "允许全部";
    }

    if (["限制", "仅联军", "联军", "否", "关", "off"].includes(标准输入)) {
        return "仅联军";
    }

    return null;
}

async function 执行机场权限设置(
    ctx: Context,
    session: Session | undefined,
    地区编号参数: string | undefined,
    权限模式: 机场权限模式,
): Promise<string> {
    const { username, 地区编号, 展示地区名称, 地区资料 } = await 地区机场权限设置检查(
        ctx,
        session,
        地区编号参数,
    );

    const 允许非联军成员使用机场 = 权限模式 === "允许全部";
    const 原状态 = 地区资料.允许非联军成员使用机场 ?? true;

    if (原状态 === 允许非联军成员使用机场) {
        return 取文案(session, "textwar.region.perms.airport.same-state", {
            region: 展示地区名称,
            regionId: 地区编号,
        });
    }

    await 更新地区资料(ctx, 地区编号, {
        允许非联军成员使用机场,
    });

    return 带横幅回复(session, "textwar.region.perms.airport.reply", {
        user: username,
        region: 展示地区名称,
        regionId: 地区编号,
        permission: 取文案(
            session,
            允许非联军成员使用机场
                ? "textwar.region.perms.airport.allow"
                : "textwar.region.perms.airport.deny",
        ),
    });
}

export function 设置机场权限(ctx: Context) {
    ctx.command("设置机场权限 <权限模式:string> [地区编号:string]")
        .alias("城市机场权限")
        .alias("地区机场权限")
        .alias("地区机场权限")
        .alias("机场权限")
        .action(async ({ session }, 权限模式参数, 地区编号参数) => {
            try {
                const 权限模式 = 解析机场权限模式(权限模式参数);
                if (!权限模式) {
                    return 取文案(session, "textwar.region.perms.airport.invalid-args");
                }

                return await 执行机场权限设置(ctx, session, 地区编号参数, 权限模式);
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });

    ctx.command("允许机场使用 [地区编号:string]")
        .alias("开启机场公用")
        .alias("机场公用")
        .action(async ({ session }, 地区编号参数) => {
            try {
                return await 执行机场权限设置(ctx, session, 地区编号参数, "允许全部");
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });

    ctx.command("禁止机场使用 [地区编号:string]")
        .alias("开启机场私用")
        .alias("机场私用")
        .action(async ({ session }, 地区编号参数) => {
            try {
                return await 执行机场权限设置(ctx, session, 地区编号参数, "仅联军");
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

type 战机权限模式 = "允许战机" | "禁止战机";

function 解析战机权限模式(输入值?: string): 战机权限模式 | null {
    const 标准输入 = 输入值?.trim();
    if (!标准输入) return null;

    if (["允许", "开放", "允许战机", "是", "开", "on"].includes(标准输入)) {
        return "允许战机";
    }

    if (["禁止", "限制", "禁止战机", "否", "关", "off"].includes(标准输入)) {
        return "禁止战机";
    }

    return null;
}

async function 执行战机权限设置(
    ctx: Context,
    session: Session | undefined,
    地区编号参数: string | undefined,
    权限模式: 战机权限模式,
): Promise<string> {
    const { username, 地区编号, 展示地区名称, 地区资料 } = await 地区机场权限设置检查(
        ctx,
        session,
        地区编号参数,
    );

    const 允许机场使用战斗机 = 权限模式 === "允许战机";
    const 原状态 = 地区资料.允许机场使用战斗机 ?? true;

    if (原状态 === 允许机场使用战斗机) {
        return 取文案(session, "textwar.region.perms.jet.same-state", {
            region: 展示地区名称,
            regionId: 地区编号,
        });
    }

    await 更新地区资料(ctx, 地区编号, {
        允许机场使用战斗机,
    });

    return 带横幅回复(session, "textwar.region.perms.jet.reply", {
        user: username,
        region: 展示地区名称,
        regionId: 地区编号,
        permission: 取文案(
            session,
            允许机场使用战斗机 ? "textwar.region.perms.jet.allow" : "textwar.region.perms.jet.deny",
        ),
    });
}

export function 设置战机权限(ctx: Context) {
    ctx.command("设置战机权限 <权限模式:string> [地区编号:string]")
        .alias("地区战机权限")
        .alias("设置地区战机权限")
        .action(async ({ session }, 权限模式参数, 地区编号参数) => {
            try {
                const 权限模式 = 解析战机权限模式(权限模式参数);
                if (!权限模式) {
                    return 取文案(session, "textwar.region.perms.jet.invalid-args");
                }

                return await 执行战机权限设置(ctx, session, 地区编号参数, 权限模式);
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });

    ctx.command("解禁战机 [地区编号:string]")
        .alias("允许机场使用战机")
        .alias("允许战机起飞")
        .alias("战机解禁")
        .action(async ({ session }, 地区编号参数) => {
            try {
                return await 执行战机权限设置(ctx, session, 地区编号参数, "允许战机");
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });

    ctx.command("禁飞战机 [地区编号:string]")
        .alias("禁止机场使用战机")
        .alias("禁止战机起飞")
        .alias("战机禁飞")
        .action(async ({ session }, 地区编号参数) => {
            try {
                return await 执行战机权限设置(ctx, session, 地区编号参数, "禁止战机");
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export const 地区权限指令 = [设置驻扎权限, 设置机场权限, 设置战机权限, 设置总督, 设置司令];
