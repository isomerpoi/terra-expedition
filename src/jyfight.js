/* TE-02 的回合制适配。所有活动字段都为普通值，不持有小人、计时器或战斗单位引用。
   明晦沿用上次掷出的初相。铜钱效果只在投钱的游戏日生效。 */
const JY_CASH2={
 F_10:'全队攻击 +20%，重复投出额外 +20%，上限 +60%',E_16:'敌人每次受击损失 2 点法抗',
 F_09:'两翼干员攻击、速度各 +15%',R_11:'全队每持 2 锭，行动加速 3%，上限 30%',
 B_07:'参战时每人获得 2 点屏障',F_13:'全队行动加速 20%，重复投出减 5%，最低 5%',
 F_01:'右翼干员攻击 +30%',F_08:'左翼干员攻击 +30%',
 F_16:'我方攻击 +30%，敌方攻击 +15%',F_17:'全队闪避 +25%，敌方行动加速 15%',
 E_17:'我方攻击 −15%，行动加速 30%',R_09:'胜利经验 +30%，敌方攻击、速度各 +15%'
};
const JY_KINDS2=['花钱','衡钱','厉钱'];
const JY_CHEST2=JY_KINDS2.map(n=>Object.keys(JY_CASH2).filter(k=>JY_DATA2.cash[k].kind===n));
// 次数按同一枚通宝累计，投出其他钱不会消耗其加成。只在当日有此钱时生效。
const jyMoneyPct2=(j,k)=>{
 const n=j.draws?.[k]||1;
 return k==='F_10'?Math.min(60,n*20):k==='F_13'?Math.max(5,25-n*5):k==='R_11'?j.cap:0
};
const jyClose2=t=>['blade','heavy','lance','rapier','shield','claw','slam','wave'].includes(GEAR[t.m.eq.w]?.kd);
const jyTarget2=f=>f.hp>0&&!f.j2?.stone&&!f.j2?.safe&&!f.j3?.hide;
const jyUp2=t=>!t.down&&!t.j2?.held;
const jyHits2=c=>Math.max(1,c?.multi||c?.chase?1:c?.k|0);
const jySpecial2=f=>['jySlip','jyLiang'].includes(f.k)||!!(f.j5&&jyPiece5(f));
const jySpeed2=u=>(u.j2?.speed||0)+(u.j2?.rush?50:0)+(u.j2?.hastened?50:0)+(u.j2?.aura?25:0);
Object.assign(Game.prototype,{
 jyDraw2(j){
  const cash=JY_CHEST2.map(a=>this.pick(a));
  for(let i=2;i>0;i--){const k=this.r(i+1);[cash[i],cash[k]]=[cash[k],cash[i]]}
  j.cash=cash;
  const draws=j.draws??={};
  for(const k of cash)draws[k]=(draws[k]||0)+1;
  j.times++;
  j.cap=Math.min(30,3*Math.floor(this.team.reduce((n,m)=>n+m.coin,0)/2));
 },
 jyBuff2(k){const j=this.sx.jy;return !!(this.jy2&&!this.jy5&&j.cast===this.day&&j.cash?.includes(k))},
 jyBattle2(B,hpSaved){
  const j=this.sx.jy,has=k=>this.jyBuff2(k),{q,team,foes}=B;
  const enabled=!!(q.x?.sculpt2&&(!B.den||B.den===3));
  const hp=enabled?Math.round(15*this.atL(B.lv)):0;
  const r=B.garden2={
   hp,max:hp,sculpt:0,bounty:0,round:0,ticker:0,revive:0,spells:0,
   trial:q.x?.trial2||'',xp:has('R_09')?30:0,cash:j.cast===this.day?j.cash||[]:[],
   potion:foes.some(f=>f.k==='jyKan')?this.r(3):-1
  };
  team.forEach((t,i)=>{
   const left=i===0,right=i===team.length-1,wing=left||right;
   t.j2={
    atk:100+jyMoneyPct2(j,'F_10')*has('F_10')+15*(wing&&has('F_09'))+30*(left&&has('F_08'))+30*(right&&has('F_01'))+30*has('F_16')-15*has('E_17'),
    speed:15*(wing&&has('F_09'))+(has('R_11')?j.cap:0)+(has('F_13')?jyMoneyPct2(j,'F_13'):0)+30*has('E_17'),
    dodge:25*has('F_17'),paper:0,held:0,hook:0,duel:0
   };
   if(has('B_07'))t.sh+=2
  });
  const group=foes.filter(f=>jyBrother2(f.k)),order=['jyHuan','jySpear','jyWen','jyBlade','jyZhao','jyJade'];
  group.sort((a,b)=>order.indexOf(a.k)-order.indexOf(b.k));
  const pot=this.team.reduce((n,m)=>n+m.coin,0);
  for(const f of foes){
   const seq=group.indexOf(f);
   const o=f.j2={stone:Math.max(0,seq),safe:f.k==='jyKan',hits:0,spent:0,paper:f.k==='jyFencer'?3:0,
    air:f.k==='jyXi'||f.k==='jyBa',rush:0,spin:0,ate:-1,hook:0,speed:15*(has('F_17')+has('R_09')),
    aura:enabled&&f.i<4,stack:0};
   if(f.k==='jyGourd'){
    o.stack=Math.min(10,Math.floor(pot/3));
    const gain=1+.15*o.stack;
    f.max=Math.round(f.max*gain);f.hp=Math.min(f.max,Math.round(f.hp*gain));f.atk*=gain
   }
   if(jySpecial2(f))f.hp=f.max=f.d.hp;
   if(hpSaved?.[f.i])f.hp=Math.min(hpSaved[f.i],f.max);
   f.atk*=1+.15*(has('F_16')+has('R_09'));
   if(B.jy)f.polarity=f.k==='jyYi'?0:f.i%2;
   if(f.k==='jyKan'&&foes.length===1)o.safe=false
  }
  if(B.jy){B.jy.owner=0;B.jy.step=1;B.jy.pair=0;B.jy.wave=1}
  if(!foes.some(jyTarget2))for(const f of foes)f.j2.safe=false
 },
 jyHash2(a,s){
  s('jy_actors2');a(this.day);a(this.half);
  for(const q of this.map.cells){
   const x=q.x;
   if(x?.t==='foe'||x?.t==='boss'){a(q.i);s(x.foes.join(','));s((x.hp||[]).join(','))}
   if(x?.sculpt2||x?.trial2){a(q.i);a(+x.sculpt2);s(x.trial2||'')}
  }
  const B=this.B;if(!B?.garden2)return;
  s(JSON.stringify(B.garden2));a(B.round);a(Math.round(B.now*1000));
  for(const u of [...B.team,...B.foes]){
   s(JSON.stringify(u.j2||{}));s(u.k||'');a(u.n);a(u.down);a(u.ran);a(u.gone);a(u.up);a(u.upN);
   if(u.foe)s(JSON.stringify((u.loot||[]).map(([m,n,k])=>[m.i,n,k||''])));
   a(Math.round((u.atk||0)*1000));a(u.max);a(u.it?.other?.m?.i??-1);
   s(u.it?.title||'');a(u.it?.pow*1000)
  }
 },
 jyForecast2(t,f,d,c){
  if(!f.j2)return d;
  if(!jyTarget2(f))return 0;
  if(jySpecial2(f))return jyHits2(c);
  let n=d*this.jyRatio2(f,t,c);
  if(this.B?.jy)n*=(this.B.jy.beam!=null&&t.polarity!==this.B.jy.beam)?.65:t.polarity===f.polarity?.86:1.22;
  return n
 },
 jyNear2(t){return jyClose2(t)||!!t.j2?.hook},
 jyStoneDmg2(t){
  return Math.max(1,Math.round(Math.max(10,this.atk(t.m))*(t.j2?.atk||100)/100*(this.jyNear2(t)?1:.25)))
 },
 async jySmash2(t){
  const r=this.B.garden2,d=Math.min(r.hp,this.jyStoneDmg2(t));
  r.hp-=d;
  if(!r.hp){
   r.sculpt=1;r.bounty+=4;
   for(const f of this.B.foes)f.j2.aura=false
  }
  await this.ev('jySculpt',{t,d,left:r.hp,see:1});
  await this.hook(t,'act',{})
 },
 jyRatio2(u,by,c){
  if(!u?.j2||!by?.j2||!!u.foe===!!by.foe)return 1;
  let v=this.B.j5?this.jyRatio5(u,by,c):1;
  if(u.foe){
   if(u.j2.safe||u.j2.stone||u.j3?.hide)return 0;
   if(u.j3)v*=this.jyRatio3(u,by,c);
   if(!c?.tr){
    if(u.j2.aura&&!this.jyNear2(by))v*=.25;
    if(jyChief2(u.k))for(const a of this.live())if(a!==u&&jyBrother2(a.k)&&!a.j2.spin)v*=.6;
    if((u.k==='jyHuan'||u.k==='jySpear')&&this.jyNear2(by))v*=1.5
   }
  }else if(!c?.tr&&u.j2.duel){
   v*=this.live().some(f=>jyChief2(f.k))?2:1.5
  }
  return v
 },
 jyNews2(u,text,clip='',to=null){
  return this.ev('jySkill',{u,text,clip,to,see:1})
 },
 async jyPaper2(t,amount=12,f){
  if(!t||t.down||t.j2.paper||t.j2.held||t.j2.free8)return false;
  t.j2.paper=this.jyF?1:amount;this.B.garden2.spells++;
  await this.jyNews2(f||t,'受符 · 封印','',t);
  return true
 },
 async jyPeel2(t,by){
  t.j2.paper=0;await this.jyNews2(by,'揭符','attack',t);
  // 帮队友打落便符要花掉自己的行动，两人各回一点技力。
  if(this.jyF){t.j2.free8=1;await this.gsp(t,1);if(by!==t)await this.gsp(by,1)}
  await this.hook(by,'act',{})
 },
 async jyFeed2(f){
  const B=this.B,r=B.garden2,slip=this.live().find(u=>u.k==='jySlip'),t=this.up().find(t=>t.j2.paper);
  if(!slip&&!r.loose&&!t)return false;
  if(slip){slip.ran=1;slip.hp=0;slip.gone=1;await this.ev('die',{u:slip})}
  else if(r.loose)r.loose--;
  else t.j2.paper=0;
  return true
 },
 async jyDrain2(t){
  if(this.jyF){
   if(!t.j2.paper){if(t.j2.free8)t.j2.free8--;return true}
   // jy_foe8：便符没人打落，这次行动就被封掉。随后两次行动不会再受符。
   await this.jyNews2(t,'符箓封身 · 本次行动被封','stun');t.j2.paper=0;t.j2.free8=2;
   if(t.s.stun>0)t.s.stun--;
   await this.hurt(t,Math.max(1,Math.round(1.5*this.atL(this.B.lv))),{small:1,noBleed:1});
   return false
  }
  if(!t.j2.paper)return true;
  await this.hurt(t,Math.max(1,Math.round(2*this.atL(this.B.lv))),{small:1,noBleed:1});
  if(t.down){t.j2.paper=0;return false}
  return true
 },
 async jyBanner2(){
  const B=this.B;
  if(!B||B.foes.some(jyTarget2))return;
  const next=B.foes.find(f=>f.hp>0&&f.j2.stone);
  if(next){next.j2.stone=0;this.intent(next);await this.jyNews2(next,'雕像苏醒','wake');return}
  for(const f of B.foes)if(f.j2.safe&&f.hp>0){
   f.ran=1;f.hp=0;f.gone=1;await this.ev('die',{u:f})
  }
 }
});
Object.assign(Game.prototype,{
 async jyClock2(B,u){
  const r=B.garden2;
  if(r.round!==B.round){
   r.round=B.round;
   for(const f of B.foes){
    if(f.hp<=0)continue;
    if(f.j2.stone&&B.round>f.j2.stone){
     f.j2.stone=0;this.intent(f);await this.jyNews2(f,'雕像苏醒','wake')
    }
    if((f.s.frz||f.s.stun)&&f.j2.air){f.j2.air=false;await this.jyNews2(f,'落地','fall')}
   }
  }
  if(u.foe){
   if(u.j2.stone||u.k==='jyBody')return false;
   if(u.j2.rush)u.j2.rush--;
   if((u.s.frz||u.s.stun)&&u.j2.air){u.j2.air=false;await this.jyNews2(u,'落地','fall')}
  }else{
   if(u.j2.held){
    if(this.up().some(t=>!t.m.merc)){await this.jyNews2(u,'被似兽吞下');return false}
    await this.jyRescue2(B.foes[u.j2.held-1])
   }
   if(u.j2.hook)u.j2.hook--;
   if(u.j2.duel)u.j2.duel--;
   if(!await this.jyDrain2(u))return false
  }
  return true
 },
 async jyRescue2(f){
  if(!f?.j2||f.j2.ate<0)return;
  const t=this.B.team[f.j2.ate];f.j2.ate=-1;t.j2.held=0;
  t.t=Math.max(t.t,this.B.now+4);await this.jyNews2(t,'脱身')
 },
 async jyAfter2(u,d,o){
  if(!u.foe||!d||u.hp<=0)return;
  const f=u,a=f.j2;
  if(this.B.garden2.cash.includes('E_16'))f.res=Math.max(0,f.res-2);
  if(f.k==='jyPupil'&&!a.spent&&this.hpr(f)<=.4&&await this.jyFeed2(f)){
   a.spent=1;const h=Math.min(f.max-f.hp,Math.round(f.max*.6));f.hp+=h;
   await this.jyNews2(f,'吸收 · +'+h,'skill')
  }
  if(f.k==='jyBa'){
   a.hits+=jyHits2(o.c);
   if(a.hits>=15){a.hits%=15;
    await this.jyNews2(f,'震荡 · 晕眩','shock');
    for(const t of this.up()){
     await this.hurt(t,Math.max(1,f.atk*1.2-this.defense14(t,true)),{by:f,small:1});
     if(!t.down)await this.put(t,'stun',1,f)
    }
   }
  }
 },
 async jyFallen2(f,o){
  const B=this.B,a=f.j2,r=B.garden2;
  if(f.k==='jyYi'&&B.jy&&B.jy.step===1){
   const b=B.jy;b.step=2;b.owner=f.polarity=0;b.beam=1;b.pair=0;r.revive++;
   const j=this.sx.jy;j.turns++;j.beams++;
   f.hp=f.max;f.s=S0();f.it=null;f.sh=0;f.t=Math.max(f.t,B.now+RT*.6);
   for(const t of B.team)t.polarity^=1;
   for(const u of B.foes)if(u!==f&&u.hp>0)u.polarity^=1;
   await this.jyNews2(f,'相合 · 再起','revive');
   await this.ev('jyPhase',{B,turn:true,see:1});
   return true
  }
  if(f.k==='jyGourd')r.bounty+=10;
  if(f.k==='jyBeast')await this.jyRescue2(f);
  if(f.k==='jyLiang'&&!a.crash){
   await this.jyNews2(f,'梁 · 爆散','skill');
   for(const t of this.up()){
    const same=t.polarity===f.polarity;
    await this.hurt(t,Math.max(1,f.atk*(same?.24:.56)-this.defense14(t,true)),{by:f,small:1})
   }
  }
  return false
 },
 async jyScore2(B,win){
  const r=B.garden2,j=this.sx.jy;
  if(win){
   j.sculptures+=r.sculpt;j.pay+=r.bounty;
   if(r.trial&&(!B.den||B.den===3)&&!j.trials.includes(r.trial))j.trials.push(r.trial);
   if(r.bounty)await this.jyNews2(B.team[0],'赏金 +'+r.bounty+' 锭')
  }else if(B.fled){
   for(const f of B.foes)if(f.k==='jyGourd'&&f.hp>0){
    let rest=10;
    for(const t of B.team){
     if(t.m.merc)continue;
     const loss=Math.min(t.m.coin,rest);t.m.coin-=loss;rest-=loss
    }
    if(rest!==10)await this.jyNews2(f,'卷走 '+(10-rest)+' 锭')
   }
  }
 },
 async jyPhase2(B){
  const b=B.jy;
  if(b.round===B.round)return;
  const j=this.sx.jy,yi=this.live().find(f=>f.k==='jyYi');
  if(!yi){b.beam=null;return}
  const prior=b.round;b.round=B.round;
  const a=this.up(),flip=!!prior&&a.filter(t=>t.polarity===yi.polarity).length>a.length/2;
  if(flip){
   b.owner=yi.polarity^=1;j.turns++;
   if(b.step===2)yi.sh=Math.max(yi.sh,Math.ceil(yi.max*.10));
   await this.jyNews2(yi,b.step===2?'相合 · 屏障':'相合','phase')
  }
  if(B.round%2||b.step===2){
   b.beam=yi.polarity^1;j.beams++;
   await this.jyRaise2(B);
   await this.jyNews2(yi,'承梁 · '+jySide(b.beam),'skill')
  }
  for(const t of this.up())if(t.polarity===yi.polarity){
   const n=Math.max(1,Math.round(this.maxhp(t.m)*.06));t.sh+=n;await this.ev('shield',{t,n})
  }
  await this.ev('jyPhase',{B,turn:flip,see:1})
 },
 // 只在下一次承梁时补齐空侧，避免同一击或追击命中新入场的梁。
 async jyRaise2(B){
  const b=B.jy;
  if(B.round-b.wave<(b.step===2?2:4))return;
  const old=B.foes.filter(f=>f.k==='jyLiang'&&f.hp<=0);
  if(!old.length)return;
  b.wave=B.round;b.pair=0;
  for(const f of old){
   const u=this.mkFoe('jyLiang',f.i,B.sc,B.sa,B.lv);
   const other=this.live().find(o=>o.k==='jyLiang');
   u.polarity=other?other.polarity^1:f.i%2;
   u.hp=u.max=u.d.hp;u.atk=f.atk;
   u.j2={...f.j2,crash:0,hits:0};if(B.j5){u.j5={...f.j5};u.hit5=f.hit5}u.t=B.now+this.gap(u);
   B.foes[f.i]=u;this.intent(u)
  }
  await this.ev('summon',{B,old,see:1})
 },
 async jyCrash2(f){
  const B=this.B,b=B.jy;
  if(!b)return;
  const pair=this.live().filter(a=>a.k==='jyLiang');
  if(pair.length<2||!pair.some(a=>a.polarity!==f.polarity))return;
  b.pair++;
  if(b.pair<6)return;
  await this.jyNews2(f,'异相合击','skill');
  for(const t of this.up()){
   await this.hurt(t,Math.max(1,f.atk*.94-this.defense14(t,true)),{by:f});
   if(!t.down)await this.put(t,'stun',1,f)
  }
  for(const a of pair)if(a.hp>0){a.j2.crash=1;a.hp=0;await this.fallen(a,{})}
 }
});
Object.assign(Game.prototype,{
 jyIntent2(f){
  const it=f.it,k=f.k,n=f.n,a=f.j2;
  if(a.stone||a.safe||k==='jyBa'||k==='jyLiang'){
   it.k='guard';it.tg=null;it.pow=0;
   it.title=a.stone?'雕像 · 待醒':a.safe?'药剂喷洒':k==='jyBa'?'震荡 '+a.hits+'/15':'承梁';
   return
  }
  if(jyMoon2(k)||k==='jyYi'||k==='jyTai'){
   const list=this.up().filter(t=>!t.j2.held);
   if(k==='jyYi')list.sort((l,r)=>Number(l.polarity===f.polarity)-Number(r.polarity===f.polarity));
   else if(it.tg)list.sort((l,r)=>Number(r===it.tg)-Number(l===it.tg));
   it.tg=list[0];it.other=list[1];it.pow=.76;it.title=it.other?'双目标':'术击'
  }
  if(k==='jyJin'||k==='jySlip'||k==='jyFencer'&&a.paper){
   if(!it.tg||it.tg.j2.paper)it.tg=this.up().find(t=>!t.j2.paper)||it.tg;
   it.title=k==='jyJin'?'指指点点':'附符'
  }
  if(jyChief2(k)&&n%2===1)it.title='以德服人';
  if(jyBlade2(k)&&(n%3===0||a.spin)){it.title='单刀赴会';it.k='wide';it.pow=.72}
  if(jyPriest2(k))it.title=n%2?'愿者上钩':'勿扰清静';
  if(k==='jyBeast'&&!a.spent)it.title='贪欲不息';
  if(k==='jyGourd')it.title='囤积 ×'+a.stack
 },
 async jyHero2(f){
  const group=this.live().filter(u=>jyBrother2(u.k)&&!u.j2.spin&&u.hp<u.max);
  if(!group.length)return false;
  const u=group.sort((a,b)=>this.hpr(a)-this.hpr(b))[0];
  const n=Math.min(u.max-u.hp,Math.ceil(f.atk*.95));u.hp+=n;
  for(const k of ['stun','frz','conf','bleed','chill','weak','vul','burn','shock','blind','ent','mark','sun','slow9','frost9'])u.s[k]=0;
  await this.jyNews2(f,'以德服人 · +'+n,'skill',u);
  return true
 },
 async jyFish2(f){
  const r=this.B.garden2;
  if(f.n%2===1){
   r.loose=Math.min(4,(r.loose||0)+2);
   await this.jyNews2(f,'勿扰清静 · 布符','bait');
   return
  }
  const l=[...this.up(),...this.live().filter(u=>u!==f&&!u.j2.hastened&&!u.j2.grown)];
  for(let n=0;n<(f.k==='jyShi'?1:3)&&l.length;n++){
   const u=l.splice(this.r(l.length),1)[0];
   if(u.foe){
    if(f.k==='jyShi')u.j2.hastened=1;
    else {u.j2.grown=1;u.atk*=1.5;const h=Math.round(u.max*.5);u.hp+=h;u.max+=h}
    await this.jyNews2(f,'愿者上钩 · '+(f.k==='jyShi'?'加速':'强身'),n?'':'skill',u)
   }else{
    u.j2.hook=2;await this.push(u,18);
    await this.jyNews2(f,'愿者上钩 · 近身',n?'':'skill',u);
    if(r.loose&&!u.j2.paper&&await this.jyPaper2(u,8,f))r.loose--
   }
  }
 },
 async jyPotion2(f){
  const r=this.B.garden2,k=(r.potion+f.n-1)%3;
  await this.jyNews2(f,'药剂喷洒 · '+['回复','激励','便符'][k],['skill','attack','alt'][k]);
  if(k===2){const l=this.up().filter(u=>!u.j2.paper&&!u.j2.free8);for(const u of this.jyF?l.slice(0,Math.ceil(l.length/2)):this.up())await this.jyPaper2(u,6,f)}
  else for(const u of this.live())if(u!==f){
   if(!k){u.hp=Math.min(u.max,u.hp+Math.ceil(u.max*.15));u.j2.rush=2}
   else {u.up=35;u.upN=2;u.j2.rush=1}
  }
  if(f.n>=2&&r.hp&&this.B.foes.length<4){
   r.hp=0;for(const u of this.B.foes)u.j2.aura=false;
   const u=this.mkFoe('jyBeast',this.B.foes.length,this.B.sc*.7,this.B.sa,this.B.lv);
   u.j2={...f.j2,stone:0,safe:false,aura:false,spent:0,ate:-1};u.t=this.B.now+52;
   if(this.B.j5)this.jyAdapt5(this.B,u);
   this.B.foes.push(u);this.intent(u);await this.ev('summon',{B:this.B});
   await this.jyNews2(u,'雕伥化为似兽')
  }
  if(f.n>=3){f.ran=1;f.hp=0;f.gone=1;await this.ev('die',{u:f})}
 },
 async jyEnemy2(f,i){
  const a=f.j2,k=f.k,B=this.B,r=B.garden2;
  if(k==='jyLiang'){await this.jyCrash2(f);return true}
  if(k==='jyKan'){await this.jyPotion2(f);return true}
  if(k==='jyBa')return true;
  if(k==='jySlip'){
   const t=this.up().find(t=>!t.j2.paper&&!t.j2.free8);
   if(t){
    await this.jyNews2(f,'附着','skill',t);
    await this.jyPaper2(t,Math.max(1,f.hp),f);
    f.ran=1;f.hp=0;f.gone=1;await this.ev('die',{u:f});await this.jyBanner2()
   }else if(this.live().length===1){f.hp=0;f.ran=1;await this.ev('die',{u:f});await this.jyBanner2()}
   return true
  }
  if(jyChief2(k)&&f.n%2===0&&await this.jyHero2(f))return true;
  if(jyBlade2(k)){
   if(a.spin)a.spin--;
   else if(i.k==='wide'&&this.live().some(u=>jyChief2(u.k)))a.spin=1
  }
  if(jyPriest2(k)){
    await this.jyFish2(f);
    // 双天师同队时，布符占用整次出手。钓起同伴和牵引仍伴随常规攻击。
    if(this.B.j5&&f.n%2===1&&this.B.foes.filter(v=>jyPriest2(v.k)).length>1)return true
  }
  if(jyMoon2(k)){
   if(f.n%3===1){
    r.loose=Math.min(4,(r.loose||0)+(k==='jyMoon'?3:1));
    await this.jyNews2(f,'寻夫执念 · 布符','skill')
   }else if((k==='jyMoon'||!a.air||f.hp<f.max)&&await this.jyFeed2(f)){
    a.air=true;
    if(k==='jyMoon')a.rush=2;else f.hp=Math.min(f.max,f.hp+Math.round(.2*f.max));
    await this.jyNews2(f,k==='jyMoon'?'奔月 · 加速':'奔月 · 回春','skill')
   }
  }
  if(k==='jyBeast'&&!a.spent){
   const t=this.up().find(t=>!t.m.merc&&this.jyNear2(t))||this.up().find(t=>!t.m.merc);
   if(!t)return false;
   a.spent=1;a.air=true;f.def=0;
   const n=Math.min(8,t.m.coin);t.m.coin-=n;
   if(n)(f.loot??=[]).push([t.m,n]);
   if(this.up().length>1){a.ate=B.team.indexOf(t);t.j2.held=f.i+1}
   await this.jyNews2(f,(a.ate<0?'吞下财物':'吞噬 · '+t.cn)+(n?'　−'+n+' 锭':''),'eat',t);
   return true
  }
  return false
 },
 async jyStrike2(f,t){
  if(!t?.j2||f.hp<=0||t.down)return;
  if(f.k==='jyFencer'&&f.j2.paper&&await this.jyPaper2(t,12,f))f.j2.paper--;
  if(f.k==='jyJin')await this.jyPaper2(t,12,f);
  if(f.k==='jyHuan'||f.k==='jySpear')t.j2.duel=2
 }
});
