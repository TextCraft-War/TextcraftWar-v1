// 文案字典片段（player 子树）——手工维护。键名与占位符规范见 docs/i18n/方案.md。
// 改动本目录任何片段后必须运行 yarn 生成文案（同步 文案键.ts、en-US 与各 index.ts）。

export const player = {
    register: {
        "already-registered": "同志，你已经注册过了（UID: {uid}）",
        reply: `{user} 同志 注册成功
□ 新玩家注册奖励:
■ 工人：{workers}
■ 钢铁：{steel}
■ 石油：{oil}
■ 生活资料：{supplies}

发送[帮助]查看指令表
发送[词典]查看设定`,
    },
    produce: {
        work: {
            "no-attempts": `【工业生产】
{user} 同志：
□ 生产次数不足`,
            "no-space": `【工业生产】
{user} 同志：
□ 厂房空间不够
□ 需求：{workers}/{factory}
□ 命令：扩建厂房/领取厂房
□ 其他命令：工人休假/召回工人`,
            reply: `【工业生产】
{user} 同志：
====成功进行生产====
■ 工人：{workers}
■ 总产出：{output}
■ 总盈利：{profit}
■ 联军税收：{tax}
■ 实际到手：{net}
■ 稳定度：{oldStability} → {newStability}`,
        },
        military: {
            "item-not-found": '物品 "{item}" 不存在。可用物品：{items}',
            "tech-insufficient": "科技等级不足！需要 {need}, 现有 {have}",
            "infantry-batch": "步兵装备每次最少生产100，且数量需为100的整数倍",
            "attr-missing": "物品属性映射错误",
            usage: `====[军事生产]====
□ 格式：
'军事生产 物品 数量'
□ 可生产物品：
{items}`,
            "count-missing": "请指定要生产的数量",
            "count-invalid": "请输入有效的数量",
            "no-attempts": "生产次数不足",
            "productivity-short": "生产力不足！需要 {need}, 现有 {have}",
            "supplies-short": "生活资料不足！需要 {need}, 现有 {have}",
            "steel-short": "钢铁不足！需要 {need}, 现有 {have}",
            "aluminium-short": "金属铝不足！需要 {need}, 现有 {have}",
            "detail-steel": "■ 钢铁：-{amount}",
            "detail-aluminium": "■ 金属铝：-{amount}",
            "detail-supplies": "■ 生活资料：-{amount}",
            result: `====[军事生产]====
{user} 同志：
成功生产 {count} 个 {item}
{details}`,
        },
        expand: {
            invalid: `【工业扩建】
{user} 同志：
□ 请输入正整数数量
□ 示例：扩建厂房 5000（缺省 5000）`,
            "steel-short": `【工业扩建】
{user} 同志：
□ 钢铁不足：（吨）
需要 {cost}
□ 当前钢铁：{have}`,
            done: `【工业扩建】
{user} 同志：
===扩建完成===
□ 厂房：{oldFactory} → {newFactory}
□ 钢铁：{oldSteel} → {newSteel}`,
        },
        "upgrade-tech": {
            "invalid-level": `请输入有效的目标等级！
例如：改进生产技术到 100`,
            "level-cap": "目标等级不能超过150！当前上限：150级",
            "level-too-low": "目标等级必须高于当前等级！当前：{level}级",
            "tech-short": `{user} 同志！
您的科技等级不足！
需要{need}级科技
当前科技等级：{have}级`,
            "supplies-short": "生活资料不足！需要：{need}，还差：{missing}",
            done: `===[征战文游]===
{user} 同志：
成功改进生产技术
■生产技术：{from}→{to} (+{levels}级)
■生活资料：{supplies} (-{cost})`,
            timeout: `=====[生产管理]=====
{user} 同志！
改进生产技术到 {level} 的操作已超时`,
            confirm: `【工业生产】
□从{from}到{to}
■需求科技等级：{tech}
■需求生活资料：{supplies}
□请在30秒内再次发送命令确认：
改进生产技术到 {to}`,
        },
    },
    tech: {
        "use-blueprint": {
            "count-invalid": "请输入要使用的科技蓝图数量",
            "not-enough": "你的科技蓝图不足，当前数量：{have}",
            cap: "你最多可以使用{max}张科技蓝图（达到等级上限）",
            reply: `===[征战文游]===
{user} 同志：
成功投入科技生产
■科技级别：{oldLevel} → {newLevel}
■科技蓝图：{oldBlueprints} → {newBlueprints}`,
        },
        raise: {
            "supplies-short": "生活资料不足！当前拥有：{have}，需要：{need}",
            "tech-cap": "科技已达到上限（3000级），无法继续提升！",
            "invalid-amount": `请输入有效的生活资料数量！
例如：提升科技 10000`,
            "reply-upgraded": `===[征战文游]===
{user} 同志：
成功投入科技生产
■ 科技级别：{oldLevel}→{newLevel} (+{levels}级)
■ 科技池：{pct}% ({delta}%)
■ 生活资料：{supplies} (-{cost})`,
            reply: `===[征战文游]===
{user} 同志：
成功投入科技生产
■ 科技池：{pct}% ({delta}%)
■ 生活资料：{supplies} (-{cost})`,
        },
        "raise-to": {
            "invalid-level": `请输入有效的目标等级！
例如：提升科技到 100`,
            "level-cap": "目标等级不能超过3000！当前上限：3000级",
            "level-too-low": "目标等级必须高于当前等级！当前：{level}级",
            "supplies-short": "生活资料不足！需要：{need}，还差：{missing}",
            reply: `===[征战文游]===
{user} 同志：
成功投入科技生产
■科技级别：{from}→{to} (+{levels}级)
■生活资料：{supplies} (-{cost})`,
        },
    },
    bunker: {
        build: {
            usage: `====[地堡建设]====
□格式：修建地堡 <类型>
□支持：{types}
□地下工厂：2000万生产力
□地下机库：1000万生产力
□地下弹药库：200万生产力`,
            "not-found": "地堡类型不存在。支持：{types}",
            "no-attempts": "生产次数不足",
            "already-built": "{name}已建造完毕",
            "zero-productivity": "生产力为零",
            "supplies-short": "生活资料不足，无法支付工人工资",
            "status-done": "✓已完成",
            "status-progress": "{percent}%",
            reply: `====[地堡建设]====
{user} 同志：
□ 类型：{name}
□ 投入生产力：{invested}
□ 消耗工资：{wage}
□ 累计投入：{old} → {new}
□ 状态：{status}`,
        },
        transfer: {
            "usage-ground": `====[工业生产]====
□格式：转入地面 物资 数量
□示例：转入地面 战斗机 100
□物资：{items}`,
            "usage-underground": `====[工业生产]====
□格式：转入地下 物资 数量
□示例：转入地下 战斗机 100
□物资：{items}`,
            "invalid-count": "请输入正确的数量",
            "not-found": "物资不存在。支持：{items}",
            "underground-short": "地下{name}不足！当前：{count}",
            "ground-short": "{name}不足！当前：{count}",
            "bunker-not-built": "地堡未建造，无法转入",
            "reply-ground": `====[工业生产]====
成功转入地面
■ {name}：{old} → {new}`,
            "reply-underground": `====[工业生产]====
成功转入地下
■ {name}：{old} → {new}`,
        },
        mine: {
            built: "✓已建造",
            "not-built": "✗未建造",
            reply: `=====[我的地堡]=====
 {user} 同志：
■ 地下工厂：{factory}
■ 地下机库：{hangar}
■ 地下弹药库：{ammo}`,
        },
        "underground-factory": {
            reply: `====[地下工厂]====
{user} 同志：
■ 地下工人：{workers}`,
        },
        "underground-ammo": {
            reply: `====[地下弹药库]====
{user} 同志：
■ 地下火箭弹：{rockets}
■ 地下防空弹药：{ammo}`,
        },
        "underground-hangar": {
            reply: `====[地下机库]====
{user} 同志：
■ 侦察机：{scout}
■ 战斗机：{fighter}
■ 预警机：{awacs}
■ 战术轰：{tacticalBomber}
■ 战略轰：{strategicBomber}
■ 隐轰：{stealthBomber}
■ 大运：{heavyTransport}
■ 小运：{lightTransport}`,
        },
    },
    worker: {
        hire: {
            "data-missing": "全球劳动力市场数据缺失，请联系管理员",
            usage: `{user} 同志：
每天从全球劳力市场招募工人
价格为全球平均工资的6倍
■示例：招募工人 10`,
            "invalid-count": "请输入正确的数量",
            "over-limit": "超出每日招募限额",
            "market-short": "可招募的工人不足",
            "supplies-short": "你的生活资料不足",
            reply: `{user} 同志：
成功招募工人
■ 工人数量：{oldWorkers} → {newWorkers}
■ 每日限额：{oldLimit} → {newLimit}
■ 生活资料：
{oldSupplies} → {newSupplies}`,
        },
        recall: {
            "invalid-count": "请输入要召回的工人数量\n例如：`召回工人 1000`",
            "workers-short": "工人不足！当前休假工人：{have}，无法召回{count}个工人",
            "not-produced": "当前小时内还未生产过，无法召回工人",
            reply: `====[工人召回]====
{user} 同志：
□ 休假工人：{old} → {new}`,
        },
        vacation: {
            "invalid-count": "请输入要休假的工人数量（正整数）\n例如：`工人休假 1000`",
            "workers-short": "工人不足！当前工人：{have}，无法休假{count}个工人",
            "already-produced": "当前小时内生产过了，无法休假工人",
            reply: `{user} 同志：
■ 工人：{oldWorkers} → {newWorkers}
■ 休假工人：{oldVacation} → {newVacation}
■ 稳定度：{oldStability} → {newStability}
□ 休假比值：{ratio}%`,
        },
        wage: {
            "missing-value": "请输入要设置的工资数额\n例如：`设置工资 5`",
            "not-integer": "工资必须是整数！",
            "out-of-range": `【设置工资】
{user} 同志：
□ 工资不符合要求
□ 有效范围：0 ~ {max}
□ 您设置的值：{value}`,
            stable: "✓ 稳定",
            unstable: "✗ 不稳定",
            reply: `【设置工资】
{user} 同志：
===工资设置成功===
■ 当前工资：{wage}
■ 最低工资：{min}
■ 状态：{status}`,
        },
        market: {
            reply: `=====[全球资源]=====
□ 全球劳动力市场:
{workers}
■ 命令示例：招募工人 10`,
        },
    },
    checkin: {
        already: `{user} 同志！
您今天已签到过了！`,
        reply: `===[征战文游]===
{user} 同志！
今日报告，获得物资：
■ 工人：+{workers}
■ 石油：+{oil}
■ 钢铁：+{steel}
■ 生活资料：+{supplies}
□ 厂房已重置（如果不足）`,
    },
    query: {
        profile: {
            reply: `===[征战文游]===
{user} 同志：
■ 生活资料：{supplies}
■ 我的工人：{workers}
■ 科技等级：{tech}`,
        },
        "full-profile": {
            reply: `=====[征战文游]=====
{user} 同志：
■ 生活资料：{supplies}
■ 科技/生产技术：{tech}/{produceTech}
■ 工人/地下/休假：{workers}/{underground}/{vacation}
■ 石油：{oil}
■ 钢铁：{steel}`,
        },
        workers: {
            reply: `【情报查询】
==公开情报==
{user}
■ 地面工人：{workers}
■ 休假工人：{vacation}
■ 劳动报酬：{wage}
■ 生产技术：{tech}
■ 生产力：{productivity}
■ 厂房容量：{factory}`,
        },
        tech: {
            reply: `===[征战文游]===
{user} 同志：
■ 科技等级：{level}
■ 科技蓝图：{blueprints}
■ 科技池进度：{progress}%
■ 科技池容量：{capacity}`,
        },
        "production-count": {
            reply: `【情报查询】
{user} 同志！
■ 生产次数：{count}`,
        },
        resources: {
            reply: `【情报查询】
==公开情报==
{user}
■ 石油：{oil}
■ 钢铁：{steel}
■ 金属铝：{aluminium}
■ 铁矿石：{ironOre}
■ 铝土矿：{bauxite}`,
        },
        shared: {
            "intel-reply": `【情报查询】
{user}
{list}`,
            "entry-steel": "■ 钢铁：{value}",
            "entry-iron-ore": "■ 铁矿石：{value}",
            "entry-bauxite": "■ 铝土矿：{value}",
            "entry-aluminium": "■ 金属铝：{value}",
            "entry-uranium-ore": "■ 铀矿：{value}",
            "entry-enriched-uranium": "■ 浓缩铀：{value}",
            "entry-plutonium": "■ 钚：{value}",
        },
        equipment: {
            reply: `====[我的装备]====
{user} 同志：
{list}`,
            "group-basic": "【基础】",
            "group-artillery": "【火炮】",
            "group-tank": "【坦克】",
            "group-support": "【支援车辆】",
            "group-air": "【空军】",
            "group-ammo": "【弹药】",
            "entry-infantry": "■ 步兵装备：{value}",
            "entry-truck": "■ 卡车：{value}",
            "entry-field-gun": "■ 野战炮：{value}",
            "entry-gun": "■ 火炮：{value}",
            "entry-rocket-artillery": "■ 火箭炮：{value}",
            "entry-train-gun": "■ 列车炮：{value}",
            "entry-amphibious-tank": "■ 两栖坦克：{value}",
            "entry-light-tank": "■ 轻型坦克：{value}",
            "entry-medium-tank": "■ 中型坦克：{value}",
            "entry-heavy-tank": "■ 重型坦克：{value}",
            "entry-modern-tank": "■ 现代坦克：{value}",
            "entry-apc": "■ 装甲运兵车：{value}",
            "entry-amphibious-apc": "■ 两栖装甲运兵车：{value}",
            "entry-tank-destroyer": "■ 坦克歼击车：{value}",
            "entry-self-propelled-aa": "■ 自行防空车：{value}",
            "entry-scout": "■ 侦察机：{value}",
            "entry-fighter": "■ 战斗机：{value}（巡航：{patrol}）",
            "entry-awacs": "■ 预警机：{value}（巡航：{patrol}）",
            "entry-tactical-bomber": "■ 战术轰炸机：{value}",
            "entry-strategic-bomber": "■ 战略轰炸机：{value}",
            "entry-stealth-bomber": "■ 隐形轰炸机：{value}",
            "entry-heavy-transport": "■ 大运：{value}",
            "entry-light-transport": "■ 小运：{value}",
            "entry-rocket": "■ 火箭弹：{value}",
            "entry-aa-ammo": "■ 防空弹药：{value}",
            "entry-light-bomb": "■ 轻型航弹：{value}",
            "entry-heavy-bomb": "■ 重型航弹：{value}",
        },
        "army-gear": {
            reply: `====[我的陆军装备]====
{user} 同志：
{list}`,
        },
        "air-gear": {
            reply: `====[我的空军装备]====
{user} 同志：
{list}`,
            "entry-fighter": "■ 战斗机：{value}（巡航中：{patrol}）",
            "entry-awacs": "■ 预警机：{value}（巡航中：{patrol}）",
        },
        ammo: {
            reply: `====[我的弹药]====
{user} 同志：
{list}`,
        },
    },
    resource: {
        shared: {
            "no-attempts": "生产次数不足",
            "workers-short": "工人不足，无法{action}，需要至少400工人",
            "supplies-short": "生活资料不足，无法{action}，需要至少2000生活资料",
            "label-crude-steel": "土法炼钢",
            "label-drill-oil": "开采石油",
            "label-mine-iron": "开采铁矿石",
            "label-mine-bauxite": "开采铝土矿",
        },
        "crude-steel": {
            usage: `=====[工业生产]====
格式：土法炼钢 <数量>
需求: 铁矿石
说明：效率较低但无需科技`,
            "invalid-count": "请输入有效的数量",
            "max-limit": "一次最多可以炼制100钢铁",
            "ore-short": "铁矿石不足，当前铁矿石{have}",
            reply: `{user} 同志：
■ 钢铁：{steelFrom} → {steelTo}
■ 铁矿：{oreFrom} → {oreTo}
■ 发出工资：2000`,
        },
        "drill-oil": {
            reply: `{user} 同志：
■ 石油：{from} → {to}
■ 发出工资：2000`,
        },
        "mine-iron": {
            reply: `{user} 同志：
■ 铁矿石：{from} → {to}
■ 发出工资：2000`,
        },
        "mine-bauxite": {
            reply: `{user} 同志：
■ 铝土矿：{from} → {to}
■ 发出工资：2000`,
        },
    },
};
