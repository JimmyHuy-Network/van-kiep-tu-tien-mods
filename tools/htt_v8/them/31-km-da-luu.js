// Danh sách thuộc kế hoạch của bộ, không thuộc cache cửa hàng.
// Chỉ khôi phục ID và thứ tự. Luôn đọc lại túi, kệ và giá khi vẽ.
function huyBuildHopLe(b, run, sk, board) {
  return !!b && !!sk && b.seed === sk &&
    (b.kiep == null || b.kiep === run.kiep) &&
    (board == null || b.bo == null || b.bo === board);
}

// Dấu để biết một lần tính build còn dùng được hay không.
function huyBuildDau(nv) {
  return nv ? JSON.stringify([mauKiep(), boAct(nv), CFG.kmMuc, huyMaMode(boAct(nv)), mauChonBo(boAct(nv)), HUY_BUILD_LAN]) : '';
}
let HUY_BUILD_LAN = 0;

// Xóa build của bộ đang dùng, cả bản cất theo bộ. tay = người chơi bấm Xóa:
// mod không tự lập lại cho tới khi có món mới, lên cảnh giới, đổi mục tiêu hoặc bấm Lập.
function huyXoaBuild(tay = false) {
  if (!BUILD_OWNER.canBuild()) return;
  const ctx = ctxNow(), nv = ctx?.run?.nhanVat;
  safe(boDongBo);
  if (nv && CFG.kmBuildBo) CFG.kmBuildBo[boAct(nv)] = null;
  CFG.kmBuild = null;
  HUY_BUILD_LAN++;
  MUA.manualBuild = MUA.combo = null;
  MUA.k = '';
  MUA.kq.clear();
  KM_TD.k = '';
  KM_TD.bk = tay && nv ? kmKhoaTuLap(ctx) : '';
  if (nv) huyBuildXoaDat(ctx, tay ? KM_TD.bk : null);
  DATA_VER++;
  saveCfg();
}
function huyBuildXoaDat(ctx, stamp) {
  const board = CFG.kmBoRieng === false ? 'chung' : boAct(ctx.run.nhanVat);
  (CFG.kmBuildXoaBo ||= {})[board] = stamp;
  if (CFG.kmBuildXoa === kmKhoaTuLap(ctx)) delete CFG.kmBuildXoa;
}
function huyBuildDaXoa(ctx) {
  if (!ctx?.run?.nhanVat || CFG.kmBuild) return false;
  const board = CFG.kmBoRieng === false ? 'chung' : boAct(ctx.run.nhanVat);
  const stamp = CFG.kmBuildXoaBo?.[board] ?? CFG.kmBuildXoa;
  return !!stamp && stamp === kmKhoaTuLap(ctx);
}

function huyBuildDaLuu(ctx, report) {
  const nv = ctx?.run?.nhanVat;
  if (!nv) return null;
  const board = boAct(nv), sk = seedKey();
  if (!sk) return null;
  const separate = CFG.kmBoRieng !== false;
  const synced = !separate || !Number.isInteger(CFG.kmBoAct) || CFG.kmBoAct === board;
  // Bộ đã đồng bộ thì kmBuild là bản duy nhất, null nghĩa là đã xóa.
  // Bản cất theo bộ chỉ đọc khi game vừa đổi bộ mà mod chưa kịp đồng bộ.
  const b = synced ? CFG.kmBuild : CFG.kmBuildBo?.[board];
  if (!huyBuildHopLe(b, ctx.run, sk, separate ? board : null)) return null;
  const array = xs => Array.isArray(xs) ? xs : [];
  const targets = new Set([...array(b.mua), ...array(b.plan).map(q=>q?.item)]
    .filter(id=>typeof id==='string' && id.length));
  if (!targets.size) return null;
  const fresh = report?.plan === b && !report.reason && report.combo?.plan === b ? array(report.combo.ds) : [];
  const ids = new Set([...fresh.map(x=>x?.id), ...array(b.thuTu), ...targets].filter(id=>targets.has(id)));
  const using = new Set(array(nv.kinhMach?.manh).map(q=>q?.item));
  const ds = [...ids].map(id => ({
    id, ten:safe(()=>ctx.content.items.get(id).ten,null) || id,
    co:using.has(id) || nv.tuiDo?.[id]>0, dong:fresh.find(x=>x.id===id)?.dong
  }));
  return {ds,board,plan:b};
}

// So lưới đang dùng với một cách xếp, đều bằng hàm game trên bản sao.
// before: số thật lúc này. now: số thật ngay sau khi gắn (món lần đầu gắn chỉ có một phần lực).
// full: số giả định khi mọi món đã lĩnh ngộ đủ. nam: số năm lâu nhất để tới mức đó.
function huyKmSoLuoi(ctx, model, plan) {
  return safe(() => {
    const nv = ctx.run.nhanVat, K = model.K || {};
    const before = model.tinh(structuredClone(nv));
    const sim = structuredClone(nv), km = sim.kinhMach;
    km.manh = plan.map(p => ({...p}));
    km.mastery ||= {};
    const learned = new Set(km.daLinhNgo || []);
    const wisdom = safe(() => huyNgoTinh(nv, ctx.content), null) || 0;
    let nam = 0;
    for (const {item} of km.manh) {
      const years = safe(() => K.namLinhNgo(ctx.content.items.get(item), wisdom), 0) || 0;
      if (years > 0 && !learned.has(item)) km.mastery[item] ??= 0;
      nam = Math.max(nam, years * (1 - Math.min(1, km.mastery[item] ?? 1)));
    }
    const now = model.tinh(sim);
    km.mastery = {};
    const full = model.tinh(sim);
    return before && now && full ? {before:model.cs(before), now:model.cs(now), full:model.cs(full), nam,
      combatBefore:model.combat?.(before), combatNow:model.combat?.(now), combatFull:model.combat?.(full)} : null;
  }, null);
}
function huyKmKinhLoDong(ctx, so) {
  const {combatBefore:a, combatNow:b, combatFull:c} = so || {};
  if (!a || !b || !c) return [];
  const change = key => [a, b, c].map(x => num(x[key], 1)).join(' → ');
  const lines = ['Ước tính Chiến đấu · đang dùng → vừa gắn → đủ lực · điểm ' + change('diem') +
    ' · sát thương/lượt ' + change('satThuong') + ' · hồi linh lực/lượt ' + change('hoiLinhLuc') + ' · lượt thiếu linh lực ' + change('luotCan') + '/' + c.soLuot + '.'];
  const route = c.phapKhiChinh;
  if (route && Number.isFinite(route.heSo) && Array.isArray(route.duong)) {
    const before = a.phapKhiChinh;
    const prev = before && Number.isFinite(before.heSo) ? before.ten + ' ×' + num(before.heSo, 2) + ' · ' : '';
    lines.push('Kinh lộ chủ lực · ' + prev + ['Đan điền', ...route.duong.map(id => itemName(ctx, id)), route.ten].join(' → ') +
      ' · ×' + num(route.heSo, 2) + ' khi đủ lực.');
  }
  return lines;
}
function huyKmGhiChuSo(so) {
  return 'Đang dùng và Vừa gắn là số thật tính bằng hàm game.' + (so?.nam > 0.05 ?
    ' Đủ lực là số giả định, có sau khoảng ' + (so.nam < 10 ? num(so.nam, 1) : num(Math.round(so.nam))) + ' năm đeo để lĩnh ngộ.' : '');
}

// Hiển thị chênh lệch của hàm game, không dùng điểm xếp hạng để giả làm chỉ số.
// full (nếu có và khác after) là cột giả định, luôn ghi rõ tên cột.
function huyKmTruocSau(before, after, units, note, full) {
  const box = el('div', S.card + ';display:grid;gap:4px');
  box.setAttribute('data-htt-km-before-after', '');
  box.append(el('strong', '', 'Chỉ số Trước → Sau'));
  if (!before || !after) {
    box.append(el('div', S.sub, 'Chưa tính được so sánh cho cách xếp này.'));
    return box;
  }
  const rows = [];
  for (const [key, x] of Object.entries(before)) {
    const y = after[key], z = full ? full[key] : y;
    if (![x, y, z].every(Number.isFinite)) continue;
    const isTraining = key === 'Tốc độ'; // biDong.toc_do là hệ số tu luyện, không phải tốc đánh.
    const unit = isTraining ? '%' : units[key] || '';
    const text = [x, y, z].map(v => num(v * (isTraining ? 100 : 1), 1) + unit);
    if (text[0] === text[1] && text[0] === text[2]) continue;
    rows.push({label: isTraining ? 'Tu luyện (kinh mạch)' : key, text, x, y});
  }
  const third = rows.some(r => r.text[1] !== r.text[2]);
  const grid = el('div', 'display:grid;grid-template-columns:minmax(0,1.3fr) repeat(' + (third ? 3 : 2) + ',minmax(0,1fr));gap:3px 5px;align-items:baseline');
  const right = 'text-align:right;font-variant-numeric:tabular-nums';
  if (rows.length) grid.append(el('span', S.sub, ''), ...['Đang dùng', 'Vừa gắn', 'Đủ lực'].slice(0, third ? 3 : 2)
    .map(t => el('span', S.sub + ';text-align:right', t)));
  for (const r of rows) {
    const color = r.y > r.x ? MUC.xanh : r.y < r.x ? MUC.do : 'inherit';
    grid.append(el('span', '', r.label), el('span', right, r.text[0]), el('strong', right + ';color:' + color, '→ ' + r.text[1]));
    if (third) grid.append(el('span', right + ';opacity:.75', r.text[2]));
  }
  box.append(rows.length ? grid : el('div', S.sub, 'Không thấy thay đổi ở các chỉ số hiển thị.'), el('div', S.sub, note));
  return box;
}

function huyKmSoBuildDaLuu(ctx, combo) {
  const nv = ctx.run.nhanVat, plan = combo?.plan;
  if (!plan || plan.cg !== nv.canhGioi || plan.mt !== CFG.kmMuc || (plan.maMode || 'can') !== huyMaMuc(ctx, boAct(nv), plan.mt) || !Array.isArray(plan.plan) || !plan.plan.length)
    return null;
  if (plan.plan.some(p => !ctx.content.items.get(p.item))) return null;
  return safe(() => {
    const model = kmMay(ctx);
    const so = huyKmSoLuoi(ctx, model, plan.plan);
    return so ? {...so, units:model.DV} : null;
  }, null);
}

function huyBangDaLuu(ctx, combo) {
  if (!combo) return el('div','display:none');
  const box = el('div',S.txt);
  box.setAttribute('data-htt-saved-plan',String(combo.board));
  const sv = safe(()=>G().shopView(),null);
  const missing = combo.ds.filter(x=>!x.co);
  box.append(el('div','font-weight:600','🎯 Chi tiết kế hoạch · Bộ '+(combo.board+1)+' · '+
    (missing.length ? 'còn thiếu '+missing.length+' món' : 'đã có đủ món')));
  const nv = ctx.run.nhanVat;
  if (combo.plan.cg!==nv.canhGioi || combo.plan.mt!==CFG.kmMuc || (combo.plan.maMode || 'can') !== huyMaMuc(ctx, combo.board, combo.plan.mt))
    box.append(el('div',S.sub,'Kế hoạch đã lưu khác cảnh giới hoặc cách xếp hiện tại. Kiểm tra lại trước khi mua.'));
  let step = 0;
  for (const x of missing) {
    const d = el('div','margin:3px 0 3px 6px;line-height:1.4');
    const score = nv.kinhMach?.manh?.length && Number.isFinite(x.dong)
      ? ' (bước tăng ~'+Math.round(x.dong*1000)/10+'% điểm đủ lực)' : '';
    const prefix = 'Bước '+(SO_TRON[step] || String(step+1))+' ';
    d.append(el('div','font-weight:600',prefix+x.ten+score));
    box.append(d);
    step++;
    const offer = sv?.offers?.find(o=>o.itemId===x.id && !o.fake && !o.lockedReason && !o.lockCode);
    const candidate = offer ? null : safe(()=>nguonMon(ctx,x.id),null);
    const n = candidate?.loai==='thay' ? null : candidate;
    let source = 'Chưa xác minh nguồn hoặc giá. Mở tra nguồn để kiểm tra.';
    if (offer) {
      const unit = (offer.currency || sv.currency)==='cong_hien'?'CH':'linh thạch';
      source = '✓ Nguồn đã xác minh · Kệ đang mở · '+(sv.title || 'tiệm hiện tại')+' · '+
        (Number.isFinite(offer.unitPrice)?num(offer.unitPrice)+' '+unit:'chưa rõ giá');
    } else if (n) {
      const label = n.loai==='tong'?'✓ Nguồn đã xác minh · Kệ tông · ':n.loai==='dg'?'Đấu giá · ':'Dự đoán · ';
      source = safe(()=>label+nguonTxt(n),source);
    }
    const info = !offer && n && n.loai !== 'tong' ? el('details', 'padding-left:8px') : d;
    if (info !== d) {
      info.append(el('summary', 'cursor:pointer', n.loai === 'dg' ? 'Đấu giá · không chắc thắng' : 'Nguồn dự đoán · chưa xác nhận'));
      d.append(info);
    }
    info.append(el('div','font-size:11.5px;opacity:.8;padding-left:14px',source));
    if (n?.slot && n.slot!==ctx.run.viTri) {
      const button = safe(()=>diMon(ctx,n,x.id),null);
      if (button) info.append(button);
    }
    const all = safe(()=>huyMoNguon(x.id),null);
    if (all) info.append(all);
  }
  const owned = combo.ds.filter(x=>x.co);
  if (owned.length) {
    const details = el('details');
    details.append(el('summary', 'cursor:pointer', 'Đã có '+owned.length+' món'));
    for (const x of owned) details.append(el('div', S.sub, '✓ '+x.ten));
    box.append(details);
  }
  box.append(el('div',S.sub,'Thứ tự theo kế hoạch đã lưu. Kiểm tra giá và tồn kho trước khi mua. Đấu giá không chắc thắng.'));
  return box;
}
