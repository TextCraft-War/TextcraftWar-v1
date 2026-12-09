import type { Context } from "koishi";
import { 格式化, type 玩家完整资料 } from "#/共享";
import { 更新玩家资料, 玩家检查 } from "./查询与守卫.js";
import type { Player, PlayerWarData } from "./类型.js";

interface 地堡配置 {
    name: string;
    投入字段: keyof PlayerWarData;
    完成字段: keyof PlayerWarData;
    需求生产力: number;
}

const 地堡库: Record<string, 地堡配置> = {
    地下工厂: {
        name: "地下工厂",
        投入字段: "地下工厂投入",
        完成字段: "是否有地下工厂",
        需求生产力: 20000000,
    },
    地下机库: {
        name: "地下机库",
        投入字段: "地下机库投入",
        完成字段: "是否有地下机库",
        需求生产力: 10000000,
    },
    地下弹药库: {
        name: "地下弹药库",
        投入字段: "地下弹药库投入",
        完成字段: "是否有地下弹药库",
        需求生产力: 2000000,
    },
};

interface 物资配置 {
    name: string;
    字段: keyof 玩家完整资料;
    地堡: keyof PlayerWarData;
    地下字段: keyof 玩家完整资料;
}

const 物资库: Record<string, 物资配置> = {
    侦察机: { name: "侦察机", 字段: "侦察机", 地堡: "是否有地下机库", 地下字段: "地下侦察机" },
    战斗机: { name: "战斗机", 字段: "战斗机", 地堡: "是否有地下机库", 地下字段: "地下战斗机" },
    预警机: { name: "预警机", 字段: "预警机", 地堡: "是否有地下机库", 地下字段: "地下预警机" },
    战术轰炸机: {
        name: "战术轰炸机",
        字段: "战术轰炸机",
        地堡: "是否有地下机库",
        地下字段: "地下战术轰炸机",
    },
    战略轰炸机: {
        name: "战略轰炸机",
        字段: "战略轰炸机",
        地堡: "是否有地下机库",
        地下字段: "地下战略轰炸机",
    },
    隐形轰炸机: {
        name: "隐形轰炸机",
        字段: "隐形轰炸机",
        地堡: "是否有地下机库",
        地下字段: "地下隐形轰炸机",
    },
    大型运输机: {
        name: "大型运输机",
        字段: "大型运输机",
        地堡: "是否有地下机库",
        地下字段: "地下大型运输机",
    },
    小型运输机: {
        name: "小型运输机",
        字段: "小型运输机",
        地堡: "是否有地下机库",
        地下字段: "地下小型运输机",
    },
    防空弹药: {
        name: "防空弹药",
        字段: "防空弹药",
        地堡: "是否有地下弹药库",
        地下字段: "地下防空弹药",
    },
    火箭弹: { name: "火箭弹", 字段: "火箭弹", 地堡: "是否有地下弹药库", 地下字段: "地下火箭弹" },
};

export function 修建地堡(ctx: Context) {
    ctx.command("修建地堡 <地堡类型>")
        .alias("建造地堡")
        .action(async ({ session }, 地堡类型) => {
            try {
                const { id, username, 用户资料 } = await 玩家检查(ctx, session);

                if (!地堡类型) {
                    return `====[地堡建设]====
□格式：修建地堡 <类型>
□支持：${Object.keys(地堡库).join("/")}
□地下工厂：2000万生产力
□地下机库：1000万生产力
□地下弹药库：200万生产力`;
                }

                const 配置 = 地堡库[地堡类型];
                if (!配置) {
                    return `地堡类型不存在。支持：${Object.keys(地堡库).join("/")}`;
                }

                if (用户资料.生产次数 <= 0) {
                    return "生产次数不足";
                }

                if (用户资料[配置.完成字段] as boolean) {
                    return `${配置.name}已建造完毕`;
                }

                const 已投入 = 用户资料[配置.投入字段] as number;
                const 当前生产力 = 用户资料.工人 * 用户资料.生产技术;
                const 工资 = 用户资料.工人 * 用户资料.工人工资;

                if (当前生产力 <= 0) {
                    return "生产力为零";
                }

                if (工资 > 用户资料.生活资料) {
                    return "生活资料不足，无法支付工人工资";
                }

                const 剩余投入 = 配置.需求生产力 - 已投入;
                const 实际投入 = Math.min(当前生产力, 剩余投入);
                const 新投入 = 已投入 + 实际投入;
                const 进度百分比 = (新投入 / 配置.需求生产力) * 100;

                const 更新对象: Partial<Player & PlayerWarData> = {
                    [配置.投入字段]: 新投入,
                    生活资料: 用户资料.生活资料 - 工资,
                    生产次数: 用户资料.生产次数 - 1,
                };

                if (新投入 >= 配置.需求生产力) {
                    Object.assign(更新对象, { [配置.完成字段]: true });
                }

                await 更新玩家资料(ctx, id, 更新对象);

                const 完成提示 =
                    新投入 >= 配置.需求生产力 ? "✓已完成" : `${进度百分比.toFixed(2)}%`;

                return `====[地堡建设]====
${username} 同志：
□ 类型：${配置.name}
□ 投入生产力：${格式化(实际投入)}
□ 消耗工资：${格式化(工资)}
□ 累计投入：${格式化(已投入)} → ${格式化(新投入)}
□ 状态：${完成提示}`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

export function 转移地堡物资(ctx: Context) {
    ctx.command("转入地面 <物资> <数量:number>").action(async ({ session }, 物资, 数量) => {
        try {
            const { id, 用户资料 } = await 玩家检查(ctx, session);

            if (!物资 || !数量) {
                return `====[工业生产]====
□格式：转入地面 物资 数量
□示例：转入地面 战斗机 100
□物资：${Object.keys(物资库).join("/")}`;
            }

            if (数量 <= 0 || !Number.isInteger(数量)) {
                return "请输入正确的数量";
            }

            const 配置 = 物资库[物资];
            if (!配置) {
                return `物资不存在。支持：${Object.keys(物资库).join("/")}`;
            }

            const 地下数值 = 用户资料[配置.地下字段] as number;
            if (数量 > 地下数值) {
                return `地下${配置.name}不足！当前：${格式化(地下数值)}`;
            }

            const 地面数值 = 用户资料[配置.字段] as number;

            await 更新玩家资料(ctx, id, {
                [配置.地下字段]: 地下数值 - 数量,
                [配置.字段]: 地面数值 + 数量,
            });

            return `====[工业生产]====
成功转入地面
■ ${配置.name}：${格式化(地面数值)} → ${格式化(地面数值 + 数量)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });

    ctx.command("转入地下 <物资> <数量:number>").action(async ({ session }, 物资, 数量) => {
        try {
            const { id, 用户资料 } = await 玩家检查(ctx, session);

            if (!物资 || !数量) {
                return `====[工业生产]====
□格式：转入地下 物资 数量
□示例：转入地下 战斗机 100
□物资：${Object.keys(物资库).join("/")}`;
            }

            if (数量 <= 0 || !Number.isInteger(数量)) {
                return "请输入正确的数量";
            }

            const 配置 = 物资库[物资];
            if (!配置) {
                return `物资不存在。支持：${Object.keys(物资库).join("/")}`;
            }

            if (!(用户资料[配置.地堡] as boolean)) {
                return "地堡未建造，无法转入";
            }

            const 源数值 = 用户资料[配置.字段] as number;
            if (数量 > 源数值) {
                return `${配置.name}不足！当前：${格式化(源数值)}`;
            }

            const 目标数值 = 用户资料[配置.地下字段] as number;

            await 更新玩家资料(ctx, id, {
                [配置.字段]: 源数值 - 数量,
                [配置.地下字段]: 目标数值 + 数量,
            });

            return `====[工业生产]====
成功转入地下
■ ${配置.name}：${格式化(源数值)} → ${格式化(源数值 - 数量)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的地堡(ctx: Context) {
    ctx.command("我的地堡").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            const 工厂状态 = 用户资料.是否有地下工厂 ? "✓已建造" : "✗未建造";
            const 机库状态 = 用户资料.是否有地下机库 ? "✓已建造" : "✗未建造";
            const 弹药库状态 = 用户资料.是否有地下弹药库 ? "✓已建造" : "✗未建造";

            return `=====[我的地堡]=====
 ${username} 同志：
■ 地下工厂：${工厂状态}
■ 地下机库：${机库状态}
■ 地下弹药库：${弹药库状态}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的地下工厂(ctx: Context) {
    ctx.command("我的地下工厂").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return `====[地下工厂]====
${username} 同志：
■ 地下工人：${格式化(用户资料.地下工人)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的地下机库(ctx: Context) {
    ctx.command("我的地下机库").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return `====[地下机库]====
${username} 同志：
■ 侦察机：${格式化(用户资料.地下侦察机)}
■ 战斗机：${格式化(用户资料.地下战斗机)}
■ 预警机：${格式化(用户资料.地下预警机)}
■ 战术轰：${格式化(用户资料.地下战术轰炸机)}
■ 战略轰：${格式化(用户资料.地下战略轰炸机)}
■ 隐轰：${格式化(用户资料.地下隐形轰炸机)}
■ 大运：${格式化(用户资料.地下大型运输机)}
■ 小运：${格式化(用户资料.地下小型运输机)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的地下弹药库(ctx: Context) {
    ctx.command("我的地下弹药库")
        .alias("我的弹药库")
        .alias("弹药库")
        .action(async ({ session }) => {
            try {
                const { username, 用户资料 } = await 玩家检查(ctx, session);

                return `====[地下弹药库]====
${username} 同志：
■ 地下火箭弹：${格式化(用户资料.地下火箭弹)}
■ 地下防空弹药：${格式化(用户资料.地下防空弹药)}`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

export const 地堡指令 = [
    修建地堡,
    转移地堡物资,
    我的地堡,
    我的地下工厂,
    我的地下机库,
    我的地下弹药库,
];
