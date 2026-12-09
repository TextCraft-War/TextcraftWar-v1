import type { Context } from "koishi";
import { 初始化服务记录 } from "#/世界";
import { 会话检查 } from "#/共享";

export function 初始化服务表(ctx: Context) {
    ctx.command("初始化服务表", {
        authority: 3,
    }).action(async () => {
        try {
            const { created, 今天 } = await 初始化服务记录(ctx);

            if (created) {
                return `服务表初始化成功：已创建 service 记录，日期 ${今天}`;
            }

            const 全局状态机 = await ctx.database.get("征战服务表", {
                id: "service",
            });
            const 服务记录 = 全局状态机[0];

            if (!服务记录) {
                return "服务表初始化失败：未找到 service 记录";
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
                return `服务表已修复：${Object.keys(修复字段).join("、")}`;
            }

            return "服务表已是正常状态，无需初始化";
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 地区洗牌(ctx: Context) {
    ctx.command("地区洗牌", {
        authority: 4,
    }).action(async ({ session }) => {
        会话检查(session);

        await session.send("准备为地区洗牌，请稍候...");

        try {
            const 所有陆地 = await ctx.database.get(
                "征战地区地形表",
                {
                    是否为海洋: false,
                },
                ["地区编号"],
            );

            if (所有陆地.length === 0) {
                return "错误：地形表中没有找到陆地数据，请先生成地形！";
            }

            const 陆地编号列表 = 所有陆地.map((地形) => 地形.地区编号);
            const 陆地总数 = 陆地编号列表.length;

            await session.send(`已找到 ${陆地总数} 处陆地，开始进行洗牌...`);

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
                await session.send(`进度：${已处理数量} / ${陆地总数}`);
            }

            return `洗牌完成。已准备好 ${陆地总数} 个随机地区供玩家领取。`;
        } catch (error) {
            ctx.logger("地区洗牌").error(error);
            return "洗牌过程中发生内部错误，请检查后台日志。";
        }
    });
}
