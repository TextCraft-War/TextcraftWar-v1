import type { Context } from "koishi";
import { 串行执行, 军队键, 玩家键 } from "#/共享";
import { 地区解析 } from "#/地区";
import type { Player, PlayerWarData } from "#/玩家";
import { 更新玩家资料 } from "#/玩家";
import { 校验指挥与命令覆盖, 聚合军队面板, 获取联军军衔记录 } from "../军队与权限.js";
import { type Army, 军衔权益表, 军队命令, 军队状态 } from "../类型.js";
import { 校验进军目标, 计算行军毫秒数 } from "../行军与移动.js";
import { 是否有效装备名, type 装备名 } from "../装备属性表.js";
import type { 军队操作者 } from "./组建与解散.js";

// ==================== 扩军与裁军 ====================

export async function 扩军工作流(
    ctx: Context,
    军队: Army,
    操作者: 军队操作者,
    人力: number,
): Promise<void> {
    if (军队.指挥官UID !== 操作者.uid) {
        throw new Error("只有指挥官本人才能扩军");
    }
    if (!Number.isInteger(人力) || 人力 <= 0) {
        throw new Error("请输入正整数人力");
    }

    await 串行执行(军队键(军队.id), () =>
        串行执行(玩家键(操作者.uid), async () => {
            const [[现军队], [现玩家]] = await Promise.all([
                ctx.database.get("征战军队表", { id: 军队.id }),
                ctx.database.get("征战玩家表", { id: 操作者.id }),
            ]);
            if (!现军队) {
                throw new Error(`未找到军队 #${军队.id}`);
            }
            if (!现玩家) {
                throw new Error("玩家档案不存在");
            }
            if (现军队.状态 !== 军队状态.驻扎) {
                throw new Error("战场上无法补充人力：只有驻扎状态的军队才能扩军");
            }

            const 军衔记录 = await 获取联军军衔记录(ctx, 现军队.所属联军编号, 操作者.uid);
            const 上限 = 军衔记录 ? 军衔权益表[军衔记录.军衔].单军兵力上限 : 0;
            if (现军队.士兵数量 + 人力 > 上限) {
                throw new Error(
                    `超出单军兵力上限（${上限}）：当前 ${现军队.士兵数量}，最多再扩 ${Math.max(0, 上限 - 现军队.士兵数量)}`,
                );
            }

            if (现玩家.工人 < 人力) {
                throw new Error(`工人不足：需要 ${人力}，现有 ${现玩家.工人}`);
            }

            await Promise.all([
                更新玩家资料(ctx, 操作者.id, {
                    工人: 现玩家.工人 - 人力,
                }),
                ctx.database.set(
                    "征战军队表",
                    { id: 现军队.id },
                    {
                        士兵数量: 现军队.士兵数量 + 人力,
                    },
                ),
            ]);
        }),
    );
}

export async function 裁军工作流(
    ctx: Context,
    军队: Army,
    操作者: 军队操作者,
    人力: number,
): Promise<{ 实际裁减: number }> {
    if (军队.指挥官UID !== 操作者.uid) {
        throw new Error("只有指挥官本人才能裁军");
    }
    if (!Number.isInteger(人力) || 人力 <= 0) {
        throw new Error("请输入正整数人力");
    }

    return 串行执行(军队键(军队.id), () =>
        串行执行(玩家键(操作者.uid), async () => {
            const [[现军队], [现玩家]] = await Promise.all([
                ctx.database.get("征战军队表", { id: 军队.id }),
                ctx.database.get("征战玩家表", { id: 操作者.id }),
            ]);
            if (!现军队) {
                throw new Error(`未找到军队 #${军队.id}`);
            }
            if (!现玩家) {
                throw new Error("玩家档案不存在");
            }
            if (现军队.状态 !== 军队状态.驻扎) {
                throw new Error("只有驻扎状态的军队才能裁军");
            }

            const 实际裁减 = Math.min(人力, 现军队.士兵数量);
            if (实际裁减 <= 0) {
                throw new Error("该军队没有士兵可裁减");
            }

            await Promise.all([
                更新玩家资料(ctx, 操作者.id, {
                    工人: 现玩家.工人 + 实际裁减,
                }),
                ctx.database.set(
                    "征战军队表",
                    { id: 现军队.id },
                    {
                        士兵数量: 现军队.士兵数量 - 实际裁减,
                    },
                ),
            ]);
            return { 实际裁减 };
        }),
    );
}

// ==================== 装备分配 ====================

export async function 分配装备工作流(
    ctx: Context,
    军队: Army,
    操作者: 军队操作者,
    装备名: string,
    数量: number,
): Promise<{ 实际数量: number }> {
    if (军队.指挥官UID !== 操作者.uid) {
        throw new Error("只有指挥官本人才能为军队分配装备");
    }
    if (!是否有效装备名(装备名)) {
        throw new Error(`未知装备：${装备名}`);
    }
    if (!Number.isInteger(数量) || 数量 === 0) {
        throw new Error("请输入非零整数数量（正数拨出，负数回收）");
    }

    const 键 = 装备名 as 装备名;

    return 串行执行(军队键(军队.id), () =>
        串行执行(玩家键(操作者.uid), async () => {
            const [[现军队], [现玩家战争]] = await Promise.all([
                ctx.database.get("征战军队表", { id: 军队.id }),
                ctx.database.get("征战玩家战争表", { id: 操作者.id }),
            ]);
            if (!现军队) {
                throw new Error(`未找到军队 #${军队.id}`);
            }
            if (!现玩家战争) {
                throw new Error("玩家战争档案不存在");
            }
            if (现军队.状态 !== 军队状态.驻扎) {
                throw new Error("战场上无法补给：只有驻扎状态的军队才能调整装备");
            }

            const 军队持有 = Number(现军队[键]) || 0;
            const 玩家持有 = Number(现玩家战争[键]) || 0;

            if (数量 > 0) {
                const 实际数量 = Math.min(数量, 玩家持有);
                if (实际数量 <= 0) {
                    throw new Error(`你的库存中没有【${装备名}】可分配`);
                }
                await Promise.all([
                    更新玩家资料(ctx, 操作者.id, {
                        [键]: 玩家持有 - 实际数量,
                    } as Partial<Player & PlayerWarData>),
                    ctx.database.set(
                        "征战军队表",
                        { id: 现军队.id },
                        {
                            [键]: 军队持有 + 实际数量,
                        },
                    ),
                ]);
                return { 实际数量 };
            }

            const 回收数量 = Math.min(-数量, 军队持有);
            if (回收数量 <= 0) {
                throw new Error(`军队中没有【${装备名}】可回收`);
            }
            await Promise.all([
                更新玩家资料(ctx, 操作者.id, {
                    [键]: 玩家持有 + 回收数量,
                } as Partial<Player & PlayerWarData>),
                ctx.database.set(
                    "征战军队表",
                    { id: 现军队.id },
                    {
                        [键]: 军队持有 - 回收数量,
                    },
                ),
            ]);
            return { 实际数量: -回收数量 };
        }),
    );
}

// ==================== 战斗命令与进军 ====================

export async function 下达命令工作流(
    ctx: Context,
    军队: Army,
    命令: 军队命令,
    操作者UID: string,
): Promise<void> {
    if (军队.状态 !== 军队状态.战斗中) {
        throw new Error("只有战斗中的军队才能下达战斗命令");
    }

    const { 操作者军衔 } = await 校验指挥与命令覆盖(ctx, 军队, 操作者UID);

    await ctx.database.set(
        "征战军队表",
        { id: 军队.id },
        {
            当前命令: 命令,
            命令下达者军衔: 操作者军衔,
        },
    );
}

export async function 进军工作流(
    ctx: Context,
    军队: Army,
    目标地区编号: string,
    操作者UID: string,
): Promise<{ 行军分钟数: number; 预计到达时间: string }> {
    if (军队.状态 !== 军队状态.驻扎) {
        throw new Error("只有驻扎状态的军队才能进军");
    }

    await 校验指挥与命令覆盖(ctx, 军队, 操作者UID);

    const 出发解析 = await 地区解析(ctx, 军队.所在地区编号);
    const 目标解析 = await 地区解析(ctx, 目标地区编号);

    const 拒绝原因 = 校验进军目标({
        军队,
        出发地区: 出发解析.地区资料,
        目标地区: 目标解析.地区资料,
        目标地貌: 目标解析.地区地形资料,
    });
    if (拒绝原因) {
        throw new Error(拒绝原因);
    }

    const 面板 = 聚合军队面板(军队);
    if (面板.速度 <= 0) {
        throw new Error("该军队没有任何可行动的单位，无法进军");
    }

    const 行军毫秒 = 计算行军毫秒数({
        基础速度: 面板.速度,
        出发地区编号: 军队.所在地区编号,
        目标地区编号: 目标解析.地区编号,
        出发地形: 出发解析.地区资料.地区地形,
        目标地形: 目标解析.地区资料.地区地形,
        目标地貌: 目标解析.地区地形资料,
    });

    const 预计到达时间 = new Date(Date.now() + 行军毫秒).toISOString();
    await ctx.database.set(
        "征战军队表",
        { id: 军队.id },
        {
            状态: 军队状态.移动中,
            目标地区编号: 目标解析.地区编号,
            预计到达时间,
            当前命令: 军队命令.正常,
            命令下达者军衔: 0,
            驻扎日期: null,
        },
    );

    return { 行军分钟数: 行军毫秒 / 60000, 预计到达时间 };
}
