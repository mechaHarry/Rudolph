const assert = require('node:assert/strict');
const test = require('node:test');
const loadThemeModule = require('./load-theme.cjs');

test('React theme preferences preserve saved appearance migrations and tolerate unavailable storage', () => {
  const preferences = loadThemeModule('src/theme/preferences.ts', {
    localStorage: { getItem() { throw new Error('storage unavailable'); }, setItem() { throw new Error('storage unavailable'); } },
  });
  for (const [family, appearance, expectedFamily, expectedAppearance] of [
    ['glass', 'dark', 'glass', 'dark'],
    ['carbon', 'auto', 'carbon', 'auto'],
    ['light', null, 'oneui', 'light'],
    ['dark', null, 'oneui', 'dark'],
    ['system', null, 'oneui', 'auto'],
    ['material', 'system', 'material', 'auto'],
    ['invalid', 'invalid', 'oneui', 'auto'],
    ['dark', 'invalid', 'oneui', 'auto'],
  ]) {
    const actual = preferences.normalizePreferences(family, appearance);
    assert.equal(actual.family, expectedFamily);
    assert.equal(actual.appearance, expectedAppearance);
  }
  assert.equal(preferences.readPreferences().family, 'oneui');
  assert.equal(preferences.readPreferences().appearance, 'auto');
  assert.doesNotThrow(() => preferences.savePreferences({ family: 'glass', appearance: 'dark' }));
});

test('theme contract rejects incomplete packages and duplicate identities', () => {
  const { defineThemePlugin, createThemeRegistry } = loadThemeModule('src/theme/contract.ts');
  const modes = loadThemeModule('src/theme/plugins/oneui/tokens.ts').default;
  const plugin = { contractVersion: 1, id: 'fixture', label: 'Fixture', version: '1.0.0', modes,
    components: { Button() {}, MenuSurface() {} }, sources: [], implementation: 'compatibility' };
  assert.throws(() => defineThemePlugin({ ...plugin, contractVersion: 2 }), /Unsupported theme contract/);
  assert.throws(() => defineThemePlugin({ ...plugin, modes: { ...modes, light: { ...modes.light, '--text': '' } } }), /missing light token --text/);
  assert.throws(() => createThemeRegistry([plugin, { ...plugin }]), /Duplicate theme/);
  const React = require('react');
  assert.doesNotThrow(() => defineThemePlugin({ ...plugin,
    components: { Button: React.memo(() => null), MenuSurface: React.forwardRef(() => null) },
  }));
});

test('switching plugins clears vendor classes and tokens while preserving application state', () => {
  const names = new Set(['ready', 'unrelated-class']);
  const properties = new Map([['--application-owned', 'retained']]);
  const body = {
    classList: { [Symbol.iterator]: () => names.values(), add: (...values) => values.forEach(value => names.add(value)), remove: value => names.delete(value) },
    style: { setProperty: (name, value) => properties.set(name, value) },
    dataset: {},
  };
  const preferences = loadThemeModule('src/theme/preferences.ts', { document: { body } });
  preferences.applyPreferences({ family: 'webex', appearance: 'dark' }, false);
  assert.ok(names.has('mds-theme-stable-darkWebex'));
  assert.equal(properties.get('--text'), 'var(--mds-color-theme-text-primary-normal)');
  preferences.applyPreferences({ family: 'webex', appearance: 'light' }, true, true);
  assert.ok(names.has('mds-theme-stable-hcLightWebex'));
  assert.equal(names.has('mds-theme-stable-darkWebex'), false);
  preferences.applyPreferences({ family: 'glass', appearance: 'dark' }, false);
  assert.equal([...names].some(name => name.startsWith('mds-')), false);
  assert.ok(names.has('ready') && names.has('unrelated-class'));
  assert.equal(properties.get('--text'), '#f5f5f7');
  assert.equal(properties.get('--application-owned'), 'retained');
  assert.equal(body.style.colorScheme, 'dark');
});
