import type { Context } from "koishi";
import { 尝试发送联军信号塔通报 } from "#ctx/beacon";
import { 玩家联军权限设置, 玩家联军检查 } from "#ctx/coalition";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

function 格式化税率显示(税率百分比: number): string {
    const 标准值 = Math.round(税率百分比 * 100) / 100;
    if (Number.isInteger(标准值)) {
        return `${标准值}%`;
    }
    return `${标准值.toFixed(2).replace(/0+$/, "").replace(/\.$/, "")}%`;
}

export function 设置税率(ctx: Context) {
    ctx.command("设置税率 <税率:number>")
        .alias("设置联军税率")
        .action(async ({ session }, 税率) => {
            try {
                会话检查(session);
                if (typeof 税率 !== "number" || !Number.isFinite(税率)) {
                    return 取文案(session, "textwar.coalition.tax.invalid-number");
                }

                if (税率 < 0 || 税率 > 100) {
                    return 取文案(session, "textwar.coalition.tax.out-of-range");
                }

                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "设置税率");
                const { username, 联军编号, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 权限等级需求,
                    是否必须在成员列表: true,
                });

                const 新税率百分比 = Math.round(税率 * 100) / 100;
                const 新税率 = 新税率百分比 / 100;
                const 旧税率百分比 = (联军资料.联军税率 ?? 0) * 100;

                await ctx.database.set(
                    "征战联军表",
                    { 联军编号 },
                    {
                        联军税率: 新税率,
                    },
                );

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.tax.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.tax.beacon-content", {
                        user: username,
                        old: 格式化税率显示(旧税率百分比),
                        new: 格式化税率显示(新税率百分比),
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.tax.reply", {
                    user: username,
                    code: 联军编号,
                    old: 格式化税率显示(旧税率百分比),
                    new: 格式化税率显示(新税率百分比),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
