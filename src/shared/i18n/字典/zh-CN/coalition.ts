// 文案字典片段（coalition 子树）——手工维护。键名与占位符规范见 docs/i18n/方案.md。
// 改动本目录任何片段后必须运行 yarn 生成文案（同步 文案键.ts、en-US 与各 index.ts）。

export const coalition = {
    query: {
        "not-in-coalition": "{user} 同志目前不在任何联军中",
        "data-missing": "数据异常：已记录所在联军但未找到联军档案，请联系管理员",
        mine: {
            reply: `{user} 同志！
你的联军信息如下：
■ 名称：{name}
■ 编号：{id}
■ 政体：{polity}
■ 成员：{members} 个
■ 首都：{capital}
今日GDP：{gdp}`,
        },
        "my-permissions": {
            reply: `{user} 同志：
■ 你的联军权限：{level}级
■ 联军编号：{id}
联军操作权限需求：
{detail}`,
            entry: "□ {action}: {level}级",
        },
        info: {
            reply: `{user} 同志的联军信息：
■ 联军名称：{name}
■ 联军编号：{id}
■ 联军成员：{members}
■ 联军首都：{capital}
今日GDP：{gdp}`,
        },
        regions: {
            reply: `{user} 同志：
联军地区列表:
    - {regions}`,
        },
        members: {
            reply: `{user} 同志：
联军成员列表:
{list}`,
            empty: "    -暂无成员",
        },
        "permission-list": {
            reply: `{user} 同志：
{level}级权限成员列表：
{list}`,
            "missing-level": "请指定权限等级：1/2/3/4（或 一级/二级/三级/四级）",
            "invalid-level": "无效权限等级，请使用：1/2/3/4（或 一级/二级/三级/四级）",
            empty: "    - 暂无成员",
        },
        contributions: {
            reply: `{user} 同志：
联军贡献排行：
{list}`,
            empty: "    暂无贡献数据",
        },
        gdp: {
            "range-invalid": "仅支持：当天 / 三天 / 七天",
            reply: `{user} 同志：
联军编号：{id}
{range}资本增量：{value}`,
        },
        supplies: {
            reply: `{user} 同志！
联军资本储备如下：
联军编号：{id}
生活资料：{supplies}`,
        },
        number: {
            reply: `{user} 同志：
联军编号：{id}`,
        },
    },
    lifecycle: {
        found: {
            "alt-detected": "疑似小号禁止组建联军",
            "missing-name": `=====[国家]=====
{user} 同志！
请提供国家名称。
如：组建国家 共和国`,
            "already-in": `=====[国家]=====
{user} 同志！
你已加入联军（{coalition}），无法重复组建。`,
            "already-created": `=====[国家]=====
{user} 同志！
你已组建过联军（{name} / {code}）。`,
            "invalid-length": `=====[国家]=====
{user} 同志！
国名须在2到12字符间`,
            "non-chinese": `=====[国家]=====
{user} 同志！
国家名称只能包含中文。`,
            profane: "国家名称包含不允许的词语",
            duplicate: `=====[国家]=====
{user} 同志！
该国家名称已被{type}使用，请更换名称。`,
            "no-region": "地区已全部分配完毕，暂时无法组建联军。",
            "beacon-title": "联军建国通报",
            "beacon-content": "{user} 成功组建新联军（待改名审核）",
            reply: `联军组建成功！
□ 联军名称: ***
□ 联军编号: {code}
□ 审核工单: #{order}（待审核）

分配的地区: {region}`,
        },
        invite: {
            "specify-target": "请指定目标用户：可以 @对方 或输入 UID",
            "already-member": "{target} 同志已在本联军中",
            "in-other-coalition": "{target} 同志已加入其他联军（{coalition}）",
            "invite-pending": "{target} 同志已有待确认邀请，请等待对方同意（剩余约{seconds}秒）",
            "beacon-title": "联军外交通报",
            "beacon-content": "{user} 已向 {target} 发出加入联军邀请",
            reply: `{user} 同志！
已向 {target} 发出联军邀请。
请对方在 {minutes} 分钟内发送：同意加入联军 {code}
超时后邀请自动失效。`,
        },
        accept: {
            "missing-code": "请提供联军编号，例如：同意加入联军 A12345",
            "already-in": "你已加入联军（{coalition}），无法重复同意邀请",
            "invite-not-found": "未找到你的有效邀请，可能已过期或被撤销",
            "invite-expired": "邀请已过期，请让对方重新发起邀请",
            "coalition-not-found": "联军（{code}）不存在，邀请已失效",
            "already-member": "你已经是 {name} 成员，无需重复同意",
            "region-assigned": "\n■ 新分配地区：{region}",
            "region-none": "\n■ 地区分配：当前无可分配新地区",
            "region-rejoin": "\n■ 地区分配：你曾加入过本联军，不再触发新地区分配",
            "region-cap": "\n■ 地区分配：已达到上限（{cap}块）",
            "beacon-title": "联军人事通报",
            "beacon-content": "{user} 已同意邀请并加入联军",
            reply: `{user} 同志！
你已同意邀请并加入联军：{name}
■ 联军编号：{code}{regionInfo}`,
        },
        kick: {
            "specify-target": "请指定目标用户：可以 @对方 或输入 UID",
            self: "不能移出自己",
            "not-in-coalition": "{target} 同志不在你的联军中",
            "not-in-members": "{target} 同志不在联军成员列表中",
            leader: "不能移出联军元首",
            "no-permission": "权限不足，不能移出同级或更高权限成员",
            "beacon-title": "联军人事通报",
            "beacon-content": "{user} 已将 {target} 移出联军",
            reply: `{user} 同志！
已将 {target} 移出联军
■ 联军编号：{code}`,
        },
        leave: {
            "is-leader": "你是联军元首，无法直接退出联军，请先移交元首身份",
            "beacon-title": "联军人事通报",
            "beacon-content": "{user} 已主动退出联军",
            reply: `{user} 同志！
你已成功退出联军：{name}
■ 联军编号：{code}`,
        },
        coup: {
            fail: "政变失败：你的贡献（{mine}）必须大于前六成员总贡献（{top6}）",
            "beacon-title": "联军政变通报",
            "beacon-content": "{user} 发动政变！！！他已成为新任联军元首与总理",
            reply: `{user} 同志！
政变成功，你已成为新的联军元首与总理
■ 联军编号：{code}
■ 当前政体：{system}`,
        },
    },
    assign: {
        log: {
            empty: "暂无分配记录",
            entry: "{index}. {time}｜{assigner} → {receiver}｜{amount}",
            reply: `{user} 同志：
联军生活资料分配历史：
{list}`,
        },
        supplies: {
            "invalid-amount": "分配数量必须是正整数",
            "target-not-in-coalition": "目标不在你的联军中，无法分配联军储备",
            insufficient: "联军生活资料不足：当前 {have}，需求 {need}",
            "beacon-title": "联军后勤通报",
            "beacon-content": "{user} 向 {target} 分配了 {supplies} 生活资料",
            reply: `{user} 同志：
已向 {target} 分配联军资料 {supplies}
联军剩余资料：{remaining}`,
        },
    },
    power: {
        "specify-target": "请指定目标用户：可以 @对方 或输入 UID",
        "invalid-level": "权限等级必须是 1 到 4 的整数",
        "not-in-coalition": "{target} 同志不在你的联军中",
        "beacon-title": "联军政务通报",
        "set-level": {
            "level4-reserved": "4级权限属于元首/总理职务，请使用设置元首或设置总理",
            self: "不能设置自己的权限等级",
            "democracy-forbidden": "民主制下禁止手动设置成员权限等级",
            "authoritarian-level4": "威权制下不能调整四级权限成员的权限",
            "beacon-content": "{user} 已将 {target} 的成员权限调整为 {level} 级",
            reply: `{user} 同志！
已将 {target} 的权限设置为 {level} 级
■ 联军编号：{code}`,
        },
        "set-permission": {
            "invalid-action": "无效操作名，请使用：{actions}",
            "min-level": "当前政体（{polity}）下，{action} 最低只能设置为 {minLevel} 级",
            "beacon-content": "{user} 将操作「{action}」权限设置为 {level} 级",
            reply: `{user} 同志！
联军权限更新成功
■ 操作：{action}
■ 新需求等级：{level}`,
        },
        "set-role": {
            self: "不能设置自己为目标",
            "only-leader": "{polity}下，仅元首可以设置{post}",
            "operator-level": "{polity}下仅{level}级权限成员可以设置{post}",
            "target-exact": "{polity}下，只能设置{level}级权限成员为{post}",
            "target-min": "{polity}下，{post}目标至少需要{level}级权限",
            "beacon-content": "{user} 已任命 {target} 为联军{post}",
            reply: `{user} 同志！
已将 {target} 设置为联军{post}
■ 联军编号：{code}`,
        },
    },
    polity: {
        invalid: "无效政体，请使用：民主制 / 威权制 / 极权制",
        "already-current": "当前已是{polity}",
        "fail-to-totalitarian":
            "从民主制变更为极权制失败：你的贡献（{mine}）必须大于前六成员总贡献（{top6}）",
        "fail-to-authoritarian":
            "从民主制变更为威权制失败：你的贡献（{mine}）必须大于其他成员平均贡献（{average}）",
        "beacon-content": "{user} 将联军政体由 {old} 调整为 {new}",
        reply: `{user} 同志！
联军政体已切换为：{polity}
■ 联军编号：{code}`,
    },
    tax: {
        "invalid-number": "税率必须是 0 到 100 的数字",
        "out-of-range": "税率必须在 0 到 100 之间",
        "beacon-title": "联军税务通报",
        "beacon-content": "{user} 将联军税率由 {old} 调整为 {new}",
        reply: `{user} 同志！
联军税率设置成功
■ 联军编号：{code}
■ 旧税率：{old}
■ 新税率：{new}`,
    },
};
