import type { Context } from "koishi";
import { 创建改名审核工单, 校验名称文本, 检查名称是否重复, 检查改名冷却 } from "#ctx/naming";
import { 玩家检查 } from "#ctx/player";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#shared/i18n";

export function 修改玩家名称(ctx: Context) {
    ctx.command("修改玩家名称 <新名称:string>")
        .alias("改名")
        .action(async ({ session }, 新名称) => {
            try {
                const { id, uid, username, 用户配置 } = await 玩家检查(ctx, session);

                const 改名冷却提示 = 检查改名冷却(用户配置.上次改名日期, "玩家");
                if (改名冷却提示) {
                    return 改名冷却提示;
                }

                const 规范名称 = 新名称?.trim() ?? "";
                const 校验结果 = 校验名称文本(规范名称, "玩家");
                if (校验结果) {
                    return 校验结果;
                }

                const 重名类型 = await 检查名称是否重复(ctx, 规范名称, {
                    排除玩家ID: id,
                });
                if (重名类型) {
                    return 取文案(session, "textwar.common.rename.duplicate", {
                        type: 重名类型,
                    });
                }

                const { 工单编号 } = await 创建改名审核工单(ctx, {
                    类型: "玩家",
                    新名称: 规范名称,
                    申请人ID: id,
                    申请人UID: uid,
                    申请人名称: username,
                    玩家ID: id,
                });

                return 带横幅回复(session, "textwar.common.rename.player.reply", {
                    user: username,
                    order: 工单编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
