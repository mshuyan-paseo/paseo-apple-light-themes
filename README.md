# paseo-apple-light-themes

> 苹果极简浅色主题 · 首版目标 `v0.1.0`（R176）· 适用 Paseo `>=0.22.4`

为 Paseo 提供苹果极简浅色配色方案 **「苹果霜雾白（Apple Grouped Frost）」**——S1「霜雾浮白深钛墨」，手机端与电脑端 1:1 统一呈现。插件是纯客户端、零运行时依赖、零后台服务的主题贡献。

## 配色规格（S1 设计图，14 个色槽）

| 槽位 | 色值 | 语义 |
| --- | --- | --- |
| `background` | `#f5f6f8` | 主内容区底色（霜雾白） |
| `sidebar` | `#eef0f4` | 侧边栏底色 |
| `sidebarHover` | `#e6e9ef` | 侧边栏条目悬停态 |
| `sidebarSelected` | `#ffffff` | 侧边栏选中态 |
| `raised` | `#ffffff` | 抬升卡片与浮层表面 |
| `control` | `#f0f2f5` | 输入等控件底色 |
| `border` | `#e4e7ec` | 边框与分隔线 |
| `surface3` | `#e1e5eb` | 第三级表面 |
| `surface4` | `#cbd1dc` | 第四级表面（更强的层级/边界） |
| `foreground` | `#171a1f` | 主文字（深钛墨） |
| `mutedForeground` | `#666d7a` | 次级文字 |
| `foregroundExtraMuted` | `#9aa2b0` | 装饰性弱提示文字（不承担正文 AA 语义） |
| `accent` | `#1f2937` | 强调底色/主按钮 |
| `ring` | `#374151` | 焦点环 |

唯一权威源为 [`shared/themes.ts`](shared/themes.ts)：导出冻结的 `APPLE_GROUPED_FROST_THEME`（`PluginThemeContribution`）与只读列表 `APPLE_LIGHT_THEMES`。任何色值变更必须先回到设计规格并同步更新测试。

## 对比度（WCAG 2.x，由测试独立计算）

| 组合 | 实测范围 | 要求 | 结果 |
| --- | --- | --- | --- |
| `foreground` 对全部 8 个表面（`background`/`sidebar`/`sidebarHover`/`sidebarSelected`/`raised`/`control`/`surface3`/`surface4`） | 11.37–17.44 : 1 | 正文 AA ≥ 4.5，实际达 AAA ≥ 7 | 通过 |
| `mutedForeground` 对 `background`/`sidebar`/`sidebarSelected`/`raised`/`control` | 4.56–5.21 : 1 | 正文 AA ≥ 4.5 | 通过 |
| `accent` 作为正文对全部 8 个表面 | 9.57–14.68 : 1 | ≥ 4.5 | 通过 |
| 反白前景 `raised` 对 `accent` | 14.68 : 1 | 达 AAA ≥ 7 | 通过 |
| `ring` 焦点指示对全部 8 个表面 | 6.72–10.31 : 1 | 非文本 AA ≥ 3 | 通过 |

`foregroundExtraMuted` 是 S1 锁定的装饰性弱提示槽位（对浅表 1.68–2.57 : 1），不用于承载正文信息，因此不纳入正文 AA 断言；若用于必须可读的信息请改用 `mutedForeground` 或 `foreground`。

## 工作原理

```text
index.client.tsx  默认导出 contribute(client)
  └─ registerAppleLightThemes(client, APPLE_LIGHT_THEMES)
       ├─ 每个主题调用一次 client.addTheme(theme)（官方 @getpaseo/plugin 0.22.4 接口）
       └─ 收集所有 remover，返回 release()
            ├─ 首次调用按后注册先释放清理全部注册项
            ├─ 重复调用 / cleanup 内部重入：幂等，不二次清理
            └─ 单个 cleanup 同步抛错或异步拒绝：隔离，其余 cleanup 继续执行
```

- **零膨胀**：`package.json` 无运行时 `dependencies`；`shared/themes.ts` 仅 `import type`，编译后是纯数据。开发依赖全部精确锁版本：`@getpaseo/plugin 0.22.4`、`typescript 5.9.3`、`vitest 4.1.12`、`@types/node 24.19.4`。
- **纯客户端**：经 Paseo 0.22.4 真实宿主编译器 `check-host-compile` 实测，不提供 `index.server.ts` 时仍产出非空 client bundle 且 `serverBytes=0`，因此保持最简、不写无意义的后台空注册。无轮询、无 RPC、无宿主订阅、无持久化、无网络访问。
- **共享呈现**：主题是宿主原生消费的色值数据，电脑端与手机端读取同一份 14 槽配色，按 1:1 统一呈现；插件不绘制任何自有组件。

## 目录结构

```text
paseo-plugin.json          插件清单（id / 名称 / 描述 / requirements / build）
package.json               零运行时依赖、精确锁定的开发依赖与门禁脚本入口
package-lock.json          npm lockfile（锁文件同步 @getpaseo/plugin 0.22.4）
index.client.tsx           纯客户端主题入口（client.addTheme + 安全释放）
shared/themes.ts           唯一权威主题源（零运行时依赖）
tests/manifest.test.ts     清单字段与依赖锁定
tests/themes.test.ts       只读列表、14 色槽逐字规格、#rrggbb、WCAG AA/AAA、纯数据约束
tests/index.client.test.ts 官方注册、全量清理、幂等、重入、同步/异步异常隔离
scripts/                   组织标准门禁母版脚本（只读从母版逐字节复制）
OVERVIEW.md / REQUIREMENTS.md / CHANGELOG.md
```

## 开发与门禁

```bash
npm ci
npm run typecheck
npm run build:check
node scripts/check-host-compile.mjs --managed-install
npm test
npm run check:docs
npm run check:requirements
```

- `build:check` 调用真实宿主编译器（开发树）；`--managed-install` 额外把仓库复制到临时干净目录，按清单原样执行 `npm ci --omit=dev` 后编译，证明受管安装不依赖开发树。
- `release.mjs` 会在真正发版前对物化后的发布树强制重跑 typecheck、build:check、`--managed-install`、npm test、check-requirements、check-docs，无跳过开关。
- `REQUIREMENTS.md` 按 `paseo-island/requirements-spec.md` 维护原始需求 REQ-01 与自动化测试绑定；`CHANGELOG.md` 是唯一版本历史源，当前顶部 `## Unreleased` 记录 R176。

## 当前状态与发版路径

本仓库当前位于功能分支 `feat/r176-apple-grouped-frost`，等待跨机只读审查。`package.json` 与 lockfile 使用预发布占位版本 `0.0.0`，清单描述已按首版 `v0.1.0` 固定；本分支未打 tag、未推 `main`、未安装到任何线上宿主、未重启 Paseo。

审查合入 `dev` 后，由发版流程在干净 `dev` 工作树执行 `node scripts/release.mjs 0.1.0`：脚本将版本提升为 `0.1.0`、把顶部 `## Unreleased` 提升为带日期的 `## v0.1.0`、对物化目标树零绕过跑完全部门禁，随后原子创建 `v0.1.0` tag、快进 `main` 并提交发布。
