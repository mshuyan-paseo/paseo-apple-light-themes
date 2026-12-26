import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { APPLE_GROUPED_FROST_THEME, APPLE_LIGHT_THEMES } from "../shared/themes";

/** 用户拍板的 v3 设计图 S1：霜雾浮白深钛墨 · Apple Grouped Frost，14 个色槽逐字冻结。 */
const S1_COLORS = {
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
} as const;

type SurfaceSlot =
  | "background"
  | "sidebar"
  | "sidebarHover"
  | "sidebarSelected"
  | "raised"
  | "control"
  | "surface3"
  | "surface4";

const ALL_SURFACES: readonly SurfaceSlot[] = [
  "background",
  "sidebar",
  "sidebarHover",
  "sidebarSelected",
  "raised",
  "control",
  "surface3",
  "surface4",
];

/** mutedForeground 的主要阅读表面：background / sidebar / sidebarSelected / raised / control。 */
const MUTED_TEXT_SURFACES: readonly SurfaceSlot[] = [
  "background",
  "sidebar",
  "sidebarSelected",
  "raised",
  "control",
];

/** WCAG 2.x 相对亮度（sRGB，线性化后按 0.2126 / 0.7152 / 0.0722 加权）。 */
function relativeLuminance(hex: string | undefined): number {
  if (typeof hex !== "string" || !/^#[0-9a-f]{6}$/.test(hex)) {
    throw new Error(`非法的 sRGB 十六进制颜色: ${String(hex)}`);
  }
  const channels = [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const linear = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4),
  );
  return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
}

/** WCAG 对比度（1.00–21.00），前景深/浅自动取较亮者为分子。 */
function contrastRatio(foreground: string | undefined, background: string | undefined): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("R176 苹果霜雾白主题单一权威源", () => {
  it("APPLE_LIGHT_THEMES 只读列表仅含唯一的苹果霜雾白主题", () => {
    expect(Object.isFrozen(APPLE_LIGHT_THEMES)).toBe(true);
    expect(Object.isFrozen(APPLE_GROUPED_FROST_THEME)).toBe(true);
    expect(Object.isFrozen(APPLE_GROUPED_FROST_THEME.colors)).toBe(true);
    expect(APPLE_LIGHT_THEMES).toHaveLength(1);
    expect(APPLE_LIGHT_THEMES[0]).toBe(APPLE_GROUPED_FROST_THEME);
    expect(() => (APPLE_LIGHT_THEMES as unknown as unknown[]).push(APPLE_GROUPED_FROST_THEME)).toThrow(
      TypeError,
    );
  });

  it("主题身份与外观字段逐字匹配 S1 规格：唯一 id、中文官方名与 light 外观", () => {
    expect(APPLE_GROUPED_FROST_THEME.id).toBe("apple-grouped-frost");
    expect(APPLE_GROUPED_FROST_THEME.name).toBe("苹果霜雾白（Apple Grouped Frost）");
    expect(APPLE_GROUPED_FROST_THEME.appearance).toBe("light");
  });

  it("S1 设计图 14 个色槽逐字一致且键集合恰好为 PluginThemeColors 全量", () => {
    const colors = { ...APPLE_GROUPED_FROST_THEME.colors };

    expect(Object.keys(S1_COLORS)).toHaveLength(14);
    expect(Object.keys(colors).sort()).toEqual(Object.keys(S1_COLORS).sort());
    expect(colors).toEqual(S1_COLORS);
  });

  it("14 个色槽均为规范小写 #rrggbb，无缺省/空值/别名色", () => {
    const entries = Object.entries(APPLE_GROUPED_FROST_THEME.colors);

    expect(entries).toHaveLength(14);
    for (const [slot, value] of entries) {
      expect(value, `色槽 ${slot} 必须是规范小写 #rrggbb`).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("WCAG AA：foreground 在全部 8 个表面达到 AAA 7:1 正文对比度", () => {
    for (const surface of ALL_SURFACES) {
      const ratio = contrastRatio(
        APPLE_GROUPED_FROST_THEME.colors.foreground,
        APPLE_GROUPED_FROST_THEME.colors[surface],
      );
      expect(ratio, `foreground on ${surface}`).toBeGreaterThanOrEqual(7);
    }
  });

  it("WCAG AA：mutedForeground 在 5 个主要阅读表面达到 AA 4.5:1", () => {
    for (const surface of MUTED_TEXT_SURFACES) {
      const ratio = contrastRatio(
        APPLE_GROUPED_FROST_THEME.colors.mutedForeground,
        APPLE_GROUPED_FROST_THEME.colors[surface],
      );
      expect(ratio, `mutedForeground on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("WCAG AA：accent 在全部表面可作正文且反白前景达到 AAA", () => {
    const { accent, raised } = APPLE_GROUPED_FROST_THEME.colors;

    for (const surface of ALL_SURFACES) {
      const ratio = contrastRatio(accent, APPLE_GROUPED_FROST_THEME.colors[surface]);
      expect(ratio, `accent on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio(raised, accent), "raised on accent").toBeGreaterThanOrEqual(7);
  });

  it("WCAG AA：ring 焦点指示在全部 8 个表面达到 3:1 非文本对比度", () => {
    for (const surface of ALL_SURFACES) {
      const ratio = contrastRatio(
        APPLE_GROUPED_FROST_THEME.colors.ring,
        APPLE_GROUPED_FROST_THEME.colors[surface],
      );
      expect(ratio, `ring on ${surface}`).toBeGreaterThanOrEqual(3);
    }
  });

  it("shared/themes.ts 仅类型引用 SDK，零运行时依赖、零后台副作用", () => {
    const source = readFileSync(fileURLToPath(new URL("../shared/themes.ts", import.meta.url)), "utf8");
    const runtimeImports = [...source.matchAll(/^\s*import\s+(?!type\b)[\s\S]*?from\s*["']([^"']+)["']/gm)];
    const dynamicImports = [...source.matchAll(/\bimport\s*\(/g)];
    const requires = [...source.matchAll(/\brequire\s*\(/g)];

    expect(runtimeImports).toEqual([]);
    expect(dynamicImports).toEqual([]);
    expect(requires).toEqual([]);
  });
});
