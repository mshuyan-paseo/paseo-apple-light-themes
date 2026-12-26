import type { PluginCleanup, PluginThemeContribution } from "@getpaseo/plugin";
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { describe, expect, it, vi } from "vitest";
import contribute, { registerAppleLightThemes } from "../index.client";
import { APPLE_GROUPED_FROST_THEME, APPLE_LIGHT_THEMES } from "../shared/themes";

type Registrar = Parameters<typeof registerAppleLightThemes>[0];

function syntheticTheme(id: string): PluginThemeContribution {
  return {
    id,
    name: `Synthetic ${id}`,
    appearance: "light",
    colors: { ...APPLE_GROUPED_FROST_THEME.colors },
  };
}

describe("R176 官方 client.addTheme 注册与安全释放", () => {
  it("默认入口把 APPLE_LIGHT_THEMES 的每个主题恰好注册一次并返回释放函数", () => {
    const cleanup = vi.fn();
    const addTheme = vi.fn((_theme: PluginThemeContribution): PluginCleanup => cleanup);
    const client = { addTheme } as unknown as PluginClientContext;

    const release = contribute(client);

    expect(addTheme).toHaveBeenCalledTimes(APPLE_LIGHT_THEMES.length);
    expect(addTheme.mock.calls[0]?.[0]).toBe(APPLE_GROUPED_FROST_THEME);
    expect(addTheme.mock.calls[0]?.[0]).toBe(APPLE_LIGHT_THEMES[0]);
    expect(typeof release).toBe("function");
    expect(cleanup).not.toHaveBeenCalled();
  });

  it("返回释放函数并在首次调用时清理全部注册项（后注册先释放）", () => {
    const released: string[] = [];
    const themes = [syntheticTheme("t1"), syntheticTheme("t2"), syntheticTheme("t3")];
    const addTheme = vi.fn(
      (theme: PluginThemeContribution): PluginCleanup =>
        () => {
          released.push(theme.id);
        },
    );
    const client = { addTheme } as unknown as Registrar;

    const release = registerAppleLightThemes(client, themes);

    expect(addTheme).toHaveBeenCalledTimes(3);
    expect(released).toEqual([]);
    release();
    expect(released).toEqual(["t3", "t2", "t1"]);
  });

  it("释放函数幂等：重复调用不会二次清理任何注册项", () => {
    const cleanups = [vi.fn(), vi.fn(), vi.fn()];
    let index = 0;
    const addTheme = vi.fn((): PluginCleanup => cleanups[index++]!);
    const client = { addTheme } as unknown as Registrar;
    const release = registerAppleLightThemes(client, [
      syntheticTheme("a"),
      syntheticTheme("b"),
      syntheticTheme("c"),
    ]);

    release();
    release();
    release();

    for (const cleanup of cleanups) {
      expect(cleanup).toHaveBeenCalledTimes(1);
    }
  });

  it("异常隔离：某个 cleanup 抛错不阻断其余 cleanup，且 release 自身不抛出", () => {
    const calls: string[] = [];
    const addTheme = vi.fn(
      (theme: PluginThemeContribution): PluginCleanup =>
        () => {
          calls.push(theme.id);
          if (theme.id === "t2") throw new Error("sync cleanup failed");
        },
    );
    const client = { addTheme } as unknown as Registrar;
    const release = registerAppleLightThemes(client, [
      syntheticTheme("t1"),
      syntheticTheme("t2"),
      syntheticTheme("t3"),
    ]);

    expect(() => release()).not.toThrow();
    expect(calls).toEqual(["t3", "t2", "t1"]);
    expect(() => release()).not.toThrow();
    expect(calls).toEqual(["t3", "t2", "t1"]);
  });

  it("异步 cleanup 拒绝被安全隔离，不阻断其余清理且不产生未处理拒绝", async () => {
    const calls: string[] = [];
    const unhandled: unknown[] = [];
    const onUnhandled = (reason: unknown): void => {
      unhandled.push(reason);
    };
    process.on("unhandledRejection", onUnhandled);
    try {
      const addTheme = vi.fn((theme: PluginThemeContribution): PluginCleanup => {
        if (theme.id === "t2") {
          return async () => {
            calls.push("t2");
            throw new Error("async cleanup failed");
          };
        }
        return () => {
          calls.push(theme.id);
        };
      });
      const client = { addTheme } as unknown as Registrar;
      const release = registerAppleLightThemes(client, [
        syntheticTheme("t1"),
        syntheticTheme("t2"),
        syntheticTheme("t3"),
      ]);

      expect(() => release()).not.toThrow();
      expect(calls).toEqual(["t3", "t2", "t1"]);
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      expect(unhandled).toEqual([]);
      release();
      expect(calls).toEqual(["t3", "t2", "t1"]);
    } finally {
      process.off("unhandledRejection", onUnhandled);
    }
  });

  it("重入安全：cleanup 内部再次调用 release 不会递归重复清理", () => {
    const calls: string[] = [];
    let release: () => void = () => {};
    const addTheme = vi.fn(
      (theme: PluginThemeContribution): PluginCleanup =>
        () => {
          calls.push(theme.id);
          if (theme.id === "t1") release();
        },
    );
    const client = { addTheme } as unknown as Registrar;
    release = registerAppleLightThemes(client, [syntheticTheme("t1"), syntheticTheme("t2")]);

    expect(() => release()).not.toThrow();
    expect(calls).toEqual(["t2", "t1"]);
  });
});
