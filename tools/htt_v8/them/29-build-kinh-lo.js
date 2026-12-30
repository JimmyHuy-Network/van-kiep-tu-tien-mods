/* Ước tính một mục tiêu ngang bậc, không dùng đan/phù hay thiêu thọ. Bảng chiến
   đấu và kinh lộ do game tính. Lịch dùng chiêu và quy đổi hộ thân là của mod. */
function huyChienKinhLo(ctx, mode = null) {
  const ct = ctx.content;
  const setup = C('combat/setup'), damage = C('combat/damage');
  const turn = C('combat/turn'), demon = C('combat/demonBattle');
  const blood = C('combat/blood'), weapon = C('combat/weapon');
  const seeds = C('combat/bloodSeed'), hooks = C('combat/hooks');
  const controlRatio = C('balance/combat')?.CONTROL_DAMAGE_RATIO ?? 0.5;
  const balance = mode ? C('balance/path') : {};
  const familiar = C('combat/familiar'), orders = C('combat/familiarBattle');
  const create = setup.createPlayerSide || setup.taoBenTa;
  const devilCast = demon.__modPrivate?.demonCast || demon.demonCast;
  const devilAfter = demon.__modPrivate?.demonAfter || demon.demonAfter;
  const combat = [create, damage.scoreCombatSkill, damage.computeDamage, damage.punch,
    damage.skillHeal, damage.skillShield, damage.shieldRoom, turn.backlashChance, demon.demonBlock,
    demon.previewDemonSkill, devilCast, demon.loseControlChance, blood.aiEssenceOk,
    blood.payEssence, weapon.swordNeed, weapon.addSwordMomentum];
  if (!combat.every(f => typeof f === 'function')) return null;

  const actual = ctx.run.nhanVat;
  const blank = { ...actual, kinhMach: { ...actual.kinhMach, manh: [] } };
  const target = safe(() => ({
    ...create(blank, ct), ma: 'd0', he: ['vo_sac'], hoThe: 0, evil: false,
    perks: [], chieu: [], yDinh: 'chieu', yDinhMucTieu: 'ta'
  }), null);
  if (!(target?.khiHuyetToiDa > 0 && target.spellPower > 0)) return null;

  const rounds = 16;
  const opponentHit = { ...damage.punch(target), uy: target.spellPower };
  const bloodNative = [seeds.bloodFocusOf, seeds.plantSeed, seeds.drinkSeeds, hooks.consumeStacks,
    hooks.consumeFactor, blood.essenceOf, blood.bloodBurst, damage.applyEffect, damage.startStatusTurn]
    .every(f => typeof f === 'function');
  const byId = p => typeof p?.item === 'string' ? p.item : p?.item?.id;
  const routeOf = (km, id, ten) => {
    const m = (km.manh || []).find(p => p?.thong && byId(p) === id);
    if (!m || !Number.isFinite(m.kinhLo) || m.item?.loai !== 'phap_khi') return { id, ten };
    const pieces = Array.isArray(m.kinhLoDuong) ? m.kinhLoDuong.map(i => byId(km.manh[i])).filter(Boolean) : [];
    // Khi không có mắt xích hợp hệ, game vẫn có thể nối qua công pháp.
    if (!pieces.length) {
      const seen = new Set();
      for (let i = m.nguon?.manh; Number.isInteger(i) && i >= 0 && !seen.has(i); i = km.manh[i]?.nguon?.manh) {
        seen.add(i);
        const next = byId(km.manh[i]);
        if (next) pieces.unshift(next);
      }
    }
    return { id, ten, heSo: m.kinhLo, cap: m.kinhLoCap, duong: pieces };
  };

  const ready = (state, move) => {
    const unit = state.ta;
    return unit.linhLuc + 1e-9 >= move.phi && (unit.hoi[move.id] || 0) <= state.hiep &&
      !move.bloodYears && !demon.demonBlock(state, move) && blood.aiEssenceOk(unit, move);
  };
  const nativeDamage = (state, a, b, move) =>
    damage.computeDamage(state, a, b, move.uy, move.he, move.body, move.id, true, move.pierce);

  const evaluate = (nv, km) => {
    const player = nv;
    const ta = create(player, ct);
    const foe = { ...target, khiHuyet:target.khiHuyetToiDa, statuses: [] };
    const ma = mode ? huyMaDauTran(demon, balance, ta) : null;
    const huyet = bloodNative && (seeds.bloodFocusOf(ta) > 0 ||
      ta.chieu.some(m => m.consume?.status === 'bleed' || m.essenceCost))
      ? { gieo: 0, thu: 0, tieu: 0, no: 0, satThuongNo: 0, chiTieu: 0 } : null;
    const spiritMax = ta.linhLucToiDa;
    const regen = ta.linhLucMoiLuot;
    const currentHp = ta.khiHuyet;
    if (![spiritMax, regen, ta.khiHuyet, ta.khiHuyetToiDa].every(Number.isFinite)) return null;
    const state = {
      ta, dich: [foe], dongMinh: [], hiep: 1, nhatKy: [], req: {}, rng: 1831565813, mucTieu: 'd0',
      diTruoc: ta.toc >= foe.toc ? 'ta' : 'dich', daGiaoChien: true, luot: 'ta'
    };
    const squad = (player.petSlot || player.familiarSlots?.some(Boolean)) &&
      safe(() => familiar.familiarSetup({ ...ctx, run: { ...ctx.run, nhanVat: player } }, {}), null);
    const roster = squad?.roster?.filter(f => f.state === 'field') || [];
    state.familiars = roster;
    state.dongMinh = roster.map((f, i) => ({ ...f.unit, ma: 'm' + i }));
    const first = state.diTruoc === 'ta' ||
      [ta, ...state.dongMinh].some(unit => unit.chieu.some(move => move.first));
    state.diTruoc = first ? 'ta' : 'dich';
    const team = state.dongMinh.map(unit => {
      const q = damage.punch(unit);
      // Một nhịp hỗ trợ mỗi lượt. Lấy chiêu công mạnh nhất mà con đủ lực dùng.
      const strongest = unit.chieu.reduce((best, move) =>
        move.dang === 'cong' && move.phi <= (unit.linhLucToiDa ?? 0) && move.uy > best.uy ? move : best, q);
      const rate = 1 / (1 + strongest.hoi);
      const cost = strongest.phi * rate;
      const uptime = cost ? Math.min(rate, rate * ((unit.linhLucMoiLuot || 0) + unit.linhLucToiDa / rounds) / cost) : rate;
      const attack = nativeDamage(state, unit, foe, q);
      return attack + Math.max(0, nativeDamage(state, unit, foe, strongest) - attack) * uptime;
    });
    const teamDamage = team.reduce((sum, value) => sum + value, 0);
    const demonTeam = ma?.ta ? team.reduce((sum, value, i) =>
      sum + (['thi', 'hon', 'trung'].includes(roster[i].kind) ? value : 0), 0) : 0;
    const incoming = Math.max(1, nativeDamage(state, foe, ta, opponentHit));
    const backlash = Math.min(1, Math.max(0, turn.backlashChance(ta)));
    // Bản game live trừ 5% khí huyết tối đa mỗi hệ số phản phệ khi trúng phản phệ.
    const backlashHp = backlash * Math.round(0.05 * ta.phanPhe * ta.khiHuyetToiDa);
    const attack = nativeDamage(state, ta, foe, damage.punch(ta));
    const strongest = new Map();
    const casts = ta.chieu.map(move => {
      const control = move.dang === 'khong_che';
      const utility = ['cong', 'khong_che'].includes(move.dang) && !move.lenh
        ? damage.scoreCombatSkill(state, ta, foe, move) : 0;
      const shield = move.dang === 'thu' ? damage.skillShield(state, ta, ta, move, 1, true) : 0;
      const heal = move.dang === 'hoi_phuc' ? damage.skillHeal(state, ta, ta, move, 1, true) : 0;
      const dynamic = move.weapon || move.pack || move.evil || move.bonusIf || move.consume;
      return { move, control, utility, shield, heal, dynamic };
    });
    const heals = casts.filter(c => c.heal > 0 && !c.move.lenh).sort((a, b) => b.heal - a.heal);
    const shields = casts.filter(c => c.shield > 0 && !c.move.lenh).sort((a, b) => b.shield - a.shield);
    let offense = 0, diem = 0, dry = 0, controlUntil = 0;
    let alive = true, controlChance = 0, controlThrough = 0;
    let virtualHp = ta.khiHuyet, ward = 0, wardUntil = 0;
    const receiveHit = round => {
      const hit = incoming * (round <= controlThrough ? 1 - controlChance : 1);
      const blocked = Math.min(hit, ward);
      ward -= blocked;
      virtualHp -= hit - blocked;
      if (virtualHp <= 0) {
        alive = false;
        // Vẫn chạy lịch dùng chiêu để báo linh lực và sát thương trong đủ 16 lượt.
        virtualHp = 1;
      }
    };
    const use = (choice, offensive) => {
      const { move, control } = choice;
      ta.linhLuc = Math.max(0, Math.round((ta.linhLuc - move.phi) * 10) / 10);
      ta.hoi[move.id] = state.hiep + move.hoi + 1;
      ta.khiHuyet = virtualHp;
      const essenceBefore = huyet && blood.essenceOf(ta);
      const power = blood.payEssence(state, ta, move) || 1;
      if (huyet && alive && move.essenceCost) {
        huyet.tieu += essenceBefore - blood.essenceOf(ta);
        huyet.chiTieu++;
      }
      virtualHp = ta.khiHuyet;
      const evil = move.evil ? devilCast(state, move) : null;
      const cast = evil?.skill || move;
      if (ma?.ta && alive && evil) {
        ma.gain += evil.gain;
        ma.burn += evil.burn;
        if (move.maHoa) ma.casts++;
        if (evil.maHoa) {
          ma.enhanced++;
          ma.schools.add(evil.school);
          if (evil.leech || evil.school === 'quy' && offensive ||
              evil.school === 'thi' && roster.some(f => f.kind === 'thi') ||
              evil.school === 'doc' && cast.effects?.some(e => e.kind === 'poison') ||
              evil.school === 'hop_hoan' && control) ma.useful++;
        }
      }
      if (offensive) {
        const targetHp = foe.khiHuyet;
        const withPack = cast.pack && orders.skillWithPack ? orders.skillWithPack(state, cast) : cast;
        const value = choice.dynamic ? damage.scoreCombatSkill(state, ta, foe, withPack) : choice.utility;
        offense += value;
        if (alive) strongest.set(move, (strongest.get(move) || 0) + value);
        if (move.weapon === 'kiem' && weapon.addSwordMomentum(ta, 1) >= weapon.swordNeed(ta)) ta.momentum.kiem = 0;
        let dealt = value;
        if (huyet) {
          const boosted = { ...withPack, uy: withPack.uy * power * hooks.consumeFactor(withPack, foe) };
          const hit = control ? { ...boosted, uy:boosted.uy * controlRatio } : boosted;
          dealt = Math.min(targetHp, nativeDamage(state, ta, foe, hit));
          foe.khiHuyet -= dealt;
          const bleed = withPack.consume?.status === 'bleed' && hooks.consumeStacks(withPack, foe);
          if (bleed && withPack.consume.hpPct && foe.khiHuyet > 0) {
            // scoreCombatSkill đã chấm nổ trên tầng hiện có. Dùng lượng nổ thật để tính hút máu.
            const burst = blood.bloodBurst(state, ta, foe, withPack.consume.hpPct, bleed, targetHp, dealt);
            if (alive && burst) {
              huyet.no++;
              huyet.satThuongNo += burst;
            }
          }
          dealt = targetHp - foe.khiHuyet;
          const planted = foe.bloodSeed || 0;
          seeds.plantSeed(ta, withPack, foe);
          if (alive) huyet.gieo += (foe.bloodSeed || 0) - planted;
          for (const effect of withPack.effects || []) {
            if (effect.kind === 'bleed' && foe.khiHuyet > 0) damage.applyEffect(state, ta, foe, boosted, effect, 1, false);
          }
        }
        if (evil?.leech) {
          if (huyet && typeof devilAfter === 'function') {
            if (foe.khiHuyet > 0) devilAfter(state, evil, new Map([[foe, targetHp]]));
          } else {
            const heal = dealt * evil.leech * (ta.healFactor ?? 1);
            const used = Math.min(ta.khiHuyetToiDa - virtualHp, heal);
            ta.khiHuyet += used;
            blood.leechToEssence?.(state, ta, heal - used);
          }
          virtualHp = ta.khiHuyet;
        }
        if (control && state.hiep >= controlUntil && damage.controlChance) {
          controlChance = damage.controlChance(ta, foe, cast, foe.nguong || 1);
          const length = Math.max(1, cast.controlTurns || 1);
          controlThrough = state.hiep + length - Number(first);
          controlUntil = state.hiep + length + 1;
        }
        if (huyet) renewTarget();
      }
      return power;
    };

    // Mục tiêu chuẩn tiếp tục nhận đòn để so chiêu trong cùng 16 lượt.
    const renewTarget = () => {
      if (foe.khiHuyet <= 0) {
        foe.statuses = [];
        foe.bloodSeed = 0;
        foe.nga = false;
        state.ketThuc = undefined;
      }
      foe.khiHuyet = foe.khiHuyetToiDa;
    };
    const receive = round => {
      if (huyet && foe.statuses.length) {
        damage.startStatusTurn(state, foe);
        renewTarget();
      }
      receiveHit(round);
    };
    for (let round = 1; round <= rounds; round++) {
      state.hiep = round;
      if (wardUntil < round) ward = 0;
      if (!first) receive(round);
      virtualHp = Math.max(1, virtualHp - backlashHp);
      ta.khiHuyet = virtualHp;
      ta.linhLuc = Math.min(spiritMax, Math.round((ta.linhLuc + regen * (1 - backlash)) * 10) / 10);
      if (huyet) {
        const before = blood.essenceOf(ta);
        seeds.drinkSeeds(state, ta, state.dich);
        if (alive) huyet.thu += blood.essenceOf(ta) - before;
      }
      const sane = 1 - demon.loseControlChance(ta.demon);
      if (ma && alive) {
        ma.rounds++;
        ma.risk += 1 - sane;
      }
      const start = offense;
      offense += attack + teamDamage + (demonTeam ? demonTeam * (demon.demonFactor(ta.demon) - 1) : 0);
      const recovery = virtualHp < ta.khiHuyetToiDa * 0.45 && heals.find(c => ready(state, c.move));
      if (recovery) {
        const power = use(recovery, false);
        virtualHp = Math.min(ta.khiHuyetToiDa, virtualHp + recovery.heal * power);
        ta.khiHuyet = virtualHp;
      }
      const guard = ward < incoming && shields.find(c => c.shield > ward && ready(state, c.move));
      if (guard) {
        ta.hoThuan = ward;
        const room = damage.shieldRoom(state, ta);
        const power = use(guard, false);
        ward += Math.min(room, guard.shield * power);
        wardUntil = round + (guard.move.shieldTurns || 1) - Number(first);
      }
      const joint = teamDamage && casts.find(c => c.move.lenh === 'hop_kich' && ready(state, c.move));
      if (joint) {
        use(joint, false);
        // JointAttack dùng 35% uy chiêu mạnh nhất của mỗi ngự linh đang ra sân.
        offense += teamDamage * 0.35;
      }
      const boost = team.length >= 2 && casts.find(c => c.move.lenh === 'thuc' && c.move.orderDmg > 0 && ready(state, c.move));
      if (boost) {
        use(boost, false);
        offense += teamDamage * boost.move.orderDmg;
      }

      let canControl = round >= controlUntil;
      let noSpirit = false, noDemon = false;
      // Tự chiến đấu xét nhiều chiêu mỗi lượt. Chiêu yếu chỉ có tác dụng nếu
      // thực sự được dùng và còn linh lực sau khi trả giá của các chiêu trước.
      for (let i = 0; i < 8; i++) {
        let best = null, bestValue = 0;
        for (const c of casts) {
          const m = c.move;
          if ((!c.utility && !m.nap) || m.lenh || (c.control && !canControl) || (ta.hoi[m.id] || 0) > round) continue;
          if (m.phi > ta.linhLuc + 1e-9 && m.phi <= spiritMax) noSpirit = true;
          if (ma?.ta && m.dot && m.phi <= ta.linhLuc && demon.demonBlock(state, m)) noDemon = true;
          if (!ready(state, m)) continue;
          const preview = m.evil ? demon.previewDemonSkill(state, m) : m;
          const value = huyet && c.dynamic ? damage.scoreCombatSkill(state, ta, foe, preview) :
            c.utility * (m.uy ? preview.uy / m.uy : 1);
          if (value > bestValue) { best = c; bestValue = value; }
        }
        if (!best) break;
        use(best, true);
        if (best.control) canControl = false;
      }
      offense = start + (offense - start) * sane;
      if (alive) {
        diem += offense - start;
        if (ma) {
          ma.end = ta.demon.value;
          ma.endRisk = demon.loseControlChance(ta.demon);
          ma.level += ma.end;
          ma.above += Number(demon.demonizedOn(ta.demon));
          ma.blocked += Number(noDemon);
        }
      }
      if (noSpirit) dry++;
      if (first) receive(round);
    }

    const totalAttack = offense / rounds;
    let chuLuc = null, phapKhiChinh = null, damageLead = 0, damageWeapon = 0;
    for (const [move, total] of strongest) {
      if (total <= damageLead && total <= damageWeapon) continue;
      const source = routeOf(km, move.id.split('#')[0], move.ten);
      if (total > damageLead) {
        chuLuc = source;
        damageLead = total;
      }
      if (total > damageWeapon && Number.isFinite(source.heSo)) {
        phapKhiChinh = source;
        damageWeapon = total;
      }
    }
    if (!Number.isFinite(diem)) return null;
    return { diem, ma, huyet, diemMucTieu: ma ? diem * huyMaDiem(mode, ma) : diem, satThuong: totalAttack, linhLucToiDa: spiritMax, hoiLinhLuc: regen,
      linhLucCon: ta.linhLuc, luotCan: dry, khiHuyet: currentHp, hoThe: ta.hoThe, chuLuc, phapKhiChinh,
      dongDoi: team.length, soLuot: rounds };
  };
  return (nv, km) => safe(() => evaluate(nv, km), null);
}
