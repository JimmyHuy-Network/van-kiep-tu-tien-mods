const assert = require('node:assert/strict');
const { test } = require('node:test');
const { openV8Panel, browserFor, gameUrl, manifestField, zipPath } = require('./v8-support.cjs');
const { statSync } = require('node:fs');

test('V8 8.12.9: đối chứng đồng cảnh giới qua engine web', { timeout: 450000 }, async (t) => {
  // No storageState, external account, or save data. The uploaded file is either the release ZIP or an explicit test ZIP.
  // Do not disable TLS verification; an unavailable game is a failed verification, not a pass.
  const testZip = process.env.V8_TEST_ZIP || zipPath;
  assert(statSync(testZip).isFile());
  console.log(require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync(testZip)).digest('hex'));
  const browser = await browserFor(t);
  const context = await browser.newContext({ locale: 'vi-VN' });
  await context.route("**/*", r => new URL(r.request().url()).origin === new URL(gameUrl).origin ? r.continue() : r.abort());
  const page = await context.newPage();
  let response;
  try {
    response = await page.goto(gameUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  } catch (error) {
    throw new Error(`CHƯA KIỂM CHỨNG game thật: không mở được game (${error.message})`, { cause: error });
  }
  assert(response?.ok(), `CHƯA KIỂM CHỨNG game thật: HTTP ${response?.status() ?? 'không rõ'}`);
  assert.equal(new URL(page.url()).origin, new URL(gameUrl).origin, 'Game chuyển sang origin ngoài dự kiến');
  const mods = page.getByRole('button', { name: /(?:^|\s)Mods(?:\s|$)/i });
  // Fresh profiles may require language selection before the main menu.
  const enter = page.getByRole('button', { name: 'Vào game', exact: true });
  await enter.or(mods.first()).first().waitFor({ state: 'visible', timeout: 30000 });
  if (await enter.isVisible()) {
    await enter.click();
    await page.getByText('Bỏ qua', { exact: true }).first().click();
    await page.getByText('Cấu hình', { exact: true }).last().click();
  }
  await mods.first().waitFor({ state: 'visible', timeout: 20000 });
  // Require the actual game version in the rendered UI; never silently exercise an unknown baseline.
  const gameVersion = process.env.V8_TEST_GAME_VERSION || manifestField('game_version');
  assert((await page.locator('body').innerText()).includes(gameVersion),
    `CHƯA KIỂM CHỨNG đúng phiên bản: UI không hiện game ${gameVersion}`);
  await mods.first().click();
  await page.getByRole('button', { name: /Cài mod$/ }).click({ timeout: 12000 });
  const fileChooser = page.waitForEvent('filechooser', { timeout: 12000 });
  await Promise.all([
    fileChooser.then((chooser) => chooser.setFiles(testZip)),
    page.getByRole('button', { name: 'Chọn tệp .zip / .js', exact: true }).click({ timeout: 12000 }),
  ]);
  await page.getByText(`Cài ${manifestField('name')}?`, { exact: true }).waitFor({ timeout: 12000 });
  await page.getByRole('button', { name: 'Cài', exact: true }).last().click();
  const installed = manifestField('name') + '8.12.9';
  await page.getByText(installed, { exact: true }).first().waitFor({ state: 'visible', timeout: 12000 });
  {
    await page.getByRole('button', { name: 'Tải lại', exact: true }).last().click();
    await page.waitForFunction(() => window.tuTienMods?.some(m => m.id === 'ho_tro_tan_thu_tm_v8'),
      null, { timeout: 15000 });
  }
  {

    // Only use the newly created disposable campaign and its public catalog.
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const skip = page.getByText('Bỏ qua',{exact:true}).first();
    await skip.or(page.getByRole("button",{name:"Khởi đầu",exact:true})).first().waitFor();
    if(await skip.isVisible()) await skip.click();
    await page.getByRole('button',{name:'Khởi đầu',exact:true}).click({timeout:10000});
    await page.waitForFunction(()=>!!window.game?.state?.run?.nhanVat,null,{timeout:15000});
    const fs = require('node:fs');
    const output = process.env.V8_26_COMBAT_OUT || '/workspace/scratch/v8-8129-peer.jsonl';
    const sha = require('node:crypto').createHash('sha256').update(fs.readFileSync(testZip)).digest('hex');
    assert.equal(sha,'5471027dfbde33ebd1fa2e0abcca6a89392a8f9b91d40ce33fcf907e7d45c038');
    const realmKit = process.env.V8_PEER_KIT !== 'three';
    const setup = require('./v8-26-setup.cjs');
    const keys = await page.evaluate(() => [...game.env.content.schools.keys()].map(id => id.replace(/^school\./,'')));
    assert.equal(keys.length,26);
    const bundle = await page.evaluate(() => [...document.scripts].map(x=>x.src)
      .find(src=>/\/assets\/index-.*\.js$/.test(src))?.split('/').at(-1) || null);
    const foes = await page.evaluate(() => [...game.env.content.enemies.values()]
      .filter(e => e.canh_gioi === 5 && !e.guong)
      .map(e => ({id:e.id, name:e.ten, stage:e.tieu_canh_gioi, kind:e.loai, overlord:e.overlord, he:e.he, attacks:e.chieu})));
    if (process.env.V8_PEER_CATALOG === '1') {
      console.log(JSON.stringify(foes));
      return;
    }
    const requested = process.env.V8_26_KEYS ? process.env.V8_26_KEYS.split(',') : keys;
    assert(requested.every(key => keys.includes(key)));
    const seeds = (process.env.V8_PEER_SEEDS || '17,42,71,103,211').split(',').map(Number);
    assert(seeds.every(seed => Number.isSafeInteger(seed) && seed > 0 && seed <= 0xFFFFFFFF));
    const opponentIds = (process.env.V8_PEER_FOES || 'enemy.phong_loi_linh,enemy.bat_hoa_cot,enemy.huyet_ma_anh,enemy.thai_nhac_hung,enemy.thanh_nang_chan_quan').split(',').filter(Boolean);
    assert(opponentIds.length && opponentIds.every(id => foes.some(foe => foe.id === id)));
    const done = new Set(fs.existsSync(output) ? fs.readFileSync(output,'utf8').split('\n').filter(Boolean)
      .map(line=>JSON.parse(line)).filter(row=>row.battle && row.sha===sha && row.bundle===bundle)
      .map(row=>[row.key,row.battle.opponentId,row.battle.seed].join('|')) : []);
    for (const key of requested) {
      const matchups = opponentIds.flatMap(opponentId=>seeds.map(seed=>({opponentId,seed})))
        .filter(({opponentId,seed})=>!done.has([key,opponentId,seed].join('|')));
      if (!matchups.length) continue;
      try {
        const initial = await page.evaluate(setup, {key, peer:true, realmKit});
        const results = await page.evaluate(({key,initial,matchups})=>{
          function runBattle({seed,opponentId}, baseline) {
          const api = name => {
            const [names,get] = __tuTienPatch['core/' + name];
            return Object.fromEntries(names.split(',').map((n,i)=>[n,get()[i]]));
          };
          const g=game, ct=g.env.content;
          const nv=structuredClone(g.state.run.nhanVat),run={...g.state.run,nhanVat:nv};
          const K=api('character/kinh_mach'), S=api('combat/setup'), A=api('combat/actions');
          const meridian=K.tinhKinhMach(nv,ct);
          const active=meridian.manh.filter(m=>m.thong).map(m=>m.item?.id || m.item);
          const player=S.taoBenTa(nv,ct);
          const expected=new Set(initial.matched || []);
          const expectedSkills=new Set(meridian.chieu.filter(s=>expected.has(s.item?.id || s.item)).map(s=>s.ten));
          const primary=player.chieu.filter(s=>expectedSkills.has(s.ten));
          const enemy=ct.enemies.get(opponentId);
          if (!enemy || enemy.canh_gioi !== nv.canhGioi || enemy.guong) throw Error('Đối thủ không đồng cảnh giới');
          const request={enemyId:enemy.id,muc:'thuong'};
          const foe=S.taoBenDich(enemy,ct,request);
          const F=api('combat/familiar'), fam=F.familiarSetup({run,content:ct},request);
          let withoutOpener=null;
          if (initial.kind) {
            const without=structuredClone(nv);
            without.kinhMach.manh=without.kinhMach.manh.filter(p=>
              K.loaiManh(ct.items.get(p.item))!=='tam_phap' || ct.items.get(p.item)?.ngu_linh?.loai!==initial.kind);
            const slots=api('familiar/slots');
            withoutOpener={
              opens:slots.openKinds(without,ct).includes(initial.kind),
              roster:(F.familiarSetup({run:{...run,nhanVat:without},content:ct},request)?.roster || []).map(x=>x.kind),
            };
          }
          const b=S.taoTran(player,foe,request,seed,[],baseline ? undefined : fam);
          const logActions=[];
          const read = () => ({hp:b.ta.khiHuyet, foe:b.dich.map(d=>d.khiHuyet),
            blood:b.ta.bloodEssence, demon:b.ta.demon?.value, turn:b.luot});
          const opening=read();
          const act=(action,label=action.loai)=>{
            const before=read(), cursor=b.nhatKy.length, round=b.hiep;
            const reason=A.hanhDong(b,ct,action);
            if (!reason) logActions.push({label,round,before,after:read(),
              log:b.nhatKy.slice(cursor).map(line).filter(Boolean)});
            return reason;
          };
          const blockers=new Set(), auxUsed=[], mechanics=[];
          let verified=null;
          const line=x=> typeof x==='string'?x:(x?.text || x?.ten || '');
          const runSkill=s=>{
            const before=b.nhatKy.length;
            const reason=act({loai:'chieu',id:s.id},s.ten);
            if (reason) { if (primary.includes(s)) blockers.add(String(reason)); return false; }
            if (b.nhatKy.length===before) return false;
            if (primary.includes(s) && !verified) verified={id:s.id,name:s.ten,
              log:b.nhatKy.slice(before).map(line).filter(Boolean).slice(0,6)};
            if (s.edict && b.edicts?.length && !mechanics.some(x=>x.startsWith('Giới ngôn')))
              mechanics.push('Giới ngôn · ' + b.edicts.map(x=>x.rule).join(', '));
            if (s.essenceCost && !mechanics.some(x=>x.startsWith('Huyết nguyên')))
              mechanics.push('Huyết nguyên · chiêu có phí đã thi triển, còn ' + (b.ta.bloodEssence || 0));
            if (s.dot && !mechanics.some(x=>x.startsWith('Ma niệm')))
              mechanics.push('Ma niệm · chiêu đốt đã thi triển, còn ' + (b.ta.demon?.value || 0));
            return true;
          };
          const start=act({loai:'giao_chien'});
          if (start) blockers.add(String(start));
          const aux=Object.keys(nv.tuiDo || {}).map(id=>ct.items.get(id)).filter(Boolean);
          const board=aux.find(i=>i.loai==='tran_ban');
          const talisman=aux.find(i=>i.loai==='phu_luc' && i.tran?.chieu);
          const talismanMarks = () => b.dich.flatMap(u => (u.statuses || []).filter(s =>
            s.kind==='mark' && ['thuy_phu','dao_phu','moc_phu','kim_phu'].includes(s.mark)));
          function useTalisman(requireMark) {
            if (baseline || key!=='phu' || !verified || !talisman || auxUsed.length || b.ketThuc || b.luot!=='ta') return;
            const marksBefore=talismanMarks().length;
            if (requireMark && !marksBefore) return;
            const before=b.nhatKy.length;
            if (!act({loai:'dan',item:talisman.id})) {
              auxUsed.push(talisman.ten);
              const marksAfter=talismanMarks().length;
              if (marksAfter<marksBefore) mechanics.push('Phù công tiêu thụ ấn · '+marksBefore+' → '+marksAfter);
              mechanics.push(...b.nhatKy.slice(before).map(line).filter(Boolean).slice(0,4));
            }
          }
          let steps=0;
          for (;steps<512 && !b.ketThuc;steps++) {
            if (b.luot!=='ta') break;
            if (!baseline && key==='tran' && board && !auxUsed.length && !act({loai:'bay_tran',item:board.id})) {
              auxUsed.push(board.ten);
              continue;
            }
            const ordered=baseline ? player.chieu.filter(s=>!expectedSkills.has(s.ten) && /Chân Nguyên Kích/.test(s.ten)) : primary;
            for (const s of ordered) {
              if (b.ketThuc || b.luot!=='ta') break;
              if (!A.chanChieu(b,s)) { runSkill(s); useTalisman(true); }
              else if (primary.includes(s)) blockers.add(String(A.chanChieu(b,s)));
            }
            if (b.hiep>=3) useTalisman(false);
            if (!b.ketThuc && b.luot==='ta') act({loai:'danh_thuong'});
            if (!b.ketThuc && b.luot==='ta') act({loai:'ket_luot'});
          }
          return {seed,realm:nv.canhGioi, stage:nv.tieuCanhGioi, opening, ending:read(), logActions, baseline, active:active.map(id=>ct.items.get(id)?.ten || id),
            planned:primary.map(s=>s.ten), opponent:enemy.ten, opponentId:enemy.id,
            opponentRealm:enemy.canh_gioi, opponentStage:enemy.tieu_canh_gioi ?? null, round:b.hiep, steps,
            result:b.ketThuc || (steps>=512 ? 'harness_timeout' : 'unfinished'),
            reachedNativeLimit:b.nhatKy.map(line).some(text=>/đã [0-9]+ hiệp|quá số hiệp/i.test(text)),
            verified, mechanics, withoutOpener, allies:b.familiars?.map(f=>[f.kind,f.name || f.familiarId]) || [], auxUsed,
            blockers:[...blockers], log:b.nhatKy.slice(-5).map(line).filter(Boolean)};
          }
          return matchups.map(matchup=>{
            try {return {battle:runBattle(matchup,false),control:runBattle(matchup,true)};}
            catch(err){return {...matchup,error:err.message};}
          });
        },{key,initial,matchups});
        for (const result of results) {
          fs.appendFileSync(output,JSON.stringify({key,sha,bundle,gameVersion,initial,...result})+'\n');
          if (result.error) errors.push(key+': '+result.error);
        }
        console.log(key,results.length,results.reduce((out,row)=>{
          const status=row.battle?.result || row.error;
          out[status]=(out[status]||0)+1;
          return out;
        },{}));
      } catch (error) {
        fs.appendFileSync(output,JSON.stringify({key,sha,bundle,error:error.message})+'\n');
        errors.push(key+': '+error.message);
      }
    }
    assert.deepEqual(errors,[]);
  }
});
