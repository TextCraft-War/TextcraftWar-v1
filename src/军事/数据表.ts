import type { Context } from "koishi";
import { 装备数量列字段 } from "#/共享";
import { 军队命令, 军队状态, 战斗状态 } from "./类型.js";

/**
 * 军队表：id 即全局编号（自增纯数字，指令指定用）
 * 27 种装备数量列镜像玩家战争表风格逐列声明，属性面板现算不落库
 */
export function 加载军队表(ctx: Context) {
    ctx.model.extend(
        "征战军队表",
        {
            id: {
                type: "unsigned",
            },
            番号: {
                type: "unsigned",
            },
            名称: {
                type: "string",
                length: 255,
            },
            名称是否审核: {
                type: "boolean",
                initial: false,
            },
            所属联军编号: {
                type: "string",
                length: 255,
            },
            指挥官UID: {
                type: "string",
                length: 255,
                nullable: true,
                initial: null,
            },

            士兵数量: {
                type: "unsigned",
                initial: 0,
            },
            经验值: {
                type: "double",
                initial: 0,
            },

            // 状态机
            状态: {
                type: "string",
                length: 32,
                initial: 军队状态.驻扎,
            },
            所在地区编号: {
                type: "string",
                length: 255,
            },
            目标地区编号: {
                type: "string",
                length: 255,
                nullable: true,
                initial: null,
            },
            预计到达时间: {
                type: "string",
                length: 255,
                nullable: true,
                initial: null,
            },

            // 战斗状态（0~1 比例，上限由面板聚合得出）
            当前组织度比例: {
                type: "double",
                initial: 1,
            },
            当前HP比例: {
                type: "double",
                initial: 1,
            },

            // 命令优先级
            当前命令: {
                type: "string",
                length: 32,
                initial: 军队命令.正常,
            },
            命令下达者军衔: {
                type: "unsigned",
                initial: 0,
            },

            // 参战指针
            当前战斗编号: {
                type: "unsigned",
                nullable: true,
                initial: null,
            },
            战斗阵营: {
                type: "string",
                length: 32,
                nullable: true,
                initial: null,
            },

            // 27 种装备数量列（陆军/空军/弹药，与玩家战争表共享字段定义）
            ...装备数量列字段,

            建立日期: {
                type: "string",
                length: 255,
                initial: "",
            },
            驻扎日期: {
                type: "string",
                length: 255,
                nullable: true,
                initial: null,
            },
        },
        {
            primary: "id",
            autoInc: true,
        },
    );
}

/** 战斗表：参与关系不落参与表，由 Army.当前战斗编号 + Army.战斗阵营 反查 */
export function 加载战斗表(ctx: Context) {
    ctx.model.extend(
        "征战战斗表",
        {
            id: {
                type: "unsigned",
            },
            地区编号: {
                type: "string",
                length: 255,
            },
            进攻方联军编号: {
                type: "string",
                length: 255,
            },
            防守方联军编号: {
                type: "string",
                length: 255,
            },
            回合数: {
                type: "unsigned",
                initial: 0,
            },
            状态: {
                type: "string",
                length: 32,
                initial: 战斗状态.进行中,
            },
            开始时间: {
                type: "string",
                length: 255,
            },
            结束时间: {
                type: "string",
                length: 255,
                nullable: true,
                initial: null,
            },
            结果: {
                type: "string",
                length: 64,
                nullable: true,
                initial: null,
            },
        },
        {
            primary: "id",
            autoInc: true,
        },
    );
}

/**
 * 联军军衔表：联军内一人一衔（唯一约束 [联军编号, 玩家UID]）
 * 双轨授衔：政治路（联军权限"授衔"）可授任意军衔；军事路（少将）仅可授/褫尉官
 */
export function 加载联军军衔表(ctx: Context) {
    ctx.model.extend(
        "征战联军军衔表",
        {
            id: {
                type: "unsigned",
            },
            联军编号: {
                type: "string",
                length: 255,
            },
            玩家UID: {
                type: "string",
                length: 255,
            },
            军衔: {
                type: "unsigned",
            },
            来源: {
                type: "string",
                length: 32,
            },
            授予者UID: {
                type: "string",
                length: 255,
            },
            授予时间: {
                type: "string",
                length: 255,
            },
        },
        {
            primary: "id",
            autoInc: true,
            unique: [["联军编号", "玩家UID"]],
        },
    );
}

export const 加载军事相关表 = [加载军队表, 加载战斗表, 加载联军军衔表];
