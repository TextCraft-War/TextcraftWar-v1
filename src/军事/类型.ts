import { TerrainType } from "#/地区";
import { 联军政体 } from "#/联军";
import type { 装备数量列, 陆军装备名 } from "./装备属性表.js";

// ==================== 核心枚举 ====================

/**
 * 军衔（5级制）
 * 数值即命令优先级权重，越大越高：新命令需 ≥ 军队当前命令的军衔才能覆盖
 */
export const 军衔 = {
    少尉: 1,
    上尉: 2,
    少校: 3,
    上校: 4,
    少将: 5,
} as const;

export type 军衔 = (typeof 军衔)[keyof typeof 军衔];

const 军衔列表: 军衔[] = [军衔.少尉, 军衔.上尉, 军衔.少校, 军衔.上校, 军衔.少将];

export const 军衔名称映射: Record<军衔, string> = {
    [军衔.少尉]: "少尉",
    [军衔.上尉]: "上尉",
    [军衔.少校]: "少校",
    [军衔.上校]: "上校",
    [军衔.少将]: "少将",
};

export function 解析军衔名称(名称: string): 军衔 | null {
    const trimmed = 名称?.trim();
    for (const 等级 of 军衔列表) {
        if (军衔名称映射[等级] === trimmed) return 等级;
    }
    return null;
}

/** 尉官级（军事路授衔允许的最高范围：将官仅可授/褫尉官） */
export const 尉官军衔列表: 军衔[] = [军衔.少尉, 军衔.上尉];

/** 军衔来源（双轨授衔 + 政体联动） */
export type 军衔来源 = "政治授予" | "军事授予" | "政体自动";

/** 军队状态机 */
export const 军队状态 = {
    驻扎: "驻扎",
    移动中: "移动中",
    战斗中: "战斗中",
    撤退中: "撤退中",
} as const;

export type 军队状态 = (typeof 军队状态)[keyof typeof 军队状态];

/** 军队命令（战斗中的行为指令） */
export const 军队命令 = {
    正常: "正常", // 组织度归零自动撤退
    死守: "死守", // 组织度归零不撤退，战至歼灭
    撤退: "撤退", // 下一轮结算时执行撤退
} as const;

export type 军队命令 = (typeof 军队命令)[keyof typeof 军队命令];

/** 战斗状态 */
export const 战斗状态 = {
    进行中: "进行中",
    已结束: "已结束",
} as const;

export type 战斗状态 = (typeof 战斗状态)[keyof typeof 战斗状态];

/** 战斗阵营 */
export const 战斗阵营 = {
    进攻: "进攻",
    防守: "防守",
} as const;

export type 战斗阵营 = (typeof 战斗阵营)[keyof typeof 战斗阵营];

// ==================== 数据表实体类型 ====================

/**
 * 军衔表记录（征战联军军衔表）
 * 唯一约束：[联军编号, 玩家UID]（联军内一人一衔）
 */
export interface CoalitionRank {
    id: number;
    联军编号: string;
    玩家UID: string;
    军衔: 军衔;
    来源: 军衔来源;
    授予者UID: string; // 政体自动时为元首UID
    授予时间: string;
}

/**
 * 军队表记录（征战军队表）
 * id 即全局编号（自增纯数字，指令指定用）；番号为联军内递增（显示用）
 */
export interface Army extends 装备数量列 {
    id: number;
    番号: number;
    名称: string; // 完整名称 = 联军名 + 自定义部分
    名称是否审核: boolean;
    所属联军编号: string;
    指挥官UID: string | null; // null = 无主军队（原地驻扎，等待重新任命）

    士兵数量: number;
    经验值: number;

    // 状态机
    状态: 军队状态;
    所在地区编号: string;
    目标地区编号: string | null;
    预计到达时间: string | null; // ISO 时间戳，后台轮询判定到达

    // 战斗状态（0~1 比例，上限由面板聚合得出）
    当前组织度比例: number;
    当前HP比例: number;

    // 命令优先级：新命令需 下达者军衔 ≥ 命令下达者军衔 才能覆盖
    当前命令: 军队命令;
    命令下达者军衔: number;

    // 参战指针（配合 战斗阵营 反查参战双方，不落参与表）
    当前战斗编号: number | null;
    战斗阵营: 战斗阵营 | null;

    建立日期: string;
    驻扎日期: string | null; // 进入当前驻扎状态的时间；存量军队为 null，守方回退比较时以 建立日期 兜底
}

/**
 * 战斗表记录（征战战斗表）
 * 参与关系由 Army.当前战斗编号 + Army.战斗阵营 反查
 */
export interface Battle {
    id: number;
    地区编号: string;
    进攻方联军编号: string;
    防守方联军编号: string;
    回合数: number;
    状态: 战斗状态;
    开始时间: string;
    结束时间: string | null;
    结果: string | null; // "进攻方胜" / "防守方胜" / "进攻方撤退" 等
}

/**
 * 军队面板：由 27 种装备数量 + 士兵数量 聚合得出的战斗属性
 * 纯函数现算，不落库
 */
export interface 军队面板 {
    软攻: number;
    硬攻: number;
    突破: number;
    防御: number;
    装甲: number; // 40-60 公式聚合
    穿甲: number; // 40-60 公式聚合
    组织度: number; // 组织度上限（加权平均）
    HP: number; // HP 上限（加和）
    宽度: number;
    速度: number; // 基础速度 km/h（最慢单位）
    硬度: number; // 0~1 装甲率

    // 聚合中间量（展示/调试/战损结算用）
    有效装备数: Partial<Record<陆军装备名, number>>;
    持枪步兵: number;
    无枪士兵: number;
    是否摩托化: boolean; // 卡车数 ≥ 士兵数 × 摩托化卡车比例
}

// ==================== 军事系统可调常量 ====================

export interface 军衔权益 {
    可建军数量: number; // Infinity = 不限
    单军兵力上限: number; // Infinity = 不限
}

export const 军衔权益表: Record<军衔, 军衔权益> = {
    [军衔.少尉]: { 可建军数量: 1, 单军兵力上限: 5_000 },
    [军衔.上尉]: { 可建军数量: 1, 单军兵力上限: 10_000 },
    [军衔.少校]: { 可建军数量: 2, 单军兵力上限: 20_000 },
    [军衔.上校]: { 可建军数量: 3, 单军兵力上限: 50_000 },
    [军衔.少将]: { 可建军数量: Infinity, 单军兵力上限: Infinity },
};

/**
 * 政体联动：元首自动军衔（无条目 = 无军衔，军政分离）
 * 民主制元首是文官；威权制军政有限分离；极权制军政合一最高统帅
 */
export const 政体元首自动军衔: Partial<Record<联军政体, 军衔>> = {
    [联军政体.威权制]: 军衔.上校,
    [联军政体.极权制]: 军衔.少将,
};

/** 折算"营"数的人数基数（组织度/硬度加权平均用） */
export const 营折算人数 = 500;

/** 全员摩托化判定：卡车数 ≥ 士兵数 × 该比例时步兵不再拖速度 */
export const 摩托化卡车比例 = 0.05;

/** 摩托化后的速度上限（卡车速度） */
export const 摩托化速度 = 12;

/** 组织度低于该值时展示层提示"一打就溃" */
export const 组织度警告线 = 25;

/**
 * 时间倍率：现实 1 小时 = 游戏内多少小时
 * 默认 144（现实 1 小时 = 游戏 6 天），用于把真实公里折算成文游节奏的行军时间
 */
export const 时间倍率 = 144;

/** 地形速度修正（7 种陆地地形） */
export const 地形速度修正: Partial<Record<TerrainType, number>> = {
    [TerrainType.平原]: 1.0,
    [TerrainType.高原]: 0.9,
    [TerrainType.浅丘]: 0.85,
    [TerrainType.深丘]: 0.7,
    [TerrainType.低山]: 0.6,
    [TerrainType.中山]: 0.45,
    [TerrainType.高山]: 0.3,
};

/** 地貌速度修正（6 种，按占比加权） */
export const 地貌速度修正 = {
    水域: 0.5,
    雪地: 0.6,
    草地: 1.0,
    荒地: 0.9,
    森林: 0.75,
    城镇: 1.1,
} as const;

/** 目标地区水域占比超过该值时需要两栖装备 */
export const 水域进入占比阈值 = 0.5;

/** 进入高水域地区所需的两栖装备乘员占比 */
export const 两栖乘员占比要求 = 0.3;

/** 地形基础战场宽度 */
export const 地形基础宽度: Partial<Record<TerrainType, number>> = {
    [TerrainType.平原]: 80,
    [TerrainType.高原]: 75,
    [TerrainType.浅丘]: 70,
    [TerrainType.深丘]: 60,
    [TerrainType.低山]: 55,
    [TerrainType.中山]: 45,
    [TerrainType.高山]: 35,
};

/** 战场宽度上下限 */
export const 战场宽度下限 = 30;
export const 战场宽度上限 = 120;

/** 超宽惩罚上限（负值比例） */
export const 超宽惩罚上限 = 0.33;

/** 攻击点数离散化除数（钢4：攻击点数 = round(有效攻击 ÷ 10)） */
export const 攻击点数除数 = 10;

/** 未破防命中率 / 破防命中率 */
export const 未破防命中率 = 0.3;
export const 破防命中率 = 0.4;

/** 穿甲四档伤害系数 */
export const 穿甲伤害系数表 = {
    完全穿透: 1.0, // 穿甲比 ≥ 100%
    大部分穿透: 0.8, // 75% ~ 99%
    部分穿透: 0.65, // 50% ~ 74%
    无法穿透: 0.5, // < 50%
} as const;

/** 装甲优势判定的攻击方硬度阈值 */
export const 装甲优势硬度阈值 = 0.5;

/** 组织度伤害基础骰子（装甲优势时上限提升为 6） */
export const 组织度伤害骰子最小 = 1;
export const 组织度伤害骰子众数 = 2;
export const 组织度伤害骰子最大 = 4;
export const 装甲优势骰子最大 = 6;
export const 组织度伤害系数 = 0.2;

/** HP 伤害基础骰子与系数 */
export const HP伤害骰子最小 = 1;
export const HP伤害骰子众数 = 1.5;
export const HP伤害骰子最大 = 2;
export const HP伤害系数 = 3.5;

/** 地形攻击修正（进攻方惩罚，7 种陆地地形） */
export const 地形攻击修正: Partial<Record<TerrainType, number>> = {
    [TerrainType.平原]: 1.0,
    [TerrainType.高原]: 0.95,
    [TerrainType.浅丘]: 0.9,
    [TerrainType.深丘]: 0.8,
    [TerrainType.低山]: 0.7,
    [TerrainType.中山]: 0.55,
    [TerrainType.高山]: 0.4,
};

/** 地貌攻击修正（进攻方惩罚，6 种，按占比加权） */
export const 地貌攻击修正 = {
    水域: 0.6,
    雪地: 0.8,
    草地: 1.0,
    荒地: 0.95,
    森林: 0.85,
    城镇: 0.9,
} as const;

/** 死守时组织度归零后每轮额外承受的 HP 伤害倍率 */
export const 死守HP伤害倍率 = 1.5;

/** 战斗结束后 HP 损失转化为装备/士兵永久损失的比例 */
export const HP损失转化率 = 0.7;

/** 脱战军队每轮组织度恢复量（比例） */
export const 组织度恢复速率 = 0.05;

/** 在本国控制地区驻扎时组织度恢复倍率 */
export const 友方领土恢复倍率 = 2;

/** 经验值累积：每轮参战 经验值 += 造成组织度伤害 × 该系数 */
export const 经验累积系数 = 0.01;

/** 经验修正上限：伤害加成上限 +50% */
export const 经验修正上限 = 0.5;

/** 经验修正除数：经验修正 = 1 + min(上限, 经验值 ÷ 该值) */
export const 经验修正除数 = 1000;

/** 战报是否显示精确数值（false = 模糊分级，给观众想象空间） */
export const 战报显示精确数值 = false;
