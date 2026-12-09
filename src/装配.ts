import type { Context } from "koishi";
import {
    ViewMap,
    地图生成服务列表,
    查看版本日志,
    生产统计服务列表,
    重置调度服务列表,
} from "#/世界";
import { 批量加载插件 } from "#/共享";
import { 注册字典 } from "#/共享/i18n";
import { 军事指令, 军事服务列表 } from "#/军事";
import { 地区指令 } from "#/地区";
import { 改名指令 } from "#/改名";
import { 生产指令, 跨端指令 } from "#/玩家";
import { 管理指令列表 } from "#/管理";
import { 联军指令, 联军服务列表 } from "#/联军";

const 基础指令列表 = [查看版本日志, ViewMap, ...改名指令, ...跨端指令];

function 基础指令(ctx: Context) {
    批量加载插件(ctx, 基础指令列表, "基础指令模块");
}

const 指令插件列表 = [基础指令, 联军指令, 生产指令, 地区指令, 军事指令];

export function 文游指令集(ctx: Context) {
    注册字典(ctx);
    批量加载插件(ctx, 指令插件列表, "文游指令集模块");
}

const 服务插件列表 = [
    ...重置调度服务列表,
    ...生产统计服务列表,
    ...联军服务列表,
    ...军事服务列表,
    ...地图生成服务列表,
];

export function 文游服务集(ctx: Context) {
    批量加载插件(ctx, 服务插件列表, "文游服务集模块");
}

export function 文游管理集(ctx: Context) {
    批量加载插件(ctx, 管理指令列表, "文游管理集模块");
}
