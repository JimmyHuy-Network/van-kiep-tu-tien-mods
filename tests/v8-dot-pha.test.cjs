// Luật của Chẩn đoán Đột phá, chạy với một game giả: node --test tests/v8-dot-pha.test.cjs
// Game giả chỉ có vài luật mà chẩn đoán dựa vào. Luật đó có đúng game thật hay không thì tests/v8-dot-pha-live.cjs kiểm.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..'), source = readFileSync(path.join(root, 'tools/htt_v8/them/28-chan-doan-dot-pha.js'), 'utf8');
const between = (from, to) => { const a = source.indexOf(from), b = source.indexOf(to, a); assert.ok(a >= 0 && b > a, 'Không tìm được đoạn ' + from); return source.slice(a, b); };
// Chế độ nghiêm ngặt để mọi lần ghi vào dữ liệu đã đóng băng đều thành lỗi.
const code = "'use strict';" + between('/* Kẹt bình cảnh theo đúng game', '/* ── vẽ ── */') + between('function huyDpChu(', '/* Dò trong console');

const names = ['Phàm Nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần'], items = new Map([
  ['dan.manh', {id:'dan.manh', ten:'Đan mạnh', dot_pha:{ti_le:.15}}],
  ['dan.pha_ai', {id:'dan.pha_ai', ten:'Phá Ải Đan', dung:[{pha_binh_canh:{canh_gioi:2}}]}],
  ['dan.duong', {id:'dan.duong', ten:'Dưỡng Phẩm Đan', dung:[{duong_pham:{canh_gioi:2, nam:20}}]}],
  ['dan.tinh', {id:'dan.tinh', ten:'Tĩnh Tâm Đan', dung:[{tam_ma:-12}]}],
]);
const RATE = .4327;   // con số riêng của game giả, để thấy ngay nếu nó lọt ra lời chẩn đoán

// Lượt chơi mẫu: Trúc Cơ Đại viên mãn đầy tu vi, khỏe, ngồi được, không ai hộ pháp. nv, run ghi đè; rows là bảng yếu tố của game.
function life({nv = {}, run = {}, rows = [], blocked = '', demon = null, floor = () => false} = {}) {
  const hero = {canhGioi:2, tieuCanhGioi:3, tuVi:100, tuoi:50, binhCanh:0, thuongThe:0, linhCan:{pham:'thien'}, chiSo:{tam_ma:0}, tuiDo:{}, kinhMach:{}, ...nv};
  const state = {nam:1000, nhipCuoi:998, viTri:'nha', nhanVat:hero, flags:{}, npc:{}, companions:[], daKhamPha:['nha'], ...run};
  const early = x => x.canhGioi === 0 ? (x.tuVi >= 100 ? 0 : 3) : x.tieuCanhGioi === 3 ? (x.tuVi >= 100 ? 0 : 1) : x.tieuCanhGioi === 2 ? 2 : 3;
  const reason = ctx => {   // như game: chỉ báo lý do đầu tiên
    const x = ctx.run.nhanVat;
    return early(x) >= 3 ? 'Chưa tới Hậu kỳ' : x.canhGioi === 4 && !ctx.run.flags.ngo_dao ? 'Chưa ngộ đạo' : blocked;
  };
  const core = {
    'kernel/realms':{CANH_GIOI_MAX:5, TIEU_MAX:3, tuViCan:() => 100, canhGioi:i => ({ten:names[i], namXungKich:[0, .5, 1, 2, 5, 10][i]})},
    'kernel/time':{namLanhHet:x => [0, 1, 4, 9][x.thuongThe]},
    'progress/dot_pha':{
      trangThaiSom:early,
      chuanBiDotPha:ctx => ({chan:reason(ctx), som:early(ctx.run.nhanVat), nguon:rows.map(([ma, gt]) => ({ma, gt, ten:ma})), tiLe:RATE, tamMa:demon, cho:{quay:.2, doYen:'Tạm yên', lyDoQuay:[]},
        pillOptions:Object.keys(ctx.run.nhanVat.tuiDo).filter(id => items.get(id)?.dot_pha).map(id => ({id})), thieuDot:[20, 40].map(nam => ({nam, duoc:90 - ctx.run.nhanVat.tuoi - nam > 1})), capOptions:[]}),
      tiLeDotPha:(ctx, choice) => floor(choice.dan) ? 0 : RATE,
      tuDotPha:(ctx, dp) => ({dan:dp.pillOptions.map(o => o.id)}),
      tamMaHieuDung:() => demon?.diem ?? 0, mucTamMa:x => x >= 40 ? 'boss' : x >= 15 ? 'tinh_anh' : 'thuong',
      breakthroughPillBlockReason:() => '',
    },
    'progress/be_quan':{chuanBiBeQuan:() => ({chan:blocked})},
    'character/character':{atBottleneck:x => x.tieuCanhGioi === 3 && x.tuVi >= 100 && x.binhCanh < 60, binhCanhThreshold:() => 60, activeObstacle:() => undefined, thoNguyenToiDa:() => 90},
    'character/linh_can':{isNoRoot:x => x === 'vo'}, 'character/kinh_mach':{tinhKinhMach:() => ({coCongPhapThong:false})}, 'character/path':{pathOf:() => 'chinh'},
    'character/npc':{hoPhap:ctx => ctx.run.npc[ctx.run.companions[0]?.npc] || Object.values(ctx.run.admin || {}).map(a => a.guardInvite && ctx.run.npc[a.guardInvite.npc]).find(Boolean)},
    'character/npc_items':{npcLifespan:n => n.tho}, 'encounter/bien_co':{rutBienCo:(ctx, kind, slot) => ctx.rngFor('bien_co:' + slot).weighted([], () => 1)},
    // như game: 3% thọ tối đa, máu dưới một phần mười thì gấp ba, có phi hành pháp bảo thì rẻ hơn
    'combat/actions':{giaBoChay:({ta, dich}) => ({nam:Math.ceil(.03 * ta.thoNguyenToiDa * (ta.khiHuyet < ta.khiHuyetToiDa / 10 ? 3 : 1) * (ta.escapeCostFactor ?? 1) * dich.filter(x => x.khiHuyet > 0).length)})},
    'character/tui_do':{equippedVehicle:x => x.phiHanh},
    'balance/encounter':{BEAT_YEARS:5}, 'balance/breakthrough':{SO_DAN_TOI_DA:2, TAM_MA_ELITE_AT:15},
  };
  const ctx = {run:state, content:{items}, rngFor:() => assert.fail('không được đọc dãy ngẫu nhiên thật của kiếp')};
  return {ctx, core, game:{canDo:() => !state.tran && !state.active && !state.realmTrip && early(hero) < 3 && !blocked, cantDoReason:() => 'Game chưa cho'}};
}
function diagnose({ctx, core, game, travel = () => null}) {
  const C = name => core[name] || {}, fn = (name, key) => typeof C(name)[key] === 'function' ? C(name)[key] : null, yen = (f, d = null) => { try { return f(); } catch { return d; } };
  const api = vm.runInNewContext(code + '\n;({huyDpDoc, huyDpTom, huyDpChu, huyKetBinh, huyTichBinh, huyCauKetBinh});', {window:{}, C, fn, yen, G:() => game, num:n => String(n), yrs:n => n + ' năm', diMat:n => n + ' năm đường',
    realmName:(c, t) => names[c] + ' ' + ['Sơ kỳ', 'Trung kỳ', 'Hậu kỳ', 'Đại viên mãn'][t], tenCG:c => names[c], placeName:(_, slot) => slot, itemName:(_, id) => items.get(id)?.ten || id,
    itemsBy:(_, ok) => [...items.values()].filter(it => yen(() => ok(it), false)), travelY:(_, slot) => travel(slot)});
  const d = JSON.parse(JSON.stringify(api.huyDpDoc(ctx))), t = api.huyDpTom(d);
  return {d, title:t.tieuDe, line:t.cau, all:[t.tieuDe, t.cau, ...api.huyDpChu(ctx), JSON.stringify(d)].join('\n'), stuck:api.huyKetBinh(ctx.run.nhanVat), progress:api.huyTichBinh(ctx.run.nhanVat), card:near => api.huyCauKetBinh(ctx, near)};
}
const freeze = o => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); } return o; };
const missing = d => d.batBuoc.filter(b => b.ok === false).map(b => b.ma), row = (d, ma) => d.sau.find(x => x.ma === ma), task = (d, ma) => d.chuanBi.find(v => v.ma === ma), tasks = (d, group) => d.chuanBi.filter(v => v.nhom === group).map(v => v.ma);

test('Nêu hết điều kiện còn thiếu dù game chỉ báo điều đầu tiên, dòng kết luận nói cùng danh sách việc', () => {
  const {d, title, line} = diagnose(life({nv:{canhGioi:4, tieuCanhGioi:1, tuVi:50}, run:{realmTrip:{}}, blocked:'Nơi này là tử địa'}));
  assert.equal(d.ketLuan, 'thieu');
  assert.deepEqual(missing(d), ['ranh', 'tu_vi', 'ngo_dao', 'cho']);
  assert.deepEqual(tasks(d, 'phai'), ['ranh', 'tu_vi', 'ngo_dao', 'cho']);
  assert.equal(title, 'Chưa xung kích được');
  assert.equal(line, 'Cần: làm xong việc đang dở, bế quan lên Đại viên mãn, ngộ đạo khi bế quan ở Nguyên Anh Đại viên mãn và 1 việc nữa.');
  assert.equal(d.batBuoc.find(b => b.ma === 'cho').ly, 'Nơi này là tử địa.', 'Giữ nguyên lý do của game');
});

test('Phàm Nhân: phải đầy tu vi, không linh căn thì phải có công pháp', () => {
  assert.deepEqual(missing(diagnose(life({nv:{canhGioi:0, tieuCanhGioi:0, tuVi:99, linhCan:{pham:'vo'}}})).d), ['tu_vi', 'dan_khi']);
  assert.deepEqual(missing(diagnose(life({nv:{canhGioi:0, tieuCanhGioi:0, linhCan:{pham:'vo'}}, run:{flags:{co_cong_phap:true}}})).d), []);
});

test('Đủ, còn sớm và đã ở đỉnh là ba kết luận khác nhau', () => {
  assert.equal(diagnose(life()).title, 'Đủ điều kiện xung kích');
  assert.equal(diagnose(life({nv:{tieuCanhGioi:2}, rows:[['som', -.2]]})).title, 'Xung kích được nhưng còn sớm');
  assert.equal(diagnose(life({nv:{canhGioi:5}})).title, 'Đã ở đỉnh nhân giới');
});

test('Bảng của mod lệch với game thì theo game và nói rõ', () => {
  const extra = life(); extra.core['progress/dot_pha'].chuanBiDotPha = ctx => ({...life().core['progress/dot_pha'].chuanBiDotPha(ctx), chan:'Luật mới của game'});
  const a = diagnose(extra).d;
  assert.deepEqual([a.ketLuan, a.batBuoc.at(-1).ma, a.batBuoc.at(-1).ly], ['thieu', 'khac', 'Luật mới của game.']);

  const looser = life({nv:{canhGioi:4}, run:{flags:{}}}); const old = looser.core['progress/dot_pha'].chuanBiDotPha;
  looser.core['progress/dot_pha'].chuanBiDotPha = ctx => ({...old(ctx), chan:''});
  const b = diagnose(looser).d, enlightened = b.batBuoc.find(x => x.ma === 'ngo_dao');
  assert.deepEqual([b.ketLuan, enlightened.ok], ['du', null]);
  assert.match(enlightened.ly, /game báo không chặn vì điều này/);
});

test('Không đọc được gì thì nói rõ, không báo đủ và không văng lỗi', () => {
  assert.equal(diagnose({...life(), core:{}}).title, 'Chưa kết luận được');
  const full = life({nv:{thuongThe:1}, rows:[['dao_tam', .1]]});
  for (const [module, name, says] of [
    ['progress/dot_pha', 'chuanBiDotPha', 'bảng xung kích của game'], ['progress/be_quan', 'chuanBiBeQuan', 'chỗ đang đứng'], ['kernel/time', 'namLanhHet', 'thời gian lành vết thương'],
    ['character/character', 'thoNguyenToiDa', 'thọ tối đa'], ['character/character', 'atBottleneck', 'bình cảnh'], ['character/character', 'activeObstacle', 'chướng đang mang'], ['character/npc', 'hoPhap', 'hộ pháp'], ['encounter/bien_co', 'rutBienCo', 'biến cố'],
    ['progress/dot_pha', 'tiLeDotPha', 'phần cản có lấn hết phần giúp không'], ['kernel/realms', 'canhGioi', 'số năm xung kích'],
  ]) {
    const w = {...full, core:{...full.core, [module]:{...full.core[module], [name]:undefined}}}, {d, line} = diagnose(w);
    assert.ok(d.khongDoc.includes(says), name + ': ' + d.khongDoc);
    assert.match(line, new RegExp('Không đọc được .*' + says), name);
  }
  const noTable = life(), old = noTable.core['progress/dot_pha'].chuanBiDotPha;
  noTable.core['progress/dot_pha'].chuanBiDotPha = ctx => ({...old(ctx), nguon:undefined, pillOptions:undefined});
  assert.match(diagnose(noTable).line, /Không đọc được yếu tố hỗ trợ, đan dùng được/);
  assert.equal(diagnose({...life(), game:{}}).title, 'Chưa kết luận được', 'Không hỏi được nút Đột phá của game thì không kết luận');
});

test('Không đưa con số tỉ lệ của game, không hứa thành bại, không đọc dãy ngẫu nhiên, không ghi gì', () => {
  const rows = [['linh_can', .1], ['dao_tam', .0321], ['tam_ma', -.2], ['ho_phap', .05], ['goc', .3], ['la_moi', .0777]];
  for (const w of [life({rows}), life({rows, nv:{canhGioi:3, thuongThe:2, tuiDo:{'dan.manh':1}}, demon:{ten:'Tâm ma', diem:20, muc:'tinh_anh'}}), life({nv:{canhGioi:4, tieuCanhGioi:2}, rows})]) {
    const before = JSON.stringify(w.ctx.run);
    freeze(w.ctx.run);
    const {d, all} = diagnose(w);
    assert.deepEqual(d.khongDoc, [], 'Đóng băng lượt chơi mà vẫn đọc đủ: không chỗ nào ghi vào');
    assert.equal(JSON.stringify(w.ctx.run), before);
    assert.doesNotMatch(all, /%|0\.\d|43[.,]?2|chắc (chắn )?(thành|bại|hỏng)/i);
    assert.ok(!d.hoTro.some(x => ['goc', 'ho_phap'].includes(x.ma)), 'Gốc không phải thứ để chuẩn bị, hộ pháp chỉ xét sau khi bấm');
    assert.ok(d.hoTro.some(x => x.ma === 'la_moi' && x.ten === 'la_moi'), 'Yếu tố lạ vẫn hiện, bằng tên của game');
  }
});

test('Kẹt bình cảnh là do game báo, không phải do có số đã tích', () => {
  const stuck = diagnose(life()), partly = diagnose(life({nv:{binhCanh:20}})), done = diagnose(life({nv:{binhCanh:60}}));
  assert.deepEqual([stuck.stuck, partly.stuck, done.stuck], [true, true, false], 'Chưa tích phần nào vẫn là kẹt, đã phá thì hết kẹt');
  assert.equal(partly.progress, 'đã tích 20/60');
  assert.deepEqual([tasks(stuck.d, 'nen'), tasks(done.d, 'nen')], [['binh_canh'], []]);
  assert.match(diagnose(life({nv:{tuiDo:{'dan.pha_ai':1}}})).d.chuanBi.find(v => v.ma === 'binh_canh').ly, /^Trong túi có Phá Ải Đan/);
});

test('Chưa ngộ đạo thì phải lên tới Đại viên mãn, đã ngộ đạo thì Hậu kỳ là đủ để bấm', () => {
  const at = (tieuCanhGioi, ngo_dao) => { const w = life({nv:{canhGioi:4, tieuCanhGioi, tuoi:10}, run:{flags:{ngo_dao}}}); w.core['character/character'].atBottleneck = () => true; return diagnose(w); };
  for (const stage of [0, 1, 2]) {
    const {d, all} = at(stage, false);
    assert.deepEqual(tasks(d, 'phai'), ['binh_canh', 'tu_vi', 'ngo_dao'], 'Bậc ' + stage);
    assert.equal(task(d, 'tu_vi').viec, 'Bế quan lên Đại viên mãn');
    assert.doesNotMatch(all, /Hậu kỳ là đủ để bấm/);
  }
  assert.deepEqual(tasks(at(3, false).d, 'phai'), ['ngo_dao']);
  assert.match(task(at(1, true).d, 'tu_vi').ly, /^Hậu kỳ là đủ để bấm/);
  assert.deepEqual([tasks(at(2, true).d, 'phai'), tasks(at(2, true).d, 'nen').includes('tu_vi')], [[], true]);
});

test('Hạ tâm ma: phần do nghiệp thì không khuyên đan, tĩnh tâm hay sư phụ, chỉ nêu cách game cho gỡ', () => {
  // Kết Đan, tâm ma đang cản. karma: phần do nghiệp. master: có sư phụ, 'used' là đã nhờ một lần. at: đang đứng ở đâu. far: số năm đi tới chùa. left: thọ còn lại.
  const tip = ({demon = 30, karma = 0, pill, master, at = 'nha', far = 1, left = 60, calm = true, slay}) => {
    const w = life({nv:{canhGioi:3, binhCanh:60, tuoi:90 - left, chiSo:{tam_ma:demon}, karmaDemon:karma, tuiDo:pill ? {'dan.tinh':1} : {}}, run:{viTri:at, daKhamPha:['nha', 'chua'], flags:master ? {mon_phai:'tong'} : {}}, rows:[['tam_ma', -demon / 100]]});
    w.core['progress/heartDemon'] = {atTemple:c => c.run.viTri === 'chua', penanceAmount:() => 10, templeCalmAmount:() => 15, templeCost:() => 100, templeCalmBlock:() => calm ? undefined : 'chưa đủ mười năm',
      masterSuppressBlock:() => master === 'used' ? 'đã nhờ một lần' : undefined, slayDemonBlock:() => slay ? undefined : 'chưa mở'};
    w.core['character/su_mon'] = {nguoiSuMon:() => master ? ['npc.su_phu'] : []};
    w.travel = slot => ({chua:far, tong:.5})[slot];
    return task(diagnose(w).d, 'tam_ma');
  };
  const says = (state, yes, no, nut) => { const x = tip(state); for (const y of yes) assert.match(x.ly, y); for (const n of no) assert.doesNotMatch(x.ly, n); assert.deepEqual(x.nut, nut, x.ly); };
  const pill = /túi có Tĩnh Tâm Đan, dùng ngay trong túi/, buy = /ùng đan giảm tâm ma/, calm = /tĩnh tâm một năm/, penance = /Khổ tu sám hối/, master = /Thỉnh giáo sư phụ/, slay = /Trảm tâm ma đang mở/;
  const temple = {kieu:'di', slot:'chua'}, find = {kieu:'tim', q:'giảm tâm ma'};
  // Toàn là nghiệp
  says({demon:12, karma:12, pill:true, master:true}, [/^Tâm ma này là do nghiệp/, /Khổ tu sám hối 3 năm thì bớt 10/], [pill, buy, calm, master], temple);
  says({demon:12, karma:12, far:3.5}, [penance, /chưa khám phá được chùa nào/], [buy, calm], null);
  says({demon:12, karma:12, left:7}, [/Thọ còn lại không đủ để khổ tu sám hối/], [penance], null);
  says({demon:8, karma:3, at:'chua'}, [/Có 3 điểm là do nghiệp/, /sám hối 3 năm thì bớt 8/, /tĩnh tâm một năm thì bớt 5, cũng ở đó/], [], find);
  // Vừa nghiệp vừa không
  says({karma:12, pill:true, master:true}, [/Có 12 điểm là do nghiệp/, penance, /Phần còn lại thì trong túi có/], [master, buy], temple);
  says({karma:12}, [penance, /Phần còn lại thì dùng đan giảm tâm ma/, calm], [pill], temple);
  // Không dính nghiệp
  says({pill:true, master:true}, [/^Thỉnh giáo sư phụ.*bớt 15, mỗi cảnh giới một lần/, pill], [/nghiệp/, penance, calm, buy], {kieu:'di', slot:'tong'});
  says({pill:true, master:true, at:'tong'}, [master, pill], [], null);
  says({pill:true, master:'used'}, [pill], [master, penance, buy], null);
  says({}, [buy, /cúng dường 100 linh thạch rồi tĩnh tâm một năm thì bớt 15/], [/nghiệp/, penance, master], find);
  says({calm:false}, [/^Dùng đan giảm tâm ma\.?$/], [], find);
  says({pill:true, slay:true}, [pill, slay], [], {kieu:'be_quan'});
});

test('Đang mang chướng thì nói ngay ở đầu câu rằng qua ải bằng đan là mất lượt ngộ', () => {
  const near = 'Gần đây có cơ duyên phá bình cảnh', stuck = (id, obstacles) => {
    const w = life({nv:{binhCanh:20}});
    w.core['character/character'].activeObstacle = () => id;
    w.ctx.content = {...w.ctx.content, obstacles};
    const {d, card} = diagnose(w);
    return [task(d, 'binh_canh').ly, card(), card(near)];
  };
  const named = stuck('sat', new Map([['chuong.sat', {ten:'Sát chướng'}]]));
  for (const text of named) assert.match(text, /^Đang mang Sát chướng: tự phá thì được chọn một ngộ, qua ải bằng đan thì mất lượt ngộ đó\. /);
  assert.ok(named[2].endsWith(near + '. Bình cảnh đã tích 20/60.'));
  assert.match(stuck('la')[0], /^Đang mang chướng: /, 'Không đọc được tên thì vẫn dặn');
  const plain = stuck();
  assert.doesNotMatch(plain.join(' '), /chướng/);
  assert.match(plain[1], /^Tu vi đã đầy nhưng chưa phá bình cảnh\. .* Bình cảnh đã tích 20\/60\.$/);
  assert.equal(plain[2], near + '. Hoặc dùng đan phá bình cảnh. Bình cảnh đã tích 20/60.');
});

test('Ôn dưỡng: nói đúng số năm, số vết, và không gợi ý khi ôn dưỡng xong không còn đủ thọ', () => {
  const grade = nv => task(diagnose(life({nv, rows:[['pham', -.05]]})).d, 'pham'), scar = n => task(diagnose(life({run:{flags:{'dot_pha_that_bai.3':n}}, rows:[['that_bai', -.1]]})).d, 'dao_co').ly;
  assert.equal(grade({}).nhom, 'nen');
  assert.match(grade({}).ly, /^Dùng Dưỡng Phẩm Đan \(mất 20 năm\), mỗi cảnh giới chỉ được một lần\. Lên Kết Đan rồi thì không nâng được/);
  assert.equal(grade({tuoi:69}), undefined, 'Còn 21 năm, ôn dưỡng 20 năm thì không đủ 2 năm xung kích');
  assert.equal(grade({nurturedRealms:[2]}), undefined, 'Cảnh giới này đã ôn dưỡng rồi');
  assert.deepEqual([/vết/.test(scar(1)), /Đang có 2 vết, mỗi viên chữa một vết/.test(scar(2))], [false, true]);
});

test('Hộ pháp tính theo lúc có kết quả, không theo lúc bấm', () => {
  const friend = (npc, den, canhGioi = 4) => life({nv:{canhGioi, tuoi:10}, run:{flags:{ngo_dao:true}, npc:{ban:{ten:'Bạn', song:true, namSinh:900, tho:500, ...npc}}, companions:[{npc:'ban', den}]}}), hp = w => row(diagnose(w).d, 'ho_phap');
  assert.equal(hp(friend({}, 1010)).co, 'co_the');
  assert.match(hp(friend({}, 1005)).ly, /chỉ đi cùng tới năm 1005, mà tới năm 1010 mới có kết quả/);
  assert.match(hp(friend({tho:105}, 1030)).ly, /thọ nguyên của người đó không còn/);
  // Cửa 1 năm: game chỉ cho từ biệt ở mỗi nhịp 5 năm (nhịp trước là 998), nên người hết hạn giữa chừng vẫn còn.
  assert.equal(hp(friend({}, 1000.5, 1)).co, 'co_the');
  const invited = life({run:{npc:{ban:{ten:'Trưởng lão', song:true, namSinh:900, tho:500}}, admin:{tong:{guardInvite:{npc:'ban', until:1001}}}}});
  assert.deepEqual([hp(invited).co, /game xóa lời mời trước khi tung kết quả/.test(hp(invited).ly)], ['khong', true]);
  assert.equal(hp(life()).co, 'khong');
});

test('Vết thương và thọ nguyên xét tới lúc có kết quả', () => {
  const heals = diagnose(life({nv:{thuongThe:1}, rows:[]})).d, stays = diagnose(life({nv:{thuongThe:3}, rows:[['thuong_the', -.1]]})).d;
  assert.deepEqual([heals.thuongSau, tasks(heals, 'nen').includes('thuong')], [0, false], 'Cửa 2 năm kịp lành vết thương 1 năm');
  assert.deepEqual([stays.thuongSau > 0, tasks(stays, 'nen').includes('thuong'), /có thể chết/.test(row(stays, 'hau_qua').ly)], [true, true, true]);

  const dying = diagnose(life({nv:{tuoi:88.5}})), close = diagnose(life({nv:{tuoi:85}})).d;
  assert.deepEqual([dying.d.tho, tasks(dying.d, 'phai')], ['het', ['tho']]);
  assert.match(dying.line, /^Đừng bấm lúc này/);
  assert.deepEqual([close.tho, tasks(close, 'nen').includes('tho')], ['sat', true]);
  // Cửa 2 năm, hỏng thì hồi phục tới 6 năm: thọ còn hơn 8 năm mới thôi nhắc.
  assert.deepEqual([82.1, 81.9].map(tuoi => diagnose(life({nv:{tuoi}})).d.tho), ['sat', 'du']);
});

test('Gần cạn thọ thì nhắc đừng Huyết độn khỏi tâm ma, còn nhiều thọ hoặc không phải đánh tâm ma thì không nhắc', () => {
  // Thọ tối đa 90, máu cạn thì đốt 9 năm. Cửa Nguyên Anh 5 năm, hỏng thì hồi phục tới 15 năm: thọ còn trên 29 năm mới yên tâm.
  const demon = {ten:'Tâm ma', diem:20, muc:'tinh_anh'}, at = (tuoi, nv, o) => diagnose(life({nv:{canhGioi:3, tuoi, ...nv}, demon, ...o})).d, says = d => row(d, 'tam_ma').ly;
  const tight = at(61), fine = at(60);
  assert.deepEqual([tight.tho, tight.huyetDon, fine.tho, fine.huyetDon], ['du', 9, 'du', undefined]);
  assert.match(says(tight), /Lúc đó thọ chỉ còn 24 năm, mà Huyết độn có thể đốt tới 9 năm và game không nhắc là sẽ hết thọ\. Muốn chạy thì ném linh thạch hoặc đồ\.$/);
  assert.doesNotMatch(says(fine), /Huyết độn/);
  assert.equal(at(61, {phiHanh:{bo_chay:.5}}).huyetDon, undefined, 'Có phi hành pháp bảo thì đốt ít hơn');
  assert.equal(at(61, {}, {demon:null}).huyetDon, undefined, 'Không phải đánh tâm ma');
  assert.deepEqual([at(86).tho, at(86).huyetDon], ['het', undefined], 'Đằng nào cũng không sống tới lúc đó');

  const blind = life({nv:{canhGioi:3, tuoi:61}, demon}); delete blind.core['combat/actions'];
  const {d} = diagnose(blind);
  assert.deepEqual([d.ketLuan, d.huyetDon, d.khongDoc], ['du', undefined, ['số năm thọ Huyết độn đốt']]);
});

test('Nếu hỏng thì nói đúng thứ sẽ mất ở từng bậc', () => {
  const says = nv => row(diagnose(life({nv})).d, 'hau_qua').ly;
  assert.match(says({canhGioi:0, tieuCanhGioi:0}), /Nặng thì mất một nửa tu vi/);
  assert.match(says({}), /Nặng thì tụt về Trúc Cơ Hậu kỳ.*Tẩu hỏa/);
  assert.match(says({canhGioi:1, tieuCanhGioi:2}), /Nặng thì tán hết tu vi bậc này/);
  assert.doesNotMatch(says({canhGioi:1}), /Tẩu hỏa|có thể chết/);
});

test('Nấc thiêu đốt làm hết thọ trước khi có kết quả thì cảnh báo, không gợi ý', () => {
  const d = diagnose(life({nv:{canhGioi:4, tuoi:45}, run:{flags:{ngo_dao:true}}})).d;   // còn 45 năm, cửa này mất 10 năm: đốt 20 thì kịp, đốt 40 thì không
  assert.deepEqual(d.thieuDot, [{nam:20, kip:true}, {nam:40, kip:false}]);
  assert.match(row(d, 'nam').ly, /Đừng thiêu đốt 40 năm thọ/);
  assert.match(d.chuanBi.find(v => v.ma === 'thieu_dot').ly, /mất hẳn 20 năm thọ\.$/);
});

test('Phần cản lấn hết phần giúp: phân biệt không cứu được và chỉ đan mới cứu được', () => {
  const never = diagnose(life({floor:() => true})), pills = diagnose(life({nv:{tuiDo:{'dan.manh':1}}, floor:dan => !dan.length}));
  assert.deepEqual([never.d.lanHet, never.d.canDan], [true, false]);
  assert.match(never.line, /^Chưa nên bấm/);
  assert.deepEqual([pills.d.lanHet, pills.d.canDan, tasks(pills.d, 'nen').includes('dan')], [false, true, true]);
});

test('Vân tay hàm game có đủ những hàm mà chẩn đoán gọi, để game đổi là biết', () => {
  const list = readFileSync(path.join(root, 'tools/htt_v8/them/92-van-tay.js'), 'utf8'), used = [...source.matchAll(/fn\('([\w/]+)', '(\w+)'\)/g)].map(m => m[1] + '.' + m[2]);
  assert.ok(used.length > 15);
  assert.deepEqual(used.filter(name => !list.includes(`"${name}":`)), []);
});

test('Bản dựng không còn dòng đoán tỉ lệ đột phá cũ', () => {
  const built = readFileSync(path.join(root, 'mods/ho_tro_tan_thu_tm_v8/main.js'), 'utf8');
  assert.doesNotMatch(built, /duDoanDotPha|DEATH_RISK|Dự đoán đột phá|Tỉ lệ hiện tại/);
  assert.ok(built.includes(source.trim()), 'main.js phải được dựng lại từ nguồn');
});

test('Thiếu dữ liệu không khuyên thiêu đốt, dùng đan hay mở hộp gốc để xem', () => {
  for (const value of [undefined, NaN, 0, -1]) {
    for (const field of ['thọ tối đa', 'số năm xung kích']) {
      const w = life();
      if (field === 'thọ tối đa') w.core['character/character'].thoNguyenToiDa = () => value;
      else w.core['kernel/realms'].canhGioi = () => ({namXungKich:value});
      const {d} = diagnose(w);
      assert.ok(d.khongDoc.includes(field));
      assert.deepEqual(d.thieuDot, []);
      assert.equal(task(d, 'thieu_dot'), undefined);
    }
  }
  for (const pillOptions of [{}, [null], [{}]]) {
    const w = life(), p = w.core['progress/dot_pha'], read = p.chuanBiDotPha;
    p.chuanBiDotPha = ctx => ({...read(ctx), pillOptions});
    const {d, line} = diagnose(w);
    assert.match(line, /Không đọc được .*đan dùng được/);
    assert.equal(task(d, 'dan'), undefined);
  }
  assert.doesNotMatch(diagnose({...life(), core:{}}).line, /Xung kích|Thôi/);
  assert.doesNotMatch(source, /bấm Thôi|Muốn xem số của game/);
});

test('Hỏa độc giảm trong lúc xung kích, qua ngưỡng hoặc tan hết trên bản sao', () => {
  function sample(fireToxin, canhGioi = 2) {
    const w = life({nv:{fireToxin, canhGioi}, run:{flags:{ngo_dao:true}}});
    freeze(w.ctx.run);
    w.core['balance/fire'] = {FIRE_TOXIN_DECAY:.3, FIRE_TOXIN_DECAY_REALM:[1,1,1,1,2,4]};
    const p = w.core['progress/dot_pha'], read = p.chuanBiDotPha;
    p.chuanBiDotPha = ctx => ({...read(ctx), nguon:[{ma:'hoa_doc', gt:-.01 * (ctx.run.nhanVat.fireToxin ?? 0)}]});
    return w;
  }
  for (const [value, realm, level] of [[4.5,2,1], [4.6,2,2], [.604,2,0], [5.5,4,2], [5.49,4,1]]) {
    const w = sample(value, realm), {d} = diagnose(w);
    assert.equal(d.hoTro.find(h => h.ma === 'hoa_doc')?.nang ?? 0, level);
    assert.equal(task(d, 'hoa_doc')?.nhom, [undefined, 'them', 'nen'][level]);
    assert.equal(w.ctx.run.nhanVat.fireToxin, value);
  }
  const w = sample(4.5);
  delete w.core['balance/fire'];
  const {d, line} = diagnose(w);
  assert.match(line, /Không đọc được .*hỏa độc/);
  assert.equal(task(d, 'hoa_doc'), undefined);
  assert.ok(!d.hoTro.some(h => h.ma === 'hoa_doc'));
});
