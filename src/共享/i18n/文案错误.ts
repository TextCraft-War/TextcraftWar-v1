import type { 文案参数表, 文案键, 无参数键, 有参数键 } from "./文案键.js";

/**
 * 用户可见文案错误：携带 i18n 键与参数，
 * 由指令 action 的 catch 经 指令错误转文本 统一渲染。
 * 指令层请使用 抛文案错误（构造时即校验键与参数类型）。
 * 本模块是零运行时依赖的叶子：session 与 i18n 都从这里取，避免两者互相导入成环。
 */
class 文案错误 extends Error {
    public readonly 键: 文案键;
    public readonly 参数: object;

    constructor(键: 文案键, 参数: object = {}) {
        super(键);
        this.键 = 键;
        this.参数 = 参数;
        this.name = "文案错误";
    }
}

export type { 文案错误 };

/** 类型守卫：类本身不外导，判定统一走这里（单模块单实例，instanceof 可靠） */
export function 是文案错误(error: unknown): error is 文案错误 {
    return error instanceof 文案错误;
}

/** 抛出类型安全的文案错误（无参数版本） */
export function 抛文案错误(键: 无参数键): never;
/** 抛出类型安全的文案错误：参数漏传/拼错在 yarn typecheck 即报错 */
export function 抛文案错误<键 extends 有参数键>(键: 键, 参数: 文案参数表[键]): never;
export function 抛文案错误(键: 文案键, 参数: object = {}): never {
    throw new 文案错误(键, 参数);
}
