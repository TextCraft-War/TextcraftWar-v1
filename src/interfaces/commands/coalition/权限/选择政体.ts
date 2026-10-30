import type { Context } from "koishi";
import { 尝试发送联军信号塔通报 } from "#ctx/beacon";
import {
    按政体动态分配权限,
    极权制降权到一级,
    玩家联军检查,
    联军政体,
    获取成员联军贡献,
    获取排除成员后前N贡献总和,
    获取排除成员后平均贡献,
    获取政体默认权限配置,
    设置联军权限配置,
} from "#ctx/coalition";
import { 同步元首政体军衔 } from "#ctx/military";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

function 是否有效政体(输入: string): 输入 is 联军政体 {
    return Object.values(联军政体).includes(输入 as 联军政体);
}

const 格式化 = (n: number) =>
    n.toLocaleString("zh-CN", {
        maximumFractionDigits: 2,
    });

export function 选择政体(ctx: Context) {
    ctx.command("选择政体 <政体:string>")
        .alias("设置政体")
        .action(async ({ session }, 政体) => {
            try {
                会话检查(session);
                const { uid, username, 联军资料, 联军编号 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 4,
                    是否必须在成员列表: true,
                });

                const 目标政体 = 政体?.trim();
                if (!目标政体 || !是否有效政体(目标政体)) {
                    return 取文案(session, "textwar.coalition.polity.invalid");
                }

                const 当前政体 = 联军资料.联军政治体制;
                if (当前政体 === 目标政体) {
                    return 取文案(session, "textwar.coalition.polity.already-current", {
                        polity: 目标政体,
                    });
                }

                const 我的贡献 = 获取成员联军贡献(联军资料, uid);

                if (当前政体 === 联军政体.民主制 && 目标政体 === 联军政体.极权制) {
                    const 前六总贡献 = 获取排除成员后前N贡献总和(联军资料, uid, 6);
                    if (我的贡献 <= 前六总贡献) {
                        return 取文案(session, "textwar.coalition.polity.fail-to-totalitarian", {
                            mine: 格式化(我的贡献),
                            top6: 格式化(前六总贡献),
                        });
                    }
                }

                if (当前政体 === 联军政体.民主制 && 目标政体 === 联军政体.威权制) {
                    const 平均贡献 = 获取排除成员后平均贡献(联军资料, uid);
                    if (我的贡献 <= 平均贡献) {
                        return 取文案(session, "textwar.coalition.polity.fail-to-authoritarian", {
                            mine: 格式化(我的贡献),
                            average: 格式化(平均贡献),
                        });
                    }
                }

                const 权限列表更新 =
                    目标政体 === 联军政体.极权制
                        ? 极权制降权到一级(联军资料, uid)
                        : 按政体动态分配权限({
                              ...联军资料,
                              联军政治体制: 目标政体,
                          });

                await Promise.all([
                    ctx.database.set(
                        "征战联军表",
                        {
                            联军编号,
                        },
                        {
                            联军政治体制: 目标政体,
                            ...权限列表更新,
                        },
                    ),
                    设置联军权限配置(ctx, 联军编号, 获取政体默认权限配置(目标政体)),
                ]);

                // 政体联动：元首自动军衔按新政体重算
                await 同步元首政体军衔(ctx, 联军编号);

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.power.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.polity.beacon-content", {
                        user: username,
                        old: 当前政体,
                        new: 目标政体,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.polity.reply", {
                    user: username,
                    polity: 目标政体,
                    code: 联军编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
