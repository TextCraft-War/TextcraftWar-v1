// 此文件由 scripts/生成文案.ts 维护：新键值回落 zh-CN 并标注「待翻译」。
// 翻译流程：直接修改对应键的值为英文、删除行尾「待翻译」标注（或翻译后重跑生成脚本自动规范）；
// 已翻译键（值≠zh-CN 对应值）不会被脚本覆盖。

export const player = {
    register: {
        "already-registered": "Comrade, you have already registered (UID: {uid})",
        reply: "Comrade {user}, registration successful!\n□ New player bonus:\n■ Workers: {workers}\n■ Steel: {steel}\n■ Oil: {oil}\n■ Supplies: {supplies}\n\nSend [帮助] (help) for the command list\nSend [词典] (glossary) for game lore",
    },
    produce: {
        work: {
            "no-attempts":
                "[Industrial Production]\nComrade {user}:\n□ Not enough production attempts",
            "no-space":
                "[Industrial Production]\nComrade {user}:\n□ Not enough factory space\n□ Required: {workers}/{factory}\n□ Commands: 扩建厂房 (expand factory) / 领取厂房 (claim factory)\n□ Other commands: 工人休假 (worker vacation) / 召回工人 (recall workers)",
            reply: "[Industrial Production]\nComrade {user}:\n==== Production Successful ====\n■ Workers: {workers}\n■ Total output: {output}\n■ Total profit: {profit}\n■ Coalition tax: {tax}\n■ Net gain: {net}\n■ Stability: {oldStability} → {newStability}",
        },
        military: {
            "item-not-found": 'Item "{item}" does not exist. Available items: {items}',
            "tech-insufficient": "Insufficient tech level! Required: {need}, current: {have}",
            "infantry-batch":
                "Infantry equipment must be produced in batches of at least 100, in multiples of 100",
            "attr-missing": "Item attribute mapping error",
            usage: "====[ Military Production ]====\n□ Format:\n'军事生产 物品 数量' (military production <item> <amount>)\n□ Producible items:\n{items}",
            "count-missing": "Please specify the amount to produce",
            "count-invalid": "Please enter a valid amount",
            "no-attempts": "Not enough production attempts",
            "productivity-short": "Insufficient productivity! Required: {need}, current: {have}",
            "supplies-short": "Insufficient supplies! Required: {need}, current: {have}",
            "steel-short": "Insufficient steel! Required: {need}, current: {have}",
            "aluminium-short": "Insufficient aluminium! Required: {need}, current: {have}",
            "detail-steel": "■ Steel: -{amount}",
            "detail-aluminium": "■ Aluminium: -{amount}",
            "detail-supplies": "■ Supplies: -{amount}",
            result: "====[ Military Production ]====\nComrade {user}:\nSuccessfully produced {count} × {item}\n{details}",
        },
        expand: {
            invalid:
                "[Factory Expansion]\nComrade {user}:\n□ Please enter a positive integer\n□ Example: 扩建厂房 5000 (defaults to 5000)",
            "steel-short":
                "[Factory Expansion]\nComrade {user}:\n□ Insufficient steel (tons)\nRequired: {cost}\n□ Current steel: {have}",
            done: "[Factory Expansion]\nComrade {user}:\n=== Expansion Complete ===\n□ Factory: {oldFactory} → {newFactory}\n□ Steel: {oldSteel} → {newSteel}",
        },
        "upgrade-tech": {
            "invalid-level":
                "Please enter a valid target level!\nExample: 改进生产技术到 100 (upgrade production tech to 100)",
            "level-cap": "Target level cannot exceed 150! Current cap: level 150",
            "level-too-low":
                "Target level must be higher than the current level! Current: level {level}",
            "tech-short":
                "Comrade {user}!\nYour tech level is insufficient!\nRequired tech level: {need}\nCurrent tech level: {have}",
            "supplies-short": "Insufficient supplies! Required: {need}, still short: {missing}",
            done: "===[ Textwar ]===\nComrade {user}:\nProduction tech upgraded successfully\n■ Production tech: {from}→{to} (+{levels} levels)\n■ Supplies: {supplies} (-{cost})",
            timeout:
                "=====[ Production Management ]=====\nComrade {user}!\nThe operation to upgrade production tech to {level} has timed out",
            confirm:
                "[Industrial Production]\n□ From {from} to {to}\n■ Required tech level: {tech}\n■ Required supplies: {supplies}\n□ Send the command again within 30 seconds to confirm:\n改进生产技术到 {to}",
        },
    },
    tech: {
        "use-blueprint": {
            "count-invalid": "Please enter the number of tech blueprints to use",
            "not-enough": "Not enough tech blueprints. Current: {have}",
            cap: "You can use at most {max} tech blueprints (level cap reached)",
            reply: "===[ Textwar ]===\nComrade {user}:\nTech investment successful\n■ Tech level: {oldLevel} → {newLevel}\n■ Tech blueprints: {oldBlueprints} → {newBlueprints}",
        },
        raise: {
            "supplies-short": "Insufficient supplies! Current: {have}, required: {need}",
            "tech-cap": "Tech has reached the cap (level 3000) and cannot be raised further!",
            "invalid-amount":
                "Please enter a valid amount of supplies!\nExample: 提升科技 10000 (raise tech 10000)",
            "reply-upgraded":
                "===[ Textwar ]===\nComrade {user}:\nTech investment successful\n■ Tech level: {oldLevel}→{newLevel} (+{levels} levels)\n■ Tech pool: {pct}% ({delta}%)\n■ Supplies: {supplies} (-{cost})",
            reply: "===[ Textwar ]===\nComrade {user}:\nTech investment successful\n■ Tech pool: {pct}% ({delta}%)\n■ Supplies: {supplies} (-{cost})",
        },
        "raise-to": {
            "invalid-level":
                "Please enter a valid target level!\nExample: 提升科技到 100 (raise tech to 100)",
            "level-cap": "Target level cannot exceed 3000! Current cap: level 3000",
            "level-too-low":
                "Target level must be higher than the current level! Current: level {level}",
            "supplies-short": "Insufficient supplies! Required: {need}, still short: {missing}",
            reply: "===[ Textwar ]===\nComrade {user}:\nTech investment successful\n■ Tech level: {from}→{to} (+{levels} levels)\n■ Supplies: {supplies} (-{cost})",
        },
    },
    bunker: {
        build: {
            usage: "====[ Bunker Construction ]====\n□ Format: 修建地堡 <type> (build bunker)\n□ Supported: {types}\n□ Underground factory: 20M productivity\n□ Underground hangar: 10M productivity\n□ Underground ammo depot: 2M productivity",
            "not-found": "Bunker type does not exist. Supported: {types}",
            "no-attempts": "Not enough production attempts",
            "already-built": "{name} has already been built",
            "zero-productivity": "Productivity is zero",
            "supplies-short": "Insufficient supplies to pay worker wages",
            "status-done": "✓ Complete",
            "status-progress": "{percent}% built",
            reply: "====[ Bunker Construction ]====\nComrade {user}:\n□ Type: {name}\n□ Productivity invested: {invested}\n□ Wages paid: {wage}\n□ Total invested: {old} → {new}\n□ Status: {status}",
        },
        transfer: {
            "usage-ground":
                "====[ Industrial Production ]====\n□ Format: 转入地面 <item> <amount> (transfer to surface)\n□ Example: 转入地面 战斗机 100\n□ Items: {items}",
            "usage-underground":
                "====[ Industrial Production ]====\n□ Format: 转入地下 <item> <amount> (transfer underground)\n□ Example: 转入地下 战斗机 100\n□ Items: {items}",
            "invalid-count": "Please enter a valid amount",
            "not-found": "Item does not exist. Supported: {items}",
            "underground-short": "Not enough {name} underground! Current: {count}",
            "ground-short": "Not enough {name}! Current: {count}",
            "bunker-not-built": "Bunker not built; cannot transfer",
            "reply-ground":
                "====[ Industrial Production ]====\nTransferred to surface successfully\n■ {name}: {old} → {new}",
            "reply-underground":
                "====[ Industrial Production ]====\nTransferred underground successfully\n■ {name}: {old} → {new}",
        },
        mine: {
            built: "✓ Built",
            "not-built": "✗ Not built",
            reply: "=====[ My Bunker ]=====\n Comrade {user}:\n■ Underground factory: {factory}\n■ Underground hangar: {hangar}\n■ Underground ammo depot: {ammo}",
        },
        "underground-factory": {
            reply: "====[ Underground Factory ]====\nComrade {user}:\n■ Underground workers: {workers}",
        },
        "underground-ammo": {
            reply: "====[ Underground Ammo Depot ]====\nComrade {user}:\n■ Underground rockets: {rockets}\n■ Underground AA ammo: {ammo}",
        },
        "underground-hangar": {
            reply: "====[ Underground Hangar ]====\nComrade {user}:\n■ Scout planes: {scout}\n■ Fighters: {fighter}\n■ AWACS: {awacs}\n■ Tactical bombers: {tacticalBomber}\n■ Strategic bombers: {strategicBomber}\n■ Stealth bombers: {stealthBomber}\n■ Heavy transports: {heavyTransport}\n■ Light transports: {lightTransport}",
        },
    },
    worker: {
        hire: {
            "data-missing": "Global labor market data is missing. Contact an admin",
            usage: "Comrade {user}:\nRecruit workers from the global labor market each day\nPrice: 6× the global average wage\n■ Example: 招募工人 10 (recruit workers)",
            "invalid-count": "Please enter a valid amount",
            "over-limit": "Exceeds the daily recruitment limit",
            "market-short": "Not enough workers available to recruit",
            "supplies-short": "Insufficient supplies",
            reply: "Comrade {user}:\nWorkers recruited successfully\n■ Workers: {oldWorkers} → {newWorkers}\n■ Daily limit: {oldLimit} → {newLimit}\n■ Supplies:\n{oldSupplies} → {newSupplies}",
        },
        recall: {
            "invalid-count":
                "Please enter the number of workers to recall\nExample: `召回工人 1000`",
            "workers-short":
                "Not enough workers! Vacationing workers: {have}; cannot recall {count} workers",
            "not-produced": "No production has happened this hour yet; cannot recall workers",
            reply: "====[ Worker Recall ]====\nComrade {user}:\n□ Vacationing workers: {old} → {new}",
        },
        vacation: {
            "invalid-count":
                "Please enter the number of workers to send on vacation (positive integer)\nExample: `工人休假 1000` (worker vacation)",
            "workers-short":
                "Not enough workers! Current workers: {have}; cannot send {count} workers on vacation",
            "already-produced":
                "Production already happened this hour; cannot send workers on vacation",
            reply: "Comrade {user}:\n■ Workers: {oldWorkers} → {newWorkers}\n■ Vacationing workers: {oldVacation} → {newVacation}\n■ Stability: {oldStability} → {newStability}\n□ Vacation ratio: {ratio}%",
        },
        wage: {
            "missing-value": "Please enter the wage to set\nExample: `设置工资 5` (set wage)",
            "not-integer": "Wage must be an integer!",
            "out-of-range":
                "[Set Wage]\nComrade {user}:\n□ Invalid wage\n□ Valid range: 0 ~ {max}\n□ Your value: {value}",
            stable: "✓ Stable",
            unstable: "✗ Unstable",
            reply: "[Set Wage]\nComrade {user}:\n=== Wage Set Successfully ===\n■ Current wage: {wage}\n■ Minimum wage: {min}\n■ Status: {status}",
        },
        market: {
            reply: "=====[ Global Resources ]=====\n□ Global labor market:\n{workers}\n■ Example: 招募工人 10 (recruit workers)",
        },
    },
    checkin: {
        already: "Comrade {user}!\nYou have already checked in today!",
        reply: "===[ Textwar ]===\nComrade {user}!\nDaily report, supplies received:\n■ Workers: +{workers}\n■ Oil: +{oil}\n■ Steel: +{steel}\n■ Supplies: +{supplies}\n□ Factory has been reset (if it was insufficient)",
    },
    query: {
        profile: {
            reply: "===[ Textwar ]===\nComrade {user}:\n■ Supplies: {supplies}\n■ My workers: {workers}\n■ Tech level: {tech}",
        },
        "full-profile": {
            reply: "=====[ Textwar ]=====\nComrade {user}:\n■ Supplies: {supplies}\n■ Tech / production tech: {tech}/{produceTech}\n■ Workers / underground / vacationing: {workers}/{underground}/{vacation}\n■ Oil: {oil}\n■ Steel: {steel}",
        },
        workers: {
            reply: "[Intel Query]\n== Public Intel ==\n{user}\n■ Surface workers: {workers}\n■ Vacationing workers: {vacation}\n■ Labor pay: {wage}\n■ Production tech: {tech}\n■ Productivity: {productivity}\n■ Factory capacity: {factory}",
        },
        tech: {
            reply: "===[ Textwar ]===\nComrade {user}:\n■ Tech level: {level}\n■ Tech blueprints: {blueprints}\n■ Tech pool progress: {progress}%\n■ Tech pool capacity: {capacity}",
        },
        "production-count": {
            reply: "[Intel Query]\nComrade {user}!\n■ Production attempts: {count}",
        },
        resources: {
            reply: "[Intel Query]\n== Public Intel ==\n{user}\n■ Oil: {oil}\n■ Steel: {steel}\n■ Aluminium: {aluminium}\n■ Iron ore: {ironOre}\n■ Bauxite: {bauxite}",
        },
        shared: {
            "intel-reply": "[Intel Query]\n{user}\n{list}",
            "entry-steel": "■ Steel: {value}",
            "entry-iron-ore": "■ Iron ore: {value}",
            "entry-bauxite": "■ Bauxite: {value}",
            "entry-aluminium": "■ Aluminium: {value}",
            "entry-uranium-ore": "■ Uranium ore: {value}",
            "entry-enriched-uranium": "■ Enriched uranium: {value}",
            "entry-plutonium": "■ Plutonium: {value}",
        },
        equipment: {
            reply: "====[ My Equipment ]====\nComrade {user}:\n{list}",
            "group-basic": "[Basic]",
            "group-artillery": "[Artillery]",
            "group-tank": "[Tanks]",
            "group-support": "[Support Vehicles]",
            "group-air": "[Air Force]",
            "group-ammo": "[Ammunition]",
            "entry-infantry": "■ Infantry equipment: {value}",
            "entry-truck": "■ Trucks: {value}",
            "entry-field-gun": "■ Field guns: {value}",
            "entry-gun": "■ Guns: {value}",
            "entry-rocket-artillery": "■ Rocket artillery: {value}",
            "entry-train-gun": "■ Railway guns: {value}",
            "entry-amphibious-tank": "■ Amphibious tanks: {value}",
            "entry-light-tank": "■ Light tanks: {value}",
            "entry-medium-tank": "■ Medium tanks: {value}",
            "entry-heavy-tank": "■ Heavy tanks: {value}",
            "entry-modern-tank": "■ Modern tanks: {value}",
            "entry-apc": "■ APCs: {value}",
            "entry-amphibious-apc": "■ Amphibious APCs: {value}",
            "entry-tank-destroyer": "■ Tank destroyers: {value}",
            "entry-self-propelled-aa": "■ Self-propelled AA: {value}",
            "entry-scout": "■ Scout planes: {value}",
            "entry-fighter": "■ Fighters: {value} (on patrol: {patrol})",
            "entry-awacs": "■ AWACS: {value} (on patrol: {patrol})",
            "entry-tactical-bomber": "■ Tactical bombers: {value}",
            "entry-strategic-bomber": "■ Strategic bombers: {value}",
            "entry-stealth-bomber": "■ Stealth bombers: {value}",
            "entry-heavy-transport": "■ Heavy transports: {value}",
            "entry-light-transport": "■ Light transports: {value}",
            "entry-rocket": "■ Rockets: {value}",
            "entry-aa-ammo": "■ AA ammo: {value}",
            "entry-light-bomb": "■ Light bombs: {value}",
            "entry-heavy-bomb": "■ Heavy bombs: {value}",
        },
        "army-gear": {
            reply: "====[ My Army Equipment ]====\nComrade {user}:\n{list}",
        },
        "air-gear": {
            reply: "====[ My Air Equipment ]====\nComrade {user}:\n{list}",
            "entry-fighter": "■ Fighters: {value} (on patrol: {patrol})",
            "entry-awacs": "■ AWACS: {value} (on patrol: {patrol})",
        },
        ammo: {
            reply: "====[ My Ammunition ]====\nComrade {user}:\n{list}",
        },
    },
    resource: {
        shared: {
            "no-attempts": "Not enough production attempts",
            "workers-short": "Not enough workers for {action}: at least 400 workers required",
            "supplies-short": "Not enough supplies for {action}: at least 2000 supplies required",
            "label-crude-steel": "crude steel smelting",
            "label-drill-oil": "oil drilling",
            "label-mine-iron": "iron mining",
            "label-mine-bauxite": "bauxite mining",
        },
        "crude-steel": {
            usage: "=====[ Industrial Production ]=====\nFormat: 土法炼钢 <amount> (crude steel smelting)\nRequires: iron ore\nNote: low efficiency but requires no tech",
            "invalid-count": "Please enter a valid amount",
            "max-limit": "You can smelt at most 100 steel at a time",
            "ore-short": "Not enough iron ore. Current iron ore: {have}",
            reply: "Comrade {user}:\n■ Steel: {steelFrom} → {steelTo}\n■ Iron ore: {oreFrom} → {oreTo}\n■ Wages paid: 2000",
        },
        "drill-oil": {
            reply: "Comrade {user}:\n■ Oil: {from} → {to}\n■ Wages paid: 2000",
        },
        "mine-iron": {
            reply: "Comrade {user}:\n■ Iron ore: {from} → {to}\n■ Wages paid: 2000",
        },
        "mine-bauxite": {
            reply: "Comrade {user}:\n■ Bauxite: {from} → {to}\n■ Wages paid: 2000",
        },
    },
};
