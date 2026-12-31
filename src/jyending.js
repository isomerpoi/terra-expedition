/* 只给带 jy_ends3 的新界园局启用。信物不进装备栏，不改原有掉落和易与价格。 */
const JY_PATHS3={
 1:{site:'见字祠',boss:['jyYi','jyLiang','jyLiang'],trace:'在录籍塔将拓片交给梁。未集齐改线信物时，登见字祠依律试阵。胜后易授玉尺「未建尺」。',act:'依律试阵',icon:245,chain:[245]},
 2:{site:'见字祠',boss:['jySui','jyRem'],trace:'在是非境「榆蝶」取隐蝶墨，至留影祠或录籍塔点墨显字。也可先拓碑，再入是非境合墨。携墨化残碑登顶，奉碑行仪。',act:'奉碑行仪',icon:214,chain:[213,214]},
 3:{site:'岁陵裂隙 · 始末陵',boss:['jyWang'],trace:'在硅基伥棋局或藏宝阁易与时接下黑子「云与漆」。登见字祠交接，沿东南断崖石径下至始末陵，入望的棋局。',act:'交接云与漆',icon:215,chain:[215]},
 4:{site:'明灭顶 · 岁识',boss:['jyHou','jyJu'],trace:'在是非境深处寻得无封长盒。再探另一境，借人与岁兽的记忆启盒，取无墨长卷。登顶展卷破障，入岁识见往日大狩猎。',act:'展卷破障',icon:218,chain:[217,218]},
 5:{site:'来去处',boss:['jyQiao','jyBody'],trace:'在是非境「故肆」或见字祠无字碑旁，借追忆仪点墨唤出“小磨唧”。携云与漆和墨伥入祠，应望筹谋，收下忘生珍珑。',act:'随小磨唧入来去处',icon:216,chain:[219,220,215,216]}
};
function jyState3(){
 return {aim:0,tales:[],scroll:0,stone:0,mo:0,guide:0,hunt:0,trace:0,offered:[],log:[],route:0,rift:0,won:0,tries:0,record:null}
}
const jyRoutes3=s=>s.route?[s.route]:s.guide&&s.mo?[5]:[s.hunt&&4,s.stone&&3,s.scroll===2&&2].filter(Boolean);
const jyPossible3=s=>jyRoutes3(s)[0]||1;
// 沿用第三期的二进度槽和事件编号。信物随交接归入选定的行仪，旧档中并存的分支仍原样保留。
const jyMotifs3=s=>{
 const ids=[s.won===1&&245,s.scroll===1&&213,s.scroll===2&&214,s.stone&&215,
  s.trace&&!s.hunt&&217,s.hunt&&218,s.mo&&220,s.guide&&216];
 return ids.filter(n=>n&&(!s.route||JY_PATHS3[s.route].chain.includes(n))).map(n=>[n,JY_DATA3.relics[n].name,true])
};
const jyDepth3=j=>new Set(j.vaults).size;
// 引路只是一项行程建议。人工指挥可以随时离开树洞，也能在取得更多信物后改变选择。
Object.assign(Game.prototype,{
 jyStory3(){
  const s=this.sx.jy.finale;
  const boss=MQ_JIEYUAN.at(-1);
  if(!s.route){
   const paths=jyRoutes3(s);
   if(!paths.length)return MQ_JIEYUAN;
   const text=paths.map(i=>JY_PATHS3[i].act).join('、');
   return [...MQ_JIEYUAN.slice(0,-1),{...boss,n:'见字祠 · 交接信物',speaker:'见字祠',
    d:'登顶后交接信物，可选'+text,say:['拓片交接在即。携带的信物已改变见字祠的去向。',text]}]
  }
  if(s.route===1)return MQ_JIEYUAN;
  const d=JY_DATA3.ends[s.route],p=JY_PATHS3[s.route];
  return [...MQ_JIEYUAN.slice(0,-1),{...boss,n:p.site+' · '+d.stage,d:s.rift?'引镇仪入岁陵。循东南石阶下至始末陵，迎战望。':d.desc,
    say:[d.desc],speaker:p.site}]
 },
 jyAim3(){
  const p=this.sx.jy.finale;
  if(!p.aim)p.aim=this.pick([1,2,3,4,5]);
  return p.aim
 },
 async jyAsk3(m,kind,title,body,items,prefer=0,icon=0){
  // 即使是远离玩家的小队成员拾取信物，也让本局的指挥者作出选择。
  const who=m.human?m:this.crewA.find(o=>o.human)||m;
  const d={kind,title,body,choices:items.map(x=>x[1]),prefer3:Math.max(0,items.findIndex(x=>x[0]===prefer)),icon3:icon};
  const i=await this.ask(who,'jyChoice',d);
  const id=Number.isInteger(i)&&items[i]?items[i][0]:items.at(-1)[0];
  const s=this.sx.jy.finale;
  s.log.push([kind,id,m.cell,who.i,this.day]);
  return id
 },
 async jyScroll3(m,site){
  const j=this.sx.jy,s=j.finale;
  if(s.route||s.scroll===2||!j.rubbing)return;
  const prefer=this.jyAim3()===2;
  if(!s.scroll){
   if(!await this.jyAsk3(m,'scroll3',site+' · 隐蝶墨',JY_DATA3.relics[213].desc+' 收下此墨，再将是非境的所见与拓片相合。',
    [[1,'收下隐蝶墨'],[0,'暂且搁下']],+prefer,213))return;
   s.scroll=1
  }
  if(s.tales.length&&await this.jyAsk3(m,'ink3',site+' · 墨化残碑',JY_DATA3.relics[214].desc+' 将隐蝶墨点在残碑拓片上，便可登见字祠奉碑行仪。',
     [[1,'点墨显字'],[0,'留白']],+prefer,214))s.scroll=2
 },
 async jyBlack3(m,site){
  const s=this.sx.jy.finale;
  if(s.route||s.stone)return;
  const prefer=[3,5].includes(this.jyAim3());
  if(await this.jyAsk3(m,'black3',site+' · 云与漆',JY_DATA3.relics[215].desc+' 接下这枚黑子，可在见字祠交接。',
     [[1,'接下黑子'],[0,'不入棋局']],+prefer,215))s.stone=1
 },
 jyTownKey3(m){
  const j=this.sx.jy,s=j.finale,p=this.map.sites;
  if(s.route||this.q(m).x?.sg)return '';
  if(m.cell===p.藏宝阁&&j.trade&&!s.stone)return '藏宝阁';
  if(s.scroll===2||s.scroll&&!s.tales.length)return '';
  return m.cell===p.留影祠&&j.rubbing?'留影祠':m.cell===p.录籍塔&&j.tower?'录籍塔':''
 },
 async jyTown3(m,manual=false){
  const key=this.jyTownKey3(m),s=this.sx.jy.finale;
  if(!key||!manual&&s.offered.includes(key))return;
  if(!s.offered.includes(key))s.offered.push(key);
  if(key==='藏宝阁')await this.jyBlack3(m,'藏宝阁 · 易与');
  else await this.jyScroll3(m,key)
 },
 async jyTale3(m,q,x){
  const s=this.sx.jy.finale,stride=x.maze5?100:10,cell=q.i*stride+x.in;
  if(s.route||s.tales.some(v=>Math.floor(v/stride)===q.i)||m.dead||this.over)return;
  s.tales.push(cell);
  const items=[];
  if(!s.scroll)items.push([2,'榆蝶 · 取隐蝶墨']);
  if(!s.mo)items.push([5,'故肆 · 点墨生器，唤出小磨唧']);
  if(!items.length)return;
  items.push([0,'继续探路']);
  const aim=this.jyAim3(),a=await this.jyAsk3(m,'tale3','是非境 · 志异',
    (!s.scroll?'「榆蝶」　'+JY_DATA3.relics[213].desc:'')+(!s.mo?'「故肆」　追忆仪旋转不息，剥露岁苏醒的种种可能。点墨生器，代理人以共同的记忆喂养的墨伥“小磨唧”探出头来。':''),
    items,items.some(z=>z[0]===aim)?aim:0,!s.scroll?213:219);
  if(a===2)s.scroll=1;
  if(a===5)s.mo=1;
  if(this.sx.jy.rubbing&&s.scroll===1)await this.jyScroll3(m,'是非境')
 },
 async jyDepthEvent3(m){
  const j=this.sx.jy,s=j.finale;
  if(s.route||s.hunt||m.dead||this.over)return;
  const count=jyDepth3(j);
  if(count===1){
   s.trace=await this.jyAsk3(m,'trace3','是非境深处 · 无封长盒',JY_DATA3.relics[217].desc+' 再探另一处是非境深处，借人与岁兽共同的记忆，方能启盒开卷。',
     [[1,'携盒再探一境'],[0,'照常赶路']],+(this.jyAim3()===4),217)
  }else if(count>=2){
   const a=await this.jyAsk3(m,'hunt3','志异 · 无墨长卷','两处是非境的残识在此重合。'+JY_DATA3.relics[218].desc+' 长卷现，前路开，始末诞亡处，虚实交会。',
     [[1,'启盒取无墨长卷，破开障壁'],[0,'退回人间']],+(s.trace||this.jyAim3()===4),218);
   if(a)s.hunt=1;
   s.trace=0
  }
 },
 jyDetour3(){
  const j=this.sx.jy;
  return !!(j.finale.trace&&!j.finale.route&&jyDepth3(j)<2&&this.denNext()!==this.map.boss&&this.stormIn()>3)
 },
 jyBind3(){
  const s=this.sx.jy.finale,W=this.map,C=W.cells;
  if(!s.rift)return;
  const first=C[W.sites.见字祠],last=C[W.sites.岁陵裂隙];
  first.go=true;last.go=true;W.boss=last.i;
  const d=bfs(C,last.i);for(const q of C)q.db=d[q.i]
 },
 async jySummit3(m,q){
  const s=this.sx.jy.finale;
  if(s.route)return q.i===this.map.boss;
  const aim=this.jyAim3();
  if(s.stone&&!s.mo){
   if(await this.jyAsk3(m,'mo3','见字祠 · 点墨生器','无字碑旁，追忆仪仍在旋转，剥露岁苏醒的种种可能。'+JY_DATA3.relics[220].desc+' 一点墨色，尚存颉的一缕生机。',
    [[1,'借追忆仪唤出小磨唧'],[0,'只交接黑子']],+(aim===5),219))s.mo=1
  }
  if(s.stone&&s.mo&&!s.guide){
   if(await this.jyAsk3(m,'guide3','见字祠 · 忘生珍珑',JY_DATA3.relics[216].desc+' 望已布好终局，托人类将代理人的未来带出岁陵。',
     [[1,'应望筹谋，收下忘生珍珑'],[0,'留在祠中']],+(aim===5),216))s.guide=1
  }
  const paths=jyRoutes3(s);
  if(!paths.length)paths.push(1);
  const pref=paths.includes(aim)?aim:paths[0],p=JY_PATHS3[pref];
  const opts=paths.map(id=>[id,JY_PATHS3[id].act]);
  opts.push([0,'回去整备']);
  const a=await this.jyAsk3(m,'summit3','见字祠 · '+(paths.length===1?JY_DATA3.ends[pref].stage:'交接信物'),
    paths.length===1?[
     '',JY_DATA3.ends[1].desc+' 试阵告成，易将授予玉尺「未建尺」。',
     '奉上墨化残碑。蝶驻墨端，被抹去的记述重现。见字祠前，“岁”与怨骸一同自半梦中显形。',
     '黑子落下，引镇仪入岁陵。绝顶东南，石径陡然下沉。沿岁陵裂隙下至始末陵，迎战望。高度 负玖玖玖丈。',
     '明灭顶 · 岁识　高度 负玖玖玖丈。展开无墨长卷，破开虚实障壁。于岁识中见往日大狩猎，迎战后兽与矩兽。',
     '忘生珍珑已在手中。“小磨唧”从碑旁探出头，领你往来去处。人所能见，能及，能定的尽头。'
    ][pref]:'几件信物各有所指。择一行仪，交接后去向即定。',opts,pref,p.icon);
  if(!a){
   const dest=m.prev!==q.i&&this.map.cells[m.prev]?.go?m.prev:q.nb.find(k=>this.map.cells[k].go&&!this.map.cells[k].x);
   if(dest!=null)m.cell=dest;
   await this.ev('jyRetreat3',{m,see:1});return false
  }
  s.route=a;
  const r=JY_PATHS3[a],x={t:'boss',foes:[...r.boss],lv:0,n:r.site,final3:a};
  if(a===3){
   const dest=this.map.cells[this.map.sites.岁陵裂隙];
   q.x={t:'sight',n:'见字祠'};dest.x=x;dest.seen=true;
   s.rift=1;this.jyBind3();
   await this.ev('jyRift3',{m,q,dest,see:1});return false
  }
  q.x=x;return true
 },
 // 行军重载后，人机要记得本轮已在哪一站补给、购票和拜访，避免重复决策。
 jyMemo3(m){return {vis:m.vis,wt:m.wt,seenT:m.seenT,seenN:m.seenN}},
 jyHash3(a,s){
  s('jy_ends3');a(this.map.boss);
  for(const m of this.team)s(JSON.stringify(this.jyMemo3(m)));
  for(const name of ['见字祠','岁陵裂隙']){
   const q=this.map.cells[this.map.sites[name]];
   a(+q.go);s(q.x?.t||'');a(q.x?.final3||0)
  }
  const B=this.B;if(!B?.final3)return;
  s(JSON.stringify(B.final3));
  for(const u of [...B.foes,...B.team]){
   s(JSON.stringify(u.j3||{}));a(u.polarity);a(u.jyFlipped);a(u.it?.tg?.m?.i??-1);
   a(u.t*1000);a(u.shift||0);a(u.sh);a(u.hp);a(u.n);a(u.ch);a(u.gone);a(u.ran);
   s(u.k||'');s(u.it?.title||'');s(u.it?.k||'');a((u.it?.pow||0)*10000);a((u.atk||0)*10000)
  }
 }
});
