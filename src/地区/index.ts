import type { Context } from "koishi";
import { 批量加载插件 } from "#/共享";
import { 地区查询指令 } from "./地区查询指令.js";
import { 常规建筑指令 } from "./建筑/常规建筑指令.js";
import { 特殊设施指令 } from "./建筑/特殊设施指令.js";
import { 战略查询指令 } from "./战略查询指令.js";
import { 战略设施指令 } from "./战略设施指令.js";
import { 地区权限指令 } from "./权限指令.js";
import { 资源指令 } from "./资源指令.js";
import { 驻扎指令 } from "./驻扎指令.js";

export * from "./地理与坐标.js";
export { 堡垒升级库, 特殊建筑库 } from "./建筑/建筑配置.js";
export * from "./数据表.js";
export { 加载地区相关表 as 加载地形相关表 } from "./数据表.js";
export * from "./权限服务.js";
export * from "./查询与守卫.js";
export type * from "./类型.js";
export { TerrainType } from "./类型.js";

const 地区插件列表 = [
    ...驻扎指令,
    ...地区查询指令,
    ...战略查询指令,
    ...资源指令,
    ...战略设施指令,
    ...地区权限指令,
    ...常规建筑指令,
    ...特殊设施指令,
];

export function 地区指令(ctx: Context) {
    批量加载插件(ctx, 地区插件列表, "地区指令模块");
}
