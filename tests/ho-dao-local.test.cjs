const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const root = path.resolve(__dirname, '..');
const id = 'he_thong_ho_dao';
const sourceFile = name => path.join(root, 'mods', id, name);
const read = name => readFileSync(sourceFile(name), 'utf8');

test('Hộ Đạo đăng ký riêng và metadata gói khớp mã nguồn', () => {
  const manifest = read('mod.yaml');
  const version = manifest.match(/^version: (.+)$/m)[1];
  const source = read('main.js').split('/*@CAP_NHAT')[0];
  const window = {};
  runInNewContext(source, { window });
  assert.equal(window.tuTienMods.length, 1);
  const mod = window.tuTienMods[0];
  assert.equal(mod.id, id);
  assert.equal(mod.name, 'Hệ Thống Hộ Đạo');
  assert.equal(mod.version, version);
  assert.equal(mod.apiVersion, 1);
  const meta = JSON.parse(readFileSync(path.join(root, 'versions.json'), 'utf8')).mods[id];
  assert.equal(meta.version, version);
  assert.equal(meta.zip, 'dist/he_thong_ho_dao.zip');
  for (const name of ['main.js', 'mod.yaml']) {
    assert.equal(createHash('sha256').update(readFileSync(sourceFile(name))).digest('hex'), meta.files[name]);
  }
});
