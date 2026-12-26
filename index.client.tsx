import type { PluginCleanup, PluginThemeContribution } from "@getpaseo/plugin";
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { APPLE_LIGHT_THEMES } from "./shared/themes";

/** 仅依赖官方 addTheme 注册能力，便于在单元测试中注入忠实的最小客户端替身。 */
export type ThemeRegistrar = Pick<PluginClientContext, "addTheme">;

/**
 * 通过官方 client.addTheme 注册全部主题，收集每一个 remover 并返回幂等释放函数。
 * 释放时后注册先释放；任一项同步抛错或异步拒绝都只影响它自己，其余注册项照常清理。
 */
export function registerAppleLightThemes(
  client: ThemeRegistrar,
  themes: readonly PluginThemeContribution[],
): () => void {
  const cleanups: PluginCleanup[] = [];
  for (const theme of themes) {
    cleanups.push(client.addTheme(theme));
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    for (const cleanup of cleanups.splice(0).reverse()) {
      try {
        const pending = cleanup();
        if (pending !== undefined) {
          void Promise.resolve(pending).catch(() => {});
        }
      } catch {
        // 异常隔离：单个 remover 失败不得阻断其它主题注册项的清理，也不得向宿主抛出。
      }
    }
  };
}

/** 纯客户端主题入口：零后台服务、零轮询、零宿主订阅。 */
export default function contribute(client: PluginClientContext): () => void {
  return registerAppleLightThemes(client, APPLE_LIGHT_THEMES);
}
