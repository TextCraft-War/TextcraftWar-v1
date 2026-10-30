// 此文件由 scripts/生成文案.ts 维护：新键值回落 zh-CN 并标注「待翻译」。
// 翻译流程：直接修改对应键的值为英文、删除行尾「待翻译」标注（或翻译后重跑生成脚本自动规范）；
// 已翻译键（值≠zh-CN 对应值）不会被脚本覆盖。

export const region = {
    build: {
        "no-region": "Not stationed in any region",
        "not-local":
            "You are stationed in {region}. Only players stationed in this region can {action}",
        "not-local-build":
            "You are stationed in {region}. Only players stationed in this region can build regional buildings here",
        "no-production-count": "Not enough production attempts",
        "zero-productivity": "Productivity is currently zero; cannot build",
        "steel-cost": "■ Steel cost: {value}",
        "aluminum-cost": "■ Aluminium cost: {value}",
        usage: "=====[ Regional Buildings ]=====\nFormat: 修建地区建筑 <building type> [rounds] (build regional building)\nSupported: {buildings}\nNote: each round builds at current productivity, consuming wages, resources and production attempts",
        "invalid-rounds": "Please enter a valid number of rounds (positive integer)",
        "tech-insufficient": "Insufficient tech level: building {name} requires tech level {tech}",
        "at-capacity": "{name} is at capacity ({current} / {capacity})",
        "insufficient-per-round":
            "Insufficient productivity per round: building {name} requires at least {required} productivity per round",
        "insufficient-resources":
            "Not enough resources or supplies to complete even one round of construction",
        reply: "Comrade {user}:\n■ Region: {region} ({regionId})\n■ Building type: {type}\n■ Tech requirement: {tech}\n■ Rounds executed: {actual} / {requested}\n■ Increase this time: {delta}\n■ Current capacity: {current} → {updated} / {capacity}\n■ Wages paid: {wage}",
    },
    "special-facility": {
        "no-production-count": "Not enough production attempts",
        "tech-insufficient": "Insufficient tech level: building {name} requires tech level {tech}",
        "zero-productivity": "Productivity is currently zero; cannot build",
        "not-local":
            "You are stationed in {region}. Only players stationed in this region can build {name}",
        "invalid-rounds": "Please enter a valid number of rounds (positive integer)",
        "insufficient-resources":
            "Not enough resources or supplies to complete even one round of construction",
        built: "{name}#{index} is complete",
        "no-more-investment": "{name}#{index} needs no further investment for now",
        "status-done": "■ Status: construction complete",
        "status-building": "■ Status: under construction",
        reply: "Comrade {user}:\n■ Region: {region} ({regionId})\n■ Construction target: {name}#{index}\n■ Tech requirement: {tech}\n■ Total productivity required: {required}\n■ Productivity invested this time: {invested}\n■ Construction progress: {from} → {to} / {required}\n■ Wages paid: {wage}",
    },
    fortress: {
        "invalid-rounds": "Please enter a valid number of rounds (positive integer)",
        "max-level": "The regional fortress is already at max level (Lv.{level})",
        "tech-insufficient":
            "Insufficient tech level: upgrading the fortress to Lv.{level} requires tech level {tech}",
        "insufficient-resources":
            "Not enough resources or supplies to complete even one round of construction",
        "insufficient-productivity":
            "Insufficient productivity: upgrading to Lv.{level} requires {required} productivity in one go (currently {perRound} per round, {rounds} rounds, {total} in total). Expand your workers or production tech first",
        "status-done": "■ Status: upgrade complete",
        "status-failed": "■ Status: insufficient productivity, not upgraded",
        reply: "Comrade {user}:\n■ Region: {region} ({regionId})\n■ Fortress level: Lv.{from} → Lv.{to}\n■ Upgrade target: Lv.{target}\n■ Tech requirement: {tech}\n■ Productivity invested this time: {invested}\n■ Wages paid: {wage}",
    },
    station: {
        mine: {
            "not-deployed":
                "Comrade {user} is not stationed anywhere. Send: 驻扎 <region ID> (station)",
            "no-governor": "None yet",
            "no-country": "None",
            reply: "Comrade {user}!\n■ Stationed region: {region} ({regionId})\n■ Region governor: {governor}\n■ Controlling nation: {country}",
        },
        deploy: {
            already: "Comrade {user} is already stationed in {region} ({regionId})",
            "old-line": "■ Previously stationed region: {old}",
            reply: "Comrade {user}!\nStationing updated successfully\n■ Currently stationed region: {region} ({regionId})",
        },
    },
    info: {
        reply: "[City Intel]\n{name}\n■ Region ID: {regionId}\n■ Coordinates:\n{coords}\n■ Region terrain: {terrain}\n□ Controlling coalition: {country}\n□ Region governor: {governor}\n{capacities}\n■ Steel plants: {steelPlants}\n■ Aluminum plants: {aluminumPlants}",
        "capacity-entry": "  · {label}: {value}",
        "label-infra": "Infrastructure",
        "label-airfield": "Airfield",
        "label-road": "Roads",
        "label-residential": "Residential",
        "label-warehouse": "Warehouse",
        "label-harbor": "Harbor",
        "unit-yi": "×100M",
        "unit-wan": "×10k",
    },
    terrain: {
        reply: "[Region Terrain Intel]\nComrade {user}!\n■ Region ID: {regionId}\n■ Coordinates: {coords}\n■ Grid size: {size} ({area}k km²)\n■ Ocean: {ocean}\nTerrain overview:\n■ Average elevation: {avgElevation}\n□ Max elevation: {maxElevation}\n□ Min elevation: {minElevation}\n□ Regional ruggedness: {ruggedness}\nTerrain composition:\n□ Water: {water}%\n□ Snow: {snow}%\n□ Grass: {grass}%\n□ Wasteland: {wasteland}%\n□ Forest: {forest}%\n□ Urban: {urban}%",
        "ocean-yes": "Yes",
        "ocean-no": "No",
    },
    industry: {
        reply: "[Region Industry]\n{name}\n■ Region ID: {regionId}\n■ Coordinates: {coords}\n■ Aluminum plants: {idleAluminum} / {totalAluminum} (idle/total)\n□ Aluminum plants in use: {busyAluminum}\n■ Steel plants: {idleSteel} / {totalSteel} (idle/total)\n□ Steel plants in use: {busySteel}",
    },
    distance: {
        "missing-args":
            "Please provide origin and destination region IDs, e.g.: 距离 00000 15979 (distance)",
        reply: "[Distance Query]\n■ Origin:\n{fromCoords}\n■ Destination:\n{toCoords}\n■ Straight-line distance: {distance}\n■ Direction: {direction}",
    },
    nearby: {
        reply: "[Nearby Regions]\n{name}\n■ Region ID: {regionId}\n■ Coordinates: {coords}\n■ Adjacent regions:",
        entry: "  {direction}: {regionId} — {distance}",
    },
    reactor: {
        title: "[Region Nuclear Reactors]",
        reply: "{title}\n{name}\n■ Region ID: {regionId}\n■ Commander: {commander}\n{count}\n□ Reactor details:\n{facilities}",
        count: "■ Reactor count: {count}",
        "facility-entry":
            "  - Reactor#{id}\n    · Status: {status}\n    · Construction progress: {progress}%\n    · Built at: {time}\n    · Recent processing runs:\n{logs}",
        "facility-empty": "  - No nuclear reactors",
        "status-busy": "Processing",
        "status-idle": "Idle",
        "log-entry": "      · {time}: {maker} processed {product} x{count}",
        "log-empty": "      · No processing records",
        "time-missing": "Not recorded",
    },
    centrifuge: {
        title: "[Region Centrifuge Cascades]",
        reply: "{title}\n{name}\n■ Region ID: {regionId}\n■ Commander: {commander}\n{count}\n□ Centrifuge cascade details:\n{facilities}",
        count: "■ Centrifuge cascade count: {count}",
        "facility-entry":
            "  - Centrifuge cascade#{id}\n    · Status: {status}\n    · Construction progress: {progress}%\n    · Built at: {time}\n    · Recent processing runs:\n{logs}",
        "facility-empty": "  - No centrifuge cascades",
        "status-busy": "Processing",
        "status-idle": "Idle",
        "log-entry": "      · {time}: {maker} processed {product} x{count}",
        "log-empty": "      · No processing records",
        "time-missing": "Not recorded",
    },
    "bio-lab": {
        title: "[Region Bio-Labs]",
        reply: "{title}\n{name}\n■ Region ID: {regionId}\n■ Commander: {commander}\n{count}\n□ Lab details:\n{facilities}",
        count: "■ Lab count: {count}",
        "facility-entry":
            "  - Lab#{id}\n    · Status: {status}\n    · Construction progress: {progress}%\n    · Built at: {time}\n    · Recent processing runs:\n{logs}",
        "facility-empty": "  - No bio-labs",
        "status-busy": "Processing",
        "status-idle": "Idle",
        "log-entry": "      · {time}: {maker} processed {product} x{count}",
        "log-empty": "      · No processing records",
        "time-missing": "Not recorded",
    },
    smelt: {
        usage: "=====[ Region Industry ]=====\nFormat: 地区炼钢 <amount> (regional steel smelting)\nNote: consumes iron ore, converted into steel via regional steel plants (200 per plant per run)\n■ Current region: {name} ({regionId})\n■ Idle steel plants: {idle}",
        "not-local":
            "You are stationed in {region}. Only players stationed in this region can use regional steel smelting",
        "invalid-count": "Please enter a valid steel smelting amount (positive integer)",
        "no-facility": "No idle steel plants in this region (region: {region})",
        "ore-insufficient": "Not enough iron ore. Current iron ore: {count}",
        "workers-short":
            "Not enough workers: regional steel smelting requires at least {minWorkers} workers",
        "supplies-short":
            "Not enough supplies: regional steel smelting requires at least {minSupplies} supplies",
        reply: "Comrade {user}:\n■ Region: {name} ({regionId})\n■ Steel: {oldSteel} → {newSteel}\n■ Iron ore: {oldOre} → {newOre}\n■ Idle steel plants: {oldIdle} → {newIdle}\n■ Wages paid: {wage}",
    },
    electrolysis: {
        usage: "=====[ Region Industry ]=====\nFormat: 地区电解铝 <amount> (regional aluminum smelting)\nNote: consumes bauxite, converted into aluminium via regional aluminum plants (30 per plant per run)\n■ Current region: {name} ({regionId})\n■ Idle aluminum plants: {idle}",
        "not-local":
            "You are stationed in {region}. Only players stationed in this region can use regional aluminum smelting",
        "invalid-count": "Please enter a valid smelting amount (positive integer)",
        "no-facility": "No idle aluminum plants in this region (region: {region})",
        "ore-insufficient": "Not enough bauxite. Current bauxite: {count}",
        "workers-short":
            "Not enough workers: regional aluminum smelting requires at least {minWorkers} workers",
        "supplies-short":
            "Not enough supplies: regional aluminum smelting requires at least {minSupplies} supplies",
        reply: "Comrade {user}:\n■ Region: {name} ({regionId})\n■ Aluminium: {oldAluminum} → {newAluminum}\n■ Bauxite: {oldBauxite} → {newBauxite}\n■ Idle aluminum plants: {oldIdle} → {newIdle}\n■ Wages paid: {wage}",
    },
    refine: {
        action: "start synthesis",
        "unknown-product": "Unknown product: {product}",
        "invalid-product": "Unknown product. Choose one of: {products}",
        "no-facility": "This region has no {name} yet. Build one first",
        "busy-own": "You are already synthesizing in {name}#{id}. Finish the current run first",
        "building-not-found": "Building#{id} does not exist. {name} IDs in this region: {ids}",
        "building-incomplete": "Building#{id} is not yet complete; cannot synthesize",
        "building-busy": "Building#{id} is busy synthesizing. Choose an idle building",
        "no-idle-building": "No completed and idle {name} in this region; cannot synthesize",
        "resource-insufficient":
            "Insufficient resources: {resource}{needed} required, you have {owned}",
        "cost-entry": "{resource} ×{value}",
        reply: "Comrade {user}:\n■ Region: {region} ({regionId})\n■ Building target: #{id}\n■ Synthesis target: {product} x{count}\n■ Cost: {costs}\n■ Synthesis started at: {time}\n■ Estimated time: {hours} hours",
    },
    extract: {
        action: "extract synthesis product",
        "no-busy-building":
            "No building found that is currently processing. Specify a building ID or wait for processing to finish before extracting",
        "building-not-found": "Building#{id} not found",
        "building-not-busy": "Building#{id} is not processing right now",
        "time-missing-record":
            "Processing time record missing for Building#{id}; cannot determine completion",
        "not-finished":
            "Synthesis not finished yet: about {remaining} hours left ({elapsed} hours elapsed)",
        reply: "Comrade {user}:\n■ Region: {region} ({regionId})\n■ Building: #{id}\n■ Output: {product} x{count}\n■ Completed at: {time}",
    },
    perms: {
        jet: {
            "invalid-args":
                "Invalid arguments. Use: 允许 / 禁止 (allow / deny, optional region ID)",
            "same-state": "{region} ({regionId}) already has this fighter permission state",
            reply: "Comrade {user}!\nRegion airfield fighter permission updated\n■ Region: {region} ({regionId})\n■ New permission: {permission}",
            allow: "Fighters allowed at the airfield",
            deny: "Fighters banned at the airfield",
        },
        airport: {
            "invalid-args":
                "Invalid arguments. Use: 允许 / 限制 (allow / restrict, optional region ID)",
            "same-state": "{region} ({regionId}) already has this airfield permission state",
            reply: "Comrade {user}!\nRegion airfield permission updated\n■ Region: {region} ({regionId})\n■ New permission: {permission}",
            allow: "Non-coalition members may use the airfield",
            deny: "Only coalition members may use the airfield",
        },
        garrison: {
            "invalid-args":
                "Invalid arguments. Use: 允许 / 限制 (allow / restrict, optional region ID)",
            "same-state": "{region} ({regionId}) already has this stationing permission state",
            reply: "Comrade {user}!\nRegion stationing permission updated\n■ Region: {region} ({regionId})\n■ New permission: {permission}",
            allow: "Non-coalition members may station here",
            deny: "Only coalition members may station here",
        },
        appoint: {
            "missing-target": "Please specify the target player's name",
            "not-found": 'Player "{user}" not found. Enter a registered player\'s name',
            "not-member":
                '"{user}" is not a member of the coalition controlling this region and cannot hold this post',
        },
    },
    commander: {
        "same-state": "{region} ({regionId}) already has {user} as commander",
        "beacon-title": "Regional Military Change",
        "beacon-content":
            "{user} has appointed {target} as region commander of {region} ({regionId})",
        reply: "Comrade {user}!\nRegion commander updated\n■ Region: {region} ({regionId})\n■ Previous commander: {old}\n■ New commander: {target}",
    },
    governor: {
        "same-state": "{region} ({regionId}) already has {user} as governor",
        "beacon-title": "Regional Civil Change",
        "beacon-content":
            "{user} has appointed {target} as region governor of {region} ({regionId})",
        reply: "Comrade {user}!\nRegion governor updated\n■ Region: {region} ({regionId})\n■ Previous governor: {old}\n■ New governor: {target}",
    },
};
