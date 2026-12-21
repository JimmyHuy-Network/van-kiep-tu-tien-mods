// Danh sách thuộc kế hoạch của bộ, không thuộc cache cửa hàng.
// Chỉ khôi phục ID và thứ tự. Luôn đọc lại túi, kệ và giá khi vẽ.
function huyBuildDaLuu(ctx, report) {
  const nv = ctx?.run?.nhanVat;
  if (!nv) return null;
  const board = boAct(nv), sk = seedKey();
  if (!sk) return null;
  const separate = CFG.kmBoRieng !== false;
  const synced = !separate || !Number.isInteger(CFG.kmBoAct) || CFG.kmBoAct === board;
  const valid = b => b && b.seed === sk &&
    (b.kiep == null || b.kiep === ctx.run.kiep) &&
    (!separate || b.bo == null || b.bo === board);
  const saved = CFG.kmBuildBo?.[board];
  const b = synced && valid(CFG.kmBuild) ? CFG.kmBuild : separate && valid(saved) ? saved : null;
  if (!b) return null;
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

// Hiển thị chênh lệch của hàm game, không dùng điểm xếp hạng để giả làm chỉ số.
function huyKmTruocSau(before, after, units, note) {
  const box = el('div', S.card + ';display:grid;gap:4px');
  box.setAttribute('data-htt-km-before-after', '');
  box.append(el('strong', '', 'Chỉ số Trước → Sau'), el('div', S.sub, note));
  if (!before || !after) {
    box.append(el('div', S.sub, 'Chưa tính được so sánh cho cách xếp này.'));
    return box;
  }
  const grid = el('div', 'display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:3px 8px');
  for (const [key, x] of Object.entries(before)) {
    const y = after[key];
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const isTraining = key === 'Tốc độ'; // biDong.toc_do là hệ số tu luyện, không phải tốc đánh.
    const scale = isTraining ? 100 : 1;
    if (num(x * scale, 1) === num(y * scale, 1)) continue;
    const unit = isTraining ? '%' : units[key] || '';
    const label = isTraining ? 'Tu luyện (kinh mạch)' : key;
    grid.append(el('span', '', label), el('span', 'text-align:right', num(x * scale, 1) + unit),
      el('strong', 'text-align:right', '→ ' + num(y * scale, 1) + unit));
  }
  box.append(grid.childNodes.length ? grid : el('div', S.sub, 'Không thấy thay đổi ở các chỉ số hiển thị.'));
  return box;
}

function huyKmSoBuildDaLuu(ctx, combo) {
  const nv = ctx.run.nhanVat, plan = combo?.plan;
  if (!plan || plan.cg !== nv.canhGioi || plan.mt !== CFG.kmMuc || !Array.isArray(plan.plan) || !plan.plan.length)
    return null;
  return safe(() => {
    const model = kmMay(ctx);
    const before = structuredClone(nv);
    // Cùng quy ước với lúc lập build: cả hai cách xếp đều ở mức lĩnh ngộ đủ.
    before.kinhMach.mastery = {};
    const after = structuredClone(before);
    after.kinhMach.manh = plan.plan.map(p => ({...p}));
    after.tuiDo ||= {};
    const planned = new Set();
    for (const {item} of after.kinhMach.manh) {
      if (!ctx.content.items.get(item)) return null;
      planned.add(item);
      after.tuiDo[item] = Math.max(1, after.tuiDo[item] || 0);
    }
    after.kinhMach.daLinhNgo = [...new Set([...(after.kinhMach.daLinhNgo || []), ...planned])];
    const a = model.tinh(before), b = model.tinh(after);
    return a && b ? {before:model.cs(a), after:model.cs(b), units:model.DV} : null;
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
  if (combo.plan.cg!==nv.canhGioi || combo.plan.mt!==CFG.kmMuc)
    box.append(el('div',S.sub,'Kế hoạch đã lưu khác cảnh giới hoặc mục tiêu hiện tại. Kiểm tra lại trước khi mua.'));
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
      source = 'Kệ đang mở · '+(sv.title || 'tiệm hiện tại')+' · '+
        (Number.isFinite(offer.unitPrice)?num(offer.unitPrice)+' '+unit:'chưa rõ giá');
    } else if (n) {
      const label = n.loai==='tong'?'Kệ tông · ':n.loai==='dg'?'Đấu giá · ':'Dự đoán · ';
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
