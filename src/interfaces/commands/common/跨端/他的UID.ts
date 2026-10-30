import type { Context } from "koishi";
import { 目标解析 } from "#/interfaces/commands/common/target";
import { 取文案, 指令错误转文本 } from "#shared/i18n";

export function 他的UID(ctx: Context) {
    ctx.command("他的UID <目标:string>")
        .alias("查看他的UID")
        .alias("他的唯一标识符")
        .alias("他的编号")
        .action(async ({ session }, 目标) => {
            try {
                const { 目标用户名, 目标用户资料 } = await 目标解析(ctx, session, 目标);

                return 取文案(session, "textwar.common.cross-platform.his-uid.reply", {
                    user: 目标用户名,
                    uid: 目标用户资料.uid,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}
