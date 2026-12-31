/* 泰拉远征：规则引擎，不碰画面。ui.ev(名字,数据) 播放，ui.ask(名字,数据) 等玩家决定；电脑队友由 Brain 决定 */
const ACTIVE10={scholar:{s:4,t:'rnd',p:.4,ar:1},hunter:{s:3,t:'one',p:2.9,pi:100},marks:{s:4,t:'all',p:1,pi:60},volley:{s:4,t:'two',p:1.4},stalk:{s:4,t:'multi',p:.54},scout:{s:5,t:'multi',p:.52},slash:{s:6,t:'rnd',p:.36},guard:{s:4,t:'all',p:.9},pyro:{s:4,t:'all',p:1.05,ar:1},herbal:{s:4,t:'heal',p:0},rover:{s:4,t:'all',p:.95},astro:{s:4,t:'all',p:.62,ar:1},minst:{s:4,t:'sup',p:0},cantor:{s:4,t:'sup',p:0},mourn:{s:4,t:'all',p:.75,ar:1},trick:{s:5,t:'rnd',p:.48,ar:1}};
const ACTIVE24={slash:{s:4,t:'one',p:1,slash24:1},rover:{s:4,t:'all',p:1.15},pyro:{s:4,t:'all',p:1.25,ar:1},astro:{s:4,t:'all',p:1.1,ar:1},mourn:{s:4,t:'all',p:1,ar:1}};
const EXTRA24={
 war:{key:'war24',st:{hpp:6,def:1},on:{async fall(g,t){if(!t.down)await g.hl(t,g.maxhp(t.m)*.05,t,1)}}},
 slash:{key:'slash24',st:{pierce:30,allp:10}},
 rover:{key:'rover24',st:{dodge:10},on:{mod:g=>g.B?.round===1?25:0,async dodge(g,t,f){if(f&&f.hp>0)await g.chase(t,f,.55)}}},
 pyro:{key:'pyro24',st:{hot:15},on:{mod:(g,t,f,c)=>c.ar&&f.s.burn>0?20:0}},
 astro:{key:'astro24',on:{mod:(g,t,f,c)=>c.ar&&(f.s.chill||f.s.frost9||f.s.frz||f.s.slow9)?25:0}},
 mourn:{key:'mourn24',on:{mod:(g,t,f)=>{const n=g.badN(f);return n>1?Math.min(30,(n-1)*15):0}}}
};
/* 原创招式的命中修正。用招式本身标记，避免稀有度或规则开关导致序号变化。
 * 基础攻击和常规支援不扣命中，群攻和控制减 10，强穿透、重击等减 20。
 * 判定顺序：属性 → 招式和致盲 → 专注 → 天赋补格 → 全中后才判暴击。 */
for(const kind of Object.values(KIND)){
 kind.mv.forEach((v,i)=>{
  const aid=['self','ally','team','sup','heal'].includes(v.t);
  v.penalty=i===0||v.foc?0:aid?(v.q>=3?10:0):
    v.q>=3||v.a?.greset||v.tr||v.a?.tr?20:10;
 });
}
for(const [k,v] of Object.entries(ACTIVE10)){
 SUBS[k].skill=v;
 v.penalty=['heal','sup'].includes(v.t)?0:['hunter','marks','rover','pyro'].includes(k)?20:10;
}
const SKM=byRole10(ACTIVE10);
/* 难度：hp / atk 是敌人的倍率 */
const DIFF=[{n:'初探',lore27:1,d:'敌方属性下调，医疗支援 5 次，坍缩间隔 6 轮',hp:.72,atk:.68},{n:'远征',lore27:1.25,d:'标准战术难度，医疗支援 3 次，坍缩间隔 5 轮',hp:.9,atk:.87},{n:'绝境',lore27:1.5,d:'敌方生命与攻击提高，无初始医疗支援，二星以上闸门与联动台须大成功，坍缩间隔 4 轮',hp:1.02,atk:.98}];
const ipow=(x,n)=>{let r=1;while(n-->0)r*=x;return r}; /* 每台电脑算出来都一样的乘方 */
const BAD=['burn','bleed','chill','frz','stun','vul','sun','weak',...NEWST], S0=()=>({burn:0,bleed:0,chill:0,frz:0,stun:0,vul:0,sun:0,weak:0,taunt:0,shock:0,conf:0,blind:0,wet:0,ent:0,mark:0});
const RT=88; /* 行动条上多长算一回合 */
let LIP16=null;
// ftkround 只由新局入口写入 un。存档、联机回放按原来的 un 决定时间单位。
const FTK29={
 days:15,grace:ROUNDS_PER_DAY,store:45,clear:12,wet:3,cap:10,
 chaos:{...RULE.chaos,every:[6,5,4],hp:[5,10,20],atk:[0,0,0],lash:0},
 // Lv1 从 25 开始，Lv14 从 10000 开始。原表下一项 100000 仅用作经验保护值。
 xp:[25,70,130,220,350,510,720,1100,1600,2200,3200,4600,6800,10000],
 field:[1,3,5,7,9,10],low:[0,2,4,6,8,9],main:[2,4,6,8,10,10],
 cave:[2,4,6,7,9,10],arena:[1,2,4,6,8,10],
 // 六档之间插值，容许走主线或自由探索两种速度。通胀系数只取决于难度，涨价档位取决于章节。
 stage:[0,0,0,0,0,.65,.95,1.45,2.5,3.1,5],
 award:[18,36,72,150,300,360],inflation:[90,100,100]
};
function tier29(row,t){
 const i=Math.floor(t),v=row[i];
 return Math.round(v+((row[i+1]??v)-v)*(t-i))
}
class Game{
 get ftkround(){return this.un.includes('ftkround')}
 get xpFloors(){return this.ftkround?FTK29.xp:LV}
 get chaosRule(){return this.ftkround?FTK29.chaos:RULE.chaos}
 daySpan(){return this.ftkround?ROUNDS_PER_DAY:4}
 tickSpan(){return this.ftkround?1:2}
 tickDay(){return this.daySpan()/this.tickSpan()}
 tier29(){
  const stage=FTK29.stage[Math.min(10,this.mq.s)]||0;
  const progress=this.mq.s===7&&this.den>=2?stage+.55:stage;
  return Math.min(5,Math.max(progress,this.rounds()/(2*ROUNDS_PER_DAY)))
 }
 enemy29(q,x){
  if(x.t==='haunt')return this.slv(x);
  const t=this.tier29(),at=row=>tier29(row,t);
  let l=at(FTK29.field);
  if(x.t==='boss')l=this.mapId==='workshop'?at(FTK29.main):FTK29.cap;
  else if(x.t==='den'){
   const main=this.map.route11?.dens?.some(d=>d.i===q.i)||x.jy;
   if(x.cave)l=at(FTK29.cave);else if(main)l=at(FTK29.main)
  }else if(x.t==='fair'||x.t==='arena')l=at(FTK29.arena);
  else if(x.t==='foe'){
   if(!x.elite&&!x.job&&!x.beast&&q.hd<=NEW2)l=at(FTK29.low);
   l=Math.max(1,l)+Number(this.night())+Number(this.ca.n>=this.chaosRule.full)
  }
  // jy_foe8：界园的敌人跟着队伍均级走，入园一带留两成半余地，精英与队伍持平。
  if(this.jyF&&(x.t==='foe'||x.jy)&&!x.tut){
   const a=this.alv();
   l=Math.max(l,x.elite||x.beast?Math.round(a):q.hd<=NEW1&&!q.cl&&!x.jy?Math.floor(a*.75):Math.round(a)-1)
  }
  return Math.max(1,Math.min(FTK29.cap,l))
 }
 // 旧 hash() 原封不动。对新局追加独立的规则域、坍缩值和完整轮号，
 // 旧摘要中 n*64+nx 相同的状态也会用不同的 32 位字段再参与校验。
 hash29(){
  let h=Game.prototype.hash.call(this);
  const add=v=>{h=Math.imul(h^(v|0),0x01000193)>>>0};
  add(0x46544b29);add(this.ca.n);add(this.ca.nx);
  for(const x of this.scgs()){add(this.scgAt(x));add(x.at);add(x.up);add(x.lv)}
  return h
 }
 initCalendar29(late){
  this.hash=this.hash29;
  // 独立预报流，不消耗地图、队伍和战利品的随机流。每个天气窗口内保持同一种天气。
  const R=rng(this.seed^0x3353);
  this.wx=[];
  for(let i=0;i<FTK29.days+EXTRA_DAYS+2;i++){
   this.wx.push(...Array(FTK29.clear).fill(0),...Array(FTK29.wet).fill(R()<.3?2:1))
  }
  const list=this.on('scourge')?this.scgs():this.woes().filter(x=>x.w&&!x.cave);
  list.forEach((x,i)=>x.at=2+i+late)
 }
 stockCurrent(x){
  const time=this.ftkround?x.sd===Math.floor(this.rounds()/FTK29.store):this.pace()-x.sd<2;
  return time&&x.goods&&x.stock&&x.marketRank===this.market().rank
 }

 constructor(o){this.seed=o.seed;this.R=rng(o.seed);this.ui=o.ui;this.un=o.un||[];this.mapId=o.wsMap?'workshop':this.un.includes('map_jieyuan')?'jieyuan':'terra';this.off=o.off||[];this.RU=new Set(Object.keys(RULE).filter(k=>RULE[k].on&&!this.off.includes(k)));this.all=!!o.all;const U=k=>this.un.includes(k)?1:0;this.hard=o.hard??1;const DF=DIFF[this.hard];this.H={...HARD,hp:HARD.hp*DF.hp,atk:HARD.atk*DF.atk};if(this.ftkround)Object.assign(this.H,{dh:.32,dh2:.16,da:.16,da2:.08});this.mq={s:0,ready:0,last:-1};this.sx={move:0,box:0,win:0,town:0,altar:0,core:0,cloud:0};this.map=o.wsMap||makeWorld(this.R,U('wake'),k=>this.feat(k),this.mapId,this.jy2);if(this.isJY)this.sx.jy=jyState(this.jy2);if(this.jy3)this.sx.jy.finale=jyState3();if(U('aegir28'))this.connectAegir28();
  // 开局时记录真人席位，后续掉线、托管和临时离队均不改变战斗倍率。
  this.extra29=U('six29')?Math.max(0,Math.min(3,new Set(o.hum||[]).size-3)):0;
  this.day=1;this.half=0;this.lap=0;this.over=null;this.tn=0;this.hope=(this.on('life')?RULE.life.pool[this.hard]:5)+U('hope');this.hopeN=0;this.souls=0;this.lore=0;this.ca={n:0,nx:this.chaosRule.every[this.hard],skip:0};this.kr={n:0,ink:0,dead:0};this.merc=null;this.rot={};this.had=[];this.den=0;this.quests=[];this.wins=0;this.log=[];this.boat=null;
  this.tents=[]; // 独立于格子原地标，允许与城市、村庄和可重访的遭遇共存。
  // 保持旧种子的地图、前 30 天的天气及后续随机数序列，额外日子单独续排。
  this.wx=Array.from({length:60},(_,i)=>i<2?0:this.R()<.36?this.R()<.3?2:1:0);
  const forecast=rng(this.seed^0x3353);
  while(this.wx.length<2*(DAYS+EXTRA_DAYS))this.wx.push(forecast()<.36?forecast()<.3?2:1:0);
  if(this.ftkround)this.initCalendar29(U('wake'));
  this.team=o.team.map((k,i)=>{const lk=lookOk(k,(o.looks||[])[i]),d=dress(k,lk,this.hard);this.had.push(d.wp);return {k,lk,i,d,cn:d.cn,human:o.hum?o.hum.includes(i):o.all?true:i===o.me,hp:1,san:d.sanity12||3,coin:10+8*U('coin'),bag:[],pk:{med:1+U('med'),...[{tent:1},{tonic:1},{ticket:1}][i]},ail:{},al:null,dead:0,pipe:this.on('pipe')?(RULE.pipe.start[d.sub]||0)+U('vessel'):0,cell:this.map.start,eq:{w:d.wp,r:[]},stk:{},tal:[],plus:d.sub==='wander'?{wander9:1}:{},dmg:0,kills:0,tank:0,healed:0,downs:0,lv:1,xp:this.xpFloors[0]}});if(U('tick')){this.add(this.team[0],'ticket');this.add(this.team[1],'ticket')}if(U('tinder')){this.add(this.team[1],'tent');this.add(this.team[2],'tent')}for(const m of this.team){m.hp=this.maxhp(m)}if(!o.wsMap)this.map.cells[this.map.boss].go=false;this.line=this.lineup();this.sch=this.agenda();
  // 以开局的真人座位为准。掉线、离队或回放时不能把真人当作可操作的人机。
  const captain=o.hum?o.host:o.me;
  this.captain17=this.un.includes('crew17')&&!o.all&&Number.isInteger(captain)&&this.team[captain]?.human?captain:-1;
  this.bots17=this.captain17<0?[]:this.team.filter(m=>!m.human);
  if(this.jy5)jyDeploy5(this);
  if(this.jyL)this.sx.jy.liu=jyBookL();
  if(this.jy6)this.sx.jy.gates6=jyGateState6();
  if(this.isJY||o.wsMap)this.watchIds9=[];else{this.setupAtlas9?.();route11(this)}
  if(U('aegir28')&&U('city29')&&!this.isJY&&!o.wsMap){
   const q=this.map.cells.find(q=>q.of==='aegir'&&q.pl?.n==='弥利亚留姆');
   if(q&&!q.x){
    q.x={t:'town',n:q.pl.n,w:q.pl.w,en:q.pl.en,nat:q.of,qd:-9,sd:-9,aegir29:1};
    this.map.towns.push(q.i)
   }
  }
  this.reveal(this.map.start,4);this.map.cells[this.map.boss].seen=true;for(const i of this.map.towns)this.map.cells[i].seen=true;for(const i of this.map.dens)this.map.cells[i].seen=true;for(const q of this.map.cells)if(q.x&&(q.x.t==='village'||q.x.t==='sight'||q.x.t==='altar'&&U('map')))q.seen0=1;if(U('map'))for(const q of this.map.cells)if(q.x&&q.x.t==='altar')q.seen=true;this.brain=new Brain(this)}
 get isJY(){return this.mapId==='jieyuan'}
 get jy6(){return this.jy5&&this.un.includes('jy_gates6')}
 get jyT(){return this.jy5&&this.un.includes('jy_tough7')}
 get jyF(){return this.jyT&&this.un.includes('jy_foe8')}
 get jyL(){return this.jy5&&this.un.includes('jy_liuer')}
 get jy5(){return this.jy3&&this.un.includes('jy_maze5')}
 get jy3(){return this.jy2&&this.un.includes('jy_ends3')}
 get jy2(){return this.isJY&&this.un.includes('jy_actors2')}
 get land(){return landFor(this.mapId)}
 get events(){return eventsFor(this.mapId)}
 get regions(){return nationsFor(this.mapId)}
 get enemies(){return this.jy5?JY_FOES5:this.jy3?JY_FOES3:this.jy2?JY_FOES2:this.isJY?JY_FOES:FOES}
 get scourges(){return this.jy5?JY_SCG5:this.jy2?JY_SCG2:this.isJY?JY_SCG:SCG}
 get pools(){return this.jy5?JY_POOLS5:this.jy2?JY_POOLS2:poolsFor(this.mapId)}
 get story(){return this.jy3?this.jyStory3():this.isJY?MQ_JIEYUAN:MQ}
 get chapters(){return this.isJY?CHAP_JIEYUAN:CHAP}
 r(n){return this.R()*n|0} pick(a){return a[this.r(a.length)]}
 on(k){return this.RU.has(k)} feat(k){if(k.startsWith('e_')||k==='tale26')return this.un.includes(k);return this.on(k)&&(!FEAT[k]||this.un.includes(FEAT[k]))} get crewA(){return this.team.filter(m=>!m.dead)}
 q(m){return this.map.cells[m.cell]}
 /* ---------- 等级：每人各自攒经验、各自升级。升级：生命上限加 1 + 体魄的十二分之一，常规武器攻击 +1，生命回满，理智保持 ---------- */
 get lv(){return Math.round(this.team.reduce((a,m)=>a+m.lv,0)/this.team.length)} alv(){const l=this.crewA;return l.length?l.reduce((a,m)=>a+m.lv,0)/l.length:1}
 exp(who,n){who=who.filter(m=>!m.dead);if(!who.length)return 0;n=Math.round(n*(1+(Math.max(...who.map(m=>this.fx(m,'xp')))+Math.max(...this.team.map(o=>who.some(m=>this.close(o,m))?this.fx(o,'xpt'):0)))/100));for(const m of who)if(!m.dead){m.xp+=Math.round(n*(1-Math.min(90,this.fx(m,'xpn'))/100));if(this.ftkround)m.xp=Math.min(m.xp,99999)};return n}
 /* 敌人的等级：越往后越高，龙门周边涨得慢，深处和更凶的祸源再高一点 */
 elv(q,x=q.x||{}){if(this.ftkround)return this.enemy29(q,x);if(x.t==='haunt')return x.lv||this.slv(x);const d=this.hx()/(2*PRESSURE_DAYS),B=x.t==='boss';const base=Math.max(1,Math.round(1+d*(B?.8:q.hd<=NEW1?.5:q.hd<=NEW2?.7:.8)+(B?0:x.t==='den'?(x.lv-1)*.5:q.zone>1?.6:0)));
  if(x.t!=='foe')return base;
  // 按队伍均级给野怪保底。新手区追得慢，时间和地区危险度仍可超出保底。
  const level=Math.max(0,this.alv()-1);
  return Math.max(base,1+Math.round(level*(q.hd<=NEW1?.46:q.hd<=NEW2?.57:.65)))}
 gro(L,a,b){return 1+Math.min(L-1,5)*a+Math.max(0,L-6)*b} hpL(L){return this.gro(L,this.H.dh,this.H.dh2)*(EHP[L-1]||1)} atL(L){return this.gro(L,this.H.da,this.H.da2)*(EAT[L-1]||1)}
 xpOf(l,L){
  if(this.ftkround){const points=l.reduce((a,k)=>a+this.foeD16(k).xp,0);return Math.round(points*[0,2.5,3.2,4.5,6,8,11,15,20,26,32][L])}
  return Math.round(l.reduce((a,k)=>a+this.foeD16(k).xp,0)*XPK*(1+(L-1)*.12))}
 /* ---------- 世界：天气、醒着的祸源 ---------- */
 rounds(){return (this.day-1)*ROUNDS_PER_DAY+(this.half?DAY_ROUNDS:0)+this.lap}
 // 新局日程以完整队伍轮计，日期以 10 昼 + 5 夜计；旧档保留旧单位。
 hx(){return Math.floor(this.rounds()/this.tickSpan())}
 pace(){return this.ftkround?this.day:Math.floor(this.rounds()/4)+1}
 stormIn(){return this.dead()*this.daySpan()-this.rounds()}
 async advanceClock(){
  const next=this.rounds()+1;
  if(this.ftkround?this.wx[next]!==this.wx[next-1]:next%2===0)for(const m of this.crewA){
   const q=this.q(m),f=WX[this.wxAt(q)].fro;
   if(f&&!q.sea&&!this.tentAt(q.i)&&!['town','village'].includes(q.x?.t)&&this.R()<f)await this.sick(m,'fro')
  }
  Object.assign(this,clockAt(next));
  if(!this.lap&&!this.half)for(const m of this.crewA)this.san(m,Math.min(1,this.fx(m,'sanD')));
  if(next%this.daySpan()===0)this.map.refill(this.team.map(m=>m.cell));
  if(this.stormIn()<=-(this.ftkround?FTK29.grace:12))this.over='storm'
 }
 // 不改有战损的队伍或委托目标。轮换不用随机流，读档与联机重放都能得到同一编制。
 rotatePatrols(){
  for(const q of this.map.cells){
   const x=q.x;
   if(x?.t!=='foe'||x.fixed5||x.elite||x.job||x.tut||x.beast||x.ev||x.hp)continue;
   if(!this.night()){
    if(x.dayFoes){x.foes=x.dayFoes;delete x.dayFoes}
    continue
   }
   if(x.dayFoes)continue;
   const p=this.pools[q.sea?'sea':q.of],k=x.foes[0],d=this.enemies[k];
   if(!p||!d)continue;
   const score=o=>o.hp+3*o.atk,base=score(d);
   const options=[...new Set([...p.a,...p.b,...p.c])].filter(v=>v!==k&&this.enemies[v]&&!this.enemies[v].elite&&
     score(this.enemies[v])>=base*.98&&score(this.enemies[v])<=base*(q.hd<=NEW1?1.16:1.28));
   if(!options.length)continue;
   x.dayFoes=x.foes;x.foes=[options[(q.i+this.day)%options.length],...x.foes.slice(1)]
  }
 }
 woe(k){if(this.on('scourge'))return this.scgs().some(x=>x.w===k&&x.up);return this.map.dens.some(i=>{const x=this.map.cells[i].x;return x&&x.t==='den'&&x.w===k&&this.pace()>=x.at})}
 woes(){return this.map.dens.map(i=>this.map.cells[i].x).filter(x=>x&&x.t==='den')}
 wxAt(q,h=this.hx()){if(this.woe('rain'))return 'black';const w=this.wx[h]||0;if(!w)return 'sun';if(w===2)return 'fog';const b=BIO[q.of];return b==='snow'?'snow':b==='sand'?'sand':'rain'}
 wst(m,k){if(this.B&&this.B.den)return 0;const s=WX[this.wxAt(this.q(m))].st;return s&&s[k]||0}
 fresh(){for(const m of this.team)this.dirty(m,()=>{})}
 // 有装备折扣的队员仍能惠及全队。百分数以整数相乘，最终成交时才取整。
 market(){
  const schedule=[['town',10],['den1',25],['cloud',40],['den3',60],['north',80]];
  let rank=0,story=0,next='';
  for(const [name,bonus] of schedule){
   const i=this.story.findIndex(q=>q.id===name);
   if(this.mq.s<=i){next=step11(this,this.story[i]).n;break}
   rank++;story=bonus
  }
  if(this.ftkround){
   const rate=FTK29.inflation[this.hard],pct=Math.round(story*rate/100);
   return {rank,story:pct,days:0,next,pct,rate}
  }
  const days=(this.pace()-1)*3;
  return {rank,story,days,next,pct:Math.min(100,days+story)}
 }
 priceMods(){
  return {scarcity:this.woe('price')?40:0,chaos:this.ca.n>1?RULE.chaos.price:0,
   bargain:Math.min(40,Math.max(0,...this.crewA.map(m=>this.fx(m,'bargain'))))}
 }
 quote(n,pct,rate=100){
  const {scarcity,chaos,bargain}=this.priceMods();
  return Math.ceil(n*(100+pct)*(100+scarcity)*(100+chaos)*(100-bargain)*rate/1e10)
 }
 price(n){return this.quote(n,this.ftkround?this.market().pct:(this.pace()-1)*3)}
 /* ---------- 数值：职业、天赋、武器、藏品、圣所、伤病全算成“来源”，再加起来 ---------- */
 src(m){if(m._s)return m._s;const l=m.plus?.wander9?[]:[{...CLS[m.d.cls],key:'cls'},{...SUBS[m.d.sub],key:'sub'},{...SUBS[m.d.sub].passive,key:'passive'}];if(this.balance24&&!m.plus?.wander9){if(m.d.cls==='war')l.push(EXTRA24.war);if(EXTRA24[m.d.sub])l.push(EXTRA24[m.d.sub])}for(const [a,b] of m.tal)l.push({...SUBS[m.d.sub].talents[a][b],key:'t'+a+b});if(m.eq.w)l.push({...GEAR[m.eq.w],key:m.eq.w.replace(/\+\d$/,'')});if(m.eq.w&&this.on('doll')&&grip9(GEAR[m.eq.w]))l.push({st:{pct:RULE.doll.two},key:'two'});if(m.al&&this.on('great')&&this.un.includes('g_'+m.al)&&!this.woe('crumble'))l.push({st:GALT[m.al].st,key:'gal'});for(const g of m.eq.r)if(!this.rot[g])l.push({...GEAR[g],key:g});if(m.al&&!this.woe('crumble'))l.push({...ALTAR[m.al],key:'al'});for(const k in m.ail)if(AIL[k].st)l.push({st:AIL[k].st,key:'a'+k});return m._s=l}
 fx(m,k){let v=k==='awr'||k==='step'||k==='look'?this.wst(m,k):0;for(const s of this.src(m)){if(s.st&&s.st[k])v+=s.st[k];if(s.gr&&s.gr[k])v+=s.gr[k]*(m.stk[s.key]||0)}return v}
 baseStat24(m,k){
  const v=rawStat12(m,k);
  if(!this.balance24||m?.plus?.wander9||k!=='vit')return v;
  if(m.d?.sub==='slash')return 74;
  if(m.d?.sub==='astro')return 72;
  return v
 }
 st(m,k){if(AT[k]){return Math.max(5,Math.min(95,Math.round(this.baseStat24(m,k)+(m.plus[k]||0)+this.fx(m,k)+this.fx(m,'every')-(k!=='vit'&&this.woe('dim')?5:0)+(m.d.main===k?this.fx(m,'main'):0))))}
  if(k==='hp')return Math.round((20+this.st(m,'vit')*.45+(m.lv-1)*(1+this.st(m,'vit')/12)+(m.plus.hp||0)+this.fx(m,'hp'))*(1+this.fx(m,'hpp')/100))-(m.plus.gel11||0)*3;if(k==='san')return Math.min(9,Math.max(1,(m.d.sanity12||5)+this.fx(m,'san')+(m.plus.san||0)));return this.fx(m,k)}
 castBlock(m,a,mv){
  if(a.act==='skill'&&this.B?.final3&&this.B.team.some(u=>u.m===m&&u.j3?.lock>0))return '不寐 · 本次技能封印';
  if(a.act==='skill'&&this.B?.garden2&&this.B.team.some(u=>u.m===m&&u.j2?.paper))return this.jyF?'受符 · 本次行动被封':'受符封印 · 揭符后可用';
  if(a.act==='mv'&&(!this.on('calm')||this.B?.team?.find(u=>u.m===m)?.focusUsed)&&(mv||this.moves(m)[a.i])?.foc){
   if(!this.on('calm'))return '本局已关闭理智支援招式';
   return '本场已用过理智支援';
  }
  if(a.act==='skill'&&(m.plus?.wander9||!this.on('operative9')))return '本局只使用武器招式';
  return ''
 }
 bombPower(m){return 7+2*m.lv}
 warpCells(m){
  const dst=new Map(),here=this.q(m);
  for(const q of this.map.cells)if(q.i!==m.cell&&q.go&&q.seen&&!q.sea&&!q.cl&&!q.island&&
    !this.stops(q.i)&&(!q.x||['town','village','sight','camp'].includes(q.x.t)&&!q.x.sg)){
   const d=hexd(here,q);if(d<=7)dst.set(q.i,d)
  }
  return dst
 }
 weaponDmg24(g,m,fresh=this.balance24){
  if(!g)return 8;
  const sub=m&&!m.plus?.wander9?m.d?.sub:'';
  if(!fresh)return g.dmg;
  const n=g.up||0;
  if(sub==='pyro'&&g.id9==='g5_fight_18')return Math.round(11*(1+.12*n)+n);
  if(sub==='astro'&&g.id9==='g5_raidian_1')return Math.round(11*(1+.12*n)+n);
  return g.dmg
 }
 maxhp(m){return this.st(m,'hp')} atk(m){return (m.eq.w?this.weaponDmg24(GEAR[m.eq.w],m):8)+(this.fragile(m)?0:(m.lv-1))+this.fx(m,'atk')}
 kind(m){return weaponKind9(GEAR[m.eq.w])}
 grow(m,key,max){const n=1,h=this.maxhp(m);m.stk[key]=Math.min(max,(m.stk[key]||0)+n);m.hp=Math.min(this.maxhp(m),m.hp+Math.max(0,this.maxhp(m)-h))}
 heal(m,n){if(m.dead)return 0;const a=m.hp;m.hp=Math.max(a,Math.min(this.maxhp(m),Math.round(m.hp+n)));return m.hp-a}
 lash(m,p){if(m.dead)return 0;const n=Math.max(0,Math.min(m.hp-1,Math.max(1,Math.round(this.maxhp(m)*p))));m.hp-=n;return n}
 san(m,n){m.san=Math.max(0,Math.min(this.st(m,'san'),m.san+n))}
 dead(){return (this.ftkround?FTK29.days:DAYS)+this.den}
 /* 掷 n 格，每格 p% 亮；focus 格必亮，并抬高其余格的命中率；o.sk 感电：首个未锁格必空 */
 acc(p,f){return this.on('boost')&&f>0?Math.max(p,Math.min(98,p+RULE.boost.add[Math.min(4,f)])):p}
 roll(p,n,focus=0,o={}){const l=[],v=this.acc(p,focus);for(let i=0;i<n;i++){const u=this.R()*100;l.push(i<focus?2:o.sk&&i===focus?0:u<v?1:0)}const q=this.sum({l,n,p:v});if(o.sk&&focus<n)q.sk=focus;if(focus)q.f=focus;return q}
 sum(q){q.k=q.l.filter(Boolean).length;q.all=q.k===q.n;return q}
 test(m,at,n,f,nf){f=nf&&this.on('nofoc')?0:Math.max(0,Math.min(f|0,m.san,n));m.san-=f;return this.roll(this.st(m,at),n,f)}
 reveal(i,n){const c=this.map.cells;let k=0,Q=[i],d=new Map([[i,0]]);for(let h=0;h<Q.length;h++){const q=c[Q[h]];if(!q.seen){q.seen=true;k++}if(d.get(q.i)<n)for(const j of q.sn?[...q.nb,...q.sn]:q.nb)if(!d.has(j)){d.set(j,d.get(q.i)+1);Q.push(j)}}return k}
 bot17(m){return this.bots17.includes(m)}
 get supply20(){return this.un.includes('supply20')}
 // 只对开局就是人机且目前由电脑操控的队员生效，真人掉线或托管不算。
 supplyBot20(m){return this.supply20&&this.bot17(m)&&!m.human&&!m.dead}
 upgrade20(m,k,delta){
  const o=GEAR[k];
  if(!o||o.spare||o.curse||this.rot[k]||!(delta>0))return false;
  if(o.k!=='w')return this.free(m,k)||delta>=3;
  const old=GEAR[m.eq.w];
  if(old.spare)return true;
  if(o.brk&&!old.brk)return false;
  // gain 的武器分按 3.2 倍计，已扣掉双手武器需要卸下的副手。
  return delta>=Math.max(5,this.wVal(m,m.eq.w)*3.2*.10)
 }
 manages17(m,by){return this.bot17(m)&&by===this.captain17}
 // 每次行动前最多补一件，先检查自己已有的装备，避免为背包里已有的提升再花钱。
 readyGear20(m){
  if(!this.supplyBot20(m)||!m.bag.length)return;
  let pick=null;
  for(const k of m.bag){
   const change=this.gain(m,k);
   if((!pick||change.v>pick.v)&&this.upgrade20(m,k,change.v))pick={k,...change}
  }
  if(pick)this.equip(m,pick.k,pick.slot)
 }
 driver17(m){return this.bot17(m)&&m.human?this.captain17:m.i}
 async ask(m,what,d){
  if(m.human){
   let a;
   this.asking17=m;
   try{a=await this.ui.ask(what,{m,...d})}finally{this.asking17=null}
   if(!(a&&a.auto))return a;
   // 指挥人掉线或超时，后面的选择也交还电脑，不让其他队员反复等人。
   if(this.bot17(m))m.human=false
  }
  return this.brain[what](m,d)
 }
 lead(){return this.team.find(m=>m.human&&!m.dead)||this.crewA[0]||this.team[0]}
 far(m){return !m.human&&this.crewA.some(o=>o.human)&&!this.crewA.some(o=>o.human&&hexd(this.q(o),this.q(m))<=7)}
 // 只在规则层记录本局累计数。快速重放、远处的电脑行动与正常播放使用同一套判定。
 loreCount(k){const a=this.sx.lore9??={};a[k]=(a[k]|0)+1;this._loreDirty=true}
 ev(n,d){
  if(n==='start')this.loreCount('start');
  if(n==='mqDone'&&(d.st.id==='town'||d.st.id==='cloud'))this.loreCount(d.st.id==='town'?'stage2':'stage3');
  if(n==='altar')this.loreCount('al_'+d.k);
  if(n==='hero')this.loreCount('hero');
  if(n==='scgDown')this.loreCount('scourge');
  if(n==='atlasResult9'&&d.x?.t==='fish9'&&d.q?.all)this.loreCount('catch');
  if(n==='die'&&d.u.foe&&!d.u.ran){
   if(['dssbr','dsbasi','divman','dsubrl','syufo'].includes(d.u.k))this.loreCount('fish');
   if(this.foeD16(d.u.k)?.steal)this.loreCount('thief')
  }
  if(n==='rise'&&d.how==='evac')this.loreCount('wipe');
  if(n==='over'&&!this.sx.loreEnd9){
   this.sx.loreEnd9=true;
   if(d.how==='lost')this.loreCount('wipe');
   if(d.how==='win')this.loreCount('final')
  }
  // 购买、修缮或精炼可能改变理智上限。显示成交结果前按本人的新上限核对。
  if(n==='buy'&&d.m)this.san(d.m,0);
  // 途中只记达成条件，奖励统一在行动结束时结算。
  if(n==='step'||n==='ride'||n==='fly'||n==='wreck'||n==='rise'||n==='denIn'||n==='denOut')this.rememberGoals();
  if(this.quiet){if(n==='win')this.note(this.B0.by,'击败了'+this.B0.foes.map(k=>this.foeD16(k).cn).filter((v,i,a)=>a.indexOf(v)===i).join('、'));else if(n==='lose')this.note(this.B0.by,'作战失利后撤');else if(n==='chest'&&d.g)this.note(d.m,'开启宝箱获得'+GEAR[d.g].n);else if(n==='altar')this.note(d.m,'缔结了'+ALTAR[d.k].n);else if(n==='event')this.note(d.m,'触发事件“'+d.e.t+'”');else if(n==='sick')this.note(d.m,'染上'+AIL[d.k].n);else if(n==='grew')for(const u of d.l)this.note(u.m,`升至 ${u.l} 级${u.t?'，习得'+u.t:''}`);if(n!=='over'&&!d.see)return Promise.resolve()}return this.ui.ev(n,d)}
 note(m,t){this.log.push({m,t,day:this.day})}
 night(){return this.half===1}
 near(i,n){const o=this.map.cells[i];return this.team.filter(m=>!m.dead&&hexd(this.q(m),o)<=n)}

 /* ---------- 钱包和背包：各人管各人的，3 格之内可以互相给 ---------- */
 income(n,bonus){return Math.round(n*(100+bonus)/100)}
 earn(m,n){n=this.income(n,this.fx(m,'rich'));m.coin+=n;return n}
 // 每场胜利只发一袋。逃走的敌人、海怪战里未击败的触手不计入。
 // 按地图上完整的小队轮数增长，同一轮内额外行动、地牢连战和战斗拖回合都不加价。
 bountyRate(){
  const r=this.rounds();
  if(this.ftkround)return 100+this.market().pct;
  return 100+Math.min(800,2*r+Math.round(r*r/24))
 }
 bounty(kills,lv,zone,{boss,sg,kr,elite}){
  if(!kills)return 0;
  const base=6+(kills-1)*3+Math.min(8,Math.max(0,lv-1))+(zone||0)+
   (boss||sg||kr?9:elite?5:0);
  return Math.round(base*this.bountyRate()/100)
 }
 // 把个人加成随钱袋一起确定。选择期间换装不会改变预览和实收。
 pursePlan(m,who,coin){
  const order=[m,...who.filter(o=>o!==m)],each=Math.floor(coin/order.length);
  return order.map((o,i)=>{
   const base=each+Number(i<coin%order.length),bonus=this.fx(o,'rich');
   return {i:o.i,base,bonus,split:this.income(base,bonus),keep:i?0:this.income(coin,bonus)}
  })
 }
 async distribute(m,who,coin,kills){
  const plan=this.pursePlan(m,who,coin);
  const pick=plan.length===1?'keep':await this.ask(m,'purse',{who,coin,plan,kills});
  const chosen=pick==='keep'?plan[0]:plan.find(r=>pick==='to'+r.i);
  const solo=!!chosen;
  const paid={};
  for(const row of plan){
   if(solo&&row!==chosen)continue;
   const n=solo?this.income(coin,row.bonus):row.split;
   this.team[row.i].coin+=n;paid[row.i]=n
  }
  await this.ev('paid',{m,paid,solo,coin,kills,who,recipient:chosen?.i})
 }
 split(who,n){const e=Math.floor(n/who.length),o={};who.forEach((m,i)=>{o[m.i]=this.earn(m,e+(i<n-e*who.length?1:0))});return o}
 close(a,b){return !a.dead&&!b.dead&&hexd(this.q(a),this.q(b))<=3}
 pay(a,b,n){n=Math.min(n,a.coin);if(a===b||!(n>0)||!this.close(a,b))return 0;a.coin-=n;b.coin+=n;return n}
 cap(){return PKMAX+(this.un.includes('pack')?2:0)} cnt(m){let n=0;for(const k in m.pk)n+=m.pk[k];return n} has(m,k){return (m.pk[k]||0)>0}
 take(m,k){if(!this.has(m,k))return false;if(!--m.pk[k])delete m.pk[k];return true}
 add(m,k,n=1){let to=null;while(n-->0){const o=[m,...this.team.filter(o=>o!==m&&this.close(o,m))].find(o=>!o.merc&&!o.dead&&this.cnt(o)<this.cap());if(!o)break;o.pk[k]=(o.pk[k]||0)+1;to=to||o}return to}
 hand(a,b,k){if(a===b||!this.close(a,b)||this.cnt(b)>=this.cap()||!this.take(a,k))return false;b.pk[k]=(b.pk[k]||0)+1;return true}
 holder(m,k,who){return !m.dead&&this.has(m,k)?m:null}
 item(){const u=this.R(),M=this.morePool25();return u<.42?this.pick(IBASE):u<.6&&this.on('herbs')?this.pick(HERBS):u<.64?this.rare():this.pick(M)}
 rare(){const base=this.brew25?[...IRARE,'wine25']:IRARE,l=base.filter(k=>k==='cult'?this.on('chaos')||this.on('scourge'):k==='ftic'?this.feat('fair'):true);return this.pick(l)}
 /* 现在能不能用：能用返回空字符串，不能用返回原因 */
 cant(m,k,t){const I=ITEMS[k],B=this.B,q=this.q(m),who=B?this.up().map(t=>t.m):this.near(m.cell,3);if(!I||!this.has(m,k))return '未携带该物品';if(k==='smoke'&&B&&B.den&&this.on('lock'))return '地牢内无法脱离战斗';if(!I.u.includes(B?'f':'m'))return I.u==='a'?'交互时自动可选':B?'战斗中不可用':'仅限战斗中使用';if(B&&t&&t.used)return '本回合已使用过道具';
  switch(k){
   case 'warp':return q.sea?'请先靠岸':this.cur!==m?'仅限本人行动':this.warpCells(m).size?'':'附近没有已探索的安全落点';
   case 'boots':return m.booted?'本回合已使用':'';
   case 'gel11':return (m.plus.gel11||0)>=3?'已达到三次上限':m.hp>=this.maxhp(m)-3?'当前伤势过轻，使用后无法额外回复生命':'';
   case 'silk11':case 'soda11':return Object.keys(m.ail).length||t&&BAD.some(b=>t.s[b]>0)||(k==='silk11'?m.hp<this.maxhp(m):m.san<this.st(m,'san'))?'':'当前无需恢复或净化';
   case 'lotus11':return t?.did.lotus11?'本场已经使用':'';
   case 'plate11':return t?.s.block9?'已有格挡保护':'';
   case 'steel11':return t?.s.steel11?'铁卫酊仍在生效':'';
   case 'rum25':return !this.brew25?'本局未启用该补给':t?.s.rum25?'酒劲仍在生效':'';
   case 'wine25':return !this.brew25?'本局未启用该补给':t?.s.wine25?'酒劲仍在生效':'';
   case 'decoy11':return t?.s.taunt?'已经在嘲讽敌人':'';
   case 'stim':return t?.stim?'本场已经使用':'';
   case 'panax':case 'pearl':return Object.keys(m.ail).length||t&&BAD.some(k=>t.s[k]>0)||k==='pearl'&&m.hp<this.maxhp(m)?'':'未处于伤病或异常状态';case 'wort':return m.lv>=this.xpFloors.length?'等级已达上限':'';case 'nettle':return !B&&m.ntl?'本回合已使用':'';case 'nightw':return !B&&m.hid===this.day?'当日已生效':'';case 'cult':return '';case 'hull':return !this.on('ship')?'未启用船体规则':!q.sea||!this.boat?'仅限航行中使用':this.boat.hp>=this.boat.max?'船体完好':'';case 'ink':return !this.on('kraken')||this.kr.dead?'海域已无海嗣巨兽威胁':this.kr.ink>this.tn?'墨囊仍在生效':'';case 'med':return m.hp>=this.maxhp(m)&&(!this.fx(m,'party')||!who.some(o=>o.hp<this.maxhp(o)))?'生命值已满':'';case 'medx':return who.every(o=>o.hp>=this.maxhp(o))?'范围内友方生命已满':'';case 'tonic':return m.san>=this.st(m,'san')?'理智已达上限':'';case 'anti':return m.ail.poi||m.ail.ero||m.ail.dust?'':'未处于中毒、侵蚀或源石尘状态';case 'holy':return m.ail.cur?'':'未处于诅咒状态';case 'warm':return m.ail.fro?'':'未处于冻伤状态';case 'fix':return [...m.eq.r].some(g=>this.rot[g])?'':'无受损腐蚀的藏品';case 'tent':
    if(q.sea)return '海域无法扎营';
    if(m.dead||this.cur!==m)return '仅限本人行动时扎营';
    return this.tentAt(m.cell)?'此处已有野战帐篷':'';
   case 'raft':return q.sea?'已处于航行状态':this.crewA.some(o=>this.q(o).sea)?'小队船只已在海上':q.sn&&q.sn.length?'':'需在海岸地块部署';case 'smoke':return B.boss?'首领战无法撤离':'';case 'beacon':return B?'战斗中不可用':'';case 'rev':return t?.m===m&&this.canRescue(B,t,true)?'':'仅能救起本场倒地的队友'}return ''}
 async use(m,k,t,target){if(this.cant(m,k,t))return false;
  if(k==='rev')return this.rescue(this.B,t,target,true);
  if(k==='warp'){
    const reach=this.warpCells(m),to=await this.ask(m,'dest',{steps:7,reach,fly:1,warp:1});
    if(!reach.has(to)||!this.warpCells(m).has(to)||!this.take(m,k))return false;
    m.prev=m.cell;m.cell=to;this.reveal(to,3);this.rememberGoals();
    await this.ev('warp',{m,who:[m],to,scroll:1});
    await this.deliver(m,this.q(m));await this.mourn(m);return true
  }
  this.take(m,k);if(t)t.used=1;const PT=this.pt(m),HB=ITEMS[k].hb&&this.on('pipe'),F=(o,p,extra=0)=>this.heal(o,this.maxhp(o)*p*(1+this.fx(m,'kitp')/100)+extra),T=o=>this.B?this.B.team.find(t=>t.m===o):null;
  const hr=HB?RULE.pipe.heal[PT]:.45;if(k==='med'){await this.ev('heal',{m,h:F(m,hr),t,it:k});const pr=this.fx(m,'party')?HB?hr*RULE.pipe.party[PT]:.25:0;if(pr)for(const o of this.B?this.up().map(t=>t.m):this.near(m.cell,3))if(o!==m&&o.hp<this.maxhp(o)){const h=F(o,pr,this.aid17(m)),u=T(o);if(this.balance24&&u&&!u.down&&h>0&&this.fx(m,'oil'))u.nx=Math.max(u.nx||0,this.fx(m,'oil'));await this.ev('heal',{m:o,h,t:u})}}else if(k==='medx'){for(const o of this.B?this.up().map(t=>t.m):this.near(m.cell,3)){const h=F(o,HB?hr*.85:.4),u=T(o);if(this.balance24&&o!==m&&u&&!u.down&&this.fx(m,'oil'))u.nx=Math.max(u.nx||0,this.fx(m,'oil'));await this.ev('heal',{m:o,h,t:u,it:k})}}
  else if(k==='tonic'){this.san(m,HB?RULE.pipe.san[PT]:2);await this.ev('tonic',{m,t})}else if(k==='anti'||k==='holy'||k==='warm'){await this.cure(m,k==='anti'?['poi','ero','dust']:k==='holy'?['cur']:['fro'],t)}
  else if(await this.use2(m,k,t,PT))return true;
  else if(k==='tent'){
   // 扎营本身不结算恢复。本人可以马上入帐，也可以留下帐篷继续行动。
   this.tents.push({cell:m.cell,until:this.tn+9});
   await this.ev('pitchTent',{m,see:1});
   return await this.enterTent(m,true)==='end'?'end':true;
  }
  else if(k==='raft'){this.boat=null;await this.board(m,this.pick(this.q(m).sn),0)}else if(k==='boots'){m.booted=1;m.boost=(m.boost||0)+2;await this.ev('used',{m,k})}else if(k==='flare'){this.reveal(m.cell,8);await this.ev('used',{m,k})}
  else if(k==='beacon'){const C=this.map.cells,h=this.map.towns.filter(i=>!C[i].x.aegir29&&!C[i].x.station&&!C[i].x.sg).sort((a,b)=>hexd(C[a],C[m.cell])-hexd(C[b],C[m.cell]))[0],who=this.near(m.cell,3);if(this.q(m).sea&&!this.on('ship'))this.boat=null;for(const o of who)o.cell=h;this.reveal(h,3);await this.ev('warp',{m,who,to:h})}
  else if(k==='fix'){for(const g of m.eq.r)delete this.rot[g];this.dirty(m,()=>{});await this.ev('used',{m,k})}
  else if(k==='smoke'){this.B.fled=1;await this.ev('used',{m,k,t})}else if(k==='bomb'){await this.ev('used',{m,k,t});for(const f of this.live()){await this.hurt(f,this.bombPower(m),{by:t,small:1});if(f.hp>0)await this.put(f,'burn',3,t)}}
  else if(k==='ice'){await this.ev('used',{m,k,t});await this.put(this.mad(),'frz',1,t)}else if(k==='stim'){t.stim=1;this.buff(t,18,99);await this.ev('used',{m,k,t})}else if(k==='ward'){await this.ev('used',{m,k,t});for(const o of this.up())await this.sh(o,6+t.m.lv*2,t)}
  return true}
 /* ---------- 主线 ---------- */
 denNext(){const C=this.map.cells,h=C[this.lead().cell];return this.map.dens.filter(i=>C[i].x&&C[i].x.t==='den').sort((a,b)=>C[a].x.lv-C[b].x.lv||hexd(C[a],h)-hexd(C[b],h)||a-b)[0]??this.map.boss}
 altarNext(){const C=this.map.cells,h=C[this.lead().cell];return this.map.altars.filter(i=>C[i].x&&!C[i].x.by).sort((a,b)=>hexd(C[a],h)-hexd(C[b],h)||a-b)[0]??this.map.boss}
 coreNext(){const C=this.map.cells,L=this.isJY?this.map.clouds.slice().reverse():this.map.clouds;return (L.find(c=>C[c.c].x&&C[c.c].x.e==='core')||{c:this.map.boss}).c}
 get step(){return step11(this,this.story[this.mq.s])} open(){return this.map.cells[this.map.boss].go}
 rememberGoals(){
  const q=this.mq;
  for(let i=q.s;i<this.story.length-1;i++){
   if(!(q.ready&(1<<i))&&this.story[i].has(this))q.ready|=1<<i;
  }
 }
 async quest(){if(this.over)return;const B=this.story.findIndex(q=>q.id==='north'),late=this.pace()>=this.dead()-3;
  this.rememberGoals();
  if(this.mq.last===this.tn)return;
  if(this.mq.ready&(1<<this.mq.s)){
   const st=this.step;
   this.mq.last=this.tn;
   const T=this.crewA,rw=this.ftkround&&['town','den3'].includes(st.id)?{...st.rw,calm:1}:st.rw||{},got=[];if(rw.coin)for(const m of T)this.earn(m,rw.coin);for(const k of rw.items||[]){const o=[...T].sort((a,b)=>this.cnt(a)-this.cnt(b)||a.i-b.i)[0],to=this.add(o,k);if(to)got.push([to,k])}if(rw.hope)this.life(rw.hope);if(rw.calm&&this.on('chaos'))await this.calmc(rw.calm,'mq');if(rw.up)for(const m of T){const w=m.eq.w,u=GEAR[w].up||0;if(u<3){m.eq.w=w.replace(/\+\d$/,'')+'+'+(u+1);m._s=null}}if(rw.heal)for(const m of T){m.hp=this.maxhp(m);m.san=this.st(m,'san')}
   this.exp(T,this.ftkround?tier29(FTK29.award,this.tier29())*(this.mq.s>=8?4:3):8+this.mq.s*5);await this.ev('mqDone',{st,s:this.mq.s,rw,got,see:1});if(rw.relic)await this.share(T,[this.gear(rw.relic,g=>g.k==='r')]);await this.level(T);this.mq.s++;
   this.rememberGoals();
   if(this.mq.s>B)this.gate();
   await this.ev('mq',{s:this.mq.s,see:1});
   return;
  }
  if(!this.isJY&&late&&this.mq.s<=B&&!this.open()){this.mq.last=this.tn;this.mq.s=B;this.mq.earlyGate11=1;this.gate();await this.ev('mq',{s:B,late:1,see:1})}}
 gate(){const q=this.map.cells[this.map.boss];if(!q.go){q.go=true;q.seen=true}}
 /* 宝箱和备选藏品从同档池中抽取。武器仍会照顾小队的职业专精。 */
 three(m,r){return Array.from({length:3},()=>this.gear(r,o=>o.k==='r'))}
 drop(r,who,w){
  const team=who?.length?who:this.team;
  if(this.R()<.52){
   const pref=SUBS[this.pick(team).d.sub].wk;
   const g=w||this.R()<.2?this.gear(r,o=>o.k==='w'&&(!pref.length||pref.includes(o.kd))):this.gear(r,o=>o.k==='r');
   if(g)return g
  }
  return this.gear(r,w?o=>o.k==='w':undefined)
 }
 /* 源石尘：在云里每次轮到自己掉一成生命、多一层；出来以后每次掉 5%，少一层 */
 async dusty(m){const q=this.q(m);if(this.fx(m,'pure'))return;if(q.cl){const n=this.lash(m,.1);m.ail.dust=Math.min(5,(m.ail.dust||0)+1);m._s=null;await this.ev('ache',{m,k:'cloud',n,left:m.ail.dust})}else if(m.ail.dust>0){const n=this.lash(m,.05);m.ail.dust--;if(!m.ail.dust)delete m.ail.dust;m._s=null;await this.ev('ache',{m,k:'dust',n,left:m.ail.dust||0})}}
 perk(m,n,d,o){return this.ev('perk',{m,n,d,...o})}
 warmed(m){return this.team.some(o=>this.fx(o,'warm')&&this.close(o,m))} restk(m){return 1+Math.max(0,...this.team.map(o=>this.close(o,m)?this.fx(o,'restp'):0))/100}
 /* 走完一回合之后才起作用的旅途被动 */
 async after(m){if(this.over||m.dead)return;const S_=SUBS[m.d.sub],PN=(k,n)=>S_.st&&S_.st[k]?S_.q[0]:n,q=this.q(m),C=this.map.cells,P=k=>{const v=this.fx(m,k);return v>0&&this.R()*100<v},city=q.sub!==undefined||q.x&&(q.x.t==='town'||q.x.t==='village')||q.nb.some(j=>C[j].x&&C[j].x.t==='town');
  if(!q.x&&!q.sea&&!q.cl&&!m.ail.poi&&this.wxAt(q)==='sun'){
   if(this.fx(m,'regen9')&&m.hp<this.maxhp(m)){const h=this.heal(m,2);if(h)await this.perk(m,'野外自愈','生命 +'+h)}
   if(this.fx(m,'study9')&&m.san<this.st(m,'san')&&this.R()*100<this.st(m,'int')*.65){this.san(m,1);await this.perk(m,'再专注','理智 +1')}
  }
  if(m.san<this.st(m,'san')&&P('refocus')){this.san(m,1);await this.perk(m,PN('refocus','田野手记'),'理智 +1')}
  if(!q.sea&&!city&&P('herb')){const k=this.pick(['med','med','anti','tonic','warm']),to=this.add(m,k);if(to)await this.perk(m,PN('herb','草药采集'),'采集获得'+ITEMS[k].n)}
  if(city&&this.fx(m,'busk')){const n=this.earn(m,2+this.r(3));await this.perk(m,PN('busk','街头巡演'),'+'+n+' 源石锭')}
  if(!m.two&&P('energy')){m.two=1;await this.perk(m,PN('energy','额外行动'),'额外行动 1 回合');await this.turn(m);m.two=0}}
 /* 整理装备、给钱给东西、换目标：不占回合，谁都可以随时做。联机时每台电脑按同样的顺序执行。by 是谁点的，只能动自己的和电脑队友的 */
 op(o,by){const T=this.team,m=T[o.m];
  if(!m||!T.includes(m))return false;
  const bot=this.manages17(m,by);
  if(o.t==='pilot17'){
   if(!bot||this.B||this.over||m.dead||this.asking17===m||typeof o.on!=='boolean')return false;
   m.human=o.on;return true
  }
  if(by!==undefined&&m.i!==by&&!bot)return false;
  if(o.t==='pos'&&!this.B&&this.on('line'))return this.swap(o.m|0,o.to|0);if(m.dead||this.B)return false;
  if(o.t==='gift'){const to=T[o.to],i=m.bag.indexOf(o.g);if(i<0||!to||to===m||!this.close(m,to))return false;const k=m.bag.splice(i,1)[0];if(this.supplyBot20(to))this.give(to,k);else to.bag.push(k);return true}if(o.t==='equip')return !!GEAR[o.g]&&this.equip(m,o.g,o.slot);if(o.t==='off')return this.unequip(m,o.g);if(o.t==='auto'){this.auto([m]);return true}if(o.t==='pay')return !!T[o.to]&&this.pay(m,T[o.to],o.n|0);if(o.t==='hand')return !!T[o.to]&&!!ITEMS[o.k]&&this.hand(m,T[o.to],o.k);return false}
 /* 对一下大家的局面是不是一样 */
 hash(){let h=this.R.get()|0;const a=v=>{h=Math.imul(h^(v|0),0x01000193)>>>0},s=t=>{for(let i=0;i<t.length;i++)a(t.charCodeAt(i))};if(this.bots17.length){a(this.captain17);for(const m of this.bots17)a(+m.human)}
  a(this.hx());a(this.lap);a(this.mq.ready);a(this.mq.site11);a(this.mq.earlyGate11);for(const k in papers11)a(proof11(this,k));a(this.mq.last);a(this.tn);a(this.hope);a(this.den);a(this.mq.s);a(this.ca.n*64+this.ca.nx);a(this.lore);if(this.boat){a(this.boat.cell);a(this.boat.hp|0)}for(const i of this.line)a(i);for(const m of this.team){a((m.pipe||0)*2+(m.dead?1:0));a(m.hp);a(m.san);a(m.coin);a(m.cell);a(m.xp);a(m.lv);a(m.booted);a(m.plus?.wander9);a(m.plus?.gel11);a(m.bag.length);s(m.bag.join());s(m.eq.w+m.eq.r.join()+m.al);for(const k in ITEMS)if(this.brew25||!BREW25.includes(k))a(m.pk[k]||0)}
  a(this.tents.length);
  for(const t of this.tents){a(t.cell);a(t.until)}for(const i of this.map.towns){const x=this.map.cells[i].x;a(x?.mobile);a(x?.depart);a(x?.station)}
  // 只校验影响互动的地标。气球记录实际停靠格和本回合是否可再次起飞。
  for(const q of this.map.cells)if(q.x&&q.x.t==='event'){a(q.i);s(q.x.e)}
  else if(q.x?.t==='ball'){a(q.i);a(q.x.nw);a(q.x.landing15??-1)}
  else if(q.x?.t==='den'){a(q.i);s(q.x.rm.join('|'));s(q.x.retry12||'')}
  else if(q.x?.atlas9||q.x?.candy9){a(q.i);s(q.x.t);a(q.x.lit);a(+q.seen);for(const v of q.x.trained||[])a(v+1);if(q.x.played)for(const m of this.team)a(q.x.played[m.i]);if(q.x.candy9)for(const k of Object.keys(AT))a(q.x.candy9[k])}
  for(const m of this.team)for(const k of Object.keys(AT))a(m.plus[k]);
  if(this.B){
   a(this.B.reward10);for(const t of this.B.team){a(t.swapped);a(t.used);a(t.focusUsed);a(t.did?.lotus11);a(t.sp);s(Object.keys(t.spent9||{}).sort().join())}
   for(const u of [...this.B.team,...this.B.foes]){
    a(u.hp);a(u.sh);if(u.foe){a(u.healed14);a(u.def);a(u.res);s(u.it?.k||'');a((u.it?.tg?.m?.i??-1)+1)}a(Math.round(u.t*1000));a(u.shift);a(u.slow9p);a(u.haste9p);
    for(const k in ST)if(this.brew25||k!=='rum25')a(u.s?.[k])
   }
  }if(this.isJY)this.jyHash(a,s);return h>>>0}
 /* ---------- 伤病和腐蚀 ---------- */
 async sick(m,k){if(m.dead||m.ail[k]||this.fx(m,'pure')||k==='fro'&&this.warmed(m)||this.on('immune')&&this.fx(m,{poi:'im_poi',ero:'im_poi',cur:'im_cur',fro:'im_frz'}[k]||'x'))return false;this.dirty(m,()=>m.ail[k]=1);await this.ev('sick',{m,k});return true}
 async cure(m,l,t){const c=l.filter(k=>m.ail[k]);if(!c.length)return false;this.dirty(m,()=>c.forEach(k=>delete m.ail[k]));await this.ev('cured',{m,l:c,t});return true}
 async corrode(m){const l=m.eq.r;if(!l.length||m.dead||this.fx(m,'noacid'))return false;const g=this.pick(l),gone=!!this.rot[g];this.dirty(m,()=>{if(gone){delete this.rot[g];l.splice(l.indexOf(g),1)}else this.rot[g]=1});await this.ev('rot',{m,g,gone});return true}

 /* ---------- 装备：1 把武器 + 6 件藏品，换下来的进个人背包 ---------- */
 dirty(m,f,gain=true){if(m.dead){f();m._s=null;return}const h=this.maxhp(m);f();m._s=null;const n=this.maxhp(m);m.hp=Math.max(1,Math.min(n,m.hp+(gain?Math.max(0,n-h):0)));m.san=Math.min(m.san,this.st(m,'san'))}
 /* 这件放哪：ok 能不能装，i 会换下哪一件（没有就是 -1）。分部位时每个部位一件，双手武器占住副手 */
 two(m,w=m.eq.w){return this.on('doll')&&!!w&&grip9(GEAR[w])}
 // 从装备顺序推导位置，不在存档和联机协议里维护第二份映射。
 rack(m,r=m.eq.r){
   const a=Object.create(null),extra=[];
   r.forEach((g,i)=>{
     const key=GEAR[g].sl;
     if(!SLK.includes(key))extra.push(i);
     else if(a[key]===undefined)a[key]=i;
     else if(!FIXED_SLOT.has(key))extra.push(i);
   });
   let j=0;
   for(const k of STOW_ORDER)if(a[k]===undefined&&j<extra.length)a[k]=extra[j++];
   return a;
 }
 si(m,s){
   return FIXED_SLOT.has(s)||!SLK.includes(s)?m.eq.r.findIndex(g=>GEAR[g].sl===s):this.rack(m)[s]??-1;
 }
 seat(m,g,slot){
   const o=GEAR[g],r=m.eq.r,DL=this.on('doll');
   const drop={ok:false,i:-1},add={ok:true,i:-1};
   if(!o||o.k!=='r')return drop;
   if(DL){
     if(o.sl==='off'&&this.two(m))return {...drop,why:'双手武器占用副手'};
     if(FIXED_SLOT.has(o.sl)){
       const old=r.findIndex(k=>GEAR[k].sl===o.sl);
       if(old>=0||o.sl==='off')return {ok:true,i:old};
     }
   }
   // 六个常规位已满时由玩家选实际换下的那件，绝不挤占副手。
   if(r.length-(DL&&this.si(m,'off')>=0?1:0)<SLOTS){
     if(!DL&&Number.isInteger(slot)&&r[slot])return {ok:true,i:slot};
     return add;
   }
   if(slot===undefined||slot===null)return {...drop,choose:true};
   if(!Number.isInteger(slot)||!r[slot]||DL&&GEAR[r[slot]].sl==='off')return drop;
   return {ok:true,i:slot};
 }
 setWeapon12(m,g){
  m.eq.w=g;
  if(this.two(m)){const j=this.si(m,'off');if(j>=0)m.bag.push(...m.eq.r.splice(j,1))}
 }
 equip(m,g,slot){const i=m.bag.indexOf(g);if(i<0||m.dead)return false;const o=GEAR[g],w0=m.eq.w,s=o.k==='r'?this.seat(m,g,slot):null;if(s&&!s.ok)return false;m.bag.splice(i,1);this.dirty(m,()=>{if(o.k==='w'){if(w0&&!GEAR[w0].spare)m.bag.push(w0);this.setWeapon12(m,g)}else if(s.i>=0){m.bag.push(m.eq.r[s.i]);m.eq.r[s.i]=g}else m.eq.r.push(g)},false);this.rememberGoals();return true}
 unequip(m,g){const i=m.eq.r.indexOf(g);if(i<0)return false;this.dirty(m,()=>m.eq.r.splice(i,1),false);m.bag.push(g);return true}
 /* 智能配装只考虑单件价值和当前武器的检定属性。 */
 gearValue(m,list){
  const at=weaponKind9(GEAR[m.eq.w]).at;
  let score=0;
  for(const g of list){
   if(this.rot[g]){score++;continue}
   const o=GEAR[g],s=o.st,q=o.quality12?.rank||o.r;
   const roll=(s[at]||0)+(s.every||0)+(at===m.d.main?s.main||0:0);
   const guard=(s.def||0)+(s.res||0)*.75+(s.hp||0)/5+(s.dodge||0)*.27+
     (s.teamDef9||0)*2+(s.teamRes13||0)*1.6+(s.armor||0)/6;
   const art=weaponKind9(GEAR[m.eq.w]).ar;
   const offensive=(s.atk||0)*.84+((s.pct||0)+(art?s.art||0:s.phy||0))*.18+(s.crit||0)*.15;
   score+=Math.max(-4,Math.min(5,offensive))+(s.san||0)*.9-(s.drn||0)*1.1;
   score+=[0,5,8,10,12,17,20][q]+Math.max(-5,Math.min(6,.65*roll))+
     Math.max(-3,Math.min(6,.72*guard))+(o.uq?6:0)-(o.curse?3:0)+(o.imt||/免疫/.test(o.d)?1.5:0);
   if(o.gr)score+=(m.stk[g]||0)*.8
  }
  return score
 }
 wVal(m,g){
  const o=GEAR[g];if(!o)return 0;
  const moves=this.weaponMoves(o,this.balance24?m:undefined),K=weaponKind9(o);
  const attr=this.st(m,K.at),base=(this.balance24?this.weaponDmg24(o,m):o.dmg)+(o.brk?0:m.lv-1);
  let best=0,support=0;
  for(const v of moves){
   const p=Math.max(0,Math.min(1,((v.fx?.sure?100:attr)-(v.penalty||0))/100));
   const full=ipow(p,v.s),x=v.fx||{};
   // 比较持续输出。射后需装填的铳械要算入下一次行动，同时保留先手价值。
   const raw=base*v.p*(v.t==='multi'?v.s:1);
   const repeat=x.reload?.64:1;
   const coverage=v.t==='all'?1.36:v.t==='spl'?1+full*(x.splash||0)/130:1;
   best=Math.max(best,(raw*p+(x.pierce?full*2:0))*repeat*coverage);
   const benefit=(x.reset||x.stun?6:0)+(x.wet?1:0)+(x.heal?x.heal+this.aid17(m):0)*.45+(v.foc||0)*2+(x.slow?2:0)+(x.attackUp||0)*.13;
   support=Math.max(support,benefit*full*(v.t==='team'||v.t==='all'?1.65:1))
  }
  return best*(o.brk?.72:o.breakable9?.94:1)*(this.on('doll')&&this.two(m,g)?1+RULE.doll.two/100:1)*
   (this.wk(m,o.kd)?1.12:1)+Math.min(5,support)+o.r*1.1+(o.st.def||0)*.62+(o.st.res||0)*.42
 }
 wk(m,kd){return !m.plus?.wander9&&SUBS[m.d.sub].wk.includes(kd)}
 gain(m,g){const o=GEAR[g],r=m.eq.r,b=this.gearValue(m,r);if(o.k==='w'){let v=(this.wVal(m,g)-this.wVal(m,m.eq.w))*3.2;const j=this.two(m,g)?this.si(m,'off'):-1;if(j>=0)v-=b-this.gearValue(m,r.filter((_,i)=>i!==j));return {v}}if(this.on('doll')){
    const s=this.seat(m,g);
    if(s.choose){
      let best={v:-99};
      for(let i=0;i<r.length;i++){
        if(GEAR[r[i]].sl==='off')continue;
        const v=this.gearValue(m,r.map((x,j)=>j===i?g:x))-b;
        if(v>best.v)best={v,slot:i};
      }
      return best;
    }
    if(!s.ok)return {v:-99};
    return {v:this.gearValue(m,s.i<0?[...r,g]:r.map((x,j)=>j===s.i?g:x))-b,slot:s.i<0?undefined:s.i};
  }
  if(r.length<SLOTS)return {v:this.gearValue(m,[...r,g])-b};let best={v:-99};for(let i=0;i<r.length;i++){const v=this.gearValue(m,r.map((x,j)=>j===i?g:x))-b;if(v>best.v)best={v,slot:i}}return best}
 best(g,who){let b=null;for(const m of who){if(m.dead)continue;const v=this.gain(m,g);if(!b||v.v>b.v)b={m,...v}}return b}
 /* 自动配装：从本人的背包中选取提升最大的装备 */
 auto(who){for(let n=0;n<24;n++){let b=null;for(const m of who)for(const g of m.bag){if(m.dead)continue;const v=this.gain(m,g);if(v.v>1.5&&(!b||v.v>b.v))b={g,m,...v}}if(!b)return;this.equip(b.m,b.g,b.slot)}}
 give(m,g){if(!m||!g)return;m.bag.push(g);
  // 手动指挥时不自动换下已经穿好的装备。
  if(this.bot17(m)&&m.human&&(GEAR[g].k==='w'||!this.free(m,g)))return;
  const v=this.gain(m,g),o=GEAR[g];
  if(this.supplyBot20(m)&&!this.upgrade20(m,g,v.v))return;
  if(o.k==='w'){if(v.v>0)this.equip(m,g)}else if(m.dead)return;else if(this.free(m,g))this.equip(m,g);else if(!m.human&&v.v>0)this.equip(m,g,v.slot)}
 free(m,g){const s=this.seat(m,g);return s.ok&&s.i<0}
 /* 能不能进普通掉落池 */
 may(o,cu){return !o.uq&&!o.spare&&(!o.lk||this.un.includes(o.lk))&&(cu||!o.curse)&&(!o.brk||this.on('brittle'))&&(o.sl!=='off'||this.on('doll'))}
 curio(r){const l=Object.keys(GEAR_).filter(k=>GEAR_[k].curse&&!this.had.includes(k)),p=l.filter(k=>GEAR_[k].r<=r);if(!l.length||!this.on('cursed'))return null;const g=this.pick(p.length?p:l);this.had.push(g);return g}
 gear(r,f){r=Math.max(1,Math.min(4,r));const l=Object.keys(GEAR_).filter(k=>!this.had.includes(k)&&this.may(GEAR_[k])&&(!f||f(GEAR_[k])));let p=l.filter(k=>GEAR_[k].r===r);for(let d=1;!p.length&&d<4;d++)p=l.filter(k=>Math.abs(GEAR_[k].r-r)===d);if(!p.length)return null;return this.drawGear12(p)}
 drawGear12(p){
  // 综合池先按扩容前的权重分配武器和藏品，再从完整的武器池中抽具体型号。
  // 复用同一个随机数，限定武器、限定藏品和学识加权均沿用原抽取逻辑。
  const pool=p.concat(p.filter(k=>this.un.includes('l_'+k)));
  let key;
  if(pool.some(k=>GEAR_[k].k==='w')&&pool.some(k=>GEAR_[k].k!=='w')){
   const w=pool.filter(k=>GEAR_[k].k==='w'),a=pool.filter(k=>GEAR_[k].k!=='w');
   const wa=Math.max(1,a.filter(k=>!GEAR_[k].new13).length);
   const ww=Math.max(1,w.filter(k=>!GEAR_[k].form12).length);
   const t=this.R()*(wa+ww);
   key=t<wa?a[Math.floor(t*a.length/wa)]:w[Math.min(w.length-1,Math.floor((t-wa)*w.length/ww))]
  }else key=this.pick(pool);
  this.had.push(key);return key
 }
 /* 分东西。solo：一个人踩到、开到的，就归这个人处置。一起打下来的：东西从左到右一件一件来，人也从左到右轮着，每件轮到一个人：收下、让给下一位、存入个人背包。轮到谁会记着，下一场接着往后轮 */
 async share(who,items,solo){items=items.filter(Boolean);who=(who||[]).filter(m=>!m.dead);if(!items.length||!who.length&&!solo)return;const L=solo?[solo]:who,see=solo?1:0,s=solo?0:Math.max(0,L.findIndex(m=>m.i>=(this.ln||0))),own=items.map((_,i)=>L[(s+i)%L.length]);await this.ev('loot',{items,who:L,own,solo,see});
  for(let i=0;i<items.length;i++){const g=items[i],k0=L.indexOf(own[i]);let to=null,wear=false,r={};
   for(let n=0;n<L.length;n++){const m=L[(k0+n)%L.length],nx=n<L.length-1?L[(k0+n+1)%L.length]:null,d={m,g,i,items,who:L,nx,solo,see,own,rest:L.slice().map((_,j)=>L[(k0+n+1+j)%L.length]).slice(0,L.length-1-n)};await this.ev('look',d);const a=await this.ask(m,'loot',d);to=m;if(a.act==='take'){wear=true;r.slot=a.slot;break}if(a.act==='bag'||!nx)break;await this.ev('pass',d)}
   to.bag.push(g);if(wear){const w=GEAR[g].k==='w',s=w?null:this.seat(to,g,this.on('doll')||to.eq.r.length>=SLOTS?r.slot:undefined),old=w?to.eq.w:s.i>=0?to.eq.r[s.i]:null;r.on=this.equip(to,g,s&&s.i>=0?s.i:undefined);r.old=r.on&&old&&!GEAR[old].spare?old:null}await this.ev('got',{m:to,g,i,items,solo,see,...r})}
  if(!solo)this.ln=(own[own.length-1].i+1)%this.team.length;if(!this.team.some(m=>m.human))this.auto(this.team);await this.ev('lootEnd',{solo,see,who:L})}
 async choose(m,items){items=items.filter(Boolean);if(!items.length)return;const pick=await this.ask(m,'pick3',{items}),i=Number.isInteger(pick)&&items[pick]?pick:0;this.had=this.had.filter(g=>g===items[i]||!items.includes(g));this.give(m,items[i]);await this.ev('picked',{m,g:items[i]})}

 async run(resume){
  // 续玩从已存的部署选择开始。只有第一个行动是续接，之后按普通回合执行。
  let continued=!!resume;
  if(!resume){await this.ev('start',{});if(this.un.includes('pick'))for(const m of this.team)await this.choose(m,this.three(m,1));await this.ev('mq',{s:0,see:1})}while(!this.over){
   if(!this.crewA.length){await this.relief(this.cur);if(this.over)break}
   if(!resume){
    if(!this.lap)this.rotatePatrols();
    if(this.ftkround||this.rounds()%2===0)await this.dawn();
    await this.ev('round',{day:this.day,half:this.half,lap:this.lap});
    if(this.over)break;
    if((this.ftkround?this.stormIn()%NIGHT_ROUNDS===0:this.rounds()%2===0)&&this.stormIn()<=0){for(const m of this.crewA)m.hp=Math.max(1,m.hp-Math.round(this.maxhp(m)*.18));await this.ev('storm',{})}}resume=false;
   for(const m of this.team){if(this.over)break;if(this.from>m.i)continue;this.from=0;
     // 地牢离开存档在行动结算后、主线检查前创建。续玩时跳过已结算的行动，保留主线判定。
     const postDen=continued&&this.sx.postDen9===m.i+1,stage=continued&&this.sx.den9;
     if(m.dead&&!postDen&&!stage)continue;
     this.log=[];this.quiet=this.far(m);
     if(postDen){delete this.sx.postDen9;this.cur=m}
     else{
      if(continued&&this._jyEntry3){
       this.cur=m;
       const {cell,edge}=this._jyEntry3;
       await this.fight(m,this.map.cells[cell],edge)
      }else if(continued&&this.jy6&&this.sx.jy.gates6?.waiting){
       this.cur=m;
       const slot=this.sx.jy.gates6.waiting,here=this.q(m);
       if(slot.at===here.i&&slot.by===m.i&&this.jyWake6(here))await this.meet(m,here);
       else this.jyHome6(this.sx.jy.gates6,m,here,false);
       this.rememberGoals()
      }else if(stage){
       this.cur=m;
       await this.denRun(m,this.map.cells[stage.at],stage.travel,stage);
       if(stage.travel){
        this.rememberGoals();
        if(stage.travel.sailing&&this.q(m).sea&&!this.over&&!m.dead)await this.deep(m)
       }
      }else await this.turn(m,continued);
      // 额外行动只结算一次，不重复发放上次行动收尾的增益。
      if(continued&&m.two)m.two=0;
      else await this.after(m);
      if(this._leftDen9&&!this.over){
       this._leftDen9=false;this.sx.postDen9=m.i+1;
       await this.ev('denSave9',{m,see:1});
       delete this.sx.postDen9
      }
     }
     continued=false;
     const q=this.quiet;this.quiet=false;if(q)await this.ui.ev('away',{m,log:this.log});await this.quest()}if(this.over)break;
   await this.advanceClock()}
  await this.ev('over',{how:this.over});return this.over}
 /* 每日检查移动城市、祸源、损失和委托期限。 */
 async migrateCities(){
  const C=this.map.cells,changes=[];
  const step=this.pace();
  for(const [a,b] of this.map.lines){
   const from=C[a].x?.mobile?C[a]:C[b],x=from.x;
   if(!x?.mobile||x.depart>step)continue;
   const to=C[x.to];
   if(!to.x?.station||x.sg||to.x.sg||to.cl||this.team.some(o=>o.cell===from.i||o.cell===to.i)||
     [from,to].some(q=>this.tentAt(q.i)||this.boat&&this.land.port.get(q.i)?.includes(this.boat.cell))){
    x.depart=step+1;continue
   }
   from.x={t:'town',station:1,w:1,n:from.pl.n+'站',nat:to.x.nat,port:+this.land.port.has(from.i)};
   to.x=x;x.to=from.i;x.depart=step+3;x.port=+this.land.port.has(to.i);
   for(const q of [from,to]){q.dec=null;q.hh=undefined;q.x0=q.x.station?'halt':'town'}
   changes.push({from:from.i,to:to.i,n:x.n})
  }
  if(changes.length)await this.ev('migrate',{changes})
 }
 async dawn(){const step=this.pace();if(!(this.hx()%this.tickDay())&&step>1)await this.migrateCities();this.fresh();await this.beat();if(this.hx()%this.tickDay()||step<2||this.over)return;const C=this.map.cells;let up=this.woes().filter(x=>x.at<step).length;for(const i of this.map.dens){const x=C[i].x;if(!x||x.t!=='den'||x.at!==step)continue;if(up>=WAKEN){x.at++;continue}up++;await this.ev('woe',{x,cell:i})}
  for(const m of this.crewA){const v=this.fx(m,'find');if(v&&this.R()*100<v){const l=C.filter(q=>q.x&&q.x.t==='chest'&&!q.seen&&hexd(q,this.q(m))<=12).sort((a,b)=>hexd(a,this.q(m))-hexd(b,this.q(m))||a.i-b.i)[0];if(l){l.seen=true;await this.perk(m,'宝藏直觉','侦测到周边未探明的宝箱',{cell:l.i})}}}
  if(this.woe('thief')){const l=[];for(const m of this.crewA){if(this.fx(m,'im_steal'))continue;const n=Math.min(12,Math.ceil(m.coin*.15));if(n>0){m.coin-=n;l.push([m,n])}}if(l.length)await this.ev('stolen',{l})}
  if(this.woe('lava')){for(const m of this.crewA){const l=C.filter(q=>q.go&&!q.x&&!this.tentAt(q.i)&&!q.neck&&hexd(q,this.q(m))<=5&&hexd(q,this.q(m))>1);for(let n=0;n<2&&l.length;n++){const q=this.pick(l);if(!q.x)q.x={t:'trap',k:'lava'}}}}
  for(const j of this.quests.filter(j=>j.due<step)){this.quests.splice(this.quests.indexOf(j),1);const q=C[j.cell];if(q&&q.x&&(q.x.t==='lost'||q.x.job)){if(q.x.t==='lost')q.x=null;else q.x.job=0}await this.ev('late',{j})}}

 /* ---------- 地图上的一回合 ---------- */
 reach(m,steps){const C=this.map.cells,o=new Map();if(this.q(m).sea){const d=this.sail(m.cell,steps);for(const [i,v] of d)o.set(i,v);return o}const d=bfs(C,m.cell,i=>this.stops(i),steps);C.forEach(q=>{if(d[q.i]<=steps)o.set(q.i,d[q.i])});return o}
 connectAegir28(){
  const {cells,at}=this.map;
  for(const q of cells){
   if(q.sea||NAT[q.z]?.id!=='aegir')continue;
   q.go=true;q.k=1;q.of='aegir';q.sn=[];
   for(const [r,c] of nbr(q.r,q.c)){
    const water=cells[at.get(r+','+c)];if(!water?.sea)continue;
    q.sn.push(water.i);
    // 地图对象浅拷贝自 LAND。写入时分离海岸列表，防止旧档或另一局串线。
    water.sn=[...water.sn,q.i]
   }
  }
 }
 /* 船走的路：水面随便走，靠岸算一步，上岸就停 */
 sail(s,steps){const C=this.map.cells,d=new Map([[s,0]]),Q=[s];for(let h=0;h<Q.length;h++){const i=Q[h],q=C[i];if(!q.sea||i!==s&&this.stops(i)||d.get(i)>=steps)continue;for(const j of [...q.nb,...q.sn])if(!d.has(j)){d.set(j,d.get(i)+1);Q.push(j)}}return d}
 stops(i){const q=this.map.cells[i];return !!q.x&&(q.x.t==='foe'||q.x.t==='boss'||q.x.t==='trap'||q.x.t==='haunt'&&!!q.x.out)}
 path(m,to){const C=this.map.cells;if(this.q(m).sea){const d=this.sail(m.cell,30),p=[to];if(!d.has(to))return null;let i=to;while(i!==m.cell){const v=d.get(i)-1;i=[...C[i].nb,...(C[i].sn||[])].find(j=>C[j].sea&&d.get(j)===v&&(j===m.cell||!this.stops(j)));if(i===undefined)return null;p.unshift(i)}return p}
  const d=bfs(C,m.cell,i=>i!==to&&this.stops(i),24);if(d[to]>=FAR)return null;const p=[to];let i=to;while(i!==m.cell){i=C[i].nb.find(j=>d[j]===d[i]-1&&C[j].go&&(j===m.cell||!this.stops(j)));if(i===undefined)return null;p.unshift(i)}return p}
 place(m){const x=this.q(m).x;if(x?.atlas9)return this.atlasReady9(m,x)?x:null;return x&&(!x.station||this.on('ship')&&x.port)&&(x.t==='town'||x.t==='village'||x.t==='den'||x.t==='haunt'||x.t==='fair'||x.t==='cult'&&x.td!==this.day||x.t==='ball'&&x.nw!==this.tn||x.t==='hero'&&!(x.by||[]).includes(m.i)&&this.st(m,'san')>2||x.t==='night'&&this.night())?x:null}
 /* 列车：要有一张车票，3 格内的队友一起上车。角斗士在队时免票 */
 freeRide(){return this.team.some(o=>o.d.sub==='rover'&&!o.plus?.wander9)}
 rides(m){const w=this.land.way.get(m.cell);if(!w)return [];const o=[];for(const [i,l] of w.d)if(i!==m.cell&&l<=MAXR)o.push({i,l});return o.sort((a,b)=>a.l-b.l)}
 railPath(a,b){const w=this.land.way.get(a),p=[b];while(p[0]!==a)p.unshift(w.pv.get(p[0]));return p}
 /* 船 */
 berth(m){
  const q=this.q(m);
  return (this.land.port.get(q.i)||q.sn||[]).find(i=>!this.map.cells[i].x)
 }
 dock(m){const q=this.q(m);return this.boat&&!q.sea&&(q.sn&&q.sn.includes(this.boat.cell)||this.on('ship')&&this.land.port.has(q.i)&&this.land.port.get(q.i).includes(this.boat.cell))?this.boat.cell:null}
 boardingParty(m){return this.crewA.filter(o=>!this.q(o).sea&&hexd(this.q(o),this.q(m))<=3+this.fx(o,'range'))}
 async board(m,to,k){const who=this.boardingParty(m);for(const o of who)o.cell=to;if(!this.boat||k!==undefined)this.boat=this.hullOf(k||0);this.boat.cell=to;this.reveal(to,4);await this.ev('board',{m,who,to})}
 /* 一代按角色的行动计时，扎营当回合在内共九回合。只由规则层推进。 */
 tentAt(i){
  if(this.tents.length)return this.tents.find(t=>t.cell===i&&t.until>this.tn);
 }
 tentLeft(t){return Math.max(0,t.until-this.tn)}
 tentRounds(t){return Math.ceil(this.tentLeft(t)/this.team.length)}
 // 旅馆与野战帐篷的个人休整采用同一套数值。只计算本人，保留周围的装备加成。
 restGain(m){
  const hp=this.maxhp(m);
  const missing=Math.max(0,this.st(m,'san')-m.san);
  return {
   heal:Math.min(hp-m.hp,Math.round(hp*.6*this.restk(m))),
   focus:Math.min(1,missing),full:Math.min(2,missing),frost:!!m.ail.fro
  };
 }
 restOne(m){
  if(m.ail.fro)this.dirty(m,()=>delete m.ail.fro);
  const gain=this.restGain(m);
  this.heal(m,gain.heal);
  this.san(m,gain.focus);
 }
 async enterTent(m,pitched=false){
  const tent=this.tentAt(m.cell);
  if(!tent||this.cur!==m||m.dead||this.B||this.q(m).sea)return;
  const d={m,tent,pitched};
  const action=await this.ask(m,'tent',d);
  await this.ev('tileEnd',{m,see:1});
  if(action!=='rest'&&action!=='meditate')return;
  const hp=m.hp,san=m.san,frost=!!m.ail.fro;
  if(action==='rest')this.restOne(m);
  else this.san(m,2);
  await this.ev('tentRest',{m,action,hp:m.hp-hp,san:m.san-san,frost:frost&&!m.ail.fro});
  return 'end';
 }
 canSkip(e){return !!e&&e.id!=='core'}
 fieldEvent(m){
  const x=this.q(m).x;
  return x&&x.t==='event'?this.events.find(e=>e.id===x.e):null;
 }
 marchSpec(m){
  const q=this.q(m),sea=!!q.sea,ship=sea&&this.on('ship'),at=ship?'tal':'spd';
  const rough=!sea&&!q.pl&&!q.x?.station&&(q.hill||['rock','dark','sand','snow'].includes(BIO[q.of]))?1:0;
  const night=this.night()?1:0,sail=sea?3+(ship&&this.boat?BOATS[this.boat.k|0].sp+this.fx(m,'sailp'):0):0;
  const base=2+sail+(m.boost||0)+this.fx(m,'step')+this.crewA.reduce((s,o)=>s+this.fx(o,'stepAll'),0)-rough-night;
  return {at,base,sea,rough,night,weather:this.wst(m,'step'),sail}
 }
 idleGain(m,steps){return Math.max(0,Math.min(this.maxhp(m)-m.hp,steps))}
 async turn(m,continued=false){
  this.cur=m;
  if(!continued){
    this.tn++;
    this.tents=this.tents.filter(t=>this.tentLeft(t)>0);
    m.boost=0;m.booted=0;
    m.ntl=0;
    this.readyGear20(m);
  }
  await this.ev('turn',{m});
  // 部署界面保存时已经结算过本回合的天气、负面状态和道具。
  if(!continued){
    await this.mourn(m);
    if(m.ail.poi&&m.hp>1){
      const n=this.lash(m,.06);
      await this.ev('ache',{m,k:'poi',n});
    }
    await this.dusty(m);
  }
  if(continued&&this.journey?.i===m.i){
     const j=this.journey;this.journey=null;
     if(Number.isInteger(j.steps)&&j.steps>0)return this.march(m,j.steps,j)
   }
   if(this.q(m).sea&&!m.human&&this.crewA.some(o=>o.human&&o.cell===m.cell))return;
  for(let n=0;;n++){const x=this.place(m),a=!m.human&&n>25?{act:'roll'}:await this.ask(m,'plan',{place:x,rides:this.rides(m)});
   if(this.mapId==='workshop'&&a.act==='wsEnd')return;
    if(a.act==='use'){if(await this.use(m,a.k)==='end')return;continue}
   if(a.act==='coin'&&this.isJY){await this.jyCoin(m);continue}
   if(a.act==='enterTent'){
    if(await this.enterTent(m)==='end')return;
    continue;
   }
   if(a.act==='revisit'){
    const e=this.fieldEvent(m);
    if(!this.canSkip(e))continue;
    if(await this.event(m,e)==='skip')continue;
    return;
   }
   if(this.over)return;const pl=await this.plan2(m,a,x);if(pl==='end')return;if(pl)continue;
   if(a.act==='town'){if(x&&(x.t==='town'||x.t==='village')&&!x.sg){const rest=await this.town(m,x);this.rememberGoals();if(rest==='end')return}continue}
   if(a.act==='den'){if(x&&x.t==='den'&&(!m.human||await this.ask(m,'den',{x,who:this.denCrew(this.q(m))}))){await this.denRun(m,this.q(m));return}continue}
   if(a.act==='board'){const d=this.dock(m);if(d!=null)await this.board(m,d);continue}
   if(a.act==='ride'){const r=this.rides(m).find(r=>r.i===a.to&&!(this.map.cells[r.i].x||{}).sg),h=this.freeRide()?m:this.holder(m,'ticket');if(!r||!h)continue;if(!this.freeRide())this.take(h,'ticket');const from=m.cell,who=this.near(from,3).filter(o=>!this.q(o).sea);for(const o of who)o.cell=r.i;this.reveal(r.i,3);if(this.isJY&&jyCable(from,r.i))this.sx.jy.cable=1;await this.ev('ride',{m,who,from,to:r.i,path:this.railPath(from,r.i)});await this.arrive(m);return}
   if(a.act==='roll'){
    const {at,base,sea}=this.marchSpec(m),q=this.test(m,at,5,a.focus);
    if(m.ntl){q.l=q.l.map(v=>v||3);this.sum(q)}
    const steps=Math.max(1,base+q.k);
    await this.ev('move',{m,q,steps,sea});return this.march(m,steps)
   }
  }
 }
 async march(m,steps,progress={}){
  // 只在实际迈入一格时扣步。到达后仍用本次检定，不重复结算回合开始。
  let {moved=0,bought=0,sailing=false}=progress;
  while(steps>0&&!this.over&&!m.dead){
   const reach=this.reach(m,steps),sea=!!this.q(m).sea;
   // 第一段路确认后锁定步数。继续行军和恢复存档共用同一条件。
   const started=moved>0||!!progress.counted||sailing;
   const buy=!started&&this.on('buy')&&m.san>0&&steps<RULE.buy.max&&bought<RULE.buy.max;
   this.journey={i:m.i,steps,moved,bought,sailing,counted:!!progress.counted};
   const canWarp27=this.party27&&!this.practice&&!started&&this.has(m,'warp')&&!this.cant(m,'warp');
   const to=await this.ask(m,'dest',{steps,reach,buy,continued:started,canWarp27});
   this.journey=null;
   if(to?.warp27){
    // 成功和取消均回到原检定，重算可达范围。use 仅在落点通过校验后扣道具。
    if(canWarp27)await this.use(m,'warp');
    continue
   }
   if(this.comfort23&&to?.town23){
    const x=this.townHere23(m);
    if(x){
     const r=await this.town(m,x,true);
     this.rememberGoals();
     if(r==='end')return
    }
    continue
   }
   if(to?.board){
    const dock=this.dock(m);
    if(dock!=null){await this.board(m,dock);sailing=true}
    continue
   }
   if(to?.enterTent){if(await this.enterTent(m)==='end')return;continue}
   if(to?.buy){if(buy){this.san(m,-1);steps++;bought++;await this.ev('buyStep',{m,steps})}continue}
   if(to===m.cell){
    if(m.hp<this.maxhp(m)){
     const h=this.heal(m,this.idleGain(m,steps));
     if(this.fx(m,'warm'))for(const o of this.near(m.cell,3))if(o!==m)this.heal(o,this.idleGain(o,steps));
     await this.ev('idle',{m,h})
    }
    break
   }
   if(!Number.isInteger(to)||!reach.has(to))continue;
   const path=this.path(m,to);if(!path||path.length<2||path.length-1>steps)continue;
   const crew=sea?this.team.filter(o=>o.cell===m.cell):[m];
   sailing||=sea;
   for(let i=1;i<path.length&&steps;i++){
    const dest=path[i],q=this.map.cells[dest],stop=this.stops(dest);
    for(const o of crew){o.prev=o.cell;o.cell=dest}
    if(q.sea){this.boat??=this.hullOf(0);this.boat.cell=dest}
    const more=this.reveal(dest,3+(sea?1:0)+this.fx(m,'look'));
    moved++;steps--;
    await this.ev('step',{m,crew,from:path[i-1],to:dest,more,last:stop||i===path.length-1});
    if(stop)break
   }
   if(!progress.counted){this.sx.move++;progress.counted=true}if(this.q(m).cl)this.sx.cloud++;
   const at=m.cell,result=await this.arrive(m,{sailing});
   this.rememberGoals();
   if(result==='end'||m.cell!==at||this.over||m.dead)break
  }
  // 海流与海怪每次行军至多判定一次。
  if(sailing&&this.q(m).sea&&!this.over&&!m.dead)await this.deep(m)
 }
 async arrive(m,travel=null){const q=this.q(m);await this.deliver(m,q);await this.mourn(m);const x=q.x;if(this.over||m.dead)return;
  if(x?.signal11){q.x=null;await found11(this,'log',q.i);return 'free'}
  // 队员抵达才可休整。离开后原地标仍可访问，不能借帐篷避开强制接战。
  if(this.tentAt(q.i)&&!this.stops(q.i)&&(!x||x.t!=='event'||this.canSkip(this.fieldEvent(m)))){
   if(await this.enterTent(m)==='end')return 'end';
   if(!x)return 'free';
  }
  if(!x){if(await this.ambush(m,q))return;if(!q.sea&&this.tn>6&&!this.quiet&&this.R()<.075){await this.event(m,this.pick(this.events.filter(e=>e.road&&(!e.tag||this.un.includes(e.tag)))),1);return}return 'free'}
  if(x.t==='foe'||x.t==='boss')return this.meet(m,q);
  if(x.t==='chest'){this.sx.box++;await this.ev('tile',{m,x,see:1});const a=await this.ask(m,'chest',{x}),un=!!this.fx(m,'unlock'),h=!un&&a.pick&&this.holder(m,'pick');q.x=null;if(x.tut&&q.i===this.map.tut.box)await found11(this,'chart',q.i);if(h)this.take(h,'pick');const k=h||un?this.sum({l:[3,3,3],n:3,p:100}):this.test(m,'luk',3,a.f),g=this.feat('cursed')&&this.R()<.1&&this.curio(4)||this.drop(x.r+(k.k===3?1:k.k===0?-1:0),[m]),coin=this.earn(m,3+k.k*2+x.r),it=k.k>=2||this.R()<.35?this.item():null,to=it?this.add(m,it):null;await this.ev('chest',{m,q:k,g,coin,it,to,see:1});await this.share(null,[g],m);return}
  if(x.t==='camp'&&x.supply){
    q.x=null;const who=this.crewA.filter(o=>o.cell===q.i);
    for(const o of who){this.heal(o,this.maxhp(o)*.2);this.san(o,1)}
    if(this.boat)this.boat.hp=Math.min(this.boat.max,this.boat.hp+1);
    const k=this.pick(['hull','med','tonic','ink']),to=this.add(m,k);
    await this.ev('supply',{m,who,to,k,see:1});return 'free'
   }
   if(x.t==='camp'){q.x=null;await this.ev('tile',{m,x,see:1});const who=this.near(q.i,2),l=[];for(const o of who){l.push([o,this.heal(o,this.maxhp(o)*.5*this.restk(o))]);this.san(o,1)}const it=this.pick(['med','tonic','warm']),to=this.add(m,it);await this.ev('camp',{m,who,l,it,to,see:1});return}
  if(x.atlas9)return this.explore9(m,q,x);
  if(x.t==='event')return this.event(m,this.fieldEvent(m));
  if(x.t==='sight'){if(!x.by){await this.ev('tile',{m,x,see:1});x.by=m.i+1;const k=this.pick(Object.keys(AT));m.plus[k]=(m.plus[k]||0)+1;m._s=null;const xp=this.exp([m],8+this.pace()*2);await this.ev('sight',{m,x,k,xp,see:1});await this.level([m])}return 'free'}
  if(x.t==='altar'){if(!x.by&&!m.al){await this.ev('tile',{m,x,see:1});if(await this.ask(m,'altar',{x})){x.by=m.i+1;this.dirty(m,()=>{m.al=x.k;m.ail={}});this.sx.altar++;m.hp=this.maxhp(m);m.san=this.st(m,'san');if(this.ftkround)await this.calmc(1,'sanctuary');const xp=this.exp([m],12+this.pace()*2);await this.ev('altar',{m,x,k:x.k,xp,see:1});await this.level([m])}else await this.ev('tileEnd',{m,see:1})}return 'free'}
  if(x.t==='trap'&&(q.sea&&this.on('ship')||x.k==='chaos'))return this.hazard(m,q,x);
  if(x.t==='trap'&&this.fx(m,'trapw')){q.x=null;await this.perk(m,'识破机关','已安全拆除');return}
  if(x.t==='trap'){q.x=null;await this.ev('tile',{m,x,see:1});const crew=q.sea?this.team.filter(o=>o.cell===m.cell):[m],l=crew.map(o=>[o,this.lash(o,{lava:.18,whirl:.12}[x.k]||.08)]);await this.ev('trap',{m,x,l,see:1});if(x.k==='bog')await this.sick(m,'poi');if(x.k==='ice')await this.sick(m,'fro');return}
  if(['haunt','cult','hero','ball','night','fair'].includes(x.t))return this.visit(m,q,x);
  if(x.t==='den'){if(await this.ask(m,'den',{x,who:this.denCrew(q)})){await this.denRun(m,q,travel);return 'end'}return 'free'}
  if(x.t==='town'||x.t==='village'){if(x.station&&!(x.port&&this.on('ship')))return 'free';if(x.sg){await this.ev('shut',{m,x,see:1});return 'free'}return await this.town(m,x)||'free'}}
 /* 停在敌人旁边，可能会被埋伏 */
 async ambush(m,q){if(this.fx(m,'noamb')||m.hid===this.day)return false;const C=this.map.cells,l=q.nb.filter(j=>C[j].x&&C[j].x.t==='foe'&&!C[j].x.job);if(!l.length||this.tn<4)return false;const p=13+(this.night()?7:0)+(WX[this.wxAt(q)].amb||0)+this.ca.n*RULE.chaos.amb-(this.st(m,'awr')-55)*.3;if(this.R()*100>=p*(q.hd<=NEW1?.55:1))return false;const j=this.pick(l),r=this.roll(this.st(m,'awr'),3),ok=r.k>=2;await this.ev('ambush',{m,q:r,ok,foes:C[j].x.foes});if(ok)return false;await this.fight(m,C[j],-1);return true}
 async event(m,e,road){
  const d={m,e,road,see:1};
  await this.ev('tile',d);
  let a;
  for(;;){
   a=await this.ask(m,'event',{e,road});
   if(a&&a.skip&&this.canSkip(e)){
    // 在扣费、消耗、投骰前直接退出。路遇没有格上实体，原有地标则留给下次调查。
    await this.ev('tileEnd',{m,see:1});
    return 'skip';
   }
   if(a&&Number.isInteger(a.i)&&e.o[a.i])break;
  }
  const tile=this.q(m);
  if(!road&&tile.x&&tile.x.t==='event'&&tile.x.e===e.id)tile.x=null;
  const o=e.o[a.i];
  let ok=true,q=null;if(o.cost){const h=this.holder(m,o.cost);if(h)this.take(h,o.cost);else ok=false}if(o.pay){if(m.coin<o.pay)ok=false;else m.coin-=o.pay}if(ok&&o.c){q=this.test(m,o.s,o.c,a.focus,o.nf);ok=q.k>=o.need}const z=(ok?o.ok:o.no)||{},got=[],near=()=>this.near(m.cell,3);
  if(o.shop){await this.ev('tileEnd',{m,see:1});await this.town(m,{t:'shop',n:'荒野行商',w:1,rate:1.1,goods:this.goods(7)});return}
  if(z.coin)got.push('+'+this.earn(m,z.coin)+' 源石锭');if(z.rob){const n=Math.ceil(m.coin*z.rob/100);m.coin-=n;if(n)got.push('损失 '+n+' 源石锭')}if(z.hp){m.hp=Math.max(1,m.hp+z.hp);got.push(z.hp+' 生命')}if(z.hpp)got.push('-'+this.lash(m,-z.hpp/100)+' 生命');if(z.san){this.san(m,z.san);got.push((z.san>0?'+':'')+z.san+' 理智')}if(z.max){m.plus.hp=(m.plus.hp||0)+z.max;m._s=null;this.heal(m,z.max);got.push('最大生命 +'+z.max)}
  if(z.attr){m.plus[z.attr]=(m.plus[z.attr]||0)+2;m._s=null;got.push(AT[z.attr]+' +2')}if(z.kit){const t=this.add(m,z.kit,z.n);got.push(t?ITEMS[z.kit].n+(z.n>1?' ×'+z.n:''):ITEMS[z.kit].n+'（行囊已满，未能获取）')}for(const k of [z.item,z.item2])if(k){const t=this.add(m,k);got.push(t?ITEMS[k].n+(t!==m?'（交由'+t.cn+'携带）':''):ITEMS[k].n+'（行囊已满，未能获取）')}if(z.core)this.sx.core++;if(z.dust&&!this.fx(m,'pure')){m.ail.dust=Math.min(5,(m.ail.dust||0)+z.dust);m._s=null;got.push((this.isJY?'岁气 +':'源石尘 +')+z.dust+' 层')}if(z.hope){this.life(z.hope);got.push('医疗支援 +'+z.hope)}if(z.far){this.reveal(m.cell,z.far);got.push('侦察周边视野')}
  if(z.all){for(const o of near())this.heal(o,z.all);got.push('范围内友方回复 '+z.all+' 生命')}if(z.allsan){for(const o of this.crewA)this.san(o,1);got.push('全队理智 +1')}if(z.up){const w=m.eq.w,u=GEAR[w].up||0;if(u<3){m.eq.w=w.replace(/\+\d$/,'')+'+'+(u+1);m._s=null;got.push('武器精炼至 +'+(u+1))}}if(z.mend){let n=0;for(const o of near()){for(const g of o.eq.r)if(this.rot[g]){delete this.rot[g];n++}this.dirty(o,()=>{})}if(n)got.push('修复了 '+n+' 件藏品')}
  if(z.hull&&this.on('ship')&&this.boat){if(z.hull>0){const old=this.boat.hp;this.boat.hp=Math.min(this.boat.max,this.boat.hp+z.hull);if(this.boat.hp>old)got.push('船体耐久 +'+(this.boat.hp-old))}else got.push('船体耐久 '+z.hull)}
  let g=null;if(z.relic||z.weapon){g=this.drop(z.weapon||z.relic,[m],!!z.weapon);if(g)got.push(GEAR[g].n)}await this.ev('event',{m,e,o,q,ok,got,g,road,see:1});if(z.heals)for(const o of near())await this.cure(o,Object.keys(AIL));if(z.ail)await this.sick(m,z.ail);if(z.acid)await this.corrode(m);if(z.hull<0&&this.on('ship')&&this.boat){await this.hullHit(-z.hull);if(this.boat&&this.boat.hp<=0)await this.wreck(m)}if(g)await this.share(null,[g],m);
  if(this.jy3&&e.id==='jyGo'&&!m.dead&&!this.over)await this.jyBlack3(m,'硅基伥棋局');
  if(z.fight){const Q=this.q(m),old=Q.x,P=this.pools[Q.of]||POOL.yan,L=Q.hd<=NEW1?z.fight==='c'?[this.pick(P.b),this.pick(P.a)]:[this.pick(P.a),this.pick(P.a)]:z.fight==='c'?[this.pick(P.c),this.pick(P.b)]:[this.pick(P.b),this.pick(P.a)];Q.x={t:'foe',foes:L,ev:1};await this.fight(m,Q,0);if(Q.x&&Q.x.ev)Q.x=null;if(!Q.x)Q.x=old||null}}
 /* 旁边的敌人会被引过来 */
 crew(q){return this.team.filter(m=>!m.dead&&hexd(this.q(m),q)<=3+this.fx(m,'range'))}
 /* 局里带着 near16 记号才按新规矩算：更新前开的联机局没有这个记号，刷新页面重算流水账时才不会和队友对不上 */
 get near16(){return this.on('near')&&this.un.includes('near16')}
 /* 老练囚犯：偷到手后三个人集火追得回来。局里带着 thief16 记号才用这份数值，更新前开的局照旧 */
 get thief16(){return this.un.includes('thief16')} foeD16(k){if(this.isJY&&this.enemies[k])return this.enemies[k];return k==='liprr'&&this.thief16?LIP16||(LIP16={...FOES.liprr,hp:30,def:0,slow16:1}):FOES[k]}
 pull(q){const C=this.map.cells,all=this.near16;return q.nb.filter(j=>C[j].x&&C[j].x.t==='foe'&&(!this.jy2||!jyFixed2(q.x)&&!jyFixed2(C[j].x))&&(all||!C[j].x.job&&!C[j].x.elite))}
 /* 这一仗邻格会来谁：场上人数有上限，坐不下的留在原地 */
 joins(q,n=q.x?.foes?.length||0){
  if(!this.near16||q.x?.t==='boss')return [];
  const C=this.map.cells,cap=q.hd<=NEW1?RULE.near.early:RULE.near.max,l=[];
  for(const j of this.pull(q)){const f=C[j].x.foes.slice(0,Math.max(0,cap-n));if(f.length){l.push({j,foes:f,all:f.length===C[j].x.foes.length});n+=f.length}}
  return l
 }
 /* 遇上敌人：开打、偷袭、绕开 */
 async meet(m,q){
  if(this.jy3&&q.x.t==='boss'&&!await this.jySummit3(m,q))return;
  const hidden=this.jy6&&q.x.t==='boss'&&this.sx.jy.finale.route>=3;
  if(hidden&&!await this.jyDive6(m,q,!!this.sx.jy.gates6.waiting))return;
  const x=q.x,who=this.crew(q);if(this.quiet&&who.some(o=>o.human)){this.quiet=false;await this.ui.ev('away',{m,log:this.log,soft:1});this.log=[]}
  const a=await this.ask(m,'meet',{x,q,who,more:this.pull(q)});let edge=0;const ex=this.team.reduce((s,o)=>s+(who.includes(o)?this.fx(o,'sneak'):0),0);if(a.act==='sneak'){const r=this.test(m,'awr',3+ex,a.focus);edge=r.k>=(this.fx(m,'sneak1')?1:2)?1:-1;await this.ev('sneak',{m,q:r,ok:edge>0})}
  else if(a.act==='leave'){const r=this.test(m,'spd',3+ex,a.focus);if(r.k>=(this.fx(m,'sneak1')?1:2)){const c=m.cell,crew=q.sea?this.team.filter(o=>o.cell===c):[m];for(const o of crew)if(o.prev!==undefined)o.cell=o.prev;if(this.q(m).sea&&this.boat)this.boat.cell=m.cell;if(hidden)this.jyHome6(this.sx.jy.gates6,m,q,false);await this.ev('slip',{m,q:r,ok:1});return}edge=-1;await this.ev('slip',{m,q:r,ok:0})}
  return this.fight(m,q,edge)}

 /* ---------- 城镇 ---------- */
 goods(n,l0=[]){const o={},M=this.morePool25();for(const k of l0)o[k]=k==='med'?3:k==='ticket'||k==='tent'?2:1;for(let t=0;t<40&&Object.keys(o).length<n;t++){const u=this.R(),k=u<.2?this.pick(IBASE):u<.45&&this.on('herbs')?this.pick(HERBS):this.pick(M);if(k==='raft'&&n<9)continue;if(!o[k])o[k]=1}return o}
 stock(x){if(x.t==='night')return this.bazaar(x);if(this.stockCurrent(x))return;x.sd=this.ftkround?Math.floor(this.rounds()/FTK29.store):this.pace();this.redo(x)}
 redo(x,paid=false){
  const rank=this.market().rank;
  const prev=x.goods;
  x.marketRank=rank;
  const T=x.t==='town',big=x.w>=6,l=[],t=Number(rank>=2||this.pace()>=5)+Number(rank>=4||this.pace()>=9);
  x.goods=T?this.goods(big?13:11,['med','ticket','tent','tonic','anti','warp',...(this.on('ship')&&x.port?['hull','ink']:[]),...(big&&this.R()<.5?['beacon']:[])]):x.island||x.wharf?this.goods(7,['med','hull','ink','tonic']):this.goods(5,['med']);const w=T&&!big?1:2,r=T?(big?4:3)+(this.un.includes('town')?2:0):2;if(!T){const S=SUBS[this.pick(this.team).d.sub];l.push(this.gear(Math.min(3,this.pick([1,2])+(this.R()<.5?t:0)),o=>o.k==='w'&&(!S.wk.length||S.wk.includes(o.kd))))}for(let i=l.filter(Boolean).length;i<w;i++)l.push(this.drop(T?Math.min(4,this.pick([1,2,2])+t):Math.min(3,this.pick([1,1,2])+(this.R()<.5?t:0)),0,1));for(let i=0;i<r;i++)l.push(T?this.drop(Math.min(4,this.pick([1,1,2,2,3])+(this.R()<.5?t:0))):this.gear(Math.min(3,this.pick([1,1,2])+(this.R()<.5?t:0)),o=>o.k==='r'));
  if(T&&!x.ship&&!x.station){
   const slot=(this.pace()+rank+(x.n?.charCodeAt(0)||0)),sp=this.supplyPool25(),rp=this.rarePool25();
   x.goods[sp[slot%sp.length]]=1;
   if(big)x.goods[rp[slot%rp.length]]=1
  }
  const stock=l.filter(Boolean);
  if(!stock.length&&x.stock){
   if(prev&&paid)x.goods=prev;
   return false
  }
  if(x.stock)this.had=this.had.filter(g=>!x.stock.includes(g)||this.owned(g));
  x.stock=stock;return true
 }
 owned(g){return this.team.some(m=>m.bag.includes(g)||m.eq.w===g||m.eq.r.includes(g))}
 /* 委托：讨伐、送货、找东西、平息祸源，都有期限 */
 offer(m,x){if(x.jobs&&this.pace()-x.qd<(this.ftkround?1:3))return;const C=this.map.cells,here=this.q(m),w=this.land.way.get(m.cell),l=C.filter(q=>q.go&&!q.x&&!this.tentAt(q.i)&&(x.aegir29||!q.neck)&&q.dt>=1&&!q.cl&&(x.aegir29?q.of==='aegir'&&q.i!==here.i:(!this.un.includes('city29')||q.of!=='aegir')&&hexd(q,here)>=3&&hexd(q,here)<=8)),P=q=>x.aegir29?this.pools.iberia:this.pools[q.of],late=this.pace()>=6*PRESSURE_DAYS?1:0,mk={
   hunt:()=>{const f=l.filter(q=>q.dt>=2);if(!f.length)return;const q=this.pick(f);return {k:'hunt',cell:q.i,foes:late?[this.pick(P(q).e),this.pick(P(q).a)]:[this.pick(P(q).e)],due:this.pace()+4,rw:this.R()<.4?{hope:1,coin:9,items:['med']}:{relic:Math.min(4,2+late+(this.R()<.5?1:0)),coin:9}}},
   send:()=>{const f=w?[...w.d].filter(([i,d])=>d>=5&&d<=20&&!this.quests.some(j=>j.cell===i)):[];if(!f.length)return;const [i,d]=this.pick(f),M=this.morePool25();return {k:'send',cell:i,due:this.pace()+(d>12?4:3),rw:{coin:Math.round(10+d+this.pace()),items:['ticket',this.pick(M)]}}},
   find:()=>{if(!l.length)return;const M=this.morePool25();return {k:'find',cell:this.pick(l).i,due:this.pace()+3,rw:{coin:9+this.pace(),items:[this.pick(M),this.pick(M)]}}},
   calm:()=>{if(x.aegir29)return;const f=this.map.dens.filter(i=>C[i].x&&C[i].x.t==='den'&&hexd(C[i],here)<=16&&!this.quests.some(j=>j.cell===i));if(!f.length)return;return {k:'calm',cell:f[0],due:this.pace()+4,rw:{coin:15,relic:Math.min(4,C[f[0]].x.lv+1)}}},
   chaos:()=>{if(!this.on('chaos'))return;const f=l.filter(q=>q.dt>=2);if(!f.length)return;return {k:'chaos',cell:this.pick(f).i,foes:this.jy2?(late?['jyJin','jyFencer','jyPupil']:['jyFencer','jyPupil']):this.isJY?(late?['jyGlyph','jyMirror','jyPaper']:['jyMirror','jyPaper']):late?['cultp','cultp',this.pick(this.pools[here.of]?.b||POOL.yan.b)]:['cultp','cultp'],due:this.pace()+4,rw:{calm:1,coin:8}}}};
  x.qd=this.pace();x.jobs=[];const ks=['hunt','send','find','calm'];for(let i=3;i>0;i--){const j=this.r(i+1);[ks[i],ks[j]]=[ks[j],ks[i]]}if(!x.aegir29&&this.on('chaos')&&!this.quests.some(j=>j.k==='chaos')&&(this.ca.n>0||this.ca.nx-this.hx()<=(this.ftkround?this.chaosRule.every[this.hard]:3)||this.R()<.4))ks.unshift('chaos');for(const k of ks){if(x.jobs.length>=2)break;const j=mk[k]();if(j){x.jobs.push({...j,from:x.n});if(x.aegir29){const i=l.findIndex(q=>q.i===j.cell);if(i>=0)l.splice(i,1)}}}}
 cost(g,x){return this.quote(PR[GEAR[g].r],this.market().pct,Math.round((x?.rate||1)*100))}
 resale(g){return Math.round(PR[GEAR[g].r]*35/100)} hopeCost(){return this.price(HOPEC+HOPEM*this.hopeN)} inn(x){return x&&x.ship?0:this.price(INN)}
 /* 到店干员本人付费、本人领取 */
 mayUse(m,o){return o===m}
 smith(m){return this.team.some(o=>this.fx(o,'smith')&&this.close(o,m))} upc(u,m){return this.quote(UPC[u],this.market().pct,this.smith(m)?70:100)} mendc(n,m){return this.smith(m)?0:this.price(6)*n}
 icost(k,x){return this.quote(ITEMS[k].c,this.ftkround?this.market().pct:(this.pace()-1)*3,Math.round((x?.rate||1)*100))}
 async town(m,x,reopen=false){const T=x.t==='town'&&!x.station,C=this.map.cells;if(x.station&&!(x.port&&this.on('ship')))return;if(T)x.port=this.land.port.has(m.cell)?1:0;
  // 原地打开沿用本次进城的货架、委托和任务结算。起点直接掷骰时仍可正常初始化。
  if(!reopen||!x.goods||!x.stock){
   if(x.t!=='shop'&&!x.station)this.stock(x);if(T)this.staff(x);if(T)this.offer(m,x)
  }
  if(this.isJY&&!reopen)await this.jyVisit(m,x);
  if(!reopen&&T&&!x.ship){this.sx.town++;const st=this.step;if(!x.sg&&st.delivery&&st.at(this)===m.cell&&C[m.cell].x===x)await found11(this,st.delivery,m.cell)}await this.ev('enter',{m,x});
  let bought20=false;
  for(let n=0;n<120;n++){const a=await this.ask(m,'town',bought20&&this.supplyBot20(m)?{x,bought20}:{x});if(a.act==='leave')break;
   if(this.jyL&&a.act==='jyDeskL'&&this.q(m).x===x&&this.jyInShopL(m)){await this.jyWorkshopL(m);continue}
   if(this.jy3&&a.act==='jyTown3'&&this.q(m).x===x&&this.jyTownKey3(m)){await this.jyTown3(m,true);continue}
   let g,c;const by=this.team[a.by??m.i]||m;if(!this.close(by,m)||!this.mayUse(m,by))continue;if(x.station&&!['boat','hullfix'].includes(a.act))continue;const service=await this.town2(m,x,a,by);
   if(service==='end'){await this.ev('exit',{m,x});return 'end'}
   if(service)continue;
   if(a.act==='order9'){if(T&&await this.orderWeapon9(m,x,a.g))bought20=true;continue}
   if(a.act==='heal'&&(T||x.t==='village')&&by.coin>=this.inn(x)){const gain=this.restGain(m);if(!gain.heal&&!gain.focus&&!gain.frost)continue;m.coin-=this.inn(x);this.restOne(m);await this.ev('buy',{m,x,heal:1});await this.ev('exit',{m,x});return 'end'}
   else if(a.act==='cure'&&(T||x.t==='village')&&this.team[a.who]===m&&by.coin>=(c=this.price(8))&&Object.keys(this.team[a.who].ail).length){by.coin-=c;await this.cure(this.team[a.who],Object.keys(AIL));await this.ev('buy',{m,x,cure:1})}
   else if(a.act==='kit'&&ITEMS[a.k]&&x.goods?.[a.k]>0&&by.coin>=(c=this.icost(a.k,x))&&this.cnt(by)<this.cap()){by.coin-=c;x.goods[a.k]--;by.pk[a.k]=(by.pk[a.k]||0)+1;await this.ev('buy',{m,x,kit:a.k,by})}
   else if(a.act==='drop'&&ITEMS[a.k]&&this.has(by,a.k)){this.take(by,a.k);by.coin+=Math.floor(ITEMS[a.k].c*.4);await this.ev('buy',{m,x,sold:a.k,by})}
   else if(a.act==='hope'&&T&&!this.on('life')&&by.coin>=(c=this.hopeCost())&&this.hope<9){by.coin-=c;this.hopeN++;this.hope++;await this.ev('buy',{m,x,hope:1})}
   else if(a.act==='buy'&&x.stock&&x.stock[a.i]&&by.coin>=(c=this.cost(x.stock[a.i],x))){g=x.stock[a.i];by.coin-=c;x.stock[a.i]=null;bought20=true;this.give(by,g);const to=[by.eq.w,...by.eq.r].includes(g)?by:null;await this.ev('buy',{m,x,g,to})}
   else if(a.act==='redo'&&T&&by.coin>=(c=this.price(6+4*(x.rd||0)))){if(!this.redo(x,true)){x.noGearTurn=this.tn;await this.ev('dryMarket',{m,x});continue}
    by.coin-=c;x.rd=(x.rd||0)+1;await this.ev('buy',{m,x,redo:1})}
   else if(a.act==='sell'&&m.bag.includes(a.g)){m.bag.splice(m.bag.indexOf(a.g),1);delete this.rot[a.g];by.coin+=this.resale(a.g);await this.ev('buy',{m,x,sell:a.g})}
   else if(a.act==='mend'&&T&&x.w>=4){const l=[...m.eq.r,...m.bag].filter(g=>this.rot[g]);c=this.mendc(l.length,m);if(!l.length||by.coin<c)continue;by.coin-=c;for(const g of l)delete this.rot[g];this.fresh();await this.ev('buy',{m,x,mend:l.length})}
   else if(a.act==='up'&&a.who===m.i&&T&&x.w>=4){const o=this.team[a.who],w=o.eq.w,u=GEAR[w].up||0;c=u<3?this.upc(u,m):0;if(u<3&&!GEAR[w].spare&&by.coin>=c){by.coin-=c;this.dirty(o,()=>o.eq.w=w.replace(/\+\d$/,'')+'+'+(u+1));await this.ev('buy',{m,x,up:o.eq.w,to:o})}}
   else if(a.act==='fuse'&&T&&x.w>=4&&a.l.length===3&&new Set(a.l).size===3&&a.l.every(k=>m.bag.includes(k)&&GEAR[k].k==='r')){const r=Math.min(4,Math.round(a.l.reduce((s,k)=>s+GEAR[k].r,0)/3)+1);
    g=this.gear(r,o=>o.k==='r');
    if(g)for(const k of a.l){m.bag.splice(m.bag.indexOf(k),1);delete this.rot[k]}
    if(g){m.bag.push(g);await this.ev('buy',{m,x,fuse:g})}}
   else if(a.act==='job'&&x.jobs&&x.jobs[a.i]&&this.quests.length<3){const j=x.jobs[a.i],q=C[j.cell];x.jobs.splice(a.i,1);if(j.k==='hunt'||j.k==='find'||j.k==='chaos'){if(q.x||this.tentAt(q.i))continue;q.x=j.k!=='find'?{t:'foe',foes:j.foes,elite:1,job:1,...(j.k==='chaos'?{aco:1}:{})}:{t:'lost'};q.seen=true}this.quests.push(j);await this.ev('took',{m,j})}}
  await this.ev('exit',{m,x});}
 /* 电脑队友跟着进城：自己掏钱补一个急救包、治一下伤病 */
 tidy(o,x){this.tidy2(o,x);if((x.t==='town'||x.t==='village')&&Object.keys(o.ail).length&&o.coin>=this.price(8)+4){o.coin-=this.price(8);this.dirty(o,()=>{o.ail={}});this.note(o,'治愈了自身伤病')}if(!this.has(o,'med')&&x.goods&&x.goods.med>0&&o.coin>=this.icost('med',x)&&this.cnt(o)<this.cap()){o.coin-=this.icost('med',x);x.goods.med--;o.pk.med=1;this.note(o,'购入了外勤急救包')}}
 async deliver(m,q){for(const j of [...this.quests])if(j.cell===q.i&&(j.k==='send'||j.k==='find')){this.quests.splice(this.quests.indexOf(j),1);if(j.k==='find')q.x=null;await this.prize(j,this.near(q.i,3),m)}}
 async prize(j,who,m){const rw=j.rw;who=who.filter(o=>!o.dead);m=m&&!m.dead?m:who[0]||this.lead();if(rw.hope)this.life(rw.hope);if(rw.calm)await this.calmc(rw.calm,'job');const c=rw.coin?this.split(who,rw.coin):null;for(const k of rw.items||[])this.add(m,k);const xp=this.exp(who,this.ftkround?tier29(FTK29.award,this.tier29()):j.k==='hunt'||j.k==='calm'?14+this.pace()*4:10+this.pace()*3);await this.ev('prize',{j,rw,c,m,xp,who,see:1});if(rw.relic)await this.share(who,[this.gear(rw.relic,g=>g.k==='r')]);await this.level(who)}

 /* ---------- 战斗 ---------- */
 live(){return this.B?this.B.foes.filter(this.B.garden2?jyTarget2:f=>f.hp>0):[]} up(){return this.B.team.filter(this.B.garden2?jyUp2:t=>!t.down)} hpr(t){return t.hp/(t.foe?t.max:this.maxhp(t.m))} low(){return this.up().sort((a,b)=>this.hpr(a)-this.hpr(b))[0]} mad(){return this.live().sort((a,b)=>(a.d.boss?1:0)-(b.d.boss?1:0)||b.atk-a.atk)[0]}
 once(t,k){if(t.did[k])return false;t.did[k]=1;return true}
 async hook(t,n,...a){let any=false;for(const s of this.src(t.m)){const h=s.on&&s.on[n];if(!h)continue;if(n!=='die'&&n!=='win'&&!this.up().length)break;const r=await h(this,t,...a);if(r){any=true;if(GEAR_[s.key])await this.ev('proc',{t,g:s.key});if(n==='die')return true}}return any}
 async put(u,k,n,by){if(!u||(u.foe?u.hp<=0:u.down)||!(n>0))return;const s=u.s,A=by&&!by.foe;{const r=await this.ward(u,k,n,by);if(!r)return;[k,n]=r}
  if(k==='frost9'){s.burn=0;s.keep=0}if(k==='burn'){s.frost9=0}
  if(k==='burn'||k==='bleed'){if(A)n+=this.fx(by.m,k);n=Math.round(n*(A?1+(by.m.lv-1)*.2:1+(this.B?this.B.lv:1)*.07));s[k]=Math.min(99,s[k]+n);if(k==='burn'&&A){if(this.fx(by.m,'keep'))s.keep=1;s.bp=Math.max(s.bp||0,this.fx(by.m,'burnp'));s.by=by}if(k==='bleed'&&A&&this.fx(by.m,'bkeep'))s.keepB=1}
  else{if(A&&k!=='mark')n+=this.fx(by.m,'dur');if(k==='chill'&&s.chill>0&&!s.frz)k='frz',n=1+(A?this.fx(by.m,'dur'):0);if((k==='frz'||k==='stun')&&(!s.wet&&(u.imm>0||u.d&&u.foe&&u.d.boss))&&!(k==='frz'&&u.foe&&u.d.boss&&A&&(u.iced||0)<this.fx(by.m,'icy')&&(u.iced=(u.iced||0)+1))){k='weak';n=1}s[k]=k==='mark'&&s[k]>0?Math.min(s[k],n):Math.max(s[k]||0,n);if(u.foe&&(k==='frz'||k==='stun')){
    u.it=null;
    if(u.j2?.air&&(jyMoon2(u.k)||u.k==='jyBa')){u.j2.air=false;await this.jyNews2(u,'落地','fall')}
   }}
  await this.ev('st',{u,k,n});if(A&&(k==='chill'||k==='frz')){const c=this.fx(by.m,'cold2');if(c)await this.put(u,'burn',c,by)}}
 async sh(t,n,by,x){if(t.down||!(n>0))return;n=Math.round(n*(1+(this.fx(t.m,'shp')+(by&&by!==t?this.fx(by.m,'shp'):0))/100));t.sh+=n;await this.ev('shield',{t,n});if(!x&&this.fx(t.m,'shteam'))for(const o of this.up())if(o!==t)await this.sh(o,n*this.fx(t.m,'shteam')/100,t,1)}
 // 新开局的直接治疗每名目标多回 5 点。放在比例和上限结算后，装备不再放大这 5 点。
 get party27(){return this.un.includes('party27')}
 get loreRate27(){return this.party27?DIFF[this.hard].lore27:1}
 // 存档和联机校验仍用基础值。途中与结算共用同一个累计数，零头跨奖励保留。
 loreTotal27(how,base=this.lore){
  const end=how?(Math.min(this.pace(),DAYS)>>1)+(how==='win'?8:0)+(this.lv>>1):0;
  return Math.floor(((base|0)+end)*this.loreRate27)
 }
 loreGain27(n,before=false){
  const base=this.lore-(before?0:n);
  return this.loreTotal27(null,base+n)-this.loreTotal27(null,base)
 }
 get tale26(){return this.un.includes('tale26')}
 get brew25(){return this.un.includes('brew25')}
 morePool25(){return this.brew25?[...IMORE,...BREW25]:IMORE}
 supplyPool25(){return this.brew25?[...supply11,'rum25']:supply11}
 rarePool25(){return this.brew25?[...rare11,'wine25']:rare11}
 get balance24(){return this.un.includes('balance24')}
 skillMove(m,fresh=this.balance24){
  if(fresh&&m&&!m.plus?.wander9&&ACTIVE24[m.d?.sub])return ACTIVE24[m.d.sub];
  return SUBS[m.d.sub].skill
 }
 burnDmg24(u,by){
  const s=u.s;
  let mul=1+(s.bp||0)/100;
  if(this.balance24&&u.foe&&by&&!by.foe&&by.m?.d?.sub==='pyro'&&!by.m.plus?.wander9)mul*=1+this.atk(by.m)*.04;
  return Math.max(1,Math.round(s.burn*mul))
 }
 get comfort23(){return this.un.includes('comfort23')}
 townHere23(m){
  if(!this.comfort23||this.practice||this.over||m.dead)return null;
  const x=this.place(m);
  return !x?.sg&&(x?.t==='town'||x?.t==='village')?x:null
 }
 get pyro22(){return this.un.includes('pyro22')}
 get support21(){return this.un.includes('support21')}
 // 仅处理原本必须全中的支援招式。职业技能和已按命中格数结算的招式沿用原规则。
 canPartial21(m,v){
  return !!(this.support21&&m?.d?.cls==='bar'&&!m.plus?.wander9&&v?.s>1&&(v.book9||v.foc)&&['ally','team','self'].includes(v.t))
 }
 get relief17(){return this.un.includes('relief17')}
 aid17(m){return this.relief17&&m?.d?.cls==='bar'&&!m.plus?.wander9?5:0}
 direct17(m,kind){return kind==='single'||kind==='group'?this.aid17(m):0}
 // 道具在 use() 中按器皿结算。这里处理战斗技能、被动和转移治疗。
 healValue(t,n,by,q,kind){
  const bonus=this.fx(by.m,'heal')+(by!==t?this.fx(t.m,'heal')*.5:0);
  const scale=q===2||kind==='regen'?1:1+Math.max(-100,Math.min(45,bonus))/100;
  const cap=({single:.18,group:.09,anthem:.15,hit:.04,regen:.05})[kind]||1;
  const base=Math.max(0,Math.min(this.maxhp(t.m)*cap,n*scale));
  return base>0?base+this.direct17(by.m,kind):base
 }
 aidBase(t,mv,frac){
  if(!frac)return 0;
  const m=t.m;
  if(mv.t==='heal')return this.atk(m)*.62*(.25+.75*frac)*(1+this.fx(m,'skp')/100);
  const atk=this.atk(m)*(1+this.fx(m,'art')/100);
  return atk*(mv.hme?mv.hme*frac:(mv.hl||mv.hlt||0)*(.25+.75*frac))
 }
 aidPreview(t,u,mv,frac){
  const kind=mv.t==='heal'?'anthem':mv.hme?'hit':mv.hl?'single':'group';
  return Math.round(this.healValue(u,this.aidBase(t,mv,frac),t,0,kind))
 }
 async hl(t,n,by,q,kind,first17=0,ratio21=1){
  if(!t||t.down||!(n>0))return 0;
  const F=k=>this.fx(by.m,k);
  n=this.healValue(t,n,by,q,kind)+first17;
  if(ratio21<1&&n>0)n=Math.max(1,Math.round(n*ratio21)); // 职业额外回复也按亮格折算
  // 单次行动内的治疗和追加治疗共用每个目标的上限。吸血、保命、药品单独结算。
  const totals=by.aidTotals,limit=totals&&(kind||q===2||by!==t||by.m.d.cls==='bar'||by.m.d.sub==='herbal');
  // 每个目标的合计上限只给直接治疗增加一次余量，转移和被动不单独追加。
  if(limit)n=Math.min(n,Math.max(0,Math.round(this.maxhp(t.m)*.21)+this.direct17(by.m,kind)+first17-(totals.get(t)||0)));
  const h=this.heal(t.m,n);by.m.healed+=h;
  if(limit)totals.set(t,(totals.get(t)||0)+h);
  if(!q&&F('clean'))for(const k of BAD)t.s[k]=0;
  if(by!==t&&(h>0||this.balance24&&!q&&n>0)&&F('oil'))t.nx=Math.max(t.nx||0,F('oil'));
  if(h>0||!q)await this.ev('heal',{m:t.m,h,t});
  if(q!==2&&F('over')){const x=Math.min(n-h,this.maxhp(t.m)*.4-t.sh);if(x>=1)await this.sh(t,x,by,1)}
  if(!q&&h>0){
   if(by!==t&&F('healme'))await this.hl(by,h*F('healme')/100,by,2);
   if(kind==='single'&&F('halo')){
    const o=this.up().filter(o=>o!==t&&this.hpr(o)<1).sort((a,b)=>this.hpr(a)-this.hpr(b))[0];
    if(o)await this.hl(o,h*F('halo')/100,by,2)
   }
  }
  return h
 }
 badN(f){let n=0;for(const k of BAD)if(f.s[k]>0)n++;return n} sumUp(k){return this.up().reduce((a,o)=>a+this.fx(o.m,k),0)}
 /* 灼燃多烧一次，层数不变 */
 async sear(f,t){const s=f.s;if(!(s.burn>0)||f.hp<=0)return;const d=this.burnDmg24(f,t);s.by=t;await this.hurt(f,d,{burn:1});if(this.fx(t.m,'sip'))await this.hl(t,d*this.fx(t.m,'sip')/100,t,1)}
 /* 给全队加伤害。q 是顺带触发的，画面上不单独停下来放 */
 async inspire(t,v,n,q,ratio21=1){v=Math.round((v*(1+this.fx(t.m,'cheerp')/100)+this.fx(t.m,'cheerf'))*ratio21);for(const o of this.up())this.buff(o,v,n);await this.ev('cheer',{t,v,n,small:q});await this.hook(t,'cheer',v);return v}
 async calm(t){for(const o of this.up())this.san(o.m,1);await this.ev('calm',{t})}
 ace(t){return this.up().filter(o=>o!==t).sort((a,b)=>this.atk(b.m)-this.atk(a.m)||a.m.i-b.m.i)[0]}
 again(t){if(t.agn===this.B.round)return false;t.agn=this.B.round;t.extra=1;return true}
 async gsp(t,n){if(t.m.plus?.wander9)return;const mx=6+this.fx(t.m,'spm'),a=t.sp;t.sp=Math.max(0,Math.min(mx,t.sp+n));if(t.sp!==a)await this.ev('sp',{t,n:t.sp-a})}
 buff(t,v,n){const o=t.bf.find(b=>b.n===n);if(o&&n>9)o.v+=v;else if(o)o.v=Math.max(o.v,v);else t.bf.push({v,n})}
 async back(t,f,n){await this.ev('back',{t,f});await this.hurt(f,n,{by:t,small:1})}
 pctOf(t,f,c){let p=this.fx(t.m,'pct')+(t.pup||0)+(c.nx||0);for(const b of t.bf)p+=b.v;const bn=this.badN(f);for(const o of this.up()){p+=this.fx(o.m,'aura');if(bn)p+=this.fx(o.m,'badp')*bn+this.fx(o.m,'badt');if(c.focus)p+=this.fx(o.m,'sanp')*c.focus;if(c.all&&!c.chase)p+=this.fx(o.m,'allt')}if(this.wk(t.m,GEAR[t.m.eq.w].kd))p+=12;if(c.fl)p+=this.fx(t.m,'flipd')*c.fl;for(const s of this.src(t.m))if(s.on&&s.on.mod)p+=s.on.mod(this,t,f,c)||0;if(c.sk)p+=this.fx(t.m,'skp');if(c.chase)p+=this.fx(t.m,'chp');if(c.all)p+=(c.mv?.book9?0:25)+this.fx(t.m,'allp');
  const w=GEAR[t.m.eq.w],bane=w.st.bane9;
  if(bane&&(AFFINITY9[w.id9]||RELIC_FOE9)[1].split(' ').includes(f.k))p+=bane;return p+this.fx(t.m,c.ar?'art':'phy')}
 // 双防都按点结算。伤害先考虑命中格、暴击与招式倍率，每一段再独立扣除对应护甲。
 enemyArmor14(d,L=1){
  const scale=1+Math.max(0,L-1)*.05;
  return {def:Math.round((d.def||0)*scale),res:Math.round((d.res||0)*scale)}
 }
 defense14(u,art){
  if(u.foe){
   const n=art?u.res??u.d.res??0:u.def;
   return u.s.sun?Math.floor(n/2):n
  }
  return this.heroArmor14(u.m,u,art)
 }
 heroArmor14(m,t,art){
  const key=art?'teamRes13':'teamDef9',aura=t&&this.B?this.sumUp(key):this.fx(m,key);
  const buff=t?(art?t.s.resist9?t.resist9p:0:t.s.armor9?t.armor9p:0):0;
  return Math.max(0,Math.round(this.fx(m,art?'res':'def')+aura+buff+(t?.s.steel11?art?7:8:0)+(t?.s.rum25?12:0)))
 }
 // 角色面板与命中结算共用普通闪避率。队友干扰、魔像、格挡、替补演员各自独立判定。
 heroDodge15(m,t=null){
  const base=this.fx(m,'dodge'),stance=t?.evs||0,skill=t?.evx?.v||0,stealth=t?.eva>0?30:0;
  const opening=t&&this.B?.round===1&&this.fx(m,'counter')?25:0;
  const blocked=t?.s?.steel11?'steel11':t?.s?.ent>0?'ent':'';
  const total=base+stance+skill+stealth+opening+(t?.j2?.dodge||0);
  return {base,stance,skill,stealth,opening,total,blocked,rate:blocked?0:Math.min(80,Math.max(0,total))}
 }
 armorCost14(t,f,c){
  if(c.tr)return 0;
  const n=this.defense14(f,c.ar);
  if(c.ar)return Math.max(0,n-this.fx(t.m,'rpen'));
  const pct=Math.min(100,this.fx(t.m,'pierce')+(c.pi||0));
  return Math.max(0,Math.round(n*(1-pct/100)))
 }
 dmg(t,f,pow,c){
  if(!pow)return 0;
  let a=(this.atk(t.m)+(t.aup||0))*pow*(c.flat?1:c.k/c.n);
  if(t.j2)a*=t.j2.atk/100;
  a*=1+Math.max(-80,this.pctOf(t,f,c))/100;
  if(t.s.weak)a*=.7;
  if(t.s.chill)a*=.85;
  if(f.s.vul)a*=1.3;
  if(f.s.frost9)a*=1.25;
  if(c.crt)a*=1+(RULE.crit.dmg+this.fx(t.m,'critd'))/100;
  return Math.max(0,a-this.armorCost14(t,f,c))
 }
 async hurt(u,d,o={}){if(u.foe?u.hp<=0:u.down)return 0;
  const counted=!!(u.j2&&u.foe&&jySpecial2(u));
  if(this.B?.garden2){
   if(u.foe&&!jyTarget2(u))return 0;
   if(o.by)d*=this.jyRatio2(u,o.by,o.c);
   const gate=this.B.j5?.gate;
   if(gate?.cover&&!u.foe&&d>0&&o.by?.foe&&(o.by.d?.a||o.by.j2?.air||['jySlip','jyBa'].includes(o.by.k))){
    gate.cover=0;d*=.4;await this.jyNews2(u,'残垣 · 遮挡直击')
   }
   if(counted&&(d>0||o.c?.k)){d=jyHits2(o.c);if(u.j5?.prop8)u.j5.over=Math.max(0,d-u.hp)}
  }
  if(this.B?.jy&&d>0&&o.by&&!!o.by.foe!==!!u.foe){
   const impact=await this.jyImpact(u,d,o.by);
   if(!counted)d=impact
  }
  d=Math.max(0,Math.round(d));const A=o.by&&!o.by.foe;let bl=0,abs=0;if(!counted&&u.s.bleed>0&&!o.burn&&!o.noBleed&&!o.c?.repeatSlash&&d>0){bl=u.s.bleed;d+=bl}if(u.sh>0&&!o.burn){abs=Math.min(u.sh,d);u.sh-=abs;d-=abs}if(u.s.lotus11)d=Math.min(d,Math.max(0,u.hp-1));const h0=u.hp;u.hp=Math.max(0,u.hp-d);const real=h0-u.hp;if(A)o.by.m.dmg+=real;else if(o.burn&&u.s.by)u.s.by.m.dmg+=real;if(!u.foe)u.m.tank+=real+abs;await this.ev('hurt',{u,d,abs,bl,...o});
  if(this.B?.garden2)await this.jyAfter2(u,real,o);
  if(u.j3&&u.foe)await this.jyAfter3(u,real,o);
  if(this.B?.final3?.stop&&u.foe)await this.jyThorns6(this.B,u,real,o);
  if(u.j5)await this.jyAfter5(u,real,o,abs);
  if(A&&bl&&this.fx(o.by.m,'leech'))await this.hl(o.by,bl,o.by,1);if(!u.foe&&o.by&&o.by.foe&&(d>0||abs>0))await this.hook(u,'hurt',o.by,d,abs);if(!u.foe&&u.hp>0&&!u.down&&this.balance24&&!u.m.plus?.wander9&&u.m.d.cls==='war'&&this.hpr(u)<.5&&this.once(u,'war24')){await this.sh(u,Math.round(this.maxhp(u.m)*.15),u,1);await this.gsp(u,1)}if(!u.foe&&u.hp>0&&this.hpr(u)<.5&&!this.B.star){const s=this.up().find(t=>this.fx(t.m,'star'));if(s){this.B.star=1;for(const t of this.up())await this.hl(t,this.maxhp(t.m)*this.fx(s.m,'star')/100,s,1)}}if(u.hp<=0&&!(u.foe?u.gone:u.down))await this.fallen(u,o);return d}
 async fallen(u,o){if(u.j5&&await this.jyDefeat5(u,o))return;
  if(!u.foe){if(await this.hook(u,'die')){u.fell=1;await this.ev('revive',{u});return}const s=this.up().find(t=>t!==u&&this.fx(t.m,'save')&&!t.did.save);if(s){s.did.save=1;u.hp=Math.round(this.maxhp(u.m)*.30);u.fell=1;await this.ev('revive',{u,by:s});return}if(u.m.al&&!this.woe('crumble')&&!this.B.boss0){const k=u.m.al;this.dirty(u.m,()=>u.m.al=null);u.hp=Math.round(this.maxhp(u.m)*.5);u.fell=1;await this.ev('shatter',{u,k});return}u.down=true;u.s=S0();u.m.downs++;await this.ev('die',{u});return}
  if(u.j3&&await this.jyFallen3(u,o))return;
  if(this.B.garden2&&await this.jyFallen2(u,o))return;
  u.gone=1;for(const [m,n,k] of u.loot||[]){m.coin+=n;if(k)this.add(m,k)}if(u.loot&&this.on('thief'))await this.ev('back2',{u,l:u.loot});const by=o.by&&!o.by.foe?o.by:o.burn&&u.s.by&&!u.s.by.down?u.s.by:null;if(by)by.m.kills++;await this.ev('die',{u});if(this.jyF)await this.jyDrop8(u);if(this.B.garden2)await this.jyBanner2();if(u.s.burn>0&&this.up().some(t=>this.fx(t.m,'spread')))for(const f of this.live()){f.s.burn=Math.min(99,f.s.burn+u.s.burn);f.s.by=u.s.by;await this.ev('st',{u:f,k:'burn',n:u.s.burn})}
  for(const t of this.up())await this.hook(t,'fall',u);if(by&&!by.down)await this.hook(by,'kill',u,o.c);if(u.d.boom)for(const t of this.B.team)if(!t.down)await this.hurt(t,u.d.boom*this.atL(this.B.lv),{boom:1})}
 async hit(t,f,pow,c){if(f.hp<=0||t.down)return;
  if(f.j2){
   if(!jyTarget2(f))return;
   if(f.j3&&await this.jyFront3(f,t,c))return;
   if(f.j5&&await this.jyDodge5(f,t,c))return;
   if(f.k==='jyXi'&&!c.tr&&this.evasion9(f)>0&&this.R()*100<this.evasion9(f)){await this.ev('dodge',{u:f});return}
  }
  c.wasFrz=f.s.frz>0;c.wasCh=f.s.chill>0;c.wasBl=f.s.bleed>0;const d=await this.hurt(f,this.dmg(t,f,pow,c),{by:t,c,sk:c.sk,crit:c.all&&!c.chase,quick:c.multi,small:c.chase});
  if(f.hp>0){const x=this.fx(t.m,'exec');if(x&&!f.d.boss&&!(f.j2&&jySpecial2(f))&&f.hp/f.max<x/100){await this.ev('exec',{u:f});await this.hurt(f,f.hp+f.sh,{by:t,c})}const ho=this.fx(t.m,'hole');if(f.hp>0&&ho&&!(f.j2&&jySpecial2(f))&&!c.chase&&(c.wasFrz||c.wasCh)&&!f.d.boss&&!f.d.elite&&this.R()*100<ho){await this.ev('exec',{u:f,hole:1});await this.hurt(f,f.hp+f.sh,{by:t,c})}}
  if(f.hp>0&&!c.chase&&!c.sk){const w=GEAR[t.m.eq.w];for(const e of [w.e,c.mv&&c.mv.e,c.all&&!c.multi&&c.mv&&c.mv.a])for(const k in e||{})if(c.spn&&['stun','frz','reset','mark'].includes(k));else if(ST[k])await this.put(f,k,e[k],t);else if(k==='reset'||k==='greset')await this.reset(f,t);else if(k==='push')await this.push(f,f.d.boss?e[k]/2:e[k])}await this.hook(t,'hit',f,c,d)}
 async chase(t,f,pow){if(t.down||!f||f.hp<=0||t.chN>14)return;t.chN++;await this.ev('chase',{t,f});const A=this.fx(t.m,'chAll');await this.hit(t,f,pow,{flat:1,chase:1,k:1,n:1,ar:this.kind(t.m).ar,all:A?1:0});if(A&&f.hp>0&&this.R()<.4)await this.chase(t,f,pow)}
 unit(o){const t={m:o,cn:o.cn,sp:o.plus?.wander9?0:1+this.fx(o,'sp'),sh:Math.round(this.fx(o,'armor')*(1+this.fx(o,'shp')/100)),s:S0(),bf:[],did:{},echo:0,down:false,imm:0,chN:0,t:0,used:0,get hp(){return o.hp},set hp(v){o.hp=v}};return t}
 mkFoe(k,i,sc,sa,L=1){const d=this.foeD16(k),max=this.hpExtra29(Math.round(d.hp*sc));return {foe:1,k,i,d,cn:d.cn,max,hp:max,atk:d.atk*sa,lv:L,...this.enemyArmor14(d,L),sh:0,s:S0(),n:0,imm:0,ch:0,up:0,upN:0,it:null,t:0}}
 // 一星祸源尾战仅有一名精英。按参战者等级差小幅补强本体，避免整级提升伤害或连带强化随从。
 hpExtra29(hp){return this.extra29?Math.round(hp*(100+20*this.extra29)/100):hp}
 tuneEarlyBoss(F,q,who,L,den,elite,sg){
  if(!elite||!who.length)return;
  const x=q.x,solo=x?.t==='den'&&!x.cave&&x.lv===1&&den===x.fl?.length&&F.length===1&&F[0].d.elite;
  const f=solo?F[0]:sg&&L<=3&&F.find(o=>o.k===this.scourges[sg]?.f);
  if(!f)return;
  const lead=Math.min(3,who.reduce((s,o)=>s+o.lv,0)/who.length-L);
  if(lead<0)return;
  const scale=(this.hard===0?.5:1)*Math.min(who.length/3,1)*(solo?1:.5);
  f.hp=f.max=Math.round(f.max*(1+scale*.08*(lead+(solo?1:0))));
  f.atk*=1+scale*.02*lead;
 }
 /* 行动条：越快的越早再次轮到 */
 gap(u){const v=u.foe?u.d.spd:this.st(u.m,'spd')/5;return 2050/(v+13)*(u.s.chill?1.35:1)*(u.s.ent?1.25:1)*(u.s.slow9?1+u.slow9p/100:1)/(u.s.haste9?1+u.haste9p/100:1)/(u.j2?1+jySpeed2(u)/100:1)}
 push(u,v){
  if(u.foe?u.hp<=0:u.down)return;
  const B=this.B,active=u===B.cur,base=active?B.now+this.gap(u)+(u.shift||0):u.t;
  // 当前出手者的位移记在下一次行动上。其余人直接调整时间，推迟可跨过任意轮界。
  const next=Math.max(B.now,base+v),delta=next-base;
  if(!delta)return;
  const waiting=[...B.team,...B.foes].filter(o=>o!==u&&o!==B.cur&&(o.foe?o.hp>0:!o.down));
  const pos=t=>1+waiting.filter(o=>o.t<t).length;
  if(active)u.shift=(u.shift||0)+delta;else u.t=next;
  if(u.j5&&u.foe&&u.d.jx===70&&delta>0)u.hp=Math.max(1,u.hp-Math.ceil(.09*u.max));
  return this.ev('push',{u,v:delta,from:pos(base),to:pos(next),cross:Math.floor(next/RT)-Math.floor(base/RT)})
 }
 soon(n){const l=[...this.B.team,...this.B.foes].filter(u=>u.foe?u.hp>0:!u.down).map(u=>({u,t:u===this.B.cur?this.B.now:u.t,g:this.gap(u),shift:u===this.B.cur?u.shift||0:0})),o=[];while(o.length<n&&l.length){let b=l[0];for(const e of l)if(e.t<b.t)b=e;if(!o.length)b=l.find(e=>e.u===this.B.cur)||b;o.push(b.u);b.t+=b.g+b.shift;b.shift=0}return o}
 async fight(m,q,edge){const x=q.x,C=this.map.cells,boss=x.t==='boss';
  if(boss&&this.jy3)await this.ev('jyEntry3',{m,q,edge,see:1});
  let who=this.crew(q);const foes=[...x.foes],side=[],join=edge<=0&&!boss?this.joins(q):[],at=[];for(const o of join){at.push({x:C[o.j].x,from:foes.length,n:o.foes.length});foes.push(...o.foes);side.push(o.j)}if(edge<=0&&!boss&&!this.near16)for(const j of this.pull(q))if(foes.length+C[j].x.foes.length<=(q.hd<=NEW1?3:4)&&this.R()<(edge<0?.75:.5)*(q.hd<=NEW1?.5:1)){side.push(j);foes.push(...C[j].x.foes)}
  if(!boss&&foes.length<4&&this.woe('more'))foes.push(this.pick((this.pools[q.of]||POOL.yan).a));const win=await this.battle(m,q,{foes,who,boss,elite:x.elite||join.some(o=>o.all&&C[o.j].x.elite),zone:q.zone,edge,hp:join.length?foes.map((_,i)=>{const o=at.find(o=>i>=o.from&&i<o.from+o.n);return o?o.x.hp?.[i-o.from]:x.hp?.[i]}):x.hp,own:x.foes.length,side:side.length,field10:true,join:at});if(boss&&this.jy3){delete this._jyEntry3;delete this._jyTape3}
  if(!win&&boss&&this.jy6&&this.sx.jy.gates6.active){
   const a=this.sx.jy.gates6,key=a.active;this.jyHome6(a,m,q,false);
   await this.ev('jyLeave6',{m,q,key,text:JY_FLOOR6[key].lost,see:1})
  }
  if(!win||boss)return;who=who.filter(o=>!o.dead);if(m.dead)m=who[0]||this.lead();this.sx.win++;if(this.isJY&&foes.some(k=>k!=='jyBeast'))this.sx.jy.subdued++;if(q.i===this.map.tut.foe&&x.tut||side.some(i=>i===this.map.tut.foe&&C[i].x?.tut&&!join.some(o=>o.j===i&&!o.all)))await found11(this,'key',this.map.tut.foe);const ev=x.ev;q.x=null;if(x.beast)await this.beastDown(q,who);
  if(!this.near16)for(const j of side)C[j].x=null;
  /* 来援的整队打光了，那一格才算清掉；只来了一部分的，剩下的还在原地 */
  for(const o of join){const y=C[o.j].x;if(o.all){C[o.j].x=null;if(y.beast)await this.beastDown(C[o.j],who);const k=this.quests.find(j=>(j.k==='hunt'||j.k==='chaos')&&j.cell===o.j);if(k){this.quests.splice(this.quests.indexOf(k),1);await this.prize(k,who,m)}}else{y.foes=y.foes.slice(o.foes.length);if(y.hp)y.hp=y.hp.slice(o.foes.length)}}
  const jb=this.quests.find(j=>(j.k==='hunt'||j.k==='chaos')&&j.cell===q.i);if(jb&&!ev){this.quests.splice(this.quests.indexOf(jb),1);await this.prize(jb,who,m)}
  if(this.woe('chase')&&!q.sea&&this.R()<.3){const l=q.nb.filter(j=>C[j].go&&!C[j].x&&!C[j].neck&&!this.team.some(o=>o.cell===j));if(l.length){const j=this.pick(l);C[j].x=this.map.pack(C[j]);C[j].seen=true;await this.ev('tail',{cell:j})}}}
 // 每场只做一次装备检定。无加成野战的 32% 分为武器 10% 与藏品 22%。
 // 守军另有通关宝箱，因此每场只给 14% 的机会，不叠加精英保底。
 combatDrop10(who,{zone=0,side=0,elite=false,tutorial=false,guard=false}={}){
  const p=guard?.14:elite||tutorial?1:LOOT+Math.min(.18,side*.09)+(who.some(o=>this.fx(o,'more'))?.12:0);
  const roll=this.R();if(roll>=p)return null;
  const weapon=roll<p*10/32;
  const r=Math.min(4,1+zone+(!guard&&elite?1:0)+(this.R()<.16?1:0)-(zone&&this.R()<.35?1:0));
  if(weapon)return this.drop(r,who,true)||this.gear(r,o=>o.k==='r');
  return this.gear(r,o=>o.k==='r')||this.drop(r,who,true)
 }
 nightAtk(x){return this.night()?(x?.t==='foe'?1.10:1.06):1}
 async battle(m,q,{foes,who,boss,elite,den,zone,edge,hp,own,side,sg,kr,mul,field10,guard10,prize10,join=[]}){who=who.filter(o=>!o.dead);const crew=who.length>=3?1:who.length===2?.8:.6,L=this.ftkround&&kr?this.elv(q,{t:'kraken'}):this.elv(q),H=this.H,sc=this.hpL(L)*H.hp*(den?1.1:1)*(boss?H.boss*(1-this.den*H.den)*(.55+Math.min(3,who.length)*.15):crew)*(1+this.chaosRule.hp[this.hard]*this.ca.n/100)*(sg?RULE.scourge.hp[this.hard]:1)*(mul||1),sa=this.atL(L)*H.atk*(den?1:this.nightAtk(q.x))*(boss?H.ba*(1-this.den*H.den*.5):1)*(1+this.chaosRule.atk[this.hard]*this.ca.n/100)*(sg?RULE.scourge.atk[this.hard]:1)*(mul||1);this.B0={by:m,boss,foes};const xpn=this.xpOf(foes,L);
  const F=foes.map((k,i)=>this.mkFoe(k,i,sc,sa,L));this.tuneEarlyBoss(F,q,who,L,den,elite,sg);F.forEach(f=>{if(hp&&hp[f.i])f.hp=Math.min(f.max,hp[f.i])});const T=this.rank(who).map(o=>this.unit(o)),MC=this.mercIn(who,q);if(MC)T.push(MC);const B={kr:kr?1:0,sg,sea:!!q.sea,foes:F,team:T,boss,q,elite:!!elite,den,round:1,now:0,by:m,sc,sa,lv:L,edge,side,wx:den?null:this.wxAt(q)};this.B=B;if(this.isJY&&boss&&(!this.jy3||!(this.sx.jy.finale.route>1)))this.jyFormation(B);if(this.jy2)this.jyBattle2(B,hp);if(this.jy3&&boss)this.jyBattle3(B);
  if(this.jy5)this.jyInit5(B,hp);
  if(this.jy6)this.jyWarm6(B);
  for(const u of [...T,...F])u.t=this.gap(u)*(.3+this.R()*.35);
  if(B.j5)for(const u of T)u.t=Math.max(1,u.t+u.j5.first);
  if(edge>0)for(const f of F)f.t+=boss?45:88;if(edge<0){const c=T.find(t=>this.fx(t.m,'counter'));if(!c)for(const t of T)t.t+=62}if(this.woe('slow'))B.slow=this.pick(T),B.slow.t+=60;await this.ev('battle',{B});
  for(const t of T){if(t.sh)await this.ev('shield',{t,n:0});await this.hook(t,'start')}if(edge>0&&boss)await this.put(F[0],'weak',2,null);for(const f of F)if(!f.it)this.intent(f);
  if(B.j5)await this.jyOpening5(B);
  while(!this.done(B)){let u=null;for(const o of [...T,...F])if((o.foe?o.hp>0:!o.down)&&(!u||o.t<u.t))u=o;B.now=u.t;B.round=1+Math.floor(B.now/RT);B.cur=u;let able=!B.garden2||await this.jyClock2(B,u);if(B.j5)able=await this.jyClock5(B,u)&&able;if(B.jy)await this.jyRound(B);if(B.garden2&&this.done(B))break;await this.ev('order',{B,L:this.soon(9)});
   if(able&&await this.tick(u)){if(u.foe)await this.foeAct(B,u);else{let n=0;do{if(n)await this.ev('order',{B,L:this.soon(9)});u.extra=0;await this.opAct(B,u)}while(u.extra&&n++<2&&!u.down&&!this.done(B)&&!B.fled)}if(B.j5)await this.jyEnd5(u);this.end(u)}u.t=Math.max(B.now,B.now+this.gap(u)+(u.shift||0));u.shift=0;B.cur=null;if(u.foe&&u.hp>0&&!u.it&&!u.s.frz&&!u.s.stun)this.intent(u);if(B.fled||B.sunk||B.round>40)break}
  const win=!B.fled&&!B.sunk&&(!this.on('life')||T.some(t=>!t.down&&!t.m.merc))&&(kr?F.some(f=>f.hp<=0&&!f.ran):F.every(f=>f.hp<=0)),back=n=>{const x=q.x;if(x&&!den&&!kr&&!B.j5?.gate)x.hp=F.slice(0,own||F.length).map(f=>f.ran?0:Math.min(f.max,Math.round(Math.max(0,f.hp)+f.max*n)));for(const o of join)o.x.hp=o.x.foes.map((_,i)=>{const f=i<o.n&&F[o.from+i];return !f||f.ran?o.x.hp?.[i]:Math.min(f.max,Math.round(Math.max(0,f.hp)+f.max*n))})},LF=this.on('life'),dn=T.filter(t=>t.down&&!t.m.merc),bury=()=>{if(LF)for(const t of dn)this.fall(t.m,q)};await this.mercOut(T,den);
  if(B.j5&&win)await this.jyReward5(B);
  if(B.garden2)await this.jyScore2(B,win);
  if(B.final3)this.jyScore3(B,win);
  if(win){if(!LF)for(const t of dn){t.m.hp=Math.max(1,Math.round(this.maxhp(t.m)*.3));this.hope=Math.max(0,this.hope-1)}this.wins++;for(const t of T)if(!LF||!t.down)await this.hook(t,'win');const slain=F.filter(f=>!f.ran&&f.hp<=0),c=this.bounty(slain.length,L,zone,B)+(B.garden2?.bounty||0),al=who.filter(o=>!dn.some(t=>t.m===o)||!LF);
   const baseXp=this.xpOf(slain.map(f=>f.k),L),xp=this.exp(al,B.garden2?.xp?Math.round(baseXp*(1+B.garden2.xp/100)):baseXp);bury();
   // 分钱与装备仍是当前战斗的一部分，重连也需要从原战场继续。
   B.reward10=true;
   await this.ev('win',{B,xp,rv:LF?[]:dn.map(t=>t.m),fell:LF?dn.map(t=>t.m):[],coin:c});
   if(al.length&&slain.length){
    const owner=al.includes(this.cur)?this.cur:al.includes(m)?m:al[0];
    if(c)await this.distribute(owner,al,c,slain.length);
    if(kr)await this.krakEnd(F,al);
    else if(prize10)await prize10(al);
    else if(!boss&&(field10||guard10||!den&&!sg&&q.x?.t==='foe')){
     const item=this.combatDrop10(al,{zone,side,elite,tutorial:q.x?.tut,guard:guard10});
     if(item)await this.share(al,[item]);
     if(!guard10&&this.R()<.34+(elite?.3:0)){
      const k=this.item(),to=this.add(al.includes(m)?m:al[0],k);
      if(to)await this.ev('drop',{m:to,k})
     }
    }
   }
   this.B=null;await this.ev('battleClose10',{B});
   if(B.j5&&!boss&&al.length)await this.jySpoils5(al.includes(m)?m:al[0],B);
   if(boss){if(this.isJY)this.sx.jy.seal=1;if(this.jy3)this.sx.jy.finale.won=this.sx.jy.finale.route;if(this.ftkround)await this.level(al);this.over='win';return true}await this.level(al);return true}
  /* 先记实际留场阵容，再按原有撤离或战败规则结算。防止把妄躯和神火的剩余血量写回朔壳。 */
  if(B.final3?.id===5&&B.final3.phase===2){
   q.x.foes=F.map(f=>f.k);own=F.length
  }
  /* 脱离战斗：没有战利品，倒下的人留在原地 */
  if(B.sunk){if(!LF&&this.un.includes('near16'))for(const t of dn)t.m.hp=Math.max(1,Math.round(this.maxhp(t.m)*.25));bury();this.B=null;await this.ev('fled',{B,rv:[],fell:dn.map(t=>t.m),sunk:1});await this.wreck(m);if(LF)await this.relief(m);return false}
  if(B.fled){if(!LF)for(const t of dn){t.m.hp=Math.max(1,Math.round(this.maxhp(t.m)*.25));this.hope=Math.max(0,this.hope-1)}back(.15);this.B=null;bury();if(!den)for(const o of who)if(!o.dead&&o.cell===q.i&&o.prev!==undefined&&!q.sea)o.cell=o.prev;if(q.sea&&!kr&&this.boat){const p=m.prev;if(p!==undefined&&this.map.cells[p].sea&&this.boat.cell===q.i){for(const o of this.team)if(o.cell===q.i)o.cell=p;this.boat.cell=p}}await this.ev('fled',{B,rv:LF?[]:dn.map(t=>t.m),fell:LF?dn.map(t=>t.m):[]});return false}
  back(boss?.3:.25);this.B=null;const C=this.map.cells,h=this.map.towns.filter(i=>!C[i].x.aegir29&&!C[i].x.station&&!C[i].x.sg).sort((a,b)=>hexd(C[a],q)-hexd(C[b],q))[0];
  if(LF){
   bury();
   const wipe=!this.crewA.length,end=wipe&&this.hope<1;
   await this.ev('lose',{B,home:null,end,evac:wipe&&!end,fell:dn.map(t=>t.m)});
   if(wipe)await this.relief(m);
   return false
  }
  const end=this.hope<2;this.hope=Math.max(0,this.hope-2);if(end)this.over='lost';if(who.some(o=>this.q(o).sea))this.boat=null;for(const o of who){o.hp=Math.max(1,Math.round(this.maxhp(o)*.5));o.cell=h}await this.ev('lose',{B,home:h,end});return false}
 done(B){return (B.kr?B.foes.some(f=>f.hp<=0&&!f.ran):B.foes.every(f=>f.hp<=0))||B.team.every(t=>t.down||t.m.merc)||!!B.sunk}
 /* 生命与普通武器伤害按等级成长。旧档已选天赋仍参与计算，升级不再额外授予。 */
 async level(who){const l=[];for(const m of who)while(!m.dead&&m.lv<this.xpFloors.length&&m.xp>=this.xpFloors[m.lv]){const a=this.maxhp(m);m.lv++;m._s=null;l.push({m,l:m.lv,hp:this.maxhp(m)-a})}if(!l.length)return;for(const {m} of l){m.hp=this.maxhp(m);this.san(m,0)}
  await this.ev('level',{l});await this.ev('grew',{l});await this.ev('gear',{})}
 /* 轮到谁：先结算灼燃，再看能不能动 */
 async tick(u){const s=u.s;if(s.lotus11)s.lotus11=0;if(s.steel11)s.steel11--;if(s.rum25)s.rum25--;if(s.wine25)s.wine25--;if(s.mark>0&&!await this.doom(u))return false;if(!u.foe){u.used=0;u.swapped=0;s.taunt=Math.max(0,s.taunt-1);u.guard=0;u.prot=0;u.evs=0;u.tnk=0;if(u.evx&&--u.evx.n<=0)u.evx=null;u.chN=0;if(u.eva>0)u.eva--;for(const b of u.bf)b.n--;u.bf=u.bf.filter(b=>b.n>0)}if(s.burn>0){const by=s.by;const d=this.burnDmg24(u,by);await this.hurt(u,d,{burn:1});if(u.foe&&by&&!by.down&&this.fx(by.m,'sip'))await this.hl(by,d*this.fx(by.m,'sip')/100,by,1);if(!s.keep)s.burn=Math.floor(s.burn*.67);if(u.foe?u.hp<=0:u.down)return false}
  if(s.frz>0||s.stun>0){const k=s.frz>0?'frz':'stun';if(u.foe){const p=this.up().find(t=>this.fx(t.m,'puppet'));if(p){await this.hurt(u,u.max*(u.d.boss?.04:this.fx(p.m,'puppet')/100),{by:p,small:1});if(u.hp<=0)return false}}await this.ev('skip',{u,k});s[k]--;if(!s.frz&&!s.stun)u.imm=u.foe&&u.d.sg?3:2;this.end(u);return false}if(u.imm>0)u.imm--;return true}
 end(u){if(u.j3&&!u.foe){for(const k of ['lock','bless','block'])if(u.j3[k]>0)u.j3[k]--}const s=u.s;if(!s.keepB)s.bleed=Math.floor(s.bleed*.67);for(const k of ['chill','vul','sun','weak','wet','ent','frost9','slow9','haste9','expose9','armor9','resist9'])if(s[k]>0)s[k]--;if(u.upN>0&&--u.upN===0)u.up=0}
 // 战斗面板、实际投掷和电脑队友共用同一个单格命中口径。
 fragile(m){return !!(this.on('brittle')&&GEAR[m.eq.w]?.brk)}
 glassPenalty(w){return w.brk&&this.on('brittle')?w.profile9?.moves[0]?.penalty||0:0}
 // 易碎武器只有一次自然检定。攻击型职业技能保留原有格数，也不允许锁格。
 natural(m,mv){return !!(mv&&(mv.foc||mv.glass||this.fragile(m)&&!['self','ally','team','sup','heal'].includes(mv.t)))}
 moveChance(t,at,mv){
  const hostile=mv&&!['self','ally','team','sup','heal'].includes(mv.t);
  const blind=hostile&&t.s.blind>0?RULE.blind.p:0;
  return Math.max(0,Math.min(100,(mv?.fx?.sure?100:this.st(t.m,at))-(mv?.penalty||0)-blind));
 }
 critChance(m,f){
  return this.on('crit')?Math.max(0,Math.min(100,RULE.crit.base+this.fx(m,'crit')+RULE.crit.foc*f)):0;
 }
 rollAids(t,kd,f){
  const m=t.m,F=k=>this.fx(m,k);
  return {
   guaranteed:(t.cst||0)<F('sure')||t.sureN>0,
   call:!f&&(kd==='bow'||kd==='gun')?F('call'):0,
   lucky:F('lucky'),gold:F('gold')&&!t.did.gold,flip:F('flip'),
   enc:this.up().reduce((a,o)=>a+(o!==t?this.fx(o.m,'enc'):0),0)
  };
 }
 moves(m){return this.moves9(m)}
 weaponMoves(g,m,fresh=this.balance24){
  if(g.profile9)return this.arsenal9(g,m,fresh);
  const r=g.r,k=g.kd+r+(this.aid17(m)?'_bar':'');
  if(g.brk&&this.on('brittle'))return [{n:'碎晶一击',s:1,t:'one',p:1,tr:1,glass:1,penalty:this.glassPenalty(g),d:'单格自然检定，失手时碎裂'}];
 return (this.mvc=this.mvc||{})[k]||(this.mvc[k]=KIND[g.kd].mv.filter(v=>(!v.q||r>=v.q)&&(!v.mo||this.on(v.mo))).map(v=>this.aid17(m)&&(v.hl||v.hlt)?{...v,d:v.d+'，额外回复 5 点（至少命中 1 格）'}:v.sp&&this.on('line')?{...v,t:'spl',p:v.sp}:v))} skc(m){return m.plus?.wander9?0:Math.max(1,(this.balance24&&m.d.sub==='slash'?3:m.d.cost)-this.fx(m,'skc'))}
 // 战斗换装沿用个人背包、双手和替换槽规则，每次常规行动限一次。
 async swapGear(B,t,g,slot){
  const m=t.m;
  if(B!==this.B||B.cur!==t||t.down||m.dead||t.swapped||!B.team.includes(t)||typeof g!=='string'||
    !m.bag.includes(g)||!GEAR[g]||GEAR[g].spare||g===m.eq.w||!this.equip(m,g,slot))return false;
  t.swapped=1;t.sp=Math.min(t.sp,6+this.fx(m,'spm'));
  await this.ev('swapped',{m,t,g,see:1});return true
 }
 // 只处理本场倒地，还未结算为地图求救信标的正式队员。目标下标对应战斗站位。
 rescuable(B=this.B){
  if(!B||B!==this.B||this.over||B.fled||this.done(B))return [];
  return B.team.filter(u=>u.down&&!u.m.dead&&!u.m.merc&&this.team.includes(u.m))
 }
 canRescue(B,t,item=false){
  return !!(B&&B===this.B&&t&&B.cur===t&&B.team.includes(t)&&!t.down&&t.hp>0&&!t.m.dead&&!t.m.merc&&
   this.team.includes(t.m)&&!t.rescued&&(item?!t.used&&this.has(t.m,'rev'):this.on('life')&&this.hope>=1)&&
   this.rescuable(B).length)
 }
 async rescue(B,by,target,item=false){
  if(!this.canRescue(B,by,item))return false;
  const list=this.rescuable(B),u=item&&target===undefined?list[0]:Number.isInteger(target)&&B.team[target];
  if(!list.includes(u)||u.m===by.m)return false;
  // 检查通过后一次性结算，再通知界面。重复或过期指令不能扣掉第二份资源。
  if(item){if(!this.take(by.m,'rev'))return false;by.used=1}
  else{this.hope--;by.rescued=1}
  // 保留本场已触发的保命天赋、技力和理智，清空倒地前的姿态、异常和待结算加速。
  Object.assign(u,{down:false,fell:1,s:S0(),sh:0,bf:[],guard:0,prot:0,tnk:0,evs:0,evx:null,eva:0,
   imm:0,shift:0,extra:0,nx:0,sureN:0,rgn:0,echo:0});
  u.hp=Math.max(1,Math.round(this.maxhp(u.m)*(item?RULE.life.dose:RULE.life.hp)));
  u.t=B.now+this.gap(u)*(item?1:1-RULE.life.rush);
  await this.ev('revive',{u,by,pool:!item,item:item?'rev':undefined});
  return true
 }
 async opAct(B,t){
  t.rescued=0;if(B.jy||B.final3?.id===3)t.jyFlipped=0;
  if(t.j3)t.j3.take=0;
  t.aidTotals=new Map();
  try{return await this.resolveAct(B,t)}finally{delete t.aidTotals}
 }
 // 燃血诀的加成由施放者决定，每个目标只在首次结算时多回 5 点，不随持续回合数翻倍。
 async regen17(t){
  const rg=this.sumUp('regen')+(t.rgn>0?t.rg:0),first=t.rgn>0&&t.rg17||0;
  if(t.rgn>0)t.rgn--;
  if(first)delete t.rg17;
  if(rg&&this.hpr(t)<1)await this.hl(t,this.maxhp(t.m)*rg/100,t,1,'regen',first)
 }
 async resolveAct(B,t){const m=t.m,F=k=>this.fx(m,k);t.sp=m.plus?.wander9?0:Math.min(6+F('spm'),t.sp+1);await this.regen17(t);const dr=F('drn');if(dr&&t.hp>1){const n=Math.min(t.hp-1,Math.max(1,Math.round(this.maxhp(m)*dr/100)));t.hp-=n;await this.ev('drain2',{t,n})}await this.hook(t,'turn');if(this.done(B))return;if(t.s.conf>0)return this.confAct(t);let a;for(let n=0;;n++){a=n>20?{act:'guard'}:await this.ask(m,'combat',{B,t});
    if(B!==this.B||B.fled||t.down||m.dead||this.done(B))return;
    if(B.final3?.id===3&&a?.act==='jyFlip'){
     if(!t.jyFlipped){
      t.polarity^=1;t.jyFlipped=1;await this.ev('jyTurn',{B,t,see:1});
      await this.jyLift3(t,'转相',jyColumn3(B,t))
     }
     if(this.done(B))return;
     continue
    }
    if(B.final3?.id===3&&a?.act==='jyCut3'){
     if(Number.isInteger(a.target)&&B.team[a.target]&&await this.jyLift3(t,'破阵眼',a.target))return this.hook(t,'act',{});
     continue
    }
    if(B.jy&&a?.act==='jyFlip'){
     if(!t.jyFlipped){t.polarity^=1;t.jyFlipped=1;await this.ev('jyTurn',{B,t,see:1})}
     continue
    }
    if(B.garden2&&a?.act==='jySmash'){
     if(B.garden2.hp>0)return B.final3?.id===4?this.jyAncient3(t):this.jySmash2(t);
     continue
    }
    if(B.garden2&&a?.act==='jyPeel'){
     const target=Number.isInteger(a.target)&&B.team[a.target];
     if(target&&jyUp2(target)&&target.j2.paper)return this.jyPeel2(target,t);
     continue
    }
    if(a?.act==='revive'){if(await this.rescue(B,t,a.target))return;continue}
    if(!a||!['mv','skill','swap','use','flee','guard','stance'].includes(a.act))continue;
    if(a.act==='swap'){await this.swapGear(B,t,a.g,a.slot);continue}
    if(a.act==='mv'&&(!Number.isInteger(a.i)||!this.moves(m)[a.i]))continue;
    if(a.act==='stance'&&!Number.isInteger(a.i))continue;
    if(a.act==='use'){if(n<8)await this.use(m,a.k,t,a.target);if(B.fled||this.done(B))return;if(this.brew25&&t.s.conf>0)return this.confAct(t);continue}if(a.act==='flee'&&this.stuck(B,t))continue;if(a.act==='stance'&&!this.stances(m)[a.i])continue;if(a.act==='skill'&&t.sp<this.skc(m))continue;
    if(this.castBlock(m,a))continue;
    if(a.act==='mv'&&this.moves(m)[a.i]?.load9){
     delete t.spent9[m.eq.w];
     await this.ev('reloaded9',{t});await this.hook(t,'act',{});return
    }
    break}
  if(a.act==='flee'){const q=this.testB(t,'spd',3+Math.min(1,F('sneak')),a),ok=q.k>=(F('flee1')?1:2);if(ok)B.fled=1;await this.ev('flee',{t,q,ok});return}
  if(a.act==='guard'){t.guard=1;if(t.j3)t.j3.block=2;await this.ev('guard',{t});await this.sh(t,4+m.lv*1.6+this.st(m,'def'),t);await this.hook(t,'act',{});return}
  if(a.act==='stance')return this.stanceAct(t,this.stances(m)[a.i],a);
  const sk=a.act==='skill',K=this.kind(m),kd=GEAR[m.eq.w].kd,L=this.moves(m),mv=sk?this.skillMove(m):L[a.i]||L[0],at=sk?m.d.main:K.at,natural=this.natural(m,mv),f=natural?0:Math.max(0,Math.min(a.focus|0,m.san,mv.s)),atkm=!['self','ally','team','sup','heal'].includes(mv.t);m.san-=f;if(sk)t.sp-=this.skc(m);const ins=!natural&&t.s.shock>0&&a.ins&&m.san>0&&f<mv.s;if(ins)m.san--;const q=this.roll(this.moveChance(t,at,mv),mv.s,f,{sk:t.s.shock>0&&!ins});if(t.s.shock>0)t.s.shock--;if(atkm&&t.s.blind>0)t.s.blind--;
  // 限次记在本场干员身上，全空、换武器、倒地获救都不能刷新。
  if(mv.foc)t.focusUsed=1;
  if(mv.fx?.reload)(t.spent9??={})[m.eq.w]=true;
  /* 没亮的格子还有机会翻过来：3 是翻亮的 */
  const n0=q.k,P=v=>v>0&&this.R()*100<v;
  const aid=natural?{guaranteed:false}:this.rollAids(t,kd,f);
  const sure=aid.guaranteed||P(aid.call)||P(aid.lucky);
  if(!natural){t.cst=(t.cst||0)+1;t.sureN=0}
  if(sure)q.l=q.l.map(v=>v||3);
  if(aid.gold){
   this.once(t,'gold');
   const i=q.l.indexOf(0);
   if(i>=0)q.l[i]=3;
  }
  if(aid.flip||aid.enc)q.l=q.l.map(v=>v||(P(aid.flip)||P(aid.enc)?3:0));
  this.sum(q);
  const crt=atkm&&mv.p>0&&q.all&&P(this.critChance(m,f))?1:0;
  if(crt)q.crt=1;
  const live=()=>this.live(),team=mv.t==='team'||mv.t==='sup';let tg=mv.t==='ally'||mv.t==='heal'||team?null:B.foes[a.target];if(!tg||tg.hp<=0||B.garden2&&!jyTarget2(tg))tg=live().sort((x,y)=>x.hp-y.hp)[0];const al=mv.t==='ally'?(B.team[a.target]&&!B.team[a.target].down&&!B.team[a.target].j2?.held?B.team[a.target]:this.low()):null,self=team||['self','ally','echo','heal'].includes(mv.t),wide=mv.t==='all',c={crt,tr:this.on('pierce')&&!sk&&(mv.tr||q.all&&mv.a&&mv.a.tr||F('true'))?1:0,k:q.k,n:q.n,all:q.all,fl:q.k-n0,sk,mv:sk?null:mv,focus:f,ar:sk?mv.ar||0:mv.ar??K.ar,pi:mv.pi||0,wide,f:self?null:tg,nx:self?0:t.nx||0};if(!self)t.nx=0;
  const other=()=>live().filter(o=>o!==tg)[0],side=mv.t==='spl'?this.beside(tg):[],list=self?null:wide||mv.t==='rnd'?live():mv.t==='spl'?[tg,...side]:mv.t==='two'&&other()?[tg,other()]:[tg];t.lf=tg;t.nl=list?list.length:0;await this.ev('cast',{t,sk,q,tg:list,all:wide,self,mv,n:sk?m.d.sk:mv.n});await this.hook(t,'cast',q,c);if(q.all)for(const o of this.up())if(o!==t)await this.hook(o,'mate',t);const R0=1+(m.lv-1)*.16,frac=q.k/q.n,atk=()=>this.atk(m)*(1+F('art')/100);
  if(t.j2?.paper&&q.k&&atkm&&!sk){
   t.j2.paper=Math.max(0,t.j2.paper-3*q.k);
   if(!t.j2.paper)await this.jyNews2(t,'受符消散')
  }
  if(!q.k&&!self){await this.ev('miss',{t,u:tg});await this.fumble(t,f,sk)}
  else if(mv.book9)await this.bookAttack9(t,mv,q,c,list,al);
  else if(mv.slash24){const seen=new Set();await this.hit(t,tg,mv.p,{...c,flat:1});seen.add(tg);if(tg.hp>0)await this.put(tg,'bleed',2,t);for(let i=0;i<q.k;i++){const l=live();if(!l.length)break;const o=tg.hp>0?tg:l[0];await this.hit(t,o,.38,{...c,flat:1,multi:1,repeatSlash:seen.has(o)});seen.add(o)}}
  else if(mv.t==='spl'){await this.hit(t,tg,mv.p,{...c});for(const o of side)await this.hit(t,o,mv.p*RULE.line.spl,{...c,spn:1})}
  else if(mv.t==='one'||mv.t==='two'||wide){for(const o of list)await this.hit(t,o,mv.p,{...c})}
  else if(mv.t==='multi'||mv.t==='rnd'){const slash=sk&&m.d.sub==='slash'?new Set():null;for(let i=0;i<q.k;i++){const l=live();if(!l.length)break;const o=mv.t==='multi'?(tg.hp>0?tg:l[0]):this.pick(l);await this.hit(t,o,mv.p,{...c,flat:1,multi:1,repeatSlash:slash?.has(o)});slash?.add(o);if(sk&&m.d.sub==='trick'&&o.hp>0)await this.put(o,this.pick(['weak','vul','sun','chill']),2,t)}if(q.all&&!sk)for(const o of mv.t==='multi'?[tg]:live())for(const k in mv.a||{})if(ST[k])await this.put(o,k,mv.a[k],t)}
  else if(mv.foc&&q.k&&!q.all&&this.canPartial21(m,mv))await this.partial21(t,mv,q,al);
  else if(mv.foc){const n=q.all?mv.foc:0;if(n){for(const o of mv.t==='team'?this.up():[al])this.san(o.m,n);await this.ev('calm',{t,n,u:mv.t==='team'?null:al})}else await this.ev('miss',{t,u:t})}
  else if(mv.t==='team'){if(q.k){if(mv.up)await this.inspire(t,mv.up*q.k,2);if(mv.shd)for(const o of this.up())await this.sh(o,mv.shd*q.k*R0,t);if(mv.hlt)for(const o of this.up())await this.hl(o,this.aidBase(t,mv,frac),t,0,'group')}for(const o of this.up()){if(q.all&&mv.a.san&&!t.songUsed)this.san(o.m,1);const r=(q.all&&mv.a.rush||0)+(mv.rsh||0)*q.k;if(o!==t&&r)await this.push(o,-r)}if(q.all&&mv.a?.san)t.songUsed=1}
  else if(mv.t==='ally'){await this.hl(al,this.aidBase(t,mv,frac),t,0,'single');if(q.all)await this.sh(al,mv.a.sh*R0,t)}
  if(!sk&&mv.hme&&q.k&&!this.done(B)){const o=this.low();if(this.hpr(o)<1)await this.hl(o,this.aidBase(t,mv,frac),t,0,'hit')}
  if(mv.me){if(mv.me.sh&&q.k)await this.sh(t,mv.me.sh*q.k*R0,t);if(mv.me.eva)t.eva=Math.max(t.eva||0,1);if(mv.me.taunt){t.s.taunt=1;await this.ev('st',{u:t,k:'taunt',n:1});this.retarget(t)}if(q.all&&mv.a.weakAll)for(const o of live())await this.put(o,'weak',1,t)}
  if(!sk&&q.all&&mv.a&&mv.a.chase)await this.chase(t,tg.hp>0?tg:live()[0],mv.a.chase);
  if(sk)await this.skill(B,t,q,R0,frac);
  if(t.echo>0&&!(sk&&m.d.sub==='scholar')&&live().length){t.echo--;await this.ev('echoHit',{t});const p=.75*(1+F('echop')/100);for(const o of F('echoAll')?live():[tg&&tg.hp>0?tg:live()[0]])await this.hit(t,o,p*(F('echoAll')?.75:1),{flat:1,chase:1,k:1,n:1,ar:1,echo:1});await this.hook(t,'echo')}
  await this.hook(t,'act',c)}
 /* 各职业的技能里，除了打伤害以外的部分 */
 async skill(B,t,q,R0,frac){const m=t.m,k=m.d.sub,F=v=>this.fx(m,v),live=()=>this.live(),up=()=>this.up(),X=1+F('skp')/100,L=F('skl'),taunt=async()=>{t.s.taunt=1;await this.ev('st',{u:t,k:'taunt',n:1});this.retarget(t)};
  if(k==='scholar'){t.echo+=Math.max(1,q.k)+F('echo');await this.ev('echo',{t})}
  else if(k==='herbal'){for(const o of up()){await this.hl(o,this.aidBase(t,this.skillMove(m),frac),t,0,'anthem');await this.sh(o,(4+q.k*1.5)*R0*X,t)}if(q.k>=3)await this.inspire(t,15,2,1)}
  else if(k==='guard'){await this.sh(t,(5+q.k*2.5)*R0,t);await taunt()}
  else if(k==='pyro'&&q.k){for(const o of live())await this.put(o,'burn',2+(q.k>=3?1:0),t)}
  else if(k==='rover'){if(this.balance24&&q.k>=3)for(const o of live())await this.push(o,o.d.boss?10:20);if(q.all)for(const o of live())await this.put(o,'stun',1,t)}
  else if(k==='astro'&&q.k){if(q.k>=3){const top=this.mad();if(top){const prev=top.s.frz;await this.put(top,'frz',1,t);if(this.balance24&&!(top.s.frz>prev)&&top.hp>0){await this.put(top,'vul',2,t);if(top.hp>0)await this.hit(t,top,.65,{flat:1,chase:1,k:1,n:1,ar:1,sk:1})}}}for(const o of live())if(!o.s.frz)await this.put(o,'chill',2,t)}
  else if(k==='minst'){if(q.k)await this.inspire(t,9*q.k*X,3+L);for(const o of up())await this.sh(o,(3+q.k*1.4)*R0*(1+L*.5),t);if(q.all)for(const o of up())if(o!==t)await this.push(o,-26)}
  else if(k==='cantor'){t.hp=Math.max(1,t.hp-Math.round(this.maxhp(m)*(F('tideh')?.02:.05)));if(q.k){const v=await this.inspire(t,9*q.k*X*(F('ebb')&&this.hpr(t)<.5?1.5:1),3+L);if(F('tideh'))t.bf.push({v,n:3+L});for(const o of up()){o.rg=(1+q.k*.5)*(1+F('tidew')/100);o.rgn=3+L;if(this.aid17(m))o.rg17=this.aid17(m)}}}
  else if(k==='mourn'&&q.k){for(const o of live()){await this.put(o,'weak',2,t);if(q.k>=3)await this.put(o,'vul',2,t)}}
  else if(k==='volley'&&q.k){if(t.nl<2){const f=t.lf&&t.lf.hp>0?t.lf:live()[0];if(f)await this.hit(t,f,.8*X,{k:q.k,n:q.n,all:q.all,sk:1})}}
  else if(k==='stalk'){const f=t.lf&&t.lf.hp>0?t.lf:live()[0];if(f&&q.k){await this.ev('beast',{t,f});await this.hurt(f,this.atk(m)*.55*X,{by:t,small:1});if(f.hp>0)await this.put(f,'chill',2,t)}}
  else if(k==='scout'){if(q.all&&t.lf&&t.lf.hp>0)await this.put(t.lf,'stun',1,t)}
  else if(k==='trick'){if(q.all||F('impro')&&q.k>=4)this.again(t)}
  await this.hook(t,'skill',q)}
 /* 敌人的打算：回合开始就亮出来 */
 // 索敌只看当前公开状态，预告后锁定目标。嘲讽、护卫和原有前后排权重仍然有效。
 aim(f,pow=1,kind='atk'){
  const alive=this.up(),taunt=alive.find(t=>t.s.taunt>0);
  if(taunt||alive.length<2)return taunt||alive[0];
  const value=alive.map(t=>{
   const m=t.m,hp=t.hp+t.sh,damage=this.raw(f,t,pow),guard=t.s.mirror9||t.s.block9;
   const role=m.d.sub==='guard'?2.6:m.d.cls==='war'?1.35:m.d.cls==='rng'?.75:1;
   const back=kind==='spl'&&!t.prot?this.beside(t).reduce((a,o)=>a+Math.min(o.hp,this.raw(f,o,pow*RULE.line.spl)),0):0;
   const open=damage>0?1:.22,finish=damage>=hp?1.65:1;
   const score=role*(1+(1-this.hpr(t))*.45)*finish*(guard?.35:open)*(1+back/Math.max(1,f.atk));
   return {t,score,left:hp-(guard?0:damage),guard}
  });
  if(f.d.hunt)return value.sort((a,b)=>Number(!!a.guard)-Number(!!b.guard)||a.left-b.left)[0].t;
  let r=this.R()*value.reduce((a,o)=>a+o.score,0);
  for(const o of value)if((r-=o.score)<=0)return o.t;
  return alive[0]
 }
 retarget(t){for(const f of this.live())if(f.it&&f.it.tg)f.it.tg=t}
 // 精英的生命还会乘地牢、难度系数。屏障和治疗不能按巨额生命线性叠加。
 enemyWard14(f){return Math.max(1,Math.round(Math.min(f.max*.11,5+f.atk*.52)))}
 enemyHeal14(f,o){return Math.min(o.max-o.hp,Math.round(Math.min(o.max*.18,f.atk*1.25)))}
 healTarget14(f){
  let best=null,v=0;
  for(const o of this.live()){
   const heal=this.enemyHeal14(f,o);
   const score=heal*(this.hpr(o)<.35?1.5:1);
   if(heal>=Math.max(1,Math.min(o.max*.08,f.atk*.5))&&score>v){v=score;best=o}
  }
  return best
 }
 intent(f){
  const d=f.d,n=f.n,SP=this.on('line')&&(d.spl||d.spl0);
  let k='atk',pow=1;
  if(f.esc)k='flee';
  else if(d.charge&&f.ch)k='slam',pow=1.5;
  else if(d.charge&&(n+1)%(d.boss?3:4)===0)k='charge';
  else if(d.heal&&f.healed14!==n&&this.live().some(o=>this.hpr(o)<.65)&&this.healTarget14(f)&&this.R()<.60)k='heal';
  else if(d.buff&&n%3===1&&this.live().some(o=>o!==f&&!(o.upN>1)))k='buff';
  else if(d.guard&&n%3===2&&this.live().some(o=>o.sh<o.max*.07))k='guard';
  else if(SP)k='spl',pow=.95;
  else if(d.wide||d.spl)k='wide',pow=.7;
  else if(d.heavy&&n%2===1)k='heavy',pow=1.45;
  f.it={k,pow,tg:['atk','heavy','spl'].includes(k)?this.aim(f,pow,k):null};if(f.j2)this.jyIntent2(f);if(f.j3)this.jyIntent3(f);if(f.j5)this.jyIntent5(f)
 }
 est(f,target){
  const i=f.it;
  if(!i||!['atk','wide','slam','heavy','spl'].includes(i.k))return 0;
  const t=target||i.tg||this.up()[0];
  return t?Math.round(this.raw(f,t,i.pow)*(f.j5?this.jyRatio5(t,f):1)):0
 }
 raw(f,t,pow,q){
  const m=t.m;
  let a=f.atk*pow*(1+f.up/100);
  if(f.s.weak)a*=.7*(1-Math.min(40,this.sumUp('weakp'))/100);
  if(f.s.chill)a*=.8;
  if(f.s.burn>0)a*=1-Math.max(...this.up().map(o=>this.fx(o.m,'hot')))/100;
  if(t.s.vul)a*=1.3;
  if(t.s.frost9)a*=1.25;
  if(q)a*=q.k/q.n*(q.crt?1.25:q.all?1.15:1);
  if(f.d.pier&&this.on('pierce'))a*=.82;
  else a=Math.max(0,a-this.defense14(t,f.d.a));
  if(t.tnk)a*=1-t.tnk/100;
  a*=1-Math.min(60,this.fx(m,'tough')+this.sumUp('toughAll'))/100;
  if(this.fx(m,'crown')&&this.hpr(t)<.4||this.fx(m,'crown2')&&this.hpr(t)<.5)a*=.75;
  const d=t.guard?a*.5:a;
  // 防御结算后的直接攻击。小伤害保留，8～20 减 1，重击减 5%。预判和实际攻击共用。
  const value=!this.relief17||d<=7?d:d<=20?Math.max(7,d-1):d*.95;
  return this.extra29?value*(100+5*this.extra29)/100:value
 }
 async foeAct(B,f){f.n++;const d=f.d;if(f.s.conf>0)return this.confFoe(f);if(this.badN(f)>=3){const h=this.sumUp('hush');if(h&&this.R()*100<(d.boss?h*.43:h)){f.it=null;await this.ev('skip',{u:f,k:'hush'});return}}if(!f.it)this.intent(f);const i=f.it;f.it=null;let live=this.up();if(!live.length)return;if(i.k==='flee')return this.escape(f);
  if(f.j5&&await this.jyEnemy5(f,i))return;
  if(f.j3&&await this.jyEnemy3(f,i))return;
  if(B.garden2&&await this.jyEnemy2(f,i))return;
  if(!B.garden2&&(d.boss||d.sg&&f.k!=='krak'&&f.k!=='lily'||f.k==='lily'&&B.sg)&&f.hp<f.max/2&&!f.rage){f.rage=1;f.atk*=1.12;await this.ev('rage',{u:f});if(d.boss&&!B.jy&&this.live().length<3){for(let n=0;n<2;n++){const o=this.mkFoe('xdsnow',B.foes.length,B.sc/this.H.boss*1.5,B.sa,B.lv);o.t=B.now+40+n*20;this.intent(o);B.foes.push(o)}await this.ev('summon',{B})}return}
  if(i.k==='charge'){f.ch=1;await this.ev('charge',{u:f});return}
  if(i.k==='heal'){const o=this.healTarget14(f)||this.live().sort((a,b)=>this.hpr(a)-this.hpr(b))[0],h=this.enemyHeal14(f,o);f.healed14=f.n;o.hp+=h;await this.ev('foeHeal',{f,u:o,h});return}
  if(i.k==='buff'){for(const o of this.live()){o.up=25;o.upN=2}await this.ev('foeBuff',{f});return}
  if(i.k==='guard'){
   const n=this.enemyWard14(f),added=[];
   for(const o of this.live()){
    const amount=Math.max(0,Math.min(o===f?n:Math.round(n/2),Math.min(n*2,Math.round(o.max*.22))-o.sh));
    if(amount){o.sh+=amount;added.push([o,amount])}
   }
   await this.ev('foeGuard',{f,n,added});return
  }
  const all=i.k==='wide'||i.k==='slam',n=i.k==='slam'?4:3,mu=this.badN(f)?Math.min(26,this.sumUp('mute')+(f.s.weak?this.sumUp('mutew'):0)):0,SPL=i.k==='spl',q=this.roll((f.hit5||d.hit)+(i.k==='slam'?8:0)-mu-(f.s.blind>0?RULE.blind.p:0),n,0,{sk:f.s.shock>0});if(f.s.shock>0)f.s.shock--;if(f.s.blind>0)f.s.blind--;if(q.all&&this.on('crit')&&this.R()*100<RULE.crit.base)q.crt=1;let t=i.tg;if(!all&&(!t||t.down||t.j2?.held))t=this.aim(f,i.pow,i.k);if(i.k==='slam')f.ch=0;
  let pg=null;if(!all&&this.on('stance')){pg=this.beside(t).find(o=>o.prot&&!o.s.frz&&!o.s.stun);if(pg){await this.ev('cover',{t:pg,o:t,st:1});t=pg}}
  if(!all&&!pg){const g=live.find(o=>o!==t&&!o.s.frz&&!o.s.stun&&this.R()*100<this.fx(o.m,'block'));if(g){await this.ev('cover',{t:g,o:t});t=g}}
  const second=i.other&&(jyUp2(i.other)&&i.other!==t?i.other:live.find(o=>o!==t));
  const targets=all?live:SPL?[t,...this.beside(t).filter(o=>!t.prot)]:second?[t,second]:[t];
  await this.ev('cast',{t:f,sk:i.k==='slam'||!!(f.j2&&all&&jyBlade2(f.k)),q,tg:targets,all,n:i.title||(i.k==='slam'?'冲撞':i.k==='heavy'?'重击':SPL?'溅射':'')});if(!q.k){await this.ev('miss',{t:f,u:all?live[0]:t});return this.fumble(f,0)}for(const o of all||second?targets:[t])if(!o.down&&f.hp>0)await this.strike(f,o,q,i.pow);if(SPL)for(const o of this.beside(t))if(!o.down&&f.hp>0&&!t.prot)await this.strike(f,o,q,i.pow*RULE.line.spl);if(d.hull&&B.sea&&q.k>=2&&(i.k==='slam'||this.R()<.35))await this.hullHit(i.k==='slam'?2:1)}
 async strike(f,t,q,pow){const m=t.m;
  if(t.s.mirror9||t.s.block9){
   const key=t.s.mirror9?'mirror9':'block9';t.s[key]=0;
   await this.ev('parry',{u:t,full:1});
   if(key==='mirror9')await this.back(t,f,Math.max(1,Math.round(this.raw(f,t,pow,q)*t.mirror9p/100)));
   return
  }
  const dt=this.up().reduce((a,o)=>a+(o!==t?this.fx(o.m,'distract'):0),0);if(dt&&this.R()*100<Math.min(35,dt)){await this.ev('dodge',{u:t,by:this.up().find(o=>o!==t&&this.fx(o.m,'distract'))});return}
  if(t.echo>0&&this.R()*100<this.fx(m,'decoy')){t.echo--;await this.ev('dodge',{u:t,echo:1});return}
  if(this.fx(m,'steady')&&GEAR[m.eq.w].kd==='shield'&&this.R()*100<this.fx(m,'steady')){await this.ev('parry',{u:t,full:1});return}const us=this.fx(m,'understudy');if(us&&(t.und||0)<us){t.und=(t.und||0)+1;await this.ev('dodge',{u:t});await this.hook(t,'dodge',f);return}
  const dodge=this.heroDodge15(m,t);
  if(!dodge.blocked&&this.R()*100<dodge.rate){await this.ev('dodge',{u:t});await this.hook(t,'dodge',f);return}let a=this.raw(f,t,pow,q);const p=this.fx(m,'parry');if(a>0&&p&&this.R()*100<p){a*=.5;await this.ev('parry',{u:t})}const fi=this.fx(m,'first');if(a>0&&fi&&this.once(t,'first')){a*=1-Math.min(100,fi)/100;await this.ev('proc',{t,g:m.eq.r.find(g=>GEAR[g].st.first)||m.eq.w.replace(/\+\d$/,'')})}
  await this.hurt(t,a,{by:f,crit:q.all});if(t.down||f.hp<=0)return;
  if(f.j2)await this.jyStrike2(f,t);
  if(f.j5)await this.jyStrike5(f,t,q);
  if(this.fx(m,'reflect9')){await this.back(t,f,this.fx(m,'reflect9'));if(f.hp<=0)return}
  if(this.fx(m,'riposte9')&&this.R()*100<this.fx(m,'riposte9')){await this.back(t,f,Math.round(this.atk(m)*.5));if(f.hp<=0)return}
  const d=f.d;if(d.chill&&q.all)await this.put(t,'chill',2,f);if(d.burn&&q.k>=2)await this.put(t,'burn',d.burn,f);if(d.bleed&&q.k>=2)await this.put(t,'bleed',d.bleed,f);if(d.drain&&t.sp>0){t.sp--;await this.ev('drain',{u:t})}if(q.all&&d.tox&&this.R()<.28)await this.sick(m,d.tox);if(q.all&&(d.acid&&this.R()<.28||this.woe('acid')&&this.R()<.12))await this.corrode(m);await this.infect(f,t,q)}
}
