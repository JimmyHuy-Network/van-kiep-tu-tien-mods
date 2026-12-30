/* Hướng tu của từng bộ kinh mạch. Chỉ có MỘT nơi lưu: CFG.kmMauBo[khóa bộ] = 'auto' | 'phai:<phái>' | 'combo:<id>', chọn ở khung Build mẫu.
   Tự xếp, Build mục tiêu, Theo build mẫu, Lộ trình và đề xuất bán đều đọc qua huyHuongBo(), không tự suy hướng riêng. */

// Tắt "Hướng tu riêng cho từng bộ" thì mọi bộ dùng chung một lựa chọn.
function huyKhoaBo(bo) { return CFG.kmBoRieng === false ? 'chung' : String(Number.isInteger(bo) ? bo : 0); }

/* Bản tới 8.12.10 còn ô "Đường tu" riêng (kmDuong, kmBoHuong[].duong) nên có thể khác Build mẫu. Dời một lần vào Build mẫu.
   Bộ nào đã chọn ở Build mẫu thì giữ lựa chọn đó. */
function huyGopDuongCu(mau, directions, shared, act) {
  const out = { ...mau };
  const dat = (key, duong) => { if (duong && (out[key] || 'auto') === 'auto') out[key] = 'phai:' + String(duong).replace(/^school\./, ''); };
  (directions || []).forEach((duong, i) => dat(String(i), duong));
  if (CFG.kmBoRieng === false && !out.chung) {
    if (out[act] && out[act] !== 'auto') out.chung = out[act];
    dat('chung', shared);
  }
  return out;
}
function huyChuyenDuongCu() {
  const boards = Array.isArray(CFG.kmBoHuong) ? CFG.kmBoHuong : [];
  const thieuChung = CFG.kmBoRieng === false && !CFG.kmMauBo?.chung;
  if (!CFG.kmDuong && !thieuChung && !boards.some(h => h?.duong)) return;
  const act = Number.isInteger(CFG.kmBoAct) ? CFG.kmBoAct : boAct(runNow()?.nhanVat);
  const directions = boards.map(h => h?.duong || null);
  if (CFG.kmBoRieng !== false && CFG.kmDuong) directions[act] = CFG.kmDuong;
  CFG.kmMauBo = huyGopDuongCu(CFG.kmMauBo, directions, CFG.kmDuong, act);
  if (thieuChung) CFG.kmMauBo.chung ||= 'auto';
  for (const h of boards) if (h) delete h.duong;
  delete CFG.kmDuong;
  saveCfg();
}

/* Phái tà chiếm nhiều ô kinh mạch nhất, theo hàm của game (core/character/path.gridPathInfo). Game 0.3.4 không còn cho biết phái của người chơi:
   styleOf chỉ trả 'ma' cho mọi tà tu và 'tan_tu' cho mọi người chính đạo. */
function huyPhaiTaTrenLuoi(ctx, bo) {
  const nv = ctx.run.nhanVat;
  return safe(() => {
    const act = boAct(nv);
    const other = CFG.kmBoRieng !== false && Number.isInteger(bo) && bo !== act ? boDs(nv)[bo] : null;
    const player = other ? { ...nv, kinhMach: { ...nv.kinhMach, manh: other.pieces || other.manh || [] } } : nv;
    const km = C('character/kinh_mach').tinhKinhMach(player, ctx.content);
    const school = fn('character/path', 'gridPathInfo')(km).school;
    // Game gọi chung nhánh Huyết là "ma". Nhận ra Huyết hải hoặc vòng
    // chiêu tiêu huyết nguyên và Huyết bạo kể cả khi tâm pháp đã bị tháo.
    const blood = school === 'ma' && km.chieu.some(c => c.sows) &&
      (C('character/schoolPassive').bloodFocus?.(km.schoolPassive) > 0 ||
        (km.chieu.some(c => c.essenceCost) && km.chieu.some(c => c.consume?.status === 'bleed' && c.consume.hpPct)));
    return blood ? 'ma_huyet' : school || null;
  }, null);
}
/* Tự nhận: phái của tông. Tà tu ở tông không theo tà đạo, hoặc chưa vào tông, thì theo phái tà đang chiếm nhiều ô nhất.
   Phái của tông và phái trên lưới ghép thành một combo có sẵn thì dùng combo đó. */
function huyHuongTuNhan(ctx, bo) {
  const coMau = k => !!BUILD_MAU.mau[k], laTa = k => ctx.content.schools?.get('school.' + k)?.duong === 'ta';
  const tong = safe(() => rrTm(ctx.run).phai, null) || '';
  const theoTong = { k: tong, tu: 'theo phái của tông', combo: null };
  if ((ctx.run.nhanVat.path || 'chinh') !== 'ta') return tong ? theoTong : null;
  const luoi = huyPhaiTaTrenLuoi(ctx, bo) || 'ma';
  if (!laTa(tong)) return { k: luoi, tu: 'theo phái tà nhiều nhất trong kinh mạch', combo: null };
  if (tong === 'ma' && luoi === 'ma_huyet')
    return { k: luoi, tu: 'theo cơ chế Huyết tu đang Thông trong kinh mạch', combo: null };
  const combo = Object.values(BUILD_MAU.combos || {}).find(c => c.huong && ((c.phai === luoi && c.huong === tong) || (c.huong === luoi && c.phai === tong)));
  if (combo) return { k: luoi, tu: 'theo phái trong kinh mạch và phái của tông', combo };
  return coMau(tong) || !coMau(luoi) ? theoTong : { k: luoi, tu: 'theo phái tà nhiều nhất trong kinh mạch', combo: null };
}
/* k: mã phái ('*' = combo chung mà chưa biết phái), tu: vì sao chọn hướng này, combo: dữ liệu combo hoặc null. null = chưa xác định được. */
function mauPhai(ctx, bo) {
  const chon = mauChonBo(bo);
  if (chon.startsWith('phai:')) return { k: chon.slice(5), tu: 'bạn chọn', combo: null };
  const combo = chon.startsWith('combo:') ? BUILD_MAU.combos?.[chon.slice(6)] : null;
  if (combo?.phai === '*') {
    const nen = huyHuongTuNhan(ctx, bo)?.k;
    return { k: nen || '*', tu: 'bạn chọn' + (nen ? ', món còn lại theo ' + huyTenHuong(ctx, nen) : ''), combo };
  }
  if (combo) return { k: combo.phai, tu: 'bạn chọn', combo };
  const tuNhan = huyHuongTuNhan(ctx, bo);
  return chon.startsWith('combo:') && tuNhan ? { ...tuNhan, tu: tuNhan.tu + '; combo đã chọn không có trong dữ liệu mẫu này' } : tuNhan;
}

/* Từ game 0.3.4, tinhKinhMach trả về cả món trong manh[].item, không chỉ mã. Đọc nhầm thành mã thì điểm hướng tu và điểm bám mẫu luôn bằng 0. */
function huyMaManh(m) { return m?.item?.id || m?.item; }

/* Hướng của một bộ, kèm cách nhận món đúng hướng.
   diem(id): 1 nếu món thuộc phái (nhãn, hệ hoặc loại đồng hành mà game ghi cho phái), cộng 1 nếu là món lõi của combo đã chọn.
   Combo chung chỉ có vài món lõi, phần còn lại lấy theo phái nền, nên món lõi được cộng 2 để luôn đứng trước món của phái nền. */
function huyHuongBo(ctx, bo = boAct(ctx.run.nhanVat)) {
  const p = safe(() => mauPhai(ctx, bo), null);
  const k = p?.k || '', combo = p?.combo || null;
  const phai = ctx.content.schools?.get('school.' + k) || null;
  const tag = new Set(phai?.loc?.tag || []), he = new Set(phai?.loc?.he || []);
  const linh = new Set(k === 'trung' ? ['trung'] : phai && !phai.loc ? phai.ngu_linh || [] : []);
  const loi = new Set(Object.values(combo?.giaiDoan || {}).flatMap(g => (g.core || []).map(([id]) => id)));
  const nho = new Map(), diemLoi = combo?.phai === '*' ? 2 : 1;
  const diem = id => {
    if (!nho.has(id)) {
      const it = ctx.content.items.get(id);
      const dung = !!it && ((it.tag || []).some(t => tag.has(t)) || (it.he || []).some(h => he.has(h)) || linh.has(it.ngu_linh?.loai));
      nho.set(id, Number(dung) + (loi.has(id) ? diemLoi : 0));
    }
    return nho.get(id);
  };
  const ten = combo ? combo.ten : k ? huyTenHuong(ctx, k) : '';
  return { bo, k, combo, ten, tu: p?.tu || '', khoa: k + '|' + (combo?.id || ''), ta: phai?.duong === 'ta', biet: !!(tag.size || he.size || linh.size || loi.size), diem };
}
function huyDuongCuaBo(ctx, bo) { return huyHuongBo(ctx, bo).k; }
function huyHuongTxt(h) { return h.ten ? h.ten + ' (' + h.tu + ')' : 'chưa xác định, chấm điểm chung'; }

/* Build mục tiêu lập cho hướng nào chỉ dùng cho hướng đó. Đổi hướng thì cất bản cũ sang một bên; đổi lại đúng hướng cũ thì lấy ra dùng tiếp. */
function huyDoiBuildTheoHuong(ctx, bo, cu, moi) {
  const chung = CFG.kmBoRieng === false, dangDung = chung || bo === boAct(ctx.run.nhanVat);
  if (!CFG.kmBuildBo || typeof CFG.kmBuildBo !== 'object') CFG.kmBuildBo = {};
  const key = huyKhoaBo(bo), cat = CFG.kmBuildCat ||= {};
  const build = dangDung ? CFG.kmBuild : CFG.kmBuildBo[bo];
  const lai = cat[key]?.huong === moi && huyBuildHopLe(cat[key], ctx.run, seedKey(), chung ? null : bo) ? cat[key] : null;
  if (build) cat[key] = { ...build, huong: cu };
  else if (lai) delete cat[key];
  if (dangDung) CFG.kmBuild = lai;
  if (!chung) CFG.kmBuildBo[bo] = lai;
  HUY_BUILD_LAN++;
  return { bo: !!build, lai: !!lai };
}
/* Đổi hướng không được tự đổi đồ: bản xem trước cũ hết hạn, build mục tiêu cũ được cất, tự xếp và tự lập build đứng yên tới khi có món mới hoặc người chơi bấm. */
function huySauDoiHuong(ctx, bo, cu, moi) {
  const build = huyDoiBuildTheoHuong(ctx, bo, cu, moi);
  if (bo === boAct(ctx.run.nhanVat)) {
    KM_GIU.k = '';
    mauBoGiu();
    kmGhiMocTuDong(ctx);
    MUA.combo = null;
    MUA.k = '';
    MUA.kq.clear();
  }
  kmMocDat({ huong: moi, doi: 1 }, bo);
  MAU_C.k = '';
  DATA_VER++;
  saveCfg();
  return build;
}
function huyDatHuong(bo, value) {
  if (!BUILD_OWNER.canBuild()) return;
  const ctx = ctxNow();
  if (!ctx) return;
  safe(boDongBo);
  const cu = huyHuongBo(ctx, bo);
  CFG.kmMauBo[huyKhoaBo(bo)] = value || 'auto';
  MAU_C.k = '';
  saveCfg();
  const moi = huyHuongBo(ctx, bo);
  act('bộ ' + (bo + 1) + ' → hướng ' + (moi.ten || 'chưa xác định'));
  if (cu.khoa === moi.khoa) return;
  const build = huySauDoiHuong(ctx, bo, cu.khoa, moi.khoa);
  toast('Bộ ' + (bo + 1) + ' theo hướng ' + (moi.ten || 'chung') + '. Chưa đổi món nào. ' +
    (build.lai ? 'Đã lấy lại build mục tiêu từng lập cho hướng này.' : build.bo ? 'Build mục tiêu của hướng cũ đã được cất, bấm Lập để lập theo hướng mới.' : 'Bấm Tự xếp nếu muốn xếp lại.'));
}
/* Ở chế độ Tự nhận, hướng có thể đổi khi vào tông hoặc nhập tà đạo. */
function huyTheoDoiHuong(ctx) {
  if (!BUILD_OWNER.canBuild()) return;
  const bo = boAct(ctx.run.nhanVat), moi = huyHuongBo(ctx, bo).khoa, cu = kmMoc().huong;
  if (cu === moi) return;
  if (cu !== undefined) huySauDoiHuong(ctx, bo, cu, moi);
  else kmMocDat({ huong: moi });
}

function huyMoChonHuong(bo) {
  if (!BUILD_OWNER.canBuild()) { WIN.close(); return BUILD_OWNER.openOwner(); }
  MAU_C.xem = bo;
  OPEN.f_km_mau = true;
  lsSet('open', OPEN);
  moMuc(['tl', 'km']);
  setTimeout(() => {
    const sel = WIN.el?.querySelector('[data-htt-chon-huong]');
    if (sel) { sel.scrollIntoView({ block: 'center' }); sel.focus({ preventScroll: true }); }
  }, 60);
}
/* Dòng chỉ đọc đặt ở Tự xếp, Build mục tiêu, Bộ kinh mạch và Lộ trình. */
function huyDongHuong(ctx, bo, nhan = 'Hướng tu') {
  const h = huyHuongBo(ctx, bo), r = line(nhan + ': ' + huyHuongTxt(h), btn('Đổi hướng', () => huyMoChonHuong(bo), 'nut-nho'));
  r.setAttribute('data-htt-huong', h.khoa);
  r.dataset.bo = String(bo);
  return r;
}
/* Ô chọn hướng duy nhất của mod. */
function huyChonHuong(ctx, bo, again) {
  const sel = el('select', 'width:100%;min-height:40px'), dangChon = mauChonBo(bo), life = mauKiep();
  sel.setAttribute('data-htt-chon-huong', String(bo));
  sel.setAttribute('aria-label', 'Hướng tu của Bộ ' + (bo + 1));
  const nhom = (label, opts) => {
    const g = el('optgroup');
    g.label = label;
    for (const [value, text] of opts) {
      const o = el('option', null, text);
      o.value = value;
      o.selected = value === dangChon;
      g.append(o);
    }
    if (opts.length) sel.append(g);
  };
  const tuNhan = safe(() => huyHuongTuNhan(ctx, bo), null);
  nhom('Tự động', [['auto', 'Tự nhận' + (tuNhan ? ' · ' + (tuNhan.combo?.ten || huyTenHuong(ctx, tuNhan.k)) : '')]]);
  const phai = [...new Set([...Object.keys(BUILD_MAU.mau), ...huyDkThemPhai(ctx)])];
  nhom('Phái', phai.map(k => ['phai:' + k, huyTenHuong(ctx, k) + (BUILD_MAU.mau[k] ? '' : ' · chưa có món mẫu')]));
  nhom('Combo', Object.entries(BUILD_MAU.combos || {}).map(([id, c]) => ['combo:' + id, c.ten]));
  sel.onchange = () => {
    // Màn này có thể của kiếp trước nếu người chơi vừa đổi save.
    if (life && life === mauKiep() && life === CFG.kmMauKiep) huyDatHuong(bo, sel.value);
    again();
  };
  const box = el('div', 'display:grid;gap:4px');
  box.append(el('strong', '', CFG.kmBoRieng === false ? 'Hướng tu chung cho mọi bộ' : 'Hướng tu của Bộ ' + (bo + 1)), sel,
    el('div', S.sub, 'Tự xếp, Build mục tiêu, Theo build mẫu và Lộ trình của bộ này đều theo hướng chọn ở đây. Đổi hướng không tự đổi đồ.'));
  return box;
}
// Dò: __HTT_HUONG() cho biết từng bộ đang theo hướng nào và món nào trong túi được tính là đúng hướng của bộ đang dùng.
safe(() => { window.__HTT_HUONG = () => {
  CTX_RUN = null;
  const ctx = ctxNow();
  if (!ctx) return 'chưa vào kiếp';
  const nv = ctx.run.nhanVat, hien = huyHuongBo(ctx), bo = Array.from({ length: Math.max(1, boDs(nv).length) }, (_, i) => huyHuongBo(ctx, i));
  const ids = new Set([...Object.keys(nv.tuiDo || {}), ...(nv.kinhMach?.manh || []).map(p => p.item)]);
  return { dangDung: hien.bo, bo: bo.map(h => ({ bo: h.bo, chon: mauChonBo(h.bo), khoa: h.khoa, ten: h.ten, tu: h.tu })), diem: Object.fromEntries([...ids].map(id => [id, hien.diem(id)]).filter(x => x[1])),
    mau: (safe(() => mauCua(ctx), null)?.ds || []).map(x => [x.id, x.vai, x.gd]) };
}; });
