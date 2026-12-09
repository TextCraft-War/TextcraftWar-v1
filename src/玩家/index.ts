import type { Context } from "koishi";
import { 批量加载插件 } from "#/共享";
import { 军事查询指令 } from "./军事查询指令.js";
import { 地堡指令 } from "./地堡指令.js";
import { 工人指令 } from "./工人指令.js";
import { 注册, 签到 } from "./注册与签到指令.js";
import { 玩家查询指令 } from "./玩家查询指令.js";
import { 军事生产 } from "./生产/军事生产指令.js";
import { 民用生产指令 } from "./生产/民用生产指令.js";
import { 科技指令 } from "./科技指令.js";
import { 资源指令 } from "./资源开采指令.js";
import { 跨端指令 } from "./跨端指令.js";

export * from "./数据表.js";
export * from "./查询与守卫.js";
export { type 物品属性, 物品属性名, 物品库 } from "./生产/军事生产物品库.js";
export type * from "./类型.js";
export { 跨端指令 } from "./跨端指令.js";

const 玩家生产插件列表 = [
    签到,
    注册,
    ...玩家查询指令,
    ...军事查询指令,
    ...工人指令,
    ...民用生产指令,
    军事生产,
    ...科技指令,
    ...资源指令,
    ...地堡指令,
];

export function 生产指令(ctx: Context) {
    批量加载插件(ctx, 玩家生产插件列表, "生产指令模块");
}

export const 玩家指令 = [生产指令, ...跨端指令];
