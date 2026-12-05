const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

// Test real TypeScript modules without adding a second test runner. Styles are
// verified separately; importing them here must not require a browser DOM.
module.exports = function loadThemeModule(relativeFile, globals = {}) {
  const cache = new Map();
  function load(file) {
    if (file.endsWith('.css')) return {};
    const resolved = [file, `${file}.ts`, `${file}.tsx`, path.join(file, 'index.ts')]
      .find(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
    if (!resolved) throw new Error(`Missing test module: ${file}`);
    if (cache.has(resolved)) return cache.get(resolved).exports;
    const module = { exports: {} };
    cache.set(resolved, module);
    const requireModule = name => name.endsWith('.css') ? {} : name.startsWith('.')
      ? load(path.resolve(path.dirname(resolved), name)) : require(name);
    const source = ts.transpileModule(fs.readFileSync(resolved, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    vm.runInNewContext(source, { module, exports: module.exports, require: requireModule, console, ...globals }, { filename: resolved });
    return module.exports;
  }
  return load(path.resolve(__dirname, '..', relativeFile));
};
