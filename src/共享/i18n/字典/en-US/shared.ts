// 此文件由 scripts/生成文案.ts 维护：新键值回落 zh-CN 并标注「待翻译」。
// 翻译流程：直接修改对应键的值为英文、删除行尾「待翻译」标注（或翻译后重跑生成脚本自动规范）；
// 已翻译键（值≠zh-CN 对应值）不会被脚本覆盖。

export const shared = {
    session: {
        "not-registered": "Comrade, you have not registered yet",
        "data-missing-profile":
            "Data error: your account was found but your player profile is missing. Contact an admin",
        "data-missing-war":
            "Data error: your account was found but your war profile is missing. Contact an admin",
        "not-in-coalition": "You are not in any coalition",
        "data-missing":
            "Data error: the coalition membership is on record but the coalition profile cannot be found. Contact an admin",
        "not-in-member-list":
            "Data error: you are not on the coalition member list. Contact an admin",
        "permission-denied":
            "Insufficient permission: coalition level {level} or above is required",
        "platform-unsupported":
            "Unable to retrieve platform info, or the platform is not supported",
        "user-missing": "Unable to retrieve user info",
    },
};
