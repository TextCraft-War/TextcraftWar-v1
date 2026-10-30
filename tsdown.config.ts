import { defineConfig } from 'tsdown'

// 源码保持 ESM（package.json 为 type:module，tsconfig/编辑器按 ESM 解析）；
// 但 Koishi 的 loader 用 require() 加载插件，因此构建产物固定为 CJS（.cjs 扩展名）。
// # 路径别名由 package.json imports 字段 + rolldown 解析，产物为单文件 bundle。
const outExtensions = () => ({ js: '.cjs', dts: '.d.ts' })

export default defineConfig({
    entry: ['src/index.ts'],
    outDir: 'lib',
    dts: true,
    format: 'cjs',
    platform: 'node',
    outExtensions,
    clean: true,
    deps: {
        // 生产依赖（canvas/dayjs 等）与 koishi 全部 external，不打进产物。
        neverBundle: true,
        // 唯独 sqids 必须打进产物：rolldown 对 external CJS 依赖的 default 导入
        // 在 CJS 输出下按 Node 语义取整个 module.exports（__toESM 的 isNodeMode
        // 短路 __esModule，rolldown#10519），而 sqids 的 CJS 是伪 ESM 形态
        // （exports.default = Sqids），运行时 new sqids.default(...) 拿到的是
        // exports 对象而非构造函数——内联后为静态绑定，无此互操作环节。
        // （dts 侧不 alwaysBundle：d.ts 保持对 sqids 的外部类型引用，与现状一致。）
        alwaysBundle: [/^sqids$/],
        dts: {
            // koishi 生态 d.ts 用 CJS dts 语法（export = Element）或 namespace 成员
            // re-export（Fragment/Render），dts 打包无法解析 → 生成 d.ts 时保持
            // 外部引用（产物 d.ts 保留 import，消费端由 koishi 提供类型）。
            neverBundle: [/^koishi/, /^@satorijs\//, /^@koishijs\//, /^cordis/, /^minato/, /^cosmokit/],
        },
    },
})