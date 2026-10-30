import dayjs from "dayjs";
import type { Context } from "koishi";
import { 玩家联军检查 } from "#ctx/coalition";
import { 下达命令工作流, 军队命令, 军队解析, 进军工作流 } from "#ctx/military";
import { 取文案, 指令错误转文本 } from "#shared/i18n";
import { 会话检查 } from "#shared/session";

export function 进军(ctx: Context) {
    ctx.command("进军 <编号:number> <地区编号:string>")
        .alias("军队进军")
        .alias("行军")
        .action(async ({ session }, 编号, 地区编号) => {
            try {
                会话检查(session);
                const 结果 = await 玩家联军检查(ctx, session);
                const 军队 = await 军队解析(ctx, 编号);
                if (军队.所属联军编号 !== 结果.联军编号) {
                    return 取文案(session, "textwar.military.action.not-own-army");
                }

                const { 行军分钟数, 预计到达时间 } = await 进军工作流(
                    ctx,
                    军队,
                    地区编号 ?? "",
                    结果.uid,
                );

                const 时长文本 =
                    行军分钟数 >= 60
                        ? 取文案(session, "textwar.military.action.move.duration-hours", {
                              hours: Math.floor(行军分钟数 / 60),
                              minutes: Math.round(行军分钟数 % 60),
                          })
                        : 取文案(session, "textwar.military.action.move.duration-minutes", {
                              minutes: Math.ceil(行军分钟数),
                          });

                return 取文案(session, "textwar.military.action.move.reply", {
                    id: 军队.id,
                    name: 军队.名称,
                    region: 地区编号,
                    duration: 时长文本,
                    eta: dayjs(预计到达时间).format("MM-DD HH:mm"),
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

/** 战斗命令成功提示键：注册战斗命令 的提示文案参数（指令名仍是标识符实参） */
type 战斗命令提示键 =
    | "textwar.military.action.order.retreat-accepted"
    | "textwar.military.action.order.hold-accepted"
    | "textwar.military.action.order.cancel-accepted";

function 注册战斗命令(ctx: Context, 指令名: string, 命令: 军队命令, 提示键: 战斗命令提示键) {
    ctx.command(`${指令名} <编号:number>`).action(async ({ session }, 编号) => {
        try {
            会话检查(session);
            const 结果 = await 玩家联军检查(ctx, session);
            const 军队 = await 军队解析(ctx, 编号);
            if (军队.所属联军编号 !== 结果.联军编号) {
                return 取文案(session, "textwar.military.action.not-own-army");
            }

            await 下达命令工作流(ctx, 军队, 命令, 结果.uid);
            return 取文案(session, "textwar.military.action.order.reply", {
                id: 军队.id,
                name: 军队.名称,
                result: 取文案(session, 提示键),
            });
        } catch (error) {
            return 指令错误转文本(session, error);
        }
    });
}

export function 撤退(ctx: Context) {
    注册战斗命令(ctx, "撤退", 军队命令.撤退, "textwar.military.action.order.retreat-accepted");
}

export function 死守(ctx: Context) {
    注册战斗命令(ctx, "死守", 军队命令.死守, "textwar.military.action.order.hold-accepted");
}

export function 取消死守(ctx: Context) {
    注册战斗命令(ctx, "取消死守", 军队命令.正常, "textwar.military.action.order.cancel-accepted");
}
