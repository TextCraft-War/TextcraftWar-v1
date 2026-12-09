import type { Context } from "koishi";

export interface GlobalData {
    id: string;
    全球劳动力市场: number;
    历史生产记录: number[];
    近七天全球生产总值: number;
    近三天全球生产总值: number;
    今日全球生产总值: number;
    全球平均工资: number;
    全球平均科技等级: number;
}

export function 加载全球数据表(ctx: Context) {
    ctx.model.extend(
        "征战全球数据表",
        {
            id: {
                type: "string",
                length: 255,
            },
            全球劳动力市场: {
                type: "unsigned",
                initial: 0,
            },
            历史生产记录: {
                type: "json",
                initial: [],
            },
            近七天全球生产总值: {
                type: "float",
                initial: 0,
            },
            近三天全球生产总值: {
                type: "float",
                initial: 0,
            },
            今日全球生产总值: {
                type: "float",
                initial: 0,
            },
            全球平均工资: {
                type: "float",
                initial: 0,
            },
            全球平均科技等级: {
                type: "float",
                initial: 1,
            },
        },
        {
            primary: "id",
        },
    );
}

export function 加载服务表(ctx: Context) {
    ctx.model.extend(
        "征战服务表",
        {
            id: {
                type: "string",
                length: 255,
            },
            当前地区洗牌指针: {
                type: "unsigned",
                initial: 0,
            },
            上次重置签到日期: {
                type: "string",
                length: 255,
                nullable: true,
            },
            上次全服统计日期: {
                type: "string",
                length: 255,
                nullable: true,
            },
            上次联军资本统计日期: {
                type: "string",
                length: 255,
                nullable: true,
            },
        },
        {
            primary: "id",
        },
    );
}
