import type { Context } from "koishi";

import type { CoalitionArmy } from "#ctx/coalition/domain/types/联军数据类型";

import { 串行执行, 联军键 } from "#shared/串行队列";

export interface 联军贡献条目 {
    成员UID: string;
    联军贡献: number;
}

export function 获取联军贡献排行数据(联军资料: CoalitionArmy): 联军贡献条目[] {
    return Object.entries(联军资料.联军成员列表 ?? {})
        .map(([成员UID, 成员数据]) => ({
            成员UID,
            联军贡献: 成员数据?.联军贡献 ?? 0,
        }))
        .sort((a, b) => b.联军贡献 - a.联军贡献);
}

export function 获取成员联军贡献(联军资料: CoalitionArmy, uid: string): number {
    return 联军资料.联军成员列表?.[uid]?.联军贡献 ?? 0;
}

export function 获取排除成员后前N贡献总和(
    联军资料: CoalitionArmy,
    排除UID: string,
    数量: number,
): number {
    const 排行数据 = 获取联军贡献排行数据(联军资料)
        .filter((成员) => 成员.成员UID !== 排除UID)
        .slice(0, Math.max(0, 数量));

    return 排行数据.reduce((总和, 成员) => 总和 + 成员.联军贡献, 0);
}

export function 获取排除成员后平均贡献(联军资料: CoalitionArmy, 排除UID: string): number {
    const 其他成员 = 获取联军贡献排行数据(联军资料).filter((成员) => 成员.成员UID !== 排除UID);

    if (其他成员.length === 0) {
        return 0;
    }

    const 总贡献 = 其他成员.reduce((总和, 成员) => 总和 + 成员.联军贡献, 0);
    return 总贡献 / 其他成员.length;
}

/** 累计成员联军贡献（政体动态权力分配与政变门槛的数据来源，以生产利润为口径） */
export async function 累计联军成员贡献(
    ctx: Context,
    联军资料: CoalitionArmy,
    uid: string,
    增量: number,
): Promise<void> {
    const 安全增量 = Math.max(0, Math.floor(增量));
    if (安全增量 <= 0) {
        return;
    }

    // 联军成员列表整列 JSON 读改写：须在联军键内用最新档案合并，防止同联军并发生产互相覆盖
    await 串行执行(联军键(联军资料.联军编号), async () => {
        const [现联军] = await ctx.database.get("征战联军表", {
            联军编号: 联军资料.联军编号,
        });
        const 成员记录 = 现联军?.联军成员列表?.[uid];
        if (!现联军 || !成员记录) {
            return;
        }

        await ctx.database.set(
            "征战联军表",
            { 联军编号: 现联军.联军编号 },
            {
                联军成员列表: {
                    ...现联军.联军成员列表,
                    [uid]: {
                        ...成员记录,
                        联军贡献: (成员记录.联军贡献 ?? 0) + 安全增量,
                    },
                },
            },
        );
    });
}
