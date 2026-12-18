async () => {
  const data = await (await fetch('/data')).json();
  const c = tvn(Object.fromEntries(Object.entries(data).filter(([k])=>k.startsWith('/content/'))));
  const km = __tuTienPatch['core/character/kinh_mach'];
  const f = Object.fromEntries(km[0].split(',').map((k,i)=>[k,km[1]()[i]]));
  const seeds = [1,2], cache = new Map(), templates = new Map();
  window.runCell = ({stage,key,old,current}) => {
    const foes = [...c.enemies.values()].filter(e=>e.canh_gioi===stage).map(e=>e.id).sort();
    const variant = (raw, reverse) => {
      const ids = [...new Set(raw.map(x=>x[0]))];
      const nv = {
        ten:'Test', linhCan:{pham:'thien',he:['kim']}, canhGioi:stage, tieuCanhGioi:stage?3:0,
        tuVi:0, tuoi:25, thoNguyenThem:0, thuongThe:0, linhThach:0, drugUses:{},
        chiSo:{than_thuc:20,ngo_tinh:20,khi_van:20,than_phap:20,can_cot:20,tam_ma:0,dao_tam:50},
        familiars:[], petSlot:null, familiarSlots:[], rituals:[], theChat:'the_chat.kiem_cot', intentPoints:{},
        tuiDo:Object.fromEntries(ids.map(id=>[id,1]))
      };
      const grid = nv.kinhMach = f.taoKinhMach(c.theChat.get(nv.theChat),nv.linhCan,se.fromSeed('demo'),c.linhCan.get('linh_can.thien'));
      grid.trangThai=f.khuonCua(c,nv).vung.map(zone=>zone<=stage?'thong':'an');
      grid.daLinhNgo=ids;
      const plan=grid.manh, omitted={};
      for(const id of reverse?[...ids].reverse():ids){
        const item=c.items.get(id);
        if(!item || !f.laManh(item)){omitted[id]='missing_or_invalid';continue}
        if(item.canh_gioi>stage){omitted[id]='level';continue}
        const options=f.validPlacements(nv,c,id,reverse?[3,2,1,0]:[0,1,2,3]);
        if(reverse) options.reverse();
        let fitted=false;
        for(const pos of options){
          if(f.kiemTraDat(nv,c,pos))continue;
          plan.push(pos);
          if(f.tinhKinhMach(nv,c).manh.every(m=>m.thong)){fitted=true;break}
          plan.pop();
        }
        if(!fitted)omitted[id]=options.length?'disconnected':'no_legal_position';
      }
      const base={ids,plan,omitted};
      if(!plan.length)return {...base,reason:ids.length?'none_fit':'no_core',outcomes:'',rounds:[]};
      const signature=JSON.stringify([stage,plan]);
      if(cache.has(signature))return {...base,...cache.get(signature)};
      const ta=__(nv,c);
      const result={regen:ta.linhLucMoiLuot,power:ta.spellPower,outcomes:'',rounds:[]};
      for(const enemyId of foes)for(const seed of seeds){
        const req={enemyId,batBuoc:true};
        // n2 uses the player only for mirror enemies. Clone templates before battle.
        const spec=c.enemies.get(enemyId);
        if(!spec.guong && !templates.has(enemyId))templates.set(enemyId,n2(ta,spec,c,req));
        const enemy=spec.guong?n2(ta,spec,c,req):structuredClone(templates.get(enemyId));
        window.endState=null;
        const t=yx(Yg(structuredClone(ta),enemy,req,seed),c);
        result.outcomes+=t.thang?'W':window.endState==='thua'?'L':window.endState==='het_hiep'?'T':t.ketQua.enemyFled||t.ketQua.boChay&&window.endState?'F':'U';
        result.rounds.push(t.nHiep);
      }
      cache.set(signature,result);
      return {...base,...result};
    };
    return {stage,key,foes,seeds,variants:[variant(old,false),variant(current,false),variant(current,true)]};
  };
}
