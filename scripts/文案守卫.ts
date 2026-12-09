// 文案守卫：扫描 src/interfaces 层，报告绕过 i18n 文案体系的用户可见中文字面量。
// 设计说明见 docs/i18n/方案.md。用法：
//   node scripts/文案守卫.ts                # 有泄漏/白名单失效时 exit 1（挂在 yarn check）
//   node scripts/文案守卫.ts --统计          # 仅输出各文件泄漏计数，不挡路
//   node scripts/文案守卫.ts --登记文件级    # 把当前仍有泄漏的文件登记进文件级白名单（= 待迁移清单）
// 白名单见 scripts/文案白名单.json：
//   全局模式（正则）/ 文件级（未迁移文件）/ 条目（文件内刻意保留的个案，pattern 为正则），
//   均须注明原因；失效条目（文件已无泄漏、文件已删除、模式不再命中）会被报错，防止白名单腐化。

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const 仓库根 = join(dirname(fileURLToPath(import.meta.url)), "..");
const 扫描文件列表 = [
    "src/世界/地图/查看地图指令.ts",
    "src/世界/版本日志指令.ts",
    "src/信号塔/信号塔指令.ts",
    "src/改名/改名指令.ts",
    "src/管理/常规管理指令.ts",
    "src/管理/稽查指令.ts",
    "src/管理/预设指令.ts",
    "src/管理/预设地区/预设地区指令.ts",
    "src/管理/预设地区/预设地区生成.ts",
    "src/玩家/注册与签到指令.ts",
    "src/玩家/跨端指令.ts",
    "src/玩家/玩家查询指令.ts",
    "src/玩家/军事查询指令.ts",
    "src/玩家/工人指令.ts",
    "src/玩家/资源开采指令.ts",
    "src/玩家/科技指令.ts",
    "src/玩家/地堡指令.ts",
    "src/玩家/生产/民用生产指令.ts",
    "src/玩家/生产/军事生产指令.ts",
    "src/玩家/生产/军事生产物品库.ts",
    "src/地区/驻扎指令.ts",
    "src/地区/地区查询指令.ts",
    "src/地区/战略查询指令.ts",
    "src/地区/资源指令.ts",
    "src/地区/战略设施指令.ts",
    "src/地区/权限指令.ts",
    "src/地区/建筑/建筑配置.ts",
    "src/地区/建筑/常规建筑指令.ts",
    "src/地区/建筑/特殊设施指令.ts",
    "src/联军/查询指令.ts",
    "src/联军/权限与分配指令.ts",
    "src/联军/生命周期指令.ts",
    "src/军事/军队管理指令.ts",
    "src/军事/补给与行动指令.ts",
    "src/军事/查询指令.ts",
];
const 白名单路径 = join(仓库根, "scripts", "文案白名单.json");

interface 白名单条目 {
    file: string;
    pattern: string;
    reason: string;
}

interface 白名单文件 {
    全局模式?: { pattern: string; reason: string }[];
    文件级?: { file: string; reason: string }[];
    条目?: 白名单条目[];
}

interface 字面量 {
    line: number;
    text: string;
    豁免: boolean;
}

const 含中文 = (s: string): boolean => /[\u4e00-\u9fff]/.test(s);

/**
 * 标识符实参豁免名单：这些函数的中文字符串实参是权限动作名 / 操作名 /
 * 日志标签等数据标识符，不是用户可见文案（命令名同理，经由 .command 系
 * 注册的已按行豁免；个别经辅助函数传递的指令名走白名单注明）。
 */
const 标识符实参函数 = new Set([
    "玩家联军权限设置",
    "执行驻扎权限设置",
    "执行机场权限设置",
    "执行战机权限设置",
    "执行预检查",
    "获取联军操作权限",
    "批量加载插件",
    "Logger",
]);

/** 递归收集目录下全部 .ts 文件 */
function 收集ts文件(目录: string): string[] {
    const 结果: string[] = [];
    for (const 名 of readdirSync(目录)) {
        const 全路径 = join(目录, 名);
        if (statSync(全路径).isDirectory()) 结果.push(...收集ts文件(全路径));
        else if (名.endsWith(".ts")) 结果.push(全路径);
    }
    return 结果;
}

/**
 * 轻量扫描器：逐字符读取源码，提取含中文的字符串/模板字面量及其行号，
 * 并在扫描时按上下文标记豁免：
 * - 日志调用：console.* / logger.* 参数内
 * - 标识符实参函数：见名单
 * 模板字面量的 `${...}` 表达式计入模板文本，表达式内不再二次提取，
 * 含中文插值的模板整体视为一条泄漏，避免拆散漏报。
 * 注意：ctx.i18n.define 与局部 文案 对象【不豁免】——文案只能进
 * src/shared/i18n/字典/zh-CN/ 片段目录（单一事实源），指令文件里出现即为泄漏。
 */
function 扫描文件(源码: string): 字面量[] {
    const 结果: 字面量[] = [];
    const 括号栈: ("普通" | "日志")[] = [];
    const 最近记号: string[] = [];
    const 记录 = (行: number, 文本: string) => {
        if (!含中文(文本)) return;
        结果.push({ line: 行, text: 文本, 豁免: 括号栈.some((x) => x === "日志") });
    };

    let 行号 = 1;
    let i = 0;
    const n = 源码.length;

    while (i < n) {
        const c = 源码[i];

        if (c === "\n") {
            行号++;
            i++;
            continue;
        }

        // 注释
        if (c === "/" && 源码[i + 1] === "/") {
            while (i < n && 源码[i] !== "\n") i++;
            continue;
        }
        if (c === "/" && 源码[i + 1] === "*") {
            i += 2;
            while (i < n && !(源码[i] === "*" && 源码[i + 1] === "/")) {
                if (源码[i] === "\n") 行号++;
                i++;
            }
            i += 2;
            continue;
        }

        // 普通字符串
        if (c === '"' || c === "'") {
            const 起始行 = 行号;
            let j = i + 1;
            let 值 = "";
            while (j < n && 源码[j] !== c) {
                if (源码[j] === "\\") {
                    值 += 源码.slice(j, j + 2);
                    j += 2;
                    continue;
                }
                if (源码[j] === "\n") 行号++;
                值 += 源码[j];
                j++;
            }
            记录(起始行, 值);
            最近记号.length = 0;
            i = j + 1;
            continue;
        }

        // 模板字面量
        if (c === "`") {
            const 起始行 = 行号;
            let j = i + 1;
            let 值 = "";
            let 静态文本 = ""; // 只统计字面静态部分；${} 内的中文变量名不算文案
            while (j < n) {
                const t = 源码[j];
                if (t === "\\") {
                    值 += 源码.slice(j, j + 2);
                    静态文本 += 源码.slice(j, j + 2);
                    j += 2;
                    continue;
                }
                if (t === "`") break;
                if (t === "$" && 源码[j + 1] === "{") {
                    // 吞下整段插值表达式（含其中的字符串），保持括号配平
                    let 深度 = 1;
                    值 += "${";
                    j += 2;
                    while (j < n && 深度 > 0) {
                        const u = 源码[j];
                        if (u === "\\") {
                            值 += 源码.slice(j, j + 2);
                            j += 2;
                            continue;
                        }
                        if (u === "{" || u === "(") 深度++;
                        else if (u === "}" || u === ")") 深度--;
                        else if (u === '"' || u === "'") {
                            const 引 = u;
                            值 += 引;
                            j++;
                            while (j < n && 源码[j] !== 引) {
                                if (源码[j] === "\\") {
                                    值 += 源码.slice(j, j + 2);
                                    j += 2;
                                    continue;
                                }
                                if (源码[j] === "\n") 行号++;
                                值 += 源码[j];
                                j++;
                            }
                        }
                        if (u === "\n") 行号++;
                        值 += u;
                        j++;
                    }
                    continue;
                }
                if (t === "\n") 行号++;
                值 += t;
                静态文本 += t;
                j++;
            }
            if (含中文(静态文本)) 记录(起始行, 值);
            最近记号.length = 0;
            i = j + 1;
            continue;
        }

        if (c === "(") {
            const 第三 = 最近记号[最近记号.length - 3] ?? "";
            const 第二 = 最近记号[最近记号.length - 2] ?? "";
            const 第一 = 最近记号[最近记号.length - 1] ?? "";
            const 是日志调用 =
                (第三 === "ident:logger" || 第三 === "ident:console") &&
                第二 === "." &&
                第一.startsWith("ident:");
            const 是标识符实参 =
                !第一.startsWith("str:") &&
                第一.startsWith("ident:") &&
                标识符实参函数.has(第一.slice(6));
            括号栈.push(是日志调用 || 是标识符实参 ? "日志" : "普通");
            最近记号.length = 0;
            i++;
            continue;
        }
        if (c === ")") {
            括号栈.pop();
            最近记号.length = 0;
            i++;
            continue;
        }
        if (c === "{" || c === "}") {
            最近记号.length = 0;
            i++;
            continue;
        }

        // 标识符（含中文命名）
        if (/[A-Za-z_$\u4e00-\u9fff]/.test(c)) {
            let j = i;
            while (j < n && /[A-Za-z0-9_$\u4e00-\u9fff]/.test(源码[j])) j++;
            最近记号.push(`ident:${源码.slice(i, j)}`);
            if (最近记号.length > 4) 最近记号.shift();
            i = j;
            continue;
        }
        if (c === "." || (c === "=" && 源码[i + 1] !== "=")) {
            最近记号.push(c);
            if (最近记号.length > 4) 最近记号.shift();
            i++;
            continue;
        }
        if (!/\s/.test(c)) 最近记号.length = 0;
        i++;
    }
    return 结果;
}

/** 一行内含指令注册调用：指令名/别名/描述由 Koishi core 自动注册为 i18n 条目 */
const 指令注册行 = /\.(command|alias|option|shortcut|usage)\s*\(/;

interface 文件泄漏 {
    相对路径: string;
    泄漏: { line: number; text: string }[];
}

/** 全量扫描（含全部豁免与白名单应用），返回每个文件的实际泄漏与白名单命中情况 */
function 执行扫描(白名单: 白名单文件): {
    各文件: 文件泄漏[];
    全局模式命中: boolean[];
    条目命中: Set<number>;
    文件级命中: Set<string>;
} {
    const 全局模式 = (白名单.全局模式 ?? []).map((x) => ({ 正则: new RegExp(x.pattern) }));
    const 条目 = (白名单.条目 ?? []).map((x) => ({ ...x, 正则: new RegExp(x.pattern) }));
    const 文件级 = new Set((白名单.文件级 ?? []).map((x) => x.file));
    const 条目命中 = new Set<number>();
    const 全局模式命中: boolean[] = [];
    const 文件级命中 = new Set<string>();
    const 各文件: 文件泄漏[] = [];

    const 目标文件列表 = 扫描文件列表.map((f) => join(仓库根, f)).filter((f) => existsSync(f)).sort();
    for (const 全路径 of 目标文件列表) {
        const 相对路径 = relative(仓库根, 全路径).replaceAll("\\", "/");
        const 源码 = readFileSync(全路径, "utf8");
        const 行数组 = 源码.split("\n");
        const 泄漏: { line: number; text: string }[] = [];

        for (const 项 of 扫描文件(源码)) {
            if (项.豁免) continue;
            const 行内容 = 行数组[项.line - 1] ?? "";
            if (指令注册行.test(行内容)) continue;
            if (/^\s*(import|export)\b/.test(行内容)) continue;
            // 多行 import 的模块说明符行（} from "#/xxx"; 或裸 from "..."）
            if (/\bfrom\s+["'][^"']+["']\s*;?\s*$/.test(行内容)) continue;
            if (/\.js$/.test(项.text)) continue;

            const 全局索引 = 全局模式.findIndex((模式, i) => {
                const 命中 = 模式.正则.test(项.text);
                if (命中) 全局模式命中[i] = true;
                return 命中;
            });
            if (全局索引 >= 0) continue;

            const 索引 = 条目.findIndex((e) => e.file === 相对路径 && e.正则.test(项.text));
            if (索引 >= 0) {
                条目命中.add(索引);
                continue;
            }

            泄漏.push({ line: 项.line, text: 项.text });
        }

        if (文件级.has(相对路径) && 泄漏.length > 0) {
            文件级命中.add(相对路径);
            continue; // 文件级白名单：整文件未迁移，跳过（仍有泄漏才算命中，防腐化）
        }

        if (泄漏.length > 0) 各文件.push({ 相对路径, 泄漏 });
    }

    return { 各文件, 全局模式命中, 条目命中, 文件级命中, 扫描数: 目标文件列表.length };
}

function 读取白名单(): 白名单文件 {
    return existsSync(白名单路径)
        ? (JSON.parse(readFileSync(白名单路径, "utf8")) as 白名单文件)
        : { 全局模式: [], 文件级: [], 条目: [] };
}

function main(): number {
    const 模式统计 = process.argv.includes("--统计");
    const 模式登记 = process.argv.includes("--登记文件级");
    const 白名单 = 读取白名单();
    const { 各文件, 全局模式命中, 条目命中, 文件级命中, 扫描数 } = 执行扫描(白名单);

    if (模式登记) {
        const 现有 = new Map((白名单.文件级 ?? []).map((x) => [x.file, x.reason]));
        for (const { 相对路径 } of 各文件) {
            if (!现有.has(相对路径)) {
                现有.set(相对路径, "待迁移：登记于守卫初始化，迁移完成后删除本条");
            }
        }
        白名单.文件级 = [...现有.entries()]
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([file, reason]) => ({ file, reason }));
        writeFileSync(白名单路径, `${JSON.stringify(白名单, null, 4)}\n`, "utf8");
        console.log(`[文案守卫] 文件级白名单已更新：共 ${白名单.文件级.length} 个文件待迁移`);
        return 0;
    }

    const 泄漏总数 = 各文件.reduce((和, { 泄漏 }) => 和 + 泄漏.length, 0);

    if (模式统计) {
        console.log(`[文案守卫] 扫描 ${扫描数} 个文件，泄漏 ${泄漏总数} 处：`);
        for (const { 相对路径, 泄漏 } of 各文件.sort((a, b) => b.泄漏.length - a.泄漏.length)) {
            console.log(`  ${String(泄漏.length).padStart(3)}  ${相对路径}`);
        }
        return 0;
    }

    if (泄漏总数 > 0) {
        console.error(`[文案守卫] 发现 ${泄漏总数} 处绕过 i18n 体系的中文字面量：`);
        for (const { 相对路径, 泄漏 } of 各文件) {
            for (const 项 of 泄漏) {
                const 摘要 = 项.text.replaceAll("\n", "\\n").slice(0, 80);
                console.error(`  ${相对路径}:${项.line}  ${摘要}`);
            }
        }
        console.error(
            "[文案守卫] 用户可见文案请迁入 src/shared/i18n/字典/zh-CN/ 片段目录并经 带横幅回复/取文案/抛文案错误 渲染；" +
                "未迁移文件登记于 scripts/文案白名单.json 的文件级白名单，刻意保留的个案走条目白名单",
        );
    }

    // 白名单防腐化检查
    const 失效: string[] = [];
    for (const 条 of 白名单.文件级 ?? []) {
        if (!文件级命中.has(条.file)) {
            失效.push(`${条.file}（文件已无泄漏或不存在；若已迁移请删除该白名单条目）`);
        }
    }
    (白名单.条目 ?? []).forEach((条, i) => {
        if (!条目命中.has(i)) 失效.push(`${条.file} :: ${条.pattern}（模式不再命中）`);
    });
    (白名单.全局模式 ?? []).forEach((条, i) => {
        if (!全局模式命中[i]) 失效.push(`全局模式 :: ${条.pattern}（模式不再命中）`);
    });
    if (失效.length > 0) {
        console.error(`[文案守卫] 白名单存在 ${失效.length} 个失效条目，请删除：`);
        for (const 行 of 失效) console.error(`  ${行}`);
    }

    return 泄漏总数 > 0 || 失效.length > 0 ? 1 : 0;
}

process.exit(main());
