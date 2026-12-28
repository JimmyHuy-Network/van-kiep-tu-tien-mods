// Điều phối trong một lần tải game. Mỗi mod giữ cấu hình của mình.
function vkBuildOwnership(id) {
  const key = Symbol.for('vktt.build-ownership.v1');
  const state = globalThis[key] ||= {
    hosts: new Map(),
    jobs: new Map(),
    lockHooks: new WeakMap(),
    auto: null,
  };
  if (!state.hosts.has(id)) state.hosts.set(id, {});
  const host = state.hosts.get(id);
  const owner = () => state.hosts.has('ho_dao_build') ? 'ho_dao_build' : 'ho_tro_tan_thu_tm_v8';
  const canAuto = () => state.auto === null || state.auto === id;

  return {
    has: (modId) => state.hosts.has(modId),
    owner,
    stamp: owner,
    canBuild: () => owner() === id,
    setOpen: (open) => { host.open = open; },
    openOwner: () => state.hosts.get(owner())?.open?.(),
    setShopScan: (scan) => { host.scanShop = scan; },
    scanOwnerShop: () => state.hosts.get(owner())?.scanShop?.(),
    protect: (read) => { host.readProtected = read; },
    protectedIds: () => state.hosts.get(owner())?.readProtected?.() ?? new Set(),
    canAuto,
    claimAuto() {
      if (!canAuto()) return false;
      state.auto = id;
      return true;
    },
    ownsAuto: () => state.auto === id,
    releaseAuto() { if (state.auto === id) state.auto = null; },
    every(name, period, callback, firstDelay) {
      let job = state.jobs.get(name);
      if (!job) {
        job = new Map();
        state.jobs.set(name, job);
        const run = () => job.get(owner())?.();
        setInterval(run, period);
        if (firstDelay !== undefined) setTimeout(run, firstDelay);
      }
      job.set(id, callback);
    },
    watchLocks(game, observeAction) {
      host.observeLock = observeAction;
      const wrap = (name) => {
        let target = game;
        while (target && target !== Object.prototype && !Object.hasOwn(target, name)) {
          target = Object.getPrototypeOf(target);
        }
        if (!target || target === Object.prototype || typeof target[name] !== 'function') return false;
        let methods = state.lockHooks.get(target);
        if (!methods) {
          methods = new Map();
          state.lockHooks.set(target, methods);
        }
        const original = target[name];
        if (methods.get(name) === original) return true;
        const wrapped = function (...args) {
          const call = () => original.apply(this, args);
          const observe = state.hosts.get(owner())?.observeLock;
          return observe ? observe(call) : call();
        };
        target[name] = wrapped;
        methods.set(name, wrapped);
        return true;
      };
      const toggle = wrap('toggleItemLock');
      wrap('setLoadoutItemsLocked');
      return toggle;
    },
  };
}
