// 侦察指令：消耗性情报玩法——需拥有侦察机，可侦察任意地区的驻军与来袭敌情

import dayjs from "dayjs";
import type { Context } from "koishi";
import { HP分级, 军队状态, 加载联军名称缓存, 组织度分级 } from "#ctx/military";
import { 更新玩家资料, 玩家检查 } from "#ctx/player";
import { 地区解析 } from "#ctx/region";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";
import { 格式化 } from "./查询/共用.js";

export function 侦察(ctx: Context) {
    ctx.command("侦察 <地区编号:string>", "侦察目标地区的驻军与来袭敌情（需拥有1架侦察机）")
        .alias("侦察地区")
        .alias("侦察敌情")
        .action(async ({ session }, 地区编号参数) => {
            try {
                会话检查(session);
                const { id, username, 用户资料 } = await 玩家检查(ctx, session);
                const 地区编号 = 地区编号参数?.trim();
                if (!地区编号) {
                    return 取文案(session, "textwar.military.scout.need-region");
                }
                if ((用户资料.侦察机 ?? 0) < 1) {
                    return 取文案(session, "textwar.military.scout.no-scout", {
                        user: username,
                    });
                }

                await 地区解析(ctx, 地区编号);

                const 驻军 = await ctx.database.get("征战军队表", {
                    所在地区编号: 地区编号,
                });
                const 来袭军队 = (
                    await ctx.database.get("征战军队表", {
                        目标地区编号: 地区编号,
                    })
                ).filter(
                    (军队) =>
                        军队.状态 === 军队状态.移动中 && 军队.所属联军编号 !== 用户资料.所在联军,
                );

                const 名称缓存 = await 加载联军名称缓存(
                    ctx,
                    [...驻军, ...来袭军队].map((军队) => 军队.所属联军编号),
                );
                const 驻军行 = 驻军.map((军队) =>
                    取文案(session, "textwar.military.scout.garrison-entry", {
                        id: 军队.id,
                        number: 军队.番号,
                        coalition: 名称缓存.get(军队.所属联军编号)!,
                        status: 军队.状态,
                        soldiers: 格式化(军队.士兵数量),
                        organization: 组织度分级(军队.当前组织度比例),
                        hp: HP分级(军队.当前HP比例),
                    }),
                );
                const 来袭行 = 来袭军队.map((军队) =>
                    取文案(session, "textwar.military.scout.incoming-entry", {
                        id: 军队.id,
                        number: 军队.番号,
                        coalition: 名称缓存.get(军队.所属联军编号)!,
                        eta: dayjs(军队.预计到达时间).format("MM-DD HH:mm"),
                    }),
                );

                // 情报已产出，消耗 1 架侦察机（消耗性玩法）
                await 更新玩家资料(ctx, id, { 侦察机: (用户资料.侦察机 ?? 0) - 1 });

                return 取文案(session, "textwar.military.scout.reply", {
                    region: 地区编号,
                    garrisonCount: 驻军.length,
                    garrison:
                        驻军行.length > 0
                            ? 驻军行.join("\n")
                            : 取文案(session, "textwar.military.view-battle.empty-side"),
                    incomingCount: 来袭军队.length,
                    incoming:
                        来袭行.length > 0
                            ? 来袭行.join("\n")
                            : 取文案(session, "textwar.military.view-battle.empty-side"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
