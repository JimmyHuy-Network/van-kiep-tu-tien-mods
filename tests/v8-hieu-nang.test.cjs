// Bộ lọc thay đổi DOM: mod vẽ màn của mình thì không được kéo theo lượt quét cả trang.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = readFileSync(path.join(__dirname, '..', 'tools/htt_v8/them/12-dom-game.js'), 'utf8');
const {huyDomGame} = vm.runInNewContext(source + ';({huyDomGame})', {});
// Phần tử giả: mod = true khi nằm trong màn của mod.
const node = (mod, nodeType = 1) => nodeType === 1 ? {nodeType, closest:() => mod ? {} : null} : {nodeType, parentElement:mod === null ? null : node(mod)};
const record = (target, addedNodes = [], removedNodes = []) => ({target, addedNodes, removedNodes});

test('Bỏ qua thay đổi bên trong màn của mod', () => {
  assert.equal(huyDomGame([record(node(true), [node(true), node(false)], [node(null, 3)])]), false);
});
test('Bỏ qua lúc mod gắn hoặc gỡ màn của mình khỏi trang game', () => {
  assert.equal(huyDomGame([record(node(false), [node(true)]), record(node(false), [], [node(true)])]), false);
});
test('Nhận thay đổi của game dù đi kèm thay đổi của mod', () => {
  assert.equal(huyDomGame([record(node(true), [node(true)]), record(node(false), [node(true), node(false)])]), true);
});
test('Nhận chữ của game vừa thêm hoặc đã gỡ rời', () => {
  assert.equal(huyDomGame([record(node(false), [node(false, 3)])]), true);
  assert.equal(huyDomGame([record(node(false), [], [node(null, 3)])]), true);
});
test('Bỏ qua ô chữ game hiện rồi gỡ khi rê chuột qua món', () => {
  const tip = {nodeType:1, closest:selector => selector.split(',').includes('.ui-hover-tip') ? {} : null};
  assert.equal(huyDomGame([record(node(false), [tip]), record(node(false), [], [tip])]), false);
});
