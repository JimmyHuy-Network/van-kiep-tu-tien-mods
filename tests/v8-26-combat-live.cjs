const assert = require('node:assert/strict');
const { test } = require('node:test');
const { openV8Panel, browserFor, gameUrl, manifestField, zipPath } = require('./v8-support.cjs');
const { statSync } = require('node:fs');

test('V8 8.12.6: kiểm trận của 26 phái qua engine web', { timeout: 250000 }, async (t) => {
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
  const installed = manifestField('name') + manifestField('version');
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
    const output = process.env.V8_26_COMBAT_OUT || '/tmp/v8-26-combat.jsonl';
    const sha = require('node:crypto').createHash('sha256').update(fs.readFileSync(testZip)).digest('hex');
    assert.equal(sha,'642c90a5aed464c7dd7ed519d0b05d0ff2817b1521bf4b365e1c3df2ba8bea69');
    const setup = require('./v8-26-setup.cjs');
    const keys = await page.evaluate(() => [...game.env.content.schools.keys()].map(id => id.replace(/^school\./,'')));
    assert.equal(keys.length,26);
    const bundle = await page.evaluate(() => [...document.scripts].map(x=>x.src)
      .find(src=>/\/assets\/index-.*\.js$/.test(src))?.split('/').at(-1) || null);
    const requested = process.env.V8_26_KEYS ? process.env.V8_26_KEYS.split(',') : keys;
    assert(requested.every(key => keys.includes(key)));
    const seed = Number(process.env.V8_26_SEED || 42);
    assert(Number.isSafeInteger(seed) && seed > 0 && seed <= 0xFFFFFFFF);
    for (const key of requested) {
      let row;
      try {
        const initial = await page.evaluate(setup, {key, extendedMa: seed === 17});
        const battle = await page.evaluate(({key, initial, seed}) => {
          const api = name => {
            const [names,get] = __tuTienPatch['core/' + name];
            return Object.fromEntries(names.split(',').map((n,i)=>[n,get()[i]]));
          };
          const g=game, run=g.state.run, nv=run.nhanVat, ct=g.env.content;
          const K=api('character/kinh_mach'), S=api('combat/setup'), A=api('combat/actions');
          const meridian=K.tinhKinhMach(nv,ct);
          const active=meridian.manh.filter(m=>m.thong).map(m=>m.item?.id || m.item);
          const player=S.taoBenTa(nv,ct);
          const expected=new Set(initial.matched || []);
          const expectedSkills=new Set(meridian.chieu.filter(s=>expected.has(s.item?.id || s.item)).map(s=>s.ten));
          const primary=player.chieu.filter(s=>expectedSkills.has(s.ten));
          // Use a catalog foe a realm below the synthetic player to leave room for triggered mechanics.
          const enemy=[...ct.enemies.values()].filter(e=>e.canh_gioi===nv.canhGioi-1 && e.loai==='yeu_thu' &&
            !e.overlord && !e.guong).sort((a,b)=>(a.tieu_canh_gioi||0)-(b.tieu_canh_gioi||0) ||
              a.id.localeCompare(b.id))[0] || ct.enemies.get('enemy.da_vien');
          if (!enemy) throw Error('Không tìm được đối thủ phù hợp trong danh mục');
          const request={enemyId:enemy.id,muc:'thuong',batBuoc:false};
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
          const b=S.taoTran(player,foe,request,seed,[],fam);
          const act=action=>A.hanhDong(b,ct,action);
          const blockers=new Set(), auxUsed=[], mechanics=[];
          let verified=null;
          const line=x=> typeof x==='string'?x:(x?.text || x?.ten || '');
          const runSkill=s=>{
            const before=b.nhatKy.length;
            const reason=act({loai:'chieu',id:s.id});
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
            if (key!=='phu' || !verified || !talisman || auxUsed.length || b.ketThuc || b.luot!=='ta') return;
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
          for (let step=0;step<120 && b.hiep<=36 && !b.ketThuc;step++) {
            if (b.luot!=='ta') break;
            if (key==='tran' && board && !auxUsed.length && !act({loai:'bay_tran',item:board.id})) {
              auxUsed.push(board.ten);
              continue;
            }
            const ordered=[...primary,...player.chieu.filter(s=>!primary.includes(s))];
            for (const s of ordered) {
              if (b.ketThuc || b.luot!=='ta') break;
              if (!A.chanChieu(b,s)) { runSkill(s); useTalisman(true); }
              else if (primary.includes(s)) blockers.add(String(A.chanChieu(b,s)));
            }
            if (b.hiep>=3) useTalisman(false);
            if (!b.ketThuc && b.luot==='ta') act({loai:'danh_thuong'});
            if (!b.ketThuc && b.luot==='ta') act({loai:'ket_luot'});
          }
          return {seed,realm:nv.canhGioi, active:active.map(id=>ct.items.get(id)?.ten || id),
            planned:primary.map(s=>s.ten), opponent:enemy.ten, opponentId:enemy.id,
            opponentRealm:enemy.canh_gioi, round:b.hiep, result:b.ketThuc || 'chưa kết thúc trong ngân sách',
            reachedNativeLimit:b.nhatKy.map(line).some(text=>/đã [0-9]+ hiệp|quá số hiệp/i.test(text)),
            verified, mechanics, withoutOpener, allies:b.familiars?.map(f=>[f.kind,f.name || f.familiarId]) || [], auxUsed,
            blockers:[...blockers], log:b.nhatKy.slice(-5).map(line).filter(Boolean)};
        },{key,initial,seed});
        row={key,sha,bundle,initial,battle};
      } catch (error) { row={key,sha,bundle,error:error.message}; }
      fs.appendFileSync(output,JSON.stringify(row)+'\n');
      console.log(key,row.error || [row.battle.verified?.name,row.battle.result,row.battle.round]);
      if (row.error || !row.battle.verified) errors.push(key + ': ' + (row.error || 'không ghi nhận chiêu phái'));
    }
    assert.deepEqual(errors,[]);
  }
});
