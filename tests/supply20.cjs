/* 单人及联机人机补给，覆盖购物、选路、换装、指挥权限和旧局。
   node tests/supply20.cjs [上一版本源码目录] */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
require('../src/_load')('Game,GEAR,OPS,hexd');
const prev=['near16','thief16','relief17','crew17','vote17'],fresh=[...prev,'supply20'];
const weapon='g3_explore_4',weak='g1_r35';
function make(opt={},Engine=Game){
 return new Engine({team:['skadi','chen','cerber'],seed:15838,me:0,hard:1,un:fresh.slice(),
  ui:{ev:async()=>{},ask:async()=>({auto:true})},...opt})
}
function gift(g,k=weapon){
 const [a,,c]=g.team;
 a.bag.push(k);assert(g.op({t:'gift',m:a.i,to:c.i,g:k},a.i));return c
}
async function route(){
 const g=make(),[a,,m]=g.team,C=g.map.cells;
 const [shop,plain]=g.q(m).nb.map(i=>C[i]).filter(q=>q.go&&!q.x);
 assert(shop&&plain);shop.seen=true;shop.cl=null;shop.x={t:'town',n:'顺路城镇',goods:{med:1},stock:[weapon],marketRank:g.market().rank,sd:g.pace()};
 a.cell=shop.i;m.coin=120;
 const reach=g.reach(m,3),dest=()=>g.brain.supplyStop20(m,plain.i,reach),before=g.R.get();
 assert.equal(dest(),shop.i);assert.equal(g.R.get(),before);
 const saved=JSON.stringify(shop.x);dest();assert.equal(saved,JSON.stringify(shop.x));
 // 无钱、被封锁、不可达、天气危险、远离队长、原本去取宝箱等情况均不改目标。
 m.coin=1;assert.equal(dest(),plain.i);m.coin=120;
 shop.x.sg=1;assert.equal(dest(),plain.i);delete shop.x.sg;
 shop.x.station=1;assert.equal(dest(),plain.i);delete shop.x.station;
 shop.cl=1;assert.equal(dest(),plain.i);shop.cl=null;
 shop.seen=false;shop.seen0=false;assert.equal(dest(),plain.i);shop.seen=true;
 plain.x={t:'chest'};assert.equal(dest(),plain.i);plain.x=null;
 const d=reach.get(shop.i);reach.delete(shop.i);assert.equal(dest(),plain.i);reach.set(shop.i,d);
 a.cell=C.find(q=>q.go&&hexd(q,shop)>6).i;assert.equal(dest(),plain.i);a.cell=shop.i;
 shop.x.stock=[weak];assert.equal(dest(),plain.i);delete m.pk.med;assert.equal(dest(),shop.i);
 m.seenT=g.tn;assert.equal(dest(),plain.i)
}
async function buying(){
 const g=make(),[a,b,m]=g.team,x={t:'shop',n:'行商',w:1,goods:{med:2},stock:[weapon,'p13_head67']};
 const first=g.cost(weapon,x),keep=g.icost('med',x),other=[a.coin,b.coin],w=m.eq.w;
 assert(g.gain(m,weak).v>0);assert(!g.upgrade20(m,weak,g.gain(m,weak).v));
 m.coin=first+keep-1;const only={...x,stock:[weapon]};
 assert.equal(g.brain.town(m,{x:only}).act,'leave');
 m.coin=150;delete m.pk.med;assert.equal(g.brain.town(m,{x}).k,'med');
 await g.town(m,x);assert.equal(m.eq.w,weapon);assert.equal(m.coin,150-first-keep);
 assert.deepEqual([a.coin,b.coin],other);assert.equal(x.stock.filter(Boolean).length,1);
 m.coin=100;const start=m.coin;await g.town(m,{...x,stock:[weak]});assert.equal(m.coin,start);
 assert.equal(m.eq.w,weapon);assert(m.bag.includes(w));
 const h=make(),t=h.team[2];t.coin=first+keep;await h.town(t,only);assert.equal(t.coin,keep);assert.equal(t.eq.w,weapon)
}
function control(){
 const g=make(),m=g.team[2],starter=m.eq.w;
 assert.equal(g.supplyBot20(m),true);assert(!g.supplyBot20(g.team[0]));
 gift(g);assert.equal(m.eq.w,weapon);assert.deepEqual(m.bag,[starter]);g.readyGear20(m);assert.equal(m.eq.w,weapon);
 const manual=make(),mm=manual.team[2];
 assert(manual.op({t:'pilot17',m:2,on:true},0));gift(manual);manual.readyGear20(mm);assert.equal(mm.eq.w,starter);
 assert(manual.op({t:'pilot17',m:2,on:false},0));manual.readyGear20(mm);assert.equal(mm.eq.w,weapon);
 const human=make({hum:[0,2],host:0});human.team[2].human=false;
 assert(!human.supplyBot20(human.team[2]));assert.equal(gift(human).eq.w,starter);
 const old=make({un:prev});assert.equal(gift(old).eq.w,starter);old.readyGear20(old.team[2]);assert.deepEqual(old.team[2].bag,[weapon]);
 const no=make();assert.equal(gift(no,weak).eq.w,starter);no.readyGear20(no.team[2]);assert.equal(no.team[2].eq.w,starter);
 for(const k of Object.keys(OPS)){
  const team=Object.keys(OPS).filter(v=>v!==k).slice(0,2).concat(k),test=make({team}),o=test.team[2];
  const item=Object.keys(GEAR).find(id=>GEAR[id].k==='w'&&!GEAR[id].brk&&test.upgrade20(o,id,test.gain(o,id).v));
  assert(item,k);assert.equal(gift(test,item).eq.w,item,k)
 }
 console.log('PASS SUPPLY20 控制与换装',Object.keys(OPS).length,'种角色')
}
function previous(){
 if(!process.argv[2])return null;
 const root=path.resolve(process.argv[2]);
 const list='rule data more cls ftk looks story world sim sim2 brain weapons9 armor13 atlas9 tactics14'.split(' ');
 return new Function('TERRA',list.map(n=>fs.readFileSync(path.join(root,n+'.js'),'utf8').replace(/\nif\(typeof module.*/,'')).join('\n')+';return Game;')(global.TERRA)
}
async function replay(Engine,un,me,seed){
 const g=make({un,seed,me,hum:[0,1],host:0},Engine),acts=[],answer=g.ask.bind(g);
 g.ask=async(m,what,d)=>{const output=await answer(m,what,d);acts.push([m.i,what,g.hash(),g.R.get(),JSON.stringify(output)]);return output};
 const result=await g.run();return {result,acts,hash:g.hash(),end:g.team.map(m=>[m.eq.w,m.coin,m.hp,m.dmg,m.kills,m.bag.join(',')])}
}
(async()=>{
 control();await route();await buying();
 const old=previous();
 for(const seed of [15838,31676,47514]){
  if(old)assert.deepEqual(await replay(Game,prev,1,seed),await replay(old,prev,0,seed),'旧规则变化 '+seed);
  assert.deepEqual(await replay(Game,fresh,0,seed),await replay(Game,fresh,1,seed),'多端不一致 '+seed)
 }
 console.log('PASS SUPPLY20 同队双端决策、资金与库存、选路、购物上限、战斗结算',old?'含原版逐步比对':'')
})().catch(e=>{console.error(e.stack.slice(0,1300));process.exitCode=1})
