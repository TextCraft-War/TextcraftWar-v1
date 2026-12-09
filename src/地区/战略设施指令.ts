/** biome-ignore-all lint/suspicious/noExplicitAny: 动态结构与 Koishi 权限校验 */

import dayjs from "dayjs";
import type { Context, Session } from "koishi";
import { 带横幅回复, 格式化 } from "#/共享";
import { 更新玩家资料 } from "#/玩家";
import { 特殊建筑库, type 特殊设施类型 } from "./建筑/建筑配置.js";
import { 地区查询权限检查 } from "./权限服务.js";
import { 更新地区战略资料, 驻扎检查 } from "./查询与守卫.js";

// ==================== 制取配置与共用上下文 ====================

const 制取配置 = {
    浓缩铀: {
        资源消耗: { 铀矿: 100 },
        所需小时: 60,
        产出数量: 1,
    },
    钚: {
        资源消耗: { 浓缩铀: 2 },
        所需小时: 120,
        产出数量: 1,
    },
    生物武器: {
        资源消耗: { 生活资料: 500 },
        所需小时: 45,
        产出数量: 1,
    },
} as const;

export interface 制取物信息 {
    设施类型: 特殊设施类型;
    显示名: string;
    权限动作: "查看地区生物实验室" | "查看地区离心机组" | "查看地区核反应堆";
}

const 制取物设施映射: Record<string, 制取物信息> = {
    生物武器: {
        设施类型: "生物实验室",
        显示名: "生物实验室",
        权限动作: "查看地区生物实验室",
    },
    浓缩铀: {
        设施类型: "高速离心级联",
        显示名: "高速离心级联",
        权限动作: "查看地区离心机组",
    },
    钚: {
        设施类型: "核反应堆",
        显示名: "核反应堆",
        权限动作: "查看地区核反应堆",
    },
};

type 驻扎结果 = Awaited<ReturnType<typeof 驻扎检查>>;

export type 制取上下文 = {
    id: 驻扎结果["id"];
    username: 驻扎结果["username"];
    地区编号: 驻扎结果["地区编号"];
    展示地区名称: 驻扎结果["展示地区名称"];
    用户资料: 驻扎结果["用户资料"];
    设施信息: 制取物信息;
    原始映射: Record<number, any>;
};

async function 解析制取上下文(
    ctx: Context,
    session: Session | undefined,
    制取物: string,
    动作名: string,
): Promise<制取上下文> {
    const 驻扎 = await 驻扎检查(ctx, session);

    if (驻扎.当前驻扎地区 !== 驻扎.地区编号) {
        throw new Error(
            `你当前驻扎在 ${驻扎.当前驻扎地区 || "未驻扎地区"}，仅驻扎在本地区的玩家可${动作名}`,
        );
    }

    const 设施信息 = 制取物设施映射[制取物];
    if (!设施信息) {
        throw new Error(`未知制取物：${制取物}`);
    }

    await 地区查询权限检查(ctx, session, 设施信息.权限动作 as any, 驻扎.地区编号);

    return {
        id: 驻扎.id,
        username: 驻扎.username,
        地区编号: 驻扎.地区编号,
        展示地区名称: 驻扎.展示地区名称,
        用户资料: 驻扎.用户资料,
        设施信息,
        原始映射: (驻扎.地区战略资料[设施信息.设施类型] ?? {}) as Record<number, any>,
    };
}

// ==================== 制取 ====================

function 校验资源充足(用户资料: any, 资源消耗: Record<string, number>): void {
    for (const [key, need] of Object.entries(资源消耗)) {
        const have = 用户资料[key] ?? 0;
        if (have < need) {
            throw new Error(`资源不足：需要 ${key}${格式化(need)}，你拥有 ${格式化(have)}`);
        }
    }
}

function 构建玩家更新(用户资料: any, 资源消耗: Record<string, number>): Record<string, number> {
    const 玩家更新: Record<string, number> = {};
    for (const [key, need] of Object.entries(资源消耗)) {
        玩家更新[key] = 用户资料[key] - need;
    }
    return 玩家更新;
}

function 选择制取建筑(
    映射: Record<number, any>,
    建筑编号: number | undefined,
    生产力需求: number,
    显示名: string,
): { 编号: number } {
    if (Number.isFinite(Number(建筑编号))) {
        const 编号 = Math.max(1, Math.floor(Number(建筑编号) || 1));
        if (!映射[编号]) {
            throw new Error(
                `建筑#${编号} 不存在，该地区${显示名}编号为：${Object.keys(映射)
                    .sort((a, b) => Number(a) - Number(b))
                    .join("、")}`,
            );
        }
        if (映射[编号].建造进度 < 生产力需求) {
            throw new Error(`建筑#${编号} 尚未建造完成，无法制取`);
        }
        if (映射[编号].是否制备中) {
            throw new Error(`建筑#${编号} 正在制取中，请选择空闲建筑`);
        }
        return { 编号 };
    }

    const 空闲已建成 = Object.entries(映射).find(
        ([, v]) => !v?.是否制备中 && v?.建造进度 >= 生产力需求,
    );
    if (!空闲已建成) {
        throw new Error(`该地区没有已建成且空闲的${显示名}，无法制取`);
    }
    return { 编号: Number(空闲已建成[0]) };
}

export function 制取地区资源(ctx: Context) {
    ctx.command("制取 <制取物:string> [建筑编号:number]")
        .alias("开始制取")
        .alias("制备")
        .action(async ({ session }, 制取物输入, 建筑编号) => {
            try {
                const 制取物 = 制取物输入?.trim();
                if (!制取物 || !(制取物 in 制取配置)) {
                    throw new Error(`未知制取物，请选择：${Object.keys(制取配置).join("、")}`);
                }

                const 上下文 = await 解析制取上下文(ctx, session, 制取物, "发起制取");
                const { id, username, 地区编号, 展示地区名称, 用户资料, 设施信息, 原始映射 } =
                    上下文;

                const 生产力需求 = 特殊建筑库[设施信息.设施类型].生产力需求;
                if (Object.keys(原始映射).length === 0) {
                    throw new Error(`该地区暂无${设施信息.显示名}，请先修建`);
                }

                const 同类设施 = Object.entries(原始映射).map(([编号, 数据]) => ({
                    建筑编号: Number(编号),
                    ...(数据 as any),
                }));

                const 玩家制取中的 = 同类设施.find((设施) => {
                    const 最近日志 = (设施.日志 ?? []).slice(-1)[0];
                    return 设施.是否制备中 && 最近日志?.制备者 === username;
                });

                if (玩家制取中的) {
                    throw new Error(
                        `你正在${设施信息.显示名}#${玩家制取中的.建筑编号}制取中，请先完成当前制取`,
                    );
                }

                const 映射: Record<number, any> = { ...原始映射 };
                const 选择结果 = 选择制取建筑(映射, 建筑编号, 生产力需求, 设施信息.显示名);
                const 目标编号 = 选择结果.编号;

                const 设施 = 映射[目标编号];

                const cfg = (制取配置 as any)[制取物];
                const 资源消耗: Record<string, number> = cfg.资源消耗 ?? {};

                校验资源充足(用户资料, 资源消耗);

                const 玩家更新 = 构建玩家更新(用户资料, 资源消耗);

                // 标记制备中并写入日志
                const 时间 = dayjs().format("YYYY-MM-DD HH:mm");

                const 日志项 = {
                    制备者: username,
                    制备物: 制取物,
                    数量: cfg.产出数量,
                    时间,
                };

                映射[目标编号] = {
                    ...设施,
                    是否制备中: true,
                    建造时间: 时间,
                    日志: [...(设施?.日志 ?? []), 日志项],
                };

                await Promise.all([
                    更新玩家资料(ctx, id, 玩家更新 as any),
                    更新地区战略资料(ctx, 地区编号, {
                        [设施信息.设施类型]: 映射,
                    } as any),
                ]);

                return 带横幅回复(`${username} 同志：
■ 地区：${展示地区名称}（${地区编号}）
■ 建筑目标：#${目标编号}
■ 制取目标：${制取物} x${格式化(cfg.产出数量)}
■ 消耗：${Object.entries(资源消耗)
                    .map(([k, v]) => `${k}${格式化(v)}`)
                    .join("、")}
■ 制取开始时间：${时间}
■ 预计需要：${格式化(cfg.所需小时)} 小时`);
            } catch (error) {
                return (error as Error).message;
            }
        });
}

// ==================== 提取 ====================

function 定位提取建筑(映射: Record<number, any>, 建筑编号: number | undefined): number | null {
    if (Number.isFinite(Number(建筑编号))) {
        return Math.max(1, Math.floor(Number(建筑编号) || 1));
    }
    const 找到 = Object.entries(映射).find(([, v]) => v?.是否制备中);
    return 找到 ? Number(找到[0]) : null;
}

export function 提取地区制取产物(ctx: Context) {
    ctx.command("提取 <制取物:string> [建筑编号:number]")
        .alias("提取产物")
        .action(async ({ session }, 制取物, 建筑编号) => {
            try {
                const 上下文 = await 解析制取上下文(ctx, session, 制取物 ?? "", "提取制取产物");
                const { id, username, 地区编号, 展示地区名称, 用户资料, 设施信息, 原始映射 } =
                    上下文;

                const 映射: Record<number, any> = { ...原始映射 };

                const 目标编号 = 定位提取建筑(映射, 建筑编号);
                if (!目标编号) {
                    throw new Error(
                        "未找到正在制备的目标建筑，请指定建筑编号或等待制备完成后再提取",
                    );
                }

                const 设施 = 映射[目标编号];
                if (!设施) {
                    throw new Error(`建筑#${目标编号} 未找到`);
                }
                if (!设施.是否制备中) {
                    throw new Error(`建筑#${目标编号} 当前未在制备中`);
                }
                if (!设施.建造时间) {
                    throw new Error(`建筑#${目标编号} 的制备时间记录缺失，无法判断是否完成`);
                }

                const cfg = (制取配置 as any)[制取物];
                if (!cfg) {
                    throw new Error(`未知制取物：${制取物}`);
                }

                const 开始时间 = dayjs(设施.建造时间, "YYYY-MM-DD HH:mm");
                const 现在 = dayjs();
                const 已过小时 = 现在.diff(开始时间, "hour");

                if (已过小时 < (cfg.所需小时 ?? 0)) {
                    const 尚需 = (cfg.所需小时 ?? 0) - 已过小时;
                    throw new Error(`制取尚未完成，还需约 ${尚需} 小时（已过 ${已过小时} 小时）`);
                }

                const 产出数量 = cfg.产出数量 ?? 1;
                const 玩家更新: Record<string, number> = {};
                玩家更新[制取物] = ((用户资料 as any)[制取物] ?? 0) + 产出数量;

                映射[目标编号] = {
                    ...设施,
                    是否制备中: false,
                    建造时间: 设施.建造时间 ?? "",
                    日志: [
                        ...(设施?.日志 ?? []),
                        {
                            完成者: username,
                            制备物: 制取物,
                            数量: 产出数量,
                            时间: 现在.format("YYYY-MM-DD HH:mm"),
                        },
                    ],
                };

                await Promise.all([
                    更新玩家资料(ctx, id, 玩家更新 as any),
                    更新地区战略资料(ctx, 地区编号, {
                        [设施信息.设施类型]: 映射,
                    } as any),
                ]);

                return 带横幅回复(`${username} 同志：
■ 地区：${展示地区名称}（${地区编号}）
■ 建筑：#${目标编号}
■ 成果：${制取物} x${格式化(产出数量)}
■ 完成时间：${现在.format("YYYY-MM-DD HH:mm")}`);
            } catch (error) {
                return (error as Error).message;
            }
        });
}

export const 战略设施指令 = [制取地区资源, 提取地区制取产物];
