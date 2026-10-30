// 此文件由 scripts/生成文案.ts 维护：新键值回落 zh-CN 并标注「待翻译」。
// 翻译流程：直接修改对应键的值为英文、删除行尾「待翻译」标注（或翻译后重跑生成脚本自动规范）；
// 已翻译键（值≠zh-CN 对应值）不会被脚本覆盖。

export const coalition = {
    query: {
        "not-in-coalition": "Comrade {user} is not in any coalition right now",
        "data-missing":
            "Data error: the coalition membership is on record but the coalition profile cannot be found. Contact an admin",
        mine: {
            reply: "Comrade {user}!\nYour coalition info:\n■ Name: {name}\n■ Code: {id}\n■ Polity: {polity}\n■ Members: {members}\n■ Capital: {capital}\nToday's GDP: {gdp}",
        },
        "my-permissions": {
            reply: "Comrade {user}:\n■ Your coalition permission: level {level}\n■ Coalition code: {id}\nPermission required per coalition operation:\n{detail}",
            entry: "□ {action}: level {level}",
        },
        info: {
            reply: "Coalition info for Comrade {user}:\n■ Coalition name: {name}\n■ Coalition code: {id}\n■ Coalition members: {members}\n■ Coalition capital: {capital}\nToday's GDP: {gdp}",
        },
        regions: {
            reply: "Comrade {user}:\nCoalition region list:\n    - {regions}",
        },
        members: {
            reply: "Comrade {user}:\nCoalition member list:\n{list}",
            empty: "    - No members yet",
        },
        "permission-list": {
            reply: "Comrade {user}:\nLevel-{level} permission member list:\n{list}",
            "missing-level":
                "Please specify a permission level: 1/2/3/4 (Chinese: 一级/二级/三级/四级)",
            "invalid-level":
                "Invalid permission level. Use: 1/2/3/4 (Chinese: 一级/二级/三级/四级)",
            empty: "    - No members yet",
        },
        contributions: {
            reply: "Comrade {user}:\nCoalition contribution ranking:\n{list}",
            empty: "    No contribution data yet",
        },
        gdp: {
            "range-invalid": "Only supported: 当天 / 三天 / 七天 (today / 3 days / 7 days)",
            reply: "Comrade {user}:\nCoalition code: {id}\n{range} capital growth: {value}",
        },
        supplies: {
            reply: "Comrade {user}!\nCoalition capital reserve:\nCoalition code: {id}\nSupplies: {supplies}",
        },
        number: {
            reply: "Comrade {user}:\nCoalition code: {id}",
        },
    },
    lifecycle: {
        found: {
            "alt-detected": "Suspected alt account; founding a coalition is forbidden",
            "missing-name":
                "=====[ Nation ]=====\nComrade {user}!\nPlease provide a nation name.\nExample: 组建国家 共和国 (found nation <name>)",
            "already-in":
                "=====[ Nation ]=====\nComrade {user}!\nYou have already joined a coalition ({coalition}) and cannot found another.",
            "already-created":
                "=====[ Nation ]=====\nComrade {user}!\nYou have already founded a coalition ({name} / {code}).",
            "invalid-length":
                "=====[ Nation ]=====\nComrade {user}!\nThe nation name must be 2-12 characters long",
            "non-chinese":
                "=====[ Nation ]=====\nComrade {user}!\nThe nation name can only contain Chinese characters.",
            profane: "The nation name contains forbidden words",
            duplicate:
                "=====[ Nation ]=====\nComrade {user}!\nThis nation name is already taken by {type}. Please choose another one.",
            "no-region": "All regions have been assigned; coalitions cannot be founded for now.",
            "beacon-title": "Coalition Founding Bulletin",
            "beacon-content": "{user} has founded a new coalition (pending rename review)",
            reply: "Coalition founded successfully!\n□ Coalition name: ***\n□ Coalition code: {code}\n□ Review ticket: #{order} (pending review)\n\nAssigned region: {region}",
        },
        invite: {
            "specify-target": "Please specify a target user: @mention them or enter their UID",
            "already-member": "Comrade {target} is already in this coalition",
            "in-other-coalition":
                "Comrade {target} has already joined another coalition ({coalition})",
            "invite-pending":
                "Comrade {target} already has a pending invite. Wait for them to accept (about {seconds}s left)",
            "beacon-title": "Coalition Diplomacy Bulletin",
            "beacon-content": "{user} has invited {target} to join the coalition",
            reply: "Comrade {user}!\nAn invitation has been sent to {target}.\nThey must send 同意加入联军 {code} (join coalition) within {minutes} minutes.\nThe invite expires automatically after that.",
        },
        accept: {
            "missing-code":
                "Please provide a coalition code, e.g.: 同意加入联军 A12345 (join coalition)",
            "already-in":
                "You have already joined a coalition ({coalition}); you cannot accept another invite",
            "invite-not-found": "No valid invite found; it may have expired or been revoked",
            "invite-expired": "The invite has expired. Ask the sender to invite again",
            "coalition-not-found": "Coalition ({code}) does not exist; the invite is void",
            "already-member": "You are already a member of {name}; no need to accept again",
            "region-assigned": "\n■ Newly assigned region: {region}",
            "region-none": "\n■ Region assignment: no new regions available to assign",
            "region-rejoin":
                "\n■ Region assignment: you have been in this coalition before; no new region will be assigned",
            "region-cap": "\n■ Region assignment: cap reached ({cap} regions)",
            "beacon-title": "Coalition Personnel Bulletin",
            "beacon-content": "{user} has accepted the invite and joined the coalition",
            reply: "Comrade {user}!\nYou have accepted the invite and joined: {name}\n■ Coalition code: {code}{regionInfo}",
        },
        kick: {
            "specify-target": "Please specify a target user: @mention them or enter their UID",
            self: "You cannot remove yourself",
            "not-in-coalition": "Comrade {target} is not in your coalition",
            "not-in-members": "Comrade {target} is not on the coalition member list",
            leader: "The coalition Leader cannot be removed",
            "no-permission":
                "Insufficient permission: you cannot remove members of equal or higher level",
            "beacon-title": "Coalition Personnel Bulletin",
            "beacon-content": "{user} has removed {target} from the coalition",
            reply: "Comrade {user}!\n{target} has been removed from the coalition\n■ Coalition code: {code}",
        },
        leave: {
            "is-leader":
                "You are the coalition Leader and cannot leave directly. Transfer the Leader position first",
            "beacon-title": "Coalition Personnel Bulletin",
            "beacon-content": "{user} has left the coalition",
            reply: "Comrade {user}!\nYou have left the coalition: {name}\n■ Coalition code: {code}",
        },
        coup: {
            fail: "Coup failed: your contributions ({mine}) must exceed the combined contributions of the top six members ({top6})",
            "beacon-title": "Coalition Coup Bulletin",
            "beacon-content":
                "{user} has launched a coup!!! They are now the new coalition Leader and Premier",
            reply: "Comrade {user}!\nThe coup succeeded; you are now the new coalition Leader and Premier\n■ Coalition code: {code}\n■ Current polity: {system}",
        },
    },
    assign: {
        log: {
            empty: "No allocation records yet",
            entry: "{index}. {time} | {assigner} → {receiver} | {amount}",
            reply: "Comrade {user}:\nCoalition supply allocation history:\n{list}",
        },
        supplies: {
            "invalid-amount": "The allocation amount must be a positive integer",
            "target-not-in-coalition":
                "The target is not in your coalition; coalition reserves cannot be allocated to them",
            insufficient: "Insufficient coalition supplies: current {have}, required {need}",
            "beacon-title": "Coalition Logistics Bulletin",
            "beacon-content": "{user} has allocated {supplies} supplies to {target}",
            reply: "Comrade {user}:\nAllocated {supplies} coalition supplies to {target}\nCoalition supplies remaining: {remaining}",
        },
    },
    power: {
        "specify-target": "Please specify a target user: @mention them or enter their UID",
        "invalid-level": "The permission level must be an integer from 1 to 4",
        "not-in-coalition": "Comrade {target} is not in your coalition",
        "beacon-title": "Coalition Administration Bulletin",
        "set-level": {
            "level4-reserved":
                "Level-4 permission belongs to the Leader/Premier posts. Use set-Leader or set-Premier instead",
            self: "You cannot set your own permission level",
            "democracy-forbidden":
                "Under democracy, member permission levels cannot be set manually",
            "authoritarian-level4":
                "Under authoritarianism, the permissions of level-4 members cannot be adjusted",
            "beacon-content": "{user} has set {target}'s member permission to level {level}",
            reply: "Comrade {user}!\n{target}'s permission has been set to level {level}\n■ Coalition code: {code}",
        },
        "set-permission": {
            "invalid-action": "Invalid operation name. Use one of: {actions}",
            "min-level":
                "Under the current polity ({polity}), the minimum level for {action} is {minLevel}",
            "beacon-content": '{user} set the permission for operation "{action}" to level {level}',
            reply: "Comrade {user}!\nCoalition permission updated successfully\n■ Operation: {action}\n■ New required level: {level}",
        },
        "set-role": {
            self: "You cannot target yourself",
            "only-leader": "Under {polity}, only the Leader can appoint the {post}",
            "operator-level": "Under {polity}, only level-{level} members can appoint the {post}",
            "target-exact":
                "Under {polity}, only level-{level} members can be appointed as the {post}",
            "target-min":
                "Under {polity}, the {post} target must have at least level-{level} permission",
            "beacon-content": "{user} has appointed {target} as coalition {post}",
            reply: "Comrade {user}!\n{target} has been appointed as coalition {post}\n■ Coalition code: {code}",
        },
    },
    polity: {
        invalid:
            "Invalid polity. Use: 民主制 / 威权制 / 极权制 (democracy / authoritarian / totalitarian)",
        "already-current": "The current polity is already {polity}",
        "fail-to-totalitarian":
            "Failed to switch from democracy to totalitarian: your contributions ({mine}) must exceed the combined contributions of the top six members ({top6})",
        "fail-to-authoritarian":
            "Failed to switch from democracy to authoritarian: your contributions ({mine}) must exceed the average contributions of the other members ({average})",
        "beacon-content": "{user} has changed the coalition polity from {old} to {new}",
        reply: "Comrade {user}!\nThe coalition polity has been switched to: {polity}\n■ Coalition code: {code}",
    },
    tax: {
        "invalid-number": "The tax rate must be a number from 0 to 100",
        "out-of-range": "The tax rate must be between 0 and 100",
        "beacon-title": "Coalition Tax Bulletin",
        "beacon-content": "{user} has changed the coalition tax rate from {old} to {new}",
        reply: "Comrade {user}!\nCoalition tax rate set successfully\n■ Coalition code: {code}\n■ Old tax rate: {old}\n■ New tax rate: {new}",
    },
};
