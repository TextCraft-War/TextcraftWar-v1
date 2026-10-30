# DDD 重构交接文档

> 供后续会话/Reviewer 使用。本文档经历两轮重构：第一轮"按技术分层"重组为"按限界上下文"并拆分全部 godfile；第二轮制定命名约定、规范化全部目录命名、补齐 beacon/naming 分层、清零 fallow 违规。

## 一、命名约定（必须遵守）

### 目录命名：架构英文 + 业务中文

| 目录类别 | 语言 | 示例 |
|---|---|---|
| src 顶层结构目录 | 英文 kebab-case | composition / config / contexts / infrastructure / interfaces / shared |
| 上下文内分层目录 | 英文 | domain / application / infrastructure |
| 上下文内子域目录（domain/application 之下） | 英文 kebab-case | battle / workflow / construction / geography / mapgen / scheduler / stats / power-dynamics / gdp-stats / district / news / backend |
| 基础设施模块目录 | 英文 kebab-case | random / sqids / changelog / plugin-loader / game-record / game-assets |
| interfaces 指令分组目录 | **中文**，不带「相关」后缀 | 查询 / 权限 / 分配 / 生命周期 / 改名 / 跨端 / 建筑 / 战略 / 生产 / 稽查 / 预设 |

### 文件命名：业务中文 + 技术英文

| 文件类别 | 命名 | 示例 |
|---|---|---|
| 业务逻辑/指令/用例文件 | 中文（动词短语或名词） | 工单服务.ts、制取.ts、组建军队.ts |
| 技术文件 | 英文小写 | index.ts / types.ts / core.ts / utils.ts / config.ts |
| 数据表文件 | 中文带「表」后缀 | 玩家配置表.ts、军队表.ts |

### 变量命名

- interfaces 层导出的指令数组：`<分组名>指令`（查询指令、权限指令、跨端指令……），禁止「xx相关指令」「xx相关」
- composition 层装配数组：`<域>插件列表` / `<域>服务列表`
- 领域函数：中文动词短语（目标解析、驻扎检查、军队解析）

## 二、当前架构

```
src/
├── index.ts                  # 插件入口（组合根的装配点）
├── config/                   # 插件配置（koishi Schema、运行时配置）
├── infrastructure/           # 技术基础设施（random/sqids/changelog/plugin-loader/game-record/game-assets）
├── contexts/                 # ★ 限界上下文（核心）
│   ├── player/               # 玩家：注册/资料/工人/科技/守卫/更新
│   ├── coalition/            # 联军：生命周期/权限/政体/贡献/统计
│   ├── region/               # 地区：地理(geography)/建筑(construction)/守卫/权限/分配
│   ├── military/             # 军事：军队工作流(workflow)/战斗(battle)/属性聚合/行军
│   ├── beacon/               # 信号塔：domain(news/district/coalition) + application/backend + infrastructure/utils
│   ├── naming/               # 改名审核工单：domain/工单 + application/工单服务 + infrastructure/审核群号
│   └── world/                # 世界：地图生成(mapgen)/统计(stats)/调度(scheduler)/全球数据
│   └── <每个上下文内部：domain/（领域）+ application/（用例）+ infrastructure/（数据表）>
├── shared/                   # 共享内核：格式化/会话/违禁检查/事件/跨域类型（target 已迁出）
├── interfaces/               # 接口适配层
│   ├── commands/             # 指令集（region/coalition/player/military/common/war + common/target）
│   └── admin/                # 管理集（稽查/预设）
└── composition/              # 组合根：数据库服务/服务集/指令集/管理集 的装配
```

## 三、路径别名（tsconfig paths + package.json imports 双轨）

| 别名 | 指向 | 用途 |
|---|---|---|
| `#/xxx` | `src/xxx` | config/infrastructure/composition/interfaces |
| `#ctx/xxx` | `src/contexts/xxx` | 限界上下文（跨上下文只用根：`#ctx/military`） |
| `#shared/xxx` | `src/shared/xxx` | 共享内核 |

## 四、边界规则（.fallowrc.json boundaries，用 fallow 守护）

1. **上下文间只准 import 对方根 barrel**（`#ctx/<name>`），禁止深入 `#ctx/<name>/domain/...`
2. interfaces（指令层）→ 只准 ctx 根 + shared + config/infrastructure
3. contexts → 允许其他 ctx 根 + shared + config
   - 豁免：`ctx-beacon` 允许深读 `ctx-coalition`、`ctx-region`（beacon 是支撑上下文，需读 联军解析/地区解析；更优解法是依赖倒置发领域事件，见"遗留项"）
4. shared / config 处于最底层：只允许 config；对 ctx 仅 `allowTypeOnly`
5. composition 装配层：允许一切 ctx 深层 + interfaces

验证命令：`npx fallow dead-code`（当前 **0 issues**）。

## 五、godfile 拆分记录

| 原文件 | 拆分结果 |
|---|---|
| 战斗结算.ts (25KB) | military/domain/battle/ 9 个子模块 |
| 军队工作流.ts (16KB) | military/domain/workflow/ 9 个子模块 |
| 查询指令.ts (14.5KB) | interfaces/commands/military/查询/ 5 个文件 |
| 地图生成/index.ts (13.7KB) | world/application/mapgen/ 6 个子模块 + barrel |
| 加入联军.ts (13KB) | 邀请加入联军.ts + 同意加入联军.ts + 共享.ts |
| 军事生产.ts (12.9KB) | + 军事生产物品库.ts + 军事生产结算.ts |
| 修建.ts (10.6KB) | + 修建建筑库.ts + 修建结算.ts |
| 组建联军.ts (10.4KB) | + 组建联军校验.ts + 组建联军写入.ts |
| naming/工单服务.ts (309行) | domain/工单.ts（类型+纯函数+工单池）+ application/工单服务.ts（用例编排+推送+审核） |

## 六、验证基线（全部通过，2026-08-21 战争模块修复轮后）

```
npx tsc --noEmit          # 0 错误
npx biome check src       # 全绿
npx fallow dead-code      # ✓ No issues found（boundary 0 / unused 0 / unresolved 0 / 循环 0）
npx fallow dupes          # 3.4%（首轮 6.67% → 4.20% → 4.1% → 3.9% → 3.6% → 3.4%）
```

## 五·六、i18n 文案体系第一阶段（2026-09-08）

集中字典 + 类型安全 + 覆盖守卫三件套落地（详见 docs/i18n/方案.md 与 迁移清单.md）：

1. **字典**：`src/shared/i18n/字典/zh-CN.ts` 单一事实源（四层键 textwar.<ctx>.<分组>.<指令>.<键>，
   military 等无分组目录的退三层）；`en-US.ts` 由脚本维护（新键回落 zh-CN 标待翻译，已译不覆盖）；
   装配点 composition/指令集.ts 的 注册字典(ctx)。选 TS 模块而非 yml：本版 @koishi-ce/core 无
   locales 自动加载机制（源码核实），TS 字典随 tsdown bundle 内联零构建风险。
2. **类型安全**：`yarn 生成文案`（scripts/生成文案.ts，零依赖受控解析器）从字典生成 文案键.ts；
   helper 取文案/带横幅回复/抛文案错误 全部泛型收口，键拼错/参数漏传在 typecheck 即红。
   文案错误 类不再导出（用 抛文案错误）。
3. **守卫**：scripts/文案守卫.ts 挂进 yarn check，扫描 src/interfaces 含汉字字符串字面量
   （注释/imports/指令注册行/日志/标识符实参豁免）；白名单=文件级（未迁移清单 96 文件）+
   条目级（刻意个案）+ 全局模式，失效条目报错防腐化。埋雷自测通过。
4. **进度**：34 个指令文件已迁移、144 键入字典（试点 coalition/查询+注册 22、生命周期 49、
   生产科技 44、military查询 29——后三批与并行会话协作完成，其内联 define 产出已收编进字典）。
   第二阶段按迁移清单批次 A-L 执行，迁一批删一批文件级白名单。
5. **顺带修复**：package.json ts7/typecheck 的 node 路径由旧层级 `../../` 修正为本地
   `node_modules/@typescript/native/bin/tsc`；check 全链改为 `node <js入口>` 形式（本机 yarn 因
   bun packageManager 检测不可用，bun run check 可用）；.fallowrc.json 登记
   ignoreDependencies: ["@typescript/native"]（新版 fallow 对 scripts-only 依赖的已知误报）。

## 五·七、i18n 文案体系第二阶段：全量迁移完成（2026-09-08）

两阶段改造收官，interfaces 层指令文案覆盖率 100%（白名单除外）。执行方式：按迁移清单
A~L 十二批、三波并行 subagent（字典子树互不相交避免写冲突），逐批验收；期间与另一并行
会话协作（其完成基建定稿与 D/G/I/J 部分，本会话完成 A2 范式转换与 B/C/E/F/H/J/K/L 及收口）。

1. **规模**：142 条 `ctx.command()` 指令、约 130 个指令文件全部迁入中央字典；字典终态 582 键
   （zh-CN 事实源 + en-US 回落待翻译）；守卫从基线 1063 处泄漏 / 119 文件 清零。
2. **白名单终态（合法保留，非未迁移）**：全局模式 1（表名 `^征战.+表$`）+ 条目 43
   （目录数据/落库枚举/权限动作名/指令名/协议哨兵/双语引导/默认名前缀/图片文件名），
   文件级（待迁移清单）0。守卫对失效条目报错防腐化。
3. **行为保真**：各批均以「HEAD 旧模板 vs 字典渲染」脚本做字节级对照（累计抽验 200+ 例全过）；
   终验另做 8 条跨组独立抽样（设置税率/成员列表/军队列表/签到/绑定账户/设置资源/炼钢/招募工人）
   逐字一致，含三处格式怪癖保真：签到 3 等号横幅、土法炼钢 5/4 不对称横幅、招募工人 usage
   行首换行（唯一未 trim 模板，代码侧补 `\n` 前缀并注释）。
4. **模式转换副作用（运行时等价）**：`{错误}` 返回值模式改 抛文案错误（写库前校验，无副作用
   差异）；`注册战斗命令` 提示参数改传键；部分辅助函数加 session 参数；查询/共享助手改
   session.text→取文案。均经 tsc 全库 0 错误 + biome 0 error + tsdown 构建成功验证。
5. **验收环境受限**：fallow dead-code/dupes 本机未装且 npx 无网络拉取，合入主干前建议补跑
   （dupes 基线 ~4.1%，本阶段大量同构模板已收敛为共用键，预期不升反降）。

## 五·五、第三轮：战争模块修复与战斗调参（2026-08-21）

战斗 bug 修复（详见 git log fix:/balance: 提交）：
1. 解散军队补归属联军校验（原可跨联军恶意解散）
2. 地形地貌修正双重计入（6.2 有效攻击与 6.5 伤害公式重复相乘，山地惩罚被平方；已同步修正设计文档 6.5）
3. 战损折算后士兵归零的"僵尸军队"就地歼灭（含撤退路径）
4. 撤退军队撤离前同样结算战损转化（原撤退免永久损失）
5. 战斗结束判定计入预备队（原前线溃退即判负，守方预备队在场地照样易主）
6. 移除预备队每轮无效写库
7. 战斗节奏调参：未破防命中率 0.1→0.3、组织度伤害系数 0.053→0.2、HP 伤害系数 0.06→3.5（原同规模步兵战需 700+ 回合、死守军近乎无法歼灭）
8. 查看战斗显示联军名称与格式化时间

godfile 拆分与去重：
- 单场结算.ts 252→113 行，拆出 battle/入场.ts + battle/判定.ts
- 注册.ts 220 行 → 指令 + 注册写入.ts（27 列装备零值由名单生成）
- 设置总理/设置元首 → 规则驱动单一处理器（消 24 行克隆）
- 装备数量列：Army/PlayerWarData 继承共享映射类型 装备数量列；两表 schema 共享 infrastructure/equipment-columns（放共享层是为避免 player→military 根 barrel 循环依赖）
- 装备数量列名单/字段定义统一由 装备属性表.ts 导出


## 七、第二轮重构完成内容（2026-08-19）

1. **目录规范化（21 项 git mv，61 文件引用同步）**
   - infrastructure 中文目录英文化：版本日志→changelog、插件加载→plugin-loader、游戏记录→game-record、游戏资源→game-assets
   - 去「相关」后缀：查询相关→查询、分配相关→分配、权限相关→权限、改名相关→改名、跨端相关→跨端、稽查相关→稽查、预设相关→预设
   - coalition/application 用例目录英文化：权力动态分配→power-dynamics、生产总值统计→gdp-stats
   - beacon 补齐分层：地区→domain/district、新闻→domain/news、联军→domain/coalition、后台→application/backend、utils.ts→infrastructure/utils.ts
   - naming 补齐分层：工单服务.ts 拆 domain/工单.ts + application/工单服务.ts，state.ts→infrastructure/审核群号.ts
   - shared/target 整体迁至 interfaces/commands/common/target/（目标解析是接口层关注点，消除 shared→ctx 反向依赖）
2. **指令数组变量统一**：xx相关指令→xx指令（13 组），composition/管理集、common、coalition、player、region 全部对齐
3. **fallow 全部违规清零**：beacon 豁免恢复（ctx-coalition/ctx-region 深读）、unused type（联军邀请记录改为在邀请加入联军.ts 显式消费）、unresolved imports（assets 相对路径层数修正 + ignoreUnresolvedImports）
4. **重复代码消除**：制取/提取 36 行→共享.ts 的 解析制取上下文（同时消除 玩家检查 与 驻扎检查 的冗余双重查询）；补给指令 4 处守卫块→解析本联军军队

## 八、遗留项

1. **beacon 深读豁免的依赖倒置（可选优化）**：coalition/region 统计完成时通过 shared/events 发领域事件，beacon 订阅并发通知，即可收回 ctx-beacon 对 ctx-coalition/ctx-region 的深读豁免。
2. **dupes 2.9%（2026-09-20 复测，38 文件）**：多为指令层同构结构（try-catch + 解析 + 工作流调用）。属低风险技术债。
3. ~~war/ 指令目录与 17 个未接线模块~~：2026-09-20 处置完毕——12 个 0 字节空壳删除、我的资源修指令名后接线、扩军计划策略等死文件清理，`dynamicallyLoaded` 剩 1 条（coalition/domain/types/index.ts 合法 barrel）。
4. **运行时 JSON 资产路径**：`new URL(..., import.meta.url)` 相对路径依赖构建产物目录结构，构建（esbuild/yakumo）后需确认 assets 拷贝到位；lib/ 目录当前是旧结构产物，待重新构建。
5. ~~i18n：en-US 全量待翻译~~：2026-09-08 已清零（词汇表 docs/i18n/词汇表.md）；此后新增键须随批次直接补译，不留待翻译。
6. **i18n：contexts 层中文错误透传（批次 6 进行中）**：守卫/session 已完成（6a，2026-09-20，见 八·三），余 military ~35 / region ~14 / naming ~8 / coalition ~3 等约 80 条，按 6b naming → 6c/6d military → 6e region 推进；全部完成后守卫扫描范围扩至 contexts。
7. **i18n：指令名/别名/描述未键化**：指令名与 `.command(名, 描述)` 由 Koishi core 自动注册为 zh-CN i18n 条目，en-US 玩家看到的指令名/帮助仍为中文；个别经辅助函数传递的指令名在白名单条目登记（路线图批次 7）。
8. **i18n：落库枚举显示名未键化**：政体/职务/军衔/要塞等级等「值=中文=落库」的枚举作参数透传展示（翻译需先改库值协议，白名单已登记；路线图批次 7）。
9. ~~死代码 我的资源.ts~~：2026-09-20 修复指令名（原误注册「我的工人」）并接线进 资源查询指令。
10. ~~文案笔误~~：2026-09-20 三处已修（en-US 词汇表笔误处理译法本就正确，仅动 zh-CN）。
11. ~~fallow 本机不可用~~：`bunx fallow dead-code / dupes` 可用（会拉最新版），2026-09-20 全绿。

## 八·二、字典片段化（2026-09-08 晚）

单文件 `字典/zh-CN.ts`（1473 行）拆为 `字典/zh-CN/` 片段目录：root（banner 散键）+
common/player/coalition/region/military/admin 各一片段（最大 player.ts ~450 行），
`index.ts` 为生成脚本产出的合并出口；`en-US/` 同构全生成。消除多会话并行改文案时的
合并热点。片段规则：`export const <文件名> = {...}`（导出名=文件名，脚本校验）、
顶层键跨片段重复报错、未知片段自动排在规范顺序之后。生成脚本改为「读片段 → 合并 →
产出 文案键.ts / zh-CN/index.ts / en-US/」；重跑后 文案键.ts 除头注释外逐字节不变
（582 键无增删），官方 koishi@4.18.11 冒烟复测通过（156 模块 0 错误）。规范更新见
docs/i18n/方案.md「字典文件格式约定」节。

**事故记录（当晚补）**：片段化首版合并索引误写为 `{ ...root, ...common, ...player, … }`，
`...` 展开把 common/player 等上下文层压掉一级（582 键只剩 564，同层重名还互相覆盖），
运行时 4 层键 `textwar.<ctx>.<分组>.<指令>.<键>` 全量 miss、回复输出裸键名；仅 root.banner
是顶层散键恰好幸存（表现为「横幅正常 + 正文全是键名」，中英文通杀）。冒烟只验模块加载
不验键命中，故未拦住；en-US 翻译会话的占位符逐键校验比对的也是片段对象而非运行时键，
同样漏网。修复：生成脚本两处索引产出改为仅 root 展开、其余片段保留层级（`...root, common,
player, …`），重跑 生成文案 后以 CE core 本地复现验证 582 键双语言零缺失。

## 八·三、安全加固与竞态修复轮（2026-09-20）

四路并行 subagent 实施，全部验收通过（check 全绿 / fallow dead-code 0 issues / build 成功 / dupes 4.1%→2.9%）：

1. **越权修复（改名继承地区职务）**：地区总督/司令按玩家名判权（权限检查.ts），改名审核不联动则旧名可被他人占用并继承全部权限。现审核通过后由 interfaces 编排调用 region 新用例 地区职务改名（application/地区职务改名.ts，从根 barrel 导出），同步两张表的 总督+司令 字段；失败 logger.warn 不回滚改名。联军侧排查结论：元首/总理/权限列表/军队指挥官全存 uid，无同类问题。
2. **改名工单池落库**：naming 内存 Map + 自增编号 → 征战改名工单表（naming/infrastructure/改名工单表.ts，composition/数据库服务.ts 注册）。编号=自增主键永不复用；审核经 CAS 认领（set 状态 待审核→已通过 matched 判定）防并发双审，通过后写入失败回滚认领。
3. **同进程竞态加固**：新增 src/shared/串行队列/index.ts（按键 FIFO 串行执行，异常沿链传播不打断后续，空闲清键；键构造器 玩家键/联军键/军队键/地区键/全球数据键）。应用点：生产、签到、每时生产重置、每日签到重置（全表 bulk 改逐玩家）、刷新地区（批量改逐地区）、联军贡献、资本增量、扩军/裁军、装备分配（army→player 嵌套双键，锁内重读重校验）。**键序约定见模块头注释：army → player → coalition/global/region，新增持多处锁的代码必须遵守防死锁。**
4. **三处业务 bug**：分配资料改先扣后付；侦察产出后扣 1 架侦察机；守方回退比较由 建立日期 改 驻扎日期??建立日期——Army 新增 驻扎日期 列（minato 自动迁移，存量 null 回退旧行为），写入点：组建军队（=建立时刻）、进军出发（清 null）、移动到达 4 处转驻扎、战斗结束脱战（仅 null 时补写，原驻军保留真实进驻时间）。
5. **i18n 批次 6a（守卫单通道）**：玩家检查/玩家联军检查/shared-session 9 条消息键化至 `textwar.shared.session.*`（zh 逐字保真、en 全译），删除 发送并抛出错误 双通道（原 session.send 一次+catch 再发内部标识一次）。文案错误 类与 抛文案错误 下沉为零依赖叶子 shared/i18n/文案错误.ts（i18n/index 转出口、session 深路径导入），解开 session↔i18n 循环依赖；instanceof 判定经叶子模块 是文案错误 守卫，单实例语义不变。会话检查 的「无法获取会话信息」保留中文（session 缺失时无回复通道，键化反会泄漏裸键）。
6. **存量清理**：我的资源.ts 修指令名（原误注册「我的工人」）并接线；删 eb17820 战争移除遗留的 13 个 0 字节空壳（war/ 全目录、region/战斗、region/仓储、地区军事、地区仓库、分配军队、扩军计划、扩军计划策略+死 re-export、construction/types、admin/预设/初始化地区表重复占位），dynamicallyLoaded 17→1；字典笔误 3 处；资源/科技指令数组名规范化。

遗留（本轮发现未处理）：全服统计 日结清零与生产侧 global:global 键未互斥；炼钢/电解铝占用写入未与刷新地区同键；military 其余工作流（组建/解散/进军等）锁外快照双写；分配记录数组整组读改写；dupes 剩余 38 文件 2.9%。

## 九、其他说明

- 目录重命名用 git mv + 一次性 Node 脚本批量替换引用（脚本已清理），git 历史可追溯。
- NodeNext 要求：相对导入必须带 `.js`；上下文内部互访直接深路径（如 `#ctx/military/domain/battle/骰子结算`），跨上下文一律根 barrel。
- Windows 下若 git mv 目录报 Permission denied（IDE 句柄锁定），改为逐文件 git mv 再删空目录。
