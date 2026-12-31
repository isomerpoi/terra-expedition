/* ---------- 电脑队友：跟着你走，帮忙打架；没有真人的时候由 1 号带队 ---------- */
class Brain{
 constructor(g){this.g=g}
 power(ms){const g=this.g;return ms.reduce((a,m)=>{const p=1+(g.fx(m,'pct')+g.fx(m,'chp')*.2+g.fx(m,'allp')*.3)/100+m.eq.r.length*.045+m.tal.length*.05;return a+(g.atk(m)*1.45*p*(.5+g.st(m,g.kind(m).at)/160)+g.st(m,'def')*1.95+g.st(m,'res')*.8+5)*Math.sqrt(Math.max(.08,m.hp/g.maxhp(m)))*(1+g.maxhp(m)/130)},0)}
 threat(x,n=3,L=1){const g=this.g,c=x.t==='boss'?g.H.boss*(1-g.den*g.H.den):n>=3?1:n===2?.8:.6,s=g.gro(L,g.H.dh*.5,g.H.dh2*.5)*(EHP[L-1]||1),sa=g.atL(L)*(x.t==='den'?1:g.nightAtk(x));return x.foes.reduce((a,k)=>{const d=g.foeD16(k);return a+(d.atk*g.H.atk*sa*1.25+d.def*1.9+(d.res||0)*.9)*(1+d.hp*g.H.hp*s*c*(g.ftkround?1+g.chaosRule.hp[g.hard]*g.ca.n/100:1)/75)*(d.wide||d.boss?1+.13*n:1)},0)}
 /* 从这里到原初之地还要几轮：坐车一趟算一个，下车之后每轮走 4.6 格 */
 eta(m){const g=this.g,C=g.map.cells;if(g.mapId==='workshop')return Math.ceil(hexd(C[m.cell],C[g.step.at(g)])/4.6);const w=[...g.land.towns].sort((a,b)=>C[a.i].db-C[b.i].db)[0],walk=Math.ceil(C[w.i].db/4.6),d=C[m.cell].db;if(d<FAR&&d<=C[w.i].db+6)return Math.ceil(d/4.6);const r=g.land.way.get(m.cell),l=r?r.d.get(w.i):(b=>b[1]+g.land.way.get(b[0].i).d.get(w.i))(g.land.towns.map(t=>[t,hexd(t,C[m.cell])]).sort((a,b)=>a[1]-b[1])[0]);return (r?0:1)+Math.ceil(l/20)+walk}
 late(){
  const g=this.g,left=g.stormIn()-1;
  // eta 返回完整队伍轮数，日历开关不改变步速或车程。
  if(g.ftkround&&left<=this.eta(g.lead())+NIGHT_ROUNDS)return true;
  if(g.isJY)return g.open()||left<=this.eta(g.lead())+3;
  return g.den>=4||g.step.id==='boss'&&g.den>=3&&g.lv>=6&&this.avg(g.crewA)>.74||left<=this.eta(g.lead())+3
 }
 /* 带队的人想去哪：先清祸源，最后去原初之地 */
 gate5(){
  const g=this.g;if(!g.jy5)return;
  const step=g.step,target=step.at(g),p=g.map.sites;
  const closed=[target,...(step.id==='lab'?[p.回望门]:[])].filter(i=>g.map.cells[i]?.x?.sg);
  if(!closed.length)return;
  return g.map.haunts.find(i=>closed.includes(g.map.cells[i]?.x?.tw))
 }
 goal(){const g=this.g,C=g.map.cells,m=g.lead(),st=g.step.id,D=this.grave(m);if(D!==undefined)return D;if(g.jy5){const i=this.gate5();if(i!=null)return i}if(g.jy3&&g.jyDetour3())return g.denNext();if(g.open()&&this.late()&&(st==='boss'||g.mq.earlyGate11))return g.map.boss;
  const to=g.step.at(g);
  if(g.isJY)return to;
  if(['out','box','win','town','lab','ready','north'].includes(st))return to;
  if((st==='den1'||st==='den3')&&C[to]?.x?.t==='den'&&this.brave(m,C[to]))return to;
  if(st==='cloud'&&g.lv>=4&&this.avg(g.team)>.7)return g.coreNext();if(m.goal!==undefined&&C[m.goal].x&&C[m.goal].x.t==='den'&&this.brave(m,C[m.goal]))return m.goal;const S=this.prey(m);if(S!==undefined)return S;const l=g.map.dens.filter(i=>C[i].x&&C[i].x.t==='den').sort((a,b)=>C[a].x.lv-C[b].x.lv||hexd(C[a],C[m.cell])-hexd(C[b],C[m.cell]));const ok=l.filter(i=>this.brave(m,C[i]));if(ok.length)return m.goal=ok[0];return this.train(m)??l[0]??g.map.boss}
 toward(m,to){const g=this.g,C=g.map.cells;let b=null;for(const r of g.rides(m)){if((C[r.i].x||{}).sg)continue;const d=hexd(C[r.i],C[to]);if(!b||d<b.d)b={d,...r}}return b}
 /* 坐车还是走路：算出每座城到目标最少要几轮（坐一趟算 1，走路每轮 4.6 格），以及下一站去哪 */
 rail(G){const g=this.g,C=g.map.cells,k=G+'_'+g.tn;if(this._r&&this._r.k===k)return this._r;const W=q=>(G===g.map.boss?q.db:hexd(q,C[G])*1.15)/4.6,T=new Map(g.land.towns.map(t=>[t.i,W(C[t.i])])),N=new Map(),sg=i=>(C[i].x||{}).sg;for(let n=0,go=1;go&&n<8;n++){go=0;for(const t of g.land.towns){const w=g.land.way.get(t.i);if(!w||sg(t.i))continue;for(const [u,l] of w.d)if(u!==t.i&&l<=MAXR&&!sg(u)&&1+T.get(u)<T.get(t.i)-.001){T.set(t.i,1+T.get(u));N.set(t.i,u);go=1}}}return this._r={k,W,T,N}}
 fare(m){const g=this.g;return this.ticket(m)||g.team.some(o=>!o.dead&&!(o.human&&o!==m)&&o.coin>=g.icost('ticket'))}
 hop(m,G){const r=this.rail(G),u=r.N.get(m.cell);return u!==undefined&&r.W(this.g.q(m))-1-r.T.get(u)>.6?u:null}
 via(m,G){const g=this.g,C=g.map.cells,here=C[m.cell];if(hexd(C[G],here)<=12||!this.fare(m))return G;if(this.hop(m,G)!=null)return m.cell;const r=this.rail(G);let b=G,bv=r.W(here)-1;for(const t of g.land.towns)if(t.i!==m.cell&&r.N.has(t.i)&&!(C[t.i].x||{}).sg){const v=hexd(t,here)*1.1/4.6+r.T.get(t.i);if(v<bv){bv=v;b=t.i}}return b}
 avg(l){return l.reduce((a,m)=>a+m.hp/this.g.maxhp(m),0)/l.length}
 ticket(m){return this.g.freeRide()||!!this.g.holder(m,'ticket')}
 tent(m){
  const g=this.g;
  if(m.ail.fro||m.hp/g.maxhp(m)<.75)return 'rest';
  if(m.san<=1&&m.san<g.st(m,'san'))return 'meditate';
  return 'leave';
 }
 // 顺路补给。只查询已经生成的货架，不在寻路时刷新库存或消耗随机数。
 offer20(m,x){
  const g=this.g,keep=g.icost('med',x);
  let best=null,score=0;
  function consider(k,action){
   if(!k)return;
   const cost=g.cost(k,x);
   if(m.coin<cost+keep)return;
   const delta=g.gain(m,k).v;
   if(!g.upgrade20(m,k,delta))return;
   const value=delta-cost*.10;
   if(value>Math.max(3,score)){score=value;best=action}
  }
  x.stock?.forEach((k,i)=>consider(k,{act:'buy',i,by:m.i}));
  for(const p of g.catalog9(x))consider(p.wp,{act:'order9',g:p.wp});
  return best
 }
 needs20(m,x){
  const g=this.g;
  if(x.station||x.ship||x.sg||x.t!=='town'&&x.t!=='village')return false;
  if(m.hp<.68*g.maxhp(m)&&m.coin>=g.inn(x))return true;
  if(Object.keys(m.ail).some(k=>k!=='fro')&&m.coin>=g.price(8))return true;
  const current=x.stock&&x.goods&&g.stockCurrent(x);
  if(g.cnt(m)<g.cap()){
   if(!m.pk.med&&m.coin>=g.icost('med',x)&&(!current||x.goods.med>0))return true;
   if(m.san<=1&&!m.pk.tonic&&m.coin>=g.icost('tonic',x)+6&&(current?x.goods.tonic>0:x.t==='town'))return true
  }
  if(current)return !!this.offer20(m,x);
  const rank=GEAR[m.eq.w].spare?1:2;
  return m.coin>=g.icost('med',x)+g.quote(PR[rank],g.market().pct,Math.round((x.rate||1)*100))
 }
 supplyStop20(m,to,reach){
  const g=this.g,C=g.map.cells,lead=g.lead();
  // 只调整跟队的空地落点。救人、拾取、接战等已有目标优先。
  if(m===lead||C[to].x||to===g.step.at(g)||g.tentAt(to)||g.q(m).sea||g.q(lead).sea||m.seenT===g.tn)return to;
  const here=g.q(m),target=g.q(lead),distance=reach.get(lead.cell)??hexd(here,target);
  const limit=Math.min(3,hexd(C[to],target)+1,Math.max(1,hexd(here,target)));
  let best=to,score=Infinity;
  for(const [i,steps] of reach){
   const q=C[i],x=q.x;
   if(!steps||!x||(x.t!=='town'&&x.t!=='village')||q.cl||q.sea||!(q.seen||q.seen0))continue;
   const away=hexd(q,target);
   if(away>limit||steps+away>Math.max(1,distance)+1||!this.needs20(m,x))continue;
   const cost=steps+2*away;
   if(cost<score){best=i;score=cost}
  }
  return best
 }
 plan(m,{place,rides}){const g=this.g,C=g.map.cells,hp=m.hp/g.maxhp(m),L=g.lead(),here=C[m.cell],near=g.near(m.cell,3),can=k=>!g.cant(m,k),use=k=>({act:'use',k});
  if(g.tentAt(m.cell)&&this.tent(m)!=='leave')return {act:'enterTent'};
  const z=this.herb(m,can,hp);if(z)return use(z);for(const k of ['anti','holy','warm','fix'])if(can(k))return use(k);if(hp<.52&&can('med'))return use('med');if(can('medx')&&near.filter(o=>o.hp/g.maxhp(o)<.6).length>=2)return use('medx');if(m.san<=1&&can('tonic'))return use('tonic');if(place&&m.vis!==g.tn&&this.look(m,place)){m.vis=g.tn;return {act:'visit'}}
  const town=place&&place.t==='town'&&!place.sg&&!place.station,all=near.length===g.crewA.length,ride=(to,d0)=>{const r=this.toward(m,to);return !r||r.d>=d0?null:take(r.i)},take=i=>{if(g.jy5&&(C[i].x?.sg||!rides.some(r=>r.i===i)))return null;if(this.ticket(m))return {act:'ride',to:i};if(town&&m.wt!==g.tn&&m.coin>=g.icost('ticket')){m.wt=g.tn;return {act:'town'}}return null};
  if(g.jy5&&m===L&&g.sx.jy.coins&&g.jyCanCast(m))return {act:'coin'};
  if(g.jy3&&m===L&&place?.t==='den'&&g.jyDetour3()&&g.denCrew(here).length===g.crewA.length&&hp>.5)return {act:'den'};
  if(g.isJY&&m===L&&place&&!place.sg&&!g.step.has(g)&&g.step.at(g)===m.cell){
   if(g.step.id==='out'&&g.jyCanCast(m))return {act:'coin'};
   if(g.step.id==='lab'){
    const r=take(g.map.sites.回望门);if(r)return r
   }else if(place.t==='den'&&g.denCrew(here).length===g.crewA.length&&hp>.5)return {act:'den'};
   else if((town||place.t==='village')&&m.seenT!==g.tn){m.seenT=g.tn;return {act:'town'}}
  }
  if(town&&g.step.delivery&&!g.step.has(g)&&g.step.at(g)===m.cell){m.seenT=g.tn;return {act:'town'}}
  if((town||place?.t==='village'&&g.supplyBot20(m))&&m!==L&&!m.human&&m.seenT!==g.tn){
   const supply=hp<.68||GEAR[m.eq.w].spare||m.coin>=30||
    (g.cnt(m)<g.cap()&&['med',...(m.san<2?['tonic']:[])].some(k=>!m.pk[k]&&place.goods?.[k]>0&&m.coin>=g.icost(k,place)));
   if(g.supplyBot20(m)?this.needs20(m,place):supply){m.seenT=g.tn;return {act:'town'}}
  }
  if(m!==L){const d=hexd(here,C[L.cell]);if(d>9&&rides.length){const r=ride(L.cell,d-4);if(r)return r}return {act:'roll',focus:m.san>=5?1:0}}
  const G=this.goal(),avg=this.avg(near);if(town&&m.seenT!==g.tn&&(m.seenN!==here.i||avg<.65||g.team.some(o=>o.dead))){m.seenT=g.tn;m.seenN=here.i;return {act:'town'}}
  if(place&&place.t==='den'&&avg>.72&&all&&this.brave(m,here))return {act:'den'};if(avg<.55&&near.length>1&&!g.tentAt(m.cell)&&this.tent(m)!=='leave'){
   const h=g.holder(m,'tent');if(h&&h!==m&&!h.human)g.hand(h,m,'tent');if(can('tent')&&(!g.on('tinder')||avg<.42||g.team.reduce((a,o)=>a+(o.pk.tent||0),0)>1))return use('tent')}
  if(rides.length&&all){const u=this.hop(m,G);if(u!=null&&rides.some(r=>r.i===u)){const r=take(u);if(r)return r}}return {act:'roll',focus:m.san>=4?1:0}}
 val(m,q){const g=this.g,x=q.x,hp=m.hp/g.maxhp(m);if(!x||!q.seen&&!q.seen0)return 0;if(x.atlas9)return this.atlasWorth9(m,x);const mates=(x.t==='den'?g.denCrew(q):g.near(q.i,3)).filter(o=>o!==m);
  if(q.cl&&!g.fx(m,'pure')){const c=hp<.5?-40:-9;if(x.e==='core')return g.step.id==='cloud'&&g.lv>=4||hp>.8?44+c:c;if(x.t!=='foe')return c+12+(x.r||2)*2}
  if(x.t==='chest')return 11+x.r*2+(g.step.id==='box'&&x.tut?20:0);if(x.t==='lost')return 20;if(x.t==='camp')return (1-hp)*20-1;if(x.t==='event')return 9;if(x.t==='sight')return x.by?0:7;if(x.t==='altar')return !x.by&&!m.al?(m===g.lead()?26:20):0;if(x.t==='trap')return -40;if(x.t==='village')return m!==g.lead()?0:(hp<.5&&m.coin>=g.inn()?10:0)+(m.coin>=20&&g.pace()-(x.sd||-9)>2?4:0);if(x.t==='town'&&(x.station||x.sg))return 0;if(['haunt','cult','hero','ball','night','fair'].includes(x.t))return this.worth(m,q,x);if(x.t==='town')return (g.quests.some(j=>j.k==='send'&&j.cell===q.i)?18:0)+(m===g.lead()?(hp<.6?14:0)+(m.coin>=30?8:0)+(g.step.id==='town'&&!x.ship?16:0):0);
  if(x.t==='den')return m===g.lead()?mates.length===g.crewA.length-1&&hp>.7&&this.brave(m,q)?34:0:0;const L=g.lead();if(m!==L&&hexd(q,g.map.cells[L.cell])>3)return -26;if(L.human&&m!==L&&L.hp/g.maxhp(L)<.45)return -26;
  const w=[m,...mates],n=g.pull(q).length,J=g.near16?g.joins(q).flatMap(o=>o.foes):null,k=J?this.power(w)/this.threat(J.length?{...x,foes:[...x.foes,...J]}:x,w.length,g.elv(q)):this.power(w)/(this.threat(x,w.length,g.elv(q))*(1+n*(q.hd<=NEW1?.12:.3)));if(x.t==='boss')return m===L&&g.open()&&this.late()&&mates.length===g.crewA.length-1&&(this.avg(w)>.72||g.pace()>g.dead())?70:-60;const b=this.bar(g.elv(q))*(w.length<g.crewA.length?2:1.35)*(g.on('life')&&g.hope<1?1.2:1);return k>b?10+x.foes.length*1.5+(x.elite?8:0)+(x.job?10:0)+(x.tut?14:0)+q.zone*2:k>b*.8&&!x.elite?4:-26}
 dest(m,{steps,reach,buy,fly,warp,continued}){if(warp||continued)return m.cell;if(fly)return this.land(m,reach);const g=this.g,C=g.map.cells,L=g.lead(),here=C[m.cell],lack=1-m.hp/g.maxhp(m);if(g.on('life')&&g.hope>0){
   const beacon=g.team.find(o=>o.dead&&o.cell!==m.cell&&reach.has(o.cell)&&C[o.cell].x?.t!=='boss');
   if(beacon)return beacon.cell
  }
  if(here.sea){let b=m.cell,bv=-1e9;for(const [i] of reach){const q=C[i],v=(q.sea?0:30)-hexd(q,C[L.cell])*2-(q.x&&(q.x.t==='foe'||q.x.t==='trap')?60:0);if(v>bv){bv=v;b=i}}return b}
  const near=C.filter(q=>q.x&&q.go&&hexd(q,here)<=11),goals=near.map(q=>[q,this.val(m,q)]).filter(a=>a[1]>3).sort((a,b)=>b[1]-hexd(b[0],here)*1.2-(a[1]-hexd(a[0],here)*1.2)).slice(0,5).map(a=>[...a,bfs(C,a[0].i,null,16)]);if(buy&&m.san>=4&&goals.length){const [q,w,d]=goals[0],n=d[m.cell]-steps;if(w>=14&&n>0&&n<=Math.min(2,m.san-3)&&!reach.has(q.i))return {buy:1}}let gd=null,G=0;if(m===L){G=this.goal();gd=bfs(C,this.via(m,G))}
  const wait=C[L.cell].db<=6&&this.avg(g.crewA)<.8,hard=i=>{const x=C[i].x;return !!x&&x.t==='foe'&&i!==m.cell&&this.val(m,C[i])<0},round=to=>{const a=bfs(C,to,hard);return a[m.cell]<FAR?a:bfs(C,to)},fin=m!==L&&g.open()&&this.late()&&C[L.cell].db<=8?round(g.map.boss):null;if(m===L&&this.late())gd=round(this.via(m,G));let best=m.cell,bv=-1e9;for(const [i,d0] of reach){const q=C[i];let v=this.val(m,q);
   if(g.jy5&&m===L&&i===G&&q.x?.t==='haunt'&&q.x.tw!=null)v+=85;
   if(m===L&&i===G&&i===g.step.at(g)&&!g.step.has(g)&&!q.x?.sg&&(v>=0||g.step.delivery||g.step.id==='cloud')&&g.step.id!=='boss')v+=36;
   if(i!==m.cell&&g.tentAt(i)&&this.tent(m)!=='leave')v+=16+18*lack;
   if(i===m.cell)v=Math.min(v,0)-3;if(v<0&&q.x&&(q.x.t==='foe'||q.x.t==='boss'))v=q.x.t==='foe'&&reach.size<14&&m.hp/g.maxhp(m)>.6?6:-60;let fut=0;for(const [t,w,d] of goals)if(t!==q)fut=Math.max(fut,w*.7-Math.min(20,d[i])*1.2);v+=fut*.7;if(q.cl&&!q.x&&!g.fx(m,'pure'))v-=lack>.5?30:11;if(!q.x||q.x.by)v+=lack*Math.min(6,steps-d0)*(lack>.4?4.2:2.4)*(wait?2:1);
   if(fin)v-=Math.max(0,Math.min(60,fin[i])-1)*3.6;else if(m!==L)v-=Math.max(0,hexd(q,C[L.cell])-1)*3.2;else{v-=Math.min(60,gd[i])*(this.late()?3.6:2.3);for(const o of g.crewA)if(o!==m)v-=Math.max(0,hexd(q,C[o.cell])-3)*1.1}if(!q.seen)v+=1;v+=g.R()*1.2;if(v>bv){bv=v;best=i}}
  return g.supplyBot20(m)&&!fin?this.supplyStop20(m,best,reach):best}
 purse(){return 'split'}
 mimicChoice(m,{who,known}){return this.avg(who)>(known?.5:.7)?'fight':'leave'}
 chest(m){return {f:m.san>=3?1:0,pick:!!this.g.holder(m,'pick')}}
 altar(){return true}
 den(m,{who}){if(this.g.isJY&&(this.g.step.id==='den1'||this.g.jy3&&this.g.jyDetour3()))return m===this.g.lead()&&who.length===this.g.crewA.length&&this.avg(who)>.52;return m===this.g.lead()&&who.length===this.g.crewA.length&&this.avg(who)>.7&&this.brave(m,this.g.q(m))}
 denNext(m,{who,next,dead,camp,x}){const g=this.g;if(dead&&dead.length&&g.on('life')&&g.hope>0)return {rise:dead[0].i};if(camp&&this.avg(who)<(typeof next==='number'?.62:.42))return {camp:1};
  const hp=m.hp/g.maxhp(m);
  if(hp<.3&&!g.cant(m,'silk11'))return {use:'silk11',by:m.i};
  if(hp<.5&&Object.keys(m.ail).length&&!g.cant(m,'pearl'))return {use:'pearl',by:m.i};
  if(hp<(typeof next==='number'?.63:.46)&&!g.cant(m,'med'))return {use:'med',by:m.i};
  if(next==='relay'&&m.san<2&&!g.cant(m,'tonic'))return {use:'tonic',by:m.i};
  if(!g.cant(m,'medx')&&this.avg(who)<.6)return {use:'medx',by:m.i};
  if(x?.jy&&next!=='reward9'){
    if(x.maze5){
      if(g.jyCanCast(m)&&g.sx.jy.coins&&g.sx.jy.box5.free>0)return {act:'coin'};
      if(x.maze5.once){
       // 三步只够一条路：状态好就直取深处，否则先问志异，再挑身边没去过的房间。
       const left=x.maze5.fire6.left,good=['jyTale','coin5','chest','scheme5','doubt5','trade5','lamp5','camp','pool'];
       const need=x.rm.includes(2)?1+jyGuards5(x):0,first=x.maze5.goals.find(i=>x.rm[i]!==null);
       const push=need&&jyWay5(x,first,true).length+need-1<=left&&(x.pos||x.walk||(g.den?g.sx.jy.finale.tales.length||g.den<2:1)&&this.avg(who)>.55);
       if(push){const to=jyNext5(x);if(to!=null)return {to}}
       const near=jyLinks5(x).filter(i=>good.includes(x.rm[i])).sort((a,b)=>good.indexOf(x.rm[a])-good.indexOf(x.rm[b]))[0];
       if(near!=null)return {to:near};
       const path=jyWay5(x,i=>good.includes(x.rm[i]),true);
       if(path.length&&path.length<=left)return {to:path[0]};
       return 'out'
      }
      const seek=!g.sx.jy.finale.tales.length&&x.rm.includes('jyTale');
      const route=seek?jyWay5(x,i=>x.rm[i]==='jyTale',true):[];
      return {to:route[0]??jyNext5(x)}
    }
    if(g.jy3&&!g.sx.jy.finale.tales.length&&x.rm.includes('jyTale')){
     const i=jyAdjacent(x).find(k=>x.rm[k]==='jyTale');if(i!=null)return {to:i}
    }
    return {to:jyNext(x)}
   }
  if(this.avg(who)<.3&&typeof next==='number'){if(!g.on('lock'))return 'out';const b=who.find(o=>g.has(o,'beacon'));if(b)return {use:'beacon',by:b.i}}return 'go'}
 trapPass(m,{disarm,i,who,canPass}){
  const g=this.g,others=who.slice(i+1),tal=g.st(m,'tal');
  if(others.length&&g.has(m,'pliers'))return {act:'tool'};
  if(canPass&&others.some(o=>g.st(o,'tal')>=tal+12||g.has(o,'pliers')))return {act:'pass'};
  const cut=others.length&&(tal>=66||disarm<=2);
  return {act:cut?'disarm':'slip',focus:m.san>=(cut?3:4)?1:0}
 }
 room(m,{r,who,x}){const g=this.g,top=(...l)=>{let b=null;for(const o of who)for(const at of l){const v=g.st(o,at);if(!b||v>b.v)b={v,by:o.i,at}}return b},f=b=>g.team[b.by].san>=3?1:0;
  if(r==='door'){
   const expert=who.find(o=>g.fx(o,'unlock'));
   if(expert)return {act:'try',by:expert.i,at:'tal'};
   const h=g.holder(m,'pick');if(h)return {act:'tool',by:h.i};
   let best,odds=-1;
   for(const o of who)for(const at of ['tal','str']){
    const {slots,need,perfect}=g.gate12(x,o),focus=o===m?Math.min(m.san,perfect?slots:1):0;
    const p=focus>=need?1:this.p(g.st(o,at)/100,slots-focus,need-focus);
    if(p>odds){odds=p;best={act:'try',at,by:o.i,focus}}
   }
   return best
  }
  const b=top('awr');if(who.some(o=>!o.dead&&g.fx(o,'detectMimic')))return {act:'open',by:b.by};return this.avg(who)<.45?{act:'skip'}:b.v>=60?{act:'look',...b,focus:f(b)}:{act:'open',by:b.by}}
 meet(m){const g=this.g;return g.st(m,'awr')>=(g.near16&&g.joins(g.q(m)).length?50:60)||g.fx(m,'sneak1')?{act:'sneak',focus:m.san>=4?1:0}:{act:'fight'}}
 event(m,{e}){const g=this.g;let b=0,bv=-1e9;e.o.forEach((o,i)=>{const lack=o.cost&&!g.holder(m,o.cost)||o.pay&&m.coin<o.pay,p=lack?0:o.c?this.p(g.st(m,o.s)/100,o.c,o.need):1,sick=Object.keys(m.ail).length,w=z=>z?(z.relic||0)*7+(z.weapon||0)*7+(z.coin||0)*.35+(z.hp||0)*(m.hp/g.maxhp(m)<.6?.8:.35)+(z.hpp||0)*.4+(z.san||0)*1.6+(z.max||0)*1.2+(z.all||0)*.5+(z.hope||0)*12+(z.attr?6:0)+(z.kit?6:0)+(z.item?5:0)+(z.item2?5:0)+(z.up?9:0)+(z.allsan?4:0)+(z.far?3:0)+(z.heals?sick*6:0)+(z.hull&&g.on('ship')&&g.boat?z.hull*5:0)-(z.ail&&!m.ail[z.ail]?6:0)-(z.acid?6:0)-(z.rob?4:0)-(z.fight?7:0):0,v=lack?-50:p*w(o.ok)+(1-p)*w(o.no)-(o.pay||0)*.35-(o.cost?3:0)+(o.shop?m.coin*.1:0)+g.R()*2;if(v>bv){bv=v;b=i}});if(g.canSkip(e)&&bv<0)return {skip:1};
  return {i:b,focus:e.o[b].c&&m.san>=3?1:0}}
 p(p,n,k){let s=0;const C=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r};for(let i=Math.max(0,k);i<=n;i++)s+=C(n,i)*ipow(p,i)*ipow(1-p,n-i);return s}
 loot(m,{g,rest}){const G_=this.g,v=G_.gain(m,g),b=rest.length?Math.max(...rest.map(o=>G_.gain(o,g).v)):-99;if((G_.supplyBot20(m)?G_.upgrade20(m,g,v.v):v.v>.5)&&v.v>=b*.6)return {act:'take',slot:v.slot};return b>.5?{act:'pass'}:{act:'bag'}}
 pick3(m,{items}){let b=0,bv=-1e9;items.forEach((k,i)=>{const v=this.g.gain(m,k).v+GEAR[k].r*1.5;if(v>bv){bv=v;b=i}});return b}
 /* 只花本人的钱 */
 town(m,{x,bought20}){if(x.station)return {act:'leave'};const g=this.g,T=x.t==='town',who=[m],rich=c=>{const o=[...who].sort((a,b)=>b.coin-a.coin)[0];return o&&o.coin>=c?o.i:-1},pool=c=>{if(rich(c)>=0)return rich(c);const l=[...who].sort((a,b)=>b.coin-a.coin);if(l.reduce((a,o)=>a+o.coin,0)<c||!l.length)return -1;for(const o of l.slice(1)){if(l[0].coin>=c)break;g.pay(o,l[0],c-l[0].coin)}return l[0].coin>=c?l[0].i:-1},kit=(k,keep=0)=>{if(!(x.goods&&x.goods[k]>0))return null;const c=g.icost(k,x);const o=[...who].filter(o=>o.coin>=c+keep&&g.cnt(o)<g.cap()).sort((a,b)=>b.coin-a.coin)[0];return o?{act:'kit',k,by:o.i}:null};let r;
  const D=T&&g.on('life')&&g.team.find(o=>o.dead);
  // 只有一人能行动时，先把同伴接回，避免孤身在强敌旁的信标反复绕路。
  if(D&&!x.sg&&x===g.q(m).x&&(g.hope<1||g.crewA.length===1||g.q(D).sea)){
   if((r=pool(g.soulc()))>=0)return {act:'soul',who:D.i,by:r};
   const p=g.soulXP(m);if(p.available>=p.cost)return {act:'soulxp',who:D.i,by:m.i}
  }
  if(m.wt===g.tn&&!g.holder(m,'ticket')&&(r=kit('ticket')))return r;if(T||x.t==='village'){const s=who.find(o=>Object.keys(o.ail).some(k=>k!=='fro'));if(s&&(r=rich(g.price(8)))>=0)return {act:'cure',who:s.i,by:r};if(this.avg(who)<.68&&(r=rich(g.inn(x)))>=0)return {act:'heal',by:r}}
  if(!m.pk.med&&(r=kit('med')))return r;
  if(!m.human){
   if(m.san<=1&&!m.pk.tonic&&(r=kit('tonic',6)))return r;
   if(m.lv>=3&&m.pk.med===1&&(r=kit('med',g.icost('med',x))))return r;
  }
  // 先救人、治伤和补药。跟队人机用自己的钱，每次进店只买一件有明显提升的装备。
  if(g.supplyBot20(m)){
   if((D&&g.hope<1)||!x.stock)return {act:'leave'};
   const keep=g.icost('med',x);
   if(T&&!g.on('life')&&g.hope<3&&(r=rich(g.hopeCost()+keep))>=0)return {act:'hope',by:r};
   if(g.ca.n>0&&!m.pk.cult&&(r=kit('cult',keep)))return r;
   if(!bought20&&(r=this.offer20(m,x)))return r;
   // 保留原有的行军补给。自己已经有的车票、帐篷不重复买，也不为凑装备花钱刷新。
   if(T){
    if(!this.ticket(m)&&(r=kit('ticket',keep)))return r;
    if(!g.holder(m,'tent')&&(r=kit('tent',keep)))return r;
    if(g.on('mind')&&m.san<=1&&m.san<g.st(m,'san')&&m.coin>=g.price(RULE.mind.c)+keep)return {act:'mind',who:m.i,by:m.i};
    if(g.on('pipe')&&(m.pipe||0)<(m.d.sub==='herbal'?4:2)&&m.coin>=g.pipec(m)+keep)return {act:'pipe',who:m.i,by:m.i};
    const broken=[...m.eq.r,...m.bag].filter(k=>g.rot[k]).length;
    if(x.w>=4&&broken&&m.coin>=g.mendc(broken,m)+keep)return {act:'mend',by:m.i}
   }
   return {act:'leave'}
  }
  if(!T&&!x.stock)return {act:'leave'};if(T){if(x.jobs&&x.jobs.length&&g.quests.length<3)return {act:'job',i:0};
  if(!g.on('life')&&g.hope<3&&(r=rich(g.hopeCost()))>=0)return {act:'hope',by:r};if(!g.holder(m,'ticket')&&!g.freeRide()&&(r=kit('ticket',4)))return r;if(!g.holder(m,'tent')&&(r=kit('tent',g.on('tinder')?0:6)))return r;if(D&&g.hope<1)return {act:'leave'};const s=this.serve(m,x,who,rich);if(s)return s}
  let b=null,bv=3;x.stock.forEach((k,i)=>{if(!k)return;for(const o of who){if(o.coin<g.cost(k,x))continue;const v=g.gain(o,k).v-g.cost(k,x)*.1;if(v>bv){bv=v;b={act:'buy',i,by:o.i}}}});if(T)for(const p of g.catalog9(x)){const c=g.cost(p.wp,x),v=g.gain(m,p.wp).v-c*.1;if(m.coin>=c&&v>bv){bv=v;b={act:'order9',g:p.wp}}}
  if(b)return b;if(T&&x.noGearTurn!==g.tn&&(x.rd||0)<2&&(r=rich(g.price(6+4*(x.rd||0))+42))>=0)return {act:'redo',by:r};
  if(x.goods&&x.goods.cult>0&&(g.ca.n>0||g.hope<1)&&(r=kit('cult')))return r;if(x.w>=4){const l=[...m.eq.r,...m.bag].filter(k=>g.rot[k]).length;if(l&&(r=rich(g.mendc(l,m)))>=0)return {act:'mend',by:r};const o=[...who].filter(o=>(GEAR[o.eq.w].up||0)<3&&!GEAR[o.eq.w].spare).sort((a,b)=>GEAR[b.eq.w].r-GEAR[a.eq.w].r)[0];if(o&&GEAR[o.eq.w].r>=2&&(r=rich(g.upc(GEAR[o.eq.w].up||0,m)+6))>=0)return {act:'up',who:o.i,by:r};g.auto([m]);const q=m.bag.filter(k=>GEAR[k].k==='r').sort((a,b)=>GEAR[a].r-GEAR[b].r);if(q.length>=3)return {act:'fuse',l:q.slice(0,3)}}
  const w=m.bag.find(k=>GEAR[k].k==='w'&&(!GEAR[m.eq.w].brk&&!GEAR[m.eq.w].breakable9||GEAR[k].brk));if(w&&!m.human)return {act:'sell',g:w};return {act:'leave'}}
 /* 战斗：把每个招式打每个目标都估一遍，挑最划算的 */
 combat(m,{B,t}){
  if(B.jy&&!t.jyFlipped&&t.polarity!==(B.jy.beam??(1-B.jy.owner)))return {act:'jyFlip'};
  const g=this.g,live=g.live(),hp=g.hpr(t),L=g.lead();const inc=this.danger14(t),slam=live.some(f=>f.ch);
  const can=k=>!t.used&&m.pk[k]&&!g.cant(m,k,t);
  const aid=o=>(o.m.d.sub==='herbal'?15:0)+g.atk(o.m)*.6+g.st(o.m,'spd')*.1+(o.m.pk?.rev?7:0);
  const down=g.rescuable(B).sort((a,b)=>aid(b)-aid(a))[0];
  if(hp<.35&&can('silk11'))return {act:'use',k:'silk11'};
  if(down&&g.canRescue(B,t,true)&&can('rev'))return {act:'use',k:'rev',target:B.team.indexOf(down)};
  if((hp<.4||hp<.82&&inc>=t.hp+t.sh)&&can('med'))return {act:'use',k:'med'};if(inc>t.hp*.6&&hp<.5&&!t.evx&&can('nightw'))return {act:'use',k:'nightw'};if(can('medx')&&g.up().filter(o=>g.hpr(o)<.5).length>=2)return {act:'use',k:'medx'};
  if(inc>t.hp+t.sh&&can('plate11'))return {act:'use',k:'plate11'};
  if(inc>t.hp+t.sh&&can('lotus11')&&hp<.4)return {act:'use',k:'lotus11'};
  if(inc>t.hp*.55&&g.immT(t,'conf')&&can('rum25'))return {act:'use',k:'rum25'};
  if(inc>t.hp*.65&&can('steel11'))return {act:'use',k:'steel11'};
  if((B.boss||B.elite||live.length>=2)&&g.immT(t,'conf')&&can('wine25'))return {act:'use',k:'wine25'};
  if(m.san===0&&(B.boss||B.elite||g.badN(t)>0)&&can('soda11'))return {act:'use',k:'soda11'};
  if(m.san===0&&(B.boss||B.elite||slam)&&can('tonic'))return {act:'use',k:'tonic'};
  if(down&&g.canRescue(B,t))return {act:'revive',target:B.team.indexOf(down)};
  if(!t.swapped&&!m.human&&GEAR[m.eq.w].spare){
   const w=m.bag.filter(k=>GEAR[k].k==='w').sort((a,b)=>g.wVal(m,b)-g.wVal(m,a))[0];
   if(w&&g.wVal(m,w)>g.wVal(m,m.eq.w))return {act:'swap',g:w}
  }
  if(t.s.mark>0||t.s.conf>1||g.badN(t)>=3)for(const k of ['panax','pearl'])if(can(k))return {act:'use',k};
  if(B.boss||B.elite||this.avg(g.up().map(o=>o.m))<.5){
   if(can('ward')&&(slam||g.up().some(a=>this.danger14(a)>=a.hp+a.sh)))return {act:'use',k:'ward'};
   if(can('bomb')&&live.filter(f=>f.hp+f.sh<=g.bombPower(m)).length)return {act:'use',k:'bomb'};
   if(can('stim')&&live.some(o=>o.hp>g.atk(m)*2))return {act:'use',k:'stim'};
   if(can('ice')&&live.some(o=>!o.s.chill&&!o.s.frz&&!g.immT(o,'chill')))return {act:'use',k:'ice'};
   if(can('nettle')&&live.length>=2)return {act:'use',k:'nettle'}
  }
  if(!g.stuck(B,t)&&g.up().length<=1&&hp<.45&&live.reduce((a,f)=>a+f.hp/f.max,0)>1.2){if(can('smoke'))return {act:'use',k:'smoke'};if(!L.human&&g.st(m,'spd')>=58)return {act:'flee',focus:m.san>0?1:0}}
  if(B.final3?.id===3){
   const z=B.final3,net=jyNet3(B),col=jyColumn3(B,t);
   if(!t.jyFlipped&&z.eyes.includes(jyPoint3(col,t.polarity^1)))return {act:'jyFlip'};
   if(net.danger||z.phase===2&&z.eyes.length)return {act:'jyCut3',target:net.sealed[0]??(z.eyes[0]>>1)}
  }
  if(B.garden2?.hp&&(g.jyNear2(t)||B.garden2.hp<=g.jyStoneDmg2(t)||!g.up().some(a=>g.jyNear2(a)))&&live.some(f=>f.j2.aura))return {act:'jySmash'};
  if(t.j2?.paper>6&&t.sp>=g.skc(m)&&hp<.55&&t.m.d.sub==='herbal')return {act:'jyPeel',target:B.team.indexOf(t)};
  if(g.jyF&&!t.m.human){
   // 受符的队友更能打，或者正等着他治疗，就花这次行动替他打落。
   const o=g.up().filter(o=>o!==t&&o.j2.paper).sort((a,b)=>aid(b)-aid(a))[0];
   if(o&&(g.atk(o.m)>g.atk(m)*1.3||o.m.d.sub==='herbal'&&m.d.sub!=='herbal'&&g.up().some(a=>g.hpr(a)<.45)))return {act:'jyPeel',target:B.team.indexOf(o)}
  }
  const sk0=t.s.shock>0,RR=1+(m.lv-1)*.16;
  const ch=v=>v*(1+g.fx(m,'cheerp')/100)+g.fx(m,'cheerf');
  const lift=(v,n)=>g.up().reduce((a,o)=>a+(o.bf.some(b=>b.n<9&&b.n>1&&b.v>=v*.7)?.1:1)*g.atk(o.m)*v/100*n*.9,0);
  const mend=n=>g.up().reduce((a,o)=>a+Math.min(g.maxhp(o.m)-o.hp,n)*(g.hpr(o)<.4?2:g.hpr(o)<.7?1.1:.4),0);
  let best=null;
  const add=(v,a)=>{
   if(!Number.isFinite(v)||g.castBlock(m,a))return;
   if(!best||v>best.v||v===best.v&&(a.focus||0)<(best.a.focus||0))best={v,a}
  };
  g.moves(m).forEach((mv,i)=>{
   const K=g.kind(m);
   if(mv.load9){add(g.atk(m)*.62,{act:'mv',i});return}
   if(!['ally','self','team'].includes(mv.t))return this.offense14(t,mv,i,add);
   if(mv.book9&&['ally','self','team'].includes(mv.t)&&!mv.foc){
    const x=mv.fx,ts=mv.t==='team'?[g.up()]:mv.t==='self'?[[t]]:g.up().map(u=>[u]);
    for(const group of ts){
     const v=group.reduce((n,u)=>{
      const a=this.danger14(u);
      return n+(x.cleanse?g.badN(u)*5:0)+Math.min(x.heal?x.heal+g.aid17(t.m):0,g.maxhp(u.m)-u.hp)*(a>=u.hp+u.sh?2.5:g.hpr(u)<.45?1.7:.94)+
       (x.attackUp&&!u.bf.some(b=>b.v>=x.attackUp&&b.n>1)?x.attackUp*g.atk(u.m)/80:0)+
       (x.rush&&u!==t?Math.max(0,u.t-B.now)*.085:0)+(x.speed&&!u.s.haste9?5:0)+
       (x.reflect&&!u.s.mirror9||x.protect&&!u.s.block9?Math.min(a,12):0)+
       (x.armorUp&&!u.s.armor9&&live.some(o=>!o.d.a)?x.armorUp*1.3:0)+(x.resistUp&&!u.s.resist9&&live.some(o=>o.d.a)?x.resistUp*1.3:0)+
       (x.evade&&!u.evx?a*.25:0)+(x.taunt&&g.hpr(t)>.8&&g.up().length>1?3:0)
     },0);
     if(v<=0)continue;
     const p=g.moveChance(t,K.at,mv);
     for(const focus of [0,1,2]){
      if(focus>m.san||focus>mv.s)continue;
      const ins=!!(sk0&&focus<mv.s&&m.san>focus);
      const odds=g.rollOdds14(t,mv,p,focus,sk0&&!ins);
      add(v*odds.all-(focus+Number(ins))*3.8,{act:'mv',i,target:B.team.indexOf(group[0]),focus,ins});
      if(odds.all>=.999999)break
     }
    }
    return
   }
   if(mv.foc){
    if(sk0||g.castBlock(m,{act:'mv',i},mv)||inc>t.hp*.5)return;
    const chance=g.rollOdds14(t,mv,g.moveChance(t,K.at,mv),0,false).all;
    const needs=o=>Math.max(0,Math.min(mv.foc,g.st(o.m,'san')-o.m.san))*(o.m.san<2?5.4:2);
    const list=g.up().filter(o=>!o.m.merc).sort((a,b)=>needs(b)-needs(a));
    const group=mv.t==='team'?list:mv.t==='self'?[t]:list.slice(0,1);
    const v=group.reduce((a,o)=>a+needs(o),0);
    if(v>0)add(v*chance,{act:'mv',i,target:B.team.indexOf(group[0]),focus:0})
   }
  });
  if(!t.j2?.paper&&!t.j3?.lock&&!m.plus?.wander9&&g.on('operative9')&&t.sp>=g.skc(m)){
   const S=g.skillMove(m);
   if(S.p)this.offense14(t,S,-1,add);
   else{
    const focus=(sk0&&m.san||m.san>=4)?1:0;
    const k=g.rollOdds14(t,S,g.moveChance(t,m.d.main,S),focus,sk0).mean;
    let v=0;
    if(m.d.sub==='herbal')v=g.up().reduce((a,o)=>a+Math.min(g.maxhp(o.m)-o.hp,g.aidPreview(t,o,S,k/S.s))*(g.hpr(o)<.4?2:1.05),0)+5;
    if(m.d.sub==='minst')v=lift(ch(9*k),2.8)+g.up().length*6*RR;
    if(m.d.sub==='cantor')v=lift(ch(9*k),2.8)+mend(g.maxhp(m)*.12)+4;
    if(v>0)add(v*.96,{act:'skill',target:live[0].i,focus})
   }
  }
  if(slam&&hp<.8&&inc>t.sh||inc>=t.hp+t.sh)add(Math.min(inc-t.sh,t.hp+30)*.62*(inc>=t.hp+t.sh?2:1),{act:'guard'});this.pose(m,B,t,live,inc,hp,add);if(!best)return {act:'guard'};return best.a}
}
/* ---------- 新机制：复活、灾厄、混沌、奇观、器皿、姿态 ---------- */
Object.assign(Brain.prototype,{
 /* 有人阵亡：带队的先去墓碑；生命池空了就去城里赎魂 */
 grave(m){
  const g=this.g,C=g.map.cells;if(!g.on('life')||!g.team.some(o=>o.dead))return;
  const D=g.team.filter(o=>o.dead&&!C[o.cell].sea).sort((a,b)=>hexd(C[a.cell],C[m.cell])-hexd(C[b.cell],C[m.cell]));
  if(g.hope>0&&D.length)return D[0].cell;
  const p=g.soulXP(m);
  if((m.coin>=g.soulc()||p.available>=p.cost)&&g.q(m).x?.t!=='town')
   return [...g.map.towns].filter(i=>!C[i].x.sg&&!C[i].x.station).sort((a,b)=>hexd(C[a],C[m.cell])-hexd(C[b],C[m.cell]))[0]
 },
 pack(x){const S=this.g.scourges[x.w];return {t:'haunt',foes:[S.f,...S.mn]}},
 odds(w,x,q,L){const g=this.g;return this.power(w)/Math.max(1,this.threat(x,w.length,L??g.elv(q)))},
 /* 灾厄首领打不打得过 */
 dare(m,q,x){const g=this.g,w=g.near(m.cell,3);return w.length===g.crewA.length&&this.avg(w)>.75&&this.odds(w,this.pack(x),q,g.slv(x))>this.bar(g.slv(x))*(x.up?.75:.85)},
 prey(m){const g=this.g,C=g.map.cells;if(!g.on('scourge')||g.crewA.length<3||g.lv<3)return;const l=g.map.haunts.filter(i=>C[i].x&&C[i].x.t==='haunt'&&hexd(C[i],C[m.cell])<=12&&this.odds(g.crewA,this.pack(C[i].x),C[i],g.slv(C[i].x))>this.bar(g.slv(C[i].x))*1);return l.sort((a,b)=>hexd(C[a],C[m.cell])-hexd(C[b],C[m.cell])||a-b)[0]},
 brave(m,q){const g=this.g,x=q.x,w=g.crewA;if(!g.on('lock'))return true;const L=g.elv(q),k=Math.min(...x.rm.filter(r=>typeof r==='number').map(r=>this.odds(w,{t:'den',foes:x.fl[r]},q,L)));return k>this.bar(L)*(BRAVE[g.hard]||1)*(this.late()?.8:1)},
 /* 胜算的及格线：敌人等级越高，这个估法越悲观，所以线也跟着降 */
 bar(L){return 1/(1+.8*(L-1))},
 /* 还打不过地牢：就近练级、捡东西、花钱 */
 train(m){const g=this.g,C=g.map.cells,h=C[m.cell];let b,bv=1e9;for(const q of C){const x=q.x;if(!x||!q.go||q.i===m.cell)continue;const d=hexd(q,h);if(d>13)continue;const v=x.t==='foe'||x.t==='chest'||x.t==='event'||x.t==='sight'&&!x.by||x.t==='cult'||x.t==='camp'?this.val(m,q):0;if(v>6&&d-v*.35<bv){bv=d-v*.35;b=q.i}}if(b!==undefined)return b;if(g.crewA.reduce((a,o)=>a+o.coin,0)>45){const t=[...g.map.towns].filter(i=>i!==m.cell&&!C[i].x.sg&&g.pace()-(C[i].x.sd||-9)>1).sort((a,b)=>hexd(C[a],h)-hexd(C[b],h))[0];if(t!==undefined)return t}},
 herb(m,can,hp){const g=this.g,a=Object.keys(m.ail).length;if(hp<.25&&can('silk11'))return 'silk11';if(!m.san&&a&&can('soda11'))return 'soda11';if(can('wort'))return 'wort';if(a>=2&&can('pearl')||a&&hp<.35&&can('pearl'))return 'pearl';if(a>=2&&can('panax')||a&&!can('anti')&&!can('holy')&&!can('warm')&&can('panax'))return 'panax';if(can('hull')&&g.boat.max-g.boat.hp>=2)return 'hull';if(can('cult')&&(g.ca.n>=2||g.hope<1))return 'cult';if(m===g.lead()&&can('nettle')&&!g.q(m).x)return 'nettle';if(g.night()&&can('nightw')&&!g.fx(m,'noamb'))return 'nightw';return ''},
 /* 站在奇观上要不要用 */
 look(m,x){const g=this.g,q=g.q(m);if(x.t==='haunt')return m===g.lead()&&this.dare(m,q,x);if(x.t==='cult')return g.st(m,x.at)>=55&&m.san>=1;if(x.t==='hero')return this.hero(m);if(x.t==='ball')return m===g.lead()&&!!this.ball(m).act&&this.ball(m).act==='fly';if(x.t==='night')return m.coin>=20;if(x.t==='fair')return !!g.holder(m,'ftic')&&this.fair(m,{x}).act==='play';return false},
 worth(m,q,x){const g=this.g,L=m===g.lead();if(x.t==='haunt')return L&&this.odds(g.near(m.cell,3),this.pack(x),q,g.slv(x))>this.bar(g.slv(x))*.7&&this.avg(g.crewA)>.75?32:x.out?-60:0;if(x.t==='cult')return x.td===g.day?0:(g.on('chaos')&&g.ca.n>0?20:g.hope<1?18:12)*(g.st(m,x.at)>=60?1:.5);if(x.t==='hero')return (x.by||[]).includes(m.i)||!this.hero(m)?0:16;if(x.t==='ball')return 0;if(x.t==='night')return g.night()&&m.coin>=30?L?12:5:0;if(x.t==='fair')return g.holder(m,'ftic')?10:0;return 0},
 land(m,reach){const g=this.g,C=g.map.cells,G=C[this.goal()];let b=m.cell,bv=1e9;for(const [i] of reach){const v=hexd(C[i],G)+(C[i].x&&C[i].x.t==='foe'?9:0)+(C[i].cl?6:0);if(v<bv){bv=v;b=i}}return b},
 mourn(){return true},
 haunt(m,{x,who}){if(this.g.jy5&&x.tw!=null&&x===this.g.map.cells[this.gate5()]?.x&&who.length>=Math.min(2,this.g.crewA.length))return true;return m.vis===this.g.tn||this.dare(m,this.g.q(m),x)||x.out&&who.length===this.g.crewA.length&&this.odds(who,this.pack(x),this.g.q(m),this.g.slv(x))>this.bar(this.g.slv(x))*.5},
 cult(m,{x}){const g=this.g;return g.st(m,x.at)>=48||m.san>=2?{act:'try',focus:Math.min(2,Math.max(0,m.san-1))}:{act:'leave'}},
 device(m,{opts}){const g=this.g,h=k=>opts.includes(k);if(g.hope<1&&h('life'))return 'life';if(g.ca.n>=2&&h('chaos'))return 'chaos';if(h('scg')&&g.scgs().some(x=>x.up&&x.out)&&g.ca.n<1)return 'scg';if(g.hope<2&&h('life'))return 'life';return h('chaos')&&(g.ca.n>0||g.R()<.5)?'chaos':'life'},
 hero(m){return this.g.st(m,'san')>=5&&m.lv<7},
 ball(m){const g=this.g,C=g.map.cells,G=C[this.goal()],d=hexd(C[m.cell],G);return m===g.lead()&&d>=9&&!g.rides(m).length&&g.near(m.cell,3).length===g.crewA.length?{act:'fly',focus:m.san>=4?1:0}:{act:'leave'}},
 fair(m,{x}){const g=this.g,D=x.done||{};if(!g.holder(m,'ftic'))return {act:'leave'};if(g.on('chaos')&&g.ca.n>0&&!D.horse&&g.st(m,'luk')>=52)return {act:'play',k:'horse'};if(!D.house&&g.st(m,'luk')>=50)return {act:'play',k:'house'};return {act:'leave'}},
 trial(m,{n}){return n<3&&this.avg(this.g.near(m.cell,3))>.75},
 relay(m,{spec,who=[],i=0,l=[],at}){
  if(!spec)return {focus:0};
  const left=spec.need-l.reduce((n,r)=>n+r.q.k,0),after=Math.max(0,who.length-i-1);
  // 本轮已经达标或已经不可能通过时，留给下一轮。
  if(left<=0||left>(after+1)*spec.slots)return {focus:0};
  if(spec.perfect)return {focus:Math.min(spec.slots,m.san)};
  if(!after&&left<=m.san)return {focus:left};
  if(left<=after*2)return {focus:0};
  const budget=m.san>2||this.g.st(m,at)<60?1:0;
  return {focus:Math.min(budget,m.san,left)}
 },
 /* 城镇新服务 */
 serve(m,x,who,rich){const g=this.g;let r;if(g.on('mind')){const o=who.find(o=>o.san<=1&&o.coin>=g.price(RULE.mind.c));if(o)return {act:'mind',who:o.i,by:o.i}}if(g.on('pipe')){const o=who.filter(o=>(o.pipe||0)<(o.d.sub==='herbal'?4:2)&&o.coin>=g.pipec(o)+6).sort((a,b)=>(a.pipe||0)-(b.pipe||0))[0];if(o)return {act:'pipe',who:o.i,by:o.i}}if(x.hire&&!g.merc&&g.pace()>=4&&(r=rich(g.price(x.hire.c)+26))>=0)return {act:'merc',by:r};return null},
 /* 战术姿态：扛得住的替相邻的人挡，自己快不行了就闪 */
 pose(m,B,t,live,inc,hp,add){
  const g=this.g;if(!g.stances().length)return;
  const vit=g.st(m,'vit')/100,spd=g.st(m,'spd')/100;
  // 只为真的会受伤的人挡刀。不能拦截群攻，也不为已有足量屏障的队友重复举盾。
  const risk=o=>{
   if(o===t||o.s.block9||o.s.mirror9)return 0;
   const hit=live.reduce((sum,f)=>sum+(f.it?.tg===o&&f.t<=B.now+g.gap(t)?g.incoming14(f,o):0),0);
   const harm=Math.max(0,hit-o.sh);
   return Math.min(harm,o.hp+10)*(harm>=o.hp?1.65:g.hpr(o)<.45?.87:.12)
  };
  const near=g.beside(t).reduce((a,o)=>a+risk(o),0);
  const group=g.up().reduce((a,o)=>a+risk(o),0);
  if(hp>.45&&near>0)add(near*vit*(2-vit)*.93,{act:'stance',i:0,focus:0});
  if(hp>.6&&group>0)add(group*vit*.7,{act:'stance',i:1,focus:0});
  const riskSelf=Math.max(0,inc-t.sh);
  if(riskSelf>0)add(Math.min(riskSelf,t.hp+20)*.38*spd*(riskSelf>=t.hp?1.9:.74),{act:'stance',i:2,focus:m.san>=3?1:0})
 }
});
const BRAVE=[.3,.36,.44];
if(typeof module!=='undefined'){module.exports={Game,Brain,makeWorld,rng,bfs,hexd,LAND}}
