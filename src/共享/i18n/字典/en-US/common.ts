// 此文件由 scripts/生成文案.ts 维护：新键值回落 zh-CN 并标注「待翻译」。
// 翻译流程：直接修改对应键的值为英文、删除行尾「待翻译」标注（或翻译后重跑生成脚本自动规范）；
// 已翻译键（值≠zh-CN 对应值）不会被脚本覆盖。

export const common = {
    shared: {
        "not-bound": "Unbound",
        "no-record": "No record",
    },
    target: {
        player: {
            "specify-target":
                "Please specify a target user: @mention them, or enter their UID / QQ ID directly",
            "not-registered": "The target user has not registered yet",
            "not-registered-at":
                "The target user has not registered yet ({platform}:{id}). Ask them to send the [注册] (register) command first",
            "data-missing-profile":
                "Data error: the target user's config exists but their player profile is missing. Contact an admin",
            "data-missing-war":
                "Data error: the target user's config exists but their war profile is missing. Contact an admin",
        },
        coalition: {
            "not-in-coalition": "Comrade {user} is not in any coalition right now",
            "data-missing":
                "Data error: the coalition membership is on record but the coalition profile cannot be found. Contact an admin",
        },
    },
    rename: {
        duplicate: "This name is already taken by {type}. Please choose another one",
        player: {
            reply: "Comrade {user}!\nYour rename request has been submitted for review.\nTicket: #{order}",
        },
        region: {
            "not-owned": "You can only rename regions controlled by your own coalition",
            reply: "Comrade {user}!\nRegion rename request submitted for review.\nRegion ID: {regionId}\nCurrent name: {name}\nTicket: #{order}",
        },
        coalition: {
            reply: "Comrade {user}!\nCoalition rename request submitted for review.\nCoalition code: {code}\nTicket: #{order}",
        },
    },
    map: {
        "loading-full": "Fetching the latest world map, please wait...",
        unavailable:
            "Sorry, the world map is currently unavailable. It may not have been generated yet, or the server is having issues. Please try again later.",
        "region-data-incomplete": "Data for region {regionId} is incomplete.",
        "no-capital":
            "Your coalition has not designated a capital, so a local map cannot be generated. Specify a region ID, or contact an admin to set the capital.",
        "capital-data-incomplete":
            "Error: data for the coalition capital region is incomplete. Contact an admin.",
        "center-region": "Region {regionId}",
        "center-capital": "Coalition Capital",
        "loading-partial": "Generating a local map centered on {center}, please wait...",
        "partial-failed":
            "Failed to generate the local map. Contact an admin to check the backend logs.",
        "partial-error": "An unknown error occurred while generating the local map.",
    },
    changelog: {
        "not-found": "No changelog found for version {version}.\n{list}",
        empty: "No changelog yet",
        reply: '[Latest Version]\n{latest}\n\n[All Versions]\n{list}\n\n💡 Use "查看征战版本日志 1.0.0" (view changelog) to see a specific version',
    },
    "cross-platform": {
        "bind-account": {
            reply: "Comrade {user}!\nYour verification code: {code}\nWithin 5 minutes, enter this on the target platform:\n  确认绑定 {code} (confirm-bind)",
            "invalid-code": "Verification code is invalid or expired",
            "no-user": "Unable to retrieve user info",
            "no-platform": "Unable to retrieve platform info",
            "already-bound":
                "This social account is already linked to a character and cannot be bound again",
            verified:
                "Security token verified!\nOn your original platform account, enter:\n  最终同意 (final consent)",
            "no-pending": "There is no pending binding request.",
            done: "Comrade {user}!\nTwo-way handshake succeeded\nAccount linking is complete!",
        },
        "bind-region": {
            "missing-region": "Please provide a region ID",
            "require-group": "Please use this command in a group chat",
            "not-owned": "You can only bind regions controlled by your own coalition",
            "group-already-bound": "This group is already bound to region: {regionId}",
            "region-already-bound":
                "This region is already bound to another group chat on this platform",
            reply: "Comrade {user}!\nRegion bound successfully: {regionId}",
        },
        "my-uid": {
            reply: "Your UID: {uid}",
        },
        "his-uid": {
            reply: "{user}'s UID: {uid}",
        },
        "my-config": {
            reply: "===[ Textwar ]===\nComrade {user}!\nHere is your account configuration:\n■ UID: {uid}\n□ QQ: {qq}\n□ TG: {tg}\n□ Discord: {discord}\nLast rename: {lastRename}",
        },
        "region-config": {
            reply: "===[ Textwar ]===\nHere is this region's configuration:\n■ Region ID: {regionId}\n■ Region name: {name}\n□ QQ: {qq}\n□ TG: {tg}\n□ Discord: {discord}\nLast rename: {lastRename}",
        },
    },
};
