/* 检定预估不消耗随机数、不写入单位。战斗面板和电脑队友使用同一组命中分布。 */
Object.assign(Game.prototype,{
 rollOdds14(t,mv,p,focus,shock){
  const n=mv.s,natural=this.natural(t.m,mv),f=natural?0:Math.max(0,Math.min(n,focus|0,t.m.san));
  const aid=natural?{}:this.rollAids(t,GEAR[t.m.eq.w].kd,f);
  const chance=x=>Math.min(1,Math.max(0,(x||0)/100));
  const sure=aid.guaranteed?1:1-(1-chance(aid.call))*(1-chance(aid.lucky));
  const flip=1-(1-chance(aid.flip))*(1-chance(aid.enc));
  const hit=chance(this.acc(p,f)),q=Array(n+1).fill(0);
  // 先算未翻亮时的命中格数。一次保底只填首个空格，其余空格可被鼓舞补足。
  q[f]=1;
  for(let i=f;i<n;i++){
   const h=shock&&i===f?0:hit;
   for(let k=i+1;k>=f;k--)q[k]=q[k]*(1-h)+(k>f?q[k-1]*h:0)
  }
  if(aid.gold)for(let k=n-1;k>=f;k--){q[k+1]+=q[k];q[k]=0}
  if(flip)for(let k=n-1;k>=f;k--){
   const v=q[k];if(!v)continue;
   q[k]=0;
   // 每个剩余空格独立翻亮。由高到低枚举，落到高位的概率不会重复计算。
   let comb=1;
   for(let j=0;j<=n-k;j++){
    q[k+j]+=v*comb*Math.pow(flip,j)*Math.pow(1-flip,n-k-j);
    comb*= (n-k-j)/(j+1)
   }
  }
  let mean=0;for(let k=0;k<=n;k++){q[k]*=1-sure;if(k===n)q[k]+=sure;mean+=k*q[k]}
  return {q,mean,all:q[n]}
 },
 // 命中 k 格时目标实际要承受的单段伤害，在屏障、反击和额外追击之前。
 forecast14(t,f,mv,k,focus,skill=false,factor=1,critical=false){
  if(!k||!mv.p)return 0;
  const full=k===mv.s,multi=mv.t==='multi'||mv.t==='rnd';
  if(mv.slash24){
   const base={k,n:mv.s,flat:1,all:full,mv:null,sk:true,focus,ar:0,pi:mv.pi||0,nx:t.nx||0,crt:critical&&full,tr:this.on('pierce')&&this.fx(t.m,'true')?1:0};
   const main=Math.round(this.jyForecast2(t,f,this.dmg(t,f,mv.p*factor,base),base));
   const follow=Math.round(this.jyForecast2(t,f,this.dmg(t,f,.38*factor,{...base,multi:1}),{...base,multi:1}));
   const total=main+follow*k;
   return total>0?total+(f.s.bleed||0):0
  }
  const c={k,n:mv.s,flat:multi,multi,all:full,mv:skill?null:mv,sk:skill,
   focus,ar:skill?mv.ar||0:mv.ar??this.kind(t.m).ar,pi:mv.pi||0,nx:t.nx||0,crt:critical&&full,
   tr:this.on('pierce')&&!skill&&(mv.tr||full&&(mv.fx?.pierce===100||mv.a?.tr)||this.fx(t.m,'true'))};
  const raw=this.dmg(t,f,mv.p*factor,c),hit=Math.round(f.j2?this.jyForecast2(t,f,raw,c):raw);
  return hit>0?hit+(f.s.bleed||0):0
 },
 // 用已公开的索敌与时间轴判断危险，群攻、溅射按各自受击者的护甲计算。
 incoming14(f,t){
  const it=f.it;
  if(!it||t.down||f.s.stun||f.s.frz)return 0;
  const wide=it.k==='wide'||it.k==='slam',splash=it.k==='spl';
  if(!wide&&!['atk','heavy','spl'].includes(it.k))return 0;
  let o=it.tg;
  if(!wide&&o){
   if(this.on('stance'))o=this.beside(o).find(u=>u.prot&&!u.s.frz&&!u.s.stun)||o;
   if(o!==t&&it.other!==t&&(!splash||o.prot||!this.beside(o).includes(t)))return 0
  }
  const factor=!wide&&o!==t&&it.other!==t?RULE.line.spl:1;
  const n=it.k==='slam'?4:3;
  const p=Math.max(0,Math.min(1,(f.d.hit+(n===4?8:0)-(f.s.blind?RULE.blind.p:0))/100));
  const k=p*(n-(f.s.shock?1:0));
  const a=this.raw(f,t,it.pow*factor,{k,n})*(f.j2?this.jyRatio2(t,f):1);
  return a>0?a+(t.s.bleed||0):0
 }
});

Object.assign(Brain.prototype,{
 // 仅评估在本干员下次行动前有机会命中的攻击，格挡只能用一次。
 danger14(t){
  const g=this.g,limit=g.B.now+g.gap(t);
  let sum=0,blocks=(t.s.block9?1:0)+(t.s.mirror9?1:0);
  for(const f of g.live().sort((a,b)=>a.t-b.t)){
   if(f.t>limit)continue;
   const d=g.incoming14(f,t);if(d<=0)continue;
   if(blocks){blocks--;continue}
   sum+=d
  }
  return sum
 },
 // 免疫、已生效的控制、延迟很久的敌人都不应重复吃掉控制技的预算。
 utility14(t,f,mv,imminent){
  const g=this.g,x=mv.fx||{},s=f.s;
  let v=0;
  const effective=k=>!g.immT(f,k);
  const risk=f.ch||f.it?.k==='slam'?1.7:imminent?1:.48;
  if(x.wet&&!s.wet&&effective('wet'))v+=g.defenses9(f).length?6:2;
  if(x.armorDown&&!s.sun&&effective('sun'))v+=Math.min(11,(g.defense14(f,0)+g.defense14(f,1))*1.15);
  if(x.dispel)v+=Math.min(f.sh,24)+(f.up?6:0)+(f.ch?10:0);
  if(!s.stun&&!s.frz){
   if(x.reset&&effective('reset')||x.stun&&effective('stun'))v+=risk*Math.min(38,6+g.est(f)*.68);
   else if(x.slow&&!s.slow9&&effective('slow9'))v+=6*risk;
   if(x.shock&&!s.shock&&effective('shock'))v+=6*risk;
   if(x.blind&&!s.blind&&effective('blind'))v+=4*risk;
   if(x.weak&&!s.weak&&effective('weak'))v+=6*risk
  }
  if(x.freeze&&!s.frost9&&effective('frost9'))v+=7;
  if(x.burn&&effective('burn'))v+=x.burn*1.75;
  if(x.bleed&&effective('bleed'))v+=x.bleed*2;
  if(x.lifesteal)v+=Math.min(g.maxhp(t.m)-t.hp,(mv.dmg||0)*x.lifesteal/100)*(g.hpr(t)<.45?1.6:.8);
  return v
 },
 // 计算每项攻击的命中、击杀和打断收益。只在全中时计入穿透、溅射和控制。
 offense14(t,mv,i,add){
  const g=this.g,m=t.m,B=g.B,skill=i<0,live=g.live(),n=mv.s;
  const at=skill?m.d.main:g.kind(m).at,p=g.moveChance(t,at,mv);
  const many=mv.t==='multi'||mv.t==='rnd',natural=g.natural(m,mv);
  const max=natural?0:Math.min(n,m.san),urgent=B.boss||B.elite||live.some(o=>o.ch);
  const levels=[0];
  if(max>=1)levels.push(1);
  if(max>=2)levels.push(2);
  if(max>2&&(urgent||max===n))levels.push(max);
  const special=skill?m.d.sub:'',weapon=GEAR[m.eq.w];
  const states=live.map(f=>{
   const soon=f.t<=B.now+g.gap(t),hp=f.hp+f.sh,threat=g.est(f);
   const charging=f.ch||f.it?.k==='slam';
   const kill=(soon?6:2)+Math.min(30,threat*(soon?.72:.3))+(charging?13:0)+(f.d.heal||f.d.buff?5:0);
   const reward=this.utility14(t,f,mv,soon);
   return {f,hp,kill,reward,evade:mv.book9?g.evasion9(f)/100:0}
  });
  const value=(o,odds,F,side=false)=>{
   const {f,hp,kill,evade,reward}=o;
   const mult=side?(mv.fx?.splash||0)/100:1;
   let score=0;
   for(let k=side?n:1;k<=n;k++){
    if(odds.q[k]<1e-9)continue;
    const all=k===n,reach=odds.q[k]*(all?1:1-evade);
    const hit=crit=>{
     let d=g.forecast14(t,f,mv,k,F,skill,mult,crit);
     if(many)d=d*k-(special==='slash'&&d>0?(f.s.bleed||0)*(k-1):0);
     return Math.min(hp,d)+(d>=hp?kill:all?reward:0)
    };
    const crit=all&&mv.p?g.critChance(m,F)/100:0;
    score+=reach*(crit?hit(false)*(1-crit)+hit(true)*crit:hit(false))
   }
   return score
  };
  for(const F of levels){
   const ins=!!(t.s.shock&&!natural&&F<n&&m.san>F);
   const odds=g.rollOdds14(t,mv,p,F,!!t.s.shock&&!ins);
   if(!F&&odds.all>=.999999&&levels.length>1)levels.length=1;
   const fee=(F+(ins?1:0))*(B.boss?1.8:urgent?3.5:m.san<=2?7.5:5.1)+F*F*.72;
   const payoff=states.map(o=>value(o,odds,F));
   const extra=mv.t==='spl'?states.map(o=>value(o,odds,F,true)):null;
   let bonus=0;
   if(skill){
    if(special==='scholar'&&t.echo<3)bonus=Math.min(3,odds.mean)*g.atk(m)*.56;
    if(special==='guard')bonus=7;
    if(special==='stalk')bonus=g.atk(m)*.43;
    if(special==='mourn')bonus=live.length*3;
    if(mv.t==='all')bonus+=live.length*2
   }
   const fire=(v,j)=>{
    if(!skill&&mv.fx?.reload&&live.some(o=>o.hp>mv.dmg))v*=.73;
    if(!skill&&weapon.breakable9)v-=Math.min(10,weapon.dmg*.35)*odds.q[0];
    const cmd={act:skill?'skill':'mv',target:states[j].f.i,focus:F};
    if(!skill)cmd.i=i;
    if(ins)cmd.ins=1;
    if(B.j5&&mv.t!=='all'&&mv.t!=='rnd'){
      const f=states[j].f;
      if(f.j5?.charge&&f.sh)v*=1.38;
      if(f.k==='jyJin'&&B.foes.some(o=>jyPriest2(o.k)))v*=1.24;
      if(f.d.jx===80&&g.live().some(o=>o.d.jx===82&&o.hp<o.max))v*=1.41
    }
    add(v+bonus-fee,cmd)
   };
   if(mv.t==='all'||mv.t==='rnd'){
    fire(payoff.reduce((a,b)=>a+b,0)/(mv.t==='rnd'?live.length:1),0)
   }else for(let j=0;j<states.length;j++){
    let score=payoff[j];
    if(extra)for(const f of g.beside(states[j].f))score+=extra[live.indexOf(f)]||0;
    if(mv.t==='two')score+=live.length===1?payoff[j]*.5:payoff[j?0:1];
    fire(score,j)
   }
  }
 }
});

