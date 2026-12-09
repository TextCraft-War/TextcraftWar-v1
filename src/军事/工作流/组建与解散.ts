import type { Context } from "koishi";
import { 创建改名审核工单, 校验名称文本 } from "#/改名";
import type { Player, PlayerWarData } from "#/玩家";
import { 更新玩家资料 } from "#/玩家";
import type { CoalitionArmy } from "#/联军";
import { 获取玩家军队列表, 获取联军军衔记录 } from "../军队与权限.js";
import { type Army, 军衔, 军衔权益表, 军队命令, 军队状态 } from "../类型.js";
import { 军队装备数量列名单 } from "../装备属性表.js";

type 玩家完整资料 = Player & PlayerWarData;

export interface 军队操作者 {
    id: number;
    uid: string;
    username: string;
    用户资料: 玩家完整资料;
    权限等级: number;
}

/** 组建军队工作流 */
export async function 组建军队工作流(
    ctx: Context,
    联军资料: CoalitionArmy,
    操作者: 军队操作者,
    自定义名称?: string,
): Promise<{
    军队编号: number;
    番号: number;
    名称: string;
    审核工单编号: number | undefined;
}> {
    const 联军编号 = 联军资料.联军编号;

    const 军衔记录 = await 获取联军军衔记录(ctx, 联军编号, 操作者.uid);
    if (!军衔记录 || 军衔记录.军衔 < 军衔.少尉) {
        throw new Error("你没有军衔，无法组建军队（请等待联军授衔，最低少尉）");
    }

    const 权益 = 军衔权益表[军衔记录.军衔];
    const 已有军队 = await 获取玩家军队列表(ctx, 联军编号, 操作者.uid);
    if (已有军队.length >= 权益.可建军数量) {
        throw new Error(
            `你的军衔（${军衔记录.军衔}级）最多可指挥 ${权益.可建军数量} 支军队，当前已有 ${已有军队.length} 支`,
        );
    }

    const 所在地区编号 = 操作者.用户资料.驻扎地区 || 联军资料.联军首都;
    if (!所在地区编号) {
        throw new Error("无法确定军队驻地：你尚未驻扎任何地区，且联军未设置首都");
    }
    const [驻地] = await ctx.database.get("征战地区表", {
        地区编号: 所在地区编号,
    });
    if (!驻地) {
        throw new Error(`驻地地区 ${所在地区编号} 不存在，请联系管理员`);
    }

    const 联军军队 = await ctx.database.get("征战军队表", {
        所属联军编号: 联军编号,
    });
    const 番号 = 联军军队.reduce((最大, 军队) => Math.max(最大, 军队.番号), 0) + 1;

    const 联军名 = 联军资料.联军名称 || 联军编号;
    const 默认名称 = `${联军名}第${番号}军`;

    const 建立时刻 = new Date().toISOString();
    const 新军队 = await ctx.database.create("征战军队表", {
        番号,
        名称: 默认名称,
        名称是否审核: 联军资料.名称是否审核,
        所属联军编号: 联军编号,
        指挥官UID: 操作者.uid,
        士兵数量: 0,
        经验值: 0,
        状态: 军队状态.驻扎,
        所在地区编号,
        目标地区编号: null,
        预计到达时间: null,
        当前组织度比例: 1,
        当前HP比例: 1,
        当前命令: 军队命令.正常,
        命令下达者军衔: 0,
        当前战斗编号: null,
        战斗阵营: null,
        建立日期: 建立时刻,
        驻扎日期: 建立时刻,
    });

    let 审核工单编号: number | undefined;
    const 名称部分 = 自定义名称?.trim();
    if (名称部分) {
        const 校验错误 = 校验名称文本(名称部分, "军队");
        if (校验错误) {
            throw new Error(`军队已按默认名称组建，但自定义名称无效：${校验错误}`);
        }
        const 工单 = await 创建改名审核工单(ctx, {
            类型: "军队",
            新名称: `${联军名}${名称部分}`,
            申请人ID: 操作者.id,
            申请人UID: 操作者.uid,
            申请人名称: 操作者.username,
            军队编号: 新军队.id,
        });
        审核工单编号 = 工单.工单编号;
    }

    return { 军队编号: 新军队.id, 番号, 名称: 默认名称, 审核工单编号 };
}

/** 解散军队工作流（装备与士兵回收） */
export async function 解散军队工作流(ctx: Context, 军队: Army, 操作者: 军队操作者): Promise<void> {
    if (军队.状态 !== 军队状态.驻扎) {
        throw new Error("只有驻扎状态的军队才能解散");
    }

    const 回收者UID = 军队.指挥官UID ?? 操作者.uid;
    const [回收者配置] = await ctx.database.get("征战玩家配置表", {
        uid: 回收者UID,
    });
    if (!回收者配置) {
        throw new Error("回收者账号数据异常，无法解散");
    }

    const [[战争档案], [玩家档案]] = await Promise.all([
        ctx.database.get("征战玩家战争表", { id: 回收者配置.id }),
        ctx.database.get("征战玩家表", { id: 回收者配置.id }),
    ]);

    const 回收更新: Record<string, number> = {};
    for (const 键 of 军队装备数量列名单) {
        const 数量 = 军队[键] as number;
        if (数量 > 0) {
            回收更新[键] = (Number(战争档案?.[键 as keyof PlayerWarData]) || 0) + 数量;
        }
    }
    if (军队.士兵数量 > 0) {
        回收更新["工人"] = (玩家档案?.工人 ?? 0) + 军队.士兵数量;
    }

    // 先删军再退款：反向顺序在中途失败时会复制装备
    await ctx.database.remove("征战军队表", { id: 军队.id });
    await 更新玩家资料(ctx, 回收者配置.id, 回收更新 as Partial<Player & PlayerWarData>);
}

/** 军队命名工作流 */
export async function 军队命名工作流(
    ctx: Context,
    联军资料: CoalitionArmy,
    军队: Army,
    操作者: 军队操作者,
    名称部分: string,
): Promise<{ 工单编号: number; 完整名称: string }> {
    if (军队.指挥官UID !== 操作者.uid) {
        throw new Error("只有指挥官本人才能为军队命名");
    }

    const 部分 = 名称部分?.trim();
    const 校验错误 = 校验名称文本(部分, "军队");
    if (校验错误) {
        throw new Error(校验错误);
    }

    const 联军名 = 联军资料.联军名称 || 联军资料.联军编号;
    const 完整名称 = `${联军名}${部分}`;

    const 工单 = await 创建改名审核工单(ctx, {
        类型: "军队",
        新名称: 完整名称,
        申请人ID: 操作者.id,
        申请人UID: 操作者.uid,
        申请人名称: 操作者.username,
        军队编号: 军队.id,
    });

    return { 工单编号: 工单.工单编号, 完整名称 };
}

/** 任命指挥官工作流 */
export async function 任命指挥官工作流(
    ctx: Context,
    军队: Army,
    目标UID: string,
    目标名称: string,
): Promise<void> {
    if (军队.指挥官UID) {
        throw new Error("该军队已有指挥官，无需任命（如需更换请先褫夺其军衔）");
    }

    const 军衔记录 = await 获取联军军衔记录(ctx, 军队.所属联军编号, 目标UID);
    if (!军衔记录) {
        throw new Error(`${目标名称} 没有军衔，无法担任指挥官`);
    }

    const 权益 = 军衔权益表[军衔记录.军衔];
    const 已有军队 = await 获取玩家军队列表(ctx, 军队.所属联军编号, 目标UID);
    if (已有军队.length >= 权益.可建军数量) {
        throw new Error(`${目标名称} 的军队数量已达其军衔上限（${权益.可建军数量} 支）`);
    }

    await ctx.database.set(
        "征战军队表",
        { id: 军队.id },
        {
            指挥官UID: 目标UID,
        },
    );
}
