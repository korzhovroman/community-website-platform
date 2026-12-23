import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';

export function loadServer(file, mocks = {}) {
  const cache = new Map();
  function load(path) {
    if (cache.has(path.href)) return cache.get(path.href);
    const require = createRequire(path), loaded = { exports: {} };
    cache.set(path.href, loaded.exports);
    const code = ts.transpileModule(readFileSync(path, 'utf8'), { fileName: path.pathname, compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
    new Function('require', 'module', 'exports', code)(name => {
      if (Object.hasOwn(mocks, name)) return mocks[name];
      if (name === 'server-only') return {};
      if (!name.startsWith('.')) return require(name);
      const target = ['.ts', '.tsx'].map(ext => new URL(name + ext, path)).find(existsSync);
      if (!target) throw new Error('Cannot resolve ' + name);
      return load(target);
    }, loaded, loaded.exports);
    cache.set(path.href, loaded.exports); return loaded.exports;
  }
  return load(file);
}
