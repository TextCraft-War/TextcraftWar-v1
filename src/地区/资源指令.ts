import type { Context } from "koishi";
import { TRandom, 格式化 } from "#/共享";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#/共享/i18n";
import { 更新玩家资料, 玩家检查 } from "#/玩家";
import { 更新地区资料, 驻扎检查 } from "./查询与守卫.js";

export function 地区炼钢(ctx: Context) {
    ctx.command("地区炼钢 <数量:number>")
        .alias("地区钢铁生产")
        .action(async ({ session }, 数量) => {
            try {
                const { id, username, 当前驻扎地区, 地区编号, 展示地区名称, 地区资料 } =
                    await 驻扎检查(ctx, session);
                const { 用户资料 } = await 玩家检查(ctx, session);

                if (!数量) {
                    return 取文案(session, "textwar.region.smelt.usage", {
                        name: 展示地区名称,
                        regionId: 地区编号,
                        idle: 格式化(地区资料.空闲的炼钢厂),
                    });
                }

                if (当前驻扎地区 !== 地区编号) {
                    return 取文案(session, "textwar.region.smelt.not-local", {
                        region: 当前驻扎地区 || 取文案(session, "textwar.region.build.no-region"),
                    });
                }

                if (数量 <= 0 || !Number.isInteger(数量)) {
                    return 取文案(session, "textwar.region.smelt.invalid-count");
                }

                if (地区资料.空闲的炼钢厂 <= 0) {
                    return 取文案(session, "textwar.region.smelt.no-facility", {
                        region: 展示地区名称,
                    });
                }

                if (用户资料.铁矿石 < 数量) {
                    return 取文案(session, "textwar.region.smelt.ore-insufficient", {
                        count: 格式化(用户资料.铁矿石),
                    });
                }

                if (用户资料.生产次数 <= 0) {
                    return 取文案(session, "textwar.region.build.no-production-count");
                }

                if (用户资料.工人 < 400) {
                    return 取文案(session, "textwar.region.smelt.workers-short", {
                        minWorkers: 400,
                    });
                }

                if (用户资料.生活资料 < 2000) {
                    return 取文案(session, "textwar.region.smelt.supplies-short", {
                        minSupplies: 2000,
                    });
                }

                const 增加的钢铁 = Math.max(1, Math.floor(数量 * TRandom(0.8, 1, 1, false)));
                const 更新后钢铁 = 用户资料.钢铁 + 增加的钢铁;
                const 更新后铁矿石 = 用户资料.铁矿石 - 数量;
                const 更新后空闲炼钢厂 = Math.max(0, (地区资料.空闲的炼钢厂 ?? 0) - 1);

                await Promise.all([
                    更新玩家资料(ctx, id, {
                        钢铁: 更新后钢铁,
                        铁矿石: 更新后铁矿石,
                        生活资料: 用户资料.生活资料 - 2000,
                        生产次数: 用户资料.生产次数 - 1,
                    }),
                    更新地区资料(ctx, 地区编号, {
                        空闲的炼钢厂: 更新后空闲炼钢厂,
                    }),
                ]);

                return 带横幅回复(session, "textwar.region.smelt.reply", {
                    user: username,
                    name: 展示地区名称,
                    regionId: 地区编号,
                    oldSteel: 格式化(用户资料.钢铁),
                    newSteel: 格式化(更新后钢铁),
                    oldOre: 格式化(用户资料.铁矿石),
                    newOre: 格式化(更新后铁矿石),
                    oldIdle: 格式化(地区资料.空闲的炼钢厂),
                    newIdle: 格式化(更新后空闲炼钢厂),
                    wage: 2000,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 地区电解铝(ctx: Context) {
    ctx.command("地区电解铝 <数量:number>")
        .alias("地区炼铝")
        .action(async ({ session }, 数量) => {
            try {
                const { id, username, 当前驻扎地区, 地区编号, 展示地区名称, 地区资料 } =
                    await 驻扎检查(ctx, session);
                const { 用户资料 } = await 玩家检查(ctx, session);

                if (!数量) {
                    return 取文案(session, "textwar.region.electrolysis.usage", {
                        name: 展示地区名称,
                        regionId: 地区编号,
                        idle: 格式化(地区资料.空闲的电解铝厂),
                    });
                }

                if (当前驻扎地区 !== 地区编号) {
                    return 取文案(session, "textwar.region.electrolysis.not-local", {
                        region: 当前驻扎地区 || 取文案(session, "textwar.region.build.no-region"),
                    });
                }

                if (数量 <= 0 || !Number.isInteger(数量)) {
                    return 取文案(session, "textwar.region.electrolysis.invalid-count");
                }

                if (地区资料.空闲的电解铝厂 <= 0) {
                    return 取文案(session, "textwar.region.electrolysis.no-facility", {
                        region: 展示地区名称,
                    });
                }

                if (用户资料.铝土矿 < 数量) {
                    return 取文案(session, "textwar.region.electrolysis.ore-insufficient", {
                        count: 格式化(用户资料.铝土矿),
                    });
                }

                if (用户资料.生产次数 <= 0) {
                    return 取文案(session, "textwar.region.build.no-production-count");
                }

                if (用户资料.工人 < 400) {
                    return 取文案(session, "textwar.region.electrolysis.workers-short", {
                        minWorkers: 400,
                    });
                }

                if (用户资料.生活资料 < 2000) {
                    return 取文案(session, "textwar.region.electrolysis.supplies-short", {
                        minSupplies: 2000,
                    });
                }

                const 增加的金属铝 = Math.max(1, Math.floor(数量 * TRandom(0.75, 0.9, 1, false)));
                const 更新后金属铝 = 用户资料.金属铝 + 增加的金属铝;
                const 更新后铝土矿 = 用户资料.铝土矿 - 数量;
                const 更新后空闲电解铝厂 = Math.max(0, (地区资料.空闲的电解铝厂 ?? 0) - 1);

                await Promise.all([
                    更新玩家资料(ctx, id, {
                        金属铝: 更新后金属铝,
                        铝土矿: 更新后铝土矿,
                        生活资料: 用户资料.生活资料 - 2000,
                        生产次数: 用户资料.生产次数 - 1,
                    }),
                    更新地区资料(ctx, 地区编号, {
                        空闲的电解铝厂: 更新后空闲电解铝厂,
                    }),
                ]);

                return 带横幅回复(session, "textwar.region.electrolysis.reply", {
                    user: username,
                    name: 展示地区名称,
                    regionId: 地区编号,
                    oldAluminum: 格式化(用户资料.金属铝),
                    newAluminum: 格式化(更新后金属铝),
                    oldBauxite: 格式化(用户资料.铝土矿),
                    newBauxite: 格式化(更新后铝土矿),
                    oldIdle: 格式化(地区资料.空闲的电解铝厂),
                    newIdle: 格式化(更新后空闲电解铝厂),
                    wage: 2000,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export const 资源指令 = [地区炼钢, 地区电解铝];
