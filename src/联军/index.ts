import type { Context } from "koishi";
import { 批量加载插件 } from "#/共享";
import { 联军权限与分配指令 } from "./权限与分配指令.js";
import { 每小时联军权力检测 } from "./权限与政体.js";
import { 联军查询指令 } from "./查询指令.js";
import { 联军生命周期指令 } from "./生命周期指令.js";
import { 每日联军资本增量统计 } from "./资本统计.js";

export * from "./数据表.js";
export * from "./权限与政体.js";
export * from "./查询与守卫.js";
export * from "./类型.js";
export * from "./资本统计.js";

const 联军插件列表 = [...联军查询指令, ...联军生命周期指令, ...联军权限与分配指令];

export const 联军服务列表 = [每日联军资本增量统计, 每小时联军权力检测];

export function 联军指令(ctx: Context) {
    批量加载插件(ctx, 联军插件列表, "联军指令模块");
}
