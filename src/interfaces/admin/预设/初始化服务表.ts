import type { Context } from "koishi";
import { 初始化服务记录 } from "#ctx/world";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 初始化服务表(ctx: Context) {
    ctx.command("初始化服务表", {
        authority: 3,
    }).action(async ({ session }) => {
        try {
            const { created, 今天 } = await 初始化服务记录(ctx);

            if (created) {
                return 取文案(session, "textwar.admin.preset.services.created", {
                    date: 今天,
                });
            }

            const 全局状态机 = await ctx.database.get("征战服务表", {
                id: "service",
            });
            const 服务记录 = 全局状态机[0];

            if (!服务记录) {
                return 取文案(session, "textwar.admin.preset.services.missing-record");
            }

            const 修复字段: {
                上次重置签到日期?: string;
                上次全服统计日期?: string;
            } = {};

            if (!服务记录.上次重置签到日期) {
                修复字段.上次重置签到日期 = 今天;
            }

            if (!服务记录.上次全服统计日期) {
                修复字段.上次全服统计日期 = 今天;
            }

            if (Object.keys(修复字段).length > 0) {
                await ctx.database.set(
                    "征战服务表",
                    {
                        id: "service",
                    },
                    修复字段,
                );
                return 取文案(session, "textwar.admin.preset.services.repaired", {
                    fields: Object.keys(修复字段).join("、"),
                });
            }

            return 取文案(session, "textwar.admin.preset.services.already-ok");
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
