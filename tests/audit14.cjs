/* 无装备联动、无锁格，基础属性 75。枚举检定，比较单目标期望输出，保留装填回合。 */
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
require(path.resolve(process.env.BASE||'src','_load'))('Game,GEAR,GEAR_,FOES');
const g=new Game({seed:20261227,hard:1,team:['cerber','typhon','heidi'],off:['doll','crit']});
const m=g.team[0];m.plus.wander9=1;m.eq.r=[];m.lv=1;m.san=0;m._s=null;
const t=g.unit(m),f=g.mkFoe('slime',0,1,1);
g.B={team:[t],foes:[f],now:0,round:1,cur:t,lv:1};
const weapons=[],armor=[],enemy=[],fix=n=>Math.round(n*100)/100;
function vs(w,armor){
 f.def=f.res=armor;f.d={...f.d,res:g.defense14?armor:Math.min(45,armor*6)};
 return g.weaponMoves(w).filter(v=>v.p>0).map(v=>{
  const hit=Math.min(100,Math.max(0,(v.fx?.sure?100:75)-v.penalty))/100;
  let total=0,bin=1;
  for(let k=1;k<=v.s;k++){
   bin*=(v.s-k+1)/k;
   const all=k===v.s,multi=v.t==='multi';
   const prob=bin*Math.pow(hit,k)*Math.pow(1-hit,v.s-k);
   const dmg=Math.round(g.dmg(t,f,v.p,{mv:v,k,n:v.s,ar:v.ar,all,multi,flat:multi,tr:all&&v.fx?.pierce===100}));
   if(g.forecast14)assert.equal(g.forecast14(t,f,v,k,0,false),dmg,w.n+v.n);
   total+=prob*dmg*(multi?k:1)
  }
  assert(Number.isFinite(total)&&total>=0,w.n);
  return {n:v.n,d:fix(total/(v.fx.reload?2:1))}
 }).sort((a,b)=>b.d-a.d)[0]
}
for(const [id,o] of Object.entries(GEAR_)){
 if(o.spare)continue;
 m.eq.w=o.k==='w'?id:'g_wander12';m.eq.r=o.k==='r'?[id]:[];m._s=null;
 const a={id,name:o.n,rank:o.quality12.rank,tier:o.r};
 if(o.k==='w'){
  const scores=[0,3,6].map(n=>vs(o,n));assert(scores[0].d>=scores[1].d&&scores[1].d>=scores[2].d,id);
  weapons.push({...a,k:o.kd,fragile:!!(o.brk||o.breakable9),dmg:o.dmg,scores})
 }else{
  const value=g.gearValue(m,[id]);assert(Number.isFinite(value),id);
  const def=g.fx(m,'def')+g.fx(m,'teamDef9'),res=g.fx(m,'res')+g.fx(m,'teamRes13');
  assert(Number.isFinite(def+res)&&Object.values(o.st).every(Number.isFinite),id);
  armor.push({...a,sl:o.sl,def,res,dodge:g.fx(m,'dodge'),hp:g.maxhp(m),value:fix(value)})
 }
}
m.eq.r=[];m._s=null;
for(const [key,d] of Object.entries(FOES)){
 const levels=[1,3,5,7].map(L=>{
  const u=g.mkFoe(key,0,g.hpL(L)*g.H.hp,g.atL(L)*g.H.atk,L);
  const a={hp:u.max,atk:fix(u.atk),def:u.def,res:u.res??d.res??0,full:fix(g.raw(u,t,1))};
  assert(Object.values(a).every(v=>Number.isFinite(v)&&v>=0),key);
  return a
 });
 assert(levels.every((u,i)=>!i||u.hp>=levels[i-1].hp&&u.atk>=levels[i-1].atk),key);
 enemy.push({key,name:d.cn,role:d.boss?'首领':d.sg?'灾厄':d.elite?'精英':'普通',levels})
}
assert.equal(weapons.length,270);assert.equal(armor.length,424);assert.equal(enemy.length,65);
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({weapons,armor,enemy}));
console.log('PASS',weapons.length,'weapons',armor.length,'equipment',enemy.length,'enemies');
for(let rank=1;rank<=6;rank++){
 const a=weapons.filter(o=>o.rank===rank&&!o.fragile).sort((a,b)=>b.scores[1].d-a.scores[1].d);
 console.log(rank,'median',a[a.length>>1].scores[1].d,'top',a.slice(0,4).map(v=>v.name+' '+v.scores[1].d).join(' / '))
}
