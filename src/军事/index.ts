import type { Context } from "koishi";
import { 批量加载插件 } from "#/共享";
import { 军队管理指令 } from "./军队管理指令.js";
import { 军事战斗调度 } from "./战报与调度.js";
import { 军事查询指令 } from "./查询指令.js";
import { 补给与行动指令 } from "./补给与行动指令.js";

export * from "./军衔系统.js";
export * from "./军队与权限.js";
export * from "./工作流/组建与解散.js";
export * from "./工作流/补给与行动.js";
export * from "./战报与调度.js";
export * from "./数据表.js";
export * from "./类型.js";
export * from "./行军与移动.js";
export * from "./装备属性表.js";

const 军事插件列表 = [...军队管理指令, ...补给与行动指令, ...军事查询指令];

export const 军事服务列表 = [军事战斗调度];

export function 军事指令(ctx: Context) {
    批量加载插件(ctx, 军事插件列表, "军事指令模块");
}
