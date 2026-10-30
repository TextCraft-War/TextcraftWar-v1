import type { Context } from "koishi";
import { h } from "koishi";
import { 玩家联军检查 } from "#ctx/coalition";
import { 玩家检查 } from "#ctx/player";
import type { Region } from "#ctx/region";
import { GenerateMap } from "#ctx/world";
import { 取文案 } from "#shared/i18n";

export function ViewMap(ctx: Context) {
    ctx.command("查看地图", "查看完整的世界地图")
        .alias("查看世界地图", "世界地图")
        .action(async ({ session }) => {
            await 玩家检查(ctx, session);

            await session?.send(取文案(session, "textwar.common.map.loading-full"));
            try {
                const buffer = await GenerateMap(ctx);
                if (buffer) {
                    return h.image(buffer, "image/png");
                }
                return 取文案(session, "textwar.common.map.unavailable");
            } catch {
                return 取文案(session, "textwar.common.map.unavailable");
            }
        });

    ctx.command(
        "查看局部地图 [regionId:string]",
        "如果没有添加参数则查看以联军首都为中心的10格半径地图",
    )
        .alias("地区地图")
        .action(async ({ session }, regionId) => {
            const { uid } = await 玩家检查(ctx, session);

            let centerName: string;
            let centerGridX: number;
            let centerGridY: number;

            if (regionId) {
                const 目标地区 = (
                    await ctx.database.get("征战地区表", { 地区编号: regionId })
                )[0] as Region | undefined;
                if (!目标地区 || 目标地区.栅格X == null || 目标地区.栅格Y == null) {
                    return 取文案(session, "textwar.common.map.region-data-incomplete", {
                        regionId,
                    });
                }
                centerName = 取文案(session, "textwar.common.map.center-region", { regionId });
                centerGridX = 目标地区.栅格X;
                centerGridY = 目标地区.栅格Y;
            } else {
                const { 联军资料 } = await 玩家联军检查(ctx, session);
                const 首都编号 = 联军资料.联军首都;
                if (!首都编号) {
                    return 取文案(session, "textwar.common.map.no-capital");
                }
                const 首都地区 = (
                    await ctx.database.get("征战地区表", { 地区编号: 首都编号 })
                )[0] as Region | undefined;
                if (!首都地区 || 首都地区.栅格X == null || 首都地区.栅格Y == null) {
                    return 取文案(session, "textwar.common.map.capital-data-incomplete");
                }
                centerName = 取文案(session, "textwar.common.map.center-capital");
                centerGridX = 首都地区.栅格X;
                centerGridY = 首都地区.栅格Y;
            }

            await session?.send(
                取文案(session, "textwar.common.map.loading-partial", { center: centerName }),
            );
            try {
                const buffer = await GenerateMap(ctx, {
                    centerGridX,
                    centerGridY,
                    radius: 10,
                });
                if (buffer) {
                    return h.image(buffer, "image/png");
                }
                return 取文案(session, "textwar.common.map.partial-failed");
            } catch (error) {
                if (error instanceof Error && error.message) {
                    return error.message;
                }
                console.error(`为玩家 ${uid} 生成局部地图时出错:`, error);
                return 取文案(session, "textwar.common.map.partial-error");
            }
        });
}
