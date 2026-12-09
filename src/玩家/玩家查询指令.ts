import type { Context } from "koishi";
import { 格式化 } from "#/共享";
import { 玩家检查 } from "./查询与守卫.js";

export function 我的资料(ctx: Context) {
    ctx.command("我的资料").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return `===[征战文游]===
${username} 同志：
■ 生活资料：${格式化(用户资料.生活资料)}
■ 我的工人：${格式化(用户资料.工人)}
■ 科技等级：${用户资料.科技等级}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的全部资料(ctx: Context) {
    ctx.command("我的全部资料").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return `=====[征战文游]=====
${username} 同志：
■ 生活资料：${格式化(用户资料.生活资料)}
■ 科技/生产技术：${用户资料.科技等级}/${用户资料.生产技术}
■ 工人/地下/休假：${格式化(用户资料.工人)}/${格式化(用户资料.地下工人)}/${格式化(用户资料.休假工人)}
■ 石油：${格式化(用户资料.石油)}
■ 钢铁：${格式化(用户资料.钢铁)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的工人(ctx: Context) {
    ctx.command("我的工人").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return `【情报查询】
==公开情报==
${username}
■ 地面工人：${格式化(用户资料.工人)}
■ 休假工人：${格式化(用户资料.休假工人)}
■ 劳动报酬：${用户资料.工人工资}
■ 生产技术：${用户资料.生产技术}
■ 生产力：${格式化(用户资料.工人 * 用户资料.生产技术)}
■ 厂房容量：${格式化(用户资料.厂房)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的科技(ctx: Context) {
    ctx.command("我的科技").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            const 科技池进度 = Math.floor((用户资料.科技池投入 / 用户资料.科技池容量) * 100);

            return `===[征战文游]===
${username} 同志：
■ 科技等级：${格式化(用户资料.科技等级)}
■ 科技蓝图：${格式化(用户资料.科技蓝图)}
■ 科技池进度：${科技池进度}%
■ 科技池容量：${格式化(用户资料.科技池容量)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的生产次数(ctx: Context) {
    ctx.command("我的生产次数")
        .alias("生产次数")
        .action(async ({ session }) => {
            try {
                const { username, 用户资料 } = await 玩家检查(ctx, session);

                return `【情报查询】
${username} 同志！
■ 生产次数：${用户资料.生产次数}`;
            } catch (error) {
                return (error as Error).message;
            }
        });
}

export function 我的资源(ctx: Context) {
    ctx.command("我的资源").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return `【情报查询】
==公开情报==
${username}
■ 石油：${格式化(用户资料.石油)}
■ 钢铁：${格式化(用户资料.钢铁)}
■ 金属铝：${格式化(用户资料.金属铝)}
■ 铁矿石：${格式化(用户资料.铁矿石)}
■ 铝土矿：${格式化(用户资料.铝土矿)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的金属(ctx: Context) {
    ctx.command("我的金属").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return `【情报查询】
${username}
${`■ 金属铝：${格式化(用户资料.金属铝)}`}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的钢铁(ctx: Context) {
    ctx.command("我的钢铁").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return `【情报查询】
${username}
${[`■ 钢铁：${格式化(用户资料.钢铁)}`, `■ 铁矿石：${格式化(用户资料.铁矿石 ?? 0)}`].join("\n")}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的铝(ctx: Context) {
    ctx.command("我的铝").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return `【情报查询】
${username}
${[`■ 铝土矿：${格式化(用户资料.铝土矿)}`, `■ 金属铝：${格式化(用户资料.金属铝 ?? 0)}`].join(
    "\n",
)}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export function 我的铀(ctx: Context) {
    ctx.command("我的铀").action(async ({ session }) => {
        try {
            const { username, 用户资料 } = await 玩家检查(ctx, session);

            return `【情报查询】
${username}
${[
    `■ 铀矿：${格式化(用户资料.铀矿)}`,
    `■ 浓缩铀：${格式化(用户资料.浓缩铀)}`,
    `■ 钚：${格式化(用户资料.钚)}`,
].join("\n")}`;
        } catch (error) {
            return (error as Error).message;
        }
    });
}

export const 玩家查询指令 = [
    我的资料,
    我的全部资料,
    我的工人,
    我的科技,
    我的生产次数,
    我的资源,
    我的金属,
    我的钢铁,
    我的铝,
    我的铀,
];
