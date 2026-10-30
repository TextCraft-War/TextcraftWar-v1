import type { Context, Session } from "koishi";
import type { Player } from "#ctx/player";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

interface 科技结算结果 {
    新科技等级: number;
    剩余科技池投入: number;
    升级次数: number;
}

function 校验玩家科技状态(session: Session, 用户资料: Player, 投入生活资料: number): string | null {
    // 检查生活资料是否足够
    if (用户资料.生活资料 < 投入生活资料) {
        return 取文案(session, "textwar.player.tech.raise.supplies-short", {
            have: 格式化(用户资料.生活资料),
            need: 格式化(投入生活资料),
        });
    }

    // 检查是否已达到科技上限
    if (用户资料.科技等级 >= 3000) {
        return 取文案(session, "textwar.player.tech.raise.tech-cap");
    }

    return null;
}

function 结算科技升级(用户资料: Player, 投入生活资料: number): 科技结算结果 {
    let 新科技等级 = 用户资料.科技等级;
    let 科技池投入 = 用户资料.科技池投入;

    // 首先同步：检查已有的科技池投入是否足以升级
    while (新科技等级 < 3000) {
        const 升级所需 = 5000 * 新科技等级;
        if (升级所需 <= 0) {
            break;
        }
        if (科技池投入 >= 升级所需) {
            科技池投入 -= 升级所需;
            新科技等级 += 1;
        } else {
            break;
        }
    }

    // 加入新的投入
    let 剩余科技池投入 = 科技池投入 + 投入生活资料;

    // 计算新投入后能升多少级：C(n) = 5000 × n，这是从 n 级升到 n+1 级所需容量
    let 升级次数 = 0;
    while (新科技等级 < 3000) {
        const 所需容量 = 5000 * 新科技等级;

        if (所需容量 <= 0) {
            break;
        }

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
    session: Session;
    username: string;
    用户资料: Player;
    投入生活资料: number;
    减少后的生活资料: number;
    结算: 科技结算结果;
    新的科技池容量: number;
}): string {
    const { session, username, 用户资料, 投入生活资料, 减少后的生活资料, 结算, 新的科技池容量 } =
        参数;
    const { 新科技等级, 剩余科技池投入, 升级次数 } = 结算;

    const 科技池百分比 =
        新的科技池容量 > 0 ? Math.floor((剩余科技池投入 / 新的科技池容量) * 100) : 0;
    const 旧科技池百分比 =
        用户资料.科技池容量 > 0 ? Math.floor((用户资料.科技池投入 / 用户资料.科技池容量) * 100) : 0;
    const 百分比增长 = 科技池百分比 - 旧科技池百分比;

    const 公共参数 = {
        user: username,
        pct: 科技池百分比,
        delta: 百分比增长 > 0 ? `+${百分比增长}` : `${百分比增长}`,
        supplies: 格式化(减少后的生活资料),
        cost: 格式化(投入生活资料),
    };

    if (升级次数 > 0) {
        return 取文案(session, "textwar.player.tech.raise.reply-upgraded", {
            ...公共参数,
            oldLevel: 用户资料.科技等级,
            newLevel: 新科技等级,
            levels: 升级次数,
        });
    }
    return 取文案(session, "textwar.player.tech.raise.reply", 公共参数);
}

export function 提升科技(ctx: Context) {
    ctx.command("提升科技 <生活资料:number>").action(async ({ session }, 投入生活资料) => {
        try {
            会话检查(session);
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            // 验证输入
            if (!投入生活资料 || 投入生活资料 <= 0 || !Number.isInteger(投入生活资料)) {
                return 取文案(session, "textwar.player.tech.raise.invalid-amount");
            }

            const 校验错误 = 校验玩家科技状态(session, 用户资料, 投入生活资料);
            if (校验错误) {
                return 校验错误;
            }

            const 结算 = 结算科技升级(用户资料, 投入生活资料);
            const 减少后的生活资料 = 用户资料.生活资料 - 投入生活资料;

            // 计算新的科技池容量（升到下一级所需容量）
            const 新的科技池容量 = 结算.新科技等级 < 3000 ? 5000 * 结算.新科技等级 : 0;

            // 更新数据库
            await ctx.database.set(
                "征战玩家表",
                {
                    id: id,
                },
                {
                    生活资料: 减少后的生活资料,
                    科技池投入: 结算.剩余科技池投入,
                    科技等级: 结算.新科技等级,
                    科技池容量: 新的科技池容量,
                },
            );

            // 构建返回信息
            return 构建科技投入回报({
                session,
                username,
                用户资料,
                投入生活资料,
                减少后的生活资料,
                结算,
                新的科技池容量,
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
