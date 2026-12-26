import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

function readJson(name: string): Record<string, unknown> {
  return JSON.parse(readFileSync(fileURLToPath(new URL(`../${name}`, import.meta.url)), "utf8")) as Record<
    string,
    unknown
  >;
}

describe("R176 产品清单与工程依赖", () => {
  it("paseo-plugin.json 清单字段逐字匹配 R176 产品规格", () => {
    const manifest = readJson("paseo-plugin.json");

    expect(manifest).toEqual({
      id: "paseo-apple-light-themes",
      name: "苹果极简浅色主题",
      description:
        "v0.1.0 · 为 Paseo 提供苹果极简浅色配色方案（S1 霜雾浮白深钛墨 · Apple Grouped Frost），手机端与电脑端 1:1 统一呈现。",
      requirements: { paseo: ">=0.22.4" },
      build: [["npm", "ci", "--omit=dev"]],
    });
    expect(Object.keys(manifest).sort()).toEqual(["build", "description", "id", "name", "requirements"]);
  });

  it("package.json 零运行时依赖且开发依赖全部精确锁版本", () => {
    const pkg = readJson("package.json");
    const devDependencies = pkg.devDependencies as Record<string, string>;

    expect(pkg.dependencies ?? {}).toEqual({});
    expect(devDependencies).toEqual({
      "@getpaseo/plugin": "0.22.4",
      "@types/node": "24.19.4",
      typescript: "5.9.3",
      vitest: "4.1.12",
    });
    expect(Object.keys(pkg.optionalDependencies ?? {})).toEqual([]);
    expect(Object.keys(pkg.peerDependencies ?? {})).toEqual([]);
  });
});
