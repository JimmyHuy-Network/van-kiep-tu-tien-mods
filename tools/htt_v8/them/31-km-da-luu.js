// Danh sách thuộc kế hoạch của bộ, không thuộc cache cửa hàng.
// Chỉ khôi phục ID và thứ tự. Luôn đọc lại túi, kệ và giá khi vẽ.
function huyBuildHopLe(b, run, sk, board) {
  return !!(b && sk && b.seed === sk &&
    (b.kiep == null || b.kiep === run.kiep) &&
    (board == null || b.bo == null || b.bo === board));
}

let huyBuildClearRevision = 0;
function huyXoaBuildDangDung() {
  const run = runNow();
  if (CFG.kmBoRieng !== false && run?.nhanVat) {
    boDongBo();
    const board = boAct(run.nhanVat);
    if (CFG.kmBuildBo) CFG.kmBuildBo[board] = null;
  }
  CFG.kmBuild = null;
  huyBuildClearRevision++;
  MUA.manualBuild = MUA.combo = null;
  MUA.k = '';
  MUA.kq.clear();
  KM_TD.bk = KM_TD.k = '';
  DATA_VER++;
  saveCfg();
}

function huyBuildDaLuu(ctx, report) {
  const nv = ctx?.run?.nhanVat;
  if (!nv) return null;
  const board = boAct(nv), sk = seedKey();
  if (!sk) return null;
  const separate = CFG.kmBoRieng !== false;
  const synced = !separate || !Number.isInteger(CFG.kmBoAct) || CFG.kmBoAct === board;
  // Khi đã đồng bộ, null ở kế hoạch hiện tại là trạng thái hợp lệ.
  // Snapshot của bộ chỉ có thẩm quyền trong lúc chờ đồng bộ.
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
  for (const x of combo.ds) {
    const d = el('div','margin:3px 0 3px 6px;line-height:1.4');
    const score = !x.co && nv.kinhMach?.manh?.length && Number.isFinite(x.dong)
      ? ' (bước tăng ~'+Math.round(x.dong*1000)/10+'% điểm đủ lực)' : '';
    const prefix = x.co ? '✓ ' : 'Bước '+(SO_TRON[step] || String(step+1))+' ';
    d.append(el('div','font-weight:600',prefix+x.ten+(x.co?' (đã có)':score)));
    box.append(d);
    if (x.co) continue;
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
      const label = n.loai==='tong'?'Kệ tông · ':'Dự đoán · ';
      source = safe(()=>label+nguonTxt(n),source);
    }
    d.append(el('div','font-size:11.5px;opacity:.8;padding-left:14px',source));
    if (n?.slot && n.slot!==ctx.run.viTri) {
      const button = safe(()=>diMon(ctx,n,x.id),null);
      if (button) d.append(button);
    }
    const all = safe(()=>huyMoNguon(x.id),null);
    if (all) d.append(all);
  }
  box.append(el('div',S.sub,'Thứ tự theo kế hoạch đã lưu. Kiểm tra giá và tồn kho trước khi mua. Đấu giá không chắc thắng.'));
  return box;
}
