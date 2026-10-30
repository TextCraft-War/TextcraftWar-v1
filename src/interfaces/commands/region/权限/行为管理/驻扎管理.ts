import type { Context, Session } from "koishi";
import { 地区驻扎权限设置检查, 更新地区资料 } from "#ctx/region";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";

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
