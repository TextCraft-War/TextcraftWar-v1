// 生成文案：解析 字典/zh-CN/ 目录下的上下文片段（唯一事实源），产出四样东西：
//   1. src/shared/i18n/文案键.ts —— 键联合类型 + 各键参数类型（类型安全层的依据）
//   2. src/shared/i18n/字典/zh-CN/index.ts —— 片段合并出口（运行时注册用）
//   3. src/shared/i18n/字典/en-US/ —— 片段化英文字典（新键回落 zh-CN 并标注「待翻译」，
//      已翻译键（值≠zh）原样保留）
// 用法：node scripts/生成文案.ts（或 yarn 生成文案）
// 片段格式约定见 docs/i18n/方案.md：每片段 `export const <文件名> = { ... }`，
// 值只允许字符串字面量，占位符 {参数名}；root.ts 为顶层散键特例（键直接并入顶层）。

import { execSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const 仓库根 = join(dirname(fileURLToPath(import.meta.url)), "..");
const 中文目录 = join(仓库根, "src", "shared", "i18n", "字典", "zh-CN");
const 英文目录 = join(仓库根, "src", "shared", "i18n", "字典", "en-US");
const 键类型路径 = join(仓库根, "src", "shared", "i18n", "文案键.ts");

/** 顶层键规范顺序：决定合并顺序与 文案键.ts / en-US 的产出顺序（保持历史稳定） */
const 片段顺序 = ["root", "common", "player", "coalition", "region", "military", "admin"];

interface 记号 {
    类型: "字符串" | "标识符" | "标点";
    文本: string; // 字符串=解码后内容；标识符=名字；标点=符号本身
}

/** 字符串解码：把转义序列还原为真实字符（模板串的换行本来就是字面换行） */
function 解码转义(原始: string): string {
    return 原始.replaceAll(/\\(.)/gs, (_, 字符: string) => {
        switch (字符) {
            case "n":
                return "\n";
            case "t":
                return "\t";
            case "r":
                return "\r";
            default:
                return 字符; // \" \' \\ \` 等：去掉反斜杠保留字符
        }
    });
}

/** 受控记号化：只认识注释、字符串、标识符、{ } : , = ; ——其余字符报错（字典超纲即失败） */
function 记号化(源码: string, 文件名: string): 记号[] {
    const 结果: 记号[] = [];
    let i = 0;
    const n = 源码.length;
    const 失败 = (信息: string): never => {
        const 行 = 源码.slice(0, i).split("\n").length;
        throw new Error(`[生成文案] ${文件名}:${行} ${信息}`);
    };

    while (i < n) {
        const c = 源码[i];
        if (/\s/.test(c)) {
            i++;
            continue;
        }
        if (c === "/" && 源码[i + 1] === "/") {
            while (i < n && 源码[i] !== "\n") i++;
            continue;
        }
        if (c === "/" && 源码[i + 1] === "*") {
            i += 2;
            while (i < n && !(源码[i] === "*" && 源码[i + 1] === "/")) i++;
            i += 2;
            continue;
        }
        if (c === '"' || c === "'") {
            let j = i + 1;
            let 原始 = "";
            while (j < n && 源码[j] !== c) {
                if (源码[j] === "\\") {
                    原始 += 源码.slice(j, j + 2);
                    j += 2;
                    continue;
                }
                原始 += 源码[j];
                j++;
            }
            if (j >= n) 失败("字符串未闭合");
            结果.push({ 类型: "字符串", 文本: 解码转义(原始) });
            i = j + 1;
            continue;
        }
        if (c === "`") {
            let j = i + 1;
            let 原始 = "";
            while (j < n && 源码[j] !== "`") {
                if (源码[j] === "\\" && j + 1 < n) {
                    原始 += 源码.slice(j, j + 2);
                    j += 2;
                    continue;
                }
                if (源码[j] === "$" && 源码[j + 1] === "{") {
                    失败("模板串含 ${} 插值：字典值只允许纯文本与 {参数} 占位符");
                }
                原始 += 源码[j];
                j++;
            }
            if (j >= n) 失败("模板串未闭合");
            结果.push({ 类型: "字符串", 文本: 解码转义(原始) });
            i = j + 1;
            continue;
        }
        if (/[A-Za-z_$\u4e00-\u9fff]/.test(c)) {
            let j = i;
            while (j < n && /[A-Za-z0-9_$\u4e00-\u9fff]/.test(源码[j])) j++;
            结果.push({ 类型: "标识符", 文本: 源码.slice(i, j) });
            i = j;
            continue;
        }
        if ("{}:,=;".includes(c)) {
            结果.push({ 类型: "标点", 文本: c });
            i++;
            continue;
        }
        失败(`字典格式超出受控子集，遇到意外字符 "${c}"`);
    }
    return 结果;
}

type 字典树 = Map<string, string | 字典树>;

interface 片段 {
    导出名: string;
    树: 字典树;
}

/** 解析 `export const <名> = { ... }` 的对象字面量：返回导出名与嵌套 Map（保持出现顺序） */
function 解析片段(源码: string, 文件名: string): 片段 {
    const 记号流 = 记号化(源码, 文件名);
    let 位置 = 0;
    const 前瞻 = (): 记号 | undefined => 记号流[位置];
    const 前瞻第 = (偏移: number): 记号 | undefined => 记号流[位置 + 偏移];
    const 取下一 = (): 记号 => {
        const 记号 = 记号流[位置];
        if (!记号) throw new Error(`[生成文案] ${文件名} 记号流意外结束`);
        位置++;
        return 记号;
    };
    const 期望 = (类型: 记号["类型"], 文本?: string): 记号 => {
        const 记号 = 取下一();
        if (记号.类型 !== 类型 || (文本 !== undefined && 记号.文本 !== 文本)) {
            throw new Error(`[生成文案] ${文件名} 期望 ${类型} "${文本 ?? ""}"，得到 ${记号.类型} "${记号.文本}"`);
        }
        return 记号;
    };

    // 定位 `export const <名> = {`
    while (
        !(
            前瞻()?.类型 === "标识符" &&
            前瞻()?.文本 === "export" &&
            前瞻第(1)?.文本 === "const" &&
            前瞻第(3)?.类型 === "标点" &&
            前瞻第(3)?.文本 === "="
        )
    ) {
        取下一();
    }
    取下一(); // export
    取下一(); // const
    const 导出名 = 期望("标识符").文本;
    期望("标点", "=");

    const 解析对象 = (): 字典树 => {
        期望("标点", "{");
        const 树: 字典树 = new Map();
        for (;;) {
            const 当前 = 前瞻();
            if (!当前) throw new Error(`[生成文案] ${文件名} 对象未闭合`);
            if (当前.类型 === "标点" && 当前.文本 === "}") {
                取下一();
                return 树;
            }
            if (当前.类型 === "标点" && 当前.文本 === ",") {
                取下一();
                continue;
            }
            if (当前.类型 !== "字符串" && 当前.类型 !== "标识符") {
                throw new Error(`[生成文案] ${文件名} 键必须是标识符或字符串，得到 ${当前.类型}`);
            }
            取下一();
            期望("标点", ":");
            const 值 = 前瞻();
            if (!值) throw new Error(`[生成文案] ${文件名} 缺少值`);
            if (值.类型 === "字符串") {
                树.set(当前.文本, 取下一().文本);
            } else if (值.类型 === "标点" && 值.文本 === "{") {
                树.set(当前.文本, 解析对象());
            } else {
                throw new Error(`[生成文案] ${文件名} 值必须是字符串或嵌套对象（不允许表达式）`);
            }
        }
    };

    return { 导出名, 树: 解析对象() };
}

/** 读取目录下全部片段（index.ts 除外），校验导出名=文件名，按规范顺序返回 */
function 读片段(目录: string, 目录标签: string): 片段[] {
    if (!existsSync(目录)) return [];
    const 文件 = readdirSync(目录)
        .filter((f) => f.endsWith(".ts") && f !== "index.ts")
        .sort();
    const 片段表 = 文件.map((f) => {
        const 片 = 解析片段(readFileSync(join(目录, f), "utf8"), `${目录标签}/${f}`);
        const 期望名 = f.replace(/\.ts$/, "");
        if (片.导出名 !== 期望名) {
            throw new Error(`[生成文案] ${目录标签}/${f} 导出名 "${片.导出名}" 与文件名不一致（应为 "${期望名}"）`);
        }
        return 片;
    });
    // 规范顺序优先，未知片段按字母排在后面（兼容未来新增上下文）
    return 片段表.sort((a, b) => {
        const 甲 = 片段顺序.indexOf(a.导出名);
        const 乙 = 片段顺序.indexOf(b.导出名);
        return (甲 === -1 ? 片段顺序.length : 甲) - (乙 === -1 ? 片段顺序.length : 乙) || a.导出名.localeCompare(b.导出名);
    });
}

/** 合并片段为顶层字典树；root 片段的键直接并入顶层，其余片段以其导出名为顶层键 */
function 合并片段(片段表: 片段[]): 字典树 {
    const 顶层: 字典树 = new Map();
    for (const 片 of 片段表) {
        if (片.导出名 === "root") {
            for (const [键, 值] of 片.树) {
                if (顶层.has(键)) throw new Error(`[生成文案] 顶层键 "${键}" 在多个片段中重复定义`);
                顶层.set(键, 值);
            }
            continue;
        }
        if (顶层.has(片.导出名)) throw new Error(`[生成文案] 顶层键 "${片.导出名}" 在多个片段中重复定义`);
        顶层.set(片.导出名, 片.树);
    }
    return 顶层;
}

interface 拍平条目 {
    路径: string[]; // ["textwar", "coalition", "query", "mine", "reply"]
    值: string;
}

function 拍平(树: 字典树, 前缀: string[], 出: 拍平条目[]): void {
    for (const [键, 值] of 树) {
        if (typeof 值 === "string") {
            出.push({ 路径: [...前缀, 键], 值 });
        } else {
            拍平(值, [...前缀, 键], 出);
        }
    }
}

/** 提取占位符参数名（{xxx}），按出现序去重；校验命名规范 */
function 提取参数(值: string, 键路径: string): string[] {
    const 名单: string[] = [];
    for (const 匹配 of 值.matchAll(/\{([A-Za-z0-9_]+)\}/g)) {
        const 名 = 匹配[1];
        if (!/^[a-z][A-Za-z0-9]*$/.test(名)) {
            throw new Error(`[生成文案] ${键路径} 参数名 "${名}" 不符合 camelCase 规范`);
        }
        if (!名单.includes(名)) 名单.push(名);
    }
    return 名单;
}

const 键名 = (条目: 拍平条目): string => 条目.路径.join(".");

function 生成键类型(条目列表: 拍平条目[]): string {
    const 无参 = 条目列表.filter((条目) => 提取参数(条目.值, 键名(条目)).length === 0);
    const 有参 = 条目列表.filter((条目) => 提取参数(条目.值, 键名(条目)).length > 0);

    const 联合类型 = (名: string, 键列表: string[]): string => {
        if (键列表.length === 0) return `export type ${名} = never;\n`;
        return `export type ${名} =\n${键列表.map((键) => `    | "${键}"`).join("\n")};\n`;
    };

    const 参数表 = 有参
        .map((条目) => {
            const 参数 = 提取参数(条目.值, 键名(条目));
            const 联合 = 参数.map((名) => `"${名}"`).join(" | ");
            const 单行 = `    "${键名(条目)}": 参数记录<${联合}>;`;
            if (单行.length <= 100) return 单行;
            return `    "${键名(条目)}": 参数记录<\n        ${联合}\n    >;`;
        })
        .join("\n");

    return `// 此文件由 scripts/生成文案.ts 自动生成，勿手改（源：src/shared/i18n/字典/zh-CN/ 各片段）。
// 改字典后运行 yarn 生成文案 同步本文件与 字典/en-US/。

${联合类型("无参数键", 无参.map(键名))}
${联合类型("有参数键", 有参.map(键名))}
export type 文案键 = 无参数键 | 有参数键;

type 参数记录<键 extends string> = { [P in 键]: string | number };

${
    有参.length > 0
        ? `export interface 文案参数表 {\n${参数表}\n}\n`
        : "export type 文案参数表 = Record<never, never>;\n"
}`;
}

const 编码字符串 = (值: string): string =>
    `"${值
        .replaceAll("\\", "\\\\")
        .replaceAll('"', '\\"')
        .replaceAll("\n", "\\n")
        .replaceAll("\r", "\\r")
        .replaceAll("\t", "\\t")}"`;

/** 键名引号：合法标识符裸写，其余加双引号 */
const 键字面 = (键: string): string => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(键) ? 键 : `"${键}"`);

/** 生成单个英文片段内容（值回落/保留已译规则同单文件时代） */
function 生成英文片段内容(
    树: 字典树,
    前缀: string[],
    现英文: Map<string, string>,
    计数: { 待翻译数: number; 已翻译数: number },
): string {
    let 缩进 = 1;
    const 块: string[] = [];

    const 递归 = (子树: 字典树, 路径: string[]): void => {
        const 前导 = "    ".repeat(缩进);
        for (const [键, 值] of 子树) {
            if (typeof 值 === "string") {
                const 完整键 = [...路径, 键].join(".");
                const 现值 = 现英文.get(完整键);
                if (现值 !== undefined && 现值 !== 值) {
                    块.push(`${前导}${键字面(键)}: ${编码字符串(现值)},`);
                    计数.已翻译数++;
                } else {
                    块.push(`${前导}${键字面(键)}: ${编码字符串(值)}, // 待翻译`);
                    计数.待翻译数++;
                }
                continue;
            }
            块.push(`${前导}${键字面(键)}: {`);
            缩进++;
            递归(值, [...路径, 键]);
            缩进--;
            块.push(`${前导}},`);
        }
    };

    递归(树, 前缀);
    return 块.join("\n");
}

/** 生成 en-US 目录：每片段一个文件 + index.ts 合并出口 */
function 生成英文字典目录(
    片段表: 片段[],
    现英文: Map<string, string>,
    计数: { 待翻译数: number; 已翻译数: number },
): void {
    const 导出名列表: string[] = [];
    for (const 片 of 片段表) {
        // root 片段的键就是顶层键，路径前缀不带 "root"；其余片段补回顶层键一层
        const 前缀 = 片.导出名 === "root" ? ["textwar"] : ["textwar", 片.导出名];
        const 体 = 生成英文片段内容(片.树, 前缀, 现英文, 计数);
        const 内容 = `// 此文件由 scripts/生成文案.ts 维护：新键值回落 zh-CN 并标注「待翻译」。
// 翻译流程：直接修改对应键的值为英文、删除行尾「待翻译」标注（或翻译后重跑生成脚本自动规范）；
// 已翻译键（值≠zh-CN 对应值）不会被脚本覆盖。

export const ${片.导出名} = {
${体}
};
`;
        writeFileSync(join(英文目录, `${片.导出名}.ts`), 内容, "utf8");
        导出名列表.push(片.导出名);
    }

    const 导入 = 导出名列表
        .slice()
        .sort()
        .map((名) => `import { ${名} } from "./${名}.js";`)
        .join("\n");
    // root 是顶层散键需展开并入；其余片段是上下文子树，必须保留自身层级（键 textwar.<上下文>.…），
    // 若误用 ...展开 会压掉上下文层导致运行时全量键 miss（2026-09-08 事故，勿回退）。
    const 展开 = 导出名列表.map((名) => (名 === "root" ? `...root` : 名)).join(", ");
    const 索引内容 = `// 此文件由 scripts/生成文案.ts 自动生成，勿手改（合并同目录各片段）。

${导入}

export const 英文文案 = { ${展开} };
`;
    writeFileSync(join(英文目录, "index.ts"), 索引内容, "utf8");
}

/** 生成 zh-CN/index.ts 合并出口（内容与 en 同构，导出 中文文案） */
function 生成中文索引(片段表: 片段[]): void {
    const 导出名列表 = 片段表.map((片) => 片.导出名);
    const 导入 = 导出名列表
        .slice()
        .sort()
        .map((名) => `import { ${名} } from "./${名}.js";`)
        .join("\n");
    // 与英文索引同规则：仅 root 展开，其余片段保留上下文层级。
    const 展开 = 导出名列表.map((名) => (名 === "root" ? `...root` : 名)).join(", ");
    const 内容 = `// 此文件由 scripts/生成文案.ts 自动生成，勿手改（合并同目录各片段；片段本身手工维护）。

${导入}

export const 中文文案 = { ${展开} };
`;
    writeFileSync(join(中文目录, "index.ts"), 内容, "utf8");
}

function main(): number {
    if (!existsSync(英文目录)) throw new Error("[生成文案] 缺少 en-US 目录（应为片段化目录结构）");
    const 片段表 = 读片段(中文目录, "zh-CN");
    if (片段表.length === 0) throw new Error("[生成文案] zh-CN 目录下没有任何片段");

    const 中文树 = 合并片段(片段表);
    const 条目列表: 拍平条目[] = [];
    拍平(中文树, ["textwar"], 条目列表);
    if (条目列表.length === 0) throw new Error("[生成文案] 字典为空");

    // 占位符预检（命名规范在提取时校验，这里触发一次全量校验）
    for (const 条目 of 条目列表) 提取参数(条目.值, 键名(条目));

    writeFileSync(键类型路径, 生成键类型(条目列表), "utf8");
    生成中文索引(片段表);

    const 现英文 = new Map<string, string>();
    for (const 片 of 读片段(英文目录, "en-US")) {
        const 前缀 = 片.导出名 === "root" ? ["textwar"] : ["textwar", 片.导出名];
        const 英文条目: 拍平条目[] = [];
        拍平(片.树, 前缀, 英文条目);
        for (const 条目 of 英文条目) 现英文.set(键名(条目), 条目.值);
    }
    const 计数 = { 待翻译数: 0, 已翻译数: 0 };
    生成英文字典目录(片段表, 现英文, 计数);

    // 格式收尾交给 biome（生成物在 src 下，须符合项目格式才能过 yarn check）
    try {
        const biome入口 = join(仓库根, "node_modules", "@biomejs", "biome", "bin", "biome");
        execSync(
            `"${process.execPath}" "${biome入口}" format --write "${键类型路径.replaceAll("\\", "/")}" "${中文目录.replaceAll("\\", "/")}" "${英文目录.replaceAll("\\", "/")}"`,
            { cwd: 仓库根, stdio: "pipe" },
        );
    } catch {
        console.warn("[生成文案] biome 格式化失败（不影响内容，请自行 yarn fix）");
    }

    console.log(
        `[生成文案] 片段 ${片段表.length} 个；键总数 ${条目列表.length}；en-US 待翻译 ${计数.待翻译数}、已翻译 ${计数.已翻译数}`,
    );
    return 0;
}

process.exit(main());
