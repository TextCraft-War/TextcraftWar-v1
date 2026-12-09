import type { Context } from "koishi";

export const 审核群号 = "1049772130";

export function 加载改名工单表(ctx: Context) {
    ctx.model.extend(
        "征战改名工单表",
        {
            // 自增主键即工单编号，重启不丢、永不复用
            工单编号: {
                type: "unsigned",
            },
            类型: {
                type: "string",
                length: 8,
            },
            新名称: {
                type: "string",
                length: 255,
            },

            申请人ID: {
                type: "unsigned",
            },
            申请人UID: {
                type: "string",
                length: 255,
            },
            申请人名称: {
                type: "string",
                length: 255,
            },

            玩家ID: {
                type: "unsigned",
                nullable: true,
                initial: null,
            },
            联军编号: {
                type: "string",
                length: 255,
                nullable: true,
                initial: null,
            },
            地区编号: {
                type: "string",
                length: 255,
                nullable: true,
                initial: null,
            },
            军队编号: {
                type: "unsigned",
                nullable: true,
                initial: null,
            },

            状态: {
                type: "string",
                length: 16,
                initial: "待审核",
            },
            创建时间: {
                type: "string",
                length: 32,
            },
            驳回原因: {
                type: "string",
                length: 255,
                nullable: true,
                initial: null,
            },
        },
        {
            primary: "工单编号",
            autoInc: true,
        },
    );
}
