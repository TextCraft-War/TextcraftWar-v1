import type { Context, Session } from "koishi";
import { Logger } from "koishi";
import { 会话检查, 用户检查 } from "#/共享";
import { 玩家检查 } from "#/玩家";
import {
    GRID_HEIGHT,
    GRID_WIDTH,
    type 栅格坐标,
    栅格坐标转地区编号,
    解析地区编号,
} from "./地理与坐标.js";
import type { Region, RegionConfig, RegionState, RegionStrategy, RegionTerra } from "./类型.js";

const logger = new Logger("地区数据更新");

// ==================== 名称与查询 ====================

export function 获取地区展示名称(
    地区配置资料: Pick<RegionConfig, "地区名称" | "名称是否审核">,
): string {
    return 地区配置资料.名称是否审核 ? 地区配置资料.地区名称 : "***";
}

export interface 地区解析结果 {
    地区编号: string;
    地区资料: Region;
    地区地形资料: RegionTerra;
    地区状态资料: RegionState;
    地区配置资料: RegionConfig;
    地区战略资料: RegionStrategy;
    展示地区名称: string;
}

export interface 地区基础解析结果 {
    地区编号: string;
    地区资料: Region;
    展示地区名称: string;
}

export async function 地区解析(
    ctx: Context,
    目标地区编号: string,
    session?: Session,
): Promise<地区解析结果> {
    const 输入值 = 目标地区编号?.trim();
    if (!输入值) {
        throw new Error("请指定地区编号");
    }

    let 地区编号 = 输入值;
    const [按编号地区资料] = await ctx.database.get("征战地区表", {
        地区编号: 输入值,
    });

    if (!按编号地区资料 && session) {
        用户检查(session);
        const platform = session.platform;
        const [绑定配置] = await ctx.database.get("征战地区配置表", {
            [platform]: 输入值,
        });
        if (绑定配置?.地区编号) {
            地区编号 = 绑定配置.地区编号;
        }
    }

    const 已知地区资料 = 地区编号 === 输入值 ? 按编号地区资料 : undefined;

    const [地区资料, 地区地形资料, 地区状态资料, 地区配置资料, 地区战略资料] = await Promise.all([
        已知地区资料
            ? Promise.resolve(已知地区资料)
            : ctx.database.get("征战地区表", { 地区编号 }).then(([data]) => data),
        ctx.database.get("征战地区地形表", { 地区编号 }).then(([data]) => data),
        ctx.database.get("征战地区状态机", { 地区编号 }).then(([data]) => data),
        ctx.database.get("征战地区配置表", { 地区编号 }).then(([data]) => data),
        ctx.database.get("征战地区战略表", { 地区编号 }).then(([data]) => data),
    ]);

    if (!地区资料) {
        throw new Error(`未找到地区：${输入值}`);
    }

    if (!地区地形资料 || !地区状态资料 || !地区配置资料 || !地区战略资料) {
        throw new Error(`数据异常：地区 ${地区编号} 的地形/状态/配置/战略数据缺失，请联系管理员`);
    }

    return {
        地区编号,
        地区资料,
        地区地形资料,
        地区状态资料,
        地区配置资料,
        地区战略资料,
        展示地区名称: 获取地区展示名称(地区配置资料),
    };
}

async function 地区基础解析(
    ctx: Context,
    目标地区编号: string,
    session?: Session,
): Promise<地区基础解析结果> {
    const 输入值 = 目标地区编号?.trim();
    if (!输入值) {
        throw new Error("请指定地区编号");
    }

    let 地区编号 = 输入值;
    const [按编号地区资料] = await ctx.database.get("征战地区表", {
        地区编号: 输入值,
    });

    if (!按编号地区资料 && session) {
        用户检查(session);
        const platform = session.platform;
        const [绑定配置] = await ctx.database.get("征战地区配置表", {
            [platform]: 输入值,
        });
        if (绑定配置?.地区编号) {
            地区编号 = 绑定配置.地区编号;
        }
    }

    const 地区资料 = 按编号地区资料
        ? 按编号地区资料
        : (await ctx.database.get("征战地区表", { 地区编号 }))[0];

    if (!地区资料) {
        throw new Error(`未找到地区：${输入值}`);
    }

    return {
        地区编号,
        地区资料,
        展示地区名称: 地区编号,
    };
}

export async function 当前地区解析(
    ctx: Context,
    session: Session | undefined,
    轻量模式: true,
): Promise<地区基础解析结果>;
export async function 当前地区解析(
    ctx: Context,
    session: Session | undefined,
    轻量模式?: false,
): Promise<地区解析结果>;
export async function 当前地区解析(
    ctx: Context,
    session: Session | undefined,
    轻量模式?: boolean,
): Promise<地区解析结果 | 地区基础解析结果> {
    会话检查(session);
    用户检查(session);
    const platform = session.platform;
    const 群聊id = session?.guildId?.trim();

    if (!群聊id) {
        throw new Error("请在群聊中使用该指令");
    }

    const 地区配置列表 = await ctx.database.get("征战地区配置表", {
        [platform]: 群聊id,
    });

    const 绑定地区编号列表 = Array.from(
        new Set(地区配置列表.map((配置) => 配置.地区编号).filter(Boolean)),
    );

    if (!绑定地区编号列表.length) {
        throw new Error("本群尚未绑定地区，请先发送：绑定地区 地区编号");
    }

    if (绑定地区编号列表.length > 1) {
        throw new Error(
            `本群绑定数据异常：检测到多个地区绑定（${绑定地区编号列表.join(
                "、",
            )}），请联系管理员处理`,
        );
    }

    if (轻量模式) {
        return 地区基础解析(ctx, 绑定地区编号列表[0]!);
    }

    return 地区解析(ctx, 绑定地区编号列表[0]!);
}

// ==================== 驻扎守卫 ====================

export interface 驻扎检查结果 extends 地区解析结果 {
    id: number;
    uid: string;
    username: string;
    用户资料: Awaited<ReturnType<typeof 玩家检查>>["用户资料"];
    当前驻扎地区: string | null;
}

export async function 驻扎检查(
    ctx: Context,
    session: Session | undefined,
    地区编号参数?: string,
): Promise<驻扎检查结果> {
    const { id, uid, username, 用户资料 } = await 玩家检查(ctx, session);

    const 规范地区编号 = 地区编号参数?.trim();
    const 地区结果 = 规范地区编号
        ? await 地区解析(ctx, 规范地区编号, session)
        : ((await 当前地区解析(ctx, session)) as 地区解析结果);

    const 是否允许非联军成员驻扎 = 地区结果.地区资料.允许非联军成员驻扎 ?? true;
    const 地区控制国 = 地区结果.地区资料.控制国家?.trim();

    if (!是否允许非联军成员驻扎 && !用户资料.所在联军) {
        throw new Error("该地区当前不允许未加入联军的玩家驻扎");
    }

    if (地区控制国 && 用户资料.所在联军) {
        if (用户资料.所在联军 !== 地区控制国) {
            throw new Error(`你所在联军 ${用户资料.所在联军} 不是该地区的控制国家，无法驻扎此地区`);
        }
    }

    return {
        ...地区结果,
        id,
        uid,
        username,
        用户资料,
        当前驻扎地区: 用户资料.驻扎地区 ?? null,
    };
}

// ==================== 地区数据更新与职务联动 ====================

export async function 更新地区资料(
    ctx: Context,
    地区编号: string,
    更新数据: Partial<Region>,
): Promise<void> {
    const 地区更新: Record<string, unknown> = {};

    for (const [键, 值] of Object.entries(更新数据 as Record<string, unknown>)) {
        if (键 !== "地区编号") {
            地区更新[键] = 值;
        }
    }

    if (!Object.keys(地区更新).length) {
        return;
    }

    await ctx.database.set(
        "征战地区表",
        { 地区编号 },
        // biome-ignore lint/suspicious/noExplicitAny: 不好做静态类型
        地区更新 as any,
    );
}

export async function 更新地区战略资料(
    ctx: Context,
    地区编号: string,
    更新数据: Partial<RegionStrategy>,
): Promise<void> {
    logger.debug(`[更新开始] 地区: ${地区编号}, 更新数据:`, 更新数据);

    const 战略更新: Record<string, unknown> = {};

    for (const [键, 值] of Object.entries(更新数据 as Record<string, unknown>)) {
        if (键 !== "地区编号") {
            战略更新[键] = 值;
        }
    }

    logger.debug(`[准备更新] 地区: ${地区编号}, 更新字段:`, 战略更新);

    if (!Object.keys(战略更新).length) {
        logger.warn(`[更新跳过] 地区: ${地区编号}, 没有有效的更新字段`);
        return;
    }

    await ctx.database.set(
        "征战地区战略表",
        { 地区编号 },
        // biome-ignore lint/suspicious/noExplicitAny: 不好做静态类型
        战略更新 as any,
    );

    logger.info(`[更新完成] 地区: ${地区编号}, 更新字段数: ${Object.keys(战略更新).length}`);
}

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

// ==================== 地区分配 ====================

const CLUSTER_RADIUS = 5;

function 规范化环绕坐标(nx: number, ny: number): 栅格坐标 | null {
    if (ny < 0 || ny >= GRID_HEIGHT) return null;

    if (nx < 0) nx += GRID_WIDTH;
    if (nx >= GRID_WIDTH) nx -= GRID_WIDTH;

    return { gridX: nx, gridY: ny };
}

function 收集单格邻近编号(gridX: number, gridY: number, 候选编号集合: Set<string>): void {
    for (let dx = -CLUSTER_RADIUS; dx <= CLUSTER_RADIUS; dx++) {
        for (let dy = -CLUSTER_RADIUS; dy <= CLUSTER_RADIUS; dy++) {
            if (dx === 0 && dy === 0) continue;

            const 邻近坐标 = 规范化环绕坐标(gridX + dx, gridY + dy);
            if (邻近坐标) 候选编号集合.add(栅格坐标转地区编号(邻近坐标));
        }
    }
}

function 收集邻近候选编号(已有地区编号列表: string[]): Set<string> {
    const 候选编号集合 = new Set<string>();

    for (const 编号 of 已有地区编号列表) {
        const { gridX, gridY } = 解析地区编号(编号);
        收集单格邻近编号(gridX, gridY, 候选编号集合);
    }

    return 候选编号集合;
}

async function 过滤未分配陆地编号(ctx: Context, 候选编号列表: string[]): Promise<string[]> {
    if (候选编号列表.length === 0) return [];

    const 陆地候选 = await ctx.database.get(
        "征战地区地形表",
        {
            地区编号: { $in: 候选编号列表 },
            是否为海洋: false,
        },
        ["地区编号"],
    );

    const 陆地候选编号 = 陆地候选.map((r) => r.地区编号);
    if (陆地候选编号.length === 0) return [];

    const 未分配记录 = await ctx.database.get(
        "征战地区状态机",
        {
            地区编号: { $in: 陆地候选编号 },
            是否已分配: false,
        },
        ["地区编号"],
    );

    return 未分配记录.map((r) => r.地区编号);
}

async function 查找聚类候选(ctx: Context, 已有地区编号列表: string[]): Promise<string[]> {
    const 候选编号集合 = 收集邻近候选编号(已有地区编号列表);

    for (const 编号 of 已有地区编号列表) {
        候选编号集合.delete(编号);
    }

    return 过滤未分配陆地编号(ctx, Array.from(候选编号集合));
}

async function 盖章(ctx: Context, id: number, 联军编号: string, 目标编号: string) {
    await Promise.all([
        ctx.database.set(
            "征战地区状态机",
            { 地区编号: 目标编号 },
            { 地区归属国: id, 是否已分配: true },
        ),
        ctx.database.set("征战地区表", { 地区编号: 目标编号 }, { 控制国家: 联军编号 }),
    ]);
}

export async function 分配坐标逻辑(ctx: Context, id: number, 联军编号: string) {
    const 已有地区列表 = await ctx.database.get("征战地区表", { 控制国家: 联军编号 }, ["地区编号"]);

    if (已有地区列表.length > 0) {
        const 候选列表 = await 查找聚类候选(
            ctx,
            已有地区列表.map((r) => r.地区编号),
        );

        if (候选列表.length > 0) {
            const 目标编号 = 候选列表[Math.floor(Math.random() * 候选列表.length)]!;
            await 盖章(ctx, id, 联军编号, 目标编号);
            return 目标编号;
        }
    }

    const [全局配置] = await ctx.database.get("征战服务表", {
        id: "GLOBAL",
    });
    const 当前指针 = 全局配置?.当前地区洗牌指针 ?? 0;

    let 目标编号: string | undefined;

    const 已遍历池 = await ctx.database.get("征战地区洗牌池", { id: { $lt: 当前指针 } }, [
        "地区编号",
    ]);
    const 已遍历编号 = 已遍历池.map((记录) => 记录.地区编号);

    if (已遍历编号.length > 0) {
        const [回收地] = await ctx.database.get(
            "征战地区状态机",
            {
                地区编号: { $in: 已遍历编号 },
                是否已分配: false,
            },
            { limit: 1 },
        );

        if (回收地) 目标编号 = 回收地.地区编号;
    }

    if (!目标编号) {
        const [新地区] = await ctx.database.get("征战地区洗牌池", {
            id: 当前指针,
        });
        if (!新地区) return "所有地区已领完！";

        目标编号 = 新地区.地区编号;

        await ctx.database.set("征战服务表", { id: "GLOBAL" }, { 当前地区洗牌指针: 当前指针 + 1 });
    }

    await 盖章(ctx, id, 联军编号, 目标编号);
    return 目标编号;
}

// ==================== 建造资源与轮次计算 ====================

function 计算资源可执行轮次(
    玩家资源: Record<string, number>,
    资源需求: Record<string, number> | undefined,
): number {
    if (!资源需求) return Number.MAX_SAFE_INTEGER;

    let 最大轮次 = Number.MAX_SAFE_INTEGER;

    for (const [资源类型, 单轮消耗] of Object.entries(资源需求)) {
        if (单轮消耗 <= 0) continue;
        const 当前库存 = 玩家资源[资源类型] ?? 0;
        最大轮次 = Math.min(最大轮次, Math.floor(当前库存 / 单轮消耗));
    }

    return 最大轮次;
}

export function 计算资源总消耗(
    资源需求: Record<string, number> | undefined,
    轮次: number,
): Record<string, number> {
    if (!资源需求 || 轮次 <= 0) return {};

    const 消耗: Record<string, number> = {};
    for (const [资源类型, 单轮消耗] of Object.entries(资源需求)) {
        消耗[资源类型] = 单轮消耗 * 轮次;
    }
    return 消耗;
}

export function 计算最大可执行轮次(参数: {
    请求轮次: number;
    玩家生产次数: number;
    单轮工资: number;
    当前生活资料: number;
    玩家资源: Record<string, number>;
    资源需求?: Record<string, number>;
}): number {
    const { 请求轮次, 玩家生产次数, 单轮工资, 当前生活资料, 玩家资源, 资源需求 } = 参数;

    // 工资轮次限制
    const 可负担工资轮次 =
        单轮工资 > 0 ? Math.floor(当前生活资料 / 单轮工资) : Number.MAX_SAFE_INTEGER;

    // 资源轮次限制
    const 可负担资源轮次 = 计算资源可执行轮次(玩家资源, 资源需求);

    // 综合所有限制
    return Math.min(请求轮次, 玩家生产次数, 可负担工资轮次, 可负担资源轮次);
}
