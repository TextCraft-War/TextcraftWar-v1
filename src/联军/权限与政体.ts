import type { Context, Session } from "koishi";
import { 玩家检查 } from "#/玩家";
import { 获取默认联军权限配置 } from "#/配置";
import { 获取成员联军贡献, 获取联军权限等级 } from "./查询与守卫.js";
import {
    type CoalitionArmy,
    type CoalitionPermission,
    type CoalitionPermissionAction,
    type CoalitionPermissionLevel,
    联军政体,
    type 联军权力检测结果,
} from "./类型.js";

// ==================== 成员权限管理 ====================

type 权限列表字段 = Pick<
    CoalitionArmy,
    | "联军四级权限成员列表"
    | "联军一级权限成员列表"
    | "联军二级权限成员列表"
    | "联军三级权限成员列表"
>;

function 去重(列表: string[]): string[] {
    return Array.from(new Set(列表));
}

export function 获取联军成员权限等级(
    联军资料: CoalitionArmy,
    uid: string,
): CoalitionPermissionLevel {
    return 获取联军权限等级(联军资料, uid);
}

export function 获取指定等级成员UID列表(
    联军资料: CoalitionArmy,
    权限等级: CoalitionPermissionLevel,
): string[] {
    const 全部成员 = Object.keys(联军资料.联军成员列表 ?? {});

    if (权限等级 === 4) {
        return 去重([
            联军资料.联军元首,
            联军资料.联军总理,
            ...(联军资料.联军四级权限成员列表 ?? []),
        ]).filter((uid) => 全部成员.includes(uid));
    }

    return 全部成员.filter((uid) => 获取联军成员权限等级(联军资料, uid) === 权限等级);
}

export function 设置成员权限等级(
    联军资料: CoalitionArmy,
    目标UID: string,
    权限等级: 1 | 2 | 3 | 4,
): 权限列表字段 {
    const 四级 = (联军资料.联军四级权限成员列表 ?? []).filter((uid) => uid !== 目标UID);
    const 一级 = (联军资料.联军一级权限成员列表 ?? []).filter((uid) => uid !== 目标UID);
    const 二级 = (联军资料.联军二级权限成员列表 ?? []).filter((uid) => uid !== 目标UID);
    const 三级 = (联军资料.联军三级权限成员列表 ?? []).filter((uid) => uid !== 目标UID);

    if (权限等级 === 4) {
        四级.push(目标UID);
    } else if (权限等级 === 3) {
        三级.push(目标UID);
    } else if (权限等级 === 2) {
        二级.push(目标UID);
    } else {
        一级.push(目标UID);
    }

    return {
        联军四级权限成员列表: 去重(四级),
        联军一级权限成员列表: 去重(一级),
        联军二级权限成员列表: 去重(二级),
        联军三级权限成员列表: 去重(三级),
    };
}

// ==================== 联军动作权限配置 ====================

export type 联军权限动作 = CoalitionPermissionAction;

export const 联军权限动作列表: 联军权限动作[] = [
    "成员列表",
    "地区列表",
    "贡献排行",
    "邀请加入联军",
    "设置联军权限",
    "移出联军",
    "我的联军权限",
    "查看地区军事",
    "查看地区生物实验室",
    "查看地区核反应堆",
    "查看地区离心机组",
    "设置地区驻扎权限",
    "分配生活资料",
    "分配历史记录",
    "设置税率",
    "设置扩军计划",
    "转入联军",
    "分配军队",
    "设置地区总督",
    "设置地区司令",
    "部署列车炮",
    "列车炮炮击",
    "授衔",
    "任命指挥官",
];

const 默认联军权限配置: Omit<CoalitionPermission, "联军编号"> = {
    成员列表: 4,
    地区列表: 4,
    贡献排行: 4,
    邀请加入联军: 3,
    设置联军权限: 4,
    移出联军: 3,
    我的联军权限: 1,
    查看地区军事: 3,
    查看地区生物实验室: 3,
    查看地区核反应堆: 4,
    查看地区离心机组: 4,
    设置地区驻扎权限: 3,
    分配生活资料: 3,
    分配历史记录: 1,
    设置税率: 4,
    设置扩军计划: 4,
    转入联军: 1,
    分配军队: 3,
    设置地区总督: 4,
    设置地区司令: 4,
    部署列车炮: 3,
    列车炮炮击: 3,
    授衔: 4,
    任命指挥官: 3,
};

function 读取默认联军权限配置(): Omit<CoalitionPermission, "联军编号"> {
    return {
        ...默认联军权限配置,
        ...获取默认联军权限配置(),
    };
}

export function 校验联军权限等级(value: number): value is CoalitionPermissionLevel {
    return Number.isInteger(value) && value >= 1 && value <= 4;
}

export function 校验联军权限动作(value: string): value is 联军权限动作 {
    return 联军权限动作列表.includes(value as 联军权限动作);
}

const 旧权限等级映射: Record<0 | 1 | 2 | 3, CoalitionPermissionLevel> = {
    0: 1,
    1: 4,
    2: 3,
    3: 2,
};

function 兼容权限等级(
    value: unknown,
    fallback: CoalitionPermissionLevel,
): CoalitionPermissionLevel {
    if (!Number.isInteger(value)) {
        return fallback;
    }

    const 等级 = value as number;
    if (等级 >= 1 && 等级 <= 4) {
        return 等级 as CoalitionPermissionLevel;
    }

    if (等级 >= 0 && 等级 <= 3) {
        return 旧权限等级映射[等级 as 0 | 1 | 2 | 3];
    }

    return fallback;
}

export async function 获取联军权限配置(
    ctx: Context,
    联军编号: string,
): Promise<Omit<CoalitionPermission, "联军编号">> {
    const [数据库配置] = await ctx.database.get("征战联军权限表", {
        联军编号,
    });
    const 权限配置: Omit<CoalitionPermission, "联军编号"> = 读取默认联军权限配置();

    if (!数据库配置) {
        return 权限配置;
    }

    for (const 动作 of 联军权限动作列表) {
        权限配置[动作] = 兼容权限等级(数据库配置[动作], 权限配置[动作]);
    }

    return 权限配置;
}

export async function 获取联军操作权限(
    ctx: Context,
    联军编号: string,
    动作: 联军权限动作,
): Promise<CoalitionPermissionLevel> {
    const 配置 = await 获取联军权限配置(ctx, 联军编号);
    const 默认配置 = 读取默认联军权限配置();
    return 配置[动作] ?? 默认配置[动作];
}

export async function 设置联军权限配置(
    ctx: Context,
    联军编号: string,
    更新配置: Partial<Omit<CoalitionPermission, "联军编号">>,
): Promise<void> {
    await ctx.database.upsert(
        "征战联军权限表",
        [
            {
                联军编号,
                ...读取默认联军权限配置(),
                ...更新配置,
            },
        ],
        ["联军编号"],
    );
}

export async function 设置联军操作权限(
    ctx: Context,
    联军编号: string,
    动作: 联军权限动作,
    权限等级: CoalitionPermissionLevel,
): Promise<void> {
    await 设置联军权限配置(ctx, 联军编号, {
        [动作]: 权限等级,
    } as Partial<Omit<CoalitionPermission, "联军编号">>);
}

export async function 玩家联军权限设置(
    ctx: Context,
    session: Session | undefined,
    动作: 联军权限动作,
): Promise<CoalitionPermissionLevel> {
    const { 用户资料 } = await 玩家检查(ctx, session);
    const 联军编号 = 用户资料.所在联军;
    if (!联军编号) {
        throw new Error("玩家不在联军中");
    }
    return 获取联军操作权限(ctx, 联军编号, 动作);
}

// ==================== 政体策略与动态权力分配 ====================

type 联军权限配置 = Omit<CoalitionPermission, "联军编号">;

const 政体默认权限配置映射: Record<联军政体, 联军权限配置> = {
    [联军政体.民主制]: {
        成员列表: 2,
        地区列表: 2,
        贡献排行: 2,
        邀请加入联军: 3,
        设置联军权限: 4,
        移出联军: 4,
        我的联军权限: 1,
        查看地区军事: 2,
        查看地区生物实验室: 2,
        查看地区核反应堆: 3,
        查看地区离心机组: 3,
        设置地区驻扎权限: 2,
        分配生活资料: 3,
        分配历史记录: 1,
        设置税率: 3,
        设置扩军计划: 3,
        转入联军: 1,
        分配军队: 3,
        设置地区总督: 3,
        设置地区司令: 3,
        部署列车炮: 3,
        列车炮炮击: 3,
        授衔: 3,
        任命指挥官: 3,
    },
    [联军政体.威权制]: {
        成员列表: 3,
        地区列表: 3,
        贡献排行: 3,
        邀请加入联军: 4,
        设置联军权限: 4,
        移出联军: 4,
        我的联军权限: 1,
        查看地区军事: 3,
        查看地区生物实验室: 3,
        查看地区核反应堆: 4,
        查看地区离心机组: 4,
        设置地区驻扎权限: 3,
        分配生活资料: 4,
        分配历史记录: 1,
        设置税率: 4,
        设置扩军计划: 4,
        转入联军: 1,
        分配军队: 3,
        设置地区总督: 3,
        设置地区司令: 4,
        部署列车炮: 4,
        列车炮炮击: 4,
        授衔: 4,
        任命指挥官: 3,
    },
    [联军政体.极权制]: {
        成员列表: 4,
        地区列表: 4,
        贡献排行: 4,
        邀请加入联军: 4,
        设置联军权限: 4,
        移出联军: 4,
        我的联军权限: 1,
        查看地区军事: 4,
        查看地区生物实验室: 4,
        查看地区核反应堆: 4,
        查看地区离心机组: 4,
        设置地区驻扎权限: 4,
        分配生活资料: 4,
        分配历史记录: 3,
        设置税率: 4,
        设置地区总督: 4,
        设置地区司令: 4,
        设置扩军计划: 4,
        转入联军: 1,
        分配军队: 4,
        部署列车炮: 4,
        列车炮炮击: 4,
        授衔: 4,
        任命指挥官: 4,
    },
};

function 获取非最高权力成员UID列表(
    联军资料: CoalitionArmy,
    元首UID: string,
    总理UID: string,
): string[] {
    return Object.keys(联军资料.联军成员列表 ?? {}).filter(
        (uid) => uid !== 元首UID && uid !== 总理UID,
    );
}

function 构建权限列表(
    联军资料: CoalitionArmy,
    元首UID: string,
    总理UID: string,
    等级映射: Record<string, CoalitionPermissionLevel>,
    默认等级: CoalitionPermissionLevel,
): 权限列表字段 {
    const 四级: string[] = [];
    const 一级: string[] = [];
    const 二级: string[] = [];
    const 三级: string[] = [];

    const 候选成员列表 = 获取非最高权力成员UID列表(联军资料, 元首UID, 总理UID);

    for (const uid of 候选成员列表) {
        const 等级 = 等级映射[uid] ?? 默认等级;

        if (等级 >= 4) {
            四级.push(uid);
            continue;
        }

        if (等级 === 3) {
            三级.push(uid);
            continue;
        }

        if (等级 === 2) {
            二级.push(uid);
            continue;
        }

        一级.push(uid);
    }

    return {
        联军四级权限成员列表: 去重(四级),
        联军一级权限成员列表: 去重(一级),
        联军二级权限成员列表: 去重(二级),
        联军三级权限成员列表: 去重(三级),
    };
}

export function 获取政体默认权限配置(政体: 联军政体): Omit<CoalitionPermission, "联军编号"> {
    return {
        ...政体默认权限配置映射[政体],
    };
}

export function 获取政体可设置最小权限等级(
    政体: 联军政体,
    动作: CoalitionPermissionAction,
): CoalitionPermissionLevel {
    return 政体默认权限配置映射[政体][动作];
}

export function 极权制降权到一级(联军资料: CoalitionArmy, 设置者UID: string): 权限列表字段 {
    const 等级映射: Record<string, CoalitionPermissionLevel> = {};
    const 候选成员列表 = 获取非最高权力成员UID列表(联军资料, 联军资料.联军元首, 联军资料.联军总理);

    for (const uid of 候选成员列表) {
        if (uid === 设置者UID) {
            const 当前等级 = 获取联军权限等级(联军资料, uid);
            等级映射[uid] = 当前等级 >= 4 ? 4 : 当前等级 === 3 ? 3 : 当前等级 === 2 ? 2 : 1;
            continue;
        }

        等级映射[uid] = 1;
    }

    return 构建权限列表(联军资料, 联军资料.联军元首, 联军资料.联军总理, 等级映射, 1);
}

export function 政变后权限重置(联军资料: CoalitionArmy, 新元首UID: string): 权限列表字段 {
    return 构建权限列表(联军资料, 新元首UID, 新元首UID, {}, 1);
}

export function 按政体动态分配权限(联军资料: CoalitionArmy): 权限列表字段 {
    const 候选成员列表 = 获取非最高权力成员UID列表(联军资料, 联军资料.联军元首, 联军资料.联军总理);

    const 总贡献 = 候选成员列表.reduce((总和, uid) => 总和 + 获取成员联军贡献(联军资料, uid), 0);

    const 等级映射: Record<string, CoalitionPermissionLevel> = {};

    for (const uid of 候选成员列表) {
        const 贡献 = 获取成员联军贡献(联军资料, uid);
        const 占比 = 总贡献 > 0 ? 贡献 / 总贡献 : 0;

        if (联军资料.联军政治体制 === 联军政体.民主制) {
            if (占比 >= 0.2) {
                等级映射[uid] = 3;
            } else if (占比 >= 0.08) {
                等级映射[uid] = 2;
            } else {
                等级映射[uid] = 1;
            }
            continue;
        }

        if (联军资料.联军政治体制 === 联军政体.威权制) {
            if (占比 >= 0.35) {
                等级映射[uid] = 3;
            } else if (占比 >= 0.15) {
                等级映射[uid] = 2;
            } else {
                等级映射[uid] = 1;
            }
            continue;
        }

        等级映射[uid] = 1;
    }

    return 构建权限列表(联军资料, 联军资料.联军元首, 联军资料.联军总理, 等级映射, 1);
}

// ==================== 定时权力动态检测 ====================

async function 执行联军权力动态检测(ctx: Context): Promise<联军权力检测结果> {
    const 联军列表 = await ctx.database.get("征战联军表", {});
    let 更新联军数量 = 0;

    for (const 联军资料 of 联军列表) {
        if (
            联军资料.联军政治体制 !== 联军政体.民主制 &&
            联军资料.联军政治体制 !== 联军政体.威权制
        ) {
            continue;
        }

        const 权限列表更新 = 按政体动态分配权限(联军资料);
        await ctx.database.set("征战联军表", { 联军编号: 联军资料.联军编号 }, 权限列表更新);
        更新联军数量 += 1;
    }

    return {
        检测联军数量: 联军列表.length,
        更新联军数量,
    };
}

export function 每小时联军权力检测(ctx: Context) {
    ctx.cron("0 * * * *", () => {
        执行联军权力动态检测(ctx).catch((error) => {
            ctx.logger("联军权力动态分配").error(error);
        });
    });
}
