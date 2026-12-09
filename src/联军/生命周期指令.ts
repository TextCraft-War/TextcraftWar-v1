import dayjs from "dayjs";
import type { Context, Session } from "koishi";
import { 尝试发送联军信号塔通报 } from "#/信号塔";
import { TRandom, 会话检查, 检查违禁词, type 玩家完整资料, 目标解析, 获取联军Sqids } from "#/共享";
import { 取文案, 带横幅回复, 抛文案错误, 指令错误转文本 } from "#/共享/i18n";
import { 同步元首政体军衔 } from "#/军事";
import { 分配坐标逻辑 } from "#/地区";
import { 创建改名审核工单, 检查名称是否重复 } from "#/改名";
import { 玩家检查 } from "#/玩家";
import {
    政变后权限重置,
    玩家联军权限设置,
    获取政体默认权限配置,
    设置联军权限配置,
} from "./权限与政体.js";
import {
    玩家联军检查,
    移除联军成员,
    获取成员联军贡献,
    获取排除成员后前N贡献总和,
    获取联军权限等级,
} from "./查询与守卫.js";
import { type CoalitionArmy, type MemberData, 联军政体 } from "./类型.js";

// ==================== 邀请缓存 ====================

type 联军邀请记录 = {
    联军编号: string;
    联军名称: string;
    目标用户ID: number;
    目标UID: string;
    目标用户名: string;
    邀请人用户名: string;
    过期时间戳: number;
};

const 联军邀请缓存 = new Map<string, 联军邀请记录>();

function 构造邀请键(联军编号: string, 目标uid: string) {
    return `${联军编号}:${目标uid}`;
}

// ==================== 组建联军 ====================

async function 校验小号身份(ctx: Context, session: unknown): Promise<void> {
    const amIAlt服务 = (
        ctx as Context & {
            amIAlt?: {
                isAlt: (session: unknown) => Promise<boolean>;
            };
        }
    ).amIAlt;

    if (amIAlt服务 && (await amIAlt服务.isAlt(session)) === true) {
        抛文案错误("textwar.coalition.lifecycle.found.alt-detected");
    }
}

function 校验名称非空(联军名称: string | undefined, username: string): { 规范联军名称: string } {
    const 规范联军名称 = 联军名称?.trim();
    if (!规范联军名称) {
        抛文案错误("textwar.coalition.lifecycle.found.missing-name", { user: username });
    }

    return { 规范联军名称 };
}

async function 校验玩家可组建联军(
    ctx: Context,
    uid: string,
    username: string,
    用户资料: 玩家完整资料,
): Promise<void> {
    if (用户资料.所在联军) {
        抛文案错误("textwar.coalition.lifecycle.found.already-in", {
            user: username,
            coalition: 用户资料.所在联军,
        });
    }

    const [已创建联军] = await ctx.database.get(
        "征战联军表",
        {
            联军元首: uid,
        },
        ["联军编号", "联军名称"],
    );

    if (已创建联军) {
        抛文案错误("textwar.coalition.lifecycle.found.already-created", {
            user: username,
            name: 已创建联军.联军名称,
            code: 已创建联军.联军编号,
        });
    }
}

async function 校验名称合规(ctx: Context, 规范联军名称: string, username: string): Promise<void> {
    if (规范联军名称.length < 2 || 规范联军名称.length > 12) {
        抛文案错误("textwar.coalition.lifecycle.found.invalid-length", { user: username });
    }

    const 合法字符 = /^[\u4e00-\u9fa5]+$/;
    if (!合法字符.test(规范联军名称)) {
        抛文案错误("textwar.coalition.lifecycle.found.non-chinese", { user: username });
    }

    const 命中违禁词 = 检查违禁词(规范联军名称);
    if (命中违禁词) {
        抛文案错误("textwar.coalition.lifecycle.found.profane");
    }

    const 重名类型 = await 检查名称是否重复(ctx, 规范联军名称);
    if (重名类型) {
        抛文案错误("textwar.coalition.lifecycle.found.duplicate", {
            user: username,
            type: 重名类型,
        });
    }
}

async function 分配建国地区(
    ctx: Context,
    新联军id: number,
    新联军编号: string,
): Promise<{ 新地区: string } | null> {
    const 地区分配结果 = await 分配坐标逻辑(ctx, 新联军id, 新联军编号);

    if (!地区分配结果 || 地区分配结果 === "所有地区已领完！") {
        await ctx.database.remove("征战联军表", {
            id: 新联军id,
        });
        return null;
    }

    return { 新地区: 地区分配结果 };
}

function 构造新联军数据(输入: {
    uid: string;
    规范联军名称: string;
    新联军编号: string;
    新地区: string;
}): Omit<CoalitionArmy, "id"> {
    const now = dayjs().format("YYYY-M-D-H");

    const 用户: MemberData = {
        联军贡献: 0,
        加入时间: now,
    };

    return {
        联军元首: 输入.uid,
        联军编号: 输入.新联军编号,
        联军名称: 输入.规范联军名称,
        联军总理: "",
        联军四级权限成员列表: [输入.uid],
        联军三级权限成员列表: [],
        联军二级权限成员列表: [],
        联军一级权限成员列表: [],
        联军政治体制: 联军政体.民主制,
        联军成员数量: 1,
        联军成员列表: {
            [输入.uid]: 用户,
        },
        联军首都: 输入.新地区,
        联军地区列表: [输入.新地区],
        联军军队: TRandom(100, 300, 500),
        联军生活资料: TRandom(300, 1000, 2000),
        生活资料分配记录: [],
        联军宣称人口: 0,
        联军宣称兵力: 0,
        扩军计划: undefined,
        当天扩军累计: 0,
        联军税率: 0,
        当天内资本增量: 0,
        三天内资本增量: 0,
        七天内资本增量: 0,
        资本增量历史记录: [],
        名称是否审核: false,
        建立日期: now,
        上次改名日期: now,
    };
}

async function 写入联军创建数据(
    ctx: Context,
    {
        新联军id,
        新联军数据,
        玩家ID,
        用户资料,
        新联军编号,
    }: {
        新联军id: number;
        新联军数据: Omit<CoalitionArmy, "id">;
        玩家ID: number;
        用户资料: 玩家完整资料;
        新联军编号: string;
    },
): Promise<void> {
    await Promise.all([
        ctx.database.set(
            "征战联军表",
            {
                id: 新联军id,
            },
            新联军数据,
        ),
        ctx.database.set(
            "征战玩家表",
            {
                id: 玩家ID,
            },
            {
                所在联军: 新联军编号,
                曾加入联军列表: [...new Set([...(用户资料.曾加入联军列表 ?? []), 新联军编号])],
            },
        ),
    ]);
}

async function 回滚联军组建(
    ctx: Context,
    新联军id: number | null,
    新地区: string | null,
): Promise<void> {
    try {
        await Promise.all([
            新联军id !== null
                ? ctx.database.remove("征战联军表", {
                      id: 新联军id,
                  })
                : Promise.resolve(),
            新地区
                ? Promise.all([
                      ctx.database.set(
                          "征战地区状态机",
                          {
                              地区编号: 新地区,
                          },
                          {
                              地区归属国: null,
                              是否已分配: false,
                          },
                      ),
                      ctx.database.set(
                          "征战地区表",
                          {
                              地区编号: 新地区,
                          },
                          {
                              控制国家: "",
                          },
                      ),
                  ])
                : Promise.resolve(),
        ]);
    } catch {}
}

export function 组建联军(ctx: Context) {
    ctx.command("组建联军 <联军名称:string>")
        .alias("组建国家")
        .alias("创建国家")
        .alias("建国")
        .action(async ({ session }, 联军名称) => {
            let 新联军id: number | null = null;
            let 新地区: string | null = null;

            try {
                会话检查(session);
                const { id, uid, username, 用户资料 } = await 玩家检查(ctx, session);

                await 校验小号身份(ctx, session);

                const { 规范联军名称 } = 校验名称非空(联军名称, username);

                await 校验玩家可组建联军(ctx, uid, username, 用户资料);

                await 校验名称合规(ctx, 规范联军名称, username);

                const 新联军配置 = await ctx.database.create("征战联军表", {});
                新联军id = 新联军配置.id;

                const 新联军编号 = `A${获取联军Sqids().encode([新联军id])}`;
                const 地区分配 = await 分配建国地区(ctx, 新联军id, 新联军编号);
                if (!地区分配) {
                    return 取文案(session, "textwar.coalition.lifecycle.found.no-region");
                }
                新地区 = 地区分配.新地区;

                const 新联军数据 = 构造新联军数据({
                    uid,
                    规范联军名称,
                    新联军编号,
                    新地区,
                });

                await 写入联军创建数据(ctx, {
                    新联军id,
                    新联军数据,
                    玩家ID: id,
                    用户资料,
                    新联军编号,
                });

                const { 工单编号 } = await 创建改名审核工单(ctx, {
                    类型: "联军",
                    新名称: 规范联军名称,
                    申请人ID: id,
                    申请人UID: uid,
                    申请人名称: username,
                    联军编号: 新联军编号,
                });

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号: 新联军编号,
                    通报标题: 取文案(session, "textwar.coalition.lifecycle.found.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.lifecycle.found.beacon-content", {
                        user: username,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.lifecycle.found.reply", {
                    code: 新联军编号,
                    order: 工单编号,
                    region: 新地区,
                });
            } catch (error) {
                await 回滚联军组建(ctx, 新联军id, 新地区);
                return 指令错误转文本(session, error);
            }
        });
}

// ==================== 邀请与加入联军 ====================

const 邀请有效期毫秒 = 3 * 60 * 1000;

export function 邀请加入联军(ctx: Context) {
    ctx.command("邀请加入联军 <目标:string>")
        .alias("邀请入军")
        .alias("邀请加入国家")
        .action(async ({ session }, 目标) => {
            try {
                会话检查(session);
                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "邀请加入联军");
                const { username, 联军资料, 联军编号 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 权限等级需求,
                    是否必须在成员列表: true,
                });

                const 输入目标 = 目标?.trim();
                if (!输入目标) {
                    return 取文案(session, "textwar.coalition.lifecycle.invite.specify-target");
                }

                const { 目标用户ID, 目标用户名, 目标用户资料 } = await 目标解析(
                    ctx,
                    session,
                    输入目标,
                );

                const 目标uid = 目标用户资料.uid;

                if (联军资料.联军成员列表?.[目标uid]) {
                    return 取文案(session, "textwar.coalition.lifecycle.invite.already-member", {
                        target: 目标用户名,
                    });
                }

                if (目标用户资料.所在联军 && 目标用户资料.所在联军 !== 联军编号) {
                    return 取文案(
                        session,
                        "textwar.coalition.lifecycle.invite.in-other-coalition",
                        {
                            target: 目标用户名,
                            coalition: 目标用户资料.所在联军,
                        },
                    );
                }

                const 邀请键 = 构造邀请键(联军编号, 目标uid);
                const 当前时间戳 = Date.now();
                const 已有邀请 = 联军邀请缓存.get(邀请键);

                if (已有邀请 && 当前时间戳 < 已有邀请.过期时间戳) {
                    const 剩余秒数 = Math.ceil((已有邀请.过期时间戳 - 当前时间戳) / 1000);
                    return 取文案(session, "textwar.coalition.lifecycle.invite.invite-pending", {
                        target: 目标用户名,
                        seconds: 剩余秒数,
                    });
                }

                const 过期时间戳 = 当前时间戳 + 邀请有效期毫秒;
                const 新邀请: 联军邀请记录 = {
                    联军编号,
                    联军名称: 联军资料.联军名称,
                    目标用户ID,
                    目标UID: 目标uid,
                    目标用户名,
                    邀请人用户名: username,
                    过期时间戳,
                };
                联军邀请缓存.set(邀请键, 新邀请);

                const 有效分钟 = Math.floor(邀请有效期毫秒 / 60000);

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.lifecycle.invite.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.lifecycle.invite.beacon-content", {
                        user: username,
                        target: 目标用户名,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.lifecycle.invite.reply", {
                    user: username,
                    target: 目标用户名,
                    minutes: 有效分钟,
                    code: 联军编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

const 联军地区上限 = 4;

type 联军成员更新数据 = {
    新联军成员列表: Record<string, MemberData>;
    新一级权限成员列表: string[];
    新成员数量: number;
};

type 地区分配结果 = {
    新分配地区: string | null;
    新联军地区列表: string[];
    地区分配提示: string;
};

function 校验同意邀请资格(
    输入联军编号: string | undefined,
    用户资料: 玩家完整资料,
): { 联军编号: string } {
    const 联军编号 = 输入联军编号?.trim();
    if (!联军编号) {
        抛文案错误("textwar.coalition.lifecycle.accept.missing-code");
    }

    if (用户资料.所在联军) {
        抛文案错误("textwar.coalition.lifecycle.accept.already-in", {
            coalition: 用户资料.所在联军,
        });
    }

    return { 联军编号 };
}

function 校验邀请记录(联军编号: string, uid: string): void {
    const 邀请键 = 构造邀请键(联军编号, uid);
    const 邀请记录 = 联军邀请缓存.get(邀请键);

    if (!邀请记录) {
        抛文案错误("textwar.coalition.lifecycle.accept.invite-not-found");
    }

    if (Date.now() >= 邀请记录.过期时间戳) {
        联军邀请缓存.delete(邀请键);
        抛文案错误("textwar.coalition.lifecycle.accept.invite-expired");
    }
}

async function 查询联军并校验成员身份(
    ctx: Context,
    联军编号: string,
    uid: string,
): Promise<CoalitionArmy> {
    const [联军资料] = await ctx.database.get("征战联军表", {
        联军编号,
    });

    if (!联军资料) {
        联军邀请缓存.delete(构造邀请键(联军编号, uid));
        抛文案错误("textwar.coalition.lifecycle.accept.coalition-not-found", {
            code: 联军编号,
        });
    }

    if (联军资料.联军成员列表?.[uid]) {
        联军邀请缓存.delete(构造邀请键(联军编号, uid));
        抛文案错误("textwar.coalition.lifecycle.accept.already-member", {
            name: 联军资料.联军名称,
        });
    }

    return 联军资料;
}

function 构造联军成员更新数据(联军资料: CoalitionArmy, uid: string): 联军成员更新数据 {
    const 新成员记录: MemberData = {
        联军贡献: 0,
        加入时间: dayjs().format("YYYY-M-D-H"),
    };

    const 新联军成员列表 = {
        ...(联军资料.联军成员列表 ?? {}),
        [uid]: 新成员记录,
    };

    // 新成员从一级权限起步
    const 新一级权限成员列表 = Array.from(new Set([...(联军资料.联军一级权限成员列表 ?? []), uid]));

    const 新成员数量 = Object.keys(新联军成员列表).length;

    return {
        新联军成员列表,
        新一级权限成员列表,
        新成员数量,
    };
}

async function 分配新成员地区(
    ctx: Context,
    session: Session,
    联军资料: CoalitionArmy,
    联军编号: string,
    用户资料: 玩家完整资料,
): Promise<地区分配结果> {
    const 原有地区列表 = 联军资料.联军地区列表 ?? [];
    const 新联军地区列表 = [...原有地区列表];
    let 新分配地区: string | null = null;
    let 地区分配提示 = "";

    const 曾加入本联军 = (用户资料.曾加入联军列表 ?? []).includes(联军编号);

    if (原有地区列表.length < 联军地区上限 && !曾加入本联军) {
        const 地区分配结果 = await 分配坐标逻辑(ctx, 联军资料.id, 联军编号);
        if (地区分配结果 && 地区分配结果 !== "所有地区已领完！") {
            新分配地区 = 地区分配结果;
            if (!新联军地区列表.includes(新分配地区)) {
                新联军地区列表.push(新分配地区);
            }
            地区分配提示 = 取文案(session, "textwar.coalition.lifecycle.accept.region-assigned", {
                region: 新分配地区,
            });
        } else {
            地区分配提示 = 取文案(session, "textwar.coalition.lifecycle.accept.region-none");
        }
    } else if (曾加入本联军) {
        地区分配提示 = 取文案(session, "textwar.coalition.lifecycle.accept.region-rejoin");
    } else {
        地区分配提示 = 取文案(session, "textwar.coalition.lifecycle.accept.region-cap", {
            cap: 联军地区上限,
        });
    }

    return { 新分配地区, 新联军地区列表, 地区分配提示 };
}

async function 写入加入联军数据(
    ctx: Context,
    {
        联军编号,
        玩家ID,
        用户资料,
        联军资料,
        成员更新数据,
        新分配地区,
        新联军地区列表,
    }: {
        联军编号: string;
        玩家ID: number;
        用户资料: 玩家完整资料;
        联军资料: CoalitionArmy;
        成员更新数据: 联军成员更新数据;
        新分配地区: string | null;
        新联军地区列表: string[];
    },
): Promise<void> {
    await Promise.all([
        ctx.database.set(
            "征战联军表",
            {
                联军编号,
            },
            {
                联军成员列表: 成员更新数据.新联军成员列表,
                联军一级权限成员列表: 成员更新数据.新一级权限成员列表,
                联军成员数量: 成员更新数据.新成员数量,
                联军地区列表: 新联军地区列表,
            },
        ),
        ctx.database.set(
            "征战玩家表",
            {
                id: 玩家ID,
            },
            {
                所在联军: 联军编号,
                曾加入联军列表: [...new Set([...(用户资料.曾加入联军列表 ?? []), 联军编号])],
                驻扎地区:
                    用户资料.驻扎地区 ||
                    新分配地区 ||
                    联军资料.联军首都 ||
                    新联军地区列表[0] ||
                    null,
            },
        ),
    ]);
}

async function 回滚新分配地区(ctx: Context, 新分配地区: string): Promise<void> {
    try {
        await Promise.all([
            ctx.database.set(
                "征战地区状态机",
                {
                    地区编号: 新分配地区,
                },
                {
                    地区归属国: null,
                    是否已分配: false,
                },
            ),
            ctx.database.set(
                "征战地区表",
                {
                    地区编号: 新分配地区,
                },
                {
                    控制国家: "",
                },
            ),
        ]);
    } catch {}
}

export function 同意加入联军(ctx: Context) {
    ctx.command("同意加入联军 <联军编号:string>")
        .alias("同意入军")
        .action(async ({ session }, 输入联军编号) => {
            let 新分配地区: string | null = null;

            try {
                会话检查(session);
                const { id, uid, username, 用户资料 } = await 玩家检查(ctx, session);

                const { 联军编号 } = 校验同意邀请资格(输入联军编号, 用户资料);

                校验邀请记录(联军编号, uid);

                const 联军资料 = await 查询联军并校验成员身份(ctx, 联军编号, uid);
                const 成员更新数据 = 构造联军成员更新数据(联军资料, uid);
                const 地区分配结果 = await 分配新成员地区(
                    ctx,
                    session,
                    联军资料,
                    联军编号,
                    用户资料,
                );

                新分配地区 = 地区分配结果.新分配地区;

                await 写入加入联军数据(ctx, {
                    联军编号,
                    玩家ID: id,
                    用户资料,
                    联军资料,
                    成员更新数据,
                    新分配地区,
                    新联军地区列表: 地区分配结果.新联军地区列表,
                });

                联军邀请缓存.delete(构造邀请键(联军编号, uid));

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.lifecycle.accept.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.lifecycle.accept.beacon-content", {
                        user: username,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.lifecycle.accept.reply", {
                    user: username,
                    name: 联军资料.联军名称,
                    code: 联军编号,
                    regionInfo: 地区分配结果.地区分配提示,
                });
            } catch (error) {
                if (新分配地区) {
                    await 回滚新分配地区(ctx, 新分配地区);
                }

                return 指令错误转文本(session, error);
            }
        });
}

// ==================== 离开、移出与政变 ====================

export function 退出联军(ctx: Context) {
    ctx.command("退出联军")
        .alias("退出国家")
        .alias("退军")
        .action(async ({ session }) => {
            try {
                会话检查(session);
                const { id, uid, username, 联军资料, 联军编号 } = await 玩家联军检查(ctx, session, {
                    是否必须在成员列表: true,
                });

                if (联军资料.联军元首 === uid) {
                    return 取文案(session, "textwar.coalition.lifecycle.leave.is-leader");
                }

                await 移除联军成员(ctx, {
                    联军编号,
                    联军资料,
                    目标UID: uid,
                    目标用户ID: id,
                });

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.lifecycle.leave.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.lifecycle.leave.beacon-content", {
                        user: username,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.lifecycle.leave.reply", {
                    user: username,
                    name: 联军资料.联军名称,
                    code: 联军编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export function 移出联军(ctx: Context) {
    ctx.command("移出联军 <目标:string>")
        .alias("踢出联军")
        .action(async ({ session }, 目标) => {
            try {
                会话检查(session);
                const 权限等级需求 = await 玩家联军权限设置(ctx, session, "移出联军");
                const { uid, username, 联军资料, 联军编号, 权限等级 } = await 玩家联军检查(
                    ctx,
                    session,
                    {
                        最低权限等级: 权限等级需求,
                        是否必须在成员列表: true,
                    },
                );

                const 输入目标 = 目标?.trim();
                if (!输入目标) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.specify-target");
                }

                const { 目标用户ID, 目标用户名, 目标用户资料 } = await 目标解析(
                    ctx,
                    session,
                    输入目标,
                );

                const 目标UID = 目标用户资料.uid;
                if (目标UID === uid) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.self");
                }

                if (目标用户资料.所在联军 !== 联军编号) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.not-in-coalition", {
                        target: 目标用户名,
                    });
                }

                if (!联军资料.联军成员列表?.[目标UID]) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.not-in-members", {
                        target: 目标用户名,
                    });
                }

                if (联军资料.联军元首 === 目标UID) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.leader");
                }

                const 目标权限等级 = 获取联军权限等级(联军资料, 目标UID);
                if (权限等级 <= 目标权限等级) {
                    return 取文案(session, "textwar.coalition.lifecycle.kick.no-permission");
                }

                await 移除联军成员(ctx, {
                    联军编号,
                    联军资料,
                    目标UID,
                    目标用户ID,
                });

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.lifecycle.kick.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.lifecycle.kick.beacon-content", {
                        user: username,
                        target: 目标用户名,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.lifecycle.kick.reply", {
                    user: username,
                    target: 目标用户名,
                    code: 联军编号,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

const 政变数字格式化 = (n: number) =>
    n.toLocaleString("zh-CN", {
        maximumFractionDigits: 2,
    });

export function 政变(ctx: Context) {
    ctx.command("政变")
        .alias("发动政变")
        .action(async ({ session }) => {
            try {
                会话检查(session);
                const { uid, username, 联军资料, 联军编号 } = await 玩家联军检查(ctx, session, {
                    最低权限等级: 1,
                    是否必须在成员列表: true,
                });

                const 我的贡献 = 获取成员联军贡献(联军资料, uid);
                const 前六总贡献 = 获取排除成员后前N贡献总和(联军资料, uid, 6);

                if (我的贡献 <= 前六总贡献) {
                    return 取文案(session, "textwar.coalition.lifecycle.coup.fail", {
                        mine: 政变数字格式化(我的贡献),
                        top6: 政变数字格式化(前六总贡献),
                    });
                }

                const 权限列表更新 = 政变后权限重置(联军资料, uid);

                await Promise.all([
                    ctx.database.set(
                        "征战联军表",
                        {
                            联军编号,
                        },
                        {
                            联军政治体制: 联军政体.极权制,
                            联军元首: uid,
                            联军总理: uid,
                            ...权限列表更新,
                        },
                    ),
                    设置联军权限配置(ctx, 联军编号, 获取政体默认权限配置(联军政体.极权制)),
                ]);

                // 政体联动：新元首按极权制获得自动军衔（少将），旧元首政体自动军衔移除
                await 同步元首政体军衔(ctx, 联军编号);

                await 尝试发送联军信号塔通报(ctx, {
                    联军编号,
                    通报标题: 取文案(session, "textwar.coalition.lifecycle.coup.beacon-title"),
                    通报内容: 取文案(session, "textwar.coalition.lifecycle.coup.beacon-content", {
                        user: username,
                    }),
                });

                return 带横幅回复(session, "textwar.coalition.lifecycle.coup.reply", {
                    user: username,
                    code: 联军编号,
                    system: 联军政体.极权制,
                });
            } catch (error) {
                return 指令错误转文本(session, error);
            }
        });
}

export const 联军生命周期指令 = [组建联军, 邀请加入联军, 同意加入联军, 退出联军, 移出联军, 政变];
