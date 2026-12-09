// ==================== 联军基础与政体类型 ====================

/** 联军政体（erasableSyntaxOnly 下用 const 对象 + 同名联合类型替代 enum，成员值即字符串） */
export const 联军政体 = {
    民主制: "民主制",
    威权制: "威权制",
    极权制: "极权制",
} as const;

export type 联军政体 = (typeof 联军政体)[keyof typeof 联军政体];

export interface MemberData {
    联军贡献: number;
    加入时间: string;
}

interface AssignRecord {
    分配者: string;
    接收方: string;
    数量: number;
    时间: string;
}

export interface CoalitionArmy {
    id: number;
    联军编号: string;

    // 联军属性
    联军元首: string;
    联军总理: string;

    联军四级权限成员列表: string[];
    联军三级权限成员列表: string[];
    联军二级权限成员列表: string[];
    联军一级权限成员列表: string[];

    联军政治体制: 联军政体;

    // 联军基础数据
    联军成员数量: number;
    联军成员列表: Record<string, MemberData>;

    联军首都: string;
    联军地区列表: string[];

    // 联军数据
    联军军队: number;
    联军生活资料: number;
    生活资料分配记录: AssignRecord[];

    // 联军宣称数据
    联军宣称人口: number;
    联军宣称兵力: number;

    // 联军状态机
    扩军计划: number | null | undefined;
    当天扩军累计: number;
    联军税率: number;
    当天内资本增量: number;
    三天内资本增量: number;
    七天内资本增量: number;
    资本增量历史记录: number[];

    联军名称: string;
    名称是否审核: boolean;

    建立日期: string;
    上次改名日期: string;
}

// ==================== 联军权限类型 ====================

export type CoalitionPermissionLevel = 1 | 2 | 3 | 4;

export type CoalitionPermissionAction =
    | "成员列表"
    | "地区列表"
    | "贡献排行"
    | "邀请加入联军"
    | "设置联军权限"
    | "移出联军"
    | "我的联军权限"
    | "查看地区军事"
    | "查看地区生物实验室"
    | "查看地区核反应堆"
    | "查看地区离心机组"
    | "设置地区驻扎权限"
    | "分配生活资料"
    | "分配历史记录"
    | "设置税率"
    | "设置扩军计划"
    | "转入联军"
    | "分配军队"
    | "设置地区总督"
    | "设置地区司令"
    | "部署列车炮"
    | "列车炮炮击"
    | "授衔"
    | "任命指挥官";

export interface CoalitionPermission {
    联军编号: string;
    成员列表: CoalitionPermissionLevel;
    地区列表: CoalitionPermissionLevel;
    贡献排行: CoalitionPermissionLevel;
    邀请加入联军: CoalitionPermissionLevel;
    设置联军权限: CoalitionPermissionLevel;
    移出联军: CoalitionPermissionLevel;
    我的联军权限: CoalitionPermissionLevel;
    查看地区军事: CoalitionPermissionLevel;
    查看地区生物实验室: CoalitionPermissionLevel;
    查看地区核反应堆: CoalitionPermissionLevel;
    查看地区离心机组: CoalitionPermissionLevel;
    设置地区驻扎权限: CoalitionPermissionLevel;
    分配生活资料: CoalitionPermissionLevel;
    分配历史记录: CoalitionPermissionLevel;
    设置税率: CoalitionPermissionLevel;
    设置扩军计划: CoalitionPermissionLevel;
    转入联军: CoalitionPermissionLevel;
    分配军队: CoalitionPermissionLevel;
    设置地区总督: CoalitionPermissionLevel;
    设置地区司令: CoalitionPermissionLevel;
    部署列车炮: CoalitionPermissionLevel;
    列车炮炮击: CoalitionPermissionLevel;
    授衔: CoalitionPermissionLevel;
    任命指挥官: CoalitionPermissionLevel;
}

// ==================== 统计与权力动态类型 ====================

export interface 联军生产总值排行项 {
    排名: number;
    联军编号: string;
    展示联军名称: string;
    生产总值: number;
}

export interface 联军生产总值排行推送结果 {
    标题: string;
    排行榜: 联军生产总值排行项[];
    新闻已发送数量: number;
    新闻发送失败数量: number;
}

export interface 联军资本统计执行结果 {
    今天: string;
    是否执行: boolean;
    原因?: string;
    联军数量: number;
    排行榜: 联军生产总值排行项[];
    新闻已发送数量: number;
    新闻发送失败数量: number;
}

export interface 联军权力检测结果 {
    检测联军数量: number;
    更新联军数量: number;
}
