// 军事系统核心枚举（详见 .github/prompts/军事系统.prompt.md 第 1 章）
// erasableSyntaxOnly 约定：以下均为 const 对象 + 同名联合类型，替代 enum（用法与 enum 完全一致）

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
