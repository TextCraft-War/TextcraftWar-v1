import type { Context } from "koishi";
import { 玩家联军检查 } from "#ctx/coalition";
import { 地区解析 } from "#ctx/region";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 用户检查 } from "#shared/session";

export function 绑定地区(ctx: Context) {
    ctx.command("绑定地区 <地区编号:string>").action(async ({ session }, 地区编号) => {
        try {
            const { 联军资料, username } = await 玩家联军检查(ctx, session, {
                最低权限等级: 4,
                是否必须在成员列表: true,
            });

            const 规范地区编号 = 地区编号?.trim();
            if (!规范地区编号) {
                return 取文案(session, "textwar.common.cross-platform.bind-region.missing-region");
            }

            用户检查(session);
            const platform = session.platform;
            const 群聊ID = session?.guildId?.trim();
            if (!群聊ID) {
                return 取文案(session, "textwar.common.cross-platform.bind-region.require-group");
            }

            const { 地区编号: 目标地区编号, 地区配置资料 } = await 地区解析(ctx, 规范地区编号);

            if (!联军资料.联军地区列表.includes(目标地区编号)) {
                return 取文案(session, "textwar.common.cross-platform.bind-region.not-owned");
            }

            const 当前群绑定列表 = await ctx.database.get("征战地区配置表", {
                [platform]: 群聊ID,
            });
            const 当前群其他绑定 = 当前群绑定列表.find((记录) => 记录.地区编号 !== 目标地区编号);
            if (当前群其他绑定) {
                return 取文案(
                    session,
                    "textwar.common.cross-platform.bind-region.group-already-bound",
                    {
                        regionId: 当前群其他绑定.地区编号,
                    },
                );
            }

            const 已绑定群聊 = 地区配置资料[platform as "onebot" | "discord" | "telegram"];
            if (已绑定群聊 && 已绑定群聊 !== 群聊ID) {
                return 取文案(
                    session,
                    "textwar.common.cross-platform.bind-region.region-already-bound",
                );
            }

            await ctx.database.set(
                "征战地区配置表",
                {
                    地区编号: 目标地区编号,
                },
                {
                    [platform]: 群聊ID,
                },
            );

            return 带横幅回复(session, "textwar.common.cross-platform.bind-region.reply", {
                user: username,
                regionId: 目标地区编号,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
