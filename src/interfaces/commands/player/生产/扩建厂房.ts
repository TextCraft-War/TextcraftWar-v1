import type { Context } from "koishi";
import { 玩家检查 } from "#ctx/player";
import { 格式化 } from "#shared/format";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 扩建厂房(ctx: Context) {
    ctx.command("扩建厂房 [数量:number]").action(async ({ session }, 数量) => {
        try {
            会话检查(session);
            const { id, username, 用户资料 } = await 玩家检查(ctx, session);

            // 格式化数字显示

            // 负数/非整数会使成本为负绕过钢铁校验（钢铁+厂房双向套利），必须拦截
            if (数量 !== undefined && (!Number.isInteger(数量) || 数量 <= 0)) {
                return 取文案(session, "textwar.player.produce.expand.invalid", { user: username });
            }

            // 如果使用不带参数的形式，则扩建5000个空间
            const 扩建数量 = 数量 || 5000;
            const 扩建成本 = Math.ceil(扩建数量 / 5); // 每5个空间需要1钢铁

            // 检查钢铁是否足够
            if (用户资料.钢铁 < 扩建成本) {
                return 取文案(session, "textwar.player.produce.expand.steel-short", {
                    user: username,
                    cost: 格式化(扩建成本),
                    have: 格式化(用户资料.钢铁),
                });
            }

            // 更新数据
            const 新厂房 = 用户资料.厂房 + 扩建数量;
            const 新钢铁 = 用户资料.钢铁 - 扩建成本;

            await ctx.database.set(
                "征战玩家表",
                {
                    id: id,
                },
                {
                    厂房: 新厂房,
                    钢铁: 新钢铁,
                },
            );

            return 取文案(session, "textwar.player.produce.expand.done", {
                user: username,
                oldFactory: 格式化(用户资料.厂房),
                newFactory: 格式化(新厂房),
                oldSteel: 格式化(用户资料.钢铁),
                newSteel: 格式化(新钢铁),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
