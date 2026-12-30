/* 0.3.4: familiar/slots.familiarTechniques + openKinds. Chỉ kiểm điều kiện
   mở Kết khế ở bộ đang xét. Đội hình và dự toán ngự lực là thông tin riêng. */
const HUY_KHE = {
  ngu_thu: ['thu', 'Ngự thú'], khoi_loi: ['khoi_loi', 'Khôi lỗi'],
  thi: ['thi', 'Luyện thi'], quy: ['hon', 'Ngự hồn'], trung: ['trung', 'Ngự trùng']
};
const HUY_DANH_TRUC_TIEP = new Set([
  'kiem','the','phat','am','dan','khi','doc','am_sat','hoa_phap','loi_phap','bang_phap',
  'kim_phap','moc_phap','tho_phap','phong_phap','am_phap','thuy_phap'
]);
const HUY_KHE_CACHE = new WeakMap();
function huyBuildDieuKien(ctx, phai, nv = ctx?.run?.nhanVat, km = null) {
  const id = String(phai || '').replace(/^school\./, '');
  const key = id === 'ma_huyet' ? 'huyet' : id;
  const rule = key==='ngu_trung' ? HUY_KHE.trung : Object.hasOwn(HUY_KHE,key) && HUY_KHE[key];
  const unknown = text => ({known:false,ok:null,ids:[],owned:[],active:[],requirements:[],missing:[],text,external:[]});
  if (key === 'quy') { try { return huyKiemQuy(ctx, nv, km); } catch { return unknown('Chưa kiểm được vòng Luyện hồn bằng hàm game.'); } }
  if (key === 'huyet') { try { return huyKiemHuyet(ctx, nv, km); } catch { return unknown('Chưa kiểm được vòng Huyết tu bằng hàm game.'); } }
  if (key === 'am' || key === 'kiem') {
    try {
      const role = huyKiemLoiVuKhi(ctx, key, nv, km);
      if (role) return role;
    } catch { /* giữ phép chấm chiêu trực tiếp nếu game chưa công bố cơ chế */ }
  }
  if (Object.hasOwn(HUY_VONG,key)) { try { return huyKiemVong(ctx,key,nv,km,unknown); } catch { return unknown('Chưa kiểm được vòng chiêu bằng hàm game.'); } }
  if (key === 'linh_thu') {
    const report = { ...unknown('Linh thú có ô riêng, không cần tâm pháp mở Kết khế.'), known:true, ok:true };
    const field = safe(() => C('familiar/slots').fieldFamiliars(nv,ctx.content).field, null);
    if (field) {
      const count = field.filter(f => f.kind === 'linh_thu').length;
      report.external.push('Đội hình xét · ' + count + ' linh thú ô riêng đủ điều kiện ra sân; vẫn tính chung ngự lực.');
      report.ready = count > 0;
    }
    return report;
  }
  if (HUY_DANH_TRUC_TIEP.has(key))
    return { ...unknown('Lối đánh trực tiếp dùng chiêu đang có hiệu lực. Không đặt điều kiện mảnh riêng cho hướng này.'), known:true, ok:true };
  if (!rule) return unknown(key ? 'Chưa xác minh điều kiện riêng của hướng này. Giữ cách chấm điểm chung.' :
    'Chưa chọn được hướng. Dùng cách chấm điểm chung cho lưới hiện tại.');
  const [kind,name] = rule;
  const label = 'Tâm pháp mở Kết khế · ' + name;
  try {
    const ct = ctx.content, K = C('character/kinh_mach');
    if (!nv || !ct?.items || !K?.loaiManh) return unknown('Thiếu dữ liệu phân loại tâm pháp.');
    const bank = ct.items;
    let cache = HUY_KHE_CACHE.get(bank);
    if (!cache || cache.size !== bank.size || cache.classify !== K.loaiManh) {
      const groups = new Map();
      for (const i of bank.values()) {
        const k = i?.ngu_linh?.loai;
        if (!k || !i.id || K.loaiManh(i) !== 'tam_phap') continue;
        if (!groups.has(k)) groups.set(k,[]);
        groups.get(k).push(i.id);
      }
      cache = {groups,size:bank.size,classify:K.loaiManh};
      HUY_KHE_CACHE.set(bank,cache);
    }
    const ids = [...(cache.groups.get(kind) || [])];
    if (!ids.length) return unknown('Chưa đọc được danh sách ' + label + '.');
    const actual = ctx.run?.nhanVat || nv;
    const placed = new Set((actual.kinhMach?.manh || []).map(x=>x.item));
    const owned = ids.filter(id => placed.has(id) || actual.tuiDo?.[id]>0);
    const result = km || K.tinhKinhMach(nv,ct);
    if (!Array.isArray(result?.manh)) return unknown('Chưa kiểm được các mảnh đã thông.');
    const active = [...new Set(result.manh.filter(m=>m?.thong).map(m=>m.item?.id || m.item).filter(id=>ids.includes(id)))];
    const ok = active.length>0;
    const req = {nhom:'khe',label,ids,active,owned,loi:true,thay:true};
    const text = label + (ok ? ' · đã thông' : owned.length ? ' · đã có, cần gắn và thông ít nhất một mảnh' : ' · cần kiếm và thông một trong các mảnh');
    const external = [];
    let ready = ok ? null : false;
    if (kind==='thu') external.push('Linh thú ở ô riêng không thay thế yêu thú Kết khế.');
    if (!km) {
      try {
        const S = C('familiar/slots');
        const pets = nv.familiars?.filter(f=>f.kind===kind);
        if (pets && !pets.length) external.push('Chưa có đồng hành loại này.');
        if (ok && S?.fieldFamiliars) {
          const {field,benched} = S.fieldFamiliars(nv,ct);
          const count = field.filter(f=>f.kind===kind).length;
          ready = count > 0;
          const waiting = benched.filter(f=>f.kind===kind).length;
          external.push((actual === nv ? 'Đội hình hiện tại · ' : 'Mô phỏng đội hình · ') + count + ' ra sân, ' + waiting + ' dự bị.');
          if (S.budgetUsage) {
            const u = S.budgetUsage(nv,ct);
            external.push('Ngự lực toàn đội · ' + u.used + '/' + u.budget);
          }
          if (pets?.length && !count && S.canEquip) {
            const reasons = pets.map(f=>S.canEquip(nv,ct,f));
            if (reasons.every(Boolean)) external.push(...new Set(reasons.map(String)));
            else external.push('Kiểm tra ô đã gắn và tình trạng đồng hành trước khi ra trận.');
          }
        }
      } catch { external.push('Chưa kiểm được đội hình thực tế.'); }
    }
    return {known:true,ok,ready,ids,owned,active,requirements:[req],missing:ok?[]:[req],text,external};
  } catch { return unknown('Không đọc được điều kiện Kết khế từ game.'); }
}

const HUY_VU_KHI_CACHE = new WeakMap();
function huyKiemLoiVuKhi(ctx, key, nv, km) {
  const ct = ctx.content, K = C('character/kinh_mach'), passive = C('character/schoolPassive');
  if (typeof passive.addSchoolPassive !== 'function') return null;
  let groups = HUY_VU_KHI_CACHE.get(ct.items);
  if (!groups || groups.size !== ct.items.size) {
    groups = { size: ct.items.size, am: [], kiem: [] };
    for (const item of ct.items.values()) {
      if (!K.laManh(item)) continue;
      if (item.vu_khi === 'kiem' && ['cong', 'khong_che'].includes(item.chieu?.dang)) groups.kiem.push(item.id);
      if (!passive.schoolKeysOf(item).includes('music')) continue;
      const effects = {};
      passive.addSchoolPassive(effects, item, K.loaiManh(item) === 'tam_phap');
      if (effects.weaponStyles?.includes('music')) groups.am.push(item.id);
    }
    HUY_VU_KHI_CACHE.set(ct.items, groups);
  }
  const ids = groups[key].filter(id => (K.canhGioiDungManh(ct.items.get(id)) ?? 0) <= nv.canhGioi);
  if (!ids.length) return null;
  const result = km || K.tinhKinhMach(nv, ct), placed = new Set(nv.kinhMach.manh.map(huyMaManh));
  const actual = ctx.run.nhanVat, from = new Set(actual.kinhMach.manh.map(huyMaManh));
  const active = result.manh.filter(p => p?.thong).map(huyMaManh).filter(id => ids.includes(id));
  const owned = ids.filter(id => from.has(id) || actual.tuiDo?.[id] > 0 || placed.has(id));
  const label = key === 'am' ? 'Tâm pháp mở Dư âm' : 'Chiêu kiếm tích Kiếm thế';
  const loi = kq => key === 'am'
    ? passive.weaponStyleOf(kq.schoolPassive) === 'music' && kq.chieu.some(c => c.music && c.phi <= kq.linhLucToiDa)
    : kq.chieu.some(c => c.weapon === 'kiem' && c.phi <= kq.linhLucToiDa);
  const req = { nhom:key, loi, hoatDong:loi(result), thay:true, label, ids, active, owned };
  const ok = active.length > 0;
  return { known:true, ok, ids, active, owned, requirements:[req], missing:ok ? [] : [req],
    external:[], text:label + (ok ? ' · đã Thông' : ' · cần một mảnh phù hợp đang Thông') };
}

// Các vòng chiêu cụ thể, không phải yêu cầu chung để nhập phái.
const HUY_VONG = {
  phu: 'Đặt ấn kích bằng phù công',
  tran: 'Chiêu hưởng lợi từ trận đang dựng',
  nho: 'Chiêu đặt giới ngôn'
};
const HUY_VONG_CACHE = new WeakMap();
function huyKiemVong(ctx, key, nv, km, unknown) {
  const ct = ctx.content, bank = ct.items;
  const label = HUY_VONG[key];
  const perks = C('combat/perks');
  let set = HUY_VONG_CACHE.get(bank);
  if (!set || set.size !== bank.size) {
    const groups = {phu:[],tran:[],nho:[]};
    for (const i of bank.values()) {
      if (!['cong_phap','phap_khi'].includes(i.loai) || !i.chieu) continue;
      const c = i.chieu, b = c.bonusIf;
      if (c.effects?.some(e=>e.kind==='mark' && e.mark)) groups.phu.push(i);
      if (b?.when?.ownFormation || b?.when?.ownFormations || b?.per==='formations') groups.tran.push(i);
      if (c.van_ngon?.luat) groups.nho.push(i);
    }
    set = {groups,size:bank.size};
    HUY_VONG_CACHE.set(bank,set);
  }
  const actual = ctx.run.nhanVat;
  const marks = c => (c.effects || []).filter(e=>e.kind==='mark').map(e=>e.mark);
  const matched = (c, triggers) => triggers.some(t=>marks(c).includes(t.mark));
  const list = key==='phu' ? set.groups.phu.filter(i=>matched(i.chieu,perks.talismanMarkTriggers())) : set.groups[key];
  if (!list.length) return unknown('Chưa xác minh được mảnh cho ' + label);
  const ids = list.map(i=>i.id);
  const owned = ids.filter(id=>actual.tuiDo?.[id]>0 || actual.kinhMach?.manh?.some(m=>m.item===id));
  const result = km || C('character/kinh_mach').tinhKinhMach(nv,ct);
  const active = [...new Set(result.manh.filter(m=>m?.thong).map(m=>m.item?.id || m.item).filter(id=>ids.includes(id)))];
  const req = {label,ids,owned,active}, ok = !!active.length, external = [];
  const text = label + (ok ? ' · có mảnh đã thông' : owned.length ? ' · đã có, chưa thông' : ' · chưa có mảnh phù hợp');
  const report = {known:true,ok,ids,owned,active,requirements:[req],missing:ok?[]:[req],text,external,ready:null};
  const skills = active.map(id=>bank.get(id).chieu);
  const bag = Object.keys(actual.tuiDo || {}).filter(id=>actual.tuiDo[id]>0).map(id=>bank.get(id)).filter(Boolean);
  try {
    if (key==='phu') {
      const attack = bag.filter(i=>i.loai==='phu_luc' && i.tran?.chieu && (i.tran.chieu.dang ?? 'cong')==='cong');
      const same = attack.filter(i=>skills.some(c=>matched(c,perks.talismanMarkTriggers(i.tran.chieu.markTriggers))));
      if (!ok || !same.length) report.ready = false;
      external.push((ok ? same : attack).length ? 'Phù công trong túi · '+(ok?same:attack).map(i=>i.ten).join(', ') : 'Chưa thấy phù công phù hợp trong túi.');
      external.push('Phải đặt trúng ấn rồi dùng phù công trước khi ấn hết hạn.');
    } else if (key==='tran') {
      const boards = bag.filter(i=>i.loai==='tran_ban' && i.tran_phap?.kieu);
      if (!ok || !boards.length) report.ready = false;
      external.push(boards.length ? 'Trận bàn trong túi · '+boards.map(i=>i.ten).join(', ') : 'Chưa thấy trận bàn trong túi.');
      for (const c of skills) {
        const w = c.bonusIf.when || {};
        const kind = w.ownFormation;
        const need = kind ? 'trận '+kind : 'ít nhất '+(w.ownFormations || 1)+' trận';
        external.push(c.ten+' · cần '+need+' đang dựng'+(kind && !boards.some(i=>i.tran_phap.kieu===kind)?' · chưa thấy bàn cùng loại':''));
      }
    } else if (ok && !km) {
      const setup = C('combat/setup');
      const unit = (setup.createPlayerSide || setup.taoBenTa)(nv,ct);
      const edict = C('combat/edict');
      const casts = unit.chieu.filter(c=>c.edict);
      if (casts.length) {
        const blocked = casts.map(c=>edict.righteousBlock({ta:unit},c));
        if (blocked.every(Boolean)) { report.ready=false; external.push(String(blocked[0])); }
        else external.push('Qua kiểm tra chính khí. Cần thi triển và đối phương phạm luật mới xác nhận hiệu lực.');
      } else external.push('Chưa thấy giới ngôn trong bộ chiêu chiến đấu.');
    }
  } catch { external.push('Chưa kiểm được điều kiện chiến đấu ngoài kinh mạch.'); }
  return report;
}
