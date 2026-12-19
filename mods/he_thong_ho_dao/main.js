(() => {
  'use strict';
  const ID = 'he_thong_ho_dao';
  const VER = '0.1.0';
  const presets = [['Nhẹ',1,1,1], ['Chuẩn',2,1,2], ['Bá đạo',3,2,3], ['Nghịch thiên',5,3,4]];
  const stages = ['Quà tân thủ', 'Nhập đạo', 'Chọn hướng tu', 'Hoàn thiện build', 'Đã hoàn thành'];
  const paths = { kiem:'Kiếm tu', the:'Thể tu', phat:'Phật tu', khi:'Khí tu', phu:'Phù tu', tran:'Trận tu', dan:'Đan tu', am:'Nhạc tu', tu_do:'Tự do' };
  const grades = ['', 'Phàm', 'Hoàng', 'Huyền', 'Địa'];
  let tt, pending, registered = false, uncertain = false;
  const api = name => tt.core?.['character/' + name];
  const int = (v, max) => Number.isInteger(v) && v > 0 && v <= max;
  const check = c => c && int(c.stat,5) && int(c.qty,3) && int(c.cap,4) && typeof c.relic === 'boolean';
  const preset = i => ({preset:i, stat:presets[i][1], qty:presets[i][2], cap:presets[i][3], relic:false});
  const owned = (nv,id) => Number(nv.tuiDo[id] || 0);
  const gear = i => ['cong_phap','phap_khi'].includes(i.loai);
  const affinity = (nv,i) => (i.he || []).some(h => nv.linhCan?.he?.includes(h));
  const pieces = nv => nv.kinhMach?.manh || [];
  function suggest(nv, ct) {
    const scores = new Map();
    for (const id of new Set([...Object.keys(nv.tuiDo), ...pieces(nv).map(x => x.item)])) {
      const i = ct.items.get(id);
      if (!i || !gear(i)) continue;
      for (const k of i.tag || []) if (Object.hasOwn(paths,k))
        scores.set(k,(scores.get(k)||0) + (affinity(nv,i)?2:1) + (pieces(nv).some(x => x.item===id)?3:0));
    }
    return [...scores].sort((a,b)=>b[1]-a[1])[0]?.[0] || 'tu_do';
  }
  const excludedTags = new Set(['di_bao','rieng_bi_canh','chi_khai_bao','nghich','ma','thi','quy','hop_hoan','doc']);
  function eligibleGift(nv, item, cap) {
    return !!item && gear(item) && Number.isInteger(item.canh_gioi) && item.canh_gioi <= nv.canhGioi &&
      int(item.pham_cap,cap) && !item.thuoc && !item.tag?.some(tag => excludedTags.has(tag));
  }
  function gift(nv, ct, config, path) {
    const pool = [...ct.items.values()].filter(item => eligibleGift(nv,item,config.cap));
    const score = i => (i.tag?.includes(path)?20:0) + (affinity(nv,i)?10:0) + (!owned(nv,i.id)?5:0) + i.pham_cap;
    const best = pool.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id))[0];
    return best && {id:best.id, stat:config.stat, qty:config.qty};
  }
  function active(nv,ct,id) {
    const km = api('kinh_mach')?.tinhKinhMach;
    return !!km && km(nv,ct).manh.some(m => m.thong && (m.item?.id || m.item)===id);
  }
  function fit(nv,ct,path) {
    const km = api('kinh_mach');
    if (!km?.validPlacements) return null;
    const ids = Object.keys(nv.tuiDo).filter(id => owned(nv,id)>0 && gear(ct.items.get(id)||{}));
    const rank = id => (ct.items.get(id).tag?.includes(path)?2:0) + Number(affinity(nv,ct.items.get(id)));
    for (const id of ids.sort((a,b)=>rank(b)-rank(a))) {
      if (pieces(nv).some(x=>x.item===id)) continue;
      for (const p of km.validPlacements(nv,ct,id,[0,1,2,3])) {
        const sim = {...nv,kinhMach:{...nv.kinhMach,manh:[...pieces(nv),p]}};
        if (active(sim,ct,id)) return {id,x:p.x,y:p.y,rotation:p.xoay,count:0};
      }
    }
    return null;
  }
  function read(raw) {
    if (raw === undefined) return {v:1,stage:0,config:preset(1)};
    if (raw?.v!==1 || !int(raw.stage,4) || !check(raw.config) || !Number.isInteger(raw.config.preset) || !int(raw.config.preset+1,4) ||
        !raw.last?.id || !int(raw.last.stat,5) || !int(raw.last.qty,3) ||
        (raw.stage===4 && raw.task) || (raw.stage>=3 && !Object.hasOwn(paths,raw.path)) ||
        (raw.stage===3 && raw.task && !raw.task.target?.id) ||
        (raw.task && (!int(raw.task.gift?.stat,5) || !int(raw.task.gift.qty,3) || !raw.task.gift.id)))
      throw Error('Không đọc được tiến độ. Đã khóa nhận thưởng.');
    return raw;
  }
  function plan(ctx, data, config, path) {
    const nv = ctx.run.nhanVat, ct = ctx.content, s = data.stage;
    const p = data.task || {gift:gift(nv,ct,config,path), path, target:s===3 ? fit(nv,ct,path) : null};
    const accept = s>0 && !data.task;
    const bounds = data.task ? data.config : config;
    let reason = '';
    if (ctx.run.ketThuc || ctx.run.tran || ctx.run.active || ctx.run.realmTrip || ctx.enc?.hang)
      reason = 'Hãy trở lại bản đồ ngoài trận và sự kiện.';
    else if (!p.gift) reason = 'Thiếu dữ liệu quà.';
    else if (!eligibleGift(nv,ct.items.get(p.gift.id),bounds.cap) || p.gift.stat!==bounds.stat ||
        p.gift.qty!==bounds.qty || !Object.hasOwn(paths,p.path))
      reason = 'Quà không còn khớp giới hạn hoặc dữ liệu khi chốt. Đã khóa nhận thưởng.';
    else if (s===3 && !p.target) reason = 'Chưa tìm thấy mảnh trong túi đặt vừa. Hãy mở hoặc dọn ô kinh mạch rồi cập nhật.';
    else if (!accept && s===1 && nv.canhGioi<1) reason = 'Cần đạt Luyện Khí.';
    else if (!accept && s===3 && !owned(nv,p.target.id) && !pieces(nv).some(x=>x.item===p.target.id))
      reason = 'Mảnh đã chốt không còn trong túi. Hãy kiếm lại mảnh để tiếp tục.';
    else if (!accept && s===3 && (!pieces(nv).some(x=>x.item===p.target.id) || !active(nv,ct,p.target.id)))
      reason = 'Hãy tự gắn mảnh đã chọn vào ô đã thông rồi cập nhật.';
    else if (!accept && !api('tui_do').conCho(nv,ct,p.gift.id)) reason = 'Túi đầy. Hãy dọn chỗ rồi cập nhật.';
    return {p,accept,reason};
  }
  // The game commits cloned run + meta together only after a successful synchronous action.
  function action(ctx, token, mod) {
    const cmd = pending;
    if (!cmd || cmd.token!==token || cmd.used) return 'khong_tick';
    cmd.used = true;
    const nv = ctx.run.nhanVat, d = read(mod.data());
    if (ctx.run.seed!==cmd.seed || ctx.run.kiep!==cmd.life || d.stage===4 || JSON.stringify(d)!==cmd.before || !check(cmd.config)) return 'khong_tick';
    const {p,accept,reason} = plan(ctx,d,cmd.config,cmd.path);
    if (reason || JSON.stringify(p)!==cmd.preview) return 'khong_tick';
    const next = {...d,config:cmd.config};
    if (accept) {
      next.task = p;
      if (d.stage===2) next.path = p.path;
    } else {
      const g = p.gift, old = owned(nv,g.id), base = nv.chiSo.ngo_tinh;
      if (!Number.isFinite(base)) return 'khong_tick';
      const ok = api('tui_do').nhanVaoTui(ctx,g.id,g.qty,'other');
      api('stats').changeStat(ctx,'ngo_tinh',g.stat);
      // Unexpected interception must abort the complete transaction, never commit half a gift.
      if (!ok || owned(nv,g.id)!==old+g.qty || nv.chiSo.ngo_tinh!==base+g.stat)
        throw Error('Quà bị thay đổi khi phát. Hủy giao dịch.');
      next.stage = d.stage===0 && nv.canhGioi>=1 ? 2 : d.stage+1;
      next.last = g;
      delete next.task;
    }
    mod.setData(next);
    cmd.expected = JSON.stringify(next);
    return 'khong_tick';
  }
  function mount(host) {
    let config, life, path, message='';
    const draw = () => {
      host.replaceChildren();
      const add = (tag,key,text='',parent=host) => {
        const e=document.createElement(tag);
        e.dataset.hd=key; e.textContent=text;
        e.style.cssText='display:block;max-width:100%;margin:6px 0;line-height:1.5;overflow-wrap:anywhere';
        if (tag==='button') { e.type='button'; e.className='nut-chinh'; e.style.padding='7px 14px'; }
        parent.append(e); return e;
      };
      add('h3','title','Đinh! · Hệ Thống Hộ Đạo');
      add('button','refresh','Cập nhật').onclick=()=>{message='';draw();};
      const status=add('div','status',message);
      status.setAttribute('role','status');
      try {
        const state=tt.state(), run=state.run;
        if (!run || run.ketThuc) {status.textContent='Hãy vào một kiếp đang chơi.';return;}
        if (!registered || uncertain || state.saveFailed || state.saveLock || tt.game.locked || !tt.game.modAction || !api('stats')?.changeStat || !api('tui_do')?.nhanVaoTui || !api('tui_do')?.conCho)
          throw Error('Chưa xác nhận được API hoặc trạng thái lưu. Đã khóa nhận thưởng.');
        const d=read(run.modData?.[ID]), nv=run.nhanVat, ct=tt.game.env.content;
        const key=JSON.stringify([run.seed,run.kiep]);
        if (life!==key) {life=key; config={...d.config}; path=d.path || suggest(nv,ct);}
        add('h4','stage',stages[d.stage]);
        const describe=g=>'+'+g.stat+' Ngộ tính · '+ct.items.get(g.id).ten+' ×'+g.qty+' ('+grades[ct.items.get(g.id).pham_cap]+')';
        if (d.last) add('div','last','Đã nhận · '+describe(d.last));
        if (d.stage===4) return;
        const input=(key,label,values,value,change)=>{
          const row=add('label','field',label);
          const field=add(values?'select':'input',key,'',row);
          if (values) {
            for (const [v,t] of Object.entries(values)) field.add(new Option(t,v));
            field.value=value;
          } else {field.type='checkbox';field.checked=value;}
          field.onchange=()=>{change(values?field.value:field.checked); message='';draw();};
        };
        input('preset','Mức hỗ trợ',presets.map(a=>a[0]),config.preset,v=>{config=preset(+v);});
        for (const [k,label,n] of [['stat','Điểm Ngộ tính',5],['qty','Số món',3],['cap','Trần phẩm',4]])
          input(k,label,Object.fromEntries(Array.from({length:n},(_,j)=>[j+1,k==='cap'?grades[j+1]:String(j+1)])),config[k],v=>{config[k]=+v;});
        add('div','limits','Tối đa +5 Ngộ tính, 3 bản cùng món, phẩm Địa. Quà không vượt cảnh giới hiện tại.');
        input('relic','Cho phép Dị Bảo · chưa có nhiệm vụ Dị Bảo trong bản này',null,config.relic,v=>{config.relic=v;});
        if (d.stage===2 && !d.task) {
          add('div','suggest','Gợi ý theo hệ và trang bị · '+paths[suggest(nv,ct)]);
          input('direction','Chọn hướng tu',paths,path,v=>{path=v;});
        }
        if (d.path) add('div','path','Hướng đã chọn · '+paths[d.path]);
        if (d.stage===1) add('div','goal','Đạt cảnh giới Luyện Khí.');
        if (d.stage===0 && nv.canhGioi>=1) add('div','skip','Đã đạt Luyện Khí. Bỏ qua thưởng Nhập đạo.');
        const {p,accept,reason}=plan({run,content:ct},d,config,path);
        if (p.target) add('div','target',(owned(nv,p.target.id)?'Trong túi · ':'Mảnh đã chốt · ')+(ct.items.get(p.target.id)?.ten || p.target.id)+' · thử cột '+(p.target.x+1)+', hàng '+(p.target.y+1)+', xoay '+p.target.rotation+'. Tự gắn vào bộ đang dùng.');
        if (p.gift && ct.items.has(p.gift.id)) add('div','preview',(d.task?'Đã chốt · ':'Xem trước · ')+describe(p.gift));
        if (d.task) add('div','fixed','Điều chỉnh chỉ áp dụng cho nhiệm vụ tiếp theo.');
        if (reason) add('div','reason',reason);
        const button=add('button',accept?'accept':'claim',accept?'Nhận nhiệm vụ':d.stage?'Nhận thưởng':'Nhận quà tân thủ');
        button.disabled=!!reason;
        button.onclick=()=>{
          if (button.disabled || pending || uncertain || !host.contains(button)) return;
          button.disabled=true;
          const cmd={token:'stage-'+d.stage,seed:run.seed,life:run.kiep,before:JSON.stringify(d),preview:JSON.stringify(p),path,config:{...config}};
          pending=cmd;
          try {
            if (!tt.state().saveFailed && !tt.state().saveLock && !tt.game.locked) tt.game.modAction(ID,'quest',cmd.token);
            const after=tt.state();
            if (cmd.expected && JSON.stringify(after.run?.modData?.[ID])===cmd.expected && !after.saveFailed)
              message=accept?'Đã chốt nhiệm vụ và phần thưởng.':'Đinh! Đã nhận '+describe(p.gift)+' trong kiếp này. Game tự lưu.';
            else if (cmd.expected || after.error || after.saveFailed) uncertain=true;
            else message='Chưa thực hiện. Kiểm tra lại điều kiện và bản lưu.';
          } catch { uncertain=true; }
          finally {pending=null;draw();}
        };
      } catch (err) {status.textContent='Không thể tiếp tục · '+err.message;}
    };
    draw();
  }
  (window.tuTienMods ||= []).push({
    id:ID,name:'Hệ Thống Hộ Đạo',version:VER,apiVersion:1,
    boot(game,mod) {tt=game; if (mod?.addAction) {mod.addAction('quest',action);registered=true;}},
    ready(game,mod) {tt=game; (mod?.ui || tt.ui).addPanel({id:ID+'_panel',title:'Hệ Thống Hộ Đạo',icon:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 2L29 7V16Q27 25 16 30Q5 25 3 16V7Z" fill="#17645e" stroke="#ecc77b"/><path d="M16 6L19 14L24 16L19 18L16 26L13 18L8 16L13 14Z" fill="#ffe1a7"/></svg>'),mount});}
  });
})();
/*@CAP_NHAT v1 · Kiểm bản mới từ GitHub. Khối này do tools/phat_hanh.py chép từ shared/cap-nhat.js: sửa ở shared/ rồi chạy lại tool, đừng sửa tay trong main.js.*/
;(function (ID, VER, TEN) {
  'use strict';
  // Mỗi mod mang một bản khối này. Các bản cùng ghi danh vào window.__VKCN; sau vài giây, bản có số SNV cao nhất
  // đứng ra kiểm một lần cho mọi mod (đọc versions.json trên GitHub) và hiện MỘT thẻ báo chung.
  // Không tự cài âm thầm: chỉ cài khi người chơi bấm "Cập nhật". Tắt kiểm: màn Mods → mod → "Kiểm bản mới từ GitHub".
  const SNV = 1;
  const REPO = 'JimmyHuy-Network/van-kiep-tu-tien-mods';
  const NHANH = 'main';
  const R = window.__VKCN || (window.__VKCN = { mods: {}, impl: {} });
  R.mods[ID] = { ver: VER, ten: TEN };
  if (!R.impl[SNV]) R.impl[SNV] = taoBo;
  if (!R.hen) R.hen = setTimeout(() => { try { const v = Math.max(...Object.keys(R.impl).map(Number)); R.bo = R.impl[v](); } catch (e) { console.warn('[cap-nhat]', e); } }, 8000);

  function taoBo() {
    const RAW = 'https://raw.githubusercontent.com/' + REPO + '/' + NHANH + '/';
    const TRANG = 'https://github.com/' + REPO;
    const LS_CFG = 'vkcn:cfg', LS_LAN = 'vkcn:lan', LS_DESAU = 'vkcn:desau';
    const doc = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
    const ghi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
    const cfg = () => Object.assign({ gio: 6 }, doc(LS_CFG, {}));
    // Công tắc của từng mod nằm ở tùy chọn mod trong màn Mods (mod.yaml → options.kiem_ban_moi), game lưu ở 'tu-tien:mods'.
    const batCho = (id) => { const o = (doc('tu-tien:mods', {}).options || {})[id] || {}; return o.kiem_ban_moi !== false; };
    // So số bản theo từng cụm số: 4.6.3-tm3-2145 → [4,6,3,3,2145]; 0.10.0 > 0.9.0.
    const so = (v) => (String(v || '').match(/\d+/g) || []).map(Number);
    const hon = (a, b) => { const x = so(a), y = so(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; };
    let DS = null; // versions.json lần đọc gần nhất

    async function docDs() {
      const r = await fetch(RAW + 'versions.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('GitHub trả HTTP ' + r.status);
      DS = await r.json();
      return DS;
    }

    async function kiem(tay) {
      ghi(LS_LAN, Date.now());
      let ds;
      try { ds = await docDs(); } catch (e) { if (tay) the([], 'Không đọc được danh sách bản mới: ' + (e.message || e)); return []; }
      const desau = doc(LS_DESAU, {});
      const moi = [];
      for (const [id, m] of Object.entries(R.mods)) {
        const xa = ds.mods && ds.mods[id];
        if (!xa || !hon(xa.version, m.ver)) continue;
        if (!tay && (!batCho(id) || desau[id] === xa.version)) continue;
        moi.push({ id, cu: m.ver, ten: xa.ten || m.ten, xa });
      }
      if (moi.length || tay) the(moi, moi.length ? '' : 'Các mod đều đang ở bản mới nhất.');
      return moi;
    }

    // ── kho mod của game: IndexedDB 'tu-tien-mods', bảng 'mods' (khóa id). Không tạo kho nếu chưa có. ──
    const moKho = (ten, ban, nangCap) => new Promise((ok, no) => {
      const rq = ban ? indexedDB.open(ten, ban) : indexedDB.open(ten);
      let moiTao = false;
      rq.onupgradeneeded = () => { if (nangCap) nangCap(rq.result); else { moiTao = true; try { rq.transaction.abort(); } catch (e) { /* bỏ qua */ } } };
      rq.onsuccess = () => { if (moiTao) { rq.result.close(); no(new Error('chưa có kho ' + ten)); } else ok(rq.result); };
      rq.onerror = () => no(rq.error || new Error('không mở được kho ' + ten));
    });
    const lam = (db, bang, che, f) => new Promise((ok, no) => {
      const tx = db.transaction(bang, che); let kq; const q = f(tx.objectStore(bang));
      if (q) q.onsuccess = () => { kq = q.result; };
      tx.oncomplete = () => ok(kq); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error || new Error('giao dịch bị hủy'));
    });
    const khoGame = async () => { const db = await moKho('tu-tien-mods'); if (!db.objectStoreNames.contains('mods')) { db.close(); throw new Error('chưa có kho mod của game'); } return db; };
    const khoRieng = () => moKho('vkcn', 1, (db) => db.createObjectStore('truoc', { keyPath: 'id' }));
    const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

    async function capNhat(id) {
      const ds = DS || await docDs();
      const xa = ds.mods && ds.mods[id];
      if (!xa) throw new Error('không thấy ' + id + ' trong versions.json');
      const kho = await khoGame();
      let cu;
      try { cu = await lam(kho, 'mods', 'readonly', (s) => s.get(id)); } finally { kho.close(); }
      if (!cu) throw new Error('Mod này không nằm trong kho mod của game (chạy từ thư mục app hoặc userscript). Tải zip ở GitHub rồi thay tay.');
      // Tải từng file của bản mới, đối chiếu sha256 với versions.json (GitHub giữ bộ nhớ đệm ~5 phút: lệch thì thử lại sau).
      const files = {};
      for (const [duong, sha] of Object.entries(xa.files || {})) {
        const r = await fetch(RAW + 'mods/' + id + '/' + duong + '?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) throw new Error('Tải ' + duong + ' lỗi HTTP ' + r.status);
        const buf = await r.arrayBuffer();
        if (hex(await crypto.subtle.digest('SHA-256', buf)) !== sha) throw new Error('GitHub chưa đồng bộ xong ' + duong + ' (bộ nhớ đệm vài phút). Thử lại sau ít phút.');
        files[duong] = buf;
      }
      if (!files['main.js'] || !files['mod.yaml']) throw new Error('bản mới thiếu main.js hoặc mod.yaml');
      const yaml = new TextDecoder().decode(files['mod.yaml']);
      if (!new RegExp('^id:\\s*' + id + '\\s*$', 'm').test(yaml)) throw new Error('mod.yaml bản mới không đúng id ' + id);
      if (((yaml.match(/^version:\s*(.+?)\s*$/m) || [])[1] || '').replace(/^["']|["']$/g, '') !== xa.version) throw new Error('mod.yaml bản mới không khớp số bản ' + xa.version);
      try { new Function(new TextDecoder().decode(files['main.js'])); } // chỉ dịch thử, không chạy
      catch (e) { if (e instanceof SyntaxError) throw new Error('Bản mới lỗi cú pháp, giữ bản cũ: ' + e.message); }
      // Giữ bản đang cài để quay về được.
      const rieng = await khoRieng();
      try { await lam(rieng, 'truoc', 'readwrite', (s) => s.put(Object.assign({}, cu, { truocKhi: xa.version, luuLuc: Date.now() }))); } finally { rieng.close(); }
      // Ghi bản mới như game cài từ link: file chữ lưu ArrayBuffer; nguồn 'url' trỏ zip cố định để nút "Kiểm bản mới" của game cũng dùng được.
      const url = RAW + (xa.zip || ('dist/' + id + '.zip'));
      const ten = ((yaml.match(/^name:\s*(.+?)\s*$/m) || [])[1] || cu.name || id).replace(/^["']|["']$/g, '');
      const moi = Object.assign({}, cu, { name: ten, version: xa.version, files, source: 'url', url, label: url, updatedAt: Date.now() });
      const kho2 = await khoGame();
      try { await lam(kho2, 'mods', 'readwrite', (s) => s.put(moi)); } finally { kho2.close(); }
      try { navigator.serviceWorker && navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage({ type: 'mod-changed', id }); } catch (e) { /* bỏ qua */ }
      return xa.version;
    }

    async function quayVe(id) {
      const rieng = await khoRieng();
      let cu;
      try { cu = await lam(rieng, 'truoc', 'readonly', (s) => s.get(id)); } finally { rieng.close(); }
      if (!cu) throw new Error('chưa có bản trước của ' + id);
      const rec = Object.assign({}, cu, { updatedAt: Date.now() }); delete rec.truocKhi; delete rec.luuLuc;
      const kho = await khoGame();
      try { await lam(kho, 'mods', 'readwrite', (s) => s.put(rec)); } finally { kho.close(); }
      try { navigator.serviceWorker && navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage({ type: 'mod-changed', id }); } catch (e) { /* bỏ qua */ }
      return rec.version;
    }

    // ── thẻ báo (góc dưới trái) ──
    function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
    function nut(chu, f, chinh) {
      const b = el('button', 'margin:4px 6px 0 0;padding:4px 10px;border-radius:6px;cursor:pointer;font-size:13px;border:1px solid ' + (chinh ? '#7a1f1a;background:#a8322a;color:#fff;font-weight:700' : '#8a7a5a;background:#f6efe0;color:#3a2e1e'), chu);
      b.onclick = f; return b;
    }
    function the(moi, thongBao) {
      const cu = document.getElementById('vkcn-the'); if (cu) cu.remove();
      const hop = el('div', 'position:fixed;left:12px;bottom:12px;z-index:2147483000;max-width:360px;background:#fbf6ea;color:#2b2418;border:1px solid #8a7a5a;border-radius:10px;box-shadow:0 4px 18px rgba(0,0,0,.35);padding:10px 12px;font:13px/1.45 system-ui,sans-serif');
      hop.id = 'vkcn-the';
      hop.append(el('div', 'font-weight:700;margin-bottom:4px', moi.length ? '🔔 Có bản mod mới' : '🔔 Kiểm bản mod'));
      if (thongBao) hop.append(el('div', '', thongBao));
      for (const m of moi) {
        const dong = el('div', 'border-top:1px dashed #c8b98f;margin-top:6px;padding-top:6px');
        dong.append(el('div', 'font-weight:600', m.ten + ': ' + m.cu + ' → ' + m.xa.version));
        if (m.xa.ghiChu) dong.append(el('div', 'opacity:.85;white-space:pre-line', String(m.xa.ghiChu).slice(0, 400)));
        const kq = el('div', 'margin-top:2px;color:#7a1f1a');
        dong.append(
          nut('⬇ Cập nhật', async (ev) => {
            ev.target.disabled = true; kq.textContent = 'Đang tải…';
            try {
              const v = await capNhat(m.id);
              kq.textContent = 'Đã cài ' + v + '. Tải lại trang (F5) để chạy bản mới.';
              kq.append(' ', nut('Tải lại ngay', () => location.reload(), true));
            } catch (e) { kq.textContent = String((e && e.message) || e); ev.target.disabled = false; }
          }, true),
          nut('Để sau', () => { const d = doc(LS_DESAU, {}); d[m.id] = m.xa.version; ghi(LS_DESAU, d); dong.remove(); if (!hop.querySelector('button[data-c]')) hop.remove(); }),
          kq);
        dong.querySelector('button').dataset.c = '1';
        hop.append(dong);
      }
      const chan = el('div', 'margin-top:8px;font-size:12px;opacity:.8');
      const a = el('a', 'color:#7a4a1a', 'Xem trên GitHub'); a.href = TRANG + '/releases'; a.target = '_blank'; a.rel = 'noopener noreferrer';
      chan.append(a, el('span', '', ' · Tắt kiểm: màn Mods → mod → "Kiểm bản mới từ GitHub".'));
      hop.append(chan, nut('Đóng', () => hop.remove()));
      (document.body || document.documentElement).append(hop);
    }

    // ── lịch kiểm: lúc mở game (nếu đã quá N giờ từ lần trước), rồi mỗi 30 phút xem đã tới hạn chưa ──
    const toiHan = () => Date.now() - (Number(doc(LS_LAN, 0)) || 0) >= cfg().gio * 3600e3;
    const coModBat = () => Object.keys(R.mods).some(batCho);
    const thu = () => { if (coModBat() && toiHan()) kiem(false).catch((e) => console.warn('[cap-nhat]', e)); };
    thu();
    setInterval(thu, 30 * 60e3);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) thu(); });
    const api = { kiem: () => kiem(true), capNhat, quayVe, cfg: (o) => (o ? ghi(LS_CFG, Object.assign(cfg(), o)) : cfg()), mods: R.mods };
    Object.assign(R, api);
    return api;
  }
})("he_thong_ho_dao", "0.1.0", "Hệ Thống Hộ Đạo");
/*@HET CAP_NHAT*/
