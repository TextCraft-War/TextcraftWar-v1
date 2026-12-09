import type { Context } from "koishi";
import { 取文案, 带横幅回复, 指令错误转文本 } from "#/共享/i18n";
import { 地区解析, 当前地区解析 } from "#/地区";
import { 玩家检查 } from "#/玩家";
import { 玩家联军检查 } from "#/联军";
import { 创建改名审核工单, 校验名称文本, 检查名称是否重复, 检查改名冷却 } from "./工单服务.js";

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

export function 修改联军名称(ctx: Context) {
    ctx.command("修改联军名称 <新名称:string>")
        .alias("联军改名")
        .action(async ({ session }, 新名称) => {
            try {
                const { id, uid, username, 联军编号, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 4,
                    是否必须在成员列表: true,
                });

                const 改名冷却提示 = 检查改名冷却(联军资料.上次改名日期, "联军");
                if (改名冷却提示) {
                    return 改名冷却提示;
                }

                const 规范名称 = 新名称?.trim() ?? "";
                const 校验结果 = 校验名称文本(规范名称, "联军");
                if (校验结果) {
                    return 校验结果;
                }

                const 重名类型 = await 检查名称是否重复(ctx, 规范名称, {
                    排除联军编号: 联军编号,
                });
                if (重名类型) {
                    return 取文案(session, "textwar.common.rename.duplicate", {
                        type: 重名类型,
                    });
                }

                const { 工单编号 } = await 创建改名审核工单(ctx, {
                    类型: "联军",
                    新名称: 规范名称,
                    申请人ID: id,
                    申请人UID: uid,
                    申请人名称: username,
                    联军编号,
                });

                return 带横幅回复(session, "textwar.common.rename.coalition.reply", {
                    user: username,
                    code: 联军编号,
                    order: 工单编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 修改地区名称(ctx: Context) {
    ctx.command("修改地区名称 <新名称:string> [地区编号:string]")
        .alias("地区命名")
        .alias("地区改名")
        .alias("城市改名")
        .alias("城市命名")
        .alias("修改城市名称")
        .action(async ({ session }, 新名称, 地区编号参数) => {
            try {
                const { id, uid, username, 联军资料 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 4,
                    是否必须在成员列表: true,
                });

                const 规范地区编号 = 地区编号参数?.trim();
                const { 地区编号, 地区配置资料 } = 规范地区编号
                    ? await 地区解析(ctx, 规范地区编号)
                    : await 当前地区解析(ctx, session);

                if (!联军资料.联军地区列表.includes(地区编号)) {
                    return 取文案(session, "textwar.common.rename.region.not-owned");
                }

                const 改名冷却提示 = 检查改名冷却(地区配置资料.上次改名日期, "地区");
                if (改名冷却提示) {
                    return 改名冷却提示;
                }

                const 规范名称 = 新名称?.trim() ?? "";
                const 校验结果 = 校验名称文本(规范名称, "地区");
                if (校验结果) {
                    return 校验结果;
                }

                const { 工单编号 } = await 创建改名审核工单(ctx, {
                    类型: "地区",
                    新名称: 规范名称,
                    申请人ID: id,
                    申请人UID: uid,
                    申请人名称: username,
                    地区编号,
                });

                return 带横幅回复(session, "textwar.common.rename.region.reply", {
                    user: username,
                    regionId: 地区编号,
                    name: 地区配置资料.地区名称 || "***",
                    order: 工单编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export const 改名指令 = [修改玩家名称, 修改联军名称, 修改地区名称];
