import type { Context, Session } from "koishi";
import Sqids from "sqids";
import type { 装备名 } from "#/军事";
import { 获取运行时配置 } from "#/配置";
import type { Service, 支持平台 } from "./类型.js";

/** 数字格式化：全项目统一使用 zh-CN 千分位显示 */
export const 格式化 = (n: number) => n.toLocaleString("zh-CN");

// --- 三角分布随机数 ---

export function TRandom(min: number, mode: number, max: number, round: boolean = true): number {
    if (min > mode || mode > max) {
        throw new Error("参数错误：必须满足 min ≤ mode ≤ max");
    }
    if (min === max) return min;

    const u = Math.random();
    const c = (mode - min) / (max - min);

    let result: number;

    if (u <= c) {
        result = min + Math.sqrt(u * (max - min) * (mode - min));
    } else {
        result = max - Math.sqrt((1 - u) * (max - min) * (max - mode));
    }

    return round ? Math.round(result) : result;
}

// --- Sqids 短码 ---

type Sqids类别 = "register" | "coalition";

function 创建Sqids实例(类别: Sqids类别): Sqids {
    const 配置 = 获取运行时配置().sqids[类别];
    return new Sqids({
        alphabet: 配置.alphabet,
        minLength: 配置.minLength,
        blocklist: new Set(配置.blocklist),
    });
}

export function 获取注册Sqids(): Sqids {
    return 创建Sqids实例("register");
}

export function 获取联军Sqids(): Sqids {
    return 创建Sqids实例("coalition");
}

// --- 插件批量加载 ---

type 可加载插件 = Parameters<Context["plugin"]>[0];

export function 批量加载插件(ctx: Context, 插件列表: 可加载插件[], 模块名: string) {
    const logger = ctx.logger(模块名);
    const 插件总数 = 插件列表.length;

    logger.info(`开始加载，预计 ${插件总数} 个插件`);

    let 成功计数 = 0;
    let 失败计数 = 0;

    for (let i = 0; i < 插件总数; i++) {
        const 插件 = 插件列表[i]!;
        const 插件名 =
            (
                插件 as {
                    name?: string;
                }
            ).name || `未命名插件-${i}`;
        const startTime = Date.now();

        try {
            ctx.plugin(插件);
            const costTime = Date.now() - startTime;
            logger.success(`[${i + 1}/${插件总数}] ${插件名} 加载完毕 (${costTime}ms)`);
            成功计数++;
        } catch (error) {
            失败计数++;
            logger.error(`[${i + 1}/${插件总数}] ${插件名} 加载失败！`);
            logger.error(error as Error);
        }
    }

    if (失败计数 === 0) {
        logger.info(`加载完成，共 ${成功计数} 个。`);
    } else {
        logger.warn(`加载结束。成功: ${成功计数}, 失败: ${失败计数}`);
    }
}

// --- 服务表记录初始化 ---

type 服务记录默认字段 = Partial<
    Pick<
        Service,
        "上次重置签到日期" | "上次全服统计日期" | "上次联军资本统计日期" | "当前地区洗牌指针"
    >
>;

export async function 确保服务记录(ctx: Context, 默认字段: 服务记录默认字段 = {}) {
    await ctx.database.upsert(
        "征战服务表",
        [
            {
                id: "service",
                ...默认字段,
            },
        ],
        ["id"],
    );
}

// --- 装备数量列字段定义 ---

type 数量字段 = {
    type: "unsigned";
    initial: number;
};

const 逐装备声明 = (名单: readonly 装备名[]): Record<装备名, 数量字段> =>
    Object.fromEntries(名单.map((名) => [名, { type: "unsigned", initial: 0 }])) as Record<
        装备名,
        数量字段
    >;

/** 27 个装备数量列字段（展开进 ctx.model.extend 的字段映射） */
export const 装备数量列字段: Record<装备名, 数量字段> = 逐装备声明([
    // 陆军
    "步兵装备",
    "卡车",
    "两栖坦克",
    "轻型坦克",
    "中型坦克",
    "重型坦克",
    "现代坦克",
    "装甲运兵车",
    "两栖装甲运兵车",
    "坦克歼击车",
    "自行防空车",
    "野战炮",
    "火炮",
    "火箭炮",
    "列车炮",
    // 空军（第一阶段预留，不参与结算）
    "侦察机",
    "战斗机",
    "预警机",
    "战术轰炸机",
    "战略轰炸机",
    "隐形轰炸机",
    "大型运输机",
    "小型运输机",
    // 弹药（第一阶段预留，不参与结算）
    "火箭弹",
    "防空弹药",
    "轻型航弹",
    "重型航弹",
]);

// --- 会话与用户校验 ---

const 支持平台列表: 支持平台[] = ["onebot", "discord", "telegram"];

function 是否支持平台(platform: string | undefined): platform is 支持平台 {
    return typeof platform === "string" && 支持平台列表.some((item) => item === platform);
}

export function 会话检查(session: Session | undefined): asserts session is Session {
    if (!session) {
        throw new Error("无法获取会话信息");
    }
}

export function 用户检查(session: Session | undefined): asserts session is Session {
    会话检查(session);

    if (!是否支持平台(session.platform)) {
        throw new Error("无法获取平台信息/或平台不受支持");
    }

    if (!session.userId) {
        throw new Error("无法获取用户信息");
    }
}

// --- 进程内按键串行化 ---
// 锁获取顺序约定（防死锁）：army -> player -> coalition / global / region，禁止反序嵌套。

const 队尾 = new Map<string, Promise<void>>();

export function 串行执行<T>(键: string, 任务: () => Promise<T>): Promise<T> {
    const 前驱 = 队尾.get(键) ?? Promise.resolve();
    const 结果 = 前驱.then(任务);
    const 新尾 = 结果.then(
        () => {},
        () => {},
    );
    队尾.set(键, 新尾);
    void 新尾.then(() => {
        if (队尾.get(键) === 新尾) {
            队尾.delete(键);
        }
    });
    return 结果;
}

export const 玩家键 = (uid: string): string => `player:${uid}`;
export const 联军键 = (联军编号: string): string => `coalition:${联军编号}`;
export const 军队键 = (军队编号: number): string => `army:${军队编号}`;
export const 地区键 = (地区编号: string): string => `region:${地区编号}`;
export const 全球数据键 = (): string => "global:global";

export const 文游横幅 = "====[征战文游]====";

/** 标准回复格式：横幅 + 正文 */
export function 带横幅回复(正文: string): string {
    return `${文游横幅}\n${正文}`;
}
