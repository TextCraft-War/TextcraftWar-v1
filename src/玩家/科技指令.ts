import type { Context, Session } from "koishi";
import { 会话检查, 格式化 } from "#/共享";
import { 玩家检查 } from "./查询与守卫.js";
import type { Player } from "./类型.js";

interface 科技结算结果 {
    新科技等级: number;
    剩余科技池投入: number;
    升级次数: number;
}

function 校验玩家科技状态(
    _session: Session,
    用户资料: Player,
    投入生活资料: number,
): string | null {
    if (用户资料.生活资料 < 投入生活资料) {
        return `生活资料不足！当前拥有：${格式化(用户资料.生活资料)}，需要：${格式化(投入生活资料)}`;
    }

    if (用户资料.科技等级 >= 3000) {
        return "科技已达到上限（3000级），无法继续提升！";
    }

    return null;
}

function 结算科技升级(用户资料: Player, 投入生活资料: number): 科技结算结果 {
    let 新科技等级 = 用户资料.科技等级;
    let 科技池投入 = 用户资料.科技池投入;

    while (新科技等级 < 3000) {
        const 升级所需 = 5000 * 新科技等级;
        if (升级所需 <= 0) break;
        if (科技池投入 >= 升级所需) {
            科技池投入 -= 升级所需;
            新科技等级 += 1;
        } else {
            break;
        }
    }

    let 剩余科技池投入 = 科技池投入 + 投入生活资料;
    let 升级次数 = 0;

    while (新科技等级 < 3000) {
        const 所需容量 = 5000 * 新科技等级;
        if (所需容量 <= 0) break;
        if (剩余科技池投入 >= 所需容量) {
            剩余科技池投入 -= 所需容量;
            新科技等级 += 1;
            升级次数 += 1;
        } else {
            break;
        }
    }

    return { 新科技等级, 剩余科技池投入, 升级次数 };
}

function 构建科技投入回报(参数: {
    username: string;
    用户资料: Player;
    投入生活资料: number;
    减少后的生活资料: number;
    结算: 科技结算结果;
    新的科技池容量: number;
}): string {
    const { username, 用户资料, 投入生活资料, 减少后的生活资料, 结算, 新的科技池容量 } = 参数;
    const { 新科技等级, 剩余科技池投入, 升级次数 } = 结算;

    const 科技池百分比 =
        新的科技池容量 > 0 ? Math.floor((剩余科技池投入 / 新的科技池容量) * 100) : 0;
    const 旧科技池百分比 =
        用户资料.科技池容量 > 0 ? Math.floor((用户资料.科技池投入 / 用户资料.科技池容量) * 100) : 0;
    const 百分比增长 = 科技池百分比 - 旧科技池百分比;

    const delta文本 = 百分比增长 > 0 ? `+${百分比增长}` : `${百分比增长}`;
    const 剩余生活资料文本 = 格式化(减少后的生活资料);
    const 消耗生活资料文本 = 格式化(投入生活资料);

    if (升级次数 > 0) {
        return `===[征战文游]===
${username} 同志：
成功投入科技生产
■ 科技级别：${用户资料.科技等级}→${新科技等级} (+${升级次数}级)
■ 科技池：${科技池百分比}% (${delta文本}%)
■ 生活资料：${剩余生活资料文本} (-${消耗生活资料文本})`;
    }
    return `===[征战文游]===
${username} 同志：
成功投入科技生产
■ 科技池：${科技池百分比}% (${delta文本}%)
■ 生活资料：${剩余生活资料文本} (-${消耗生活资料文本})`;
}

export function 提升科技(ctx: Context) {
    ctx.command("提升科技 <生活资料:number>").action(async ({ session }, 投入生活资料) => {
        try {
            会话检查(session);
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            if (!投入生活资料 || 投入生活资料 <= 0 || !Number.isInteger(投入生活资料)) {
                return `请输入有效的生活资料数量！
例如：提升科技 10000`;
            }

            const 校验错误 = 校验玩家科技状态(session, 用户资料, 投入生活资料);
            if (校验错误) {
                return 校验错误;
            }

            const 结算 = 结算科技升级(用户资料, 投入生活资料);
            const 减少后的生活资料 = 用户资料.生活资料 - 投入生活资料;
            const 新的科技池容量 = 结算.新科技等级 < 3000 ? 5000 * 结算.新科技等级 : 0;

            await ctx.database.set(
                "征战玩家表",
                { id },
                {
                    生活资料: 减少后的生活资料,
                    科技池投入: 结算.剩余科技池投入,
                    科技等级: 结算.新科技等级,
                    科技池容量: 新的科技池容量,
                },
            );

            return 构建科技投入回报({
                username,
                用户资料,
                投入生活资料,
                减少后的生活资料,
                结算,
                新的科技池容量,
            });
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 提升科技到(ctx: Context) {
    ctx.command("提升科技到 <目标等级:number>").action(async ({ session }, 目标等级) => {
        try {
            会话检查(session);
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            if (!目标等级 || 目标等级 <= 0 || !Number.isInteger(目标等级)) {
                return `请输入有效的目标等级！
例如：提升科技到 100`;
            }

            const 当前等级 = 用户资料.科技等级;

            if (目标等级 > 3000) {
                return "目标等级不能超过3000！当前上限：3000级";
            }

            if (目标等级 <= 当前等级) {
                return `目标等级必须高于当前等级！当前：${当前等级}级`;
            }

            let 所需生活资料 = 0;
            for (let i = 当前等级; i < 目标等级; i++) {
                所需生活资料 += 5000 * i;
            }

            const 科技池还需投入 = 用户资料.科技池容量 - 用户资料.科技池投入;
            所需生活资料 += 科技池还需投入;

            if (用户资料.生活资料 < 所需生活资料) {
                const 还差 = 所需生活资料 - 用户资料.生活资料;
                return `生活资料不足！需要：${格式化(所需生活资料)}，还差：${格式化(还差)}`;
            }

            const 减少后的生活资料 = 用户资料.生活资料 - 所需生活资料;
            const 新科技池容量 = 目标等级 < 3000 ? 5000 * 目标等级 : 0;

            await ctx.database.set(
                "征战玩家表",
                { id },
                {
                    生活资料: 减少后的生活资料,
                    科技池投入: 0,
                    科技等级: 目标等级,
                    科技池容量: 新科技池容量,
                },
            );

            const 升级等级数 = 目标等级 - 当前等级;

            return `===[征战文游]===
${username} 同志：
成功投入科技生产
■科技级别：${当前等级}→${目标等级} (+${升级等级数}级)
■生活资料：${格式化(减少后的生活资料)} (-${格式化(所需生活资料)})`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 使用科技蓝图(ctx: Context) {
    ctx.command("使用科技蓝图 <数量:number>").action(async ({ session }, 数量) => {
        try {
            会话检查(session);
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            if (!数量 || 数量 <= 0 || !Number.isInteger(数量)) {
                return "请输入要使用的科技蓝图数量";
            }

            if (数量 > 用户资料.科技蓝图) {
                return `你的科技蓝图不足，当前数量：${用户资料.科技蓝图}`;
            }

            const 新科技蓝图 = 用户资料.科技蓝图 - 数量;
            const 新科技等级 = 用户资料.科技等级 + 数量;

            if (新科技等级 > 3000) {
                return `你最多可以使用${3000 - 用户资料.科技等级}张科技蓝图（达到等级上限）`;
            }

            await ctx.database.set(
                "征战玩家表",
                { id },
                {
                    科技蓝图: 新科技蓝图,
                    科技等级: 新科技等级,
                },
            );

            return `===[征战文游]===
${username} 同志：
成功投入科技生产
■科技级别：${用户资料.科技等级} → ${新科技等级}
■科技蓝图：${格式化(用户资料.科技蓝图)} → ${格式化(新科技蓝图)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export const 科技指令 = [提升科技, 提升科技到, 使用科技蓝图];
