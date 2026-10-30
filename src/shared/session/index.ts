import type { Session } from "koishi";
import { 抛文案错误 } from "#shared/i18n/文案错误";
import type { 支持平台 } from "#shared/kernel/跨域类型";

const 支持平台列表: 支持平台[] = ["onebot", "discord", "telegram"];

function 是否支持平台(platform: string | undefined): platform is 支持平台 {
    return typeof platform === "string" && 支持平台列表.some((item) => item === platform);
}

export function 会话检查(session: Session | undefined): asserts session is Session {
    if (!session) {
        // 内部断言：仅在 session 缺失时抛出，此时不存在回复通道，文案到不了用户眼前，故保留中文不键化
        throw new Error("无法获取会话信息");
    }
}

export function 用户检查(session: Session | undefined): asserts session is Session {
    会话检查(session);

    if (!是否支持平台(session.platform)) {
        抛文案错误("textwar.shared.session.platform-unsupported");
    }

    if (!session.userId) {
        抛文案错误("textwar.shared.session.user-missing");
    }
}
