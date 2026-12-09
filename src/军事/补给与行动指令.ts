import dayjs from "dayjs";
import type { Context } from "koishi";
import { 会话检查, 格式化 } from "#/共享";
import { 地区解析 } from "#/地区";
import { 更新玩家资料, 玩家检查 } from "#/玩家";
import { 玩家联军检查 } from "#/联军";
import { HP分级, 军队解析, 加载联军名称缓存, 组织度分级 } from "./军队与权限.js";
import {
    下达命令工作流,
    分配装备工作流,
    扩军工作流,
    裁军工作流,
    进军工作流,
} from "./工作流/补给与行动.js";
import { 军队命令, 军队状态 } from "./类型.js";

// ==================== 补给与编制调整 ====================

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
        throw new Error("只能操作本联军的军队");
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
                    ? `已向军队 #${军队.id} 拨出【${装备 ?? ""}】×${格式化(实际数量)}`
                    : `已从军队 #${军队.id} 回收【${装备 ?? ""}】×${格式化(-实际数量)}`;
            } catch (error) {
                return (error as Error).message;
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
                    return "发枪数量必须为正整数（回收请用：分配装备 编号 步兵装备 负数）";
                }
                const { 结果, 军队 } = await 解析本联军军队(ctx, session, 编号);

                const { 实际数量 } = await 分配装备工作流(ctx, 军队, 结果, "步兵装备", 数量);

                return `已向军队 #${军队.id} 发放步兵装备 ×${格式化(实际数量)}`;
            } catch (error) {
                return (error as Error).message;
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
                return `====[扩军]====
军队 #${军队.id}（${军队.名称}）扩编 ${格式化(人力)} 人
■ 现有兵力：${格式化(军队.士兵数量 + 人力)}
■ 你的工人已同步扣减`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

export function 裁军(ctx: Context) {
    ctx.command("裁军 <编号:number> <人力:number>").action(async ({ session }, 编号, 人力) => {
        try {
            会话检查(session);
            const { 结果, 军队 } = await 解析本联军军队(ctx, session, 编号);

            const { 实际裁减 } = await 裁军工作流(ctx, 军队, 结果, 人力);
            return `====[裁军]====
军队 #${军队.id}（${军队.名称}）裁减 ${格式化(实际裁减)} 人
■ 现有兵力：${格式化(军队.士兵数量 - 实际裁减)}
■ 士兵已转为你的工人`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

// ==================== 进军与战斗命令 ====================

export function 进军(ctx: Context) {
    ctx.command("进军 <编号:number> <地区编号:string>")
        .alias("军队进军")
        .alias("行军")
        .action(async ({ session }, 编号, 地区编号) => {
            try {
                会话检查(session);
                const 结果 = await 玩家联军检查(ctx, session);
                const 军队 = await 军队解析(ctx, 编号);
                if (军队.所属联军编号 !== 结果.联军编号) {
                    return "只能指挥本联军的军队";
                }

                const { 行军分钟数, 预计到达时间 } = await 进军工作流(
                    ctx,
                    军队,
                    地区编号 ?? "",
                    结果.uid,
                );

                const 时长文本 =
                    行军分钟数 >= 60
                        ? `${Math.floor(行军分钟数 / 60)} 小时 ${Math.round(行军分钟数 % 60)} 分钟`
                        : `${Math.ceil(行军分钟数)} 分钟`;

                return `====[进军]====
军队 #${军队.id}（${军队.名称}）已向 ${地区编号} 开拔
■ 预计行军：${时长文本}
■ 预计到达：${dayjs(预计到达时间).format("MM-DD HH:mm")}
■ 若目标地区有敌军驻扎，抵达后将触发战斗`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

function 注册战斗命令(ctx: Context, 指令名: string, 命令: 军队命令, 提示文本: string) {
    ctx.command(`${指令名} <编号:number>`).action(async ({ session }, 编号) => {
        try {
            会话检查(session);
            const 结果 = await 玩家联军检查(ctx, session);
            const 军队 = await 军队解析(ctx, 编号);
            if (军队.所属联军编号 !== 结果.联军编号) {
                return "只能指挥本联军的军队";
            }

            await 下达命令工作流(ctx, 军队, 命令, 结果.uid);
            return `军队 #${军队.id}（${军队.名称}）${提示文本}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 撤退(ctx: Context) {
    注册战斗命令(ctx, "撤退", 军队命令.撤退, "已接到撤退命令，将在下一轮结算时撤离战斗");
}

export function 死守(ctx: Context) {
    注册战斗命令(
        ctx,
        "死守",
        军队命令.死守,
        "已接到死守命令：组织度归零也不会撤退，战至最后一兵一卒",
    );
}

export function 取消死守(ctx: Context) {
    注册战斗命令(ctx, "取消死守", 军队命令.正常, "死守命令已取消，恢复正常作战");
}

// ==================== 侦察 ====================

export function 侦察(ctx: Context) {
    ctx.command("侦察 <地区编号:string>", "侦察目标地区的驻军与来袭敌情（需拥有1架侦察机）")
        .alias("侦察地区")
        .alias("侦察敌情")
        .action(async ({ session }, 地区编号参数) => {
            try {
                会话检查(session);
                const { id, username, 用户资料 } = await 玩家检查(ctx, session);
                const 地区编号 = 地区编号参数?.trim();
                if (!地区编号) {
                    return "请指定地区编号，例如：侦察 1080";
                }
                if ((用户资料.侦察机 ?? 0) < 1) {
                    return `${username} 同志：你没有侦察机，无法进行空中侦察（可通过军事生产获得）`;
                }

                await 地区解析(ctx, 地区编号);

                const 驻军 = await ctx.database.get("征战军队表", {
                    所在地区编号: 地区编号,
                });
                const 来袭军队 = (
                    await ctx.database.get("征战军队表", {
                        目标地区编号: 地区编号,
                    })
                ).filter(
                    (军队) =>
                        军队.状态 === 军队状态.移动中 && 军队.所属联军编号 !== 用户资料.所在联军,
                );

                const 名称缓存 = await 加载联军名称缓存(
                    ctx,
                    [...驻军, ...来袭军队].map((军队) => 军队.所属联军编号),
                );
                const 驻军行 = 驻军.map(
                    (军队) =>
                        `  ■ #${军队.id} 第${军队.番号}军（${名称缓存.get(军队.所属联军编号)!}）状态 ${军队.状态}｜士兵 ${格式化(军队.士兵数量)}｜${组织度分级(军队.当前组织度比例)} / ${HP分级(军队.当前HP比例)}`,
                );
                const 来袭行 = 来袭军队.map(
                    (军队) =>
                        `  ■ #${军队.id} 第${军队.番号}军（${名称缓存.get(军队.所属联军编号)!}）预计 ${dayjs(军队.预计到达时间).format("MM-DD HH:mm")} 抵达`,
                );

                await 更新玩家资料(ctx, id, { 侦察机: (用户资料.侦察机 ?? 0) - 1 });

                return `====[侦察报告：${地区编号}地区]====
---- 驻军（${驻军.length} 支）----
${驻军行.length > 0 ? 驻军行.join("\n") : "  （无）"}
---- 来袭敌军（${来袭军队.length} 支）----
${来袭行.length > 0 ? 来袭行.join("\n") : "  （无）"}`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

export const 补给与行动指令 = [分配装备, 发枪, 扩军, 裁军, 进军, 撤退, 死守, 取消死守, 侦察];
