// 文案字典片段（region 子树）——手工维护。键名与占位符规范见 docs/i18n/方案.md。
// 改动本目录任何片段后必须运行 yarn 生成文案（同步 文案键.ts、en-US 与各 index.ts）。

export const region = {
    build: {
        "no-region": "未驻扎地区",
        "not-local": "你当前驻扎在 {region}，仅驻扎在本地区的玩家可{action}",
        "not-local-build": "你当前驻扎在 {region}，仅驻扎在本地区的玩家可修建地区建筑",
        "no-production-count": "生产次数不足",
        "zero-productivity": "当前生产力为零，无法修建",
        "steel-cost": "■ 钢铁消耗：{value}",
        "aluminum-cost": "■ 金属铝消耗：{value}",
        usage: `=====[地区建筑]=====
格式：修建地区建筑 <建筑类型> [轮次]
支持：{buildings}
说明：每轮按当前生产力修建，消耗工资、资源与生产次数`,
        "invalid-rounds": "请输入有效轮次（正整数）",
        "tech-insufficient": "科技等级不足，修建{name}需要科技等级 {tech}",
        "at-capacity": "{name}已达上限（{current} / {capacity}）",
        "insufficient-per-round": "单轮生产力不足，修建{name}每轮至少需要 {required} 生产力",
        "insufficient-resources": "资源或生活资料不足，无法完成任意一轮修建",
        reply: `{user} 同志：
■ 地区：{region}（{regionId}）
■ 修建类型：{type}
■ 科技需求：{tech}
■ 执行轮次：{actual} / {requested}
■ 本次增量：{delta}
■ 当前容量：{current} → {updated} / {capacity}
■ 工资消耗：{wage}`,
    },
    "special-facility": {
        "no-production-count": "生产次数不足",
        "tech-insufficient": "科技等级不足，修建{name}需要科技等级 {tech}",
        "zero-productivity": "当前生产力为零，无法修建",
        "not-local": "你当前驻扎在 {region}，仅驻扎在本地区的玩家可修建{name}",
        "invalid-rounds": "请输入有效轮次（正整数）",
        "insufficient-resources": "资源或生活资料不足，无法完成任意一轮修建",
        built: "{name}#{index} 已建成",
        "no-more-investment": "{name}#{index} 当前无需继续投入",
        "status-done": "■ 状态：建造完成",
        "status-building": "■ 状态：建设中",
        reply: `{user} 同志：
■ 地区：{region}（{regionId}）
■ 修建目标：{name}#{index}
■ 科技需求：{tech}
■ 总需求生产力：{required}
■ 本次投入生产力：{invested}
■ 建造进度：{from} → {to} / {required}
■ 工资消耗：{wage}`,
    },
    fortress: {
        "invalid-rounds": "请输入有效轮次（正整数）",
        "max-level": "地区堡垒已达最高等级（Lv.{level}）",
        "tech-insufficient": "科技等级不足，升级到堡垒 Lv.{level} 需要科技等级 {tech}",
        "insufficient-resources": "资源或生活资料不足，无法完成任意一轮修建",
        "insufficient-productivity":
            "生产力不足：升到 Lv.{level} 需要一次性投入 {required} 生产力（当前每轮 {perRound}，可执行 {rounds} 轮，合计 {total}），请先扩充工人或生产技术",
        "status-done": "■ 状态：升级完成",
        "status-failed": "■ 状态：生产力不足，未升级",
        reply: `{user} 同志：
■ 地区：{region}（{regionId}）
■ 堡垒等级：Lv.{from} → Lv.{to}
■ 目标升级：Lv.{target}
■ 科技需求：{tech}
■ 本次投入生产力：{invested}
■ 工资消耗：{wage}`,
    },
    station: {
        mine: {
            "not-deployed": "{user} 同志当前未驻扎，请发送：驻扎 地区编号",
            "no-governor": "暂无",
            "no-country": "无",
            reply: `{user} 同志！
■ 驻扎地区：{region}（{regionId}）
■ 地区总督：{governor}
■ 控制国家：{country}`,
        },
        deploy: {
            already: "{user} 同志已驻扎在 {region}（{regionId}）",
            "old-line": "■ 原驻扎地区：{old}",
            reply: `{user} 同志！
驻扎已更新成功
■ 当前驻扎地区：{region}（{regionId}）`,
        },
    },
    info: {
        reply: `【城市情报】
{name}
■ 地区编号：{regionId}
■ 坐标：
{coords}
■ 地区地形：{terrain}
□ 归属联军：{country}
□ 地区总督：{governor}
{capacities}
■ 炼钢厂: {steelPlants}
■ 电解铝厂: {aluminumPlants}`,
        "capacity-entry": "· {label}: {value}",
        "label-infra": "基建",
        "label-airfield": "机场",
        "label-road": "公路",
        "label-residential": "居民",
        "label-warehouse": "仓储",
        "label-harbor": "港口",
        "unit-yi": "亿",
        "unit-wan": "万",
    },
    terrain: {
        reply: `【地区地形情报】
{user} 同志！
■ 地区编号: {regionId}
■ 坐标: {coords}
■ 格子尺寸: {size} ({area}k km²)
■ 海洋: {ocean}
地区地形概况:
■ 平均海拔: {avgElevation}
□ 最大海拔: {maxElevation}
□ 最小海拔: {minElevation}
□ 地区崎岖度: {ruggedness}
地区地貌占比：
□ 水域: {water}%
□ 雪地: {snow}%
□ 草地: {grass}%
□ 荒地: {wasteland}%
□ 森林: {forest}%
□ 城镇: {urban}%`,
        "ocean-yes": "是",
        "ocean-no": "否",
    },
    industry: {
        reply: `【地区工业】
{name}
■ 地区编号：{regionId}
■ 坐标：{coords}
■ 电解铝厂：{idleAluminum} / {totalAluminum}（空闲/总量）
□ 电解铝厂在用：{busyAluminum}
■ 炼钢厂：{idleSteel} / {totalSteel}（空闲/总量）
□ 炼钢厂在用：{busySteel}`,
    },
    distance: {
        "missing-args": "请提供起点和终点地区编号，例如：距离 00000 15979",
        reply: `【距离查询】
■ 起点：
{fromCoords}
■ 终点：
{toCoords}
■ 直线距离：{distance}
■ 方向：{direction}`,
    },
    nearby: {
        reply: `【附近地区】
{name}
■ 地区编号：{regionId}
■ 坐标：{coords}
■ 相邻地区：`,
        entry: "  {direction} {regionId} — {distance}",
    },
    reactor: {
        title: "【地区核反应堆】",
        reply: `{title}
{name}
■ 地区编号：{regionId}
■ 司令：{commander}
{count}
□ 反应堆详情：
{facilities}`,
        count: "■ 反应堆数量：{count}",
        "facility-entry": `  - 反应堆#{id}
    · 状态：{status}
    · 建造进度：{progress}%
    · 建造时间：{time}
    · 最近制备：
{logs}`,
        "facility-empty": "  - 暂无核反应堆",
        "status-busy": "制备中",
        "status-idle": "空闲",
        "log-entry": "      · {time}，{maker} 制备 {product} x{count}",
        "log-empty": "      · 暂无制备记录",
        "time-missing": "未记录",
    },
    centrifuge: {
        title: "【地区高速离心级联】",
        reply: `{title}
{name}
■ 地区编号：{regionId}
■ 司令：{commander}
{count}
□ 离心机组详情：
{facilities}`,
        count: "■ 离心机组数量：{count}",
        "facility-entry": `  - 离心机组#{id}
    · 状态：{status}
    · 建造进度：{progress}%
    · 建造时间：{time}
    · 最近制备：
{logs}`,
        "facility-empty": "  - 暂无高速离心级联",
        "status-busy": "制备中",
        "status-idle": "空闲",
        "log-entry": "      · {time}，{maker} 制备 {product} x{count}",
        "log-empty": "      · 暂无制备记录",
        "time-missing": "未记录",
    },
    "bio-lab": {
        title: "【地区生物实验室】",
        reply: `{title}
{name}
■ 地区编号：{regionId}
■ 司令：{commander}
{count}
□ 实验室详情：
{facilities}`,
        count: "■ 实验室数量：{count}",
        "facility-entry": `  - 实验室#{id}
    · 状态：{status}
    · 建造进度：{progress}%
    · 建造时间：{time}
    · 最近制备：
{logs}`,
        "facility-empty": "  - 暂无生物实验室",
        "status-busy": "制备中",
        "status-idle": "空闲",
        "log-entry": "      · {time}，{maker} 制备 {product} x{count}",
        "log-empty": "      · 暂无制备记录",
        "time-missing": "未记录",
    },
    smelt: {
        usage: `=====[地区工业]=====
格式：地区炼钢 <数量>
说明：消耗铁矿石，经地区炼钢厂转化为钢铁（单厂单次上限200）
■ 当前地区：{name}（{regionId}）
■ 空闲炼钢厂：{idle}`,
        "not-local": "你当前驻扎在 {region}，仅驻扎在本地区的玩家可使用地区炼钢",
        "invalid-count": "请输入有效的炼钢数量（正整数）",
        "no-facility": "当前地区无空闲炼钢厂（地区：{region}）",
        "ore-insufficient": "铁矿石不足，当前铁矿石：{count}",
        "workers-short": "工人不足，地区炼钢需要至少{minWorkers}工人",
        "supplies-short": "生活资料不足，地区炼钢需要至少{minSupplies}生活资料",
        reply: `{user} 同志：
■ 地区：{name}（{regionId}）
■ 钢铁：{oldSteel} → {newSteel}
■ 铁矿石：{oldOre} → {newOre}
■ 空闲炼钢厂：{oldIdle} → {newIdle}
■ 发出工资：{wage}`,
    },
    electrolysis: {
        usage: `=====[地区工业]=====
格式：地区电解铝 <数量>
说明：消耗铝土矿，经地区电解铝厂转化为金属铝（单厂单次上限30）
■ 当前地区：{name}（{regionId}）
■ 空闲电解铝厂：{idle}`,
        "not-local": "你当前驻扎在 {region}，仅驻扎在本地区的玩家可使用地区电解铝",
        "invalid-count": "请输入有效的电解数量（正整数）",
        "no-facility": "当前地区无空闲电解铝厂（地区：{region}）",
        "ore-insufficient": "铝土矿不足，当前铝土矿：{count}",
        "workers-short": "工人不足，地区电解铝需要至少{minWorkers}工人",
        "supplies-short": "生活资料不足，地区电解铝需要至少{minSupplies}生活资料",
        reply: `{user} 同志：
■ 地区：{name}（{regionId}）
■ 金属铝：{oldAluminum} → {newAluminum}
■ 铝土矿：{oldBauxite} → {newBauxite}
■ 空闲电解铝厂：{oldIdle} → {newIdle}
■ 发出工资：{wage}`,
    },
    refine: {
        action: "发起制取",
        "unknown-product": "未知制取物：{product}",
        "invalid-product": "未知制取物，请选择：{products}",
        "no-facility": "该地区暂无{name}，请先修建",
        "busy-own": "你正在{name}#{id}制取中，请先完成当前制取",
        "building-not-found": "建筑#{id} 不存在，该地区{name}编号为：{ids}",
        "building-incomplete": "建筑#{id} 尚未建造完成，无法制取",
        "building-busy": "建筑#{id} 正在制取中，请选择空闲建筑",
        "no-idle-building": "该地区没有已建成且空闲的{name}，无法制取",
        "resource-insufficient": "资源不足：需要 {resource}{needed}，你拥有 {owned}",
        "cost-entry": "{resource}{value}",
        reply: `{user} 同志：
■ 地区：{region}（{regionId}）
■ 建筑目标：#{id}
■ 制取目标：{product} x{count}
■ 消耗：{costs}
■ 制取开始时间：{time}
■ 预计需要：{hours} 小时`,
    },
    extract: {
        action: "提取制取产物",
        "no-busy-building": "未找到正在制备的目标建筑，请指定建筑编号或等待制备完成后再提取",
        "building-not-found": "建筑#{id} 未找到",
        "building-not-busy": "建筑#{id} 当前未在制备中",
        "time-missing-record": "建筑#{id} 的制备时间记录缺失，无法判断是否完成",
        "not-finished": "制取尚未完成，还需约 {remaining} 小时（已过 {elapsed} 小时）",
        reply: `{user} 同志：
■ 地区：{region}（{regionId}）
■ 建筑：#{id}
■ 成果：{product} x{count}
■ 完成时间：{time}`,
    },
    perms: {
        jet: {
            "invalid-args": "参数无效，请使用：允许 / 禁止（可选地区编号）",
            "same-state": "{region}（{regionId}）当前已是该战机权限状态",
            reply: `{user} 同志！
地区机场战机权限已更新
■ 地区：{region}（{regionId}）
■ 新权限：{permission}`,
            allow: "允许在机场使用战斗机",
            deny: "禁止在机场使用战斗机",
        },
        airport: {
            "invalid-args": "参数无效，请使用：允许 / 限制（可选地区编号）",
            "same-state": "{region}（{regionId}）当前已是该机场权限状态",
            reply: `{user} 同志！
地区机场权限已更新
■ 地区：{region}（{regionId}）
■ 新权限：{permission}`,
            allow: "允许非联军成员使用机场",
            deny: "仅联军成员可使用机场",
        },
        garrison: {
            "invalid-args": "参数无效，请使用：允许 / 限制（可选地区编号）",
            "same-state": "{region}（{regionId}）当前已是该驻扎权限状态",
            reply: `{user} 同志！
地区驻扎权限已更新
■ 地区：{region}（{regionId}）
■ 新权限：{permission}`,
            allow: "允许非联军成员驻扎",
            deny: "仅联军成员可驻扎",
        },
        appoint: {
            "missing-target": "请指定目标玩家名称",
            "not-found": "未找到玩家「{user}」，请输入已注册玩家的名称",
            "not-member": "「{user}」不是本地区控制联军的成员，无法担任该职务",
        },
    },
    commander: {
        "same-state": "{region}（{regionId}）已经是 {user} 担任司令",
        "beacon-title": "地区军事变更",
        "beacon-content": "{user} 在 {region}（{regionId}）任免地区司令为 {target}",
        reply: `{user} 同志！
地区司令已更新
■ 地区：{region}（{regionId}）
■ 原司令：{old}
■ 新司令：{target}`,
    },
    governor: {
        "same-state": "{region}（{regionId}）已经是 {user} 担任总督",
        "beacon-title": "地区政务变更",
        "beacon-content": "{user} 在 {region}（{regionId}）任免地区总督为 {target}",
        reply: `{user} 同志！
地区总督已更新
■ 地区：{region}（{regionId}）
■ 原总督：{old}
■ 新总督：{target}`,
    },
};
