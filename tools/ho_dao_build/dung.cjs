#!/usr/bin/env node
// Build the standalone entry from the same patched source as V8.
// Only functions and state reachable from the Build entry points are bundled.
// Lifecycle and the host adapters below are supplied by the standalone entry.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const acorn = require('acorn');
const { analyze } = require('eslint-scope');

const root = path.resolve(__dirname, '../..');
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), 'utf8');
const source = read('mods', 'ho_tro_tan_thu_tm_v8', 'main.js');
const tree = acorn.parse(source, { ecmaVersion: 'latest', ranges: true });
const scopes = analyze(tree, { ecmaVersion: 2024, optimistic: true });
const core = scopes.scopes.find((scope) => scope.block.id?.name === 'HTT_CORE');
if (!core) throw new Error('Không tìm thấy HTT_CORE. Dựng V8 trước.');
const declarations = new Map(core.variables.map((variable) => [variable.name, variable.defs]));
const references = scopes.scopes.flatMap((scope) => scope.references)
  .sort((first, second) => first.identifier.start - second.identifier.start);

const host = new Set([
  // State, shell, and app scheduling.
  'ID', 'VER', 'CFG', 'TT', 'MOD', 'WIN', 'lsGet', 'lsSet', 'saveCfg', 'safe',
  'note', 'act', 'toast', 'feed', 'notify', 'autoBadge', 'autoSync', 'srcWarm',
  'scheduleCheck', 'moMuc', 'modTuDongKhac', 'vienSang', 'vdQuet',
  // Optional V8 features outside Build and targeted hunting.
  'banStart', 'banStep', 'tongStep', 'tongEncounter', 'tmBeQuan', 'cdStep',
  'cdEncounter', 'huyNapKiem', 'cnApi', 'khoaNhapTu7',
]);

const entries = [
  'HUY_KM_CSS', 'huyKmView', 'kmTuDong', 'khoaBuild', 'huyBuildGiu',
  'bvQuet', 'huyKhoaNhan', 'vdBat', 'vdBuildQuet', 'boDongBo', 'mauTaiRepo',
  'mauHopLe', 'mauCuHon', 'mauDung', 'huyNguonToiNoi', 'huyNoiSan', 'srcMap', 'huyMoNguon',
  'huyTraNguon', 'bindTips', 'nodeHits', 'huyLoTrinhHuong',
];
const selected = new Map();
function include(name) {
  if (host.has(name) || selected.has(name)) return;
  const defs = declarations.get(name);
  if (defs?.length !== 1 || !['Variable', 'FunctionName'].includes(defs[0].type)) {
    throw new Error('Không thể tách khai báo ' + name);
  }

  const { node, parent, type } = defs[0];
  selected.set(name, { node, prefix: type === 'Variable' ? parent.kind + ' ' : '' });
  let start = 0;
  let end = references.length;
  while (start < end) {
    const middle = Math.floor((start + end) / 2);
    if (references[middle].identifier.start < node.start) start = middle + 1;
    else end = middle;
  }
  for (let index = start; index < references.length; index++) {
    const { identifier, resolved } = references[index];
    if (identifier.end > node.end) break;
    if (resolved?.scope === core) include(resolved.name);
  }
}
for (const name of entries) include(name);

const code = [...new Map([...selected.values()].map((entry) => [entry.node, entry])).values()]
  .sort((first, second) => first.node.start - second.node.start)
  .map(({ node, prefix }) => prefix + source.slice(node.start, node.end) + (prefix ? ';' : ''));

const header = '// Hộ Đạo Build · dựng bằng tools/ho_dao_build/dung.cjs.\n';
const shell = read('tools', 'ho_dao_build', 'main.js');
const output = header + shell.replace('/* @BUILD_OWNERSHIP */', () => read('shared', 'build-ownership.js').trimEnd())
  .replace('/* @BUILD_CORE */', () => code.join('\n'));

const compiled = analyze(acorn.parse(output, { ecmaVersion: 'latest', ranges: true }), { ecmaVersion: 2024 });
const globals = new Set([
  'Array', 'Boolean', 'Date', 'Error', 'Infinity', 'JSON', 'Map', 'Math',
  'MutationObserver', 'NaN', 'Node', 'NodeFilter', 'Number', 'Object',
  'Promise', 'Proxy', 'RegExp', 'Set', 'String', 'Symbol', 'URL', 'WeakMap',
  'WeakSet', 'clearTimeout', 'console', 'document', 'fetch', 'getComputedStyle',
  'globalThis', 'innerHeight', 'innerWidth', 'isFinite', 'isNaN', 'localStorage',
  'matchMedia', 'navigator', 'parseFloat', 'performance', 'requestAnimationFrame',
  'requestIdleCallback', 'setInterval', 'setTimeout', 'structuredClone',
  'undefined', 'window',
]);
const missing = [...new Set(compiled.globalScope.through.map((ref) => ref.identifier.name))]
  .filter((name) => !globals.has(name));
if (missing.length) throw new Error('Tên chưa khai báo: ' + missing.sort().join(', '));

const target = path.join(root, 'mods', 'ho_dao_build', 'main.js');
const existing = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
const update = existing.indexOf('/*@CAP_NHAT');
const complete = output.trimEnd() + '\n' + (update === -1 ? '' : existing.slice(update));
if (process.argv.includes('--check')) {
  if (complete !== existing) throw new Error('Hộ Đạo Build cần dựng lại bằng tools/ho_dao_build/dung.cjs.');
} else {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, complete);
}
