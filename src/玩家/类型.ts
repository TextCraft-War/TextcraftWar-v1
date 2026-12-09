import type { 装备数量列 } from "#/军事";

export interface Player {
    id: number;
    uid: string;
    所在联军: string | null;
    战争保护期: number | null;
    曾加入联军列表: string[];
    驻扎地区: string | null;
    上次驻扎日期: string;
    上次炮击时间: string | null;
    今日是否签到: boolean;
    小时是否生产: boolean;
    稳定度: number;
    生产次数: number;
    工人工资: number;
    工人招募限额: number;
    生活资料: number;
    生产技术: number;
    厂房: number;
    工人: number;
    地下工人: number;
    休假工人: number;
    科技等级: number;
    科技蓝图: number;
    科技池投入: number;
    科技池容量: number;
    石油: number;
    铝土矿: number;
    金属铝: number;
    铁矿石: number;
    钢铁: number;
    铀矿: number;
    浓缩铀: number;
    钚: number;
    生物武器: number;
}

export interface PlayerWarData extends 装备数量列 {
    id: number;
    uid: string;
    巡航中的预警机: number;
    巡航中的战斗机: number;
    地下工厂投入: number;
    是否有地下工厂: boolean;
    地下机库投入: number;
    是否有地下机库: boolean;
    地下弹药库投入: number;
    是否有地下弹药库: boolean;
    地下侦察机: number;
    地下战斗机: number;
    地下预警机: number;
    地下战术轰炸机: number;
    地下战略轰炸机: number;
    地下隐形轰炸机: number;
    地下大型运输机: number;
    地下小型运输机: number;
    地下火箭弹: number;
    地下防空弹药: number;
}

export interface PlayerConfig {
    id: number;
    uid: string;
    onebot: string;
    discord: string;
    telegram: string;
    username: string;
    名称是否审核: boolean;
    上次改名日期: string;
}
