# 苹果极简浅色主题 — 原始需求档案

- 插件 ID：`paseo-apple-light-themes`
- 最后更新：`2026-12-27`
- 维护规范：遵循 `paseo-island/requirements-spec.md`；凡需求新增、修改、纠偏或退役，须在同一次改动提交中同步更新本文件及对应自动化测试绑定。

## 需求条目

### REQ-01：为 Paseo 提供 S1 锁定的苹果霜雾白 14 槽浅色主题并支持官方注册与安全释放
- 状态：`active`
- 来源：用户原始指令（2026-12-27，R176 派单，公司-pc 隔离目录 `artifacts/work-242-apple-light-r176/repo`，目标仓库 `mshuyan-paseo/paseo-apple-light-themes`，功能分支 `feat/r176-apple-grouped-frost`）。
- 原始需求：为 Paseo 提供一套与已拍板 v3 设计图 S1 1:1 一致的苹果极简浅色配色方案「苹果霜雾白（Apple Grouped Frost）」：以单一权威主题源固定 14 个色槽，并通过官方 `client.addTheme` 贡献给宿主，让手机端与电脑端 1:1 统一呈现。
- 验收场景与真实宿主契约：
  1. `paseo-plugin.json` 的 id 为 `paseo-apple-light-themes`、名称为 `苹果极简浅色主题`、描述为 `v0.1.0 · 为 Paseo 提供苹果极简浅色配色方案（S1 霜雾浮白深钛墨 · Apple Grouped Frost），手机端与电脑端 1:1 统一呈现。`、`requirements` 为 `{ "paseo": ">=0.22.4" }`、`build` 为 `[["npm","ci","--omit=dev"]]`；工程运行时依赖为空，开发依赖全部精确锁版本且 `@getpaseo/plugin` 为 `0.22.4`。
  2. `shared/themes.ts` 是唯一权威主题源：导出 `APPLE_GROUPED_FROST_THEME`（`PluginThemeContribution`）与只读冻结列表 `APPLE_LIGHT_THEMES`；主题 id 为 `apple-grouped-frost`、名称为 `苹果霜雾白（Apple Grouped Frost）`、`appearance` 为 `light`，列表首版只含该主题且对象运行时冻结。
  3. 14 个色槽键集合与 Paseo 0.22.4 `PluginThemeColors` 全量一致，全部为规范小写 `#rrggbb`，并与 S1 设计规格逐字一致；权威色值清单见下方「设计规格逐字值」。
  4. 对比度满足 WCAG AA：`foreground` 在全部 8 个表面底色均达到 AAA 7:1 正文对比度；`mutedForeground` 在 5 个主要阅读表面（主背景、侧栏底色、选中态白底、抬升白底、控件底色）达到 AA 4.5:1；`accent` 在全部表面可作正文（≥4.5:1）且其上反白前景 `raised` 达到 AAA 7:1；`ring` 在全部 8 个表面作为非文本焦点指示达到 3:1；`foregroundExtraMuted` 为 S1 锁定的装饰性弱提示槽位，不承担正文对比度语义。
  5. `index.client.tsx` 默认导出纯客户端主题入口：经官方 `client.addTheme(theme)` 为 `APPLE_LIGHT_THEMES` 中每个主题恰好注册一次，收集每次返回的 cleanup，并返回释放函数；首次释放按后注册先释放清理全部注册项，重复或重入调用幂等且不再二次清理。
  6. 释放函数自身不抛出：某个 cleanup 同步抛错或返回的 Promise 拒绝时被隔离并安全消费，其余 cleanup 仍全部执行，不产生未处理拒绝；`shared/themes.ts` 仅类型引用 SDK，运行时零依赖、零副作用。
  7. 纯客户端主题插件在 Paseo 0.22.4 真实宿主编译器下不需要 `index.server.ts`：`check-host-compile` 开发树实测 PASS（`clientBytes=1898 serverBytes=0`），`--managed-install` 受管安装（干净副本执行清单构建 `npm ci --omit=dev` 后编译）同样通过；无后台轮询、无 RPC、无宿主订阅，配色由宿主原生消费并在电脑端与手机端统一呈现。
- 设计规格逐字值（S1，14 槽）：background `#f5f6f8`、sidebar `#eef0f4`、sidebarHover `#e6e9ef`、sidebarSelected `#ffffff`、raised `#ffffff`、control `#f0f2f5`、border `#e4e7ec`、surface3 `#e1e5eb`、surface4 `#cbd1dc`、foreground `#171a1f`、mutedForeground `#666d7a`、foregroundExtraMuted `#9aa2b0`、accent `#1f2937`、ring `#374151`。
- 验证级别：`auto`
- 自动化验证：
  - `tests/manifest.test.ts` :: `paseo-plugin.json 清单字段逐字匹配 R176 产品规格`
  - `tests/manifest.test.ts` :: `package.json 零运行时依赖且开发依赖全部精确锁版本`
  - `tests/themes.test.ts` :: `APPLE_LIGHT_THEMES 只读列表仅含唯一的苹果霜雾白主题`
  - `tests/themes.test.ts` :: `主题身份与外观字段逐字匹配 S1 规格`
  - `tests/themes.test.ts` :: `S1 设计图 14 个色槽逐字一致且键集合恰好为 PluginThemeColors 全量`
  - `tests/themes.test.ts` :: `14 个色槽均为规范小写 #rrggbb，无缺省/空值/别名色`
  - `tests/themes.test.ts` :: `WCAG AA：foreground 在全部 8 个表面达到 AAA 7:1 正文对比度`
  - `tests/themes.test.ts` :: `WCAG AA：mutedForeground 在 5 个主要阅读表面达到 AA 4.5:1`
  - `tests/themes.test.ts` :: `WCAG AA：accent 在全部表面可作正文且反白前景达到 AAA`
  - `tests/themes.test.ts` :: `WCAG AA：ring 焦点指示在全部 8 个表面达到 3:1 非文本对比度`
  - `tests/themes.test.ts` :: `shared/themes.ts 仅类型引用 SDK，零运行时依赖、零后台副作用`
  - `tests/index.client.test.ts` :: `默认入口把 APPLE_LIGHT_THEMES 的每个主题恰好注册一次并返回释放函数`
  - `tests/index.client.test.ts` :: `返回释放函数并在首次调用时清理全部注册项（后注册先释放）`
  - `tests/index.client.test.ts` :: `释放函数幂等：重复调用不会二次清理任何注册项`
  - `tests/index.client.test.ts` :: `异常隔离：某个 cleanup 抛错不阻断其余 cleanup，且 release 自身不抛出`
  - `tests/index.client.test.ts` :: `异步 cleanup 拒绝被安全隔离，不阻断其余清理且不产生未处理拒绝`
  - `tests/index.client.test.ts` :: `重入安全：cleanup 内部再次调用 release 不会递归重复清理`

## 非目标与显式取舍

- 不包含插件自绘的界面组件、设置页、侧边栏入口、命令面板项或弹层；纯客户端主题插件只通过官方 `client.addTheme` 贡献配色，由 Paseo 宿主 Appearance 原生渲染。
- 不新增 `index.server.ts`、定时轮询、RPC、持久化设置或网络访问。
- 不引入 react、react-native、react-dom 等运行时依赖；不提交构建产物、测试日志或 `artifacts/`。
- 首版只发布 `apple-grouped-frost` 一个浅色主题；不包含深色主题、自动换肤或颜色自定义编辑器。
- 本仓仅完成功能分支提交与门禁验证，不执行发版 tag、不推 `main`、不安装线上插件、不重启 Paseo；首版 `v0.1.0` 由后续审查后在 `dev` 上零绕过发版。

## 需求变更记录

- `2026-12-27`：R176 首版初始需求登记 REQ-01，绑定 17 条自动化测试（3 个测试文件），同步 `paseo-plugin.json`、`package.json`、`shared/themes.ts`、`index.client.tsx` 与标准门禁脚手架；预发布占位版本 `0.0.0`，目标首版 `v0.1.0`。
