import type { ComponentPropsWithRef, ComponentType } from 'react';
import { themeTokenNames, type ThemeTokenName } from './token-names';

export const THEME_CONTRACT_VERSION = 1 as const;
export type ThemeMode = 'light' | 'dark';
export type ThemeTokens = Readonly<Record<ThemeTokenName, string>>;
export type ThemeButtonProps = ComponentPropsWithRef<'button'>;
export type ThemeMenuSurfaceProps = ComponentPropsWithRef<'div'>;

// Presentation slots preserve native semantics. The application keeps state,
// keyboard behavior, focus management, data fetching, and storage ownership.
export interface ThemeComponents {
  Button: ComponentType<ThemeButtonProps>;
  MenuSurface: ComponentType<ThemeMenuSurfaceProps>;
}

export interface ThemePlugin {
  contractVersion: typeof THEME_CONTRACT_VERSION;
  id: string;
  label: string;
  version: string;
  modes: Readonly<Record<ThemeMode, ThemeTokens>>;
  components: ThemeComponents;
  rootClasses?: Readonly<Record<ThemeMode, readonly string[]>>;
  highContrastClasses?: Readonly<Record<ThemeMode, readonly string[]>>;
  sources: readonly string[];
  implementation: 'compatibility' | 'tokens-and-react-adapters';
}

function isComponent(value: unknown): boolean {
  if (typeof value === 'function') return true;
  if (!value || typeof value !== 'object') return false;
  // React's public memo/forwardRef wrappers are tagged objects at runtime.
  // Accept their element-type tags without evaluating the component.
  const tag = (value as { $$typeof?: symbol }).$$typeof;
  return tag === Symbol.for('react.memo') || tag === Symbol.for('react.forward_ref');
}

export function defineThemePlugin<const T extends ThemePlugin>(plugin: T): T {
  if (plugin.contractVersion !== THEME_CONTRACT_VERSION) throw new Error('Unsupported theme contract version');
  if (!/^[a-z][a-z0-9-]*$/.test(plugin.id) || !plugin.label.trim()) throw new Error('Invalid theme identity');
  if (!/^\d+\.\d+\.\d+$/.test(plugin.version)) throw new Error('Theme version must use semantic versioning');
  for (const mode of ['light', 'dark'] as const) {
    for (const name of themeTokenNames) {
      if (typeof plugin.modes?.[mode]?.[name] !== 'string' || !plugin.modes[mode][name].trim()) {
        throw new Error(`Theme ${plugin.id} is missing ${mode} token ${name}`);
      }
    }
    Object.freeze(plugin.modes[mode]);
    for (const group of [plugin.rootClasses, plugin.highContrastClasses]) {
      for (const className of group?.[mode] ?? []) {
        if (!/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(className)) throw new Error('Invalid theme root class');
      }
      if (group) Object.freeze(group[mode]);
    }
  }
  if (!isComponent(plugin.components?.Button) || !isComponent(plugin.components?.MenuSurface)) {
    throw new Error('Theme must provide the Button and MenuSurface presentation slots');
  }
  Object.freeze(plugin.modes);
  Object.freeze(plugin.components);
  if (plugin.rootClasses) Object.freeze(plugin.rootClasses);
  if (plugin.highContrastClasses) Object.freeze(plugin.highContrastClasses);
  Object.freeze(plugin.sources);
  return Object.freeze(plugin);
}

export function createThemeRegistry<const T extends readonly ThemePlugin[]>(plugins: T) {
  const byId = new Map<string, ThemePlugin>();
  for (const plugin of plugins) {
    defineThemePlugin(plugin);
    if (byId.has(plugin.id)) throw new Error(`Duplicate theme: ${plugin.id}`);
    byId.set(plugin.id, plugin);
  }
  return Object.freeze({
    plugins: Object.freeze([...plugins]),
    has: (id: unknown): id is T[number]['id'] => typeof id === 'string' && byId.has(id),
    get: (id: string) => byId.get(id),
  });
}
