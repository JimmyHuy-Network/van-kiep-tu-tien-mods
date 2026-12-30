/* Huyết tu (school.ma_huyet), theo core/combat/blood, bloodSeed và demonBattle:
   - Tà tu đánh trúng bằng chiêu ma thì hút máu. Máu hút tràn quá khí huyết tối đa thành huyết nguyên; trần 10%, tâm pháp huyet_nang nâng lên 20 / 30 / 40%.
   - Có Huyết hải thì ma công gieo Huyết chủng. Đầu lượt, chủng rót huyết nguyên cho người gieo. Đủ chủng hoặc tầng xuất huyết thì dùng được chiêu nổ.
   - Chiêu nạp tăng ma niệm, chiêu đốt cần đủ ma niệm và uy cao hơn. Ma niệm vượt trần khống ma (controlCap) thì mỗi lượt có thể mất kiểm soát.
   Nhóm chức năng đọc từ dữ liệu món của game, không ghi cứng tên món. */
const HUY_HUYET_NHOM = {
  tran: ['Tâm pháp Huyết hải · gieo Huyết chủng và tăng trần huyết nguyên', i => i.bi_dong_phai?.includes('huyet_nang')],
  chong: ['Chiêu chồng xuất huyết', i => i.chieu?.effects?.some(e => e.kind === 'bleed')],
  no: ['Chiêu nổ xuất huyết', i => i.chieu?.consume?.status === 'bleed'],
  nap: ['Chiêu nạp ma niệm', i => i.chieu?.nap > 0],
  dot: ['Chiêu đốt ma niệm', i => i.chieu?.dot > 0],
  tieu: ['Món tiêu huyết nguyên', i => i.chieu?.huyet_nguyen > 0 || i.net?.some(n => n.base === 'essence')],
};
const HUY_HUYET_CACHE = new WeakMap();
function huyHuyetMon(ctx) {
  const bank = ctx.content.items;
  let cache = HUY_HUYET_CACHE.get(bank);
  if (cache?.size === bank.size) return cache.nhom;
  const K = C('character/kinh_mach'), nhom = Object.fromEntries(Object.keys(HUY_HUYET_NHOM).map(k => [k, []]));
  for (const i of bank.values()) {
    if (!(i.tag || []).some(t => t === 'huyet' || t === 'ma') || !K.laManh(i)) continue;
    for (const [k, [, hop]] of Object.entries(HUY_HUYET_NHOM)) if (hop(i)) nhom[k].push(i.id);
  }
  cache = { size: bank.size, nhom };
  HUY_HUYET_CACHE.set(bank, cache);
  return nhom;
}

/* Ma niệm của nhân vật với một lưới, đọc bằng hàm game. nap, dot: ma niệm mỗi lượt nếu chiêu nào hồi xong cũng dùng ngay. */
function huyMaNiem(ctx, nv, km) {
  const P = C('character/path'), auto = C('combat/autoCombat');
  const nhip = auto.frequency || auto.__modPrivate?.frequency || auto.tanSuat;
  const M = Math.max(0, Number(nv.chiSo?.tam_ma) || 0), ta = P.pathOf(nv) === 'ta', cap = P.controlCap(nv, ctx.content, km);
  const tong = khoa => (km.chieu || []).reduce((n, c) => n + (c[khoa] || 0) * nhip(c.hoi || 0), 0);
  const vuot = Math.max(0, M - cap);
  return { ta, M, cap, vuot, mat: C('combat/demonBattle').loseControlChance({ path: ta ? 'ta' : 'chinh', value: M, cap }), nap: tong('nap'), dot: tong('dot'), dotIt: Math.min(...(km.chieu || []).map(c => c.dot || Infinity)) };
}

function huyKiemHuyet(ctx, nv, km) {
  const ct = ctx.content, K = C('character/kinh_mach'), actual = ctx.run.nhanVat;
  const result = km || K.tinhKinhMach(nv, ct), ma = huyMaNiem(ctx, nv, result);
  const thong = new Set((result.manh || []).filter(m => m?.thong).map(m => m.item?.id || m.item));
  const gan = new Set((actual.kinhMach?.manh || []).map(m => m.item));
  const dungDuoc = id => (K.canhGioiDungManh(ct.items.get(id)) ?? 0) <= nv.canhGioi;
  const requirements = [], external = [];
  for (const [k, all] of Object.entries(huyHuyetMon(ctx))) {
    const ids = all.filter(dungDuoc);
    if (!ids.length) continue;
    // Chính đạo không dùng được chiêu nạp, đốt. Đang vượt trần thì nạp thêm chỉ hại.
    if ((k === 'nap' || k === 'dot') && !ma.ta) continue;
    if (k === 'nap' && ma.vuot > 0) continue;
    const loi = k === 'tran' ? kq => C('character/schoolPassive').bloodFocus?.(kq.schoolPassive) > 0 &&
      kq.chieu.some(c => c.sows && c.phi <= kq.linhLucToiDa) : null;
    requirements.push({ nhom: k, thay: true, loi, hoatDong:loi ? loi(result) : undefined, label: HUY_HUYET_NHOM[k][0], ids,
      active: ids.filter(id => thong.has(id)), owned: ids.filter(id => actual.tuiDo?.[id] > 0 || gan.has(id)) });
  }
  const missing = requirements.filter(r => !r.active.length), ok = !missing.length;
  if (!ma.ta) external.push('Đang là chính đạo: chưa hút máu, chưa dùng được chiêu nạp và đốt ma niệm. Cần ít nhất 1/3 số ô là món tà trong ' + num(C('character/path').pathShiftYears(nv)) + ' năm để nhập ma đạo.');
  else external.push(...huyMaNiemTxt(ma));
  if (!km) {
    const setup = C('combat/setup'), blood = C('combat/blood');
    const unit = safe(() => (setup.createPlayerSide || setup.taoBenTa)(nv, ct), null);
    if (unit) external.push(blood.bloodBranch(unit) ? 'Huyết nguyên giữ được tối đa ' + num(blood.essenceCap(unit)) + ' (' +
      Math.round(blood.essenceCap(unit) / Math.max(1, unit.khiHuyetToiDa) * 100) + '% khí huyết).' : 'Chưa có món nào kích hoạt huyết nguyên.');
  }
  const uniq = f => [...new Set(requirements.flatMap(r => r[f]))];
  return { known: true, ok, ready: ok && ma.ta && !ma.mat ? null : false, ids: uniq('ids'), owned: uniq('owned'), active: uniq('active'), requirements, missing, external, ma,
    text: ok ? 'Đủ vòng Huyết tu: ' + requirements.map(r => r.label.toLowerCase()).join(', ') + '.' : 'Vòng Huyết tu còn thiếu: ' + missing.map(r => r.label.toLowerCase()).join(', ') + '.' };
}
function huyMaNiemTxt(ma) {
  const out = ['Ma niệm ' + num(ma.M, 1) + ' trên trần khống ma ' + num(ma.cap, 1) + (ma.mat ? '. Đang vượt trần, mỗi lượt ' + Math.round(ma.mat * 100) + '% mất kiểm soát.' : '.')];
  if (ma.nap || ma.dot) out.push('Mỗi lượt trung bình nạp ' + num(ma.nap, 1) + ', đốt ' + num(ma.dot, 1) + ' ma niệm.');
  if (ma.mat && !ma.dot) out.push('Chưa có chiêu đốt nên ma niệm không giảm. Gắn một chiêu đốt trước khi đánh.');
  else if (ma.ta && ma.dot && ma.M < ma.dotIt && !ma.nap) out.push('Ma niệm chưa đủ cho chiêu đốt và chưa có chiêu nạp.');
  else if (ma.ta && !ma.mat && ma.nap > ma.dot && ma.M > ma.cap * 0.8) out.push('Sắp chạm trần mà nạp nhiều hơn đốt. Dùng chiêu đốt trước.');
  return out;
}
