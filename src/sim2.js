/* 还原《为了吾王》深度机制的流程：时间轴与混沌、灾厄首领、生命池与墓碑、草药与器皿、异常、姿态、地牢、航海、奇观、城镇新服务。
   数值和开关在 rule.js，数据在 ftk.js；这里的方法都挂在 Game 上 */
const FEAT={night:'w_night',fair:'w_fair',hero:'w_hero',balloon:'w_ball',cursed:'w_curse'};
const DENUSE=['med','medx','tonic','anti','holy','warm','fix','panax','pearl','wort','gel11','silk11','soda11'];
Object.assign(Game.prototype,{
 // 联机整备仅在当前问题内有效。重放按同一条流水中的问题编号与座位校验。
 prepWindow28(what,d,n){
  if(!this.un.includes('prep28')||this.practice||!Number.isInteger(n)||n<0)return null;
  const den=what==='denNext'&&d.next!=='reward9';
  if(!den&&what!=='tent')return null;
  return {n,lead:d.m,cell:d.m.cell,den:den?this.sx.den9:null,who:den?d.who.slice():null,
   tent:den?null:d.tent,seq:this.team.map(()=>0)}
 },
 inPrep28(p,m){
  if(!p||!this.un.includes('prep28')||this.B||this.over||this.practice||this.asking17!==p.lead||
   !m||this.team[m.i]!==m||!m.human||this.bot17(m)||m.dead||m.cell!==p.cell||p.lead.cell!==p.cell)return false;
  if(p.who)return !!p.den&&this.sx.den9===p.den&&p.den.at===m.cell&&p.den.by===p.lead.i&&
   p.den.who.includes(m.i)&&p.who.includes(m);
  return !!p.tent&&this.cur===p.lead&&!this.q(m).sea&&this.tentAt(m.cell)===p.tent
 },
 prepReason28(p,m,k){
  if(!this.inPrep28(p,m))return '不在本次整备中';
  if(!DENUSE.includes(k))return '整备时只能使用整备药品';
  return this.cant(m,k)
 },
 async usePrep28(p,o,by){
  if(!p||o?.t!=='med28'||p.n!==o.n||!Number.isInteger(by)||o.m!==by||
   !this.team[by]||o.seq!==p.seq[by]||this.using28)return false;
  // 同一座位的重试只处理一次。药已转出时也不要在稍后收到同名药后再扣。
  p.seq[by]++;
  const m=this.team[by];
  if(this.prepReason28(p,m,o.k))return false;
  this.using28=true;
  try{return await this.use(m,o.k)}finally{this.using28=false}
 },
 /* ---------- 战位：line 里依次是左、中、右三个位置上的队员 ---------- */
 lineup(){const w=m=>(m.d.sub==='guard'?4:0)+(m.d.cls==='war'?2:m.d.cls==='rng'?-1:0)+m.d.vit/100,l=[...this.team].sort((a,b)=>w(b)-w(a)||a.i-b.i).map(m=>m.i);return l.length>3?[l[4],l[2],l[0],l[1],l[3],l[5]].filter(i=>i!==undefined):[l[1],l[0],l[2]].filter(i=>i!==undefined)},
 rank(who){return this.on('line')?this.line.map(i=>who.find(m=>m.i===i)).filter(Boolean):[...who]},
 swap(i,p){const L=this.line,a=L.indexOf(i);if(a<0||p<0||p>=L.length||a===p)return false;[L[a],L[p]]=[L[p],L[a]];return true},
 beside(u){if(!u||!this.on('line'))return [];const l=u.foe?this.B.foes:this.B.team,i=l.indexOf(u);return [l[i-1],l[i+1]].filter(o=>o&&(this.B.garden2?(o.foe?jyTarget2(o):jyUp2(o)):(o.foe?o.hp>0:!o.down)))},
 /* ---------- 时间轴：混沌、灾厄苏醒、夜市与嘉年华 ---------- */
 agenda(){const l=[];
  if(this.ftkround){
   const days=FTK29.days+EXTRA_DAYS+1;
   if(this.feat('night')){
    const lead=6-4*this.r(2);
    for(let r=DAY_ROUNDS;r<days*ROUNDS_PER_DAY;r+=ROUNDS_PER_DAY)
     l.push({k:'night',at:r-lead,to:r+NIGHT_ROUNDS})
   }
   if(this.feat('fair'))for(let d=4+this.r(2);d<=days;d+=5){
    const at=(d-1)*ROUNDS_PER_DAY;l.push({k:'fair',at,to:at+2*ROUNDS_PER_DAY+DAY_ROUNDS})
   }
   return l.sort((a,b)=>a.at-b.at||(a.k<b.k?-1:1))
  }
  if(this.feat('night')){
   const lead=6-4*this.r(2);
   for(let r=DAY_ROUNDS;r<4*(DAYS+EXTRA_DAYS);r+=ROUNDS_PER_DAY)
    l.push({k:'night',at:Math.floor((r-lead)/2),to:Math.ceil((r+NIGHT_ROUNDS)/2)})
  }
  if(this.feat('fair'))for(let d=4+this.r(2);d<=DAYS+EXTRA_DAYS;d+=5)l.push({k:'fair',at:(d-1)*2,to:(d-1)*2+5});return l.sort((a,b)=>a.at-b.at||(a.k<b.k?-1:1))},
 /* 节点保留日程索引 h，r 是对应的完整小队轮数。 */
 tline(n=14){
  const r=this.rounds(),o=[],tick=this.tickSpan(),add=(h,e)=>{if(h*tick>=r&&h*tick<=r+n)o.push({h,r:h*tick,...e})};
  if(this.on('chaos'))for(let h=this.ca.nx;h*tick<=r+n;h+=this.chaosRule.every[this.hard])add(h,{k:'chaos'});
  if(this.on('scourge')){for(const x of this.scgs())if(!x.up)add((x.at-1)*this.tickDay(),{k:'scg',x,cell:this.scgAt(x)})}
  else for(const x of this.woes())if(this.pace()<x.at)add((x.at-1)*this.tickDay(),{k:'woe',x});
  for(const e of this.sch)if(!e.x&&!e.done)add(e.at,{k:e.k,to:e.to});
  add(this.dead()*this.tickDay(),{k:'storm'});return o.sort((a,b)=>a.r-b.r)
 },
 life(n){const M=this.on('life')?RULE.life.max:99,a=this.hope;this.hope=Math.max(0,Math.min(M,a+n));return this.hope-a},
 /* 混沌：不能减的时候改成把下一次往后推 */
 async calmc(n,why){if(!this.on('chaos')||!(n>0))return;let d=0,cut=0;while(n-->0){if(this.ca.n>0){this.ca.n--;d++}else if(this.ca.nx-this.hx()<=this.chaosRule.every[this.hard]*1.5){const span=this.chaosRule.every[this.hard];
   // 无坍缩时，被动抑制只争取半个间隔。主动选择的抑制保留完整间隔。
   this.ca.nx+=this.ftkround&&['den','mq','sanctuary'].includes(why)?Math.ceil(span/2):span;cut++}}await this.ev('chaos',{d:-d,cut,why,see:1})},
 async chaosUp(n=1,why){if(!this.on('chaos'))return;const a=this.ca.n;this.ca.n=Math.min(RULE.chaos.full,a+n);await this.ev('chaos',{d:this.ca.n-a,why,see:1});if(this.ca.n>a){this.blot(this.ftkround?[2,4,6][this.hard]:RULE.chaos.tiles)}},
 /* 小队周围冒出混沌地块 */
 blot(n){const C=this.map.cells,T=this.crewA;if(!T.length)return;for(let k=0;k<n;k++){const m=this.pick(T),l=this.map.main.filter(q=>q.go&&!q.x&&!this.tentAt(q.i)&&!q.neck&&q.sub===undefined&&hexd(q,C[m.cell])<=5&&hexd(q,C[m.cell])>=2&&!this.team.some(o=>o.cell===q.i));if(l.length){const q=this.pick(l);q.x={t:'trap',k:'chaos',a:this.pick(Object.keys(CHT))};q.seen=true}}},
 around(m,a,b,f=()=>true){const c=this.map.cells[m.cell];return this.map.main.filter(q=>q.go&&!q.x&&!this.tentAt(q.i)&&!q.cl&&!q.neck&&!q.pl&&q.sub===undefined&&q.db>3&&hexd(q,c)>=a&&hexd(q,c)<=b&&f(q)&&!this.team.some(o=>o.cell===q.i))},
 scgs(){const C=this.map.cells;return this.map.haunts.map(i=>C[i].x).filter(x=>x&&x.t==='haunt')},
 scgAt(x){const C=this.map.cells;return this.map.haunts.find(i=>C[i].x===x)},
 slv(x){
  if(this.ftkround)return Math.max(2,Math.min(FTK29.cap,x.up&&x.lv?x.lv:2+Math.floor(this.rounds()/ROUNDS_PER_DAY)));
  return x.up&&x.lv?x.lv:Math.min(10,1+Math.ceil(this.pace()/PRESSURE_DAYS))},
 /* 每两轮结算坍缩、奇观和灾厄行动。 */
 async beat(){const h=this.hx(),C=this.map.cells,R=this.chaosRule;if(!h||this.over)return;
  if(this.on('chaos')){const pulse=h>=this.ca.nx;if(pulse){this.ca.nx=h+R.every[this.hard];await this.chaosUp(1,'time')}
   if(this.ca.n>=R.full&&(!this.ftkround||pulse)){const l=this.ftkround?[]:this.crewA.filter(m=>!this.tentAt(m.cell)).map(m=>[m,this.lash(m,R.lash)]);
    if(l.length)await this.ev('doom',{l,see:1});this.blot(2);if(this.R()<R.beast&&C.filter(q=>q.x&&q.x.beast).length<2){const f=this.around(this.lead(),3,6);if(f.length){const q=this.pick(f);q.x={t:'foe',foes:[this.isJY?'jyBeast':'beast'],elite:1,beast:1};q.seen=true;await this.ev('beastUp',{cell:q.i,see:1})}}}}
  for(const e of this.sch){if(!e.x&&!e.done&&h>=e.at&&h<e.to){const f=this.around(this.lead(),3,7),l=f.length?f:this.around(this.lead(),2,14);if(l.length){const q=this.pick(l);e.x=1;e.c=q.i;q.x={t:e.k,to:e.to,sd:-9,done:{}};q.seen=true;await this.ev('wonder',{k:e.k,cell:q.i,to:e.to,see:1})}}
   if(e.x&&!e.done&&h>=e.to){e.done=1;const q=C[e.c];if(q.x&&q.x.t===e.k)q.x=null}}
  if(this.on('scourge')){let up=this.scgs().filter(x=>x.up).length;if(!(h%this.tickDay()))for(const x of this.scgs()){if(x.up||this.pace()<x.at)continue;if(up>=RULE.scourge.most){x.at=this.pace()+1;continue}up++;x.lv=this.slv(x);x.up=1;x.s=0;const c=this.scgAt(x);C[c].seen=true;await this.ev('woe',{x,cell:c,see:1})}
   if(this.on('wander')&&(!this.ftkround||h%NIGHT_ROUNDS===0))for(const x of this.scgs())if(x.up&&!this.over)await this.roam(x)}},
 /* 灾厄离开鬼域：围城的走到最近的城边上，追猎的往小队这边来 */
 async roam(x){const S=this.scourges[x.w];if(S.m==='stay')return;const C=this.map.cells,W=RULE.wander,c=this.scgAt(x),q=C[c];let to=null,near=1;
  if(S.m==='siege'){if(x.tw!==undefined)return;const t=[...this.map.towns].filter(i=>!C[i].x.aegir29&&!C[i].x.ship&&!C[i].x.station&&!C[i].x.sg).sort((a,b)=>hexd(C[a],q)-hexd(C[b],q)||a-b)[0];if(t===undefined)return;to=t}
  else{const l=this.crewA.filter(m=>!this.q(m).sea&&!(this.q(m).x&&['town','village'].includes(this.q(m).x.t))&&hexd(this.q(m),q)<=W.see).sort((a,b)=>hexd(this.q(a),q)-hexd(this.q(b),q)||a.i-b.i);if(!l.length)return;to=l[0].cell}
  const T=C[to],d=bfs(C,to,null,40),l=C.filter(o=>o.go&&!o.x&&!o.neck&&o.sub===undefined&&!o.pl&&hexd(o,q)<=W.step&&d[o.i]<d[c]&&!this.team.some(m=>m.cell===o.i)).sort((a,b)=>d[a.i]-d[b.i]||a.i-b.i);
  if(l.length&&hexd(q,T)>near){const n=l[0];q.x=null;n.x=x;x.out=1;n.seen=true;this.map.haunts[this.map.haunts.indexOf(c)]=n.i;await this.ev('roam',{x,from:c,to:n.i,see:1})}
  const o=C[this.scgAt(x)];if(S.m==='siege'){if(hexd(o,T)<=2){x.tw=to;T.x.sg=x.w;await this.ev('siege',{x,cell:to,see:1})}}
  else if(hexd(o,T)<=1){const m=this.crewA.find(m=>m.cell===to);if(m){await this.ev('hunted',{x,m,cell:o.i,see:1});await this.duel(m,o,0)}}},
 /* 打灾厄首领：赢了掉唯一传说 */
 async duel(m,q,edge=0){const x=q.x,S=this.scourges[x.w],C=this.map.cells,foes=S.mn.length>1?[S.mn[0],S.f,...S.mn.slice(1)]:[S.f,...S.mn],who=this.crew(q),lv=this.slv(x);x.lv=x.lv||0;const L0=x.lv;x.lv=lv;const win=await this.battle(m,q,{foes,who,elite:1,sg:x.w,zone:3,edge,hp:x.hp,own:foes.length,
   prize10:async al=>{this.had.push(S.uq);await this.share(al,[S.uq,this.drop(Math.min(4,2+(lv>4?1:0)),al)])}});if(!x.up)x.lv=L0;if(!win)return false;
  if(x.tw!==undefined&&C[x.tw].x)C[x.tw].x.sg=null;q.x=null;this.scg=(this.scg||0)+1;this.lore+=2;this.fresh();const al=who.filter(o=>!o.dead),c=this.split(al,16+lv*2);this.life(1);await this.ev('scgDown',{x,m:al[0],who:al,g:S.uq,c,see:1});return true},
 async banish(x){const c=this.scgAt(x),C=this.map.cells;if(c===undefined)return;if(x.tw!==undefined&&C[x.tw].x)C[x.tw].x.sg=null;C[c].x=null;this.fresh();await this.ev('banish',{x,cell:c,see:1})},
 /* 混沌装置：混沌 -1、生命池 +1、驱散一名灾厄，三选一 */
 devOpts(){const l=[];if(this.on('chaos')&&(!this.ftkround||this.canCalm9()))l.push('chaos');l.push('life');if(this.on('scourge')&&this.scgs().length)l.push('scg');return l},
 async device(m,from,selected){const l=this.devOpts(),k=selected??await this.ask(m,'device',{opts:l,from}),a=l.includes(k)?k:l[0];if(a==='chaos')return this.calmc(1,this.ftkround&&from==='item'?'item':'dev');if(a==='life'){const n=this.life(1);await this.ev('lifeUp',{m,n,see:1});return}const s=this.scgs(),x=s.filter(x=>x.up)[0]||[...s].sort((p,q)=>p.at-q.at)[0];if(x)await this.banish(x)},
 async beastDown(q,who){const m=who[0];if(!m)return;const to=this.add(m,this.on('chaos')?'cult':'pearl');this.lore++;if(to)await this.ev('drop',{m:to,k:this.on('chaos')?'cult':'pearl'})},
 /* ---------- 生命池与墓碑 ---------- */
 fall(m,q,why){if(m.dead)return;if(q?.sea&&!m.merc)this.loreCount('drown');m.dead=1;m.hp=0;m.san=0;m.ail={};m._s=null;if(why)this.lastDead=why},
 async perish(m,why){this.fall(m,this.q(m),why);await this.ev('fell',{m,why,see:1});await this.relief(m)},
 // 小队团灭时，医疗队只转运一人。其他信标和生命池剩余次数保留。
 async relief(m){
  if(this.crewA.length||this.over)return;
  if(!this.on('life')||this.hope<1){this.over='lost';return}
  const o=this.team.includes(m)?m:this.team[0],C=this.map.cells,q=this.q(o);
  const home=this.map.towns.map(i=>C[i]).filter(c=>c.x?.t==='town'&&!c.x.aegir29&&!c.x.station&&!c.x.sg&&!c.sea)
   .sort((a,b)=>hexd(a,q)-hexd(b,q)||a.i-b.i)[0]||C[this.map.start];
  this.hope--;o.cell=o.prev=home.i;this.reveal(home.i,3);
  await this.rise(o,o,'evac')
 },
 soulXP(m){
  const LV=this.xpFloors,floor=LV[m.lv-1],range=(LV[m.lv]??floor+floor-LV[m.lv-2])-floor;
  return {cost:Math.ceil(range/4),available:Math.max(0,m.xp-floor)}
 },
 async rise(o,m,how){o.dead=0;o.ail={};o._s=null;o.hp=Math.max(1,Math.round(this.maxhp(o)*RULE.life.hp));o.san=Math.min(this.st(o,'san'),RULE.life.san);await this.ev('rise',{m,o,how,see:1})},
 /* 站到墓碑上：花 1 点生命池把人救回来 */
 async mourn(m){
  if(this.B||!this.on('life')||!this.team.includes(m)||m.dead)return;
  for(const o of this.team){
   const here=()=>o.dead&&!m.dead&&o.cell===m.cell&&this.hope>0;
   if(here()&&await this.ask(m,'mourn',{o})&&here()){this.hope--;await this.rise(o,m,'pool')}
  }
 },
 soulc(){return this.price(RULE.life.soul+RULE.life.soulm*this.souls)},
 /* ---------- 草药 ---------- */
 pt(m){return this.on('pipe')?Math.max(0,Math.min(4,m.pipe||0)):2},
 async use2(m,k,t,PT){const clr=n=>{if(!t)return 0;let c=0;for(const b of BAD)if(t.s[b]>0&&c<n){t.s[b]=0;c++}return c};
  if(k==='gel11'){
   this.dirty(m,()=>m.plus.gel11=(m.plus.gel11||0)+1);
   const h=this.heal(m,this.maxhp(m));await this.ev('heal',{m,h,t,it:k});return true
  }
  if(k==='silk11'||k==='soda11'){
   clr(99);await this.cure(m,Object.keys(m.ail),t);
   if(k==='silk11'){const h=this.heal(m,this.maxhp(m));await this.ev('heal',{m,h,t,it:k})}
   else{this.san(m,9);await this.ev('used',{m,k,t})}
   return true
  }
  if(t&&(k==='rum25'||k==='wine25')){
   if(k==='rum25')t.s.rum25=3;
   else{t.s.wine25=3;this.buff(t,40,3)}
   await this.ev('used',{m,k,t});
   await this.put(t,'conf',1,t);
   return true
  }
  if(t&&['plate11','decoy11','lotus11','steel11'].includes(k)){
   if(k==='lotus11'){t.s.lotus11=t.did.lotus11=1;await this.sick(m,'cur')}
   if(k==='steel11')t.s.steel11=2;
   if(k==='plate11')t.s.block9=1;
   if(k==='decoy11'){t.s.taunt=1;this.retarget(t)}
   await this.ev('used',{m,k,t});return true
  }
  if(k==='panax'){const n=2+PT;clr(n);await this.cure(m,Object.keys(m.ail).slice(0,n),t);await this.ev('used',{m,k,t});return true}
  if(k==='pearl'){clr(99);await this.cure(m,Object.keys(m.ail),t);const h=this.heal(m,this.maxhp(m)*.6);await this.ev('heal',{m,h,t,it:k});return true}
  if(k==='wort'){const xp=this.exp([m],RULE.pipe.xp[PT]);await this.ev('study',{m,k,xp});await this.level([m]);return true}
  if(k==='nettle'){if(t)t.extra=1;else{m.ntl=1;m.boost=(m.boost||0)+RULE.pipe.step[PT]}await this.ev('used',{m,k,t});return true}
  if(k==='nightw'){if(t)t.evx={n:3,v:RULE.pipe.eva[PT]};else m.hid=this.day;await this.ev('used',{m,k,t});return true}
  if(k==='cult'){await this.device(m,'item');return true}
  if(k==='hull'){this.boat.hp=Math.min(this.boat.max,this.boat.hp+2);await this.ev('hull',{n:2,see:1});return true}
  if(k==='ink'){this.kr.ink=this.tn+9;await this.ev('used',{m,k});return true}return false},
 /* ---------- 异常：能不能上、上多少 ---------- */
 immT(u,k){return this.immune9(u,k)},
 async ward(u,k,n,by){const s=u.s;if(NEWST.includes(k)&&!this.on(k))return null;if(this.immT(u,k)){await this.ev('imm',{u,k});return null}
  if(k==='burn'&&s.wet>0){await this.ev('imm',{u,k});return null}if(k==='wet'&&s.burn>0){s.burn=0;s.keep=0}
  if(k==='chill'&&s.wet>0)return ['frz',1];if(k==='shock'&&s.wet>0){n++;await this.hurt(u,by?by.foe?by.atk*.4:this.atk(by.m)*.4:u.max*.05,{by,small:1});if(u.foe?u.hp<=0:u.down)return null}
  if(u.foe&&u.d.boss&&!s.wet&&(k==='conf'||k==='mark'&&s.mark>0))return k==='conf'?['weak',1]:null;if(u.foe&&u.d.sg&&k==='conf')n=1;return [k,n]},
 /* 死亡印记：倒数到 0 当场倒下，首领级的敌人改成掉一截血 */
 async doom(u){const s=u.s;s.mark--;await this.ev('mark',{u,n:s.mark});if(s.mark>0)return true;const big=u.foe&&(u.d.boss||u.d.sg||u.d.elite);await this.hurt(u,big?u.max*RULE.mark.big:u.hp+u.sh+99,{doom:1});return !(u.foe?u.hp<=0:u.down)},
 /* 检定时先扣感电：f 是锁格，ins 是多花 1 点理智抵消 */
 testB(t,at,n,a){const m=t.m,f=Math.max(0,Math.min(a.focus|0,m.san,n));m.san-=f;const S=t.s.shock>0,ins=S&&a.ins&&m.san>0&&f<n;if(ins)m.san--;const q=this.roll(this.st(m,at),n,f,{sk:S&&!ins});if(S)t.s.shock--;return q},
 stuck(B,t){return !!(B.boss||B.den&&this.on('lock')||t.s.ent>0)},
 stances(){return this.on('stance')?STANCE:[]},
 async stanceAct(t,S,a){const q=this.testB(t,S.at,S.s,a);if(q.k){if(S.k==='prot'){t.prot=1;t.tnk=q.all?35:0}else if(S.k==='taunt'){t.s.taunt=1;t.tnk=q.all?25:0;this.retarget(t)}else t.evs=22*q.k}await this.ev('stance',{t,S,q});if(!q.k)return this.fumble(t,q.f||0,1);await this.sh(t,2+t.m.lv*.8+(S.k==='taunt'?this.fx(t.m,'provoke'):0),t);await this.hook(t,'act',{})},
 // 碎裂时换成低伤害应急武器，背包里的装备留给玩家选择。
 async fumble(u,f,sk){
  if(this.on('crit')){await this.ev('fumble',{u});await this.push(u,RULE.crit.fum)}
  if(!u.foe&&!sk&&this.on('brittle')&&(this.fragile(u.m)||GEAR[u.m.eq.w].breakable9)){
   const m=u.m,g=m.eq.w;
   this.dirty(m,()=>this.setWeapon12(m,GEAR[g].form12?'g12_fist00':'g0_'+GEAR[g].kd),false);
   await this.ev('broke',{t:u,g,to:m.eq.w})
  }
 },
 async confAct(t){t.s.conf--;const l=[...this.live(),...this.up().filter(o=>o!==t)];if(!l.length)return;const o=this.pick(l),br=this.fragile(t.m),q=this.roll(this.moveChance(t,this.kind(t.m).at,br?this.moves(t.m)[0]:null),br?1:2);await this.ev('conf',{t,u:o,q});if(!q.k){await this.ev('miss',{t,u:o});if(br)await this.fumble(t,0,false);return}if(o.foe)await this.hit(t,o,.7,{k:q.k,n:q.n,all:0,flat:0,ar:this.kind(t.m).ar,chase:1});else{const boost=this.brew25?1+Math.min(40,t.bf.reduce((a,b)=>a+b.v,0))/100:1;await this.hurt(o,Math.max(1,this.atk(t.m)*.55*boost*q.k/q.n-this.fx(o.m,'def')*.6),{by:null,small:1})}},
 async confFoe(f){f.s.conf--;f.it=null;f.ch=0;const l=[...this.live().filter(o=>o!==f),...this.up()];if(!l.length)return;const o=this.pick(l),q=this.roll(f.d.hit,2);await this.ev('conf',{t:f,u:o,q});if(!q.k)return this.ev('miss',{t:f,u:o});if(o.foe)await this.hurt(o,f.atk*1.1*q.k/q.n,{small:1});else await this.strike(f,o,q,.8)},
 // 将最近的一次出手从时间线上移除。按目标自身速度计算，可连续生效。
 async reset(u,by){
  if(!this.on('reset')||!u?.foe||u.hp<=0)return;
  if(this.immT(u,'reset'))return this.ev('imm',{u,k:'reset'});
  u.t+=this.gap(u);u.ch=0;u.it=null;
  if(!u.s.stun&&!u.s.frz)this.intent(u);
  await this.ev('reset',{u})
 },
 /* 敌人命中之后：带来的异常、潮湿、偷东西 */
 async infect(f,t,q){const m=t.m,d=f.d;if(t.down||f.hp<=0)return;if(d.wetx&&q.k>=2)await this.put(t,'wet',2,f);if(d.ail){const [k,n]=d.ail,easy=k==='shock'||k==='blind'||k==='wet';if(easy?q.k>=2&&this.R()<.6:q.all&&this.R()<(k==='mark'?.55:.7))await this.put(t,k,n,f)}
  if(d.steal&&q.k>=2&&!m.merc){if(!this.on('thief')){if(m.coin>0&&(f.stole||0)<2){const n=Math.min(m.coin,3+this.r(4));f.stole=(f.stole||0)+1;m.coin-=n;(f.loot=f.loot||[]).push([m,n]);await this.ev('rob',{f,t,n})}return}
   if(f.loot)return;if(this.on('immune')&&this.fx(m,'im_steal')){await this.ev('imm',{u:t,k:'steal'});return}const ks=Object.keys(m.pk);let n=0,k=null;if(ks.length&&(this.R()<.3||m.coin<4)){k=this.pick(ks);this.take(m,k)}else if(m.coin>0){n=Math.max(Math.min(3,m.coin),Math.ceil(m.coin*RULE.thief.coin));m.coin-=n}else return;f.loot=[[m,n,k]];if(!d.sg)f.esc=1;if(d.slow16)f.shift=(f.shift||0)+this.gap(f)*d.slow16;await this.ev('rob',{f,t,n,k})}},
 async escape(f){if(f.s.ent>0){await this.ev('caught',{u:f});return}f.ran=1;f.gone=1;f.hp=0;await this.ev('ranoff',{u:f,l:f.loot||[]})},
 /* ---------- 佣兵 ---------- */
 mkMerc(k,lv){const d=dress(k,null,this.hard),m={k,lk:null,i:this.team.length,d,cn:d.cn,human:false,merc:1,hp:1,san:3,coin:0,bag:[],pk:{},ail:{},al:null,dead:0,pipe:0,cell:this.lead().cell,eq:{w:d.wp,r:[]},stk:{},tal:[],plus:d.sub==='wander'?{wander9:1}:{},dmg:0,kills:0,tank:0,healed:0,downs:0,lv,xp:this.ftkround?this.xpFloors[lv-1]:0},kd=GEAR[d.wp].kd,want=Math.min(4,1+(lv>>1)),l=Object.keys(GEAR_).filter(g=>GEAR_[g].k==='w'&&GEAR_[g].kd===kd&&!GEAR_[g].uq&&!GEAR_[g].spare&&!GEAR_[g].brk&&!GEAR_[g].lk&&GEAR_[g].r<=want).sort((a,b)=>GEAR_[b].r-GEAR_[a].r||(a<b?-1:1));if(l.length)m.eq.w=l[0];for(let i=0;i<Math.min(SUBS[d.sub].talents.length,lv>>1);i++)m.tal.push([i,this.r(SUBS[d.sub].talents[i].length)]);m.hp=this.maxhp(m);m.san=this.st(m,'san');return m},
 staff(x){if(!this.on('merc')||x.hd0===this.pace()||x.hire&&this.pace()-x.hd0<3)return;const l=Object.keys(OPS).filter(k=>!this.team.some(m=>m.k===k));x.hd0=this.pace();const lv=Math.max(1,Math.round(this.alv()));x.hire={k:this.pick(l),lv,c:RULE.merc.c+RULE.merc.lv*(lv-1)}},
 mercIn(who,q){const c=this.merc;if(!c||!who.length)return null;const m=c.m;m.cell=who[0].cell;m.dead=0;m.ail={};m._s=null;m.hp=Math.max(m.hp,Math.round(this.maxhp(m)*.6));m.san=this.st(m,'san');return this.unit(m)},
 async mercOut(T,den){const u=T.find(t=>t.m.merc),c=this.merc;if(!u||!c)return;const m=u.m;if(!den&&!c.den)c.n--;if(!den)m.hp=this.maxhp(m);if(u.down||c.n<=0&&!c.den)await this.mercBye(u.down)},
 async mercBye(down){const c=this.merc;if(!c)return;this.merc=null;await this.ev('mercBye',{m:c.m,down})},
 /* ---------- 城镇新服务。返回 true 表示这个动作归这里管 ---------- */
 pipec(o){return (o.pipe||0)<4?this.price(RULE.pipe.cost[o.pipe||0]):0},
 boatc(k){return this.price(BOATS[k].c)}, fixc(){return this.price(2)*(this.boat?this.boat.max-this.boat.hp:0)},
 async town2(m,x,a,by){const T=x.t==='town',o=this.team[a.who??by.i]||by,ok=c=>by.coin>=c;let c;
  if(a.act==='candy9'){if(m===by)await this.buyCandy9(m,x,a.at);return true}
  switch(a.act){
   case 'pipe':if(o===by&&T&&this.on('pipe')&&!o.dead&&(o.pipe||0)<4&&ok(c=this.pipec(o))){by.coin-=c;o.pipe=(o.pipe||0)+1;await this.ev('buy',{m,x,pipe:o.pipe,to:o})}return true;
   case 'mind':if(o===by&&T&&this.on('mind')&&!o.dead&&o.san<this.st(o,'san')&&ok(c=this.price(RULE.mind.c))){by.coin-=c;o.san=this.st(o,'san');await this.ev('buy',{m,x,mind:1,to:o});return 'end'}return true;
   case 'boat':{const k=a.k|0;if((T||x.wharf)&&this.on('ship')&&x.port&&this.berth(m)!=null&&BOATS[k]&&ok(c=this.boatc(k))&&!(this.boat&&this.crewA.some(o=>this.q(o).sea))){by.coin-=c;this.boat=this.hullOf(k);this.boat.cell=this.berth(m);await this.ev('buy',{m,x,boat:k})}return true}
   case 'hullfix':if(this.on('ship')&&x.port&&this.boat&&(this.dock(m)!=null||x.island&&this.boat.cell===m.cell)&&(c=this.fixc())>0&&ok(c)){by.coin-=c;this.boat.hp=this.boat.max;await this.ev('buy',{m,x,hullfix:1})}return true;
   case 'merc':if(T&&x.hire&&!this.merc&&ok(c=this.price(x.hire.c))){by.coin-=c;const h=x.hire;x.hire=null;this.merc={m:this.mkMerc(h.k,h.lv),n:RULE.merc.n_};await this.ev('buy',{m,x,merc:this.merc.m})}return true;
   case 'soulxp':{
    const d=this.team[a.who],p=this.soulXP(m);
    if(T&&!x.station&&!x.sg&&this.q(m).x===x&&this.on('life')&&by===m&&!m.dead&&d?.dead&&p.available>=p.cost){
     m.xp-=p.cost;d.cell=m.cell;await this.rise(d,m,'soul');await this.ev('buy',{m,x,soul:1,xpCost:p.cost,to:d})
    }
    return true
   }
   case 'soul':if(T&&this.on('life')&&this.team[a.who]&&this.team[a.who].dead&&ok(c=this.soulc())){by.coin-=c;this.souls++;const d=this.team[a.who];d.cell=m.cell;await this.rise(d,m,'soul');await this.ev('buy',{m,x,soul:1,to:d})}return true}
  return false},
 /* 电脑队友跟着进城：钱够就升器皿、买一个火绒袋、回理智 */
 tidy2(o,x){if(x.t!=='town')return;const c=this.on('pipe')&&(o.pipe||0)<4?this.pipec(o):1e9;if(o.coin>=c+14){o.coin-=c;o.pipe=(o.pipe||0)+1;this.note(o,'升级了药用器皿')}if(this.on('mind')&&o.san<=1&&o.coin>=this.price(RULE.mind.c)+8){o.coin-=this.price(RULE.mind.c);o.san=this.st(o,'san');this.note(o,'完成了冥想')}},
 /* 夜市的货：每晚换一批 */
 bazaar(x){if(x.sd===this.day&&x.goods)return;x.sd=this.day;x.n='夜市';x.rate=1.1;const rp=this.rarePool25(),g=x.goods={tent:2,panax:1,nettle:1,nightw:1,[rp[this.day%rp.length]]:1};if(this.on('chaos')||this.on('scourge'))g.cult=1;if(this.feat('fair'))g.ftic=2;if(this.R()<.5)g.beacon=1;if(this.R()<.4)g.pearl=1;const l=[this.gear(3+(this.pace()>=6?1:0),o=>o.k==='r'),this.drop(3),this.feat('cursed')?this.curio(4):null,this.on('brittle')?this.gear(3,o=>o.brk)||null:null].filter(Boolean);if(x.stock)this.had=this.had.filter(k=>!x.stock.includes(k)||this.owned(k));x.stock=l},
 /* ---------- 船 ---------- */
 hullOf(k){const b=BOATS[k|0],on=this.on('ship');return {cell:-1,k:k|0,hp:on?b.hp:99,max:on?b.hp:99}},
 async hullHit(n){if(!this.on('ship')||!this.boat)return;this.boat.hp=Math.max(0,this.boat.hp-n);await this.ev('hull',{n:-n,see:1});if(this.boat.hp<=0&&this.B)this.B.sunk=1},
 async wreck(m){const C=this.map.cells,c=m.cell,q=C[c],l=this.map.main.filter(o=>o.go&&!o.x&&o.sn&&o.sn.length).sort((a,b)=>hexd(a,q)-hexd(b,q)||a.i-b.i)[0]||C[this.map.start],who=this.team.filter(o=>o.cell===c);this.boat=null;this.kr.n=0;const h=who.map(o=>[o,this.lash(o,.5)]);for(const o of who)o.cell=l.i;this.reveal(l.i,3);await this.ev('wreck',{m,who,l:h,to:l.i,see:1})},
 /* 在海上走完一步之后：洋流、克拉肯 */
 async deep(m){const C=this.map.cells;let q=this.q(m);if(!q.sea||this.over||m.dead||!this.boat)return;if(this.woe('drift')&&this.R()<.45){const l=[...this.sail(m.cell,2).keys()].filter(i=>C[i].sea&&!C[i].x&&i!==m.cell);if(l.length){const to=this.pick(l),from=m.cell;for(const o of this.team)if(o.cell===from)o.cell=to;this.boat.cell=to;this.reveal(to,3);q=C[to];await this.ev('drift',{m,from,to,see:1})}}
  if(!this.on('kraken')||this.kr.dead||this.guardedSea9?.(q))return;this.kr.n++;const K=RULE.kraken;if(this.kr.ink>this.tn||q.sea<2||this.kr.n<K.from||this.R()>=K.p*(this.kr.n-K.from+1))return;this.kr.n=0;await this.ev('krakUp',{m,see:1});await this.battle(m,q,{foes:['krat','krak','krat'],who:this.team.filter(o=>o.cell===m.cell),kr:1,elite:1,zone:2,edge:0})},
 async krakEnd(F,al){const big=F.some(f=>f.k==='krak'&&f.hp<=0&&!f.ran);if(big){this.kr.dead=1;this.lore+=2;this.loreCount('kraken')}const it=big?'pearl':'ink',to=al[0]&&this.add(al[0],it);if(to)await this.ev('drop',{m:to,k:it});if(big)await this.share(al,[this.gear(4,o=>o.k==='r'),this.drop(3,al)])},
 /* 海上的暗礁和漩涡、混沌地块 */
 async hazard(m,q,x){await this.ev('tile',{m,x,see:1});if(x.k==='chaos'){q.x=null;const k={poi:'poi',cur:'cur',fire:'burn'}[x.a],im=this.fx(m,'pure')&&x.a!=='fire'||this.on('immune')&&this.fx(m,'im_'+k);let l=[];if(!im){if(x.a==='fire')l=[[m,this.lash(m,.12)]];else await this.sick(m,x.a)}await this.ev('trap',{m,x,l,im:im?1:0,see:1});return}
  const r=this.test(m,'tal',3,0,1),ok=r.k>=2;if(x.k!=='reef')q.x=null;const l=ok||x.k==='reef'?[]:this.team.filter(o=>o.cell===m.cell).map(o=>[o,this.lash(o,.08)]);await this.ev('trap',{m,x,q:r,ok,l,see:1});if(!ok){await this.hullHit(x.k==='reef'?2:1);if(this.boat&&this.boat.hp<=0)await this.wreck(m)}},
 /* ---------- 奇观。返回 'free' 表示没花掉这一回合 ---------- */
 // 已有地标仍归落点，气球停到最近空地。等距按格号选，联机不再抽一次随机数。
 balloonMooring15(land,from){
  const free=q=>q.go&&!q.sea&&!q.x&&!q.pl&&q.sub===undefined&&!q.cl&&!this.tentAt(q.i);
  if(free(land))return land;
  let best=null,dist=Infinity;
  for(const q of this.map.main){
   if(!free(q)||this.team.some(o=>o.cell===q.i))continue;
   const n=hexd(land,q);
   if(n<dist||n===dist&&q.i<best.i){best=q;dist=n}
  }
  // 即使附近全是设施，刚刚腾出的起飞格也能保住原气球。
  return best||from
 },
 async visit(m,q,x){const C=this.map.cells;
  if(x.t==='haunt'){const who=this.crew(q);await this.ev('tile',{m,x,see:1});if(!await this.ask(m,'haunt',{x,who})){await this.ev('tileEnd',{m,see:1});if(x.out&&m.prev!==undefined)m.cell=m.prev;return 'free'}await this.duel(m,q,0);return}
  if(x.t==='cult'){if(x.td===this.day)return 'free';await this.ev('tile',{m,x,see:1});const a=await this.ask(m,'cult',{x});if(!a||a.act!=='try'){await this.ev('tileEnd',{m,see:1});return 'free'}const r=this.test(m,x.at,4,a.focus),ok=r.k>=3;await this.ev('cult',{m,x,q:r,ok,see:1});if(ok){q.x=null;this.sx.cult=(this.sx.cult||0)+1;await this.device(m,'altar')}else{x.td=this.day;if(r.k<=1&&this.on('chaos'))await this.chaosUp(1,'altar');else await this.ev('ache',{m,k:'cult',n:this.lash(m,.2)})}return}
  if(x.t==='hero'){x.by=x.by||[];if(x.by.includes(m.i)||this.st(m,'san')<3)return 'free';await this.ev('tile',{m,x,see:1});if(!await this.ask(m,'hero',{x})){await this.ev('tileEnd',{m,see:1});return 'free'}x.by.push(m.i);this.dirty(m,()=>m.plus.san=(m.plus.san||0)-1);const xp=this.exp([m],this.heroXp(m));await this.ev('hero',{m,x,xp,see:1});await this.level([m]);return}
  if(x.t==='ball'){
   await this.ev('tile',{m,x,see:1});
   const a=await this.ask(m,'ball',{x});
   if(!a||a.act!=='fly'){await this.ev('tileEnd',{m,see:1});return 'free'}
   const r=this.test(m,'luk',6,a.focus),n=2+r.k;
   await this.ev('move',{m,q:r,steps:n,fly:1});
   const re=new Map();
   for(const o of this.map.main)if(o.go&&hexd(o,q)<=n&&(!o.x||['chest','camp','sight','altar','town','village','hero','cult','lost'].includes(o.x.t)))re.set(o.i,hexd(o,q));
   const to=await this.ask(m,'dest',{steps:n,reach:re,fly:1});
   if(to===undefined||to===m.cell||!re.has(to)||q.x!==x||m.cell!==q.i)return;
   const who=this.near(m.cell,3).filter(o=>!this.q(o).sea);
   q.x=null;
   for(const o of who)o.cell=to;
   this.reveal(to,4);
   const park=this.balloonMooring15(C[to],q);
   park.x={t:'ball',nw:this.tn,landing15:to};park.seen=true;
   this.map.balls=C.filter(p=>p.x?.t==='ball').map(p=>p.i);
   await this.ev('fly',{m,who,from:q.i,to,park:park.i,see:1});
   this.sx.move++;
   if(park.i!==to)await this.arrive(m);
   return
  }
  if(x.t==='night'){if(!this.night()){await this.ev('shut',{m,x,see:1});return 'free'}await this.town(m,x);return 'free'}
  if(x.t==='fair')return this.carnival(m,q,x);return 'free'},
 heroXp(m){const LV=this.xpFloors,a=LV[m.lv-1]||0,b=LV[Math.min(LV.length-1,m.lv)];return Math.round(Math.max(20,(b-a)*.95))},
 /* 嘉年华：每项每次来只能玩一回，都要门票，都不能锁格 */
 fairc(){return this.price(ITEMS.ftic.c)},
 async carnival(m,q,x){await this.ev('tile',{m,x,see:1});x.done=x.done||{};
  for(let n=0;n<8&&!m.dead&&!this.over;n++){const a=await this.ask(m,'fair',{x});if(!a||a.act!=='play'||!FAIR[a.k]||x.done[a.k])break;const h=this.holder(m,'ftic');if(h)this.take(h,'ftic');else{const c=this.fairc();if(m.coin<c)break;m.coin-=c}x.done[a.k]=1;if(a.k==='trial'){await this.trial(m,q,x);continue}const G=FAIR[a.k],r=this.roll(this.st(m,'luk'),G.s),w=G.r[r.k];await this.ev('fair',{m,x,k:a.k,q:r,w,t:G.t[r.k],see:1});await this.prank(m,w)}
  await this.ev('tileEnd',{m,see:1})},
 async prank(m,w){const LV=this.xpFloors,all=f=>{for(const o of this.crewA)f(o)};switch(w){case 'dead':return this.perish(m,'fair');case 'drain':m.hp=1;return;case 'curse':return this.sick(m,'cur');case 'life':this.life(1);return;case 'life2':this.life(2);return;case 'relic':return this.share(null,[this.gear(3+(this.pace()>7?1:0),o=>o.k==='r')],m);case 'chmax':return this.chaosUp(9,'fair');case 'ch2':return this.chaosUp(2,'fair');case 'ch1':return this.chaosUp(1,'fair');case 'cd1':return this.calmc(1,'fair');case 'cd2':return this.calmc(2,'fair');case 'noxp':m.xp=LV[m.lv-1]||0;return;case 'nocoin':m.coin=0;return;case 'nosan':m.san=0;return;case 'sanall':m.san=this.st(m,'san');return;case 'coin':m.coin+=60;return;case 'coin2':m.coin+=30;return;case 'half':m.coin=Math.ceil(m.coin/2);return;case 'lvup':if(m.lv<LV.length){m.xp=Math.max(m.xp,LV[m.lv]);await this.level([m])}return;case 'boom':{const l=this.near(m.cell,3).map(o=>[o,this.lash(o,.25)]);return this.ev('trap',{m,x:{k:'boom'},l,see:1})}case 'bless':await this.calmc(1,'fair');all(o=>{o.hp=this.maxhp(o);o.san=this.st(o,'san')})}},
 /* 无尽试炼：一场比一场难，随时可以见好就收 */
 async trial(m,q,x){const P=this.pools[q.of]||POOL.yan;for(let n=1;n<=9;n++){const who=this.crew(q),L=n<2?[P.b,P.a]:n<4?[P.b,P.b,P.a]:n<6?[P.c,P.c]:[P.e,P.c],win=await this.battle(m,q,{foes:L.map(l=>this.pick(l)),who,elite:n>5,den:8,zone:Math.min(3,n),edge:0,mul:.85+n*.1,prize10:n%2?null:al=>this.share(al,[this.drop(Math.min(4,1+(n>>1)),al)])});if(!win||this.over)return;const al=who.filter(o=>!o.dead);if(!al.length)return;const c=this.split(al,6+n*4);await this.ev('trialWin',{m,n,c,see:1});if(m.dead||n===9)return;if(!await this.ask(m,'trial',{n,x}))return}},
 /* 地图回合里的新动作。返回 'end' 表示这一回合用掉了 */
 async plan2(m,a,x){if(a.act!=='visit')return;const q=this.q(m);if(x?.atlas9)return await this.explore9(m,q,x)==='end'?'end':1;if(!x||!['haunt','cult','hero','ball','night','fair'].includes(x.t))return 1;return await this.visit(m,q,x)==='free'?1:'end'},
 /* ---------- 地牢：一间一间往里走。锁住以后只能打通，或者用撤离信标强退（地牢随后重置） ---------- */
 denCrew(q){
  return this.crewA.filter(m=>{
   const from=this.q(m);
   if(q.sea)return from.i===q.i;
   return !from.sea&&(from.of===q.of||hexd(from,q)<=3+this.fx(m,'range'))
  })
 },
 async denRun(m,q,travel=null,resume=null){
  const x=q.x,sea=!!q.sea,L=x.rm;
  // 只在两个已结算房间之间暂停。恢复原参与者，不能重新召集队友或丢下倒地者。
  const who=resume?resume.who.map(i=>this.team[i]):this.denCrew(q);
  const al=()=>who.filter(o=>!o.dead),boss=()=>al().includes(m)?m:al()[0],lock=this.on('lock');
  if(resume){
   if(x.t!=='den'||m.i!==resume.turn||resume.at!==q.i||!who.includes(m)||!al().length||
      who.some(o=>o.cell!==q.i)||L[resume.k]!==null||(x.jy?x.pos!==resume.k: L.slice(0,resume.k).some(r=>r!==null))||
      boss()?.i!==resume.by)throw Error('地牢整备记录与当前队伍不符')
  }else for(const o of who)o.cell=q.i;
  const burn=!!(this.jy6&&x.maze5),once=!!(burn&&x.maze5.once);
  if(burn&&resume&&!x.maze5.fire6)jyLight6(this,x.maze5);
  const clear=()=>{x.rm=[...x.rm0];x.cp=0;x.in=0;if(x.jy)Object.assign(x,{pos:0,visited:1,vis:31,walk:0});if(x.maze5)jyClear5(x)},DN=this.merc;
  delete x.retry12;x.in=resume?.k??(x.jy?x.pos:0);if(DN)DN.den=1;
  if(x.maze5&&!resume){
    this.jyEnter5(x);
    if(this.jyL)this.jyNestL(q,x)
  }
  await this.ev('denIn',{m,x,who,resume});
  const leave=async()=>{
   if(burn)jySnuff6(x.maze5,x.retry12||(!L.includes(2)?'done':'leave'));
   this._leftDen9=true;
   if(DN&&this.merc===DN){DN.den=0;DN.n-=2;if(DN.n<=0)await this.mercBye()}
   if(once&&q.x===x&&!this.over)await this.jyShut8(q,x)
  };
  // 未通过的房间仍是下一次突入的首间。只有主动动用信标才重置全图。
  const dark=async k=>{
   this.jyArrive(x,k);
   jySnuff6(x.maze5,'spent');
   await this.ev('denOut',{x,spent6:true,see:1});
   return leave()
  };
  const fallBack=async reason=>{
   if(!this.over){
    x.retry12=reason;
    await this.ev('denOut',{x,retry12:reason})
   }
   return leave()
  };
  for(let k=resume?.k??(x.jy?x.pos:0);k<L.length;k++){
   const r=L[k],waiting=resume?.k===k;
   // 回到同一格也不是再次读档，存档仅消费一次。
   const savedN=waiting?resume.n:0;resume=null;
   if(!waiting){
    if(!x.jy&&r===null)continue;x.in=k;
    if(typeof r==='number'){
     if(!await this.battle(boss(),q,{foes:x.fl[r],who:al(),den:r+1,elite:x.maze5?r===2||x.fl[r].some(k=>this.enemies[k].leader5):r===x.fl.length-1,zone:x.lv,edge:0,guard10:x.maze5?r!==2:r<x.fl.length-1})){
      return fallBack('fight')
     }
     L[k]=null;this.loreCount('floor');if(x.jy)this.sx.jy.subdued++
    }else{
     if(r!==null&&!await (x.maze5?this.jyRoom5(m,q,x,r,al(),boss()):this.room(m,q,x,r,al(),boss())))return fallBack(r==='door'?'door':'fight');
     L[k]=null;
    }
   }
   if(this.over||!al().length)return leave();
   if(x.jy)this.jyArrive(x,k);
   const nk=x.jy?jyNext(x):L.findIndex((v,i)=>i>k&&v!==null),reward=x.jy?!L.includes(2):nk<0;
   // 一洞一次：最后一步踏进的房间照常结算，烛火也就用完了。
   if(once&&!reward&&!x.maze5.fire6.left){
    jySnuff6(x.maze5,'spent');await this.ev('denOut',{x,spent6:true,see:1});return leave()
   }
   let out=0,target=nk,route5=null;
   // 新版迷宫只接受明确的目的地，整理行囊不会让小队自动走进下一间。
   for(let n=savedN;burn||n<=16;n++){
    const b=boss();
    if(reward&&!b.human)break;
    // 只有等待 denNext 的这段时间内才允许把进度写进单机档。
    this.sx.den9={at:q.i,turn:m.i,by:b.i,who:who.map(o=>o.i),k,n,travel};
    let a;
    try{
     a=await this.ask(b,'denNext',{x,k,next:reward?'reward9':L[nk],who:al(),dead:who.filter(o=>o.dead),camp:!reward&&this.canCamp(x,[b])})
    }finally{delete this.sx.den9}
    // 首领宝箱沿用下方原有通关结算。不开第二次宝箱，不增加扎营或撤离机会。
    if(reward)break;
    if(a==='out'){if(x.jy?burn||k===0:!lock){out=1;break}continue}
    if(x.jy&&!a)continue;
    if(x.maze5&&await this.jyDenAction5(b,x,a))continue;
    if(x.maze5&&Number.isInteger(a?.via)){
      if(a.via<0||a.via>=L.length||!jySeen5(x,a.via))continue;
      const path=jyWay5(x,a.via);
      if(!path.length)continue;
      route5=path;target=a.via;break
    }
    if(x.jy&&Number.isInteger(a?.to)){
     if(!jyAdjacent(x,k).includes(a.to))continue;
     target=a.to;break
    }
    if(a.rise!==undefined){const o=this.team[a.rise];if(this.on('life')&&who.includes(o)&&o.dead&&o.cell===q.i&&this.hope>0){this.hope--;await this.rise(o,b,'pool')}continue}
    if(a.camp){if(!this.canCamp(x,[b]))continue;this.take(this.holder(b,'tent',al()),'tent');x.cp=1;const T=RULE.tinder;for(const o of al()){this.heal(o,this.maxhp(o)*T.hp*this.restk(o));this.san(o,T.san);if(o.ail.fro)this.dirty(o,()=>delete o.ail.fro)}await this.ev('camp',{m:b,who:al(),den:1,tent:1});continue}
    if(a.use){const o=this.team[a.by];if(o!==b||o.dead||!who.includes(o))continue;if(a.use==='beacon'&&this.has(o,'beacon')){if(burn){out=1;break}this.take(o,'beacon');out=2;break}if(DENUSE.includes(a.use))await this.use(o,a.use);continue}if(!burn)break}
   if(x.jy&&!out){
    if(reward){this.sx.jy.vaults.push(q.i);if(this.jy3)await this.jyDepthEvent3(boss());break}
    if(route5){
      for(const mid of route5.slice(0,-1)){
        if(L[mid]!==null||!jyAdjacent(x,k).includes(mid))throw Error('是非境折返路径异常');
        x.walk++;if(burn)jyMoveLight6(x.maze5);await this.ev('jyWalk',{x,from:k,to:mid,who:al(),via:1,see:1});
        if(burn&&!x.maze5.fire6.left)return dark(mid);
        k=mid;this.jyArrive(x,k)
      }
    }
    if(!jyAdjacent(x,k).includes(target))throw Error('是非境路径异常');
    x.walk++;if(burn)jyMoveLight6(x.maze5);await this.ev('jyWalk',{x,from:k,to:target,who:al(),see:1});
    if(burn&&!once&&!x.maze5.fire6.left)return dark(target);
    k=target-1;continue
   }
   if(out){if(out===2){clear();const C=this.map.cells,h=[...this.map.towns].filter(i=>!C[i].x.aegir29&&!C[i].x.station&&!C[i].x.sg).sort((a,b)=>hexd(C[a],q)-hexd(C[b],q))[0];if(!sea)for(const o of al())o.cell=h}await this.ev('denOut',{x,force:out===2?1:0});return leave()}}
  q.x=null;const A=al(),cave=!!x.cave;if(!cave){this.den++;if(this.ftkround)await this.calmc(1,'den');const j=this.map.route11?.dens.findIndex(d=>d.i===q.i);if(j>=0)await found11(this,'d'+j,q.i)}else this.sx.cave=(this.sx.cave||0)+1;this.fresh();const c=this.split(A,9+x.lv*5);if(BIO[x.nat]==='snow'||x.nat==='sami'||x.nat==='kjerag'||x.n?.includes('深潜观测井'))this.loreCount('ice');
  this.lore+=cave?2:3;await this.ev('denDone',{m:boss(),x,c});const j=this.quests.find(j=>j.k==='calm'&&j.cell===q.i);if(j){this.quests.splice(this.quests.indexOf(j),1);await this.prize(j,A,boss())}
  if(cave){const to=this.add(boss(),'pearl');if(to)await this.ev('drop',{m:to,k:'pearl'})}else if(this.on('chaos')||this.on('scourge'))await this.device(boss(),'den');else this.life(1);
  // 通关掉落一件高阶装备，沿用战利品轮值。高危据点另有一次武器机会。
  const loot=[this.drop(Math.min(4,x.lv+1),A)];
  if(x.lv>=3&&this.R()<.35)loot.push(this.drop(3,A,true));
  await this.share(A,loot);return leave()},
 canCamp(x,who){return this.on('tinder')&&!x.cp&&who.some(o=>this.has(o,'tent'))},
 strict12(x){return this.hard===2&&x.lv>=2},
 gate12(x,b){
  const perfect=this.strict12(x),cut=Number(!!this.fx(b,'door'));
  const slots=perfect?3-cut:3;
  return {perfect,slots,need:perfect?slots:2-cut}
 },
 // 一人全控时可在选人后使用该人的撬锁器。联机只从发起者处取用。
 lockpick12(L,b){
  return this.all&&this.holder(b,'pick')||this.holder(L,'pick')
 },
 relaySpec12(x,r,count){
  const perfect=r==='relay'&&this.strict12(x),slots=perfect?2:3,n=count*slots;
  return {perfect,slots,n,need:perfect?n:Math.ceil(n*.6),best:Math.ceil(n*.9)}
 },
 // 让位者回到队尾，每人每间限一次。只由自己的座位决策和消耗物品。
 async trapLine(who,x,L){
  const pending=[L,...who.filter(o=>o!==L)],past=[],yielded=new Set();
  let cleared=false;
  while(pending.length){
   const m=pending[0],i=past.length,order=[...past.map(v=>v.m),...pending];
   const cut=!!(this.fx(m,'door')||this.fx(m,'trapw')),hard=x.lv>=3;
   const disarm=3+Number(hard)-Number(cut),hurt=11+3*(x.lv-1);
   const d={x,i,who:order,past:[...past],canPass:pending.length>1&&!yielded.has(m),disarm,hurt,slip:this.strict12(x)?3:2,see:1};
   let q=null,act='safe',hit=false,n=0;
   if(!cleared){
    const a=await this.ask(m,'trapPass',d)||{};
    if(a.act==='pass'&&d.canPass){
     yielded.add(m);pending.push(pending.shift());
     await this.ev('trapYield',{m,next:pending[0],...d});continue
    }
    if(a.act==='tool'&&this.holder(m,'pliers')){
     this.take(m,'pliers');act='tool';cleared=true
    }else{
     const cutWire=a.act==='disarm';
     act=cutWire?'disarm':'slip';
     q=this.test(m,cutWire?'tal':'awr',cutWire?disarm:3,a.focus);
     hit=q.k<(cutWire?disarm:d.slip);
     if(hit)n=this.lash(m,(hurt+(cutWire?8:0))/100);
     else if(cutWire)cleared=true
    }
   }
   const outcome={m,q,n,act,hit,cleared};
   await this.ev('trapStep',{...d,...outcome});
   past.push(outcome);pending.shift()
  }
  return true
 },
 async room(m,q,x,r,who,L){
  if(x.jy&&r==='jyTale'){
   const id=x.tales[x.rm0.indexOf(r)===x.in?0:1];
   await this.event(L,this.events.find(e=>e.id===id),1);
   if(this.jy3)await this.jyTale3(L,q,x);
   return true
  }
  if(r==='camp'){for(const o of who){this.heal(o,this.maxhp(o)*.35);this.san(o,1)}await this.ev('camp',{m:L,who,den:1});return true}
  if(r==='pool'){for(const o of who){this.heal(o,this.maxhp(o)*.35);await this.cure(o,['poi','ero','fro'])}await this.ev('pool',{who});return true}
  if(r==='shop'){
    const stock=[];
    for(const o of [L,...who.filter(t=>t!==L)]){
     const tier=Math.min(4,x.lv+(this.R()<.45?1:0));
     const g=this.gear(tier,w=>w.k==='w'&&SUBS[o.d.sub].wk.includes(w.kd))||this.gear(tier,w=>w.k==='w');
     if(g)stock.push(g)
    }
    if(stock.length<2){const g=this.gear(x.lv,w=>w.k==='w');if(g)stock.push(g)}
    await this.town(L,{t:'shop',n:'杜林行商',w:1,rate:1.2,stock,goods:this.goods(7,this.on('tinder')?['med','tent']:['med'])});
    this.had=this.had.filter(g=>!stock.includes(g)||this.owned(g));return true
   }
  if(r==='relay'||r==='vault')return this.relay(m,q,x,r,who,L);
  if(r==='trap')return this.trapLine(who,x,L);
  const a=await this.ask(L,'room',{r,x,who}),b=who.find(o=>o.i===a.by)||L,focus=b===L||this.all?a.focus:0,loot=async(n,it,roll)=>{
    // 撤离信标会重置房间，学识只在首次打开同一只箱子时发放。
    const lore=r==='chest'&&!x.loreChest?.includes(x.in);if(lore){(x.loreChest??=[]).push(x.in);this.lore++}
    const g=this.R()<(r==='door'?.38:.55)?this.drop(n,who):null,c=this.split(who,6+x.lv*2);if(it)this.add(b,it);await this.ev('room',{r,b,a,q:roll,ok:1,g,c,it,lore});if(g)await this.share(who,[g])};
  if(r==='door'){
   if(!who.includes(b)||b.dead||a.by!=null&&b.i!==a.by)return false;
   if(a.act==='tool'){
    const h=this.lockpick12(L,b);if(!h)return false;
    this.take(h,'pick');await loot(x.lv+1,this.item());return true
   }
   if(a.act!=='try'||!['tal','str'].includes(a.at))return false;
   if(this.fx(b,'unlock')){await loot(x.lv+1,this.item());return true}
   const {slots,need}=this.gate12(x,b),k=this.test(b,a.at,slots,focus);
   if(k.k<need){
    const l=a.at==='str'?[[b,this.lash(b,.12)]]:[];
    await this.ev('room',{r,b,a,q:k,ok:false,l});return false
   }
   await loot(x.lv+1,null,k);return true
  }
  if(a.act==='skip')return true;
  /* 箱子：三成多是陷阱 */
  // 直接开箱时寻宝者化解拟态，领取普通箱奖励。先侦查仍可主动迎战获取更高阶掉落。
  const expert=who.some(o=>!o.dead&&this.fx(o,'detectMimic'));
  const bad=this.R()<.36&&!(expert&&a.act==='open');let safe=false;
  if(a.act==='look'){
   // 寻宝者的辨识只对参加这间地牢的存活队员生效，无需消耗侦查人的理智。
   const k=expert?null:this.test(b,'awr',3,focus);
   safe=expert||k.k>=2;
   await this.ev('room',{r,b,a,q:k,ok:safe,look:1,bad})
  }
  if(a.act==='look'&&(!safe||bad)){
   const decision=await this.ask(L,'mimicChoice',{known:safe,who,x});
   if(decision!=='fight')return true
  }
  if(bad){if(!safe)await this.ev('mimic',{b});const P=this.pools[x.nat];if(!await this.battle(L,q,{foes:x.lv>1?[this.pick(P.c),this.pick(P.a)]:[this.pick(P.b),this.pick(P.a)],who,den:1,zone:x.lv,edge:safe?1:-1}))return false}who=who.filter(o=>!o.dead);await loot(x.lv+(bad?1:0),this.item());return true},
 /* 接力按全队合计命中结算。绝境高星的控制台减少格数，但每格都必须命中。 */
 async relay(m,q,x,r,who,L){
  const R=RELAY[r],spec=this.relaySpec12(x,r,who.length),n=spec.n;
  let k,best;
  // 重试只清空本轮命中，保留已花的理智和受到的伤害。仅成功时发一次奖励。
  for(let attempt=1;;attempt++){
   const l=[];
   await this.ev('relay0',{r,x,who,attempt});
   for(let i=0;i<who.length;i++){
    const o=who[i],at=[...R.at].sort((a,b)=>this.st(o,b)-this.st(o,a))[0];
    const a=await this.ask(o,'relay',{r,x,who,at,i,l:[...l],spec,attempt});
    const roll=this.test(o,at,spec.slots,a?.focus||0);
    l.push({m:o,at,q:roll});
    await this.ev('relay',{r,x,o,at,q:roll,l:[...l],who,attempt})
   }
   k=l.reduce((s,e)=>s+e.q.k,0);
   if(k>=spec.need){best=k>=spec.best;break}
   if(r==='vault'){
    await this.ev('relayEnd',{r,k,n,ok:false});
    const P=this.pools[x.nat];
    return this.battle(L,q,{foes:x.lv>1?[this.pick(P.c),this.pick(P.b)]:[this.pick(P.b),this.pick(P.b)],who,den:1,zone:x.lv,edge:-1})
   }
   const damage=who.map(o=>[o,this.lash(o,RULE.relay.hurt/100)]);
   await this.ev('relayEnd',{r,k,n,ok:false,retry:true,l:damage,attempt})
  }
  const c=this.split(who,(best?12:6)+x.lv*3),xp=this.exp(who,10+x.lv*6),it=best||r==='vault'?this.item():null;if(it)this.add(L,it);await this.ev('relayEnd',{r,k,n,ok:true,best,c,xp,it});await this.level(who);const g=r==='vault'?[this.drop(Math.min(4,x.lv+1),who),null]:best&&this.R()<.35?[this.drop(Math.min(4,x.lv+1),who)]:[];await this.share(who,g);return true}
});
if(typeof module!=='undefined'){module.exports={Game}}
