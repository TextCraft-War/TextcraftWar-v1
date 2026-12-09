import type { Context } from "koishi";
import { 格式化 } from "#/共享";
import { 尝试执行 } from "./后端客户端.js";
import { 尝试发送新闻信号塔通报, type 新闻信号塔发送结果 } from "./联军与新闻通报.js";

export interface 地区刷新事件参数 {
    类型: "refresh";
    刷新工业地区数量: number;
    刷新炼钢空闲数量: number;
    刷新电解铝空闲数量: number;
}

export interface 地区权限变更事件参数 {
    类型: "permission";
    操作类型: "设置总督" | "设置司令";
    玩家名称: string;
    地区名称: string;
    地区编号: string;
    操作者: string;
}

export interface 地区战争事件参数 {
    类型: "war";
    战争类型: "列车炮炮击";
    发起者: string;
    发起地区名称: string;
    发起地区编号: string;
    目标地区名称: string;
    目标地区编号: string;
    投入数量: number;
    破坏概要: string;
}

export type 地区信号塔事件参数 = 地区刷新事件参数 | 地区权限变更事件参数 | 地区战争事件参数;

export type 地区信号塔通报结果 = 新闻信号塔发送结果;

export interface 地区刷新信号塔参数 {
    刷新工业地区数量: number;
    刷新炼钢空闲数量: number;
    刷新电解铝空闲数量: number;
}

function 构建地区刷新事件内容(参数: 地区刷新事件参数): {
    标题: string;
    内容: string;
} {
    return {
        标题: "每小时地区报告",
        内容: [
            "地区刷新已完成：",
            `■ 工业空闲刷新地区：${格式化(参数.刷新工业地区数量)}`,
            `□ 回收空闲炼钢厂：${格式化(参数.刷新炼钢空闲数量)}`,
            `□ 回收空闲电解铝厂：${格式化(参数.刷新电解铝空闲数量)}`,
        ].join("\n"),
    };
}

function 构建地区权限变更事件内容(参数: 地区权限变更事件参数): {
    标题: string;
    内容: string;
} {
    const 权限名称 = 参数.操作类型 === "设置总督" ? "地区总督" : "地区司令";
    const 权限标题 = 参数.操作类型 === "设置总督" ? "地区政务变更" : "地区军事变更";

    return {
        标题: 权限标题,
        内容: `${参数.操作者} 在 ${参数.地区名称}（${参数.地区编号}）任免${权限名称}为 ${参数.玩家名称}`,
    };
}

export function 构建地区事件内容(参数: 地区信号塔事件参数): {
    标题: string;
    内容: string;
} {
    switch (参数.类型) {
        case "refresh":
            return 构建地区刷新事件内容(参数);
        case "permission":
            return 构建地区权限变更事件内容(参数);
        default:
            return {
                标题: "地区事件",
                内容: "发生了一个地区事件",
            };
    }
}

async function 发送地区信号塔通报(
    ctx: Context,
    参数: 地区信号塔事件参数,
): Promise<地区信号塔通报结果> {
    const { 标题, 内容 } = 构建地区事件内容(参数);

    const 发送结果 = await 尝试发送新闻信号塔通报(ctx, {
        标题,
        前缀: "地区信号塔",
        内容,
    });

    if (!发送结果) {
        throw new Error("地区信号塔推送失败");
    }

    return 发送结果;
}

export async function 尝试发送地区信号塔通报(
    ctx: Context,
    参数: 地区信号塔事件参数,
): Promise<地区信号塔通报结果 | null> {
    return 尝试执行(ctx.logger("信号塔:地区"), "地区信号塔", () => 发送地区信号塔通报(ctx, 参数));
}

export async function 尝试发送地区刷新信号塔通报(
    ctx: Context,
    参数: 地区刷新信号塔参数,
): Promise<地区信号塔通报结果 | null> {
    return await 尝试发送地区信号塔通报(ctx, {
        类型: "refresh",
        刷新工业地区数量: 参数.刷新工业地区数量,
        刷新炼钢空闲数量: 参数.刷新炼钢空闲数量,
        刷新电解铝空闲数量: 参数.刷新电解铝空闲数量,
    });
}
