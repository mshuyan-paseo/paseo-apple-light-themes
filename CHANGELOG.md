# Changelog

## v0.1.0（2026-12-27）

- **R176 · 苹果极简浅色主题（S1 霜雾浮白深钛墨 · Apple Grouped Frost，首版目标 `v0.1.0`）**
  - 新增 `shared/themes.ts` 作为唯一权威主题源：冻结导出 `APPLE_GROUPED_FROST_THEME`（`PluginThemeContribution`）与只读列表 `APPLE_LIGHT_THEMES`，14 个 `PluginThemeColors` 色槽与已拍板的 v3 设计图 S1 逐字一致，仅类型引用 SDK、零运行时依赖。
  - 新增纯客户端入口 `index.client.tsx`：逐个调用官方 `client.addTheme(theme)` 注册 `APPLE_LIGHT_THEMES`，收集全部 cleanup，返回后注册先释放、重复/重入幂等、同步抛错与异步拒绝均被隔离的安全释放函数；无需 `index.server.ts`、无后台轮询、无宿主订阅。
  - 新增 `paseo-plugin.json`（id `paseo-apple-light-themes`、名称「苹果极简浅色主题」、首版 `v0.1.0` 描述、`requirements.paseo >=0.22.4`、受管构建 `npm ci --omit=dev`）与最小 `package.json`（零运行时依赖，开发依赖精确锁版本）。
  - 先红后绿测试：`tests/manifest.test.ts`、`tests/themes.test.ts`、`tests/index.client.test.ts` 共 17 条，覆盖清单与依赖、14 色槽逐字冻结、WCAG AA/AAA 对比度、官方注册与幂等异常隔离释放；登记 `REQUIREMENTS.md` REQ-01。
  - 同步组织标准门禁脚手架 `scripts/check-host-compile.mjs`、`scripts/check-docs.mjs`、`scripts/check-requirements.mjs`、`scripts/release.mjs`，支撑后续零绕过发版。

## v0.0.0（2026-12-27）

- 仓库初始脚手架基线（预发布占位版本，非发布标签）。首版 `v0.1.0` 由 `node scripts/release.mjs 0.1.0` 经全部强制门禁后原子发布。
