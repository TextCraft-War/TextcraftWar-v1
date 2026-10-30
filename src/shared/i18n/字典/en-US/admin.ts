// 此文件由 scripts/生成文案.ts 维护：新键值回落 zh-CN 并标注「待翻译」。
// 翻译流程：直接修改对应键的值为英文、删除行尾「待翻译」标注（或翻译后重跑生成脚本自动规范）；
// 已翻译键（值≠zh-CN 对应值）不会被脚本覆盖。

export const admin = {
    "beacon-debug": {
        "rank-empty": "No coalition data yet",
        "rank-entry": "{rank}. {name} ({code}): {gdp}",
        "news-failed": "News beacon test failed. Check the backend logs",
        "news-done": "News bulletin executed: {sent} succeeded, {failed} failed",
        "backend-title": "Backend Test Message",
        "backend-failed": "Backend beacon test failed. Check the backend logs",
        "backend-done": "Backend push executed: {sent} succeeded, {failed} failed",
        "stats-skipped": "Server-wide stats skipped: {reason}",
        "unknown-reason": "Unknown reason",
        "stats-done":
            "Server-wide stats debug complete:\nDate: {date}\nPlayer count: {players}\nAverage wage: {wage}\nAverage tech level: {tech}\nYesterday's global GDP: {gdp}\nNews push: {sent} succeeded / {failed} failed",
        "coalition-stats-skipped": "Coalition GDP stats skipped: {reason}",
        "coalition-stats-done":
            "Coalition GDP stats debug complete:\nDate: {date}\nCoalition count: {count}\nNews push: {sent} succeeded / {failed} failed\nTOP 10:\n{list}",
        "rank-news-title": "{date} Global Coalition GDP TOP 10",
        "rank-push-done":
            "Coalition GDP ranking push complete:\nSucceeded: {sent}\nFailed: {failed}\nTOP 10:\n{list}",
    },
    "push-changelog": {
        "not-found": "No changelog found for version {version}",
        "query-failed": "Failed to query the coalition list: {error}",
        "no-coalition": "There are no coalitions right now",
        "no-capital": "No capital region set",
        "beacon-title": "📋 Version Update Notice",
        done: "📢 Version {version} push complete",
        "success-count": "Succeeded: {success}/{total}",
        "success-list": "✅ Succeeded: {list}",
        "failed-header": "❌ Failed:",
        "failed-entry": "  - {code} — {reason}",
    },
    audit: {
        profile: {
            reply: "{user}'s full profile:\n■ Supplies: {supplies}\n■ Tech / production tech: {tech}/{productionTech}\n■ Workers / underground / vacationing: {workers}/{undergroundWorkers}/{vacationWorkers}\n■ Oil: {oil}\n■ Steel: {steel}",
        },
        name: {
            "approve-missing-id":
                "Please provide a ticket ID, or reply to the rename ticket message with [审核通过] (approve)",
            "reject-missing-id":
                "Please provide a ticket ID, or reply to the rename ticket message with [审核驳回] (reject)",
        },
        "coalition-name": {
            reply: "Coalition name: {name}",
        },
    },
    "set-resource": {
        "invalid-value": "Invalid amount parameter: must be a number or boolean",
        reply: "Successfully set {target}'s {type} to {value}",
    },
    preset: {
        services: {
            created: "Service table initialized successfully: service record created, date {date}",
            "missing-record": "Service table initialization failed: service record not found",
            repaired: "Service table repaired: {fields}",
            "already-ok": "Service table is already in a good state; no initialization needed",
        },
        regions: {
            start: "Starting region table initialization, reading base region data...",
            loaded: "Data reading complete: {count} records in total, writing to the database...",
            progress: "Region table initialization progress: {progress}",
            done: "Region table initialization complete: {count} region records processed",
            failed: "Initialization failed: {error}",
        },
    },
    "shuffle-regions": {
        prepare: "Preparing to shuffle regions, please wait...",
        "no-land": "Error: no land data found in the terrain table. Generate terrain first!",
        found: "Found {count} land tiles; starting the shuffle...",
        progress: "Progress: {done} / {total}",
        done: "Shuffle complete. {count} random regions are ready for players to claim.",
        failed: "An internal error occurred during the shuffle. Check the backend logs.",
    },
};
