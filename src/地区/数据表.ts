import type { Context } from "koishi";

export function 加载地区表(ctx: Context) {
    ctx.model.extend(
        "征战地区表",
        {
            地区编号: {
                type: "string",
                length: 255,
            },

            栅格X: {
                type: "unsigned",
                initial: 0,
            },
            栅格Y: {
                type: "unsigned",
                initial: 0,
            },

            地区地形: {
                type: "string",
                length: 255,
            },

            控制国家: {
                type: "string",
                length: 255,
                initial: "",
            },
            地区总督: {
                type: "string",
                length: 255,
                initial: "",
            },
            允许非联军成员驻扎: {
                type: "boolean",
                initial: true,
            },
            允许非联军成员使用机场: {
                type: "boolean",
                initial: true,
            },
            允许机场使用战斗机: {
                type: "boolean",
                initial: true,
            },

            当前总基础设施: {
                type: "unsigned",
                initial: 0,
            },
            使用的基础设施: {
                type: "unsigned",
                initial: 0,
            },
            基础设施上限: {
                type: "unsigned",
                initial: 0,
            },

            当前总公路容量: {
                type: "unsigned",
                initial: 0,
            },
            使用的公路容量: {
                type: "unsigned",
                initial: 0,
            },
            公路容量上限: {
                type: "unsigned",
                initial: 0,
            },

            当前总机场容量: {
                type: "unsigned",
                initial: 0,
            },
            使用的机场容量: {
                type: "unsigned",
                initial: 0,
            },
            机场容量上限: {
                type: "unsigned",
                initial: 0,
            },

            当前总港口容量: {
                type: "unsigned",
                initial: 0,
            },
            使用的港口容量: {
                type: "unsigned",
                initial: 0,
            },
            港口容量上限: {
                type: "unsigned",
                initial: 0,
            },

            当前总居民区容量: {
                type: "unsigned",
                initial: 0,
            },
            使用的居民区容量: {
                type: "unsigned",
                initial: 0,
            },
            居民区容量上限: {
                type: "unsigned",
                initial: 0,
            },

            当前总仓库容量: {
                type: "unsigned",
                initial: 0,
            },
            使用的仓库容量: {
                type: "unsigned",
                initial: 0,
            },
            仓库容量上限: {
                type: "unsigned",
                initial: 0,
            },

            // 地区建筑
            电解铝厂数量: {
                type: "unsigned",
                initial: 0,
            },
            空闲的电解铝厂: {
                type: "unsigned",
                initial: 0,
            },

            炼钢厂数量: {
                type: "unsigned",
                initial: 0,
            },
            空闲的炼钢厂: {
                type: "unsigned",
                initial: 0,
            },
        },
        {
            primary: "地区编号",
            unique: ["地区编号"],
        },
    );
}

/** 初始化地区地形数据表 */
export function 加载地区地形表(ctx: Context) {
    ctx.model.extend(
        "征战地区地形表",
        {
            地区编号: {
                type: "string",
                length: 255,
            },

            栅格X: {
                type: "unsigned",
                initial: 0,
            },
            栅格Y: {
                type: "unsigned",
                initial: 0,
            },

            是否为海洋: {
                type: "boolean",
            },

            东西宽度公里: {
                type: "float",
                initial: 0,
            },
            南北高度公里: {
                type: "float",
                initial: 0,
            },
            面积平方公里: {
                type: "float",
                initial: 0,
            },

            平均海拔: {
                type: "integer",
            },
            最大海拔: {
                type: "integer",
            },
            最小海拔: {
                type: "integer",
            },
            地区崎岖度: {
                type: "integer",
            },

            水域: {
                type: "float",
            },
            雪地: {
                type: "float",
            },
            草地: {
                type: "float",
            },
            荒地: {
                type: "float",
            },
            森林: {
                type: "float",
            },
            城镇: {
                type: "float",
            },
        },
        {
            primary: "地区编号",
            unique: ["地区编号"],
        },
    );
}

export function 加载地区战略表(ctx: Context) {
    ctx.model.extend(
        "征战地区战略表",
        {
            地区编号: {
                type: "string",
                length: 255,
            },

            地区司令: {
                type: "string",
                length: 255,
                initial: "",
            },

            地区仓库: {
                type: "json",
            },

            地区驻军: {
                type: "unsigned",
                initial: 0,
            },
            地区堡垒: {
                type: "string",
                length: 255,
                initial: undefined,
            },

            生物实验室: {
                type: "json",
            },

            高速离心级联: {
                type: "json",
            },
            核反应堆: {
                type: "json",
            },

            已部署列车炮: {
                type: "unsigned",
                initial: 0,
            },
            空闲的列车炮: {
                type: "unsigned",
                initial: 0,
            },

            历史战争: {
                type: "json",
            },
        },
        {
            primary: "地区编号",
            unique: ["地区编号"],
        },
    );
}

export function 加载地区状态表(ctx: Context) {
    ctx.model.extend(
        "征战地区状态机",
        {
            地区编号: {
                type: "string",
            },

            地区归属国: {
                type: "unsigned",
                nullable: true,
            },
            是否已分配: {
                type: "boolean",
            },
        },
        {
            primary: "地区编号",
            unique: ["地区编号"],
        },
    );

    ctx.model.extend(
        "征战地区洗牌池",
        {
            id: {
                type: "unsigned",
            },
            地区编号: {
                type: "string",
            },
        },
        {
            primary: "id",
            unique: ["id"],
        },
    );
}

export function 加载地区配置表(ctx: Context) {
    ctx.model.extend(
        "征战地区配置表",
        {
            地区编号: {
                type: "string",
            },

            // 第三方平台ID
            onebot: {
                type: "string",
                length: 255,
                nullable: true,
            },
            discord: {
                type: "string",
                length: 255,
                nullable: true,
            },
            telegram: {
                type: "string",
                length: 255,
                nullable: true,
            },

            地区名称: {
                type: "string",
                length: 255,
                initial: "",
            },
            名称是否审核: {
                type: "boolean",
                initial: false,
            },
            上次改名日期: {
                type: "string",
                length: 255,
                nullable: true,
            },
        },
        {
            // 表配置
            primary: "地区编号",
            unique: ["地区编号"],
        },
    );
}

export const 加载地区相关表 = [
    加载地区表,
    加载地区地形表,
    加载地区配置表,
    加载地区状态表,
    加载地区战略表,
];
