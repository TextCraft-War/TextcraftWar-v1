import dayjs from "dayjs";
import type { Context } from "koishi";
import { 格式化 } from "#/共享";
import { 取文案, 指令错误转文本 } from "#/共享/i18n";
import { TerrainType } from "#/地区";
import { 玩家检查 } from "#/玩家";
import { 玩家联军检查, 获取联军展示名称, 获取联军操作权限, 获取联军权限等级 } from "#/联军";
import {
    军队解析,
    加载联军名称缓存,
    聚合军队面板,
    计算地貌速度修正,
    计算战场宽度,
    计算攻击地形地貌修正,
} from "./军队与权限.js";
import { 军队状态, 地形攻击修正, 地形速度修正, 战斗状态, 战斗阵营, 组织度警告线 } from "./类型.js";
import { 陆军装备名单 } from "./装备属性表.js";

// ==================== 查询共用辅助 ====================

async function 校验查看他国军队权限(
    ctx: Context,
    session: Parameters<typeof 玩家联军检查>[1],
    军队联军编号: string,
): Promise<string | null> {
    const { uid, 用户资料 } = await 玩家检查(ctx, session);
    if (用户资料.所在联军 === 军队联军编号) {
        return null;
    }
    if (!用户资料.所在联军) {
        return 取文案(session, "textwar.military.army-view.no-coalition");
    }
    const [联军资料] = await ctx.database.get("征战联军表", {
        联军编号: 用户资料.所在联军,
    });
    if (!联军资料) {
        return 取文案(session, "textwar.military.army-view.data-error");
    }
    const 权限等级 = 获取联军权限等级(联军资料, uid);
    const 所需等级 = await 获取联军操作权限(ctx, 用户资料.所在联军, "查看地区军事");
    if (权限等级 < 所需等级) {
        return 取文案(session, "textwar.military.army-view.permission-denied", {
            level: 所需等级,
        });
    }
    return null;
}

async function 获取用户名缓存(
    ctx: Context,
    uid列表: (string | null)[],
): Promise<Map<string, string>> {
    const 缓存 = new Map<string, string>();
    await Promise.all(
        Array.from(new Set(uid列表.filter(Boolean) as string[])).map(async (uid) => {
            const [配置] = await ctx.database.get("征战玩家配置表", {
                uid,
            });
            缓存.set(uid, 配置?.username ?? uid);
        }),
    );
    return 缓存;
}

// ==================== 军队与战斗查询指令 ====================

export function 军队列表(ctx: Context) {
    ctx.command("军队列表 [联军编号:string]").action(async ({ session }, 联军编号) => {
        try {
            const 结果 = await 玩家联军检查(ctx, session);
            const 目标联军编号 = 联军编号?.trim() || 结果.联军编号;

            if (目标联军编号 !== 结果.联军编号) {
                const 所需等级 = await 获取联军操作权限(ctx, 结果.联军编号, "查看地区军事");
                if (结果.权限等级 < 所需等级) {
                    return 取文案(session, "textwar.military.army-list.permission-denied", {
                        level: 所需等级,
                    });
                }
            }

            const [联军资料] = await ctx.database.get("征战联军表", {
                联军编号: 目标联军编号,
            });
            if (!联军资料) {
                return 取文案(session, "textwar.military.army-list.not-found", {
                    id: 目标联军编号,
                });
            }

            const 军队列表 = await ctx.database.get("征战军队表", {
                所属联军编号: 目标联军编号,
            });
            if (军队列表.length === 0) {
                return 取文案(session, "textwar.military.army-list.empty", {
                    name: 获取联军展示名称(联军资料),
                });
            }

            const 用户名缓存 = await 获取用户名缓存(
                ctx,
                军队列表.map((a) => a.指挥官UID),
            );

            const 行 = 军队列表
                .sort((a, b) => a.番号 - b.番号)
                .map((军队) => {
                    const 指挥官 = 军队.指挥官UID
                        ? (用户名缓存.get(军队.指挥官UID) ??
                          取文案(session, "textwar.military.army-view.unknown"))
                        : 取文案(session, "textwar.military.army-view.no-commander");
                    return 取文案(session, "textwar.military.army-list.entry", {
                        id: 军队.id,
                        number: 军队.番号,
                        status: 军队.状态,
                        name: 军队.名称,
                        commander: 指挥官,
                        count: 格式化(军队.士兵数量),
                    });
                });

            return 取文案(session, "textwar.military.army-list.reply", {
                name: 获取联军展示名称(联军资料),
                list: 行.join("\n"),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 查看军队(ctx: Context) {
    ctx.command("查看军队 <编号:number>").action(async ({ session }, 编号) => {
        try {
            const 军队 = await 军队解析(ctx, 编号);
            const 权限拒绝 = await 校验查看他国军队权限(ctx, session, 军队.所属联军编号);
            if (权限拒绝) return 权限拒绝;

            const 面板 = 聚合军队面板(军队);
            const 用户名缓存 = await 获取用户名缓存(ctx, [军队.指挥官UID]);
            const 指挥官 = 军队.指挥官UID
                ? (用户名缓存.get(军队.指挥官UID) ?? 军队.指挥官UID)
                : 取文案(session, "textwar.military.army-view.no-commander");

            const 装备明细 = 陆军装备名单
                .map((名) => {
                    const 持有 = 军队[名] ?? 0;
                    if (持有 <= 0) return null;
                    const 有效 = 面板.有效装备数[名] ?? 0;
                    return 取文案(session, "textwar.military.view-army.entry", {
                        name: 名,
                        owned: 格式化(持有),
                        effective: 格式化(有效),
                    });
                })
                .filter(Boolean)
                .join("\n");

            const 行军信息 =
                (军队.状态 === 军队状态.移动中 || 军队.状态 === 军队状态.撤退中) &&
                军队.目标地区编号
                    ? 取文案(session, "textwar.military.view-army.marching", {
                          target: 军队.目标地区编号,
                          eta: dayjs(军队.预计到达时间).format("MM-DD HH:mm"),
                      })
                    : "";

            const 装备块 = 装备明细
                ? 取文案(session, "textwar.military.view-army.equipment-present", {
                      list: 装备明细,
                  })
                : 取文案(session, "textwar.military.view-army.equipment-empty");

            return 取文案(session, "textwar.military.view-army.reply", {
                id: 军队.id,
                name: 军队.名称,
                number: 军队.番号,
                coalition: 军队.所属联军编号,
                commander: 指挥官,
                status: 军队.状态,
                region: 军队.所在地区编号,
                marching: 行军信息,
                command: 军队.当前命令,
                soldiers: 格式化(军队.士兵数量),
                armed: 格式化(面板.持枪步兵),
                unarmed: 格式化(面板.无枪士兵),
                xp: 格式化(军队.经验值),
                equipment: 装备块,
                soft: 格式化(面板.软攻),
                hard: 格式化(面板.硬攻),
                breakthrough: 格式化(面板.突破),
                defense: 格式化(面板.防御),
                armor: 格式化(面板.装甲),
                pierce: 格式化(面板.穿甲),
                organization: 格式化(面板.组织度),
                organizationPercent: (军队.当前组织度比例 * 100).toFixed(0),
                orgWarning:
                    面板.组织度 < 组织度警告线
                        ? 取文案(session, "textwar.military.view-army.org-warning")
                        : "",
                hp: 格式化(面板.HP),
                hpPercent: (军队.当前HP比例 * 100).toFixed(0),
                width: 格式化(面板.宽度),
                speed: 格式化(面板.速度),
                motorized: 面板.是否摩托化
                    ? 取文案(session, "textwar.military.army-view.motorized")
                    : "",
                armorRate: (面板.硬度 * 100).toFixed(1),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 军队详情(ctx: Context) {
    ctx.command("军队详情 <编号:number>")
        .alias("部队详情")
        .action(async ({ session }, 编号) => {
            try {
                const 军队 = await 军队解析(ctx, 编号);
                const 权限拒绝 = await 校验查看他国军队权限(ctx, session, 军队.所属联军编号);
                if (权限拒绝) return 权限拒绝;

                const 面板 = 聚合军队面板(军队);
                const 用户名缓存 = await 获取用户名缓存(ctx, [军队.指挥官UID]);
                const 指挥官 = 军队.指挥官UID
                    ? (用户名缓存.get(军队.指挥官UID) ?? 军队.指挥官UID)
                    : 取文案(session, "textwar.military.army-view.no-commander");

                const [地区详情] = await ctx.database.get("征战地区表", {
                    地区编号: 军队.所在地区编号,
                });
                let 地形类型: TerrainType = TerrainType.平原;
                if (地区详情?.地区地形) {
                    地形类型 = 地区详情.地区地形 as TerrainType;
                }
                const [地区地形] = await ctx.database.get("征战地区地形表", {
                    地区编号: 军队.所在地区编号,
                });

                const 水域 = 地区地形?.水域 ?? 0;
                const 雪地 = 地区地形?.雪地 ?? 0;
                const 草地 = 地区地形?.草地 ?? 0;
                const 荒地 = 地区地形?.荒地 ?? 0;
                const 森林 = 地区地形?.森林 ?? 0;
                const 城镇 = 地区地形?.城镇 ?? 0;
                const 地貌 = { 水域, 雪地, 草地, 荒地, 森林, 城镇 };

                const 地形攻 = 地形攻击修正[地形类型] ?? 1;
                const 地貌攻 = 计算攻击地形地貌修正(地形类型, 地貌);
                const 地貌速 = 计算地貌速度修正(地貌);
                const 地形速 = 地形速度修正[地形类型] ?? 1;
                const 实际战场宽度 = 计算战场宽度(地形类型, 地貌);

                const 地貌明细 = [
                    取文案(session, "textwar.military.army-detail.terrain-1", {
                        water: 水域.toFixed(2),
                        snow: 雪地.toFixed(2),
                    }),
                    取文案(session, "textwar.military.army-detail.terrain-2", {
                        grass: 草地.toFixed(2),
                        wasteland: 荒地.toFixed(2),
                    }),
                    取文案(session, "textwar.military.army-detail.terrain-3", {
                        forest: 森林.toFixed(2),
                        urban: 城镇.toFixed(2),
                    }),
                ].join("\n");

                const 修正乘100 = (v: number) => `${(v * 100).toFixed(0)}%`;

                const 超宽提示 =
                    面板.宽度 > 实际战场宽度
                        ? 取文案(session, "textwar.military.army-detail.overwide", {
                              over: (面板.宽度 - 实际战场宽度).toFixed(0),
                              penalty: 修正乘100(
                                  Math.min(0.33, (面板.宽度 - 实际战场宽度) / 实际战场宽度),
                              ),
                          })
                        : "";

                const 速度修正行 = 面板.是否摩托化
                    ? 取文案(session, "textwar.military.army-detail.speed-motorized", {
                          base: 修正乘100(1),
                          terrain: 修正乘100(地形速),
                          geo: 修正乘100(地貌速),
                          motor: 修正乘100(12 / 面板.速度),
                          total: 格式化(面板.速度 * 地形速 * 地貌速),
                      })
                    : 取文案(session, "textwar.military.army-detail.speed-infantry", {
                          base: 修正乘100(1),
                          terrain: 修正乘100(地形速),
                          geo: 修正乘100(地貌速),
                          total: 格式化(面板.速度 * 地形速 * 地貌速),
                      });

                return 取文案(session, "textwar.military.army-detail.reply", {
                    id: 军队.id,
                    name: 军队.名称,
                    number: 军队.番号,
                    coalition: 军队.所属联军编号,
                    commander: 指挥官,
                    status: 军队.状态,
                    command: 军队.当前命令,
                    soldiers: 格式化(军队.士兵数量),
                    armed: 格式化(面板.持枪步兵),
                    unarmed: 格式化(面板.无枪士兵),
                    xp: 格式化(军队.经验值),
                    soft: 格式化(面板.软攻),
                    hard: 格式化(面板.硬攻),
                    breakthrough: 格式化(面板.突破),
                    defense: 格式化(面板.防御),
                    armor: 格式化(面板.装甲),
                    pierce: 格式化(面板.穿甲),
                    width: 格式化(面板.宽度),
                    speed: 格式化(面板.速度),
                    motorized: 面板.是否摩托化
                        ? 取文案(session, "textwar.military.army-view.motorized")
                        : "",
                    region: 军队.所在地区编号,
                    terrain: 地形类型,
                    battlefieldWidth: 格式化(实际战场宽度),
                    overwide: 超宽提示,
                    attackBase: 修正乘100(1),
                    attackTerrain: 修正乘100(地形攻),
                    attackGeo: 修正乘100(地貌攻 / 地形攻),
                    attackTotal: 修正乘100(地貌攻),
                    speedMod: 速度修正行,
                    hardness: (面板.硬度 * 100).toFixed(1),
                    organization: 格式化(面板.组织度),
                    terrainDetail: 地貌明细,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 查看战斗(ctx: Context) {
    ctx.command("查看战斗 <地区编号:string>").action(async ({ session }, 地区编号) => {
        try {
            await 玩家检查(ctx, session);
            const 编号 = 地区编号?.trim();
            if (!编号) return 取文案(session, "textwar.military.view-battle.need-region");

            const [战斗] = await ctx.database.get("征战战斗表", {
                地区编号: 编号,
                状态: 战斗状态.进行中,
            });
            if (!战斗) {
                return 取文案(session, "textwar.military.view-battle.no-battle", {
                    region: 编号,
                });
            }

            const 参战军队 = await ctx.database.get("征战军队表", {
                当前战斗编号: 战斗.id,
            });
            const 用户名缓存 = await 获取用户名缓存(
                ctx,
                参战军队.map((a) => a.指挥官UID),
            );
            const 名称缓存 = await 加载联军名称缓存(ctx, [
                战斗.进攻方联军编号,
                战斗.防守方联军编号,
            ]);

            const 格式化一方 = (阵营: string) =>
                参战军队
                    .filter((a) => a.战斗阵营 === 阵营)
                    .map((军队) => {
                        const 指挥官 = 军队.指挥官UID
                            ? (用户名缓存.get(军队.指挥官UID) ??
                              取文案(session, "textwar.military.army-view.unknown"))
                            : 取文案(session, "textwar.military.army-view.no-commander");
                        return 取文案(session, "textwar.military.view-battle.entry", {
                            id: 军队.id,
                            number: 军队.番号,
                            commander: 指挥官,
                            organization: (军队.当前组织度比例 * 100).toFixed(0),
                        });
                    })
                    .join("\n") || 取文案(session, "textwar.military.view-battle.empty-side");

            return 取文案(session, "textwar.military.view-battle.reply", {
                region: 编号,
                rounds: 战斗.回合数,
                startedAt: dayjs(战斗.开始时间).format("MM-DD HH:mm"),
                attacker: 名称缓存.get(战斗.进攻方联军编号)!,
                attackerList: 格式化一方(战斗阵营.进攻),
                defender: 名称缓存.get(战斗.防守方联军编号)!,
                defenderList: 格式化一方(战斗阵营.防守),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export const 军事查询指令 = [军队列表, 查看军队, 军队详情, 查看战斗];
