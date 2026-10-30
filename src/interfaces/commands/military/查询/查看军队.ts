// 查看军队指令

import dayjs from "dayjs";
import type { Context } from "koishi";
import { 军队状态, 军队解析, 组织度警告线, 聚合军队面板, 陆军装备名单 } from "#ctx/military";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 校验查看他国军队权限, 格式化, 获取用户名缓存 } from "./共用.js";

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

            // 行军/撤退中显示目的地与预计到达时间（原来只显示出发地，行军军队无法追踪）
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
