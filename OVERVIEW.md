# 苹果极简浅色主题

为 Paseo 提供「苹果霜雾白（Apple Grouped Frost）」浅色主题，配色来自已拍板的 v3 设计图 S1「霜雾浮白深钛墨」。同一份色值数据由电脑端与手机端宿主共同使用，两端按 1:1 统一呈现。

## 工作方式

- 插件是纯客户端主题贡献：`index.client.tsx` 默认入口对 `shared/themes.ts` 导出的 `APPLE_LIGHT_THEMES` 逐个调用官方 `client.addTheme(theme)`，并收集每个 remover。
- 入口返回的释放函数在首次调用时按后注册先释放的顺序清理全部注册项；重复调用或 cleanup 内部重入均不会二次清理；单个 cleanup 同步抛错或异步拒绝会被隔离，不阻断其余注册项，也不会向宿主抛出。
- `shared/themes.ts` 是唯一权威主题源，只做类型级引用，运行时零依赖；`appearance` 为 `light`，14 个色槽覆盖 Paseo 0.22.4 `PluginThemeColors` 的全量键（含所有可选槽位）。
- 不包含 `index.server.ts`：Paseo 0.22.4 真实宿主编译器对纯客户端入口直接产出非空 client bundle 与 `serverBytes=0`，无需无意义的空后台注册。

## 使用

启用插件后，在 Paseo 的外观主题选择中选用「苹果霜雾白（Apple Grouped Frost）」。插件不新增设置项、不保存数据、不访问网络，也不包含任何自绘组件；主题在宿主与客户端之间同步后由 Paseo 原生渲染各处表面与控件。

## 能力与边界

- 仅贡献配色数据。不修改宿主程序文件，不注入样式表，不读取会话、工作区或账号数据。
- 无后台进程、无定时器、无 RPC、无持久化存储、无网络请求。
- `package.json` 不声明运行时 `dependencies`；开发期 `@getpaseo/plugin` 精确锁定 `0.22.4`，与当前宿主 `0.22.4` 对齐。清单要求 Paseo `>=0.22.4`。
- 首版只包含一个浅色主题 `apple-grouped-frost`；不提供深色主题、自动换肤或颜色自定义。

## 版本

当前处于首版 `v0.1.0` 的功能分支审查阶段，`package.json` 使用预发布占位版本 `0.0.0`，变更记录与发布流程见根目录 `CHANGELOG.md`。
