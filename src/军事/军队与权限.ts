import type { Context } from "koishi";
import type { RegionTerra, TerrainType } from "#/地区";
import { 获取联军展示名称 } from "#/联军";
import {
    type Army,
    type CoalitionRank,
    军衔,
    军衔名称映射,
    type 军队面板,
    地形基础宽度,
    地形攻击修正,
    地形速度修正,
    地貌攻击修正,
    地貌速度修正,
    战场宽度上限,
    战场宽度下限,
    摩托化卡车比例,
    摩托化速度,
    营折算人数,
    超宽惩罚上限,
} from "./类型.js";
import {
    乘员结算顺序,
    民兵属性,
    type 装备属性,
    type 陆军装备名,
    陆军装备属性表,
} from "./装备属性表.js";

// ==================== 军队与军衔查询 ====================

/** 军队解析：全局编号（纯数字）→ 军队记录 */
export async function 军队解析(ctx: Context, 编号输入: string | number | undefined): Promise<Army> {
    const 编号 = Number(编号输入);
    if (!Number.isInteger(编号) || 编号 <= 0) {
        throw new Error("请指定有效的军队编号（纯数字）");
    }

    const [军队] = await ctx.database.get("征战军队表", { id: 编号 });
    if (!军队) {
        throw new Error(`未找到军队 #${编号}`);
    }
    return 军队;
}

/** 查询玩家在指定联军内的军衔记录 */
export async function 获取联军军衔记录(
    ctx: Context,
    联军编号: string,
    玩家UID: string,
): Promise<CoalitionRank | null> {
    const [记录] = await ctx.database.get("征战联军军衔表", {
        联军编号,
        玩家UID,
    });
    return 记录 ?? null;
}

/** 查询玩家在指定联军内的军衔等级（无军衔返回 0） */
export async function 获取玩家军衔等级(
    ctx: Context,
    联军编号: string,
    玩家UID: string,
): Promise<number> {
    const 记录 = await 获取联军军衔记录(ctx, 联军编号, 玩家UID);
    return 记录?.军衔 ?? 0;
}

/** 查询玩家指挥的军队列表 */
export async function 获取玩家军队列表(
    ctx: Context,
    联军编号: string,
    指挥官UID: string,
): Promise<Army[]> {
    return ctx.database.get("征战军队表", {
        所属联军编号: 联军编号,
        指挥官UID,
    });
}

// ==================== 指挥权限与命令优先级 ====================

async function 校验指挥权(ctx: Context, 军队: Army, 操作者UID: string): Promise<string | null> {
    if (!军队.指挥官UID) {
        return "该军队处于无主状态，请先通过【任命指挥官】指派指挥官";
    }
    if (军队.指挥官UID === 操作者UID) {
        return null;
    }
    const 操作者军衔 = await 获取玩家军衔等级(ctx, 军队.所属联军编号, 操作者UID);
    if (操作者军衔 >= 军衔.少将) {
        return null;
    }
    return "只有指挥官本人或本国将官（少将）才能指挥该军队";
}

function 校验命令覆盖(
    军队: Pick<Army, "当前命令" | "命令下达者军衔">,
    下达者军衔: number,
): string | null {
    if (下达者军衔 >= 军队.命令下达者军衔) {
        return null;
    }
    const 军衔名称 = 军衔名称映射[军队.命令下达者军衔 as 军衔] ?? `${军队.命令下达者军衔}级`;
    return `上级（${军衔名称}）已下达【${军队.当前命令}】命令，你的军衔不足，无法覆盖`;
}

/** 组合校验：指挥权 + 命令覆盖（下达命令类指令统一入口） */
export async function 校验指挥与命令覆盖(
    ctx: Context,
    军队: Army,
    操作者UID: string,
): Promise<{ 操作者军衔: number }> {
    const 指挥权拒绝 = await 校验指挥权(ctx, 军队, 操作者UID);
    if (指挥权拒绝) {
        throw new Error(指挥权拒绝);
    }

    const 操作者军衔 = await 获取玩家军衔等级(ctx, 军队.所属联军编号, 操作者UID);

    const 覆盖拒绝 = 校验命令覆盖(军队, 操作者军衔);
    if (覆盖拒绝) {
        throw new Error(覆盖拒绝);
    }

    return { 操作者军衔 };
}

// ==================== 战场宽度与地形地貌修正 ====================

type 地貌占比 = Pick<RegionTerra, "水域" | "雪地" | "草地" | "荒地" | "森林" | "城镇">;

const 归一化 = (v: number | undefined | null) => (v ?? 0) / 100;

export function 计算战场宽度(地形: TerrainType, 地貌: 地貌占比): number {
    const 基础宽度 = 地形基础宽度[地形] ?? 80;
    const 宽度 =
        基础宽度 *
        (1 + 0.3 * 归一化(地貌.城镇) - 0.2 * 归一化(地貌.森林) - 0.3 * 归一化(地貌.水域));
    return Math.min(战场宽度上限, Math.max(战场宽度下限, 宽度));
}

function 地貌加权修正(地貌: 地貌占比, 修正表: Record<string, number>): number {
    const 占比条目: [keyof 地貌占比, number][] = [
        ["水域", 地貌.水域],
        ["雪地", 地貌.雪地],
        ["草地", 地貌.草地],
        ["荒地", 地貌.荒地],
        ["森林", 地貌.森林],
        ["城镇", 地貌.城镇],
    ];
    let 加权 = 0;
    let 占比总和 = 0;
    for (const [键, 占比] of 占比条目) {
        const 有效占比 = Math.max(0, (占比 || 0) / 100);
        加权 += 有效占比 * (修正表[键] ?? 1);
        占比总和 += 有效占比;
    }
    if (占比总和 < 1) 加权 += (1 - 占比总和) * 1;
    return 加权;
}

export function 计算地貌速度修正(地貌: 地貌占比): number {
    return 地貌加权修正(地貌, 地貌速度修正);
}

export function 计算行军地形修正(出发地形: TerrainType, 目标地形: TerrainType): number {
    const 出发 = 地形速度修正[出发地形] ?? 1;
    const 目标 = 地形速度修正[目标地形] ?? 1;
    return (出发 + 目标) / 2;
}

export function 计算攻击地形地貌修正(地形: TerrainType, 地貌: 地貌占比): number {
    const 地形修正 = 地形攻击修正[地形] ?? 1;
    return 地形修正 * 地貌加权修正(地貌, 地貌攻击修正);
}

export function 计算超宽惩罚(上场总宽度: number, 战场宽度: number): number {
    if (上场总宽度 <= 战场宽度 || 战场宽度 <= 0) return 0;
    const 惩罚 = -((上场总宽度 - 战场宽度) / 战场宽度);
    return Math.max(-超宽惩罚上限, 惩罚);
}

// ==================== 军队属性聚合 ====================

export type 军队属性输入 = Pick<
    Army,
    | "士兵数量"
    | "步兵装备"
    | "卡车"
    | "两栖坦克"
    | "轻型坦克"
    | "中型坦克"
    | "重型坦克"
    | "现代坦克"
    | "装甲运兵车"
    | "两栖装甲运兵车"
    | "坦克歼击车"
    | "自行防空车"
    | "野战炮"
    | "火炮"
    | "火箭炮"
    | "列车炮"
>;

type 有效装备数表 = Partial<Record<陆军装备名, number>>;

function 结算有效装备(军队: 军队属性输入): {
    有效装备数: 有效装备数表;
    持枪步兵: number;
    无枪士兵: number;
} {
    let 剩余士兵 = Math.max(0, 军队.士兵数量);
    const 有效装备数: 有效装备数表 = {};

    for (const 装备名 of 乘员结算顺序) {
        const 属性 = 陆军装备属性表[装备名];
        const 持有数 = Math.max(0, 军队[装备名] ?? 0);
        if (持有数 <= 0) {
            有效装备数[装备名] = 0;
            continue;
        }
        const 有效数 = Math.min(持有数, Math.floor(剩余士兵 / 属性.乘员数));
        有效装备数[装备名] = 有效数;
        剩余士兵 -= 有效数 * 属性.乘员数;
    }

    const 持枪步兵 = Math.min(Math.max(0, 军队.步兵装备), 剩余士兵);
    const 无枪士兵 = 剩余士兵 - 持枪步兵;
    有效装备数["步兵装备"] = 持枪步兵;

    return { 有效装备数, 持枪步兵, 无枪士兵 };
}

function 加和面板属性(
    有效装备数: 有效装备数表,
    持枪步兵: number,
    无枪士兵: number,
): Pick<军队面板, "软攻" | "硬攻" | "突破" | "防御" | "HP" | "宽度"> {
    let 软攻 = 0;
    let 硬攻 = 0;
    let 突破 = 0;
    let 防御 = 0;
    let HP = 0;
    let 宽度 = 0;

    const 加和单件 = (属性: 装备属性, 数量: number) => {
        软攻 += 属性.软攻 * 数量;
        硬攻 += 属性.硬攻 * 数量;
        突破 += 属性.突破 * 数量;
        防御 += 属性.防御 * 数量;
        HP += 属性.HP * 数量;
        宽度 += 属性.宽度 * 数量;
    };

    for (const 装备名 of 乘员结算顺序) {
        加和单件(陆军装备属性表[装备名], 有效装备数[装备名] ?? 0);
    }
    加和单件(陆军装备属性表["步兵装备"], 持枪步兵);
    加和单件(民兵属性, 无枪士兵);

    return { 软攻, 硬攻, 突破, 防御, HP, 宽度 };
}

function 计算平均属性(
    有效装备数: 有效装备数表,
    持枪步兵: number,
    无枪士兵: number,
    士兵数量: number,
): { 组织度: number; 硬度: number; 乘员总和: number } {
    let 组织度加权总和 = 0;
    let 单位数总和 = 0;
    let 硬度乘员总和 = 0;
    let 乘员总和 = 0;

    const 平均单件 = (属性: 装备属性, 有效数: number) => {
        if (有效数 <= 0) return;
        const 乘员 = 有效数 * 属性.乘员数;
        const 单位数 = 乘员 / 营折算人数;
        组织度加权总和 += 属性.组织度 * 单位数;
        单位数总和 += 单位数;
        硬度乘员总和 += 属性.硬度 * 乘员;
        乘员总和 += 乘员;
    };

    for (const 装备名 of 乘员结算顺序) {
        平均单件(陆军装备属性表[装备名], 有效装备数[装备名] ?? 0);
    }
    平均单件(陆军装备属性表["步兵装备"], 持枪步兵);
    平均单件(民兵属性, 无枪士兵);

    const 组织度 = 单位数总和 > 0 ? 组织度加权总和 / 单位数总和 : 0;
    const 硬度 = 士兵数量 > 0 ? 硬度乘员总和 / 士兵数量 : 0;

    return { 组织度, 硬度, 乘员总和 };
}

function 计算装甲与穿甲(
    有效装备数: 有效装备数表,
    乘员总和: number,
): { 装甲: number; 穿甲: number } {
    let 最高装甲 = 0;
    let 最高穿甲 = 0;
    let 装甲加权总和 = 0;
    let 穿甲加权总和 = 0;

    for (const 装备名 of 乘员结算顺序) {
        const 有效数 = 有效装备数[装备名] ?? 0;
        if (有效数 <= 0) continue;
        const 属性 = 陆军装备属性表[装备名];
        const 乘员 = 有效数 * 属性.乘员数;
        最高装甲 = Math.max(最高装甲, 属性.装甲);
        最高穿甲 = Math.max(最高穿甲, 属性.穿甲);
        装甲加权总和 += 属性.装甲 * 乘员;
        穿甲加权总和 += 属性.穿甲 * 乘员;
    }

    const 装甲 = 乘员总和 > 0 ? 0.4 * 最高装甲 + 0.6 * (装甲加权总和 / 乘员总和) : 0;
    const 穿甲 = 乘员总和 > 0 ? 0.4 * 最高穿甲 + 0.6 * (穿甲加权总和 / 乘员总和) : 0;

    return { 装甲, 穿甲 };
}

function 计算行军速度(
    军队: 军队属性输入,
    有效装备数: 有效装备数表,
    持枪步兵: number,
    无枪士兵: number,
): { 速度: number; 是否摩托化: boolean } {
    const 士兵总数 = Math.max(0, 军队.士兵数量);
    const 是否摩托化 = 士兵总数 > 0 && 军队.卡车 >= 士兵总数 * 摩托化卡车比例;

    let 速度 = Infinity;
    for (const 装备名 of 乘员结算顺序) {
        const 有效数 = 有效装备数[装备名] ?? 0;
        if (有效数 <= 0) continue;
        速度 = Math.min(速度, 陆军装备属性表[装备名].速度);
    }

    const 步兵人数 = 持枪步兵 + 无枪士兵;
    if (步兵人数 > 0 && !是否摩托化) {
        速度 = Math.min(速度, 民兵属性.速度);
    }
    if (步兵人数 > 0 && 是否摩托化) {
        速度 = Math.min(速度, 摩托化速度);
    }
    if (!Number.isFinite(速度)) 速度 = 0;

    return { 速度, 是否摩托化 };
}

export function 聚合军队面板(军队: 军队属性输入): 军队面板 {
    const { 有效装备数, 持枪步兵, 无枪士兵 } = 结算有效装备(军队);
    const 加和属性 = 加和面板属性(有效装备数, 持枪步兵, 无枪士兵);
    const { 组织度, 硬度, 乘员总和 } = 计算平均属性(有效装备数, 持枪步兵, 无枪士兵, 军队.士兵数量);
    const { 装甲, 穿甲 } = 计算装甲与穿甲(有效装备数, 乘员总和);
    const { 速度, 是否摩托化 } = 计算行军速度(军队, 有效装备数, 持枪步兵, 无枪士兵);

    return {
        软攻: 加和属性.软攻,
        硬攻: 加和属性.硬攻,
        突破: 加和属性.突破,
        防御: 加和属性.防御,
        装甲,
        穿甲,
        组织度,
        HP: 加和属性.HP,
        宽度: 加和属性.宽度,
        速度,
        硬度,
        有效装备数,
        持枪步兵,
        无枪士兵,
        是否摩托化,
    };
}

export function 计算HP衰减系数(当前HP比例: number): number {
    const 比例 = Math.max(0, Math.min(1, 当前HP比例));
    return Math.floor(比例 * 10) / 10;
}

export function 计算经验修正(经验值: number, 上限: number, 除数: number): number {
    return 1 + Math.min(上限, Math.max(0, 经验值) / 除数);
}

// ==================== 战报推送与分级 ====================

const 战报平台列表 = ["onebot", "discord", "telegram"] as const;

export async function 加载联军名称缓存(
    ctx: Context,
    联军编号列表: string[],
): Promise<Map<string, string>> {
    const 缓存 = new Map<string, string>();
    await Promise.all(
        Array.from(new Set(联军编号列表)).map(async (编号) => {
            const [联军] = await ctx.database.get("征战联军表", {
                联军编号: 编号,
            });
            缓存.set(编号, 联军 ? 获取联军展示名称(联军) : 编号);
        }),
    );
    return 缓存;
}

export async function 向地区绑定群推送(
    ctx: Context,
    地区编号: string,
    文本: string,
): Promise<void> {
    const logger = ctx.logger("战报推送");
    const [地区配置] = await ctx.database.get("征战地区配置表", { 地区编号 });
    if (!地区配置) return;

    await Promise.all(
        战报平台列表.map(async (平台) => {
            const 群聊ID = 地区配置[平台]?.trim();
            if (!群聊ID) return;

            const 平台机器人 = Object.values(ctx.bots).find((bot) => bot.platform === 平台);
            if (!平台机器人) return;

            try {
                await 平台机器人.sendMessage(群聊ID, 文本);
            } catch (error) {
                logger.warn(
                    `战报推送失败：${平台}:${群聊ID}，${error instanceof Error ? error.message : "未知错误"}`,
                );
            }
        }),
    );
}

export function 组织度分级(比例: number): string {
    if (比例 > 0.7) return "士气高昂";
    if (比例 > 0.4) return "受创";
    if (比例 > 0.1) return "重创";
    return "濒临崩溃";
}

export function HP分级(比例: number): string {
    if (比例 > 0.9) return "轻微损伤";
    if (比例 > 0.6) return "受创";
    if (比例 > 0.3) return "重创";
    return "损失惨重";
}
