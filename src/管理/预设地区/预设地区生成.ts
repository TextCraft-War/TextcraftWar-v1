import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { 赤道格子面积 } from "#/地区";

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

export interface RegionBasicDataItem {
    RegionId: string;
    GridX: number;
    GridY: number;
    TotalPopulation: number;
    isOcean: boolean;
    MeanElevation: number;
    STDElevation: number;
    MaxElevation: number;
    MinElevation: number;
    Water: number;
    Snow: number;
    Grassland: number;
    Bareland: number;
    Forest: number;
    Urban: number;
}

export interface CapacityLimit {
    基础设施上限: number;
    公路容量上限: number;
    机场容量上限: number;
    港口容量上限: number;
    居民区容量上限: number;
    仓库容量上限: number;
}

export interface CapacityBase {
    基础设施: number;
    公路: number;
    机场: number;
    港口: number;
    居民区: number;
    仓库: number;
}

export function 构建进度条(当前: number, 总数: number): string {
    const 长度 = 20;
    const 比例 = 总数 === 0 ? 1 : 当前 / 总数;
    const 已完成 = Math.min(长度, Math.floor(比例 * 长度));
    const 条 = `${"█".repeat(已完成)}${"░".repeat(长度 - 已完成)}`;
    return `[${条}] ${(比例 * 100).toFixed(1)}% (${当前}/${总数})`;
}

export async function 读取地区基础数据(): Promise<RegionBasicDataItem[]> {
    const 文件路径 = join(__dirname, "..", "assets", "RegionBasicData.json");
    const 原始内容 = await readFile(文件路径, "utf-8");
    return JSON.parse(原始内容) as RegionBasicDataItem[];
}

export function 判定地区地形(地区: RegionBasicDataItem): TerrainType {
    const {
        MeanElevation: 平均海拔,
        MaxElevation: 最大海拔,
        MinElevation: 最小海拔,
        STDElevation: 地区崎岖度,
    } = 地区;

    if (地区.isOcean) {
        if (平均海拔 <= -3500 || 最小海拔 <= -5000) return TerrainType.超深海;
        if (平均海拔 <= -2500 || 最小海拔 <= -4000) return TerrainType.深海;
        if (平均海拔 <= -1000 || 最小海拔 <= -2500) return TerrainType.中海;
        return TerrainType.浅海;
    }

    if (平均海拔 >= 3200 || 最大海拔 >= 4600) return TerrainType.高山;
    if (平均海拔 >= 2200 || 最大海拔 >= 3600) return TerrainType.中山;
    if (平均海拔 >= 1300 || 最大海拔 >= 2600) return TerrainType.低山;
    if (地区崎岖度 >= 900) return TerrainType.深丘;
    if (地区崎岖度 >= 450) return TerrainType.浅丘;
    if (平均海拔 >= 850) return TerrainType.高原;
    return TerrainType.平原;
}

function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
}

function 归一化占比(value: number): number {
    if (value <= 0) return 0;
    if (value > 1) return clamp(value / 100, 0, 1);
    return value;
}

const CAPACITY_BASELINE: Partial<Record<TerrainType, CapacityBase>> = {
    [TerrainType.平原]: {
        基础设施: 12_000_000,
        公路: 18_000_000,
        机场: 6_000_000,
        港口: 6_000_000,
        居民区: 20_000_000,
        仓库: 15_000_000,
    },
    [TerrainType.高原]: {
        基础设施: 9_000_000,
        公路: 12_000_000,
        机场: 7_000_000,
        港口: 4_000_000,
        居民区: 12_000_000,
        仓库: 11_000_000,
    },
    [TerrainType.浅丘]: {
        基础设施: 8_000_000,
        公路: 10_000_000,
        机场: 5_000_000,
        港口: 3_000_000,
        居民区: 10_000_000,
        仓库: 9_000_000,
    },
    [TerrainType.深丘]: {
        基础设施: 6_000_000,
        公路: 8_000_000,
        机场: 4_000_000,
        港口: 2_000_000,
        居民区: 8_000_000,
        仓库: 7_000_000,
    },
    [TerrainType.低山]: {
        基础设施: 5_000_000,
        公路: 6_000_000,
        机场: 4_000_000,
        港口: 1_500_000,
        居民区: 6_000_000,
        仓库: 6_000_000,
    },
    [TerrainType.中山]: {
        基础设施: 4_000_000,
        公路: 5_000_000,
        机场: 3_000_000,
        港口: 1_200_000,
        居民区: 5_000_000,
        仓库: 5_000_000,
    },
    [TerrainType.高山]: {
        基础设施: 3_000_000,
        公路: 3_000_000,
        机场: 2_000_000,
        港口: 800_000,
        居民区: 3_000_000,
        仓库: 4_000_000,
    },
};

const DEFAULT_CAPACITY: CapacityBase = {
    基础设施: 0,
    公路: 0,
    机场: 0,
    港口: 0,
    居民区: 0,
    仓库: 0,
};

function 获取容量基线(地形: TerrainType): CapacityBase {
    return CAPACITY_BASELINE[地形] ?? DEFAULT_CAPACITY;
}

function 计算面积系数(面积平方公里: number): number {
    if (面积平方公里 <= 0) return 0;
    return clamp(面积平方公里 / 赤道格子面积, 0.05, 1.2);
}

export function 获取容量上限(
    地区: RegionBasicDataItem,
    地形: TerrainType,
    面积平方公里?: number,
): CapacityLimit {
    if (地区.isOcean) {
        return {
            基础设施上限: 0,
            公路容量上限: 0,
            机场容量上限: 0,
            港口容量上限: 0,
            居民区容量上限: 0,
            仓库容量上限: 0,
        };
    }

    const 基线 = 获取容量基线(地形);
    const 水域占比 = 归一化占比(地区.Water);
    const 草地占比 = 归一化占比(地区.Grassland);
    const 森林占比 = 归一化占比(地区.Forest);
    const 城镇占比 = 归一化占比(地区.Urban);

    const 海拔系数 =
        地区.MeanElevation >= 2500
            ? 0.78
            : 地区.MeanElevation >= 1500
              ? 0.88
              : 地区.MeanElevation >= 800
                ? 0.95
                : 1.05;
    const 崎岖系数 = clamp(1 - 地区.STDElevation / 4500, 0.55, 1.08);
    const 地貌系数 = clamp(0.9 + 草地占比 * 0.18 + 森林占比 * 0.08 + 城镇占比 * 0.15, 0.85, 1.25);
    const 面积系数 = 面积平方公里 != null ? 计算面积系数(面积平方公里) : 1;
    const 综合系数 = 海拔系数 * 崎岖系数 * 地貌系数 * 面积系数;

    const 港口系数 = 水域占比 <= 0 ? 0 : clamp(0.2 + 水域占比 * 1.2, 0.2, 1.2);

    return {
        基础设施上限: Math.round(基线.基础设施 * 综合系数),
        公路容量上限: Math.round(基线.公路 * 综合系数),
        机场容量上限: Math.round(基线.机场 * 综合系数),
        港口容量上限: 水域占比 <= 0 ? 0 : Math.round(基线.港口 * 综合系数 * 港口系数),
        居民区容量上限: Math.round(基线.居民区 * 综合系数),
        仓库容量上限: Math.round(基线.仓库 * 综合系数),
    };
}
