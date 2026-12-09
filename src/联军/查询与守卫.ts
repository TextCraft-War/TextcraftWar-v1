import type { Context, Session } from "koishi";
import {
    串行执行,
    会话检查,
    type 玩家联军检查选项,
    type 玩家联军解析结果,
    type 联军权限等级,
    联军键,
} from "#/共享";
import { 抛文案错误 } from "#/共享/i18n";
import { 更新玩家资料, 玩家检查 } from "#/玩家";
import type { CoalitionArmy } from "./类型.js";

// ==================== 名称与查询 ====================

export function 获取联军展示名称(
    联军资料: Pick<CoalitionArmy, "联军名称" | "名称是否审核">,
): string {
    return 联军资料.名称是否审核 ? 联军资料.联军名称 : "***";
}

export async function 联军解析(
    ctx: Context,
    目标联军编号: string,
): Promise<{
    联军编号: string;
    联军资料: CoalitionArmy;
    展示联军名称: string;
}> {
    const 联军编号 = 目标联军编号?.trim();
    if (!联军编号) {
        throw new Error("请指定联军编号，例如：A12345");
    }

    const [联军资料] = await ctx.database.get("征战联军表", { 联军编号 });
    if (!联军资料) {
        throw new Error(`未找到联军：${联军编号}`);
    }

    return {
        联军编号,
        联军资料,
        展示联军名称: 获取联军展示名称(联军资料),
    };
}

export function 获取联军权限等级(联军资料: CoalitionArmy, uid: string): 联军权限等级 {
    if (联军资料.联军元首 === uid || 联军资料.联军总理 === uid) {
        return 4;
    }

    if ((联军资料.联军四级权限成员列表 ?? []).includes(uid)) {
        return 4;
    }

    if ((联军资料.联军三级权限成员列表 ?? []).includes(uid)) {
        return 3;
    }

    if ((联军资料.联军二级权限成员列表 ?? []).includes(uid)) {
        return 2;
    }

    if ((联军资料.联军一级权限成员列表 ?? []).includes(uid)) {
        return 1;
    }

    return 1;
}

// ==================== 联军守卫 ====================

export async function 玩家联军检查(
    ctx: Context,
    session: Session | undefined,
    options?: 玩家联军检查选项,
): Promise<玩家联军解析结果> {
    会话检查(session);

    const 玩家结果 = await 玩家检查(ctx, session);

    const 联军编号 = 玩家结果.用户资料.所在联军;
    if (!联军编号) {
        抛文案错误("textwar.shared.session.not-in-coalition");
    }

    const [联军资料] = await ctx.database.get("征战联军表", { 联军编号 });
    if (!联军资料) {
        抛文案错误("textwar.shared.session.data-missing");
    }

    const 是否必须在成员列表 = options?.是否必须在成员列表 ?? true;
    if (是否必须在成员列表 && !联军资料.联军成员列表?.[玩家结果.uid]) {
        抛文案错误("textwar.shared.session.not-in-member-list");
    }

    const 权限等级 = 获取联军权限等级(联军资料, 玩家结果.uid);
    const 最低权限等级 = options?.最低权限等级;

    if (typeof 最低权限等级 === "number" && 权限等级 < 最低权限等级) {
        抛文案错误("textwar.shared.session.permission-denied", { level: 最低权限等级 });
    }

    return {
        ...玩家结果,
        联军资料,
        联军编号,
        权限等级,
    };
}

// ==================== 联军贡献 ====================

export interface 联军贡献条目 {
    成员UID: string;
    联军贡献: number;
}

export function 获取联军贡献排行数据(联军资料: CoalitionArmy): 联军贡献条目[] {
    return Object.entries(联军资料.联军成员列表 ?? {})
        .map(([成员UID, 成员数据]) => ({
            成员UID,
            联军贡献: 成员数据?.联军贡献 ?? 0,
        }))
        .sort((a, b) => b.联军贡献 - a.联军贡献);
}

export function 获取成员联军贡献(联军资料: CoalitionArmy, uid: string): number {
    return 联军资料.联军成员列表?.[uid]?.联军贡献 ?? 0;
}

export function 获取排除成员后前N贡献总和(
    联军资料: CoalitionArmy,
    排除UID: string,
    数量: number,
): number {
    const 排行数据 = 获取联军贡献排行数据(联军资料)
        .filter((成员) => 成员.成员UID !== 排除UID)
        .slice(0, Math.max(0, 数量));

    return 排行数据.reduce((总和, 成员) => 总和 + 成员.联军贡献, 0);
}

export function 获取排除成员后平均贡献(联军资料: CoalitionArmy, 排除UID: string): number {
    const 其他成员 = 获取联军贡献排行数据(联军资料).filter((成员) => 成员.成员UID !== 排除UID);

    if (其他成员.length === 0) {
        return 0;
    }

    const 总贡献 = 其他成员.reduce((总和, 成员) => 总和 + 成员.联军贡献, 0);
    return 总贡献 / 其他成员.length;
}

/** 累计成员联军贡献（政体动态权力分配与政变门槛的数据来源，以生产利润为口径） */
export async function 累计联军成员贡献(
    ctx: Context,
    联军资料: CoalitionArmy,
    uid: string,
    增量: number,
): Promise<void> {
    const 安全增量 = Math.max(0, Math.floor(增量));
    if (安全增量 <= 0) {
        return;
    }

    // 联军成员列表整列 JSON 读改写：须在联军键内用最新档案合并，防止同联军并发生产互相覆盖
    await 串行执行(联军键(联军资料.联军编号), async () => {
        const [现联军] = await ctx.database.get("征战联军表", {
            联军编号: 联军资料.联军编号,
        });
        const 成员记录 = 现联军?.联军成员列表?.[uid];
        if (!现联军 || !成员记录) {
            return;
        }

        await ctx.database.set(
            "征战联军表",
            { 联军编号: 现联军.联军编号 },
            {
                联军成员列表: {
                    ...现联军.联军成员列表,
                    [uid]: {
                        ...成员记录,
                        联军贡献: (成员记录.联军贡献 ?? 0) + 安全增量,
                    },
                },
            },
        );
    });
}

// ==================== 移除成员 ====================

interface 移除联军成员参数 {
    联军编号: string;
    联军资料: CoalitionArmy;
    目标UID: string;
    目标用户ID: number;
}

export async function 移除联军成员(
    ctx: Context,
    { 联军编号, 联军资料, 目标UID, 目标用户ID }: 移除联军成员参数,
): Promise<void> {
    const 新联军成员列表 = {
        ...(联军资料.联军成员列表 ?? {}),
    };
    delete 新联军成员列表[目标UID];

    const 过滤成员 = (列表: string[] = []) => 列表.filter((成员) => 成员 !== 目标UID);

    const 新联军成员数量 = Object.keys(新联军成员列表).length;

    const 剩余成员UID列表 = Object.keys(新联军成员列表);
    let 新联军总理 = 联军资料.联军总理;

    if (新联军总理 === 目标UID) {
        新联军总理 = 联军资料.联军元首;
    }

    if (!新联军成员列表[新联军总理]) {
        新联军总理 = 剩余成员UID列表[0] ?? "";
    }

    await Promise.all([
        ctx.database.set(
            "征战联军表",
            {
                联军编号,
            },
            {
                联军成员列表: 新联军成员列表,
                联军成员数量: 新联军成员数量,
                联军四级权限成员列表: 过滤成员(联军资料.联军四级权限成员列表),
                联军一级权限成员列表: 过滤成员(联军资料.联军一级权限成员列表),
                联军二级权限成员列表: 过滤成员(联军资料.联军二级权限成员列表),
                联军三级权限成员列表: 过滤成员(联军资料.联军三级权限成员列表),
                联军总理: 新联军总理,
            },
        ),
        更新玩家资料(ctx, 目标用户ID, {
            所在联军: null,
        }),
    ]);

    // 离队清算：删除军衔记录、所辖军队转无主（防止前成员保留指挥权/军衔复活）
    await ctx.database.remove("征战联军军衔表", { 联军编号, 玩家UID: 目标UID });
    const 所辖军队 = await ctx.database.get("征战军队表", {
        所属联军编号: 联军编号,
        指挥官UID: 目标UID,
    });
    await Promise.all(
        所辖军队.map((军队) =>
            ctx.database.set("征战军队表", { id: 军队.id }, { 指挥官UID: null }),
        ),
    );
}
