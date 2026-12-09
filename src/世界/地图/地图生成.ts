import * as fs from "node:fs/promises";
import * as path from "node:path";
import type { Context } from "koishi";
import { 渲染地图 } from "./地图渲染.js";

// 构建产物为单文件 bundle（<包根>/lib/index.js），__dirname 的上一级即包根
const CACHE_DIR = path.join(__dirname, "..", "cache");
const FULL_MAP_CACHE = path.join(CACHE_DIR, "full.png");
const LOCAL_MAP_TTL = 30 * 60 * 1000;

async function 读取缓存(filePath: string, ttl?: number): Promise<Buffer | null> {
    try {
        const stat = await fs.stat(filePath);
        if (ttl && Date.now() - stat.mtimeMs > ttl) return null;
        return await fs.readFile(filePath);
    } catch {
        return null;
    }
}

async function 写入缓存(filePath: string, buffer: Buffer): Promise<void> {
    try {
        await fs.writeFile(filePath, buffer);
    } catch (error) {
        console.error(`[MapGenerator] 写入缓存失败 ${filePath}:`, error);
    }
}

async function 清理过期缓存(): Promise<void> {
    try {
        const files = await fs.readdir(CACHE_DIR);
        const now = Date.now();
        for (const file of files) {
            if (!file.startsWith("local_") || !file.endsWith(".png")) continue;
            const filePath = path.join(CACHE_DIR, file);
            const stat = await fs.stat(filePath);
            if (now - stat.mtimeMs > LOCAL_MAP_TTL) {
                await fs.unlink(filePath);
            }
        }
    } catch {
        // ignore
    }
}

export async function GenerateMap(
    ctx: Context,
    options?: { centerGridX: number; centerGridY: number; radius: number },
): Promise<Buffer | null> {
    await fs.mkdir(CACHE_DIR, { recursive: true });

    if (!options) {
        const cached = await 读取缓存(FULL_MAP_CACHE);
        if (cached) return cached;
        const buffer = await 渲染地图(ctx, undefined);
        if (buffer) await 写入缓存(FULL_MAP_CACHE, buffer);
        return buffer;
    }

    const cacheKey = `local_${options.centerGridX}_${options.centerGridY}_${options.radius}.png`;
    const cachePath = path.join(CACHE_DIR, cacheKey);
    const cached = await 读取缓存(cachePath, LOCAL_MAP_TTL);
    if (cached) return cached;

    const buffer = await 渲染地图(ctx, options);
    if (buffer) await 写入缓存(cachePath, buffer);
    return buffer;
}

async function 生成全尺寸地图(ctx: Context) {
    console.info("[MapGenerator] 定时任务：生成全尺寸世界地图...");
    const buffer = await GenerateMap(ctx);
    if (buffer) {
        console.info("[MapGenerator] 世界地图已生成并缓存。");
    } else {
        console.error("[MapGenerator] 定时任务未能生成地图图片。");
    }
}

function 地图生成调度(ctx: Context) {
    ctx.cron("0 * * * *", () => {
        生成全尺寸地图(ctx).catch((error) => {
            ctx.logger("地图生成").error(error);
        });
    });

    ctx.cron("0 */10 * * * *", () => {
        清理过期缓存().catch((error) => {
            ctx.logger("地图缓存清理").error(error);
        });
    });

    ctx.command("生成世界地图", { authority: 4 })
        .alias("生成地图")
        .action(async () => {
            console.info("[MapGenerator] 手动生成世界地图...");
            const buffer = await GenerateMap(ctx);
            if (buffer) {
                return "世界地图已生成并缓存。";
            }
            return "生成地图失败，请检查后台日志。";
        });
}

export const 地图生成服务列表 = [地图生成调度];
