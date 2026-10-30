import { type Context, Logger, type Session } from "koishi";
import {
    审核通过改名工单,
    审核驳回改名工单,
    type 改名审核结果,
    解析引用工单编号,
} from "#ctx/naming";
import { 地区职务改名 } from "#ctx/region";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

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

export function 名称审核(ctx: Context) {
    ctx.command("审核通过 [工单编号:text]", {
        authority: 3,
    }).action(async ({ session }, 工单编号) => {
        try {
            const 目标工单编号 = 解析工单编号(session, 工单编号);
            if (!目标工单编号) {
                return 取文案(session, "textwar.admin.audit.name.approve-missing-id");
            }

            const 审核结果 = await 审核通过改名工单(ctx, 目标工单编号);
            // 旧/新名称仅玩家工单携带：联动地区职务名册，其余类型在助手内自行空转
            await 联动地区职务改名(ctx, 审核结果);
            return 审核结果.消息;
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
    ctx.command("审核驳回 [工单编号:text] [原因:text]", {
        authority: 3,
    }).action(async ({ session }, 工单编号, 原因) => {
        try {
            const 目标工单编号 = 解析工单编号(session, 工单编号);
            if (!目标工单编号) {
                return 取文案(session, "textwar.admin.audit.name.reject-missing-id");
            }

            return await 审核驳回改名工单(ctx, 目标工单编号, 原因);
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}
