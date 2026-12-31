/* 新开远征才调整辅助回复和敌军直接攻击。测试入口 node tests/relief17.cjs */
'use strict';
const assert=require('node:assert/strict');
require('../src/_load')('Game,OPS,SUBS,GEAR');
const make=(modern,first='skadi',hard=1,seed=3)=>{
 const g=new Game({seed,team:[first,'typhon','chen'],me:-1,hard,un:['near16','thief16',...(modern?['relief17']:[])],ui:{ev:async()=>{},ask:async()=>null}});
 const team=g.team.map(o=>g.unit(o));
 g.B={team,foes:[g.mkFoe('slime',0,1,1)],now:0};
 return g
};
const heal=async(g,kind,n=3)=>{
 const [by,to]=g.B.team;to.hp=1;by.aidTotals=new Map();
 await g.hl(to,n,by,0,kind);
 return to.hp-1
};
(async()=>{
 for(const id of Object.keys(OPS)){
  const a=make(false,id),b=make(true,id),m=b.team[0],bonus=['heidi','skadi','cello','ebnhlz'].includes(id)?5:0;
  assert.equal(b.aid17(m),bonus,id);
  for(const kind of ['single','group','hit','regen','anthem',undefined]){
   const extra=kind==='single'||kind==='group'?bonus:0;
   assert.equal(await heal(b,kind),await heal(a,kind)+extra,id+'/'+kind);
   assert.equal(await heal(b,kind,0),0);
   assert.equal(await heal(b,kind,500),await heal(a,kind,500)+extra)
  }
  const [u,v]=b.B.team;u.m.eq.w='g1_r07';u.m._s=null;
  const lull=b.moves(u.m).find(v=>v.fx?.heal);
  assert(lull.d.includes('生命 +'+(3+bonus)));
  v.hp=2;u.aidTotals=new Map();await b.bookEffect9(u,v,lull.fx);
  assert.equal(v.hp-2,3+bonus);
  v.hp=b.maxhp(v.m)-1;u.aidTotals=new Map();await b.bookEffect9(u,v,lull.fx);
  assert.equal(v.hp,b.maxhp(v.m));
  u.m.plus.wander9=1;assert.equal(b.aid17(u.m),0)
 }
 for(const id of ['skadi','cgbird']){
  const vals=[];
  for(const modern of [false,true]){
   const g=make(modern,id),[t,to]=g.B.team;
   t.hp=10;to.hp=10;g.team[2].hp=10;
   assert(await g.use(t.m,'med',t));vals.push([t.hp,to.hp,g.team[2].hp]);
  }
  assert.deepEqual(vals[1].map((v,i)=>v-vals[0][i]),id==='skadi'?[0,5,5]:[0,0,0])
 }
 const ticks=async modern=>{
  const g=make(modern),[u,v]=g.B.team;v.hp=1;
  await g.skill(g.B,u,{k:2,n:4,all:0},1,.5);
  const list=[];for(let i=0;i<4;i++){const x=v.hp;await g.regen17(v);list.push(v.hp-x)}
  return list
 };
 const old=await ticks(false),neo=await ticks(true);assert.deepEqual(neo.map((v,i)=>v-old[i]),[5,0,0,0]);
 for(const hard of [0,1,2]){
  const prev=make(false,'skadi',hard),now=make(true,'skadi',hard);
  for(const g of [prev,now]){
   const f=g.B.foes[0],u=g.B.team[0];f.atk=1;g.defense14=()=>0;
   for(const [n,want] of [[0,0],[5,5],[7,7],[8,7],[10,9],[20,19],[40,38],[60,57],[100,95],[180,171]]){
    assert.equal(Math.round(g.raw(f,u,n)),g===prev?n:want);
    f.it={k:'atk',pow:n,tg:u};assert.equal(Math.round(g.raw(f,u,n,{k:3,n:3})),g===prev?n:want)
   }
  }
  assert.deepEqual(prev.mkFoe('liprr',0,1,1),now.mkFoe('liprr',0,1,1))
 }
 // 参考值由更新前的源码用同样开局跑出，覆盖完整旧局结算。
 const final=async modern=>{
  const g=new Game({seed:6,team:['skadi','typhon','cgbird'],hard:1,me:-1,un:['near16','thief16',...(modern?['relief17']:[])],ui:{ev:async()=>{},ask:async()=>null}});
  await g.run();return g.hash()
 };
 assert.equal(await final(false),3148354215);
 assert.equal(await final(true),await final(true));
 console.log('通过：17 职业、治疗招式、群体诊疗、燃血诀、伤害与预判、旧局回放和新局同步')
})().catch(e=>{console.error(e);process.exitCode=1});
