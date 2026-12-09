import type { Context, Tables } from "koishi";

// ==================== 坐标解析 ====================

export interface 经纬度 {
    longitude: number;
    latitude: number;
}

export interface 栅格坐标 {
    gridX: number;
    gridY: number;
}

export const GRID_WIDTH = 160;
export const GRID_HEIGHT = 80;

const DEG_PER_CELL_X = 360 / GRID_WIDTH;
const DEG_PER_CELL_Y = 180 / GRID_HEIGHT;
export const EARTH_RADIUS_KM = 6371;
export const 赤道格子面积 =
    DEG_PER_CELL_X *
    (Math.PI / 180) *
    EARTH_RADIUS_KM *
    DEG_PER_CELL_Y *
    (Math.PI / 180) *
    EARTH_RADIUS_KM;

export function 解析地区编号(地区编号: string): 栅格坐标 {
    const num = parseInt(地区编号, 10);
    if (Number.isNaN(num) || num < 0) {
        throw new Error(`无效的地区编号：${地区编号}`);
    }
    const gridX = Math.floor(num / 100);
    const gridY = num % 100;
    if (gridX >= GRID_WIDTH || gridY >= GRID_HEIGHT) {
        throw new Error(`无效的地区编号：${地区编号}`);
    }
    return { gridX, gridY };
}

export function 栅格坐标转地区编号(坐标: 栅格坐标): string {
    const { gridX, gridY } = 坐标;
    if (gridX < 0 || gridX >= GRID_WIDTH || gridY < 0 || gridY >= GRID_HEIGHT) {
        throw new Error(`无效的栅格坐标：(${gridX}, ${gridY})`);
    }
    return String(gridX * 100 + gridY).padStart(5, "0");
}

export function 栅格转经纬度(坐标: 栅格坐标): 经纬度 {
    const { gridX, gridY } = 坐标;
    return {
        longitude: -180 + gridX * DEG_PER_CELL_X + DEG_PER_CELL_X / 2,
        latitude: 90 - gridY * DEG_PER_CELL_Y - DEG_PER_CELL_Y / 2,
    };
}

export function 地区编号转经纬度(地区编号: string): 经纬度 {
    return 栅格转经纬度(解析地区编号(地区编号));
}

export interface 栅格边长 {
    东西宽度公里: number;
    南北高度公里: number;
    面积平方公里: number;
}

export function 计算栅格边长(坐标: 栅格坐标): 栅格边长 {
    const { gridY } = 坐标;
    const centerLat = 90 - gridY * DEG_PER_CELL_Y - DEG_PER_CELL_Y / 2;
    const latRad = centerLat * (Math.PI / 180);

    const 南北高度公里 = DEG_PER_CELL_Y * (Math.PI / 180) * EARTH_RADIUS_KM;
    const 东西宽度公里 = DEG_PER_CELL_X * (Math.PI / 180) * EARTH_RADIUS_KM * Math.cos(latRad);

    return {
        东西宽度公里,
        南北高度公里,
        面积平方公里: 东西宽度公里 * 南北高度公里,
    };
}

export function 格式化经纬度(位置: 经纬度): string {
    const latDir = 位置.latitude >= 0 ? "N" : "S";
    const lonDir = 位置.longitude >= 0 ? "E" : "W";
    return `${Math.abs(位置.latitude).toFixed(2)}°${latDir}, ${Math.abs(位置.longitude).toFixed(2)}°${lonDir}`;
}

// ==================== 距离与方向计算 ====================

function toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
}

function haversineDistance(a: 经纬度, b: 经纬度): number {
    const dLat = toRadians(b.latitude - a.latitude);
    const dLon = toRadians(b.longitude - a.longitude);
    const sinDLat = Math.sin(dLat / 2);
    const sinDLon = Math.sin(dLon / 2);
    const h =
        sinDLat * sinDLat +
        Math.cos(toRadians(a.latitude)) * Math.cos(toRadians(b.latitude)) * sinDLon * sinDLon;
    return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function 计算真实距离(地区编号A: string, 地区编号B: string): number {
    const 坐标A = 解析地区编号(地区编号A);
    const 坐标B = 解析地区编号(地区编号B);
    const 位置A = 栅格转经纬度(坐标A);
    const 位置B = 栅格转经纬度(坐标B);
    return haversineDistance(位置A, 位置B);
}

export function 计算栅格经纬度距离(坐标A: 栅格坐标, 坐标B: 栅格坐标): number {
    return haversineDistance(栅格转经纬度(坐标A), 栅格转经纬度(坐标B));
}

export function 切比雪夫网格距离(坐标A: 栅格坐标, 坐标B: 栅格坐标): number {
    return Math.max(Math.abs(坐标A.gridX - 坐标B.gridX), Math.abs(坐标A.gridY - 坐标B.gridY));
}

export function 格式化距离(公里数: number): string {
    if (公里数 >= 10000) return `${(公里数 / 1000).toFixed(0)}k km`;
    if (公里数 >= 1000) return `${(公里数 / 1000).toFixed(1)}k km`;
    return `${公里数.toFixed(0)} km`;
}

export function 计算方向(起点: 栅格坐标, 终点: 栅格坐标): string {
    let dx = 终点.gridX - 起点.gridX;
    const dy = 终点.gridY - 起点.gridY;
    if (dx > GRID_WIDTH / 2) dx -= GRID_WIDTH;
    if (dx < -GRID_WIDTH / 2) dx += GRID_WIDTH;

    const directions: string[] = [];
    if (dy < 0) directions.push("北");
    if (dy > 0) directions.push("南");
    if (dx > 0) directions.push("东");
    if (dx < 0) directions.push("西");

    return directions.join("") || "原地";
}

// ==================== 空间索引与相邻查询 ====================

type 地区地形记录 = Tables["征战地区地形表"];
type 半径内地区项 = { 地区编号: string; 距离: number };

const SPATIAL_KEY_SEP = ",";

function 栅格坐标转键(坐标: 栅格坐标): string {
    return `${坐标.gridX}${SPATIAL_KEY_SEP}${坐标.gridY}`;
}

function 规范化环绕坐标(nx: number, ny: number): 栅格坐标 | undefined {
    if (ny < 0 || ny >= GRID_HEIGHT) return undefined;

    if (nx < 0) nx += GRID_WIDTH;
    if (nx >= GRID_WIDTH) nx -= GRID_WIDTH;

    return { gridX: nx, gridY: ny };
}

class 地区空间索引 {
    private 编号到坐标 = new Map<string, 栅格坐标>();
    private 坐标到编号 = new Map<string, string>();
    private 坐标到地形 = new Map<string, 地区地形记录>();
    private 已初始化 = false;

    get size(): number {
        return this.编号到坐标.size;
    }

    get isReady(): boolean {
        return this.已初始化;
    }

    async 初始化(ctx: Context): Promise<void> {
        if (this.已初始化) return;

        const 所有地形 = await ctx.database.get("征战地区地形表", {});

        for (const 地形 of 所有地形) {
            const 坐标 = 解析地区编号(地形.地区编号);
            this.编号到坐标.set(地形.地区编号, 坐标);
            this.坐标到编号.set(栅格坐标转键(坐标), 地形.地区编号);
            this.坐标到地形.set(栅格坐标转键(坐标), 地形);
        }

        this.已初始化 = true;
    }

    获取坐标(地区编号: string): 栅格坐标 | undefined {
        return this.编号到坐标.get(地区编号);
    }

    获取地区编号(坐标: 栅格坐标): string | undefined {
        return this.坐标到编号.get(栅格坐标转键(坐标));
    }

    获取地形(地区编号: string): 地区地形记录 | undefined {
        const 坐标 = this.编号到坐标.get(地区编号);
        if (!坐标) return undefined;
        return this.坐标到地形.get(栅格坐标转键(坐标));
    }

    获取地形By坐标(坐标: 栅格坐标): 地区地形记录 | undefined {
        return this.坐标到地形.get(栅格坐标转键(坐标));
    }

    获取8方向邻居(地区编号: string): string[] {
        const 坐标 = this.编号到坐标.get(地区编号);
        if (!坐标) return [];

        const 结果: string[] = [];
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                if (dx === 0 && dy === 0) continue;
                const nx = 坐标.gridX + dx;
                const ny = 坐标.gridY + dy;
                if (nx < 0 || nx >= GRID_WIDTH || ny < 0 || ny >= GRID_HEIGHT) continue;
                const 邻居编号 = this.坐标到编号.get(栅格坐标转键({ gridX: nx, gridY: ny }));
                if (邻居编号) 结果.push(邻居编号);
            }
        }
        return 结果;
    }

    获取半径内地区(中心编号: string, 最大公里数: number): 半径内地区项[] {
        const 中心坐标 = this.编号到坐标.get(中心编号);
        if (!中心坐标) return [];

        const 格子跨度 = Math.ceil(最大公里数 / 50) + 1;
        const 结果: 半径内地区项[] = [];

        for (let dx = -格子跨度; dx <= 格子跨度; dx++) {
            for (let dy = -格子跨度; dy <= 格子跨度; dy++) {
                if (dx === 0 && dy === 0) continue;
                this.收集半径内地块(中心坐标, dx, dy, 最大公里数, 结果);
            }
        }

        结果.sort((a, b) => a.距离 - b.距离);
        return 结果;
    }

    private 收集半径内地块(
        中心坐标: 栅格坐标,
        dx: number,
        dy: number,
        最大公里数: number,
        结果: 半径内地区项[],
    ): void {
        const 目标坐标 = 规范化环绕坐标(中心坐标.gridX + dx, 中心坐标.gridY + dy);
        if (!目标坐标) return;

        const 距离 = 计算栅格经纬度距离(中心坐标, 目标坐标);
        if (距离 > 最大公里数) return;

        const 目标编号 = this.坐标到编号.get(栅格坐标转键(目标坐标));
        if (目标编号) {
            结果.push({ 地区编号: 目标编号, 距离 });
        }
    }

    遍历所有坐标(): IterableIterator<[string, 栅格坐标]> {
        return this.编号到坐标.entries();
    }
}

let 全局索引: 地区空间索引 | null = null;

function 获取空间索引(): 地区空间索引 {
    if (!全局索引) {
        全局索引 = new 地区空间索引();
    }
    return 全局索引;
}

export async function 确保空间索引就绪(ctx: Context): Promise<地区空间索引> {
    const 索引 = 获取空间索引();
    if (!索引.isReady) {
        await 索引.初始化(ctx);
    }
    return 索引;
}

export async function 获取相邻地区(
    ctx: Context,
    地区编号: string,
    最大公里数?: number,
): Promise<Array<{ 地区编号: string; 距离: number }>> {
    const 索引 = await 确保空间索引就绪(ctx);

    if (最大公里数 != null) {
        return 索引.获取半径内地区(地区编号, 最大公里数);
    }

    const 直接邻居编号列表 = 索引.获取8方向邻居(地区编号);
    return 直接邻居编号列表.map((编号) => ({
        地区编号: 编号,
        距离: 计算真实距离(地区编号, 编号),
    }));
}
