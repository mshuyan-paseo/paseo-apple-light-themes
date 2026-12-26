import type { PluginThemeContribution } from "@getpaseo/plugin";

/**
 * 唯一权威主题源：v3 设计图 S1「霜雾浮白深钛墨 · Apple Grouped Frost」。
 * 14 个色槽严格 1:1 对应 Paseo 0.22.4 的 PluginThemeColors；任何色值调整必须先改设计规格。
 * 纯数据模块：仅类型引用 SDK，运行时零依赖、零副作用。
 */
export const APPLE_GROUPED_FROST_THEME: PluginThemeContribution = Object.freeze({
  id: "apple-grouped-frost",
  name: "苹果霜雾白（Apple Grouped Frost）",
  appearance: "light",
  colors: Object.freeze({
    background: "#f5f6f8",
    sidebar: "#eef0f4",
    sidebarHover: "#e6e9ef",
    sidebarSelected: "#ffffff",
    raised: "#ffffff",
    control: "#f0f2f5",
    border: "#e4e7ec",
    surface3: "#e1e5eb",
    surface4: "#cbd1dc",
    foreground: "#171a1f",
    mutedForeground: "#666d7a",
    foregroundExtraMuted: "#9aa2b0",
    accent: "#1f2937",
    ring: "#374151",
  }),
});

/**
 * 本插件向 Settings → Appearance 贡献的全部主题。只读冻结，注册顺序即列表顺序。
 * 首版仅包含苹果霜雾白；新增主题时在此追加并先同步测试规格。
 */
export const APPLE_LIGHT_THEMES: readonly PluginThemeContribution[] = Object.freeze([
  APPLE_GROUPED_FROST_THEME,
]);
