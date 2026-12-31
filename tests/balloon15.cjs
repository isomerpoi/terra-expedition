/* 用真实地图、搭乘交互和落地结算检查气球守恒。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=path.resolve(process.env.BASE||'src');
require(path.join(src,'_load'))('Game,hexd,OPS,GEAR,GEAR_,LANDH,clockAt');
const read=f=>fs.readFileSync(path.join(src,f+'.js'),'utf8');
const ftk=read('ftkui'),fn=ftk.slice(ftk.indexOf('function balloonLocation15('),ftk.indexOf('Object.assign(TILE,{'));
const location15=Function(fn+'\nreturn balloonLocation15')();
const main=read('main');
function setup(seed=901){
 const g=new Game({team:['typhon','hsguma','heidi'],un:['w_ball'],all:true,seed,ui:{ev:async()=>{}}});
 const m=g.cur=g.team[0],C=g.map.cells,from=C[g.map.balls.find(i=>C[i]?.x?.t==='ball')];
 assert(from);
 g.team.forEach(t=>t.cell=from.i);
 g.test=()=>({k:6,l:[1,1,1,1,1,1],n:6,all:1});
 g.tn=5;
 return {g,m,C,from}
}
function active(g){return g.map.cells.filter(q=>q.x?.t==='ball').map(q=>q.i)}
function nearest(g,land){
 if(land.go&&!land.sea&&!land.x&&!land.pl&&!land.cl&&land.sub==null&&!g.tentAt(land.i))return land;
 // 分圈独立求解，不依赖规则的遍历顺序。
 for(let n=1;n<20;n++){
  const ring=g.map.main.filter(q=>q.go&&!q.sea&&!q.x&&!q.pl&&!q.cl&&q.sub==null&&!g.tentAt(q.i)&&!g.team.some(t=>t.cell===q.i)&&hexd(q,land)===n);
  if(ring.length)return ring.sort((a,b)=>a.i-b.i)[0];
 }
}
let tours=0,realTowns=0,parked=0;
async function fly(set,land,{skip=false,abort=false,stale=false,stub=false}={}){
 const {g,m,C,from}=set,old=from.x,site=land.x,before=active(g),names=[];
 let f=null,met=0;
 const start=g.sx.move;
 const r=g.R.get();
 const arrive=g.arrive.bind(g);
 g.arrive=async op=>{
  met++;assert.equal(op,m);assert.equal(op.cell,land.i);assert.equal(land.x,site);
  if(!stub)return arrive(op)
 };
 g.ui.ask=async(k,d)=>{
  names.push(k);
  if(k==='ball')return skip?{act:'leave'}:{act:'fly',focus:0};
  if(k==='dest'){
   assert(d.fly);assert.equal(d.steps,8);
   if(stale)return -1;
   assert(d.reach.has(land.i));return abort?m.cell:land.i
  }
  if(k==='town'){realTowns++;return {act:'leave'}}
  if(k==='tent')return {act:'leave'};
  throw Error('unexpected '+k)
 };
 g.ui.ev=async(k,d)=>{
  if(k!=='fly')return;
  f=d;
  assert.equal(g.R.get(),r,'停靠不能影响后续随机事件');
  assert.equal(d.from,from.i);assert.equal(d.to,land.i);
  assert.equal(d.who.length,3);
  const q=C[d.park];assert(q&&q.go&&!q.sea&&q.seen);
  assert.equal(q.x.t,'ball');assert.equal(q.x.nw,g.tn);assert.equal(q.x.landing15,land.i);
  assert.equal(active(g).length,before.length);assert.deepEqual(g.map.balls,active(g));
  const saved=q.x;q.x=null;
  assert.equal(nearest(g,land),q,'未选最近的有效空地');
  q.x=saved;
  if(site){assert.equal(land.x,site);assert.notEqual(q.i,land.i);parked++}
 };
 await g.visit(m,from,old);
 if(skip||abort||stale){
  assert.equal(f,null);assert.equal(from.x,old);assert.deepEqual(active(g),before);
  assert.equal(m.cell,from.i);assert.equal(g.sx.move,start);return
 }
 assert(f);assert.equal(g.sx.move,start+1);assert.equal(met,Number(f.park!==land.i));
 assert(g.team.every(t=>t.cell===land.i));assert.equal(before.length,active(g).length);
 const p=C[f.park],name=location15(land,p);
 assert(name.includes('第 '+(p.r+1)+' 行')&&name.includes('第 '+(p.c+1)+' 列'));
 if(f.park!==land.i)assert(name.includes(hexd(land,p)+' 格'));
 const report=Function('G','ico',fn+'\nreturn balloonReport15')(g,()=>'<svg></svg>')(m);
 assert(report.includes('data-go="'+p.i+'"')&&report.includes('热气球停靠点'));
 tours++;
 return {p,names,hash:g.hash(),r:g.R.get(),name}
}
async function city(){
 const s=setup(),{from,g,C}=s;
 const land=g.map.main.find(q=>q.go&&q.x?.t==='town'&&!q.x?.station&&!q.x?.sg&&hexd(q,from)<=8);
 assert(land);const title=land.x.n;const res=await fly(s,land);
 assert.equal(land.x.n,title);assert(res.names.includes('town'));
 const banner=Function('G','ico','hexd',fn+'\nreturn townDock15')(g,()=>'<svg></svg>',hexd);
 assert(banner(s.m).includes(res.name));
 g.tn++;assert.equal(banner(s.m),'');g.tn--;
 const after=g.hash(),old=res.p.x;
 res.p.x=null;assert.notEqual(g.hash(),after);res.p.x=old;
 return {s,res}
}
async function run(){
 const trio=await Promise.all([city(),city(),city()]);
 assert.equal(new Set(trio.map(o=>o.res.hash)).size,1);
 assert.equal(new Set(trio.map(o=>o.res.r)).size,1);
 assert.equal(new Set(trio.map(o=>o.res.p.i)).size,1);
 const {s,res}=trio[0];console.log('同种子三端',res.name,res.p.i,res.hash);
 // 重读 v14 单人存档和本版停靠格，沿用原有地格序列化。
 const saved={ver:'1ecd5c12c1-6pempf',day:3,tents:[],x:s.C.filter(q=>q.x).map(q=>[q.i,q.x]),team:s.g.team.map(m=>({k:m.k,eq:m.eq,bag:m.bag,stk:m.stk,plus:m.plus}))};
 const load=Function('localStorage','const SV="sv",VER="new";'+main.slice(main.indexOf('function load(){'),main.indexOf('function drop(){')).replace('catch(e){return null}','catch(e){throw e}')+'\nreturn load()')({getItem:()=>JSON.stringify(saved)});
 assert.equal(load?.ver,'new');assert.deepEqual(new Map(load.x).get(res.p.i),res.p.x);
 // 空地、村庄、营地、拾取物、事件、雕像、圣所及其余合法落点。
 for(const t of ['clear','village','town','chest','camp','sight','altar','hero','cult','lost','tent']){
  const s=setup(),{g,C,from}=s;
  const valid=g.map.main.filter(q=>q.go&&hexd(q,from)<=8&&q!==from);
  const land=valid.find(q=>q.x?.t===t&&!q.x.station)||valid.find(q=>!q.x&&q.sub==null&&!q.pl);
  if(t==='tent')g.tents.push({cell:land.i,until:g.tn+8});else if(t!=='clear'&&!land.x)land.x={t,n:t};
  const res=await fly(s,land,{stub:!['village','town','camp','clear'].includes(t)});
  if(t==='clear'){
   assert.equal(res.p,land);
   assert.equal(g.place(s.m),null,'刚落地的同一回合不可再次搭乘');
   g.tn++;
   assert.equal(g.place(s.m),land.x,'下一回合可以再次乘坐');
   const back=await fly({...s,from:land},from);
   assert.equal(back.p,from);assert(!land.x);
  }
  if(t==='camp')assert(!land.x);
  if(t==='tent')assert(g.tentAt(land.i)&&land!==res.p)
 }
 for(const opts of [{abort:true},{skip:true},{stale:true}]){
  const s=setup();await fly(s,s.g.map.main.find(q=>q.go&&!q.x&&hexd(s.from,q)<=3),opts)
 }
 // 城市附属房屋和暂时没有互动的设施也不能与气球共用一格。
 for(const [key,value] of [['sub',0],['pl',{n:'车站'}],['cl',1]]){
  const a=setup(),tile=a.g.map.main.find(q=>!q.x&&q.go&&!q.pl&&q.sub==null&&!q.cl&&hexd(q,a.from)<5);
  tile[key]=value;
  const f=await fly(a,tile);
  assert.notEqual(f.p,tile);assert(!tile.x&&tile[key]===value)
 }
 // 邻圈全满，排除被占地、城市建筑、队员、灾云、山、水和帐篷。
 const x=setup(),{g,C,from}=x,land=g.map.main.find(q=>q.x?.t==='town'&&hexd(from,q)<=8);
 for(const q of g.map.main)if(hexd(land,q)===1&&q!==from&&!q.x)q.x={t:'camp'};
 const p=g.balloonMooring15(land,from);assert(hexd(p,land)>1);
 const order=g.map.main;g.map.main=[...order].reverse();
 assert.equal(g.balloonMooring15(land,from),p);
 g.tents.push({cell:p.i,until:g.tn+1});assert.notEqual(g.balloonMooring15(land,from),p);
 g.tents=[];g.team[1].cell=p.i;assert.notEqual(g.balloonMooring15(land,from),p);
 g.team[1].cell=from.i;
 for(const [k,v] of [['go',false],['sea',true],['pl',{}],['sub',0],['cl',1],['x',{t:'chest'}]]){
  const old=p[k];p[k]=v;assert.notEqual(g.balloonMooring15(land,from),p,k);p[k]=old
 }
 g.map.main=[land];assert.equal(g.balloonMooring15(land,from),from);
 let checked=0;
 for(let seed=50;seed<62;seed++){
  const {g,C}=setup(seed);
  for(const i of g.map.towns){
   const land=C[i],p=g.balloonMooring15(land,C[g.map.balls[0]]);
   assert(p&&p===nearest(g,land));checked++
  }
 }
 console.log('PASS',JSON.stringify({tours,realTowns,parked,townChecks:checked}))
}
run().catch(e=>{console.error(e.stack?.slice(0,1000)||e);process.exitCode=1});
