# Changesets 使用说明

本项目使用 [@changesets/cli](https://github.com/changesets/changesets) 管理版本与发布。

## 日常用法

改动代码后，写一个 changeset 描述这次变更：

```bash
yarn changeset
```

按交互提示选择：

1. 包：`koishi-plugin-textgame-war`
2. semver 类型：`patch`（修复/小改动）/ `minor`（新功能，向后兼容）/ `major`（破坏性变更）
3. 填写变更摘要（简体中文，一句话说清改了什么）

命令会在 `.changeset/` 下生成一个随机命名的 markdown 文件（如 `spotty-dogs-run.md`），随代码一起提交。

## 模板示例

不想走交互时，可手写文件，格式如下：

```markdown
---
"koishi-plugin-textgame-war": patch
---

修复军队解散时未校验归属联军导致的跨联军恶意解散问题
```

也可以一次描述多个包、多个版本级别：

```markdown
---
"koishi-plugin-textgame-war": minor
---

新增信号塔后台指令：查询地区新闻
```

## 发版流程

```bash
yarn release
```

等价于 `changeset version && yarn build && npm publish --access public`：

1. 消费 `.changeset/` 下的所有 changeset，合并进 `package.json` 版本号（本配置 `changelog: false`，不生成 CHANGELOG 文件）
2. 构建产物
3. 发布到 npm（公开访问）

## 配置要点（.changeset/config.json）

- `changelog: false`：不维护 CHANGELOG.md，版本记录以 git 提交与 changeset 文件为准
- `commit: false`：`changeset version` 不自动创建 git 提交
- `baseBranch: main`：变更比较基准分支
- `access: public`：npm 公开发布
