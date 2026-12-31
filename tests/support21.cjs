/* 辅助的支援招式。node tests/support21.cjs [上版源码目录] */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
require('../src/_load')('Game,OPS,GEAR,SUBS,KIND');
const prev=['near16','thief16','relief17','crew17','vote17','supply20'],fresh=[...prev,'support21'];
function make(opt={},Engine=Game){
 return new Engine({team:['skadi','typhon','chen'],seed:3,me:0,hard:1,un:[...fresh,'operative9'],
 ui:{ev:async()=>{},ask:async()=>({auto:true})},...opt})
}
function arrange(g,w){
 const m=g.team[0];m.eq.w=w;m._s=null;
 const T=g.team.map(o=>g.unit(o)),[t,al,last]=T,F=g.mkFoe('slime',0,1,1);
 for(const u of T){u.hp=2;u.m.san=0;u.s.burn=2;u.sh=0}
 t.t=100;t.sp=9;al.t=166;last.t=142;F.t=132;
 g.B={team:T,foes:[F],now:100,round:2,cur:t};
 return {t,m,al,last,F}
}
async function act(g,w,i,k){
 const {t,m,al,last,F}=arrange(g,w),events=[];
 let count=0;
 g.ask=async()=>{assert(++count===1);return {act:i==='skill'?'skill':'mv',target:i==='skill'||i===0?0:1,i}};
 g.roll=(p,n)=>g.sum({l:Array.from({length:n},(_,j)=>+(j<k)),p,n});
 g.ev=async(n,d)=>{events.push(n);if(n==='cast')assert.equal(d.q.k,k)};
 await g.opAct(g.B,t);
 return {events,hp:al.hp-2,sh:al.sh,block:al.s.block9||0,burn:al.s.burn,used:t.focusUsed||0,
  san:al.m.san,t:al.t,regen:al.rg,up:al.bf,dmg:F.hp}
}
async function cases(){
 const a=make(),b=make({un:[...prev,'operative9']}),w='g1_r07';
 const bars=['heidi','skadi','cello','ebnhlz'];
 for(const id of Object.keys(OPS)){
  const g=make({team:[id,...Object.keys(OPS).filter(x=>x!==id).slice(0,2)]}),is=bars.includes(id);
  const {m}=arrange(g,w),v=g.moves(m)[1];
  assert.equal(g.canPartial21(m,v),is,id);
  assert(!g.canPartial21({...m,plus:{wander9:1}},v));
  assert(!g.canPartial21(m,g.moves(m)[0]));
  assert(!g.canPartial21(m,SUBS[m.d.sub].skill));
  const r=await act(g,w,1,1);
  assert.equal(r.events.includes('miss'),!is,id);
  assert.equal(r.hp,is?4:0,id)
 }
 for(const i of [1,2]){
  for(const k of [0,i+1])assert.deepEqual(await act(a,w,i,k),await act(b,w,i,k));
  assert((await act(b,w,i,1)).events.includes('miss'))
 }
 const zero=await act(a,w,1,0),half=await act(a,w,1,1),full=await act(a,w,1,2);
 assert.deepEqual([zero.hp,zero.burn,half.hp,half.burn,full.hp,full.burn],[0,2,4,2,8,0]);
 for(const k of [0,1,2,3]){
  const r=await act(a,w,2,k);
  assert.deepEqual([r.sh,r.block,r.events.includes('miss')],[k===3?0:2*k,+(k===3),!k])
 }
 for(const k of [0,1,2]){
  const r=await act(a,'g2_grace_8',1,k);
  assert.deepEqual([r.used,r.san,r.sh],[1,+(k===2),k===1?2:0])
 }
 for(const k of [0,1,2,3,4]){
  const opts={team:['heidi','typhon','chen']};
  const s=make(opts),old=make({...opts,un:[...prev,'operative9']});
  assert.deepEqual(await act(s,w,'skill',k),await act(old,w,'skill',k))
 }
 assert.deepEqual(await act(make(),w,0,1),await act(make({un:[...prev,'operative9']}),w,0,1));
 console.log('PASS SUPPORT21 17 种角色，实战安眠曲 0/4/8，守护 0/2/4/格挡，限次与职业技能、攻击隔离')
}
async function moves(){
 const g=make(),m=g.team[0],seen=new Set();let total=0;
 for(const [w,obj] of Object.entries(GEAR)){
  if(!obj.profile9||w.includes('+'))continue;
  for(const v of g.weaponMoves(obj,m)){
   const friendly=['ally','team','self'].includes(v.t)&&v.s>1;
   assert.equal(g.canPartial21(m,v),friendly,w+v.n);
   if(!friendly)continue;
   const type=g.partialType21(v),x=v.fx;
   seen.add(type);assert.ok(v.d.includes('没全中'),w);
   for(let k=1;k<v.s;k++){
    const {t,al,last}=arrange(g,w),q={n:v.s,k,all:false},o=v.t==='self'?t:al;
    const events=[];g.ev=async n=>{events.push(n)};
    last.down=true;last.hp=0;const rand=g.R.get();
    await g.bookAttack9(t,v,q,{},null,al);
    assert.equal(g.R.get(),rand);assert(!events.includes('miss'));if(type!=='evade')assert(events.length>0,w+' '+v.n);
    assert.equal(last.sh,0);assert.equal(last.hp,0);assert.equal(last.t,142);assert.equal(last.s.burn,2);
    assert(!o.s.mirror9&&!o.s.block9&&!o.s.taunt&&o.s.burn===2);
    const rate=k/v.s;
    if(type==='heal')assert.equal(o.hp-2,Math.round(g.healValue(o,x.heal,t,0,'single')*rate));
    else if(type==='shield')assert.equal(o.sh,2*k,w);
    else if(type==='rush')assert.equal(o.t,166-66*rate);
    else if(type==='attackUp')assert.equal(o.bf.at(-1).v,Math.round((x.attackUp*(1+g.fx(t.m,'cheerp')/100)+g.fx(t.m,'cheerf'))*rate));
    else assert.equal(type==='evade'?o.evx.v:o[({speed:'haste9p',armorUp:'armor9p',resistUp:'resist9p'})[type]],Math.round(x[type]*rate));
    total++
   }
  }
 }
 assert.equal(seen.size,8);
 const {t,al}=arrange(g,'g1_r07');t.aidTotals=new Map();al.hp=g.maxhp(al.m)-1;
 await g.bookAttack9(t,g.moves(m)[1],{n:2,k:1,all:false},{},null,al);
 assert.equal(t.aidTotals.get(al),1);
 const haste=g.weaponMoves(GEAR.g1_n15,m).find(v=>v.fx.speed);
 al.s.haste9=1;al.haste9p=40;
 await g.bookAttack9(t,haste,{n:haste.s,k:1,all:false},{},null,null);
 assert.deepEqual([al.s.haste9,al.haste9p],[1,40]);
 const focus=KIND.tide.mv.find(v=>v.foc);assert(g.canPartial21(m,focus));
 console.log('PASS SUPPORT21',total,'组部分命中，8 类结果，倒地、治疗上限和保留强增益')
}
function previous(){
 if(!process.argv[2])return null;
 const root=path.resolve(process.argv[2]);
 const list='rule data more cls ftk looks story world sim sim2 brain weapons9 armor13 atlas9 tactics14'.split(' ');
 return new Function('TERRA',list.map(n=>fs.readFileSync(path.join(root,n+'.js'),'utf8').replace(/\nif\(typeof module.*/,'')).join('\n')+';return Game;')(global.TERRA)
}
async function replay(Engine,un,me,seed){
 const g=make({team:['skadi','heidi','cerber'],un,seed,me,hum:[0,1],host:0},Engine),acts=[],answer=g.ask.bind(g);
 g.ask=async(m,what,d)=>{const output=await answer(m,what,d);acts.push([m.i,what,g.hash(),g.R.get(),JSON.stringify(output)]);return output};
 const result=await g.run();return {result,acts,hash:g.hash(),end:g.team.map(m=>[m.eq.w,m.coin,m.hp,m.dmg,m.kills,m.bag.join(',')])}
}
(async()=>{
 await cases();await moves();
 const old=previous();
 for(const seed of [15838,31676,47514]){
  if(old)assert.deepEqual(await replay(Game,prev,1,seed),await replay(old,prev,0,seed),'旧规则变化 '+seed);
  assert.deepEqual(await replay(Game,fresh,0,seed),await replay(Game,fresh,1,seed),'多端不一致 '+seed)
 }
 console.log('PASS SUPPORT21 新局双端一致，v15.4 旧局回放',old?'含原版逐步比对':'')
})().catch(e=>{console.error(e.stack.slice(0,1300));process.exitCode=1})
