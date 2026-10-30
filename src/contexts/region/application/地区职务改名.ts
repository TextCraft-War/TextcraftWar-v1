// 改名联动用例：玩家改名后同步地区职务名册。
// 地区总督/地区司令存的是玩家名字符串，判权按名全等比较；
// 不同步会让释放出的旧名被他人改名占用后命中判权通道（越权）。
import type { Context } from "koishi";

/** 按旧名→新名更新所有职务字段等于旧名的地区记录，返回受影响行数 */
export async function 地区职务改名(ctx: Context, 旧名称: string, 新名称: string): Promise<number> {
    const 旧名 = 旧名称.trim();
    const 新名 = 新名称.trim();
    if (!旧名 || !新名 || 旧名 === 新名) return 0;

    const [总督更新, 司令更新] = await Promise.all([
        ctx.database.set("征战地区表", { 地区总督: 旧名 }, { 地区总督: 新名 }),
        ctx.database.set("征战地区战略表", { 地区司令: 旧名 }, { 地区司令: 新名 }),
    ]);

    return (总督更新.matched ?? 0) + (司令更新.matched ?? 0);
}
