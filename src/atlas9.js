/* 地图奇观。位置和库存保存在普通地块 x 内，不另建存档。 */
const ATLAS9={
 light9:{un:'w_light',n:'伊比利亚灯塔',d:'点亮灯塔，揭示周围 9 格海陆。每座灯塔只需点亮一次。',model:'w_light',cat:'event',icon:'lamp',act:'点亮灯塔',count:7,gap:13},
 trainer9:{un:'w_trainer',n:'巡回训练大师',d:'支付源石锭，任选一项基础属性永久 +2，或改修流浪者。每位干员在每位导师处限一次。',model:'w_trainer',cat:'trade',icon:'star',act:'接受特训',count:5,gap:12},
 fountain9:{un:'w_fountain',n:'安玛圣泉',d:'唤醒萨米祖灵净泉，医疗支援 +1。已达上限时不消耗泉水。',model:'w_fountain',cat:'heal',icon:'heal',act:'汲取圣泉',count:4,gap:13},
 monument9:{un:'w_monument',n:'坍缩纪念碑',d:'摧毁纪念碑，坍缩 -1。当前没有坍缩时可推迟下次坍缩。',model:'w_monument',cat:'cloud',icon:'chaos',act:'摧毁纪念碑',count:5,gap:11},
 pool9:{un:'w_pool',n:'远古折跃台',d:'仅当前干员可折跃至另一座已经探明的折跃台。折跃后结束本次行动。',model:'w_pool',cat:'boon',icon:'up2',act:'选择折跃点',count:6,gap:12},
 watch9:{un:'w_watch',n:'静潮守望塔',d:'无需登塔。停船于周围 7 格内可避开海嗣巨兽伏击，海域原有敌人仍会拦截。',model:'w_watch',cat:'quest',icon:'ship',count:9,gap:15},
 ritual9:{un:'w_ritual',n:'祭邪装置',d:'取下芙尔妲密文板，可抑制坍缩、驱散灾厄或呼叫医疗支援。每座限一次。',model:'w_ritual',cat:'cloud',icon:'chaos',act:'处置密文板',count:3,gap:14},
 table9:{un:'w_table',n:'雪祀石桌',d:'献出自身最大生命的 25%，选择一项密文板仪式效果。无法献出最后 1 点生命。',model:'w_table',cat:'cloud',icon:'heal',act:'献血启仪',count:4,gap:12},
 casino9:{un:'w_casino',n:'龙门掷骰坊',d:'押自己的源石锭，运气 3 格命中至少 2 格可赢得等额奖励，失败损失赌注。每人每处每天一次，不可专注。',model:'w_casino',cat:'trade',icon:'fair',act:'选择赌注',count:4,gap:12},
 fish9:{n:'洄游鳞群',d:'运气检定 3 格，不可专注。每命中一格获得 2 枚源石锭，全部命中时额外获得 6 枚。鳞群随后散去。',model:'w_fish',cat:'event',icon:'ship',act:'抛竿捕捞',count:20,gap:9}
};
const ATLAS_STATS9=Object.keys(AT);
Object.assign(Game.prototype,{
 setupAtlas9(){
  const {cells:C,main}=this.map;
  // 每种地点独立取种。解锁奇观不会改变主线、装备、天气或检定的随机序列。
  let seq=0;this.watchIds9=[];
  for(const [t,w] of Object.entries(ATLAS9)){
   const R=rng(this.seed^Math.imul(++seq,0x9e3779b9));
   if(w.un&&!this.un.includes(w.un))continue;
   if(t==='watch9'&&!this.on('kraken')||t==='monument9'&&!this.on('chaos'))continue;
   const sea=t==='watch9'||t==='fish9',used=[];
   const pool=(sea?C:main).filter(q=>!q.x&&!q.pl&&!q.cl&&!q.neck&&q.sub===undefined&&q.hd>3&&
    (sea?q.sea>=2&&q.sea<=(t==='watch9'?9:6):q.go&&q.db>4&&q.db<FAR&&q.dt>=1&&
     (t!=='light9'||q.sn?.length)));
   for(let j=0;j<w.count;j++){
    const candidates=pool.filter(q=>!q.x&&used.every(o=>hexd(o,q)>=w.gap));
    if(!candidates.length)break;
    // 第一处尽量靠近起点，其余散布全图。
    const near=j===0?candidates.filter(q=>q.hd<=14):[],l=near.length?near:candidates;
    const q=l[Math.floor(R()*l.length)];
    q.x={t,atlas9:1,n:t==='pool9'?w.n+' · '+(j+1):w.n};
    if(t==='watch9'||t==='light9')q.seen0=1;
    if(t==='watch9')this.watchIds9.push(q.i);
    used.push(q)
   }
  }
 },
 guardedSea9(q){
  return !!q?.sea&&this.watchIds9.some(i=>{const p=this.map.cells[i];return p.x?.t==='watch9'&&hexd(q,p)<=7})
 },
 atlasReady9(m,x){
  if(!x?.atlas9||!ATLAS9[x.t]?.act||x.lit)return false;
  if(x.t==='trainer9'&&x.trained?.includes(m.i))return false;
  if(x.t==='casino9'&&x.played?.[m.i]===this.day)return false;
  return true
 },
 poolTargets9(m){
  const q=this.q(m);
  return this.map.cells.filter(p=>p!==q&&p.seen&&!p.sea&&p.go&&p.x?.t==='pool9').sort((a,b)=>hexd(a,q)-hexd(b,q)||a.i-b.i)
 },
 canCalm9(){return this.on('chaos')&&(this.ca.n>0||this.ca.nx-this.hx()<=this.chaosRule.every[this.hard]*1.5)},
 atlasCost9(m){return Math.ceil(this.maxhp(m)*.25)},
 atlasChoices9(m,x){
  const t=x.t;
  if(!this.atlasReady9(m,x))return [];
  const one=(key,n,s='',off=false,more={})=>({key,n,s,off,...more});
  if(t==='light9')return [one('light','点亮透镜','照亮周围 9 格地形与地点')];
  if(t==='pool9')return this.poolTargets9(m).map(q=>one(q.i,q.x.n,(NAT.find(n=>n.id===q.of)?.cn||'荒野')+' · 相距 '+hexd(q,this.q(m))+' 格'));
  if(t==='fish9')return [one('fish','收线','每格 +2，满检共 12 枚源石锭',false,{at:'luk',c:3,need:0,nf:1})];
  if(t==='casino9')return [5,10,20].map(c=>one(c,'押 '+c+' 枚源石锭','持有 '+m.coin+' · 胜负各 '+c+' 枚',m.coin<c,{at:'luk',c:3,need:2,nf:1}));
  if(t==='trainer9'){
   const c=this.price(22);
   const choices=ATLAS_STATS9.map(k=>{const v=this.st(m,k);return one(k,AT[k]+' '+v+' → '+Math.min(95,v+2),v>93?'当前属性过高，无法提升 2 点':c+' 枚源石锭 · 持有 '+m.coin,v>93||m.coin<c)});
   if(!m.plus.wander9)choices.push(one('wander9','转为流浪者',c+' 枚 · 本局基础六维 70、运气 55，停用原职业和职业技能，保留装备。',m.coin<c));
   return choices
  }
  const cost=t==='table9'?this.atlasCost9(m):0,need=cost?'献出 '+cost+' 点生命 · ':'';
  const opts=t==='fountain9'?['life']:t==='monument9'?['chaos']:this.devOpts();
  const max=this.on('life')?RULE.life.max:99;
  return opts.map(k=>{
   if(k==='life')return one(k,'呼叫医疗支援',need+'支援 +1 · 当前 '+this.hope+'/'+max,this.hope>=max||m.hp<=cost);
   if(k==='chaos')return one(k,'抑制坍缩',need+(this.ca.n?'坍缩 -1 · 当前 '+this.ca.n:'延后下一坍缩节点'),!this.canCalm9()||m.hp<=cost);
   const s=this.scgs(),x=s.find(v=>v.up)||s.sort((a,b)=>a.at-b.at)[0];
   return one(k,'驱散灾厄',need+(x?FOES[SCG[x.w].f].cn+' · 不掉落战利品':'暂无灾厄'),!x||m.hp<=cost)
  })
 },
 async explore9(m,q,x){
  if(this.q(m)!==q||q.x!==x||m.dead||!this.atlasReady9(m,x))return 'free';
  const t=x.t,opts=this.atlasChoices9(m,x);
  const answer=await this.ask(m,'atlas9',{x,opts});
  // 联机等待期间可能有赠金、装备变更，按现况重新核对。
  if(m.dead||m.cell!==q.i||q.x!==x||!this.atlasChoices9(m,x).some(o=>o.key===answer&&!o.off&&opts.some(p=>p.key===o.key&&!p.off))){
   await this.ev('tileEnd',{m});return 'free'
  }
  const result=async(text,extra={})=>this.ev('atlasResult9',{m,x,text,see:1,...extra});
  if(t==='light9'){
   x.lit=1;const n=this.reveal(q.i,9);await result('灯塔已点亮 · 新揭示 '+n+' 格')
  }else if(t==='trainer9'){
   const c=this.price(22);m.coin-=c;(x.trained??=[]).push(m.i);
   if(answer==='wander9'){
    this.dirty(m,()=>{m.plus.wander9=1},false);
    await result('转为流浪者 · 宝物与训练加成保留 · 源石锭 −'+c);return 'free'
   }
   this.dirty(m,()=>m.plus[answer]=(m.plus[answer]||0)+2,false);
   await result(AT[answer]+' 永久 +2 · 源石锭 −'+c)
  }else if(t==='fish9'||t==='casino9'){
   const roll=this.roll(this.st(m,'luk'),3);
   const income=t==='fish9'?roll.k*2+(roll.all?6:0):roll.k>=2?answer:-answer;
   m.coin+=income;
   if(t==='fish9')q.x=null;
   else (x.played??={})[m.i]=this.day;
   await result('源石锭 '+(income>=0?'+':'')+income,{q:roll,ok:income>0})
  }else if(t==='pool9'){
   await this.ev('tileEnd',{m});
   m.cell=answer;delete m.prev;this.reveal(answer,3);this.rememberGoals();
   await this.ev('warp',{m,who:[m],to:answer,pool:1});
   await this.deliver(m,this.q(m));await this.mourn(m);return 'end'
  }else{
   const cost=t==='table9'?this.atlasCost9(m):0;
   m.hp-=cost;q.x=null;
   await this.ev('tileEnd',{m});
   await this.ev('atlasSpent9',{m,x,see:1});
   if(cost)await this.ev('ache',{m,k:'cult',n:cost});
   await this.device(m,t,answer)
  }
  return 'free'
 },
 candyStock9(x){
  const base=(this.day+((this.seed>>>0)%7))%ATLAS_STATS9.length;
  return [0,2,4].map(i=>ATLAS_STATS9[(base+i)%ATLAS_STATS9.length])
 },
 async buyCandy9(m,x,at){
  if(this.q(m).x!==x||x.t!=='night'||!this.night()||m.dead||!this.candyStock9(x).includes(at)||
   x.candy9?.[at]===this.day||this.st(m,at)>=95)return false;
  const cost=this.price(15);if(m.coin<cost)return false;
  (x.candy9??={})[at]=this.day;m.coin-=cost;
  this.dirty(m,()=>m.plus[at]=(m.plus[at]||0)+1,false);
  await this.ev('candy9',{m,at,cost});return true
 }
});
Brain.prototype.atlasWorth9=function(m,x){
 const g=this.g;
 if(!g.atlasReady9(m,x)||x.t==='pool9'||x.t==='casino9')return 0;
 if(x.t==='light9'||x.t==='fish9')return 7;
 if(x.t==='trainer9'&&m.coin<55||x.t==='table9'&&m.hp<g.maxhp(m)*.8)return 0;
 const ok=g.atlasChoices9(m,x).some(o=>!o.off&&(x.t!=='trainer9'||o.key===m.d.main));
 return !ok?0:x.t==='trainer9'?6:g.ca.n>=2||g.hope<1?16:8
};
Brain.prototype.atlas9=function(m,{x,opts}){
 const enabled=opts.filter(o=>!o.off);
 if(m.human)return null;
 if(x.t==='light9'||x.t==='fish9')return enabled[0]?.key;
 if(x.t==='trainer9')return m.coin>=55?enabled.find(o=>o.key===m.d.main)?.key:null;
 if(x.t==='casino9'||x.t==='pool9'||x.t==='table9'&&m.hp<this.g.maxhp(m)*.8)return null;
 if(!enabled.length)return null;
 const keys=enabled.map(o=>o.key),key=this.device(m,{opts:keys});
 return keys.includes(key)?key:keys[0]
};
