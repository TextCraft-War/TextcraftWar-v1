// 文案字典片段（admin 子树）——手工维护。键名与占位符规范见 docs/i18n/方案.md。
// 改动本目录任何片段后必须运行 yarn 生成文案（同步 文案键.ts、en-US 与各 index.ts）。

export const admin = {
    "beacon-debug": {
        "rank-empty": "暂无联军数据",
        "rank-entry": "{rank}. {name}（{code}）：{gdp}",
        "news-failed": "新闻信号塔测试失败，请检查后台日志",
        "news-done": "新闻通报已执行：成功 {sent}，失败 {failed}",
        "backend-title": "后台测试消息",
        "backend-failed": "后台信号塔测试失败，请检查后台日志",
        "backend-done": "后台日志已执行：成功 {sent}，失败 {failed}",
        "stats-skipped": "全服统计未执行：{reason}",
        "unknown-reason": "未知原因",
        "stats-done": `全服统计调试完成：
日期：{date}
玩家数量：{players}
平均工资：{wage}
平均科技等级：{tech}
昨日全球生产总值：{gdp}
新闻推送：成功 {sent} / 失败 {failed}`,
        "coalition-stats-skipped": "联军统计未执行：{reason}",
        "coalition-stats-done": `联军生产总值统计调试完成：
日期：{date}
联军数量：{count}
新闻推送：成功 {sent} / 失败 {failed}
TOP10：
{list}`,
        "rank-news-title": "{date} 全球联军生产总值TOP10",
        "rank-push-done": `联军生产总值排行推送完成：
成功：{sent}
失败：{failed}
TOP10：
{list}`,
    },
    "push-changelog": {
        "not-found": "找不到版本 {version} 的日志",
        "query-failed": "查询联军列表失败: {error}",
        "no-coalition": "当前没有联军",
        "no-capital": "未设置首都地区",
        "beacon-title": "📋 版本更新通知",
        done: "📢 版本 {version} 推送完成",
        "success-count": "成功: {success}/{total}",
        "success-list": "✅ {list}",
        "failed-header": "❌ 失败:",
        "failed-entry": "  - {code}: {reason}",
    },
    audit: {
        profile: {
            reply: `{user} 的全部资料:
■ 生活资料：{supplies}
■ 科技/生产技术：{tech}/{productionTech}
■ 工人/地下/休假：{workers}/{undergroundWorkers}/{vacationWorkers}
■ 石油：{oil}
■ 钢铁：{steel}`,
        },
        name: {
            "approve-missing-id": "请提供工单编号，或引用改名工单消息后发送【审核通过】",
            "reject-missing-id": "请提供工单编号，或引用改名工单消息后发送【审核驳回】",
        },
        "coalition-name": {
            reply: "联军名称: {name}",
        },
    },
    "set-resource": {
        "invalid-value": "数量参数格式错误，只能为数字或布尔值",
        reply: "成功将 {target} 的 {type} 设置为 {value}",
    },
    preset: {
        services: {
            created: "服务表初始化成功：已创建 service 记录，日期 {date}",
            "missing-record": "服务表初始化失败：未找到 service 记录",
            repaired: "服务表已修复：{fields}",
            "already-ok": "服务表已是正常状态，无需初始化",
        },
        regions: {
            start: "开始初始化地区表，正在读取地区基础数据...",
            loaded: "数据读取完成：共 {count} 条，开始写入数据库...",
            progress: "初始化地区表进度：{progress}",
            done: "地区表初始化完成：共处理 {count} 条地区数据",
            failed: "初始化失败: {error}",
        },
    },
    "shuffle-regions": {
        prepare: "准备为地区洗牌，请稍候...",
        "no-land": "错误：地形表中没有找到陆地数据，请先生成地形！",
        found: "已找到 {count} 处陆地，开始进行洗牌...",
        progress: "进度：{done} / {total}",
        done: "洗牌完成。已准备好 {count} 个随机地区供玩家领取。",
        failed: "洗牌过程中发生内部错误，请检查后台日志。",
    },
};
