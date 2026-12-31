/* TE-02。静态地理独立，基础棋盘和北线指纹不参与第二张地图的计算。
   只依赖整数格与稳定的 hsh，不消耗开局随机数。 */
const NAT_JIEYUAN=TERRA_JIEYUAN.nat.map(([id,cn,en,abbr,col,k,logo,x,y],i)=>({i,id,cn,en,abbr,col,k,logo,x,y}));
const LAND_JIEYUAN=(()=>{
 const cells=[],at=new Map(),sites={},rail=[],paths=[],way=new Map();
 const cols=TERRA_JIEYUAN.cols,rows=TERRA_JIEYUAN.rows.split('|');
 rows.forEach((line,r)=>{
  let c=0;
  for(const [,ch,d] of line.matchAll(/([.A-Z])(\d*)/g)){
   const n=+d||1;
   if(ch!=='.')for(let j=0;j<n;j++){
    const z=ch.charCodeAt(0)-65,{k,id}=NAT_JIEYUAN[z],i=cells.length;
    const q={i,r,c:c+j,z,k,go:k===1,of:id,jy:1};
    q.hill=k===2;q.mt=k===2;
    q.b=k===2?'mt':k===3?'ice':hsh(i,5)<.31?'forest':'grass';
    at.set([r,q.c].join(),i);cells.push(q)
   }
   c+=n
  }
  if(c!==cols)throw Error('界园底图行宽 '+r)
 });
 for(const q of cells){
  q.nb=nbr(q.r,q.c).map(([r,c])=>at.get(r+','+c)).filter(j=>j!==undefined);
  q.neck=q.nb.filter(i=>cells[i].go).length<3
 }
 for(const [n,r,c,w,en,full] of TERRA_JIEYUAN.places){
  const i=at.get([r,c].join()),q=cells[i];
  if(!q?.go||q.pl)throw Error('界园地标 '+n);
  q.pl={n,w,en,full};if(w===6)q.pl.start=1;
  sites[n]=i
 }
 const start=cells.find(q=>q.pl?.start).i,boss=sites.见字祠;
 const towns=TERRA_JIEYUAN.places.filter(p=>p[3]>=3).map(([n])=>cells[sites[n]]);
 const d0=bfs(cells,start),main=cells.filter(q=>q.go&&d0[q.i]!==FAR),db=bfs(cells,boss);
 const ds=towns.map(q=>bfs(cells,q.i));
 for(const q of cells){q.db=db[q.i];q.dt=Math.min(...ds.map(d=>d[q.i]))}
 if(main.length!==cells.filter(q=>q.go).length)throw Error('界园存在不连通地块');
 // 单链客运，via 是栈道经过的廊道，不额外收票。绝顶只可步行。
 function walk(a,b){
  const dist=bfs(cells,b),p=[a];
  while(a!==b){
   a=cells[a].nb.filter(i=>cells[i].go&&dist[i]===dist[a]-1)
    .sort((i,j)=>hsh(i,44)-hsh(j,44))[0];
   p.push(a)
  }
  return p
 }
 for(let i=1;i<towns.length;i++){
  const a=towns[i-1],b=towns[i],cable=a.i===sites.迎客楼&&b.i===sites.回望门;
  const via=a.i===sites.听运亭?sites.观景长廊:a.i===sites.回望门?sites.红木栈道:null;
  const p=cable?[a.i,b.i]:via===null?walk(a.i,b.i):[...walk(a.i,via).slice(0,-1),...walk(via,b.i)];
  rail.push([a.i,b.i,hexd(a,b)]);
  paths.push({a:a.i,b:b.i,cable,p});
  if(!cable)for(const id of p)cells[id].deck=1
 }
 for(const q of towns){
  const d=new Map([[q.i,0]]),pv=new Map(),next=[q.i];
  for(let i=0;i<next.length;i++)for(const [a,b,l] of rail){
   const v=next[i],w=a===v?b:b===v?a:null;
   if(w===null||d.has(w))continue;
   d.set(w,d.get(v)+l);pv.set(w,v);next.push(w)
  }
  way.set(q.i,{d,pv})
 }
 return {cells,at,sites,start,boss,towns,rail,way,paths,main,cols,rows:rows.length,port:new Map(),sea:[],coast:[]}
})();
const landFor=id=>id==='jieyuan'?LAND_JIEYUAN:LAND;
const nationsFor=id=>id==='jieyuan'?NAT_JIEYUAN:NAT;
const JY_POOL={a:['jyMirror','jyPaper'],b:['jyGlyph','jyArmor'],c:['jyStone','jyArmor'],e:['jyBeast','jyStone']};
const JY_POOLS=Object.fromEntries(NAT_JIEYUAN.map(n=>[n.id,JY_POOL]));
const poolsFor=id=>id==='jieyuan'?JY_POOLS:POOL;
const eventsFor=id=>id==='jieyuan'?EVENTS_JIEYUAN:EVENTS;
// 原职业、属性、成长和掉落结算不变。地标敌群单独编目，绝不合并进泰拉的抽选池。
const JY_FOES={
 jyMirror:{...FOES.slime,id:'jyMirror',cn:'器伥 · 铜镜',tip:'镜面照见另一重山影。岁气催生的器伥。'},
 jyPaper:{...FOES.xdsnow,id:'jyPaper',cn:'器伥 · 书画',tip:'画中墨色游走，卷轴受岁气催化。'},
 jyGlyph:{...FOES.sfden,id:'jyGlyph',cn:'字伥',tip:'脱纸而出的墨字，波及邻位，可能引发混乱。'},
 jyArmor:{...FOES.ymkilr,id:'jyArmor',cn:'器伥 · 兵甲',hp:49,atk:15,tip:'无人披挂的兵甲自行合拢。'},
 jyStone:{...FOES.mdgint,id:'jyStone',cn:'器伥 · 石兽',hp:76,atk:17,def:4,tip:'石身坚硬，宜以术法应对。'},
 jyBeast:{...FOES.hvyslr,id:'jyBeast',cn:'似兽',hp:82,atk:17,elite:1,steal:1,tip:'青白龙形，受岁气吸引。会吞下源石锭，得手后逃走。'},
 jyLiang:{...FOES.sfji,id:'jyLiang',cn:'梁',hp:105,atk:16,def:3,hit:69,xp:0,tip:'银白机身，球首镂空，声音与易相同。与园主一同试阵。'},
 jyYi:{...FOES.deer,id:'jyYi',cn:'园主 · 易',hp:398,atk:23,tip:'反转晦明。承梁压阵时取相合以成对，借相同属性破梁。'}
};
// 灾厄的进度、行为与唯一装备仍由原表定义。界园换用园内器物与似兽。
const JY_SCG=Object.fromEntries(Object.entries(SCG).map(([k,v],j)=>{
 const f=['jyBeast','jyBeast','jyGlyph','jyArmor','jyMirror','jyStone','jyPaper','jyArmor','jyStone','jyBeast','jyArmor','jyGlyph'][j];
 return [k,{...v,h:JY_FOES[f].cn,f,mn:v.mn.map((_,i)=>JY_POOL.b[(i+j)%2])}]
}));
const jyCable=(a,b)=>LAND_JIEYUAN.paths.some(e=>e.cable&&(e.a===a&&e.b===b||e.b===a&&e.a===b));
// 一个中心、四向支路和外环。每间房的内容与相邻关系分开存，已走过的房间可再次经过。
const JY_ROOMS=[[0,0],[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];
const JY_LINKS=JY_ROOMS.map(([x,y])=>JY_ROOMS.flatMap(([u,v],i)=>Math.abs(x-u)+Math.abs(y-v)===1?[i]:[]));
function gardenDens(W,R,late,on){
 const C=W.cells;
 for(const [k,[r,c]] of [[66,30],[54,20],[37,21],[26,43],[41,39]].entries()){
  const q=W.main.filter(q=>!q.x&&!q.cl&&!q.deck&&!q.neck&&q.dt>=2)
   .sort((a,b)=>hexd(a,{r,c})-hexd(b,{r,c})||a.i-b.i)[0];
  W.dens.push(q.i);
  q.x={t:'den',jy:1,nat:q.of,n:'是非境 · '+NAT_JIEYUAN[q.z].cn,w:null,at:FAR}
 }
}
function gardenRooms(x,R){
 const rm=[null,0,'chest',1,'jyTale','trap','pool',2,'jyTale'];
 // 四个出口常开。两段回廊汇向最深处，末战须清前两处守卫。
 for(const ids of [[1,2,3,4],[5,6,7,8]])for(let i=3;i>0;i--){
  const a=ids[i],b=ids[Math.floor(R()*(i+1))];[rm[a],rm[b]]=[rm[b],rm[a]]
 }
 x.rm=rm;x.rm0=rm.slice();x.pos=0;x.visited=1;x.vis=31;x.walk=0;
 x.tales=['jyWhisper','jyIncense'];if(R()<.5)x.tales.reverse()
}
function gardenSites(W){
 // 海嗣只有一只，不会混入随机池或重复生成。
 const q=W.main.filter(v=>v.go&&!v.x&&!v.cl&&v.dt>=2)
  .sort((a,b)=>hexd(a,{r:43,c:30})-hexd(b,{r:43,c:30})||a.i-b.i)[0];
 q.x={t:'event',e:'jyGo'};q.seen=true;W.chess=q.i
}
