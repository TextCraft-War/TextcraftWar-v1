// 文案字典片段（shared 子树：会话/守卫层跨上下文共用文案）——手工维护。
// 键名与占位符规范见 docs/i18n/方案.md。
// 改动本目录任何片段后必须运行 yarn 生成文案（同步 文案键.ts、en-US 与各 index.ts）。

export const shared = {
    session: {
        // 玩家检查 守卫（player 上下文）
        "not-registered": "同志，你还未注册",
        "data-missing-profile": "数据异常：已找到账号但未发现玩家档案，请联系管理员",
        "data-missing-war": "数据异常：已找到账号但未发现玩家战争档案，请联系管理员",
        // 玩家联军检查 守卫（coalition 上下文）
        "not-in-coalition": "你不在任何联军中",
        "data-missing": "数据异常：已记录所在联军但未找到联军档案，请联系管理员",
        "not-in-member-list": "数据异常：你不在联军成员列表中，请联系管理员",
        "permission-denied": "权限不足，需要联军{level}级及以上权限",
        // 用户检查 守卫（shared/session）
        "platform-unsupported": "无法获取平台信息/或平台不受支持",
        "user-missing": "无法获取用户信息",
    },
};
