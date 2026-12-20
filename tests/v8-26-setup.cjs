// Playwright page.evaluate callback. Disposable game profile only.
// Uses catalog items in a synthetic inventory, not an acquisition proof.
module.exports = function setup(input) {
  const {key, extendedMa = false, peer = false, realmKit = false} = typeof input === "string" ? {key: input} : input;
  const run = game.state.run, c = game.env.content;
  const api = name => {
    const [names, get] = __tuTienPatch['core/' + name];
    const values = get();
    return Object.fromEntries(names.split(',').map((k,i)=>[k,values[i]]));
  };
  const school = c.schools.get('school.' + key);
  if (!school) throw Error('Unknown school: ' + key);
  const K = api('character/kinh_mach'), S = api('familiar/slots');
  const kind = ({ngu_thu:'thu', khoi_loi:'khoi_loi', thi:'thi', quy:'hon'})[key] || null;
  const base = window.__schoolFixtureBase ||= structuredClone(run.nhanVat);
  const nv = run.nhanVat = structuredClone(base);
  nv.path = school.duong === 'ta' ? 'ta' : 'chinh';
  nv.canhGioi = 5;
  nv.tieuCanhGioi = peer ? 0 : 3;
  if (peer) {
    nv.theChat = 'the_chat.pham_the';
    nv.linhCan = {pham:'thien',he:[school.loc?.he?.find(h=>['kim','moc','thuy','hoa','tho'].includes(h)) || 'kim']};
    nv.chiSo = {than_thuc:20, ngo_tinh:20, khi_van:20, than_phap:20, can_cot:20, dao_tam:50, tam_ma:0};
    nv.tuoi = 500;
    nv.thuongThe = 0;
  } else {
    nv.theChat = 'the_chat.kiem_cot';
    nv.linhCan = {pham:'thien',he:['kim']};
  }
  nv.familiars = [];
  nv.familiarSlots = [];
  nv.petSlot = null;
  const km = nv.kinhMach = K.taoKinhMach(c.theChat.get(nv.theChat),nv.linhCan,
    {int:()=>42,pick:a=>a[0],shuffle:a=>a},c.linhCan.get('linh_can.' + nv.linhCan.pham));
  km.trangThai.fill('thong');
  const preferred = {
    phu:['ngung_thuy_phu_quyet'],tran:['khon_thach_tran_ky'],nho:['khai_mong_thu'],
    ma_huyet:['te_huyet_chuong','huyet_thu_an'],ma:extendedMa ? ['huyet_anh_chi','cau_hon_toa','am_cot_kiem'] : ['huyet_anh_chi','am_huyet_ma_bat'],
    hop_hoan:['phi_thoa_thuat','bang_co_ngoc_cot'],doc:['co_dinh']
  }[key] || [];
  const aux = realmKit ? ({phu:['item.cuu_thien_loi_phu'],tran:['item.tran_ban_tru_tien_kiem']})[key] || [] : ({phu:['item.hoa_dan_phu'],tran:['item.tran_ban_dang_la']})[key] || [];
  const matches = item => kind ? item.ngu_linh?.loai===kind :
    school.loc?.tag?.some(t=>item.tag?.includes(t)) || school.loc?.he?.some(h=>item.he?.includes(h));
  // Common defensive gear competes for real grid space. It is not school evidence.
  const support = realmKit ? ['huyen_vu_chien_giap','hung_tam_kinh','kim_thue_bao_y',
    'da_hanh_y','phi_liem_phong_y','thich_khong_xa_loi','dai_dia_tai_vat_kinh','huyen_vu_chan_kinh'] : [];
  const pool = [...c.items.values()].filter(i=>i.hinh && i.canh_gioi<=nv.canhGioi &&
    ['cong_phap','phap_khi'].includes(i.loai) && !i.tag?.includes('di_bao') && (matches(i) || support.includes(i.id.slice(5))));
  const rank = i => {
    const index = preferred.indexOf(i.id.slice(5));
    if (realmKit) {
      const tier = 20*i.canh_gioi + i.pham_cap;
      if (kind && K.loaiManh(i)==='tam_phap' && matches(i)) return 2000+tier;
      if (index>=0) return 1500-index;
      const armor = support.indexOf(i.id.slice(5));
      if (armor>=0) return 1200-armor;
      return tier + (i.chieu?.dang==='cong' ? 40 : 0);
    }
    if (index>=0) return 1000-index;
    if (kind && K.loaiManh(i)==='tam_phap') return 500-i.canh_gioi;
    return (i.chieu?.dang==='cong'?100:i.chieu?50:0) + (realmKit ? 10 : -1) * i.canh_gioi - (i.thuoc?10:0);
  };
  pool.sort((a,b)=>rank(b)-rank(a)||a.id.localeCompare(b.id));
  if (realmKit) {
    const primary = pool.filter(i=>matches(i) && i.chieu?.dang==='cong').slice(0,2);
    const essential = pool.filter(i=>rank(i)>=1400);
    pool.splice(0,pool.length,...new Set([...essential,...primary,...pool]));
  }
  nv.tuiDo = {};
  for (const id of aux) {
    if (!c.items.has(id)) throw Error('Missing auxiliary: '+id);
    nv.tuiDo[id]=3;
  }
  km.daLinhNgo=[];
  for (const item of pool) {
    if (kind && km.manh.some(q=>K.loaiManh(c.items.get(q.item))==='tam_phap') && K.loaiManh(item)==='tam_phap') continue;
    nv.tuiDo[item.id]=1;
    if (K.itemPlaceError(nv,item,item.id,-1)) {delete nv.tuiDo[item.id]; continue;}
    km.daLinhNgo.push(item.id);
    let accepted=false;
    for (const p of K.validPlacements(nv,c,item.id,[0,1,2,3])) {
      km.manh.push(p);
      const pieces = K.tinhKinhMach(nv,c).manh;
      if (pieces.length===km.manh.length && pieces.every(m=>m.thong)) {accepted=true;break;}
      km.manh.pop();
    }
    if (!accepted) {delete nv.tuiDo[item.id];km.daLinhNgo.pop();}
    if (km.manh.length >= (realmKit ? km.trangThai.length : 3)) break;
  }
  const plan=structuredClone(km.manh), ids=plan.map(p=>p.item);
  const active=K.tinhKinhMach(nv,c).manh.filter(m=>m.thong).map(m=>m.item.id);
  const matched=active.filter(id=>matches(c.items.get(id)));
  if (!matched.length || active.length!==ids.length) throw Error('No active matching piece: '+key);
  if (kind) {
    if (!S.openKinds(nv,c).includes(kind)) throw Error('Missing active opener: '+key);
    const template=({thu:'enemy.bach_linh_ho',khoi_loi:'enemy.moc_nhan_khoi',
      thi:'enemy.thi_khuyen',hon:'enemy.oan_linh'})[kind];
    if (!c.enemies.has(template)) throw Error('Thiếu mẫu đồng hành ' + template);
    const creature={id:'fixture-'+kind,kind,template,realm:realmKit ? nv.canhGioi : 0,stage:0,exp:0,
      aptitude:1,element:c.enemies.get(template).he?.[0] || 'vo_sac',
      skills:realmKit ? (c.enemies.get(template).chieu || []).slice(0,1) : [],traits:[],skillSlots:1,traitSlots:0};
    nv.familiars=[creature];
    const blocked=S.canEquip(nv,c,creature);
    if (blocked) throw Error(key+' '+blocked);
    S.equipFamiliar({run,content:c},creature);
  }
  const field=S.fieldFamiliars(nv,c).field.map(f=>f.kind);
  if (kind && !field.includes(kind)) throw Error('No deployed '+kind);
  return {key,plan,ids,aux,kind,field,active,matched,companions:structuredClone(nv.familiars),budget:S.budgetUsage(nv,c)};
};
