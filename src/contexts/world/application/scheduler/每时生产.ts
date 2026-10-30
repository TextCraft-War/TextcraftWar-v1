import type { Context } from "koishi";
import type { Player } from "#ctx/player";
import type { 每时生产重置结果 } from "#ctx/world/application/scheduler/types";

import { 服务事件中心 } from "#shared/events";
import { 串行执行, 玩家键 } from "#shared/串行队列";

export async function 执行每时生产重置(ctx: Context): Promise<每时生产重置结果> {
    const logger = ctx.logger("文游服务");
    const 玩家列表 = await ctx.database.get("征战玩家表", {});

    for (const { uid } of 玩家列表) {
        // 逐玩家在玩家键内重读再写：防止「快照+1」覆盖并发生产的扣减让玩家白得次数
        await 串行执行(玩家键(uid), async () => {
            const [玩家] = await ctx.database.get("征战玩家表", { uid });
            if (!玩家) return;

            const 更新: Partial<Player> = { 小时是否生产: false };
            const 旧次数 = 玩家.生产次数 ?? 0;

            if (旧次数 < 8) {
                更新.生产次数 = 旧次数 + 1;
            }

            await ctx.database.set("征战玩家表", { uid }, 更新);
        });
    }

    logger.info("生产次数已重置");

    服务事件中心.emit("重置与调度:每时生产重置完成", {
        重置玩家数量: 玩家列表.length,
    });

    return {
        重置玩家数量: 玩家列表.length,
    };
}
