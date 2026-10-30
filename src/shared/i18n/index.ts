import type { Context, Session } from "koishi";
import { 会话检查 } from "#shared/session";
import { 英文文案 } from "./字典/en-US/index.js";
import { 中文文案 } from "./字典/zh-CN/index.js";
import { 是文案错误 } from "./文案错误.js";
import type { 文案参数表, 文案键, 无参数键, 有参数键 } from "./文案键.js";

export { 抛文案错误 } from "./文案错误.js";

/** 取文案：session.text 的类型安全收口（无参数版本） */
export function 取文案(session: Session | undefined, 键: 无参数键): string;
/** 取文案：键拼错、参数漏传/拼错在 yarn typecheck 即报错 */
export function 取文案<键 extends 有参数键>(
    session: Session | undefined,
    键: 键,
    参数: 文案参数表[键],
): string;
export function 取文案(session: Session | undefined, 键: 文案键, 参数?: object): string {
    会话检查(session);
    return session.text(键, 参数);
}

/** 标准回复格式：横幅 + 正文（无参数版本） */
export function 带横幅回复(session: Session | undefined, 键: 无参数键): string;
/** 标准回复格式：横幅 + 正文，键与参数均受类型约束 */
export function 带横幅回复<键 extends 有参数键>(
    session: Session | undefined,
    键: 键,
    参数: 文案参数表[键],
): string;
export function 带横幅回复(session: Session | undefined, 键: 文案键, 参数?: object): string {
    会话检查(session);
    return `${session.text("textwar.banner")}\n${session.text(键, 参数)}`;
}

/** 指令 catch 统一出口：文案错误走 i18n 渲染，其余错误原样返回 message */
export function 指令错误转文本(session: Session | undefined, error: unknown): string {
    if (是文案错误(error) && session) {
        return session.text(error.键, error.参数);
    }
    return (error as Error).message;
}

/** 组合根装配：一次性注册全部文案（zh-CN 事实源 + en-US 回落字典） */
export function 注册字典(ctx: Context) {
    ctx.i18n.define("zh-CN", "textwar", 中文文案);
    ctx.i18n.define("en-US", "textwar", 英文文案);
}
