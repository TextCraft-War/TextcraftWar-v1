// 文案字典片段（common 子树）——手工维护。键名与占位符规范见 docs/i18n/方案.md。
// 改动本目录任何片段后必须运行 yarn 生成文案（同步 文案键.ts、en-US 与各 index.ts）。

export const common = {
    shared: {
        "not-bound": "未绑定",
        "no-record": "无记录",
    },
    target: {
        player: {
            "specify-target": "请指定目标用户：可以 @对方 或 直接输入对方 UID / QQ号",
            "not-registered": "目标用户尚未注册",
            "not-registered-at": "目标用户尚未注册（{platform}:{id}），请让对方先发送[注册]指令",
            "data-missing-profile": "数据异常：目标用户配置存在但玩家档案丢失，请联系管理员",
            "data-missing-war": "数据异常：目标用户配置存在但玩家战争档案丢失，请联系管理员",
        },
        coalition: {
            "not-in-coalition": "{user} 同志目前不在任何联军中",
            "data-missing": "数据异常：已记录所在联军但未找到联军档案，请联系管理员",
        },
    },
    rename: {
        duplicate: "该名称已被{type}使用，请更换名称",
        player: {
            reply: `{user} 同志！
你的改名申请已提交审核。
工单编号：#{order}`,
        },
        region: {
            "not-owned": "只能修改本联军控制地区的名称",
            reply: `{user} 同志！
地区改名申请已提交审核。
地区编号：{regionId}
当前名称：{name}
工单编号：#{order}`,
        },
        coalition: {
            reply: `{user} 同志！
联军改名申请已提交审核。
联军编号：{code}
工单编号：#{order}`,
        },
    },
    map: {
        "loading-full": "正在获取最新的世界地图，请稍候...",
        unavailable: "抱歉，世界地图当前不可用。可能是尚未生成或服务器出现问题，请稍后重试。",
        "region-data-incomplete": "地区编号 {regionId} 的数据不完整。",
        "no-capital":
            "您的联军尚未指定首都，无法生成局部地图。请指定地区编号，或联系管理员设置首都。",
        "capital-data-incomplete": "错误：联军首都地区数据不完整，请联系管理员。",
        "center-region": "地区 {regionId}",
        "center-capital": "联军首都",
        "loading-partial": "正在为您生成以{center}为中心的局部地图，请稍候...",
        "partial-failed": "生成局部地图失败，请联系管理员检查后台日志。",
        "partial-error": "生成局部地图时遇到未知错误。",
    },
    changelog: {
        "not-found": `找不到版本 {version} 的日志。
{list}`,
        empty: "暂无版本日志",
        reply: `【最新版本】
{latest}

【所有版本】
{list}

💡 使用 "查看征战版本日志 1.0.0" 查看指定版本日志`,
    },
    "cross-platform": {
        "bind-account": {
            reply: `{user} 同志!
您的验证码为：{code}
请在5分钟内在目标平台输入:
  确认绑定 {code}`,
            "invalid-code": "验证码无效或已过期",
            "no-user": "无法获取用户信息",
            "no-platform": "无法获取平台信息",
            "already-bound": "此社交账号已有关联角色，无法重复绑定",
            verified: `安全令牌验证成功！
请用原平台账号输入:
  最终同意`,
            "no-pending": "当前没有待确认的绑定申请。",
            done: `{user} 同志!
双向握手成功
账号互通已完成！`,
        },
        "bind-region": {
            "missing-region": "请提供地区编号",
            "require-group": "请在群聊中使用该指令",
            "not-owned": "只能绑定本联军控制地区",
            "group-already-bound": "当前群已绑定地区：{regionId}",
            "region-already-bound": "该地区在当前平台已绑定其他群聊",
            reply: `{user} 同志！
地区绑定成功：{regionId}`,
        },
        "my-uid": {
            reply: "你的UID是：{uid}",
        },
        "his-uid": {
            reply: "{user} 的UID是：{uid}",
        },
        "my-config": {
            reply: `===[征战文游]===
{user} 同志！
以下是你的账号配置：
■ UID: {uid}
□ QQ: {qq}
□ TG: {tg}
□ Discord: {discord}
上次改名日期: {lastRename}`,
        },
        "region-config": {
            reply: `===[征战文游]===
以下是此地区配置：
■ 地区编号: {regionId}
■ 地区名称: {name}
□ QQ: {qq}
□ TG: {tg}
□ Discord: {discord}
上次改名日期: {lastRename}`,
        },
    },
};
