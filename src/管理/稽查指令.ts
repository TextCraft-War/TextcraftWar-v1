import { type Context, Logger, type Session } from "koishi";
import { 格式化, 目标联军解析, 目标解析 } from "#/共享";
import { 地区职务改名 } from "#/地区";
import { 审核通过改名工单, 审核驳回改名工单, type 改名审核结果, 解析引用工单编号 } from "#/改名";

const logger = new Logger("名称审核");

function 获取引用文本(session: Session | undefined): string | undefined {
    const quote = (
        session as Session & {
            quote?: {
                content?: string;
            };
        }
    )?.quote;
    return quote?.content;
}

function 解析工单编号(session: Session | undefined, 工单编号?: number | string): number | null {
    if (typeof 工单编号 === "number") {
        if (Number.isInteger(工单编号) && 工单编号 > 0) {
            return 工单编号;
        }
    }

    if (typeof 工单编号 === "string") {
        const 文本编号 = Number(工单编号.trim());
        if (Number.isInteger(文本编号) && 文本编号 > 0) {
            return 文本编号;
        }
    }

    const 引用文本 = 获取引用文本(session);
    return 解析引用工单编号(引用文本);
}

/** 玩家改名通过后联动地区职务名册：总督/司令按名判权，不同步会让旧名被冒名占用后越权 */
async function 联动地区职务改名(ctx: Context, 审核结果: 改名审核结果): Promise<void> {
    const { 旧名称, 新名称 } = 审核结果;
    if (!旧名称 || !新名称 || 旧名称 === 新名称) return;

    try {
        await 地区职务改名(ctx, 旧名称, 新名称);
    } catch (error) {
        logger.warn(`改名联动地区职务失败（${旧名称} → ${新名称}）：${(error as Error).message}`);
    }
}

export function 查看联军名称(ctx: Context) {
    ctx.command("查看联军名称 <目标>", {
        authority: 2,
    }).action(async ({ session }, 目标) => {
        try {
            const { 联军资料 } = await 目标联军解析(ctx, session, 目标);

            return `联军名称: ${联军资料.联军名称}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 他的全部资料(ctx: Context) {
    ctx.command("他的全部资料 <目标>", {
        authority: 3,
    }).action(async ({ session }, 目标) => {
        try {
            const { 目标用户名, 目标用户资料 } = await 目标解析(ctx, session, 目标);

            return `${目标用户名} 的全部资料:
■ 生活资料：${格式化(目标用户资料.生活资料)}
■ 科技/生产技术：${目标用户资料.科技等级}/${目标用户资料.生产技术}
■ 工人/地下/休假：${格式化(目标用户资料.工人)}/${格式化(目标用户资料.地下工人)}/${格式化(目标用户资料.休假工人)}
■ 石油：${格式化(目标用户资料.石油)}
■ 钢铁：${格式化(目标用户资料.钢铁)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 名称审核(ctx: Context) {
    ctx.command("审核通过 [工单编号:text]", {
        authority: 3,
    }).action(async ({ session }, 工单编号) => {
        try {
            const 目标工单编号 = 解析工单编号(session, 工单编号);
            if (!目标工单编号) {
                return "请提供工单编号，或引用改名工单消息后发送【审核通过】";
            }

            const 审核结果 = await 审核通过改名工单(ctx, 目标工单编号);
            await 联动地区职务改名(ctx, 审核结果);
            return 审核结果.消息;
        } catch (error) {
            return (error as Error).message;
        }
    });
    ctx.command("审核驳回 [工单编号:text] [原因:text]", {
        authority: 3,
    }).action(async ({ session }, 工单编号, 原因) => {
        try {
            const 目标工单编号 = 解析工单编号(session, 工单编号);
            if (!目标工单编号) {
                return "请提供工单编号，或引用改名工单消息后发送【审核驳回】";
            }

            return await 审核驳回改名工单(ctx, 目标工单编号, 原因);
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export const 稽查指令 = [查看联军名称, 他的全部资料, 名称审核];
