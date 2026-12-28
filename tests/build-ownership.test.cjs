const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const vm = require('node:vm');

const source = readFileSync(path.join(__dirname, '../shared/build-ownership.js'), 'utf8');
const BUILD = 'ho_dao_build', V8 = 'ho_tro_tan_thu_tm_v8';

function fixture() {
  const intervals = [], timeouts = [];
  const context = vm.createContext({
    setInterval(callback, delay) { intervals.push({callback, delay}); },
    setTimeout(callback, delay) { timeouts.push({callback, delay}); },
  });
  // Each ZIP creates its own client by evaluating an independent copy of the same source.
  const host = id => vm.runInContext('(() => {' + source + '\nreturn vkBuildOwnership(' + JSON.stringify(id) + ');})()', context);
  return {host, intervals, timeouts};
}

for (const first of [V8, BUILD]) {
  test('Build uses one shared scheduler and lock observer, first loaded ' + first, () => {
    const {host, intervals, timeouts} = fixture();
    const second = first === V8 ? BUILD : V8;
    const one = host(first);
    assert.equal(one.owner(), first);
    const calls = [];
    const game = new class {
      toggleItemLock(id) { calls.push('native:' + id); return 'toggle'; }
      setLoadoutItemsLocked(id) { calls.push('loadout:' + id); return 'loadout'; }
    };
    const register = (id, client) => {
      client.every('locks', 3000, () => calls.push('tick:' + id), 500);
      client.setOpen(() => calls.push('open:' + id));
      client.protect(() => new Set([id]));
      client.setShopScan(() => calls.push('shop:' + id));
      assert(client.watchLocks(game, call => {
        calls.push('observe:' + id);
        return call();
      }));
    };
    register(first, one);
    assert.equal(game.toggleItemLock('first'), 'toggle');
    const two = host(second);
    register(second, two);
    assert.equal(one.owner(), BUILD);
    assert.equal(two.owner(), BUILD);
    assert.equal(one.canBuild(), first === BUILD);
    assert.equal(two.canBuild(), second === BUILD);
    assert.deepEqual(intervals.map(job => job.delay), [3000]);
    assert.deepEqual(timeouts.map(job => job.delay), [500]);
    intervals[0].callback();
    timeouts[0].callback();
    one.openOwner();
    two.scanOwnerShop();
    assert.deepEqual([...one.protectedIds()], [BUILD]);
    assert.equal(game.toggleItemLock('second'), 'toggle');
    assert.equal(game.setLoadoutItemsLocked('second'), 'loadout');
    assert.deepEqual(calls, [
      'observe:' + first, 'native:first',
      'tick:' + BUILD, 'tick:' + BUILD, 'open:' + BUILD, 'shop:' + BUILD,
      'observe:' + BUILD, 'native:second', 'observe:' + BUILD, 'loadout:second',
    ]);
  });
}

test('Auto hunt has a single owner until the owner releases it', () => {
  const {host} = fixture();
  const legacy = host(V8), standalone = host(BUILD);
  assert(legacy.claimAuto());
  assert(!standalone.claimAuto());
  standalone.releaseAuto();
  assert(legacy.ownsAuto());
  legacy.releaseAuto();
  assert(standalone.claimAuto());
  assert(standalone.ownsAuto());
  assert(!legacy.canAuto());
  standalone.releaseAuto();
  assert(legacy.canAuto());
});
