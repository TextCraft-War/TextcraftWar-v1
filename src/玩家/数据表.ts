import type { Context } from "koishi";
import { 装备数量列字段 } from "#/共享";

export function 加载玩家表(ctx: Context) {
    ctx.model.extend(
        "征战玩家表",
        {
            id: { type: "unsigned" },
            uid: { type: "string", length: 255 },
            所在联军: { type: "string", length: 255, initial: null, nullable: true },
            战争保护期: { type: "integer", initial: null, nullable: true },
            曾加入联军列表: { type: "json", initial: [] },
            驻扎地区: { type: "string", length: 255, initial: null, nullable: true },
            上次驻扎日期: { type: "string", nullable: true },
            上次炮击时间: { type: "string", nullable: true },
            小时是否生产: { type: "boolean", initial: false },
            今日是否签到: { type: "boolean", initial: false },
            稳定度: { type: "unsigned", initial: 80 },
            生产次数: { type: "unsigned", initial: 0 },
            工人工资: { type: "unsigned", initial: 0 },
            工人招募限额: { type: "unsigned", initial: 1000 },
            生活资料: { type: "unsigned", initial: 0 },
            生产技术: { type: "unsigned", initial: 10 },
            厂房: { type: "unsigned", initial: 0 },
            工人: { type: "unsigned", initial: 0 },
            地下工人: { type: "unsigned", initial: 0 },
            休假工人: { type: "unsigned", initial: 0 },
            科技等级: { type: "unsigned", initial: 1 },
            科技蓝图: { type: "unsigned", initial: 0 },
            科技池投入: { type: "unsigned", initial: 0 },
            科技池容量: { type: "unsigned", initial: 5000 },
            石油: { type: "unsigned", initial: 0 },
            铝土矿: { type: "unsigned", initial: 0 },
            金属铝: { type: "unsigned", initial: 0 },
            铁矿石: { type: "unsigned", initial: 0 },
            钢铁: { type: "unsigned", initial: 0 },
            铀矿: { type: "unsigned", initial: 0 },
            浓缩铀: { type: "unsigned", initial: 0 },
            钚: { type: "unsigned", initial: 0 },
            生物武器: { type: "unsigned", initial: 0 },
        },
        {
            primary: "id",
            unique: ["uid"],
        },
    );
}

export function 加载玩家战争表(ctx: Context) {
    ctx.model.extend(
        "征战玩家战争表",
        {
            id: { type: "unsigned" },
            uid: { type: "string", length: 255 },
            ...装备数量列字段,
            巡航中的预警机: { type: "unsigned", initial: 0 },
            巡航中的战斗机: { type: "unsigned", initial: 0 },
            地下工厂投入: { type: "unsigned", initial: 0 },
            是否有地下工厂: { type: "boolean", initial: false },
            地下机库投入: { type: "unsigned", initial: 0 },
            是否有地下机库: { type: "boolean", initial: false },
            地下弹药库投入: { type: "unsigned", initial: 0 },
            是否有地下弹药库: { type: "boolean", initial: false },
            地下侦察机: { type: "unsigned", initial: 0 },
            地下战斗机: { type: "unsigned", initial: 0 },
            地下预警机: { type: "unsigned", initial: 0 },
            地下战术轰炸机: { type: "unsigned", initial: 0 },
            地下战略轰炸机: { type: "unsigned", initial: 0 },
            地下隐形轰炸机: { type: "unsigned", initial: 0 },
            地下大型运输机: { type: "unsigned", initial: 0 },
            地下小型运输机: { type: "unsigned", initial: 0 },
            地下火箭弹: { type: "unsigned", initial: 0 },
            地下防空弹药: { type: "unsigned", initial: 0 },
        },
        {
            primary: "id",
            unique: ["uid"],
        },
    );
}

export function 加载玩家配置表(ctx: Context) {
    ctx.model.extend(
        "征战玩家配置表",
        {
            id: { type: "unsigned" },
            uid: { type: "string", length: 255 },
            onebot: { type: "string", length: 255, nullable: true },
            discord: { type: "string", length: 255, nullable: true },
            telegram: { type: "string", length: 255, nullable: true },
            username: { type: "string", length: 255 },
            名称是否审核: { type: "boolean", initial: false },
            上次改名日期: { type: "string", nullable: true },
        },
        {
            primary: "id",
            unique: ["uid"],
            autoInc: true,
        },
    );
}

export const 加载玩家相关表 = [加载玩家表, 加载玩家战争表, 加载玩家配置表];
