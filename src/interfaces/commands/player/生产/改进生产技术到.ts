import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

// 定义确认请求的数据结构
interface UpgradeRequest {
    targetLevel: number;
    time: number;
}

// 模块级变量存储确认状态
const UpgradeTimer: Record<string, UpgradeRequest> = {};
const ConfirmTimeout = 30000; // 30秒超时

export function 改进生产技术到(ctx: Context) {
    ctx.command("改进生产技术到 <目标等级:number>").action(async ({ session }, 目标等级) => {
        try {
            会话检查(session);
            const { id, uid, username, 用户资料 } = await 玩家检查(ctx, session);

            // 格式化数字显示

            // 验证输入
            if (!目标等级 || 目标等级 <= 0) {
                return 取文案(session, "textwar.player.produce.upgrade-tech.invalid-level");
            }

            const 当前等级 = 用户资料.生产技术;

            // 检查目标等级是否有效
            if (目标等级 > 150) {
                return 取文案(session, "textwar.player.produce.upgrade-tech.level-cap");
            }

            if (目标等级 <= 当前等级) {
                return 取文案(session, "textwar.player.produce.upgrade-tech.level-too-low", {
                    level: 当前等级,
                });
            }

            // 根据公式 T(P) = floor((19*P + 130)^2 / 22201) 计算所需科技等级
            const 所需科技等级 = ((19 * 目标等级 + 130) ** 2 / 22201) | 0;

            // 检查科技等级是否足够（校验字段与文案统一用 科技等级；原代码误比 生产技术）
            if (用户资料.科技等级 < 所需科技等级) {
                return 带横幅回复(session, "textwar.player.produce.upgrade-tech.tech-short", {
                    user: username,
                    need: 所需科技等级,
                    have: 用户资料.科技等级,
                });
            }

            // 计算所需的总生活资料
            let 所需生活资料 = 0;
            for (let i = 当前等级; i < 目标等级; i++) {
                所需生活资料 += 3500 * i;
            }

            // 检查生活资料是否足够
            if (用户资料.生活资料 < 所需生活资料) {
                const 还差 = 所需生活资料 - 用户资料.生活资料;
                return 取文案(session, "textwar.player.produce.upgrade-tech.supplies-short", {
                    need: 格式化(所需生活资料),
                    missing: 格式化(还差),
                });
            }

            // === 确认逻辑 ===
            const now = Date.now();
            const existingRequest = UpgradeTimer[uid];

            // 检查是否存在未超时的相同请求
            if (
                existingRequest &&
                now - existingRequest.time < ConfirmTimeout &&
                existingRequest.targetLevel === 目标等级
            ) {
                // === 执行升级 ===
                console.log(`用户 ${username} (${uid}) 确认改进生产技术到 ${目标等级}`);

                // 扣除生活资料
                const 减少后的生活资料 = 用户资料.生活资料 - 所需生活资料;

                // 更新数据库
                await ctx.database.set(
                    "征战玩家表",
                    {
                        id: id,
                    },
                    {
                        生活资料: 减少后的生活资料,
                        生产技术: 目标等级,
                    },
                );

                // 清除确认状态
                delete UpgradeTimer[uid];

                // 构建返回信息
                const 升级等级数 = 目标等级 - 当前等级;

                return 取文案(session, "textwar.player.produce.upgrade-tech.done", {
                    user: username,
                    from: 当前等级,
                    to: 目标等级,
                    levels: 升级等级数,
                    supplies: 格式化(减少后的生活资料),
                    cost: 格式化(所需生活资料),
                });
            } else {
                // === 发起确认 ===
                UpgradeTimer[uid] = {
                    targetLevel: 目标等级,
                    time: now,
                };

                // 设置超时清除
                setTimeout(() => {
                    if (UpgradeTimer[uid]?.time === now) {
                        delete UpgradeTimer[uid];
                        session
                            ?.send(
                                session.text("textwar.player.produce.upgrade-tech.timeout", {
                                    user: username,
                                    level: 目标等级,
                                }),
                            )
                            .catch(console.warn);
                    }
                }, ConfirmTimeout);

                return 取文案(session, "textwar.player.produce.upgrade-tech.confirm", {
                    from: 当前等级,
                    to: 目标等级,
                    tech: 所需科技等级,
                    supplies: 所需生活资料,
                });
            }
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
