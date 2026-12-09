// ==================== 地区基础类型与地貌 ====================

export const TerrainType = {
    浅海: "浅海",
    中海: "中海",
    深海: "深海",
    超深海: "超深海",
    平原: "平原",
    高原: "高原",
    浅丘: "浅丘",
    深丘: "深丘",
    低山: "低山",
    中山: "中山",
    高山: "高山",
} as const;

export type TerrainType = (typeof TerrainType)[keyof typeof TerrainType];

export interface Region {
    地区编号: string;

    栅格X: number;
    栅格Y: number;

    地区地形: TerrainType;

    控制国家: string;

    地区总督: string;
    允许非联军成员驻扎: boolean;
    允许非联军成员使用机场: boolean;
    允许机场使用战斗机: boolean;

    // 基础设施
    当前总基础设施: number;
    使用的基础设施: number;
    基础设施上限: number;

    当前总公路容量: number;
    使用的公路容量: number;
    公路容量上限: number;

    当前总机场容量: number;
    使用的机场容量: number;
    机场容量上限: number;

    当前总港口容量: number;
    使用的港口容量: number;
    港口容量上限: number;

    当前总居民区容量: number;
    使用的居民区容量: number;
    居民区容量上限: number;

    当前总仓库容量: number;
    使用的仓库容量: number;
    仓库容量上限: number;

    电解铝厂数量: number;
    空闲的电解铝厂: number;

    炼钢厂数量: number;
    空闲的炼钢厂: number;
}

export interface RegionTerra {
    地区编号: string;

    栅格X: number;
    栅格Y: number;

    是否为海洋: boolean;

    东西宽度公里: number;
    南北高度公里: number;
    面积平方公里: number;

    // 地区地形
    平均海拔: number;
    最大海拔: number;
    最小海拔: number;
    地区崎岖度: number;

    // 地区地貌
    水域: number;
    雪地: number;
    草地: number;
    荒地: number;
    森林: number;
    城镇: number;
}

// ==================== 地区战略类型 ====================

/** 所有时间记录都用 YYYY-MM-DD HH:mm */
interface WarRecord {
    发动者: string;
    发动国?: string;
    记录: string;
    时间: string;
}

type Preparation = "浓缩铀" | "钚" | "生物武器";

// 制备（生物武器、化学武器的）记录
interface PrepareRecord {
    制备者: string;

    制备物: Preparation;
    数量: number;

    时间: string;
}

interface BiologyLab {
    是否制备中: boolean;

    建造进度: number;
    建造时间: string;

    日志: PrepareRecord[];
}

interface Centrifuge {
    是否制备中: boolean;

    建造进度: number;
    建造时间: string;

    日志: PrepareRecord[];
}

interface NuclearReactor {
    是否制备中: boolean;

    建造进度: number;
    建造时间: string;

    日志: PrepareRecord[];
}

export interface Warehouse {
    // 资源
    石油: number;
    铝土矿: number;
    金属铝: number;
    铁矿石: number;
    钢铁: number;

    // 军事
    步兵装备: number;
    卡车: number;
    火炮: number;
    火箭炮: number;
    列车炮: number;
    火箭弹: number;
    防空弹药: number;
    轻型航弹: number;
    重型航弹: number;
}

export type Fortress =
    | "一级要塞"
    | "二级要塞"
    | "三级要塞"
    | "四级要塞"
    | "五级要塞"
    | "六级要塞"
    | "七级要塞";

export interface RegionStrategy {
    地区编号: string;

    地区司令: string;

    // 仓储
    地区仓库: Warehouse;

    // 地区军事
    地区驻军: number;
    地区堡垒: Fortress | undefined;

    生物实验室: Record<number, BiologyLab>;

    高速离心级联: Record<number, Centrifuge>;
    核反应堆: Record<number, NuclearReactor>;

    已部署列车炮: number;
    空闲的列车炮: number;

    历史战争: WarRecord[];
}

// ==================== 地区状态与配置 ====================

export interface RegionState {
    地区编号: string;

    // 这里的归属国ID用的是混淆前的自增ID
    地区归属国: number | null;
    是否已分配: boolean;
}

export interface RegionShufflePool {
    id: number;
    地区编号: string;
}

export interface RegionConfig {
    地区编号: string;

    onebot: string;
    discord: string;
    telegram: string;

    地区名称: string;
    名称是否审核: boolean;
    上次改名日期: string;
}
