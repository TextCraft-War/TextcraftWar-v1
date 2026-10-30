// 文案字典片段（military 子树）——手工维护。键名与占位符规范见 docs/i18n/方案.md。
// 改动本目录任何片段后必须运行 yarn 生成文案（同步 文案键.ts、en-US 与各 index.ts）。

export const military = {
    "army-view": {
        "no-coalition": "你不在任何联军中，无法查看他国军队",
        "data-error": "联军数据异常",
        "permission-denied": "查看他国军队需要本联军 {level} 级及以上权限",
        "no-commander": "无主",
        unknown: "未知",
        motorized: "（摩托化）",
    },
    "army-list": {
        reply: "====[{name} 军队列表]====\n{list}",
        entry: "■ #{id} 第{number}军【{status}】{name} | 指挥官：{commander} | 兵力 {count}",
        empty: "{name} 当前没有军队",
        "not-found": "未找到联军：{id}",
        "permission-denied": "查看他国军队列表需要本联军 {level} 级及以上权限",
    },
    "army-detail": {
        reply: `====[军队 #{id} 详情]====
■ 名称：{name}（第{number}军）
■ 联军：{coalition} | 指挥官：{commander}
■ 状态：{status} | 命令：{command}
---- 兵力 ----
■ 士兵：{soldiers}（持枪 {armed} / 无枪 {unarmed}）
■ 经验值：{xp}
---- 攻击面板 ----
■ 软攻 {soft}  | 硬攻 {hard}
■ 突破 {breakthrough}  | 防御 {defense}
■ 装甲 {armor}  | 穿甲 {pierce}
■ 宽度 {width} | 速度 {speed} km/h{motorized}
---- 地形修正（所在地区） ----
■ 地区：{region}（{terrain}）
■ 战场宽度：{battlefieldWidth}{overwide}
■ 攻击修正：基础 {attackBase} × 地形 {attackTerrain} × 地貌 {attackGeo} = {attackTotal}
{speedMod}
■ 硬度 {hardness}% | 组织度 {organization}
---- 地貌占比 ----
{terrainDetail}`,
        "speed-motorized":
            "■ 速度修正：基础 {base} × 地形 {terrain} × 地貌 {geo} × 摩托化 {motor} = {total} km/h（已摩托化）",
        "speed-infantry":
            "■ 速度修正：基础 {base} × 地形 {terrain} × 地貌 {geo} = {total} km/h（步兵行军）",
        overwide: " ⚠️ 超宽 {over}（惩罚 -{penalty}）",
        "terrain-1": "  水域 {water}%  | 雪地 {snow}%",
        "terrain-2": "  草地 {grass}%  | 荒地 {wasteland}%",
        "terrain-3": "  森林 {forest}%  | 城镇 {urban}%",
    },
    "view-army": {
        reply: `====[军队 #{id}]====
■ 名称：{name}（第{number}军）
■ 所属联军：{coalition}
■ 指挥官：{commander}
■ 状态：{status}（{region}{marching}）
■ 当前命令：{command}
---- 兵力 ----
■ 士兵：{soldiers}（持枪 {armed} / 无枪 {unarmed}）
■ 经验值：{xp}
{equipment}
---- 面板（现算） ----
■ 软攻 {soft} | 硬攻 {hard}
■ 突破 {breakthrough} | 防御 {defense}
■ 装甲 {armor} | 穿甲 {pierce}
■ 组织度 {organization}（当前 {organizationPercent}%）{orgWarning}
■ HP {hp}（当前 {hpPercent}%）
■ 宽度 {width} | 速度 {speed} km/h{motorized}
■ 装甲率 {armorRate}%`,
        marching: " → {target}（预计 {eta}）",
        "equipment-present": "---- 装备（持有/有效）----\n{list}",
        "equipment-empty": "---- 装备 ----\n  （无）",
        entry: "  {name}：{owned}（有效 {effective}）",
        "org-warning": " ⚠️ 一打就溃",
    },
    "view-battle": {
        reply: `====[{region}地区 战斗概况]====
■ 回合数：{rounds}
■ 开始时间：{startedAt}
---- 进攻方（{attacker}）----
{attackerList}
---- 防守方（{defender}）----
{defenderList}`,
        "need-region": "请指定地区编号",
        "no-battle": "{region} 地区当前没有进行中的战斗",
        entry: "  ■ #{id} 第{number}军（{commander}）组织度 {organization}%",
        "empty-side": "  （无）",
    },
    scout: {
        "need-region": "请指定地区编号，例如：侦察 1080",
        "no-scout": "{user} 同志：你没有侦察机，无法进行空中侦察（可通过军事生产获得）",
        reply: `====[侦察报告：{region}地区]====
---- 驻军（{garrisonCount} 支）----
{garrison}
---- 来袭敌军（{incomingCount} 支）----
{incoming}`,
        "garrison-entry":
            "  ■ #{id} 第{number}军（{coalition}）状态 {status}｜士兵 {soldiers}｜{organization} / {hp}",
        "incoming-entry": "  ■ #{id} 第{number}军（{coalition}）预计 {eta} 抵达",
    },
    rank: {
        award: {
            "invalid-rank": "无效军衔，可选：{list}",
            "via-political": "政治任命",
            "via-military": "军事任免",
            reply: `====[授衔]====
{target} 被授予【{rank}】军衔
■ 途径：{via}
■ 授予者：{user}`,
        },
        revoke: {
            reply: `====[褫夺军衔]====
{target} 的军衔已被褫夺
{detail}`,
            "has-armies": "■ 其指挥的 {count} 支军队已转为无主状态，可通过【任命指挥官】重新指派",
            "no-armies": "■ 其名下没有军队",
        },
        mine: {
            "none-reply": `====[我的军衔]====
{user} 同志，你目前没有军衔
■ 无军衔无法组建军队，请等待联军授衔`,
            reply: `====[我的军衔]====
{user} 同志：【{rank}】
■ 来源：{source}
■ 可建军数量：{armies} / {limit}
■ 单军兵力上限：{cap}`,
            privilege: "■ 将官特权：可指挥本国任何军队、可任免尉官",
            unlimited: "不限",
        },
        commander: {
            "permission-denied": "权限不足：任命指挥官需要联军 {level} 级及以上权限",
            "not-own-army": "只能任命本联军的军队",
            reply: "====[任命指挥官]====\n{target} 已接任军队 #{id}（{name}）指挥官",
        },
    },
    "name-army": {
        "not-own-army": "只能命名本联军的军队",
        reply: `====[军队命名]====
命名申请已提交审核（工单 #{ticket}）
■ 军队：#{id}（第{number}军）
■ 新名称：{name}
■ 审核通过后生效`,
    },
    "build-army": {
        found: {
            reply: `====[组建军队]====
{user} 同志，军队组建成功！
■ 军队编号：#{id}
■ 番号：第{number}军
■ 名称：{name}
{pending}
■ 下一步：扩军 <编号> <人力>、发枪 <编号> <数量>、分配装备 <编号> <装备> <数量>`,
            "custom-pending": "■ 自定义名称已提交审核（工单 #{ticket}），审核通过后生效",
            "custom-hint": "■ 可使用【军队命名 军队编号 名称】自定义名称",
        },
        disband: {
            "not-own-army": "只能解散本联军的军队",
            "permission-denied": "权限不足：只有指挥官本人或联军 {level} 级及以上权限才能解散军队",
            reply: `====[解散军队]====
军队 #{id}（{name}）已解散
■ 装备已返还库存，士兵已转为工人`,
        },
    },
    action: {
        "not-own-army": "只能指挥本联军的军队",
        move: {
            reply: `====[进军]====
军队 #{id}（{name}）已向 {region} 开拔
■ 预计行军：{duration}
■ 预计到达：{eta}
■ 若目标地区有敌军驻扎，抵达后将触发战斗`,
            "duration-hours": "{hours} 小时 {minutes} 分钟",
            "duration-minutes": "{minutes} 分钟",
        },
        order: {
            reply: "军队 #{id}（{name}）{result}",
            "retreat-accepted": "已接到撤退命令，将在下一轮结算时撤离战斗",
            "hold-accepted": "已接到死守命令：组织度归零也不会撤退，战至最后一兵一卒",
            "cancel-accepted": "死守命令已取消，恢复正常作战",
        },
    },
    supply: {
        "not-own-army": "只能操作本联军的军队",
        equip: {
            issued: "已向军队 #{id} 拨出【{equipment}】×{count}",
            reclaimed: "已从军队 #{id} 回收【{equipment}】×{count}",
        },
        rifle: {
            "invalid-count": "发枪数量必须为正整数（回收请用：分配装备 编号 步兵装备 负数）",
            reply: "已向军队 #{id} 发放步兵装备 ×{count}",
        },
        expand: {
            reply: `====[扩军]====
军队 #{id}（{name}）扩编 {count} 人
■ 现有兵力：{total}
■ 你的工人已同步扣减`,
        },
        cut: {
            reply: `====[裁军]====
军队 #{id}（{name}）裁减 {count} 人
■ 现有兵力：{total}
■ 士兵已转为你的工人`,
        },
    },
};
