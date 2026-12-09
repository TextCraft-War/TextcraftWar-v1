import type { Context } from "koishi";
import { type Region, 获取相邻地区 } from "#/地区";
import { 聚合军队面板 } from "../军队与权限.js";
import { type Army, 军队状态, type 军队面板, 友方领土恢复倍率, 组织度恢复速率 } from "../类型.js";
import { 计算行军毫秒数, 选择撤退目的地 } from "../行军与移动.js";
import type { 军队本轮统计 } from "./判定与伤害.js";

// ==================== 入场匹配 ====================

export function 创建面板缓存(): (军队: Army) => 军队面板 {
    const 缓存 = new Map<number, 军队面板>();
    return (军队: Army): 军队面板 => {
        let 面板 = 缓存.get(军队.id);
        if (!面板) {
            面板 = 聚合军队面板(军队);
            缓存.set(军队.id, 面板);
        }
        return 面板;
    };
}

export function 选择入场军队(
    军队列表: Army[],
    战场宽度: number,
    取面板: (军队: Army) => 军队面板,
): { 上场: Army[]; 上场总宽度: number } {
    const 排序 = [...军队列表].sort((a, b) => a.番号 - b.番号);
    const 上场: Army[] = [];
    let 上场总宽度 = 0;
    for (const 军队 of 排序) {
        if (上场.length > 0 && 上场总宽度 >= 战场宽度) break;
        上场.push(军队);
        上场总宽度 += 取面板(军队).宽度;
    }
    return { 上场, 上场总宽度 };
}

export function 建立统计列表(军队列表: Army[], 取面板: (军队: Army) => 军队面板): 军队本轮统计[] {
    return 军队列表.map((军队) => ({
        军队,
        面板: 取面板(军队),
        本轮组织度损失: 0,
        本轮HP损失: 0,
        本轮造成组织度伤害: 0,
    }));
}

// ==================== 撤退结算 ====================

export async function 执行撤退(
    ctx: Context,
    军队: Army,
    面板: 军队面板,
    战斗地区编号: string,
): Promise<{ 结果: "撤退" | "歼灭"; 目的地?: string }> {
    const 邻居编号列表 = await 获取相邻地区(ctx, 战斗地区编号);
    const 相邻地区列表: Region[] = [];
    for (const { 地区编号 } of 邻居编号列表) {
        const [地区] = await ctx.database.get("征战地区表", { 地区编号 });
        if (地区) 相邻地区列表.push(地区);
    }

    const 目的地 = 选择撤退目的地({
        当前地区编号: 战斗地区编号,
        所属联军编号: 军队.所属联军编号,
        相邻地区列表,
    });

    if (!目的地) {
        await ctx.database.remove("征战军队表", { id: 军队.id });
        return { 结果: "歼灭" };
    }

    const [目的地区] = await ctx.database.get("征战地区表", {
        地区编号: 目的地,
    });
    const [战斗地区] = await ctx.database.get("征战地区表", {
        地区编号: 战斗地区编号,
    });
    const [目的地貌] = await ctx.database.get("征战地区地形表", {
        地区编号: 目的地,
    });

    const 行军毫秒 =
        目的地区 && 战斗地区 && 目的地貌
            ? 计算行军毫秒数({
                  基础速度: Math.max(1, 面板.速度),
                  出发地区编号: 战斗地区编号,
                  目标地区编号: 目的地,
                  出发地形: 战斗地区.地区地形,
                  目标地形: 目的地区.地区地形,
                  目标地貌: 目的地貌,
              })
            : 5 * 60 * 1000;

    await ctx.database.set(
        "征战军队表",
        { id: 军队.id },
        {
            状态: 军队状态.撤退中,
            目标地区编号: 目的地,
            预计到达时间: new Date(Date.now() + 行军毫秒).toISOString(),
            当前战斗编号: null,
            战斗阵营: null,
            当前组织度比例: 0,
        },
    );
    return { 结果: "撤退", 目的地 };
}

// ==================== 脱战组织度恢复 ====================

export async function 恢复组织度(ctx: Context): Promise<void> {
    const 驻扎军队 = await ctx.database.get("征战军队表", {
        状态: 军队状态.驻扎,
    });

    await Promise.all(
        驻扎军队.map(async (军队) => {
            let 恢复速率 = 组织度恢复速率;
            const [地区] = await ctx.database.get("征战地区表", {
                地区编号: 军队.所在地区编号,
            });
            if (地区?.控制国家 === 军队.所属联军编号) {
                恢复速率 *= 友方领土恢复倍率;
            }

            const 更新: Record<string, unknown> = {};
            if (军队.当前组织度比例 < 1) {
                更新["当前组织度比例"] = Math.min(1, 军队.当前组织度比例 + 恢复速率);
            }
            if (军队.当前HP比例 < 1) {
                更新["当前HP比例"] = 1;
            }
            if (Object.keys(更新).length > 0) {
                await ctx.database.set("征战军队表", { id: 军队.id }, 更新);
            }
        }),
    );
}
