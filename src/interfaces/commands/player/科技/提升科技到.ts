import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 提升科技到(ctx: Context) {
    ctx.command("提升科技到 <目标等级:number>").action(async ({ session }, 目标等级) => {
        try {
            会话检查(session);
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            // 格式化数字显示

            // 验证输入
            if (!目标等级 || 目标等级 <= 0 || !Number.isInteger(目标等级)) {
                return 取文案(session, "textwar.player.tech.raise-to.invalid-level");
            }

            const 当前等级 = 用户资料.科技等级;

            // 检查目标等级是否有效
            if (目标等级 > 3000) {
                return 取文案(session, "textwar.player.tech.raise-to.level-cap");
            }

            if (目标等级 <= 当前等级) {
                return 取文案(session, "textwar.player.tech.raise-to.level-too-low", {
                    level: 当前等级,
                });
            }

            // 计算所需的总生活资料
            let 所需生活资料 = 0;
            for (let i = 当前等级; i < 目标等级; i++) {
                所需生活资料 += 5000 * i;
            }

            // 加上当前科技池中还未投入的容量
            const 科技池还需投入 = 用户资料.科技池容量 - 用户资料.科技池投入;
            所需生活资料 += 科技池还需投入;

            // 检查生活资料是否足够
            if (用户资料.生活资料 < 所需生活资料) {
                const 还差 = 所需生活资料 - 用户资料.生活资料;
                return 取文案(session, "textwar.player.tech.raise-to.supplies-short", {
                    need: 格式化(所需生活资料),
                    missing: 格式化(还差),
                });
            }

            // 扣除生活资料
            const 减少后的生活资料 = 用户资料.生活资料 - 所需生活资料;
            const 新科技池容量 = 目标等级 < 3000 ? 5000 * 目标等级 : 0;

            // 更新数据库
            await ctx.database.set(
                "征战玩家表",
                {
                    id: id,
                },
                {
                    生活资料: 减少后的生活资料,
                    科技池投入: 0,
                    科技等级: 目标等级,
                    科技池容量: 新科技池容量,
                },
            );

            // 构建返回信息
            const 升级等级数 = 目标等级 - 当前等级;

            return 取文案(session, "textwar.player.tech.raise-to.reply", {
                user: username,
                from: 当前等级,
                to: 目标等级,
                levels: 升级等级数,
                supplies: 格式化(减少后的生活资料),
                cost: 格式化(所需生活资料),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
