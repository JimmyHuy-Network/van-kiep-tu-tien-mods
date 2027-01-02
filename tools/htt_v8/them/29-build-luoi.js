/* Tìm lưới chiến đấu trên bản sao. Chấp nhận lưới theo điểm toàn bộ, kể cả khi một bước trung gian yếu hơn. */
async function huyGiaiLuoiChien({nv, ct, K, tinh, diemChon, honHan, camMa, pin, fixed, templateIds,
  nhanh, tranh, baoTien, ms, thao, hat, hopHuong, seedPlan, mauHuyet = false, loi = new Set(), uuTienMa}) {
  const sim = structuredClone(nv), grid = sim.kinhMach;
  const old = grid.manh;
  const locked = new Set(fixed.map(p => p.item));
  const required = new Set(pin.map(p => p.item));
  const rot = [0, 1, 2, 3];
  const boNghich = new Set(), moi = new Set(), tried = new Set();
  const learned = new Set(grid.daLinhNgo || []);
  for (const p of old) sim.tuiDo[p.item] = Math.max(1, sim.tuiDo[p.item] || 0);
  grid.mastery = {};
  grid.manh = [];
  const allowed = id => {
    const it = ct.items.get(id);
    return it && sim.tuiDo[id] > 0 && id !== nv.natal?.item && K.laManh(it) &&
      (!camMa(id) || locked.has(id)) && !K.itemPlaceError(sim, it, id, -1);
  };
  const ids = [...new Set(templateIds || Object.keys(sim.tuiDo))].filter(allowed);
  const pool = [...new Set([...required, ...ids])].filter(allowed);
  // Tâm pháp tạo đường dẫn. Phẩm giúp sắp thứ tự thử khi hết thời gian, không cộng vào điểm.
  const priority = (a, b) => {
    const x = ct.items.get(a), y = ct.items.get(b);
    return Number(required.has(b)) - Number(required.has(a)) ||
      Number(loi.has(b)) - Number(loi.has(a)) ||
      Number(K.loaiManh(y) === 'tam_phap') - Number(K.loaiManh(x) === 'tam_phap') ||
      hopHuong(b) - hopHuong(a) || (y.pham_cap || 0) - (x.pham_cap || 0);
  };
  pool.sort(priority);
  for (const id of pool) if (!learned.has(id) && K.namLinhNgo(ct.items.get(id)) > 0) moi.add(id);
  for (const p of fixed) {
    if (!old.some(q => kmKhoaManh(q) === kmKhoaManh(p)) || !allowed(p.item) ||
        !K.validPlacements(sim, ct, p.item, rot).some(q => kmKhoaManh(q) === kmKhoaManh(p))) return null;
    grid.manh.push(p);
  }
  const start = performance.now();
  let slice = start, compute = 0, last = start, evaluations = 0;
  let usableSeed = false;
  const limit = () => usableSeed ? (nhanh ? 420 : 960) : (nhanh ? 1200 : 2800);
  const time = Math.min(ms, nhanh ? 550 : 1350);
  const elapsed = () => compute + performance.now() - slice;
  const expired = () => performance.now() - start >= time * 3 || elapsed() >= time || evaluations >= limit();
  const pause = async () => {
    const now = performance.now();
    if (now - slice < 12) return;
    compute += now - slice;
    if (now - last > 250) {
      last = now;
      baoTien('thử kinh lộ · ' + evaluations + ' cách');
    }
    await new Promise(resolve => setTimeout(resolve, 0));
    slice = performance.now();
  };
  const evaluate = id => {
    evaluations++;
    const sau = tinh(sim);
    if (!sau || sau.manh.length !== grid.manh.length || sau.manh.some(p => !p.thong)) return null;
    if (tranh && sau.diemNghich > 0) {
      if (id) boNghich.add(id);
      return null;
    }
    const d = diemChon(sau);
    if (d.hang < 0) return null;
    return {plan:grid.manh.slice(), sau, d, pin:grid.manh.filter(p => required.has(p.item)).length};
  };
  // Tự xếp bám build mục tiêu giữ món đã ghim. Mẫu thông thường và xếp tốt nhất đều so toàn lưới.
  const better = (a, b) => a && (!b || (a.pin === b.pin ? honHan(a.d, b.d) : a.pin > b.pin));
  const fixedPlan = grid.manh.slice();
  let best = evaluate();
  const consider = candidate => { if (better(candidate, best)) best = candidate; };
  function reconnect(plan) {
    grid.manh = plan.slice();
    while (grid.manh.length) {
      const km = tinh(sim);
      if (!km || km.manh.some((p, i) => !p.thong && locked.has(grid.manh[i].item))) break;
      const connected = grid.manh.filter((_, i) => km.manh[i]?.thong);
      if (connected.length === grid.manh.length) break;
      grid.manh = connected;
    }
    return grid.manh.slice();
  }
  const available = new Set(pool);
  const base = reconnect(old.filter(p => locked.has(p.item) || available.has(p.item)));
  consider(evaluate());
  if (seedPlan && fixed.every(p => seedPlan.some(q => kmKhoaManh(q) === kmKhoaManh(p)))) {
    grid.manh = fixedPlan.slice();
    for (const p of seedPlan) {
      if (locked.has(p.item)) continue;
      if (!available.has(p.item) || !allowed(p.item) ||
          !K.validPlacements(sim, ct, p.item, rot).some(q => kmKhoaManh(q) === kmKhoaManh(p))) break;
      grid.manh.push(p);
    }
    if (grid.manh.length === seedPlan.length) {
      grid.manh = seedPlan.slice();
      const candidate = evaluate();
      usableSeed = !!candidate && kmLuoi(candidate.plan) !== kmLuoi(base);
      consider(candidate);
    }
  }
  async function place(plan, id, samples) {
    grid.manh = plan;
    const all = K.validPlacements(sim, ct, id, rot);
    const candidates = samples && all.length > samples ? Array.from({length:samples},
      (_, i) => all[Math.floor(i * all.length / samples)]) : all;
    if (candidates === all) tried.add(id);
    let top = null;
    for (const q of candidates) {
      if (expired()) break;
      await pause();
      grid.manh = [...plan, q];
      const result = evaluate(id);
      consider(result);
      if (better(result, top)) top = result;
    }
    return top;
  }
  async function fill(plan, queue, bridges = 0, stop = expired, samples = 0) {
    grid.manh = plan;
    let current = evaluate(), hold = current;
    for (const id of queue) {
      if (stop()) break;
      await pause();
      if (plan.some(q => q.item === id)) continue;
      const candidate = await place(plan, id, samples);
      if (better(candidate, current) || candidate && bridges > 0 && K.loaiManh(ct.items.get(id)) === 'tam_phap') {
        if (!better(candidate, current)) bridges--;
        current = candidate;
        plan = candidate.plan;
        if (better(candidate, hold)) hold = candidate;
        consider(candidate);
      }
    }
    return hold?.plan || plan;
  }

  const phase = ratio => expired() || (usableSeed ? evaluations >= limit() * ratio : elapsed() >= time * ratio);
  // Mẫu có mảnh lõi cần thử cả vòng chiêu trước khi xét hết vị trí của từng món.
  // Vẫn so điểm toàn lưới, giữ khóa và không cộng điểm cho số ô đã lấp.
  if (mauHuyet && loi.size) {
    await fill(fixedPlan, pool, 1, () => phase(0.25), 3);
  }
  const coreCandidates = pool.filter(id => loi.has(id) && !base.some(p => p.item === id));
  const template = coreCandidates.length && safe(() => K.templateOf(ct, sim), null);
  if (template && typeof K.pieceCells === 'function') {
    // Thử vị trí mảnh lõi kể cả khi lưới cũ đã chật. Chỉ bỏ mảnh nằm
    // trên ô cần dùng, nối lại và thử lấp các chỗ trống trước khi so.
    const cells = p => K.pieceCells(template, p, ct.items.get(p.item)) || [];
    const coreStop = () => phase(uuTienMa ? 0.28 : 0.42);
    const occupied = new Map(base.flatMap(p => cells(p).map(cell => [cell, p])));
    for (const id of coreCandidates.slice(0, 6)) {
      if (coreStop()) break;
      grid.manh = fixedPlan;
      const choices = K.validPlacements(sim, ct, id, rot)
        .map(p => ({ p, removed: new Set(cells(p).map(cell => occupied.get(cell)).filter(Boolean)) }))
        .filter(({removed}) => ![...removed].some(p => required.has(p.item)))
        .sort((a, b) => a.removed.size - b.removed.size);
      let top = null;
      for (const {p, removed} of choices.slice(0, nhanh ? 12 : 30)) {
        if (coreStop()) break;
        await pause();
        grid.manh = reconnect([...base.filter(q => !removed.has(q)), p]);
        if (!grid.manh.includes(p)) continue;
        const candidate = evaluate(id);
        consider(candidate);
        if (better(candidate, top)) top = candidate;
      }
      if (top) await fill(top.plan, pool, 1, coreStop, 10);
    }
  }
  if (uuTienMa) {
    // Thử đủ loại chiêu nạp/đốt và một tâm pháp dẫn đường trước khi duyệt mọi thế đặt.
    // Các phương án này vẫn phải thắng bằng điểm lưới và giữ mảnh khóa như mọi lượt thử.
    const bridge = pool.find(id => K.loaiManh(ct.items.get(id)) === 'tam_phap');
    const tactics = pool.map(id => [id, uuTienMa(id)]).filter(([, value]) => value > 0)
      .sort(([, a], [, b]) => b - a).slice(0, 6).map(([id]) => id);
    const scout = [...new Set([...(bridge ? [bridge] : []), ...tactics])];
    await fill(best?.plan || base, scout, 1, () => phase(0.4), 12);
  }
  await fill(best?.plan || base, pool, 0, () => expired() || !nhanh && best?.plan.length > fixed.length && phase(0.52));
  if (!nhanh && !expired()) await fill(fixedPlan, pool, 2, () => phase(0.72));
  // Thử lại cùng món ở vị trí khác và thử tháo các mảnh kề nhau để đổi cả đường dẫn.
  // Thử các mảnh đang cản hoặc làm cầu trước. Giữ phương án tốt nhất của cả lần chạy.
  let seed = hat || 7;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const rounds = nhanh ? 1 : 3;
  for (let round = 0; round < rounds && best && !expired(); round++) {
    const before = best;
    for (const piece of before.plan) {
      if (expired()) break;
      await pause();
      if (locked.has(piece.item)) continue;
      const rest = before.plan.filter(p => p !== piece);
      const moved = await place(rest, piece.item);
      if (moved && kmLuoi(moved.plan) !== kmLuoi(before.plan)) consider(moved);
      const left = reconnect(rest);
      consider(evaluate());
      if (nhanh) continue;
      const nearby = before.plan.filter(p => p !== piece && !locked.has(p.item))
        .sort((a, b) => Math.hypot(a.x - piece.x, a.y - piece.y) - Math.hypot(b.x - piece.x, b.y - piece.y));
      if (thao > 1 && nearby.length) {
        const removed = new Set([piece, ...nearby.slice(round % nearby.length, round % nearby.length + thao - 1)]);
        const open = reconnect(before.plan.filter(p => !removed.has(p)));
        const missing = before.plan.filter(p => !open.includes(p)).map(p => p.item);
        const alternatives = pool.filter(id => !before.plan.some(p => p.item === id))
          .map(id => [id, random()]).sort((a, b) => a[1] - b[1]).slice(0, 5).map(([id]) => id);
        await fill(open, [...new Set([...alternatives.slice(0, 2), ...missing.sort(priority), ...alternatives])], 1);
      } else await fill(left, [piece.item, ...pool.slice(0, 5)]);
    }
    if (best === before && round > 0) break;
  }
  if (!expired() && best) await fill(best.plan, pool.filter(id => !tried.has(id)));
  // Nếu khóa làm mọi lưới thử bị nghịch, giữ nguyên lưới ban đầu để không xê dịch khóa.
  if (!best) return null;
  for (const p of best.plan) boNghich.delete(p.item);
  return {plan:best.plan, sau:best.sau, moi, boNghich,
    duLuot:pool.every(id => tried.has(id) || best.plan.some(p => p.item === id))};
}
