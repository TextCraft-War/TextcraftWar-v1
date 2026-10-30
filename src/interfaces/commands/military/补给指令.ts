import type { Context } from "koishi";
import { 玩家联军检查 } from "#ctx/coalition";
import { 军队解析, 分配装备工作流, 扩军工作流, 裁军工作流 } from "#ctx/military";
import { 格式化 } from "#shared/format";
import { 取文案, 抛文案错误, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

/** 解析军队并校验归属：军队必须属于玩家所在联军，否则抛错 */
async function 解析本联军军队(
    ctx: Context,
    session: Parameters<typeof 玩家联军检查>[1],
    编号: number,
): Promise<{
    结果: Awaited<ReturnType<typeof 玩家联军检查>>;
    军队: Awaited<ReturnType<typeof 军队解析>>;
}> {
    const 结果 = await 玩家联军检查(ctx, session);
    const 军队 = await 军队解析(ctx, 编号);
    if (军队.所属联军编号 !== 结果.联军编号) {
        抛文案错误("textwar.military.supply.not-own-army");
    }
    return { 结果, 军队 };
}

export function 分配装备(ctx: Context) {
    ctx.command("分配装备 <编号:number> <装备:string> <数量:number>").action(
        async ({ session }, 编号, 装备, 数量) => {
            try {
                会话检查(session);
                const { 结果, 军队 } = await 解析本联军军队(ctx, session, 编号);

                const { 实际数量 } = await 分配装备工作流(ctx, 军队, 结果, 装备 ?? "", 数量);

                return 实际数量 > 0
                    ? 取文案(session, "textwar.military.supply.equip.issued", {
                          id: 军队.id,
                          equipment: 装备 ?? "",
                          count: 格式化(实际数量),
                      })
                    : 取文案(session, "textwar.military.supply.equip.reclaimed", {
                          id: 军队.id,
                          equipment: 装备 ?? "",
                          count: 格式化(-实际数量),
                      });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        },
    );
}

export function 发枪(ctx: Context) {
    ctx.command("发枪 <编号:number> <数量:number>")
        .alias("发放步枪")
        .action(async ({ session }, 编号, 数量) => {
            try {
                会话检查(session);
                if (!数量 || 数量 <= 0) {
                    return 取文案(session, "textwar.military.supply.rifle.invalid-count");
                }
                const { 结果, 军队 } = await 解析本联军军队(ctx, session, 编号);

                const { 实际数量 } = await 分配装备工作流(ctx, 军队, 结果, "步兵装备", 数量);

                return 取文案(session, "textwar.military.supply.rifle.reply", {
                    id: 军队.id,
                    count: 格式化(实际数量),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 扩军(ctx: Context) {
    ctx.command("扩军 <编号:number> <人力:number>")
        .alias("分配人力")
        .action(async ({ session }, 编号, 人力) => {
            try {
                会话检查(session);
                const { 结果, 军队 } = await 解析本联军军队(ctx, session, 编号);

                await 扩军工作流(ctx, 军队, 结果, 人力);
                return 取文案(session, "textwar.military.supply.expand.reply", {
                    id: 军队.id,
                    name: 军队.名称,
                    count: 格式化(人力),
                    total: 格式化(军队.士兵数量 + 人力),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 裁军(ctx: Context) {
    ctx.command("裁军 <编号:number> <人力:number>").action(async ({ session }, 编号, 人力) => {
        try {
            会话检查(session);
            const { 结果, 军队 } = await 解析本联军军队(ctx, session, 编号);

            const { 实际裁减 } = await 裁军工作流(ctx, 军队, 结果, 人力);
            return 取文案(session, "textwar.military.supply.cut.reply", {
                id: 军队.id,
                name: 军队.名称,
                count: 格式化(实际裁减),
                total: 格式化(军队.士兵数量 - 实际裁减),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
