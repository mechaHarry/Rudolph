import { createThemeRegistry, defineThemePlugin } from './contract';
import { defaultThemeComponents } from './components';
import oneuiModes from './plugins/oneui/tokens';
import glassModes from './plugins/glass/tokens';
import fluentModes from './plugins/fluent/tokens';
import materialModes from './plugins/material/tokens';
import carbonModes from './plugins/carbon/tokens';
import momentum from './plugins/momentum';
import './plugins/oneui/styles.css';
import './plugins/glass/styles.css';
import './plugins/fluent/styles.css';
import './plugins/material/styles.css';
import './plugins/carbon/styles.css';

// These five adapters retain the existing visuals. Replacement vendor component
// suites are candidates in docs/react-component-candidates.md, not dependencies.
export const themeRegistry = createThemeRegistry([
  defineThemePlugin({ contractVersion: 1, id: 'oneui', label: 'Samsung OneUI', version: '1.0.0', modes: oneuiModes,
    components: defaultThemeComponents, sources: ['https://design.samsung.com/one-ui/'], implementation: 'compatibility' }),
  defineThemePlugin({ contractVersion: 1, id: 'glass', label: 'Apple Liquid Glass', version: '1.0.0', modes: glassModes,
    components: defaultThemeComponents, sources: ['https://developer.apple.com/design/human-interface-guidelines/materials'], implementation: 'compatibility' }),
  momentum,
  defineThemePlugin({ contractVersion: 1, id: 'fluent', label: 'Windows Fluent', version: '1.0.0', modes: fluentModes,
    components: defaultThemeComponents, sources: ['https://fluent2.microsoft.design/'], implementation: 'compatibility' }),
  defineThemePlugin({ contractVersion: 1, id: 'material', label: 'Google Material', version: '1.0.0', modes: materialModes,
    components: defaultThemeComponents, sources: ['https://m3.material.io/'], implementation: 'compatibility' }),
  defineThemePlugin({ contractVersion: 1, id: 'carbon', label: 'IBM Carbon', version: '1.0.0', modes: carbonModes,
    components: defaultThemeComponents, sources: ['https://carbondesignsystem.com/'], implementation: 'compatibility' }),
] as const);

export const themePlugins = themeRegistry.plugins;
export type ThemeFamily = (typeof themePlugins)[number]['id'];
export const themeFamilies = themePlugins.map(plugin => plugin.id);
export const themeLabels = Object.fromEntries(themePlugins.map(plugin => [plugin.id, plugin.label])) as Record<ThemeFamily, string>;
export function getThemePlugin(id: ThemeFamily) { return themeRegistry.get(id)!; }
