import { getThemePlugin, themeFamilies, themeLabels, themePlugins, themeRegistry, type ThemeFamily } from './registry';
import { themeTokenNames } from './token-names';
import type { ThemePlugin } from './contract';
export { themeFamilies, themeLabels };
export type { ThemeFamily };
export const appearances = ['auto', 'light', 'dark'] as const;
export type Appearance = (typeof appearances)[number];
export type ThemePreferences = { family: ThemeFamily; appearance: Appearance };

export function normalizePreferences(family: unknown, appearance: unknown): ThemePreferences {
  const normalizedAppearance = appearance === 'system' ? 'auto' : appearance;
  const legacyAppearance = family === 'light' || family === 'dark' ? family : 'auto';
  return {
    family: themeRegistry.has(family) ? family : 'oneui',
    appearance: appearances.includes(normalizedAppearance as Appearance)
      ? normalizedAppearance as Appearance : appearance ? 'auto' : legacyAppearance,
  };
}

export function readPreferences(): ThemePreferences {
  try {
    return normalizePreferences(localStorage.getItem('rudolph-theme'), localStorage.getItem('rudolph-appearance'));
  } catch {
    return normalizePreferences(null, null);
  }
}

export function savePreferences(preferences: ThemePreferences) {
  try {
    localStorage.setItem('rudolph-theme', preferences.family);
    localStorage.setItem('rudolph-appearance', preferences.appearance);
  } catch { /* The active theme remains usable when storage is unavailable. */ }
}

export function applyPreferences(preferences: ThemePreferences, prefersLight: boolean, forcedColors = false) {
  const mode = preferences.appearance === 'auto' ? (prefersLight ? 'light' : 'dark') : preferences.appearance;
  const plugin = getThemePlugin(preferences.family);
  // Remove only classes owned by a registered package, leaving application state
  // and other consumers' classes untouched when switching away from Momentum.
  for (const registered of themePlugins as readonly ThemePlugin[]) {
    for (const classes of [registered.rootClasses, registered.highContrastClasses]) {
      for (const name of [...(classes?.light ?? []), ...(classes?.dark ?? [])]) document.body.classList.remove(name);
    }
  }
  for (const name of [...document.body.classList]) {
    if (name.startsWith('theme-') || name.startsWith('mode-')) document.body.classList.remove(name);
  }
  document.body.classList.add(`theme-${preferences.family}`, `mode-${mode}`);
  const classes = forcedColors && plugin.highContrastClasses ? plugin.highContrastClasses : plugin.rootClasses;
  for (const name of classes?.[mode] ?? []) document.body.classList.add(name);
  for (const name of themeTokenNames) document.body.style.setProperty(name, plugin.modes[mode][name]);
  document.body.style.colorScheme = mode;
  document.body.dataset.themeFamily = preferences.family;
  document.body.dataset.appearancePreference = preferences.appearance;
  document.body.dataset.resolvedAppearance = mode;
  document.body.dataset.themeContract = String(plugin.contractVersion);
  document.body.dataset.themePluginVersion = plugin.version;
  document.body.dataset.themeContrast = forcedColors ? 'forced' : 'normal';
}

export function bootstrapTheme() {
  applyPreferences(readPreferences(), window.matchMedia('(prefers-color-scheme: light)').matches,
    window.matchMedia('(forced-colors: active)').matches);
}
