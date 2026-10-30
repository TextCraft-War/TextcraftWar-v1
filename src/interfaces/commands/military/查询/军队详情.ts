// 军队详情指令
import type { Context } from "koishi";
import {
    军队解析,
    地形攻击修正,
    地形速度修正,
    聚合军队面板,
    计算地貌速度修正,
    计算战场宽度,
    计算攻击地形地貌修正,
} from "#ctx/military";
import { TerrainType } from "#ctx/region";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 校验查看他国军队权限, 格式化, 获取用户名缓存 } from "./共用.js";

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

                // 获取地区地形数据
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

                // 构造地貌数据（nullable fallback）
                const 水域 = 地区地形?.水域 ?? 0;
                const 雪地 = 地区地形?.雪地 ?? 0;
                const 草地 = 地区地形?.草地 ?? 0;
                const 荒地 = 地区地形?.荒地 ?? 0;
                const 森林 = 地区地形?.森林 ?? 0;
                const 城镇 = 地区地形?.城镇 ?? 0;
                const 地貌 = { 水域, 雪地, 草地, 荒地, 森林, 城镇 };

                // 计算地形修正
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
