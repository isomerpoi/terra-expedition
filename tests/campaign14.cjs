/* node tests/campaign14.cjs [每难度局数] [记录文件] [首个种子序号] */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=path.resolve(process.env.BASE||'src');
require(path.join(src,'_load'))('Game,GEAR,OPS,DIFF');
const parties=['typhon hsguma heidi','chen ifrit heidi','typhon mgllan mlyss','cerber skadi texas','fartth archet cgbird','kroos2 snhunt cello','hsguma ebnhlz ifrit','chen typhon mlyss'];
const count=Number(process.argv[2]||8),log=process.argv[3],start=Number(process.argv[4]||1),rows=[];
const mean=(l,k)=>(l.reduce((s,o)=>s+(o[k]||0),0)/l.length).toFixed(2);
async function test(i,hard){
 const n=i+start,team=parties[(n-1)%parties.length].split(' '),seed=n*7919;
 const R={hard,seed,team,encounters:0,wins:0,loss:0,casts:0,falls:0,guard:0,foes:0,blocked:0,damage:0,enemy:0,orders:0,focus:0,ko:{},noHp:0,lev:[],relay:0};
 let G=new Game({seed,hard,team,me:-1,ui:{ask:async k=>{throw Error(k)},ev:async(k,o)=>{
  if(k==='battle')R.encounters++;
  if(k==='win'||k==='lose'){R[k==='win'?'wins':'loss']++;R.falls+=(o.fell||[]).length;const L=o.B.lv;
   const r=R.lev[L]??={w:0,l:0,a:0};r[k==='win'?'w':'l']++;r.a+=o.B.round;
   if(o.fell?.length)for(const f of o.B.foes)R.ko[f.k]=(R.ko[f.k]||0)+1;
  }
  if(k==='relayEnd'&&o.retry)R.relay++;
  if(k==='guard')R.guard++;
  if(k==='order'){assert(++R.orders<15000,seed+' stalled '+G.step.id)}
  if(k==='cast'){if(o.t.foe)R.foes++;else{R.casts++;R.focus+=o.q.f||0}}
  if(k==='hurt'){assert(Number.isFinite(o.d)&&o.d>=0);if(o.u.foe){R.damage+=o.d;if(o.by&&!o.by.foe&&!o.d&&!o.abs)R.blocked++}else{R.enemy+=o.d;if(!o.d&&!o.abs)R.noHp++}}
 }}});
 R.end=await G.run();
 Object.assign(R,{stage:G.step?.id,day:G.day,lv:G.lv,den:G.den,teamHp:G.team.map(m=>m.hp),equipped:G.team.map(m=>[m.eq.w,...m.eq.r]),gear:G.team.reduce((n,m)=>n+m.eq.r.length,0),atk:G.team.reduce((n,m)=>n+G.atk(m),0)/3});
 rows.push(R);if(log)fs.appendFileSync(log,JSON.stringify(R)+'\n');
}
(async()=>{
 if(log)fs.writeFileSync(log,'');
 for(const h of (process.env.DIFF===undefined?[0,1,2]:[Number(process.env.DIFF)])){
  for(let i=0;i<count;i++)await test(i,h);
  const l=rows.filter(o=>o.hard===h);
  console.log(h,count,'wins',l.filter(o=>o.end==='win').length,JSON.stringify(l.reduce((a,r)=>(a[r.end]=(a[r.end]||0)+1,a),{})),['day','den','lv','encounters','wins','falls','casts','guard','focus','foes','blocked','noHp','gear','atk'].map(k=>k+' '+mean(l,k)).join(' '));
 }
})().catch(e=>{console.error(e);process.exitCode=1})
