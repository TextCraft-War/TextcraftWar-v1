import type { Context } from "koishi";
import { 批量加载插件 } from "#/infrastructure";
import { 侦察 } from "#/interfaces/commands/military/侦察";
import { 任命指挥官, 我的军衔, 授衔, 褫夺军衔 } from "#/interfaces/commands/military/军衔指令";
import { 军队命名 } from "#/interfaces/commands/military/军队命名";
import { 军队列表 } from "#/interfaces/commands/military/查询/军队列表";
import { 军队详情 } from "#/interfaces/commands/military/查询/军队详情";
import { 查看军队 } from "#/interfaces/commands/military/查询/查看军队";
import { 查看战斗 } from "#/interfaces/commands/military/查询/查看战斗";
import { 组建军队, 解散军队 } from "#/interfaces/commands/military/组建军队";
import { 取消死守, 撤退, 死守, 进军 } from "#/interfaces/commands/military/行动指令";
import { 分配装备, 发枪, 扩军, 裁军 } from "#/interfaces/commands/military/补给指令";

const 军事插件列表 = [
    组建军队,
    解散军队,
    军队命名,
    授衔,
    褫夺军衔,
    我的军衔,
    任命指挥官,
    分配装备,
    发枪,
    扩军,
    裁军,
    进军,
    撤退,
    死守,
    取消死守,
    查看军队,
    军队列表,
    军队详情,
    查看战斗,
    侦察,
];

export function 军事指令(ctx: Context) {
    批量加载插件(ctx, 军事插件列表, "军事指令模块");
}
