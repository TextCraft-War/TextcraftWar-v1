// 此文件由 scripts/生成文案.ts 维护：新键值回落 zh-CN 并标注「待翻译」。
// 翻译流程：直接修改对应键的值为英文、删除行尾「待翻译」标注（或翻译后重跑生成脚本自动规范）；
// 已翻译键（值≠zh-CN 对应值）不会被脚本覆盖。

export const military = {
    "army-view": {
        "no-coalition": "You are not in any coalition and cannot view other nations' armies",
        "data-error": "Coalition data error",
        "permission-denied":
            "Viewing other nations' armies requires level {level}+ permission in your own coalition",
        "no-commander": "Masterless",
        unknown: "Unknown",
        motorized: " (motorized)",
    },
    "army-list": {
        reply: "====[ {name} Army List ]====\n{list}",
        entry: "■ #{id} Army No.{number} [{status}] {name} | Commander: {commander} | Strength {count}",
        empty: "{name} has no armies right now",
        "not-found": "Coalition not found: {id}",
        "permission-denied":
            "Viewing other nations' army lists requires level {level}+ permission in your own coalition",
    },
    "army-detail": {
        reply: "====[ Army #{id} Details ]====\n■ Name: {name} (Army No.{number})\n■ Coalition: {coalition} | Commander: {commander}\n■ Status: {status} | Command: {command}\n---- Strength ----\n■ Soldiers: {soldiers} (armed {armed} / unarmed {unarmed})\n■ XP: {xp}\n---- Attack Panel ----\n■ Soft attack {soft}  | Hard attack {hard}\n■ Breakthrough {breakthrough}  | Defense {defense}\n■ Armor {armor}  | Piercing {pierce}\n■ Width {width} | Speed {speed} km/h{motorized}\n---- Terrain Modifiers (current region) ----\n■ Region: {region} ({terrain})\n■ Battlefield width: {battlefieldWidth}{overwide}\n■ Attack modifier: base {attackBase} × terrain {attackTerrain} × composition {attackGeo} = {attackTotal}\n{speedMod}\n■ Hardness {hardness}% | Organization {organization}\n---- Terrain Composition ----\n{terrainDetail}",
        "speed-motorized":
            "■ Speed modifier: base {base} × terrain {terrain} × composition {geo} × motorized {motor} = {total} km/h (motorized)",
        "speed-infantry":
            "■ Speed modifier: base {base} × terrain {terrain} × composition {geo} = {total} km/h (infantry march)",
        overwide: " ⚠️ overwidth by {over} (penalty -{penalty})",
        "terrain-1": "  Water {water}%  | Snow {snow}%",
        "terrain-2": "  Grass {grass}%  | Wasteland {wasteland}%",
        "terrain-3": "  Forest {forest}%  | Urban {urban}%",
    },
    "view-army": {
        reply: "====[ Army #{id} ]====\n■ Name: {name} (Army No.{number})\n■ Coalition: {coalition}\n■ Commander: {commander}\n■ Status: {status} ({region}{marching})\n■ Current command: {command}\n---- Strength ----\n■ Soldiers: {soldiers} (armed {armed} / unarmed {unarmed})\n■ XP: {xp}\n{equipment}\n---- Panel (computed live) ----\n■ Soft attack {soft} | Hard attack {hard}\n■ Breakthrough {breakthrough} | Defense {defense}\n■ Armor {armor} | Piercing {pierce}\n■ Organization {organization} (current {organizationPercent}%){orgWarning}\n■ HP {hp} (current {hpPercent}%)\n■ Width {width} | Speed {speed} km/h{motorized}\n■ Armor ratio {armorRate}%",
        marching: " → {target} (ETA {eta})",
        "equipment-present": "---- Equipment (owned/effective) ----\n{list}",
        "equipment-empty": "---- Equipment ----\n  (none)",
        entry: "  {name}: {owned} (effective {effective})",
        "org-warning": " ⚠️ routs at first contact",
    },
    "view-battle": {
        reply: "====[ Battle Overview: {region} ]====\n■ Rounds: {rounds}\n■ Started at: {startedAt}\n---- Attackers ({attacker}) ----\n{attackerList}\n---- Defenders ({defender}) ----\n{defenderList}",
        "need-region": "Please specify a region ID",
        "no-battle": "No ongoing battle in region {region} right now",
        entry: "  ■ #{id} Army No.{number} ({commander}) organization {organization}%",
        "empty-side": "  (none)",
    },
    scout: {
        "need-region": "Please specify a region ID, e.g.: 侦察 1080 (scout)",
        "no-scout":
            "Comrade {user}: you have no scout planes and cannot perform aerial scouting (obtain them via military production)",
        reply: "====[ Scout Report: Region {region} ]====\n---- Garrison ({garrisonCount}) ----\n{garrison}\n---- Incoming Enemies ({incomingCount}) ----\n{incoming}",
        "garrison-entry":
            "  ■ #{id} Army No.{number} ({coalition}) status {status} | soldiers {soldiers} | {organization} / {hp}",
        "incoming-entry": "  ■ #{id} Army No.{number} ({coalition}) ETA {eta}",
    },
    rank: {
        award: {
            "invalid-rank": "Invalid rank. Options: {list}",
            "via-political": "Political appointment",
            "via-military": "Military appointment",
            reply: "====[ Rank Conferment ]====\n{target} has been granted the rank [{rank}]\n■ Via: {via}\n■ Granted by: {user}",
        },
        revoke: {
            reply: "====[ Rank Stripped ]====\n{target}'s rank has been stripped\n{detail}",
            "has-armies":
                "■ The {count} armies under their command are now masterless and can be reassigned via [任命指挥官] (appoint commander)",
            "no-armies": "■ They command no armies",
        },
        mine: {
            "none-reply":
                "====[ My Rank ]====\nComrade {user}, you currently hold no rank\n■ Without a rank you cannot found armies; wait for your coalition to confer one",
            reply: "====[ My Rank ]====\nComrade {user}: [{rank}]\n■ Source: {source}\n■ Armies you may found: {armies} / {limit}\n■ Strength cap per army: {cap}",
            privilege:
                "■ General privilege: may command any army of your nation and appoint/relieve officers",
            unlimited: "Unlimited",
        },
        commander: {
            "permission-denied":
                "Insufficient permission: appointing a commander requires level {level}+ coalition permission",
            "not-own-army": "You can only appoint commanders of your own coalition's armies",
            reply: "====[ Appoint Commander ]====\n{target} has taken command of army #{id} ({name})",
        },
    },
    "name-army": {
        "not-own-army": "You can only name your own coalition's armies",
        reply: "====[ Army Naming ]====\nNaming request submitted for review (ticket #{ticket})\n■ Army: #{id} (Army No.{number})\n■ New name: {name}\n■ Takes effect after approval",
    },
    "build-army": {
        found: {
            reply: "====[ Found Army ]====\nComrade {user}, army founded successfully!\n■ Army ID: #{id}\n■ Designation: Army No.{number}\n■ Name: {name}\n{pending}\n■ Next steps: 扩军 <ID> <manpower>, 发枪 <ID> <amount>, 分配装备 <ID> <equipment> <amount> (reinforce / issue rifles / assign equipment)",
            "custom-pending":
                "■ Custom name submitted for review (ticket #{ticket}); takes effect after approval",
            "custom-hint": "■ Use [军队命名 <ID> <name>] (name army) to set a custom name",
        },
        disband: {
            "not-own-army": "You can only disband your own coalition's armies",
            "permission-denied":
                "Insufficient permission: only the commander themself or level {level}+ coalition permission can disband an army",
            reply: "====[ Disband Army ]====\nArmy #{id} ({name}) has been disbanded\n■ Equipment returned to stock; soldiers converted back into workers",
        },
    },
    action: {
        "not-own-army": "You can only command your own coalition's armies",
        move: {
            reply: "====[ March ]====\nArmy #{id} ({name}) has set out for {region}\n■ Estimated march time: {duration}\n■ Estimated arrival: {eta}\n■ If enemy troops are stationed in the target region, a battle will trigger on arrival",
            "duration-hours": "{hours} h {minutes} min",
            "duration-minutes": "{minutes} min",
        },
        order: {
            reply: "Army #{id} ({name}) {result}",
            "retreat-accepted":
                "Retreat order received; the army will withdraw from the battle on the next round resolution",
            "hold-accepted":
                "Last Stand order received: the army will not retreat even at zero organization and will fight to the last man",
            "cancel-accepted": "Last Stand order canceled; normal combat behavior resumed",
        },
    },
    supply: {
        "not-own-army": "You can only operate your own coalition's armies",
        equip: {
            issued: "Issued [{equipment}] ×{count} to army #{id}",
            reclaimed: "Reclaimed [{equipment}] ×{count} from army #{id}",
        },
        rifle: {
            "invalid-count":
                "Rifle count must be a positive integer (to reclaim, use: 分配装备 <ID> 步兵装备 <negative amount>, i.e. assign equipment)",
            reply: "Issued infantry equipment ×{count} to army #{id}",
        },
        expand: {
            reply: "====[ Reinforce ]====\nArmy #{id} ({name}) reinforced by {count}\n■ Current strength: {total}\n■ Your workers have been reduced accordingly",
        },
        cut: {
            reply: "====[ Cut Troops ]====\nArmy #{id} ({name}) reduced by {count}\n■ Current strength: {total}\n■ Soldiers converted back into your workers",
        },
    },
};
