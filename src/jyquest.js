/* 只在 un 包含 map_jieyuan 的对局内调用。问答交给 Game，动画不推动进度。 */
function jyState(jy2=false){
 return {...(jy2?{cash:null,draws:{},times:0,cap:0,sculptures:0,pay:0,trials:[]}:{}),coins:null,cast:-1,by:-1,subdued:0,gallery:0,inn:0,cable:0,rubbing:0,trade:0,tower:0,
         vaults:[],turns:0,beams:0,breaks:0,seal:0}
}
const jySide=v=>v?'明':'晦';
const jyRoomName=r=>typeof r==='number'?['器伥','字伥','深处 · 镇抚'][r]:
 ({chest:'宝箱',pool:'寒潭',trap:'机关',jyTale:'志异'})[r]||'回廊';
const jyRoomLabel2=(x,i)=>{
 if(x.maze5)return jyNode5(x,i)[0];
 const v=x.rm0[i];
 return x.trial2&&typeof v==='number'?v===2?x.trial2:JY_FOES2[x.fl[v][0]].cn:jyRoomName(v)
};
const jyDir=(from,to)=>{
 const [x,y]=JY_ROOMS[from],[u,v]=JY_ROOMS[to];
 return v<y?'北':v>y?'南':u<x?'西':'东'
};
function jyAdjacent(x,k=x.pos){
 if(x.maze5)return jyLinks5(x,k);
 return JY_LINKS[k].filter(i=>x.rm[i]!==2||!x.rm.includes(0)&&!x.rm.includes(1))
}
function jyNext(x){
 if(x.maze5)return jyNext5(x);
 // 求到最近未访房间的第一步，允许绕路经过已清空的廊道。玩家不受此建议约束。
 const Q=[x.pos],path=new Map([[x.pos,null]]);
 for(let j=0;j<Q.length;j++){
  const v=Q[j];
  for(const i of jyAdjacent(x,v)){
   if(path.has(i))continue;
   path.set(i,v===x.pos?i:path.get(v));Q.push(i);
   if(x.rm[i]!==null)return path.get(i)
  }
 }
 return null
}
Object.assign(Game.prototype,{
 jyHash(a,s){
  s('map_jieyuan');s(JSON.stringify(this.sx.jy));
  if(this.jy2)this.jyHash2(a,s);
  if(this.jy3)this.jyHash3(a,s);
  if(this.jy5)this.jyHash5(a,s);
  for(const i of this.map.dens){
   const x=this.map.cells[i].x;if(!x?.jy)continue;
   a(i);a(x.pos);a(x.in??-1);a(x.vis);a(x.visited);a(x.walk);a(x.cp);
   s(x.rm0.join('|'));s(x.tales.join('|'));
   for(const f of x.fl)s(f.join('|'))
  }
  if(this.sx.den9){
   const p=this.sx.den9;a(p.at);a(p.by);a(p.k);a(p.turn);a(p.n);s(p.who.join());a(p.travel?1:0);a(p.travel?.sailing)
  }
  if(this.B?.jy){
   s(JSON.stringify(this.B.jy));
   for(const u of [...this.B.team,...this.B.foes]){a(u.polarity);a(u.jyFlipped)}
  }
 },
 jyPrey(){
  const ref=this.q(this.lead());
  let v=null,dist=FAR;
  for(const q of this.map.main)if(q.x?.t==='foe'&&q.x.foes.some(k=>k!=='jyBeast')){
   const d=hexd(q,ref);if(d<dist){v=q.i;dist=d}
  }
  return v??this.denNext()
 },
 jyCanCast(m){
  if(this.jy5)return this.jyReady5(m);
  return this.isJY&&m.cell===this.map.sites.听运亭&&this.q(m).x?.t==='town'&&!this.q(m).x.sg&&this.sx.jy.cast!==this.day
 },
 async jyCoin(m){
  if(!this.jyCanCast(m))return;
  if(this.jy5)return this.jyCast5(m);
  const j=this.sx.jy;
  const pick=await this.ask(m,'jyChoice',{kind:'coin',title:'听运亭 · 通宝卜算',
   body:this.jy2?'花钱、衡钱、厉钱各一枚。钱效当日全队共享，晦明按席位留至见字祠。每天可投一次，不消耗源石锭。':'投三枚通宝，各记晦明。依小队席位顺序定下见字祠试阵时的初相。每天可投一次，不消耗源石锭。',
   choices:['投下通宝','稍后再来']});
  if(pick!==0)return;
  j.coins=[0,1,2].map(()=>this.R()<.5?0:1);j.by=m.i;j.cast=this.day;
  if(this.jy2)this.jyDraw2(j);
  await this.ev('jyCoin',{m,coins:[...j.coins],see:1});this.rememberGoals()
 },
 async jyVisit(m,x){
  if(this.q(m).x!==x||x.sg)return;
  const j=this.sx.jy,p=this.map.sites;
  if(this.jyL&&this.jyInShopL(m))j.liu.known=1;
  if(m.cell===p.听运亭&&!j.coins)await this.jyCoin(m);
  if(m.cell===p.观景长廊)j.gallery=1;
  if(m.cell===p.迎客楼)j.inn=1;
  if(m.cell===p.留影祠&&!j.rubbing&&this.sx.core){
   const a=await this.ask(m,'jyChoice',{kind:'rubbing',title:'留影祠 · 拓印残碑',
    body:'祠后悬瀑落入寒潭。云青萍扶正残碑，请你将碑上的字迹拓下，护送到园心。',
    choices:['拓印残碑','稍后再来']});
   if(a===0)j.rubbing=1
  }
  if(m.cell===p.藏宝阁&&j.rubbing&&!j.trade){
   // 同一批原版货架，选择看清现货或押一次随机换货。没有额外奖励或货币。
   const a=await this.ask(m,'jyChoice',{kind:'trade',title:'藏宝阁 · 易与',
    body:'绩拈着织梭，锦缎下露出几件藏品。“虚实各有经纬。眼下看得见的，换作未曾见过的，诸位怎么选？”',
    stock:x.stock.filter(Boolean),choices:['实 · 留下眼前的藏品','虚 · 换过这批藏品']});
   j.trade=a===1?2:1;
   if(j.trade===2&&!this.redo(x,true))j.trade=1
  }
  if(m.cell===p.录籍塔&&j.trade&&!j.tower){
   const a=await this.ask(m,'jyChoice',{kind:'tower',title:'录籍塔 · 园心',
    body:'展柜里是古籍孤本，谢绝拍照。游人至此须折返。梁在此等候接收拓片，引诸位往见字祠去。',
    choices:['交接拓片','稍后再来']});
   if(a===0)j.tower=1
  }
  if(this.jy3)await this.jyTown3(m);
  this.rememberGoals()
 },
 jyFormation(B){
  const j=this.sx.jy;
  B.jy={round:0,beam:null,owner:0};
  for(const t of B.team)t.polarity=j.coins?.[t.m.i]??(t.m.i&1);
  for(const u of B.foes)u.polarity=u.k==='jyYi'?1:0
 },
 async jyRound(B){
  if(B.garden2)return this.jyPhase2(B);
  const state=B.jy;
  if(state.round===B.round)return;
  const turn=!!state.round;
  state.round=B.round;
  const j=this.sx.jy;
  if(turn){
   for(const f of this.live())f.polarity^=1;
   j.turns++
  }
  const yi=this.live().find(f=>f.k==='jyYi');
  if(!yi){state.beam=null;return}
  // 每两轮承梁。梁与园主异相，合相一击即解；存续期间压制全队输出。
  if(B.round%2===1){state.beam=1-yi.polarity;j.beams++}
  state.owner=yi.polarity;
  for(const t of this.up())if(t.polarity===yi.polarity){
   const n=Math.max(1,Math.round(this.maxhp(t.m)*.06));t.sh+=n;await this.ev('shield',{t,n})
  }
  await this.ev('jyPhase',{B,turn,see:1})
 },
 async jyImpact(u,d,by){
  const B=this.B,b=B.jy,same=u.polarity===by.polarity;
  if(by.foe)return B.garden2?d*(same?.8:1.2):d*(same?.72:1.12);
  if(b.beam!==null){
   if(by.polarity!==b.beam)return d*.65;
   b.beam=null;this.sx.jy.breaks++;
   if(B.garden2)b.pair=0;
   await this.ev('jyBreak',{B,t:by,see:1})
  }
  return d*(same?.86:1.22)
 },
 jyArrive(x,k){
  if(x.maze5){if(this.jyHeld5('S_7'))this.jyPass5(x,k);return jySee5(x,k)}
  x.pos=k;x.in=k;x.visited|=1<<k;x.vis|=1<<k;
  for(const i of JY_LINKS[k])x.vis|=1<<i
 }
});
Object.assign(Brain.prototype,{
 jyChoice(m,d){return this.g.jy3&&Number.isInteger(d?.prefer3)?d.prefer3:0}
});
