import type { Context } from "koishi";
import { 初始化服务记录 } from "#/世界";
import { 会话检查 } from "#/共享";
import { 取文案, 指令错误转文本 } from "#/共享/i18n";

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

export function 地区洗牌(ctx: Context) {
    ctx.command("地区洗牌", {
        authority: 4,
    }).action(async ({ session }) => {
        会话检查(session);

        await session.send(取文案(session, "textwar.admin.shuffle-regions.prepare"));

        try {
            const 所有陆地 = await ctx.database.get(
                "征战地区地形表",
                {
                    是否为海洋: false,
                },
                ["地区编号"],
            );

            if (所有陆地.length === 0) {
                return 取文案(session, "textwar.admin.shuffle-regions.no-land");
            }

            const 陆地编号列表 = 所有陆地.map((地形) => 地形.地区编号);
            const 陆地总数 = 陆地编号列表.length;

            await session.send(
                取文案(session, "textwar.admin.shuffle-regions.found", { count: 陆地总数 }),
            );

            for (let 倒序索引 = 陆地编号列表.length - 1; 倒序索引 > 0; 倒序索引--) {
                const 随机索引 = Math.floor(Math.random() * (倒序索引 + 1));
                [陆地编号列表[倒序索引], 陆地编号列表[随机索引]] = [
                    陆地编号列表[随机索引]!,
                    陆地编号列表[倒序索引]!,
                ];
            }

            await ctx.database.remove("征战地区洗牌池", {});
            await ctx.database.upsert("征战服务表", [
                {
                    id: "GLOBAL",
                    当前地区洗牌指针: 0,
                },
            ]);

            const 分块大小 = 1000;
            for (let 当前进度 = 0; 当前进度 < 陆地编号列表.length; 当前进度 += 分块大小) {
                const 当前块编号列表 = 陆地编号列表.slice(当前进度, 当前进度 + 分块大小);

                const 洗牌池数据块 = 当前块编号列表.map((编号, 块内索引) => ({
                    id: 当前进度 + 块内索引,
                    地区编号: 编号,
                }));

                const 状态机数据块 = 当前块编号列表.map((编号) => ({
                    地区编号: 编号,
                    地区归属国: null,
                    是否已分配: false,
                }));

                await Promise.all([
                    ctx.database.upsert("征战地区洗牌池", 洗牌池数据块),
                    ctx.database.upsert("征战地区状态机", 状态机数据块, ["地区编号"]),
                ]);

                const 已处理数量 = Math.min(当前进度 + 分块大小, 陆地总数);
                await session.send(
                    取文案(session, "textwar.admin.shuffle-regions.progress", {
                        done: 已处理数量,
                        total: 陆地总数,
                    }),
                );
            }

            return 取文案(session, "textwar.admin.shuffle-regions.done", { count: 陆地总数 });
        } catch (error) {
            ctx.logger("地区洗牌").error(error);
            return 取文案(session, "textwar.admin.shuffle-regions.failed");
        }
    });
}
