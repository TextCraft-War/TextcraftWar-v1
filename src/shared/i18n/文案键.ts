// 此文件由 scripts/生成文案.ts 自动生成，勿手改（源：src/shared/i18n/字典/zh-CN/ 各片段）。
// 改字典后运行 yarn 生成文案 同步本文件与 字典/en-US/。

export type 无参数键 =
    | "textwar.banner"
    | "textwar.common.shared.not-bound"
    | "textwar.common.shared.no-record"
    | "textwar.common.target.player.specify-target"
    | "textwar.common.target.player.not-registered"
    | "textwar.common.target.player.data-missing-profile"
    | "textwar.common.target.player.data-missing-war"
    | "textwar.common.target.coalition.data-missing"
    | "textwar.common.rename.region.not-owned"
    | "textwar.common.map.loading-full"
    | "textwar.common.map.unavailable"
    | "textwar.common.map.no-capital"
    | "textwar.common.map.capital-data-incomplete"
    | "textwar.common.map.center-capital"
    | "textwar.common.map.partial-failed"
    | "textwar.common.map.partial-error"
    | "textwar.common.changelog.empty"
    | "textwar.common.cross-platform.bind-account.invalid-code"
    | "textwar.common.cross-platform.bind-account.no-user"
    | "textwar.common.cross-platform.bind-account.no-platform"
    | "textwar.common.cross-platform.bind-account.already-bound"
    | "textwar.common.cross-platform.bind-account.verified"
    | "textwar.common.cross-platform.bind-account.no-pending"
    | "textwar.common.cross-platform.bind-region.missing-region"
    | "textwar.common.cross-platform.bind-region.require-group"
    | "textwar.common.cross-platform.bind-region.not-owned"
    | "textwar.common.cross-platform.bind-region.region-already-bound"
    | "textwar.player.produce.military.infantry-batch"
    | "textwar.player.produce.military.attr-missing"
    | "textwar.player.produce.military.count-missing"
    | "textwar.player.produce.military.count-invalid"
    | "textwar.player.produce.military.no-attempts"
    | "textwar.player.produce.upgrade-tech.invalid-level"
    | "textwar.player.produce.upgrade-tech.level-cap"
    | "textwar.player.tech.use-blueprint.count-invalid"
    | "textwar.player.tech.raise.tech-cap"
    | "textwar.player.tech.raise.invalid-amount"
    | "textwar.player.tech.raise-to.invalid-level"
    | "textwar.player.tech.raise-to.level-cap"
    | "textwar.player.bunker.build.no-attempts"
    | "textwar.player.bunker.build.zero-productivity"
    | "textwar.player.bunker.build.supplies-short"
    | "textwar.player.bunker.build.status-done"
    | "textwar.player.bunker.transfer.invalid-count"
    | "textwar.player.bunker.transfer.bunker-not-built"
    | "textwar.player.bunker.mine.built"
    | "textwar.player.bunker.mine.not-built"
    | "textwar.player.worker.hire.data-missing"
    | "textwar.player.worker.hire.invalid-count"
    | "textwar.player.worker.hire.over-limit"
    | "textwar.player.worker.hire.market-short"
    | "textwar.player.worker.hire.supplies-short"
    | "textwar.player.worker.recall.invalid-count"
    | "textwar.player.worker.recall.not-produced"
    | "textwar.player.worker.vacation.invalid-count"
    | "textwar.player.worker.vacation.already-produced"
    | "textwar.player.worker.wage.missing-value"
    | "textwar.player.worker.wage.not-integer"
    | "textwar.player.worker.wage.stable"
    | "textwar.player.worker.wage.unstable"
    | "textwar.player.query.equipment.group-basic"
    | "textwar.player.query.equipment.group-artillery"
    | "textwar.player.query.equipment.group-tank"
    | "textwar.player.query.equipment.group-support"
    | "textwar.player.query.equipment.group-air"
    | "textwar.player.query.equipment.group-ammo"
    | "textwar.player.resource.shared.no-attempts"
    | "textwar.player.resource.shared.label-crude-steel"
    | "textwar.player.resource.shared.label-drill-oil"
    | "textwar.player.resource.shared.label-mine-iron"
    | "textwar.player.resource.shared.label-mine-bauxite"
    | "textwar.player.resource.crude-steel.usage"
    | "textwar.player.resource.crude-steel.invalid-count"
    | "textwar.player.resource.crude-steel.max-limit"
    | "textwar.coalition.query.data-missing"
    | "textwar.coalition.query.members.empty"
    | "textwar.coalition.query.permission-list.missing-level"
    | "textwar.coalition.query.permission-list.invalid-level"
    | "textwar.coalition.query.permission-list.empty"
    | "textwar.coalition.query.contributions.empty"
    | "textwar.coalition.query.gdp.range-invalid"
    | "textwar.coalition.lifecycle.found.alt-detected"
    | "textwar.coalition.lifecycle.found.profane"
    | "textwar.coalition.lifecycle.found.no-region"
    | "textwar.coalition.lifecycle.found.beacon-title"
    | "textwar.coalition.lifecycle.invite.specify-target"
    | "textwar.coalition.lifecycle.invite.beacon-title"
    | "textwar.coalition.lifecycle.accept.missing-code"
    | "textwar.coalition.lifecycle.accept.invite-not-found"
    | "textwar.coalition.lifecycle.accept.invite-expired"
    | "textwar.coalition.lifecycle.accept.region-none"
    | "textwar.coalition.lifecycle.accept.region-rejoin"
    | "textwar.coalition.lifecycle.accept.beacon-title"
    | "textwar.coalition.lifecycle.kick.specify-target"
    | "textwar.coalition.lifecycle.kick.self"
    | "textwar.coalition.lifecycle.kick.leader"
    | "textwar.coalition.lifecycle.kick.no-permission"
    | "textwar.coalition.lifecycle.kick.beacon-title"
    | "textwar.coalition.lifecycle.leave.is-leader"
    | "textwar.coalition.lifecycle.leave.beacon-title"
    | "textwar.coalition.lifecycle.coup.beacon-title"
    | "textwar.coalition.assign.log.empty"
    | "textwar.coalition.assign.supplies.invalid-amount"
    | "textwar.coalition.assign.supplies.target-not-in-coalition"
    | "textwar.coalition.assign.supplies.beacon-title"
    | "textwar.coalition.power.specify-target"
    | "textwar.coalition.power.invalid-level"
    | "textwar.coalition.power.beacon-title"
    | "textwar.coalition.power.set-level.level4-reserved"
    | "textwar.coalition.power.set-level.self"
    | "textwar.coalition.power.set-level.democracy-forbidden"
    | "textwar.coalition.power.set-level.authoritarian-level4"
    | "textwar.coalition.power.set-role.self"
    | "textwar.coalition.polity.invalid"
    | "textwar.coalition.tax.invalid-number"
    | "textwar.coalition.tax.out-of-range"
    | "textwar.coalition.tax.beacon-title"
    | "textwar.region.build.no-region"
    | "textwar.region.build.no-production-count"
    | "textwar.region.build.zero-productivity"
    | "textwar.region.build.invalid-rounds"
    | "textwar.region.build.insufficient-resources"
    | "textwar.region.special-facility.no-production-count"
    | "textwar.region.special-facility.zero-productivity"
    | "textwar.region.special-facility.invalid-rounds"
    | "textwar.region.special-facility.insufficient-resources"
    | "textwar.region.special-facility.status-done"
    | "textwar.region.special-facility.status-building"
    | "textwar.region.fortress.invalid-rounds"
    | "textwar.region.fortress.insufficient-resources"
    | "textwar.region.fortress.status-done"
    | "textwar.region.fortress.status-failed"
    | "textwar.region.station.mine.no-governor"
    | "textwar.region.station.mine.no-country"
    | "textwar.region.info.label-infra"
    | "textwar.region.info.label-airfield"
    | "textwar.region.info.label-road"
    | "textwar.region.info.label-residential"
    | "textwar.region.info.label-warehouse"
    | "textwar.region.info.label-harbor"
    | "textwar.region.info.unit-yi"
    | "textwar.region.info.unit-wan"
    | "textwar.region.terrain.ocean-yes"
    | "textwar.region.terrain.ocean-no"
    | "textwar.region.distance.missing-args"
    | "textwar.region.reactor.title"
    | "textwar.region.reactor.facility-empty"
    | "textwar.region.reactor.status-busy"
    | "textwar.region.reactor.status-idle"
    | "textwar.region.reactor.log-empty"
    | "textwar.region.reactor.time-missing"
    | "textwar.region.centrifuge.title"
    | "textwar.region.centrifuge.facility-empty"
    | "textwar.region.centrifuge.status-busy"
    | "textwar.region.centrifuge.status-idle"
    | "textwar.region.centrifuge.log-empty"
    | "textwar.region.centrifuge.time-missing"
    | "textwar.region.bio-lab.title"
    | "textwar.region.bio-lab.facility-empty"
    | "textwar.region.bio-lab.status-busy"
    | "textwar.region.bio-lab.status-idle"
    | "textwar.region.bio-lab.log-empty"
    | "textwar.region.bio-lab.time-missing"
    | "textwar.region.smelt.invalid-count"
    | "textwar.region.electrolysis.invalid-count"
    | "textwar.region.refine.action"
    | "textwar.region.extract.action"
    | "textwar.region.extract.no-busy-building"
    | "textwar.region.perms.jet.invalid-args"
    | "textwar.region.perms.jet.allow"
    | "textwar.region.perms.jet.deny"
    | "textwar.region.perms.airport.invalid-args"
    | "textwar.region.perms.airport.allow"
    | "textwar.region.perms.airport.deny"
    | "textwar.region.perms.garrison.invalid-args"
    | "textwar.region.perms.garrison.allow"
    | "textwar.region.perms.garrison.deny"
    | "textwar.region.perms.appoint.missing-target"
    | "textwar.region.commander.beacon-title"
    | "textwar.region.governor.beacon-title"
    | "textwar.military.army-view.no-coalition"
    | "textwar.military.army-view.data-error"
    | "textwar.military.army-view.no-commander"
    | "textwar.military.army-view.unknown"
    | "textwar.military.army-view.motorized"
    | "textwar.military.view-army.equipment-empty"
    | "textwar.military.view-army.org-warning"
    | "textwar.military.view-battle.need-region"
    | "textwar.military.view-battle.empty-side"
    | "textwar.military.scout.need-region"
    | "textwar.military.rank.award.via-political"
    | "textwar.military.rank.award.via-military"
    | "textwar.military.rank.revoke.no-armies"
    | "textwar.military.rank.mine.privilege"
    | "textwar.military.rank.mine.unlimited"
    | "textwar.military.rank.commander.not-own-army"
    | "textwar.military.name-army.not-own-army"
    | "textwar.military.build-army.found.custom-hint"
    | "textwar.military.build-army.disband.not-own-army"
    | "textwar.military.action.not-own-army"
    | "textwar.military.action.order.retreat-accepted"
    | "textwar.military.action.order.hold-accepted"
    | "textwar.military.action.order.cancel-accepted"
    | "textwar.military.supply.not-own-army"
    | "textwar.military.supply.rifle.invalid-count"
    | "textwar.admin.beacon-debug.rank-empty"
    | "textwar.admin.beacon-debug.news-failed"
    | "textwar.admin.beacon-debug.backend-title"
    | "textwar.admin.beacon-debug.backend-failed"
    | "textwar.admin.beacon-debug.unknown-reason"
    | "textwar.admin.push-changelog.no-coalition"
    | "textwar.admin.push-changelog.no-capital"
    | "textwar.admin.push-changelog.beacon-title"
    | "textwar.admin.push-changelog.failed-header"
    | "textwar.admin.audit.name.approve-missing-id"
    | "textwar.admin.audit.name.reject-missing-id"
    | "textwar.admin.set-resource.invalid-value"
    | "textwar.admin.preset.services.missing-record"
    | "textwar.admin.preset.services.already-ok"
    | "textwar.admin.preset.regions.start"
    | "textwar.admin.shuffle-regions.prepare"
    | "textwar.admin.shuffle-regions.no-land"
    | "textwar.admin.shuffle-regions.failed"
    | "textwar.shared.session.not-registered"
    | "textwar.shared.session.data-missing-profile"
    | "textwar.shared.session.data-missing-war"
    | "textwar.shared.session.not-in-coalition"
    | "textwar.shared.session.data-missing"
    | "textwar.shared.session.not-in-member-list"
    | "textwar.shared.session.platform-unsupported"
    | "textwar.shared.session.user-missing";

export type 有参数键 =
    | "textwar.common.target.player.not-registered-at"
    | "textwar.common.target.coalition.not-in-coalition"
    | "textwar.common.rename.duplicate"
    | "textwar.common.rename.player.reply"
    | "textwar.common.rename.region.reply"
    | "textwar.common.rename.coalition.reply"
    | "textwar.common.map.region-data-incomplete"
    | "textwar.common.map.center-region"
    | "textwar.common.map.loading-partial"
    | "textwar.common.changelog.not-found"
    | "textwar.common.changelog.reply"
    | "textwar.common.cross-platform.bind-account.reply"
    | "textwar.common.cross-platform.bind-account.done"
    | "textwar.common.cross-platform.bind-region.group-already-bound"
    | "textwar.common.cross-platform.bind-region.reply"
    | "textwar.common.cross-platform.my-uid.reply"
    | "textwar.common.cross-platform.his-uid.reply"
    | "textwar.common.cross-platform.my-config.reply"
    | "textwar.common.cross-platform.region-config.reply"
    | "textwar.player.register.already-registered"
    | "textwar.player.register.reply"
    | "textwar.player.produce.work.no-attempts"
    | "textwar.player.produce.work.no-space"
    | "textwar.player.produce.work.reply"
    | "textwar.player.produce.military.item-not-found"
    | "textwar.player.produce.military.tech-insufficient"
    | "textwar.player.produce.military.usage"
    | "textwar.player.produce.military.productivity-short"
    | "textwar.player.produce.military.supplies-short"
    | "textwar.player.produce.military.steel-short"
    | "textwar.player.produce.military.aluminium-short"
    | "textwar.player.produce.military.detail-steel"
    | "textwar.player.produce.military.detail-aluminium"
    | "textwar.player.produce.military.detail-supplies"
    | "textwar.player.produce.military.result"
    | "textwar.player.produce.expand.invalid"
    | "textwar.player.produce.expand.steel-short"
    | "textwar.player.produce.expand.done"
    | "textwar.player.produce.upgrade-tech.level-too-low"
    | "textwar.player.produce.upgrade-tech.tech-short"
    | "textwar.player.produce.upgrade-tech.supplies-short"
    | "textwar.player.produce.upgrade-tech.done"
    | "textwar.player.produce.upgrade-tech.timeout"
    | "textwar.player.produce.upgrade-tech.confirm"
    | "textwar.player.tech.use-blueprint.not-enough"
    | "textwar.player.tech.use-blueprint.cap"
    | "textwar.player.tech.use-blueprint.reply"
    | "textwar.player.tech.raise.supplies-short"
    | "textwar.player.tech.raise.reply-upgraded"
    | "textwar.player.tech.raise.reply"
    | "textwar.player.tech.raise-to.level-too-low"
    | "textwar.player.tech.raise-to.supplies-short"
    | "textwar.player.tech.raise-to.reply"
    | "textwar.player.bunker.build.usage"
    | "textwar.player.bunker.build.not-found"
    | "textwar.player.bunker.build.already-built"
    | "textwar.player.bunker.build.status-progress"
    | "textwar.player.bunker.build.reply"
    | "textwar.player.bunker.transfer.usage-ground"
    | "textwar.player.bunker.transfer.usage-underground"
    | "textwar.player.bunker.transfer.not-found"
    | "textwar.player.bunker.transfer.underground-short"
    | "textwar.player.bunker.transfer.ground-short"
    | "textwar.player.bunker.transfer.reply-ground"
    | "textwar.player.bunker.transfer.reply-underground"
    | "textwar.player.bunker.mine.reply"
    | "textwar.player.bunker.underground-factory.reply"
    | "textwar.player.bunker.underground-ammo.reply"
    | "textwar.player.bunker.underground-hangar.reply"
    | "textwar.player.worker.hire.usage"
    | "textwar.player.worker.hire.reply"
    | "textwar.player.worker.recall.workers-short"
    | "textwar.player.worker.recall.reply"
    | "textwar.player.worker.vacation.workers-short"
    | "textwar.player.worker.vacation.reply"
    | "textwar.player.worker.wage.out-of-range"
    | "textwar.player.worker.wage.reply"
    | "textwar.player.worker.market.reply"
    | "textwar.player.checkin.already"
    | "textwar.player.checkin.reply"
    | "textwar.player.query.profile.reply"
    | "textwar.player.query.full-profile.reply"
    | "textwar.player.query.workers.reply"
    | "textwar.player.query.tech.reply"
    | "textwar.player.query.production-count.reply"
    | "textwar.player.query.resources.reply"
    | "textwar.player.query.shared.intel-reply"
    | "textwar.player.query.shared.entry-steel"
    | "textwar.player.query.shared.entry-iron-ore"
    | "textwar.player.query.shared.entry-bauxite"
    | "textwar.player.query.shared.entry-aluminium"
    | "textwar.player.query.shared.entry-uranium-ore"
    | "textwar.player.query.shared.entry-enriched-uranium"
    | "textwar.player.query.shared.entry-plutonium"
    | "textwar.player.query.equipment.reply"
    | "textwar.player.query.equipment.entry-infantry"
    | "textwar.player.query.equipment.entry-truck"
    | "textwar.player.query.equipment.entry-field-gun"
    | "textwar.player.query.equipment.entry-gun"
    | "textwar.player.query.equipment.entry-rocket-artillery"
    | "textwar.player.query.equipment.entry-train-gun"
    | "textwar.player.query.equipment.entry-amphibious-tank"
    | "textwar.player.query.equipment.entry-light-tank"
    | "textwar.player.query.equipment.entry-medium-tank"
    | "textwar.player.query.equipment.entry-heavy-tank"
    | "textwar.player.query.equipment.entry-modern-tank"
    | "textwar.player.query.equipment.entry-apc"
    | "textwar.player.query.equipment.entry-amphibious-apc"
    | "textwar.player.query.equipment.entry-tank-destroyer"
    | "textwar.player.query.equipment.entry-self-propelled-aa"
    | "textwar.player.query.equipment.entry-scout"
    | "textwar.player.query.equipment.entry-fighter"
    | "textwar.player.query.equipment.entry-awacs"
    | "textwar.player.query.equipment.entry-tactical-bomber"
    | "textwar.player.query.equipment.entry-strategic-bomber"
    | "textwar.player.query.equipment.entry-stealth-bomber"
    | "textwar.player.query.equipment.entry-heavy-transport"
    | "textwar.player.query.equipment.entry-light-transport"
    | "textwar.player.query.equipment.entry-rocket"
    | "textwar.player.query.equipment.entry-aa-ammo"
    | "textwar.player.query.equipment.entry-light-bomb"
    | "textwar.player.query.equipment.entry-heavy-bomb"
    | "textwar.player.query.army-gear.reply"
    | "textwar.player.query.air-gear.reply"
    | "textwar.player.query.air-gear.entry-fighter"
    | "textwar.player.query.air-gear.entry-awacs"
    | "textwar.player.query.ammo.reply"
    | "textwar.player.resource.shared.workers-short"
    | "textwar.player.resource.shared.supplies-short"
    | "textwar.player.resource.crude-steel.ore-short"
    | "textwar.player.resource.crude-steel.reply"
    | "textwar.player.resource.drill-oil.reply"
    | "textwar.player.resource.mine-iron.reply"
    | "textwar.player.resource.mine-bauxite.reply"
    | "textwar.coalition.query.not-in-coalition"
    | "textwar.coalition.query.mine.reply"
    | "textwar.coalition.query.my-permissions.reply"
    | "textwar.coalition.query.my-permissions.entry"
    | "textwar.coalition.query.info.reply"
    | "textwar.coalition.query.regions.reply"
    | "textwar.coalition.query.members.reply"
    | "textwar.coalition.query.permission-list.reply"
    | "textwar.coalition.query.contributions.reply"
    | "textwar.coalition.query.gdp.reply"
    | "textwar.coalition.query.supplies.reply"
    | "textwar.coalition.query.number.reply"
    | "textwar.coalition.lifecycle.found.missing-name"
    | "textwar.coalition.lifecycle.found.already-in"
    | "textwar.coalition.lifecycle.found.already-created"
    | "textwar.coalition.lifecycle.found.invalid-length"
    | "textwar.coalition.lifecycle.found.non-chinese"
    | "textwar.coalition.lifecycle.found.duplicate"
    | "textwar.coalition.lifecycle.found.beacon-content"
    | "textwar.coalition.lifecycle.found.reply"
    | "textwar.coalition.lifecycle.invite.already-member"
    | "textwar.coalition.lifecycle.invite.in-other-coalition"
    | "textwar.coalition.lifecycle.invite.invite-pending"
    | "textwar.coalition.lifecycle.invite.beacon-content"
    | "textwar.coalition.lifecycle.invite.reply"
    | "textwar.coalition.lifecycle.accept.already-in"
    | "textwar.coalition.lifecycle.accept.coalition-not-found"
    | "textwar.coalition.lifecycle.accept.already-member"
    | "textwar.coalition.lifecycle.accept.region-assigned"
    | "textwar.coalition.lifecycle.accept.region-cap"
    | "textwar.coalition.lifecycle.accept.beacon-content"
    | "textwar.coalition.lifecycle.accept.reply"
    | "textwar.coalition.lifecycle.kick.not-in-coalition"
    | "textwar.coalition.lifecycle.kick.not-in-members"
    | "textwar.coalition.lifecycle.kick.beacon-content"
    | "textwar.coalition.lifecycle.kick.reply"
    | "textwar.coalition.lifecycle.leave.beacon-content"
    | "textwar.coalition.lifecycle.leave.reply"
    | "textwar.coalition.lifecycle.coup.fail"
    | "textwar.coalition.lifecycle.coup.beacon-content"
    | "textwar.coalition.lifecycle.coup.reply"
    | "textwar.coalition.assign.log.entry"
    | "textwar.coalition.assign.log.reply"
    | "textwar.coalition.assign.supplies.insufficient"
    | "textwar.coalition.assign.supplies.beacon-content"
    | "textwar.coalition.assign.supplies.reply"
    | "textwar.coalition.power.not-in-coalition"
    | "textwar.coalition.power.set-level.beacon-content"
    | "textwar.coalition.power.set-level.reply"
    | "textwar.coalition.power.set-permission.invalid-action"
    | "textwar.coalition.power.set-permission.min-level"
    | "textwar.coalition.power.set-permission.beacon-content"
    | "textwar.coalition.power.set-permission.reply"
    | "textwar.coalition.power.set-role.only-leader"
    | "textwar.coalition.power.set-role.operator-level"
    | "textwar.coalition.power.set-role.target-exact"
    | "textwar.coalition.power.set-role.target-min"
    | "textwar.coalition.power.set-role.beacon-content"
    | "textwar.coalition.power.set-role.reply"
    | "textwar.coalition.polity.already-current"
    | "textwar.coalition.polity.fail-to-totalitarian"
    | "textwar.coalition.polity.fail-to-authoritarian"
    | "textwar.coalition.polity.beacon-content"
    | "textwar.coalition.polity.reply"
    | "textwar.coalition.tax.beacon-content"
    | "textwar.coalition.tax.reply"
    | "textwar.region.build.not-local"
    | "textwar.region.build.not-local-build"
    | "textwar.region.build.steel-cost"
    | "textwar.region.build.aluminum-cost"
    | "textwar.region.build.usage"
    | "textwar.region.build.tech-insufficient"
    | "textwar.region.build.at-capacity"
    | "textwar.region.build.insufficient-per-round"
    | "textwar.region.build.reply"
    | "textwar.region.special-facility.tech-insufficient"
    | "textwar.region.special-facility.not-local"
    | "textwar.region.special-facility.built"
    | "textwar.region.special-facility.no-more-investment"
    | "textwar.region.special-facility.reply"
    | "textwar.region.fortress.max-level"
    | "textwar.region.fortress.tech-insufficient"
    | "textwar.region.fortress.insufficient-productivity"
    | "textwar.region.fortress.reply"
    | "textwar.region.station.mine.not-deployed"
    | "textwar.region.station.mine.reply"
    | "textwar.region.station.deploy.already"
    | "textwar.region.station.deploy.old-line"
    | "textwar.region.station.deploy.reply"
    | "textwar.region.info.reply"
    | "textwar.region.info.capacity-entry"
    | "textwar.region.terrain.reply"
    | "textwar.region.industry.reply"
    | "textwar.region.distance.reply"
    | "textwar.region.nearby.reply"
    | "textwar.region.nearby.entry"
    | "textwar.region.reactor.reply"
    | "textwar.region.reactor.count"
    | "textwar.region.reactor.facility-entry"
    | "textwar.region.reactor.log-entry"
    | "textwar.region.centrifuge.reply"
    | "textwar.region.centrifuge.count"
    | "textwar.region.centrifuge.facility-entry"
    | "textwar.region.centrifuge.log-entry"
    | "textwar.region.bio-lab.reply"
    | "textwar.region.bio-lab.count"
    | "textwar.region.bio-lab.facility-entry"
    | "textwar.region.bio-lab.log-entry"
    | "textwar.region.smelt.usage"
    | "textwar.region.smelt.not-local"
    | "textwar.region.smelt.no-facility"
    | "textwar.region.smelt.ore-insufficient"
    | "textwar.region.smelt.workers-short"
    | "textwar.region.smelt.supplies-short"
    | "textwar.region.smelt.reply"
    | "textwar.region.electrolysis.usage"
    | "textwar.region.electrolysis.not-local"
    | "textwar.region.electrolysis.no-facility"
    | "textwar.region.electrolysis.ore-insufficient"
    | "textwar.region.electrolysis.workers-short"
    | "textwar.region.electrolysis.supplies-short"
    | "textwar.region.electrolysis.reply"
    | "textwar.region.refine.unknown-product"
    | "textwar.region.refine.invalid-product"
    | "textwar.region.refine.no-facility"
    | "textwar.region.refine.busy-own"
    | "textwar.region.refine.building-not-found"
    | "textwar.region.refine.building-incomplete"
    | "textwar.region.refine.building-busy"
    | "textwar.region.refine.no-idle-building"
    | "textwar.region.refine.resource-insufficient"
    | "textwar.region.refine.cost-entry"
    | "textwar.region.refine.reply"
    | "textwar.region.extract.building-not-found"
    | "textwar.region.extract.building-not-busy"
    | "textwar.region.extract.time-missing-record"
    | "textwar.region.extract.not-finished"
    | "textwar.region.extract.reply"
    | "textwar.region.perms.jet.same-state"
    | "textwar.region.perms.jet.reply"
    | "textwar.region.perms.airport.same-state"
    | "textwar.region.perms.airport.reply"
    | "textwar.region.perms.garrison.same-state"
    | "textwar.region.perms.garrison.reply"
    | "textwar.region.perms.appoint.not-found"
    | "textwar.region.perms.appoint.not-member"
    | "textwar.region.commander.same-state"
    | "textwar.region.commander.beacon-content"
    | "textwar.region.commander.reply"
    | "textwar.region.governor.same-state"
    | "textwar.region.governor.beacon-content"
    | "textwar.region.governor.reply"
    | "textwar.military.army-view.permission-denied"
    | "textwar.military.army-list.reply"
    | "textwar.military.army-list.entry"
    | "textwar.military.army-list.empty"
    | "textwar.military.army-list.not-found"
    | "textwar.military.army-list.permission-denied"
    | "textwar.military.army-detail.reply"
    | "textwar.military.army-detail.speed-motorized"
    | "textwar.military.army-detail.speed-infantry"
    | "textwar.military.army-detail.overwide"
    | "textwar.military.army-detail.terrain-1"
    | "textwar.military.army-detail.terrain-2"
    | "textwar.military.army-detail.terrain-3"
    | "textwar.military.view-army.reply"
    | "textwar.military.view-army.marching"
    | "textwar.military.view-army.equipment-present"
    | "textwar.military.view-army.entry"
    | "textwar.military.view-battle.reply"
    | "textwar.military.view-battle.no-battle"
    | "textwar.military.view-battle.entry"
    | "textwar.military.scout.no-scout"
    | "textwar.military.scout.reply"
    | "textwar.military.scout.garrison-entry"
    | "textwar.military.scout.incoming-entry"
    | "textwar.military.rank.award.invalid-rank"
    | "textwar.military.rank.award.reply"
    | "textwar.military.rank.revoke.reply"
    | "textwar.military.rank.revoke.has-armies"
    | "textwar.military.rank.mine.none-reply"
    | "textwar.military.rank.mine.reply"
    | "textwar.military.rank.commander.permission-denied"
    | "textwar.military.rank.commander.reply"
    | "textwar.military.name-army.reply"
    | "textwar.military.build-army.found.reply"
    | "textwar.military.build-army.found.custom-pending"
    | "textwar.military.build-army.disband.permission-denied"
    | "textwar.military.build-army.disband.reply"
    | "textwar.military.action.move.reply"
    | "textwar.military.action.move.duration-hours"
    | "textwar.military.action.move.duration-minutes"
    | "textwar.military.action.order.reply"
    | "textwar.military.supply.equip.issued"
    | "textwar.military.supply.equip.reclaimed"
    | "textwar.military.supply.rifle.reply"
    | "textwar.military.supply.expand.reply"
    | "textwar.military.supply.cut.reply"
    | "textwar.admin.beacon-debug.rank-entry"
    | "textwar.admin.beacon-debug.news-done"
    | "textwar.admin.beacon-debug.backend-done"
    | "textwar.admin.beacon-debug.stats-skipped"
    | "textwar.admin.beacon-debug.stats-done"
    | "textwar.admin.beacon-debug.coalition-stats-skipped"
    | "textwar.admin.beacon-debug.coalition-stats-done"
    | "textwar.admin.beacon-debug.rank-news-title"
    | "textwar.admin.beacon-debug.rank-push-done"
    | "textwar.admin.push-changelog.not-found"
    | "textwar.admin.push-changelog.query-failed"
    | "textwar.admin.push-changelog.done"
    | "textwar.admin.push-changelog.success-count"
    | "textwar.admin.push-changelog.success-list"
    | "textwar.admin.push-changelog.failed-entry"
    | "textwar.admin.audit.profile.reply"
    | "textwar.admin.audit.coalition-name.reply"
    | "textwar.admin.set-resource.reply"
    | "textwar.admin.preset.services.created"
    | "textwar.admin.preset.services.repaired"
    | "textwar.admin.preset.regions.loaded"
    | "textwar.admin.preset.regions.progress"
    | "textwar.admin.preset.regions.done"
    | "textwar.admin.preset.regions.failed"
    | "textwar.admin.shuffle-regions.found"
    | "textwar.admin.shuffle-regions.progress"
    | "textwar.admin.shuffle-regions.done"
    | "textwar.shared.session.permission-denied";

export type 文案键 = 无参数键 | 有参数键;

type 参数记录<键 extends string> = { [P in 键]: string | number };

export interface 文案参数表 {
    "textwar.common.target.player.not-registered-at": 参数记录<"platform" | "id">;
    "textwar.common.target.coalition.not-in-coalition": 参数记录<"user">;
    "textwar.common.rename.duplicate": 参数记录<"type">;
    "textwar.common.rename.player.reply": 参数记录<"user" | "order">;
    "textwar.common.rename.region.reply": 参数记录<"user" | "regionId" | "name" | "order">;
    "textwar.common.rename.coalition.reply": 参数记录<"user" | "code" | "order">;
    "textwar.common.map.region-data-incomplete": 参数记录<"regionId">;
    "textwar.common.map.center-region": 参数记录<"regionId">;
    "textwar.common.map.loading-partial": 参数记录<"center">;
    "textwar.common.changelog.not-found": 参数记录<"version" | "list">;
    "textwar.common.changelog.reply": 参数记录<"latest" | "list">;
    "textwar.common.cross-platform.bind-account.reply": 参数记录<"user" | "code">;
    "textwar.common.cross-platform.bind-account.done": 参数记录<"user">;
    "textwar.common.cross-platform.bind-region.group-already-bound": 参数记录<"regionId">;
    "textwar.common.cross-platform.bind-region.reply": 参数记录<"user" | "regionId">;
    "textwar.common.cross-platform.my-uid.reply": 参数记录<"uid">;
    "textwar.common.cross-platform.his-uid.reply": 参数记录<"user" | "uid">;
    "textwar.common.cross-platform.my-config.reply": 参数记录<
        "user" | "uid" | "qq" | "tg" | "discord" | "lastRename"
    >;
    "textwar.common.cross-platform.region-config.reply": 参数记录<
        "regionId" | "name" | "qq" | "tg" | "discord" | "lastRename"
    >;
    "textwar.player.register.already-registered": 参数记录<"uid">;
    "textwar.player.register.reply": 参数记录<"user" | "workers" | "steel" | "oil" | "supplies">;
    "textwar.player.produce.work.no-attempts": 参数记录<"user">;
    "textwar.player.produce.work.no-space": 参数记录<"user" | "workers" | "factory">;
    "textwar.player.produce.work.reply": 参数记录<
        "user" | "workers" | "output" | "profit" | "tax" | "net" | "oldStability" | "newStability"
    >;
    "textwar.player.produce.military.item-not-found": 参数记录<"item" | "items">;
    "textwar.player.produce.military.tech-insufficient": 参数记录<"need" | "have">;
    "textwar.player.produce.military.usage": 参数记录<"items">;
    "textwar.player.produce.military.productivity-short": 参数记录<"need" | "have">;
    "textwar.player.produce.military.supplies-short": 参数记录<"need" | "have">;
    "textwar.player.produce.military.steel-short": 参数记录<"need" | "have">;
    "textwar.player.produce.military.aluminium-short": 参数记录<"need" | "have">;
    "textwar.player.produce.military.detail-steel": 参数记录<"amount">;
    "textwar.player.produce.military.detail-aluminium": 参数记录<"amount">;
    "textwar.player.produce.military.detail-supplies": 参数记录<"amount">;
    "textwar.player.produce.military.result": 参数记录<"user" | "count" | "item" | "details">;
    "textwar.player.produce.expand.invalid": 参数记录<"user">;
    "textwar.player.produce.expand.steel-short": 参数记录<"user" | "cost" | "have">;
    "textwar.player.produce.expand.done": 参数记录<
        "user" | "oldFactory" | "newFactory" | "oldSteel" | "newSteel"
    >;
    "textwar.player.produce.upgrade-tech.level-too-low": 参数记录<"level">;
    "textwar.player.produce.upgrade-tech.tech-short": 参数记录<"user" | "need" | "have">;
    "textwar.player.produce.upgrade-tech.supplies-short": 参数记录<"need" | "missing">;
    "textwar.player.produce.upgrade-tech.done": 参数记录<
        "user" | "from" | "to" | "levels" | "supplies" | "cost"
    >;
    "textwar.player.produce.upgrade-tech.timeout": 参数记录<"user" | "level">;
    "textwar.player.produce.upgrade-tech.confirm": 参数记录<"from" | "to" | "tech" | "supplies">;
    "textwar.player.tech.use-blueprint.not-enough": 参数记录<"have">;
    "textwar.player.tech.use-blueprint.cap": 参数记录<"max">;
    "textwar.player.tech.use-blueprint.reply": 参数记录<
        "user" | "oldLevel" | "newLevel" | "oldBlueprints" | "newBlueprints"
    >;
    "textwar.player.tech.raise.supplies-short": 参数记录<"have" | "need">;
    "textwar.player.tech.raise.reply-upgraded": 参数记录<
        "user" | "oldLevel" | "newLevel" | "levels" | "pct" | "delta" | "supplies" | "cost"
    >;
    "textwar.player.tech.raise.reply": 参数记录<"user" | "pct" | "delta" | "supplies" | "cost">;
    "textwar.player.tech.raise-to.level-too-low": 参数记录<"level">;
    "textwar.player.tech.raise-to.supplies-short": 参数记录<"need" | "missing">;
    "textwar.player.tech.raise-to.reply": 参数记录<
        "user" | "from" | "to" | "levels" | "supplies" | "cost"
    >;
    "textwar.player.bunker.build.usage": 参数记录<"types">;
    "textwar.player.bunker.build.not-found": 参数记录<"types">;
    "textwar.player.bunker.build.already-built": 参数记录<"name">;
    "textwar.player.bunker.build.status-progress": 参数记录<"percent">;
    "textwar.player.bunker.build.reply": 参数记录<
        "user" | "name" | "invested" | "wage" | "old" | "new" | "status"
    >;
    "textwar.player.bunker.transfer.usage-ground": 参数记录<"items">;
    "textwar.player.bunker.transfer.usage-underground": 参数记录<"items">;
    "textwar.player.bunker.transfer.not-found": 参数记录<"items">;
    "textwar.player.bunker.transfer.underground-short": 参数记录<"name" | "count">;
    "textwar.player.bunker.transfer.ground-short": 参数记录<"name" | "count">;
    "textwar.player.bunker.transfer.reply-ground": 参数记录<"name" | "old" | "new">;
    "textwar.player.bunker.transfer.reply-underground": 参数记录<"name" | "old" | "new">;
    "textwar.player.bunker.mine.reply": 参数记录<"user" | "factory" | "hangar" | "ammo">;
    "textwar.player.bunker.underground-factory.reply": 参数记录<"user" | "workers">;
    "textwar.player.bunker.underground-ammo.reply": 参数记录<"user" | "rockets" | "ammo">;
    "textwar.player.bunker.underground-hangar.reply": 参数记录<
        | "user"
        | "scout"
        | "fighter"
        | "awacs"
        | "tacticalBomber"
        | "strategicBomber"
        | "stealthBomber"
        | "heavyTransport"
        | "lightTransport"
    >;
    "textwar.player.worker.hire.usage": 参数记录<"user">;
    "textwar.player.worker.hire.reply": 参数记录<
        | "user"
        | "oldWorkers"
        | "newWorkers"
        | "oldLimit"
        | "newLimit"
        | "oldSupplies"
        | "newSupplies"
    >;
    "textwar.player.worker.recall.workers-short": 参数记录<"have" | "count">;
    "textwar.player.worker.recall.reply": 参数记录<"user" | "old" | "new">;
    "textwar.player.worker.vacation.workers-short": 参数记录<"have" | "count">;
    "textwar.player.worker.vacation.reply": 参数记录<
        | "user"
        | "oldWorkers"
        | "newWorkers"
        | "oldVacation"
        | "newVacation"
        | "oldStability"
        | "newStability"
        | "ratio"
    >;
    "textwar.player.worker.wage.out-of-range": 参数记录<"user" | "max" | "value">;
    "textwar.player.worker.wage.reply": 参数记录<"user" | "wage" | "min" | "status">;
    "textwar.player.worker.market.reply": 参数记录<"workers">;
    "textwar.player.checkin.already": 参数记录<"user">;
    "textwar.player.checkin.reply": 参数记录<"user" | "workers" | "oil" | "steel" | "supplies">;
    "textwar.player.query.profile.reply": 参数记录<"user" | "supplies" | "workers" | "tech">;
    "textwar.player.query.full-profile.reply": 参数记录<
        | "user"
        | "supplies"
        | "tech"
        | "produceTech"
        | "workers"
        | "underground"
        | "vacation"
        | "oil"
        | "steel"
    >;
    "textwar.player.query.workers.reply": 参数记录<
        "user" | "workers" | "vacation" | "wage" | "tech" | "productivity" | "factory"
    >;
    "textwar.player.query.tech.reply": 参数记录<
        "user" | "level" | "blueprints" | "progress" | "capacity"
    >;
    "textwar.player.query.production-count.reply": 参数记录<"user" | "count">;
    "textwar.player.query.resources.reply": 参数记录<
        "user" | "oil" | "steel" | "aluminium" | "ironOre" | "bauxite"
    >;
    "textwar.player.query.shared.intel-reply": 参数记录<"user" | "list">;
    "textwar.player.query.shared.entry-steel": 参数记录<"value">;
    "textwar.player.query.shared.entry-iron-ore": 参数记录<"value">;
    "textwar.player.query.shared.entry-bauxite": 参数记录<"value">;
    "textwar.player.query.shared.entry-aluminium": 参数记录<"value">;
    "textwar.player.query.shared.entry-uranium-ore": 参数记录<"value">;
    "textwar.player.query.shared.entry-enriched-uranium": 参数记录<"value">;
    "textwar.player.query.shared.entry-plutonium": 参数记录<"value">;
    "textwar.player.query.equipment.reply": 参数记录<"user" | "list">;
    "textwar.player.query.equipment.entry-infantry": 参数记录<"value">;
    "textwar.player.query.equipment.entry-truck": 参数记录<"value">;
    "textwar.player.query.equipment.entry-field-gun": 参数记录<"value">;
    "textwar.player.query.equipment.entry-gun": 参数记录<"value">;
    "textwar.player.query.equipment.entry-rocket-artillery": 参数记录<"value">;
    "textwar.player.query.equipment.entry-train-gun": 参数记录<"value">;
    "textwar.player.query.equipment.entry-amphibious-tank": 参数记录<"value">;
    "textwar.player.query.equipment.entry-light-tank": 参数记录<"value">;
    "textwar.player.query.equipment.entry-medium-tank": 参数记录<"value">;
    "textwar.player.query.equipment.entry-heavy-tank": 参数记录<"value">;
    "textwar.player.query.equipment.entry-modern-tank": 参数记录<"value">;
    "textwar.player.query.equipment.entry-apc": 参数记录<"value">;
    "textwar.player.query.equipment.entry-amphibious-apc": 参数记录<"value">;
    "textwar.player.query.equipment.entry-tank-destroyer": 参数记录<"value">;
    "textwar.player.query.equipment.entry-self-propelled-aa": 参数记录<"value">;
    "textwar.player.query.equipment.entry-scout": 参数记录<"value">;
    "textwar.player.query.equipment.entry-fighter": 参数记录<"value" | "patrol">;
    "textwar.player.query.equipment.entry-awacs": 参数记录<"value" | "patrol">;
    "textwar.player.query.equipment.entry-tactical-bomber": 参数记录<"value">;
    "textwar.player.query.equipment.entry-strategic-bomber": 参数记录<"value">;
    "textwar.player.query.equipment.entry-stealth-bomber": 参数记录<"value">;
    "textwar.player.query.equipment.entry-heavy-transport": 参数记录<"value">;
    "textwar.player.query.equipment.entry-light-transport": 参数记录<"value">;
    "textwar.player.query.equipment.entry-rocket": 参数记录<"value">;
    "textwar.player.query.equipment.entry-aa-ammo": 参数记录<"value">;
    "textwar.player.query.equipment.entry-light-bomb": 参数记录<"value">;
    "textwar.player.query.equipment.entry-heavy-bomb": 参数记录<"value">;
    "textwar.player.query.army-gear.reply": 参数记录<"user" | "list">;
    "textwar.player.query.air-gear.reply": 参数记录<"user" | "list">;
    "textwar.player.query.air-gear.entry-fighter": 参数记录<"value" | "patrol">;
    "textwar.player.query.air-gear.entry-awacs": 参数记录<"value" | "patrol">;
    "textwar.player.query.ammo.reply": 参数记录<"user" | "list">;
    "textwar.player.resource.shared.workers-short": 参数记录<"action">;
    "textwar.player.resource.shared.supplies-short": 参数记录<"action">;
    "textwar.player.resource.crude-steel.ore-short": 参数记录<"have">;
    "textwar.player.resource.crude-steel.reply": 参数记录<
        "user" | "steelFrom" | "steelTo" | "oreFrom" | "oreTo"
    >;
    "textwar.player.resource.drill-oil.reply": 参数记录<"user" | "from" | "to">;
    "textwar.player.resource.mine-iron.reply": 参数记录<"user" | "from" | "to">;
    "textwar.player.resource.mine-bauxite.reply": 参数记录<"user" | "from" | "to">;
    "textwar.coalition.query.not-in-coalition": 参数记录<"user">;
    "textwar.coalition.query.mine.reply": 参数记录<
        "user" | "name" | "id" | "polity" | "members" | "capital" | "gdp"
    >;
    "textwar.coalition.query.my-permissions.reply": 参数记录<"user" | "level" | "id" | "detail">;
    "textwar.coalition.query.my-permissions.entry": 参数记录<"action" | "level">;
    "textwar.coalition.query.info.reply": 参数记录<
        "user" | "name" | "id" | "members" | "capital" | "gdp"
    >;
    "textwar.coalition.query.regions.reply": 参数记录<"user" | "regions">;
    "textwar.coalition.query.members.reply": 参数记录<"user" | "list">;
    "textwar.coalition.query.permission-list.reply": 参数记录<"user" | "level" | "list">;
    "textwar.coalition.query.contributions.reply": 参数记录<"user" | "list">;
    "textwar.coalition.query.gdp.reply": 参数记录<"user" | "id" | "range" | "value">;
    "textwar.coalition.query.supplies.reply": 参数记录<"user" | "id" | "supplies">;
    "textwar.coalition.query.number.reply": 参数记录<"user" | "id">;
    "textwar.coalition.lifecycle.found.missing-name": 参数记录<"user">;
    "textwar.coalition.lifecycle.found.already-in": 参数记录<"user" | "coalition">;
    "textwar.coalition.lifecycle.found.already-created": 参数记录<"user" | "name" | "code">;
    "textwar.coalition.lifecycle.found.invalid-length": 参数记录<"user">;
    "textwar.coalition.lifecycle.found.non-chinese": 参数记录<"user">;
    "textwar.coalition.lifecycle.found.duplicate": 参数记录<"user" | "type">;
    "textwar.coalition.lifecycle.found.beacon-content": 参数记录<"user">;
    "textwar.coalition.lifecycle.found.reply": 参数记录<"code" | "order" | "region">;
    "textwar.coalition.lifecycle.invite.already-member": 参数记录<"target">;
    "textwar.coalition.lifecycle.invite.in-other-coalition": 参数记录<"target" | "coalition">;
    "textwar.coalition.lifecycle.invite.invite-pending": 参数记录<"target" | "seconds">;
    "textwar.coalition.lifecycle.invite.beacon-content": 参数记录<"user" | "target">;
    "textwar.coalition.lifecycle.invite.reply": 参数记录<"user" | "target" | "minutes" | "code">;
    "textwar.coalition.lifecycle.accept.already-in": 参数记录<"coalition">;
    "textwar.coalition.lifecycle.accept.coalition-not-found": 参数记录<"code">;
    "textwar.coalition.lifecycle.accept.already-member": 参数记录<"name">;
    "textwar.coalition.lifecycle.accept.region-assigned": 参数记录<"region">;
    "textwar.coalition.lifecycle.accept.region-cap": 参数记录<"cap">;
    "textwar.coalition.lifecycle.accept.beacon-content": 参数记录<"user">;
    "textwar.coalition.lifecycle.accept.reply": 参数记录<"user" | "name" | "code" | "regionInfo">;
    "textwar.coalition.lifecycle.kick.not-in-coalition": 参数记录<"target">;
    "textwar.coalition.lifecycle.kick.not-in-members": 参数记录<"target">;
    "textwar.coalition.lifecycle.kick.beacon-content": 参数记录<"user" | "target">;
    "textwar.coalition.lifecycle.kick.reply": 参数记录<"user" | "target" | "code">;
    "textwar.coalition.lifecycle.leave.beacon-content": 参数记录<"user">;
    "textwar.coalition.lifecycle.leave.reply": 参数记录<"user" | "name" | "code">;
    "textwar.coalition.lifecycle.coup.fail": 参数记录<"mine" | "top6">;
    "textwar.coalition.lifecycle.coup.beacon-content": 参数记录<"user">;
    "textwar.coalition.lifecycle.coup.reply": 参数记录<"user" | "code" | "system">;
    "textwar.coalition.assign.log.entry": 参数记录<
        "index" | "time" | "assigner" | "receiver" | "amount"
    >;
    "textwar.coalition.assign.log.reply": 参数记录<"user" | "list">;
    "textwar.coalition.assign.supplies.insufficient": 参数记录<"have" | "need">;
    "textwar.coalition.assign.supplies.beacon-content": 参数记录<"user" | "target" | "supplies">;
    "textwar.coalition.assign.supplies.reply": 参数记录<
        "user" | "target" | "supplies" | "remaining"
    >;
    "textwar.coalition.power.not-in-coalition": 参数记录<"target">;
    "textwar.coalition.power.set-level.beacon-content": 参数记录<"user" | "target" | "level">;
    "textwar.coalition.power.set-level.reply": 参数记录<"user" | "target" | "level" | "code">;
    "textwar.coalition.power.set-permission.invalid-action": 参数记录<"actions">;
    "textwar.coalition.power.set-permission.min-level": 参数记录<"polity" | "action" | "minLevel">;
    "textwar.coalition.power.set-permission.beacon-content": 参数记录<"user" | "action" | "level">;
    "textwar.coalition.power.set-permission.reply": 参数记录<"user" | "action" | "level">;
    "textwar.coalition.power.set-role.only-leader": 参数记录<"polity" | "post">;
    "textwar.coalition.power.set-role.operator-level": 参数记录<"polity" | "level" | "post">;
    "textwar.coalition.power.set-role.target-exact": 参数记录<"polity" | "level" | "post">;
    "textwar.coalition.power.set-role.target-min": 参数记录<"polity" | "post" | "level">;
    "textwar.coalition.power.set-role.beacon-content": 参数记录<"user" | "target" | "post">;
    "textwar.coalition.power.set-role.reply": 参数记录<"user" | "target" | "post" | "code">;
    "textwar.coalition.polity.already-current": 参数记录<"polity">;
    "textwar.coalition.polity.fail-to-totalitarian": 参数记录<"mine" | "top6">;
    "textwar.coalition.polity.fail-to-authoritarian": 参数记录<"mine" | "average">;
    "textwar.coalition.polity.beacon-content": 参数记录<"user" | "old" | "new">;
    "textwar.coalition.polity.reply": 参数记录<"user" | "polity" | "code">;
    "textwar.coalition.tax.beacon-content": 参数记录<"user" | "old" | "new">;
    "textwar.coalition.tax.reply": 参数记录<"user" | "code" | "old" | "new">;
    "textwar.region.build.not-local": 参数记录<"region" | "action">;
    "textwar.region.build.not-local-build": 参数记录<"region">;
    "textwar.region.build.steel-cost": 参数记录<"value">;
    "textwar.region.build.aluminum-cost": 参数记录<"value">;
    "textwar.region.build.usage": 参数记录<"buildings">;
    "textwar.region.build.tech-insufficient": 参数记录<"name" | "tech">;
    "textwar.region.build.at-capacity": 参数记录<"name" | "current" | "capacity">;
    "textwar.region.build.insufficient-per-round": 参数记录<"name" | "required">;
    "textwar.region.build.reply": 参数记录<
        | "user"
        | "region"
        | "regionId"
        | "type"
        | "tech"
        | "actual"
        | "requested"
        | "delta"
        | "current"
        | "updated"
        | "capacity"
        | "wage"
    >;
    "textwar.region.special-facility.tech-insufficient": 参数记录<"name" | "tech">;
    "textwar.region.special-facility.not-local": 参数记录<"region" | "name">;
    "textwar.region.special-facility.built": 参数记录<"name" | "index">;
    "textwar.region.special-facility.no-more-investment": 参数记录<"name" | "index">;
    "textwar.region.special-facility.reply": 参数记录<
        | "user"
        | "region"
        | "regionId"
        | "name"
        | "index"
        | "tech"
        | "required"
        | "invested"
        | "from"
        | "to"
        | "wage"
    >;
    "textwar.region.fortress.max-level": 参数记录<"level">;
    "textwar.region.fortress.tech-insufficient": 参数记录<"level" | "tech">;
    "textwar.region.fortress.insufficient-productivity": 参数记录<
        "level" | "required" | "perRound" | "rounds" | "total"
    >;
    "textwar.region.fortress.reply": 参数记录<
        "user" | "region" | "regionId" | "from" | "to" | "target" | "tech" | "invested" | "wage"
    >;
    "textwar.region.station.mine.not-deployed": 参数记录<"user">;
    "textwar.region.station.mine.reply": 参数记录<
        "user" | "region" | "regionId" | "governor" | "country"
    >;
    "textwar.region.station.deploy.already": 参数记录<"user" | "region" | "regionId">;
    "textwar.region.station.deploy.old-line": 参数记录<"old">;
    "textwar.region.station.deploy.reply": 参数记录<"user" | "region" | "regionId">;
    "textwar.region.info.reply": 参数记录<
        | "name"
        | "regionId"
        | "coords"
        | "terrain"
        | "country"
        | "governor"
        | "capacities"
        | "steelPlants"
        | "aluminumPlants"
    >;
    "textwar.region.info.capacity-entry": 参数记录<"label" | "value">;
    "textwar.region.terrain.reply": 参数记录<
        | "user"
        | "regionId"
        | "coords"
        | "size"
        | "area"
        | "ocean"
        | "avgElevation"
        | "maxElevation"
        | "minElevation"
        | "ruggedness"
        | "water"
        | "snow"
        | "grass"
        | "wasteland"
        | "forest"
        | "urban"
    >;
    "textwar.region.industry.reply": 参数记录<
        | "name"
        | "regionId"
        | "coords"
        | "idleAluminum"
        | "totalAluminum"
        | "busyAluminum"
        | "idleSteel"
        | "totalSteel"
        | "busySteel"
    >;
    "textwar.region.distance.reply": 参数记录<"fromCoords" | "toCoords" | "distance" | "direction">;
    "textwar.region.nearby.reply": 参数记录<"name" | "regionId" | "coords">;
    "textwar.region.nearby.entry": 参数记录<"direction" | "regionId" | "distance">;
    "textwar.region.reactor.reply": 参数记录<
        "title" | "name" | "regionId" | "commander" | "count" | "facilities"
    >;
    "textwar.region.reactor.count": 参数记录<"count">;
    "textwar.region.reactor.facility-entry": 参数记录<
        "id" | "status" | "progress" | "time" | "logs"
    >;
    "textwar.region.reactor.log-entry": 参数记录<"time" | "maker" | "product" | "count">;
    "textwar.region.centrifuge.reply": 参数记录<
        "title" | "name" | "regionId" | "commander" | "count" | "facilities"
    >;
    "textwar.region.centrifuge.count": 参数记录<"count">;
    "textwar.region.centrifuge.facility-entry": 参数记录<
        "id" | "status" | "progress" | "time" | "logs"
    >;
    "textwar.region.centrifuge.log-entry": 参数记录<"time" | "maker" | "product" | "count">;
    "textwar.region.bio-lab.reply": 参数记录<
        "title" | "name" | "regionId" | "commander" | "count" | "facilities"
    >;
    "textwar.region.bio-lab.count": 参数记录<"count">;
    "textwar.region.bio-lab.facility-entry": 参数记录<
        "id" | "status" | "progress" | "time" | "logs"
    >;
    "textwar.region.bio-lab.log-entry": 参数记录<"time" | "maker" | "product" | "count">;
    "textwar.region.smelt.usage": 参数记录<"name" | "regionId" | "idle">;
    "textwar.region.smelt.not-local": 参数记录<"region">;
    "textwar.region.smelt.no-facility": 参数记录<"region">;
    "textwar.region.smelt.ore-insufficient": 参数记录<"count">;
    "textwar.region.smelt.workers-short": 参数记录<"minWorkers">;
    "textwar.region.smelt.supplies-short": 参数记录<"minSupplies">;
    "textwar.region.smelt.reply": 参数记录<
        | "user"
        | "name"
        | "regionId"
        | "oldSteel"
        | "newSteel"
        | "oldOre"
        | "newOre"
        | "oldIdle"
        | "newIdle"
        | "wage"
    >;
    "textwar.region.electrolysis.usage": 参数记录<"name" | "regionId" | "idle">;
    "textwar.region.electrolysis.not-local": 参数记录<"region">;
    "textwar.region.electrolysis.no-facility": 参数记录<"region">;
    "textwar.region.electrolysis.ore-insufficient": 参数记录<"count">;
    "textwar.region.electrolysis.workers-short": 参数记录<"minWorkers">;
    "textwar.region.electrolysis.supplies-short": 参数记录<"minSupplies">;
    "textwar.region.electrolysis.reply": 参数记录<
        | "user"
        | "name"
        | "regionId"
        | "oldAluminum"
        | "newAluminum"
        | "oldBauxite"
        | "newBauxite"
        | "oldIdle"
        | "newIdle"
        | "wage"
    >;
    "textwar.region.refine.unknown-product": 参数记录<"product">;
    "textwar.region.refine.invalid-product": 参数记录<"products">;
    "textwar.region.refine.no-facility": 参数记录<"name">;
    "textwar.region.refine.busy-own": 参数记录<"name" | "id">;
    "textwar.region.refine.building-not-found": 参数记录<"id" | "name" | "ids">;
    "textwar.region.refine.building-incomplete": 参数记录<"id">;
    "textwar.region.refine.building-busy": 参数记录<"id">;
    "textwar.region.refine.no-idle-building": 参数记录<"name">;
    "textwar.region.refine.resource-insufficient": 参数记录<"resource" | "needed" | "owned">;
    "textwar.region.refine.cost-entry": 参数记录<"resource" | "value">;
    "textwar.region.refine.reply": 参数记录<
        "user" | "region" | "regionId" | "id" | "product" | "count" | "costs" | "time" | "hours"
    >;
    "textwar.region.extract.building-not-found": 参数记录<"id">;
    "textwar.region.extract.building-not-busy": 参数记录<"id">;
    "textwar.region.extract.time-missing-record": 参数记录<"id">;
    "textwar.region.extract.not-finished": 参数记录<"remaining" | "elapsed">;
    "textwar.region.extract.reply": 参数记录<
        "user" | "region" | "regionId" | "id" | "product" | "count" | "time"
    >;
    "textwar.region.perms.jet.same-state": 参数记录<"region" | "regionId">;
    "textwar.region.perms.jet.reply": 参数记录<"user" | "region" | "regionId" | "permission">;
    "textwar.region.perms.airport.same-state": 参数记录<"region" | "regionId">;
    "textwar.region.perms.airport.reply": 参数记录<"user" | "region" | "regionId" | "permission">;
    "textwar.region.perms.garrison.same-state": 参数记录<"region" | "regionId">;
    "textwar.region.perms.garrison.reply": 参数记录<"user" | "region" | "regionId" | "permission">;
    "textwar.region.perms.appoint.not-found": 参数记录<"user">;
    "textwar.region.perms.appoint.not-member": 参数记录<"user">;
    "textwar.region.commander.same-state": 参数记录<"region" | "regionId" | "user">;
    "textwar.region.commander.beacon-content": 参数记录<"user" | "region" | "regionId" | "target">;
    "textwar.region.commander.reply": 参数记录<"user" | "region" | "regionId" | "old" | "target">;
    "textwar.region.governor.same-state": 参数记录<"region" | "regionId" | "user">;
    "textwar.region.governor.beacon-content": 参数记录<"user" | "region" | "regionId" | "target">;
    "textwar.region.governor.reply": 参数记录<"user" | "region" | "regionId" | "old" | "target">;
    "textwar.military.army-view.permission-denied": 参数记录<"level">;
    "textwar.military.army-list.reply": 参数记录<"name" | "list">;
    "textwar.military.army-list.entry": 参数记录<
        "id" | "number" | "status" | "name" | "commander" | "count"
    >;
    "textwar.military.army-list.empty": 参数记录<"name">;
    "textwar.military.army-list.not-found": 参数记录<"id">;
    "textwar.military.army-list.permission-denied": 参数记录<"level">;
    "textwar.military.army-detail.reply": 参数记录<
        | "id"
        | "name"
        | "number"
        | "coalition"
        | "commander"
        | "status"
        | "command"
        | "soldiers"
        | "armed"
        | "unarmed"
        | "xp"
        | "soft"
        | "hard"
        | "breakthrough"
        | "defense"
        | "armor"
        | "pierce"
        | "width"
        | "speed"
        | "motorized"
        | "region"
        | "terrain"
        | "battlefieldWidth"
        | "overwide"
        | "attackBase"
        | "attackTerrain"
        | "attackGeo"
        | "attackTotal"
        | "speedMod"
        | "hardness"
        | "organization"
        | "terrainDetail"
    >;
    "textwar.military.army-detail.speed-motorized": 参数记录<
        "base" | "terrain" | "geo" | "motor" | "total"
    >;
    "textwar.military.army-detail.speed-infantry": 参数记录<"base" | "terrain" | "geo" | "total">;
    "textwar.military.army-detail.overwide": 参数记录<"over" | "penalty">;
    "textwar.military.army-detail.terrain-1": 参数记录<"water" | "snow">;
    "textwar.military.army-detail.terrain-2": 参数记录<"grass" | "wasteland">;
    "textwar.military.army-detail.terrain-3": 参数记录<"forest" | "urban">;
    "textwar.military.view-army.reply": 参数记录<
        | "id"
        | "name"
        | "number"
        | "coalition"
        | "commander"
        | "status"
        | "region"
        | "marching"
        | "command"
        | "soldiers"
        | "armed"
        | "unarmed"
        | "xp"
        | "equipment"
        | "soft"
        | "hard"
        | "breakthrough"
        | "defense"
        | "armor"
        | "pierce"
        | "organization"
        | "organizationPercent"
        | "orgWarning"
        | "hp"
        | "hpPercent"
        | "width"
        | "speed"
        | "motorized"
        | "armorRate"
    >;
    "textwar.military.view-army.marching": 参数记录<"target" | "eta">;
    "textwar.military.view-army.equipment-present": 参数记录<"list">;
    "textwar.military.view-army.entry": 参数记录<"name" | "owned" | "effective">;
    "textwar.military.view-battle.reply": 参数记录<
        | "region"
        | "rounds"
        | "startedAt"
        | "attacker"
        | "attackerList"
        | "defender"
        | "defenderList"
    >;
    "textwar.military.view-battle.no-battle": 参数记录<"region">;
    "textwar.military.view-battle.entry": 参数记录<"id" | "number" | "commander" | "organization">;
    "textwar.military.scout.no-scout": 参数记录<"user">;
    "textwar.military.scout.reply": 参数记录<
        "region" | "garrisonCount" | "garrison" | "incomingCount" | "incoming"
    >;
    "textwar.military.scout.garrison-entry": 参数记录<
        "id" | "number" | "coalition" | "status" | "soldiers" | "organization" | "hp"
    >;
    "textwar.military.scout.incoming-entry": 参数记录<"id" | "number" | "coalition" | "eta">;
    "textwar.military.rank.award.invalid-rank": 参数记录<"list">;
    "textwar.military.rank.award.reply": 参数记录<"target" | "rank" | "via" | "user">;
    "textwar.military.rank.revoke.reply": 参数记录<"target" | "detail">;
    "textwar.military.rank.revoke.has-armies": 参数记录<"count">;
    "textwar.military.rank.mine.none-reply": 参数记录<"user">;
    "textwar.military.rank.mine.reply": 参数记录<
        "user" | "rank" | "source" | "armies" | "limit" | "cap"
    >;
    "textwar.military.rank.commander.permission-denied": 参数记录<"level">;
    "textwar.military.rank.commander.reply": 参数记录<"target" | "id" | "name">;
    "textwar.military.name-army.reply": 参数记录<"ticket" | "id" | "number" | "name">;
    "textwar.military.build-army.found.reply": 参数记录<
        "user" | "id" | "number" | "name" | "pending"
    >;
    "textwar.military.build-army.found.custom-pending": 参数记录<"ticket">;
    "textwar.military.build-army.disband.permission-denied": 参数记录<"level">;
    "textwar.military.build-army.disband.reply": 参数记录<"id" | "name">;
    "textwar.military.action.move.reply": 参数记录<"id" | "name" | "region" | "duration" | "eta">;
    "textwar.military.action.move.duration-hours": 参数记录<"hours" | "minutes">;
    "textwar.military.action.move.duration-minutes": 参数记录<"minutes">;
    "textwar.military.action.order.reply": 参数记录<"id" | "name" | "result">;
    "textwar.military.supply.equip.issued": 参数记录<"id" | "equipment" | "count">;
    "textwar.military.supply.equip.reclaimed": 参数记录<"id" | "equipment" | "count">;
    "textwar.military.supply.rifle.reply": 参数记录<"id" | "count">;
    "textwar.military.supply.expand.reply": 参数记录<"id" | "name" | "count" | "total">;
    "textwar.military.supply.cut.reply": 参数记录<"id" | "name" | "count" | "total">;
    "textwar.admin.beacon-debug.rank-entry": 参数记录<"rank" | "name" | "code" | "gdp">;
    "textwar.admin.beacon-debug.news-done": 参数记录<"sent" | "failed">;
    "textwar.admin.beacon-debug.backend-done": 参数记录<"sent" | "failed">;
    "textwar.admin.beacon-debug.stats-skipped": 参数记录<"reason">;
    "textwar.admin.beacon-debug.stats-done": 参数记录<
        "date" | "players" | "wage" | "tech" | "gdp" | "sent" | "failed"
    >;
    "textwar.admin.beacon-debug.coalition-stats-skipped": 参数记录<"reason">;
    "textwar.admin.beacon-debug.coalition-stats-done": 参数记录<
        "date" | "count" | "sent" | "failed" | "list"
    >;
    "textwar.admin.beacon-debug.rank-news-title": 参数记录<"date">;
    "textwar.admin.beacon-debug.rank-push-done": 参数记录<"sent" | "failed" | "list">;
    "textwar.admin.push-changelog.not-found": 参数记录<"version">;
    "textwar.admin.push-changelog.query-failed": 参数记录<"error">;
    "textwar.admin.push-changelog.done": 参数记录<"version">;
    "textwar.admin.push-changelog.success-count": 参数记录<"success" | "total">;
    "textwar.admin.push-changelog.success-list": 参数记录<"list">;
    "textwar.admin.push-changelog.failed-entry": 参数记录<"code" | "reason">;
    "textwar.admin.audit.profile.reply": 参数记录<
        | "user"
        | "supplies"
        | "tech"
        | "productionTech"
        | "workers"
        | "undergroundWorkers"
        | "vacationWorkers"
        | "oil"
        | "steel"
    >;
    "textwar.admin.audit.coalition-name.reply": 参数记录<"name">;
    "textwar.admin.set-resource.reply": 参数记录<"target" | "type" | "value">;
    "textwar.admin.preset.services.created": 参数记录<"date">;
    "textwar.admin.preset.services.repaired": 参数记录<"fields">;
    "textwar.admin.preset.regions.loaded": 参数记录<"count">;
    "textwar.admin.preset.regions.progress": 参数记录<"progress">;
    "textwar.admin.preset.regions.done": 参数记录<"count">;
    "textwar.admin.preset.regions.failed": 参数记录<"error">;
    "textwar.admin.shuffle-regions.found": 参数记录<"count">;
    "textwar.admin.shuffle-regions.progress": 参数记录<"done" | "total">;
    "textwar.admin.shuffle-regions.done": 参数记录<"count">;
    "textwar.shared.session.permission-denied": 参数记录<"level">;
}
