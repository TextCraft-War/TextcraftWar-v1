import type { Context } from "koishi";

export function 加载联军表(ctx: Context) {
    ctx.model.extend(
        "征战联军表",
        {
            id: {
                type: "unsigned",
                length: 255,
            },
            联军编号: {
                type: "string",
                length: 255,
            },

            联军元首: {
                type: "string",
                length: 255,
            },
            联军总理: {
                type: "string",
                length: 255,
            },

            联军四级权限成员列表: {
                type: "json",
                initial: [],
            },
            联军三级权限成员列表: {
                type: "json",
                initial: [],
            },
            联军二级权限成员列表: {
                type: "json",
                initial: [],
            },
            联军一级权限成员列表: {
                type: "json",
                initial: [],
            },

            联军政治体制: {
                type: "string",
                length: 32,
            },

            扩军计划: {
                type: "unsigned",
                nullable: true,
                initial: null,
            },
            当天扩军累计: {
                type: "unsigned",
                initial: 0,
            },
            联军税率: {
                type: "float",
                initial: 0,
            },
            当天内资本增量: {
                type: "float",
                initial: 0,
            },
            三天内资本增量: {
                type: "float",
                initial: 0,
            },
            七天内资本增量: {
                type: "float",
                initial: 0,
            },
            资本增量历史记录: {
                type: "json",
                initial: [],
            },

            联军成员数量: {
                type: "unsigned",
                initial: 0,
            },
            联军成员列表: {
                type: "json",
            },

            联军首都: {
                type: "string",
                length: 255,
                initial: "",
            },
            联军地区列表: {
                type: "json",
                initial: [],
            },

            联军军队: {
                type: "unsigned",
                initial: 0,
            },
            联军生活资料: {
                type: "unsigned",
                initial: 0,
            },
            生活资料分配记录: {
                type: "json",
                initial: [],
            },

            联军宣称人口: {
                type: "unsigned",
                initial: 0,
            },
            联军宣称兵力: {
                type: "unsigned",
                initial: 0,
            },

            联军名称: {
                type: "string",
                length: 255,
                initial: "",
            },
            名称是否审核: {
                type: "boolean",
                initial: false,
            },

            建立日期: {
                type: "string",
                length: 255,
                initial: "",
            },
            上次改名日期: {
                type: "string",
                length: 255,
                nullable: true,
            },
        },
        {
            primary: "id",
            unique: ["联军编号"],
            autoInc: true,
        },
    );
}

export function 加载联军权限表(ctx: Context) {
    ctx.model.extend(
        "征战联军权限表",
        {
            联军编号: {
                type: "string",
                length: 255,
            },
            成员列表: {
                type: "unsigned",
                initial: 4,
            },
            地区列表: {
                type: "unsigned",
                initial: 4,
            },
            贡献排行: {
                type: "unsigned",
                initial: 4,
            },
            邀请加入联军: {
                type: "unsigned",
                initial: 3,
            },
            设置联军权限: {
                type: "unsigned",
                initial: 4,
            },
            移出联军: {
                type: "unsigned",
                initial: 3,
            },
            我的联军权限: {
                type: "unsigned",
                initial: 1,
            },
            查看地区军事: {
                type: "unsigned",
                initial: 3,
            },
            查看地区生物实验室: {
                type: "unsigned",
                initial: 3,
            },
            查看地区核反应堆: {
                type: "unsigned",
                initial: 4,
            },
            查看地区离心机组: {
                type: "unsigned",
                initial: 4,
            },
            设置地区驻扎权限: {
                type: "unsigned",
                initial: 3,
            },
            分配生活资料: {
                type: "unsigned",
                initial: 3,
            },
            分配历史记录: {
                type: "unsigned",
                initial: 1,
            },
            设置税率: {
                type: "unsigned",
                initial: 4,
            },
            设置扩军计划: {
                type: "unsigned",
                initial: 4,
            },
            转入联军: {
                type: "unsigned",
                initial: 1,
            },
            分配军队: {
                type: "unsigned",
                initial: 3,
            },
            设置地区总督: {
                type: "unsigned",
                initial: 4,
            },
            设置地区司令: {
                type: "unsigned",
                initial: 4,
            },
            部署列车炮: {
                type: "unsigned",
                initial: 3,
            },
            列车炮炮击: {
                type: "unsigned",
                initial: 3,
            },
            授衔: {
                type: "unsigned",
                initial: 4,
            },
            任命指挥官: {
                type: "unsigned",
                initial: 3,
            },
        },
        {
            primary: "联军编号",
            unique: ["联军编号"],
        },
    );
}

export const 加载联军相关表 = [加载联军表, 加载联军权限表];
