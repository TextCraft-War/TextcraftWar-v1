/** biome-ignore-all lint/suspicious/noExplicitAny: koishi的权限判断比较难 */

import dayjs from "dayjs";
import type { Context } from "koishi";
import 制取配置 from "#/interfaces/commands/region/战略/特殊/config";
import { 格式化, 解析制取上下文 } from "#/interfaces/commands/region/战略/特殊/共享";
import { 更新玩家资料 } from "#ctx/player";
import { 更新地区战略资料 } from "#ctx/region";
import { 带横幅回复, 抛文案错误, 指令错误转文本 } from "#shared/i18n";

/** 定位提取目标建筑：指定编号时直接采用，否则自动挑选制备中的建筑 */
function 定位提取建筑(映射: Record<number, any>, 建筑编号: number | undefined): number | null {
    if (Number.isFinite(Number(建筑编号))) {
        return Math.max(1, Math.floor(Number(建筑编号) || 1));
    }
    const 找到 = Object.entries(映射).find(([, v]) => v?.是否制备中);
    return 找到 ? Number(找到[0]) : null;
}

export function 提取地区制取产物(ctx: Context) {
    ctx.command("提取 <制取物:string> [建筑编号:number]")
        .alias("提取产物")
        .action(async ({ session }, 制取物, 建筑编号) => {
            try {
                const 上下文 = await 解析制取上下文(
                    ctx,
                    session,
                    制取物 ?? "",
                    "textwar.region.extract.action",
                );
                const { id, username, 地区编号, 展示地区名称, 用户资料, 设施信息, 原始映射 } =
                    上下文;

                const 映射: Record<number, any> = { ...原始映射 };

                const 目标编号 = 定位提取建筑(映射, 建筑编号);
                if (!目标编号) {
                    抛文案错误("textwar.region.extract.no-busy-building");
                }

                const 设施 = 映射[目标编号];
                if (!设施) {
                    抛文案错误("textwar.region.extract.building-not-found", { id: 目标编号 });
                }
                if (!设施.是否制备中) {
                    抛文案错误("textwar.region.extract.building-not-busy", { id: 目标编号 });
                }
                if (!设施.建造时间) {
                    抛文案错误("textwar.region.extract.time-missing-record", { id: 目标编号 });
                }

                const cfg = (制取配置 as any)[制取物];
                if (!cfg) {
                    抛文案错误("textwar.region.refine.unknown-product", { product: 制取物 });
                }

                const 开始时间 = dayjs(设施.建造时间, "YYYY-MM-DD HH:mm");
                const 现在 = dayjs();
                const 已过小时 = 现在.diff(开始时间, "hour");

                if (已过小时 < (cfg.所需小时 ?? 0)) {
                    const 尚需 = (cfg.所需小时 ?? 0) - 已过小时;
                    抛文案错误("textwar.region.extract.not-finished", {
                        remaining: 尚需,
                        elapsed: 已过小时,
                    });
                }

                // 完成：给玩家产物，释放建筑并写日志
                const 产出数量 = cfg.产出数量 ?? 1;
                const 玩家更新: Record<string, number> = {};
                玩家更新[制取物] = ((用户资料 as any)[制取物] ?? 0) + 产出数量;

                映射[目标编号] = {
                    ...设施,
                    是否制备中: false,
                    建造时间: 设施.建造时间 ?? "",
                    日志: [
                        ...(设施?.日志 ?? []),
                        {
                            完成者: username,
                            制备物: 制取物,
                            数量: 产出数量,
                            时间: 现在.format("YYYY-MM-DD HH:mm"),
                        },
                    ],
                };

                await Promise.all([
                    更新玩家资料(ctx, id, 玩家更新 as any),
                    更新地区战略资料(ctx, 地区编号, {
                        [设施信息.设施类型]: 映射,
                    } as any),
                ]);

                return 带横幅回复(session, "textwar.region.extract.reply", {
                    user: username,
                    region: 展示地区名称,
                    regionId: 地区编号,
                    id: 目标编号,
                    product: 制取物,
                    count: 格式化(产出数量),
                    time: 现在.format("YYYY-MM-DD HH:mm"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
