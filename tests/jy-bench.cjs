'use strict';
/* 界园强度测量：node jy-bench.cjs 难度 起始 局数 [terra]。输出一行 JSON 汇总 */
require('../src/_load')('Game,OPS,GEAR');
const [hard,off,N,map]=[+process.argv[2],+process.argv[3],+process.argv[4],process.argv[5]||'jieyuan'];
const EX=(process.env.FLAGS||'').split(',').filter(Boolean);
const un=['wake','map','hope','aegir28','city29','ftkround','near16','thief16','relief17','crew17','vote17','supply20','support21','pyro22','comfort23','balance24','brew25','tale26','party27','prep28',...(map==='jieyuan'?['map_jieyuan','jy_actors2','jy_ends3','jy_maze5','jy_liuer','jy_gates6']:[]),...EX];
const roster=Object.keys(OPS),six=+process.env.SIX||0;
const R={hard,map,n:0,end:{},stage:[],lv:[],round:[],k:{}};
const cat=(B,f)=>B.boss?'终局':B.sg?'灾厄':B.den?'据点':f.d.elite||B.elite?'精英':'小怪';
const add=(c,k,v)=>{const o=R.k[c]??={};(o[k]??=[]).push(v)};
const avg=l=>l&&l.length?+(l.reduce((a,b)=>a+b,0)/l.length).toFixed(2):null;
(async()=>{for(let s=off+1;s<=off+N;s++){
 const seed=s*7919,team=[0,5,11,2,8,14].slice(0,six||3).map(i=>roster[(i+3*s)%roster.length]);
 const hits=new Map();let cur=null,h0=0;
 const g=new Game({seed,team,hard,me:0,host:0,hum:six?Array.from({length:six},(_,i)=>i):undefined,all:!six,un:[...un,...(six?['six29']:[])],ui:{ask:async()=>({auto:1}),ev:async(n,d)=>{
  if(n==='battle'){cur=d.B;h0=g.team.reduce((a,m)=>a+Math.max(0,m.hp),0)/g.team.reduce((a,m)=>a+g.maxhp(m),0);for(const f of cur.foes)hits.set(f,[f.max,0,0])}
  if(n==='over'||n==='turn'&&cur&&!g.B){close()}
 }}});
 const close=()=>{if(!cur)return;const B=cur;cur=null;const c=B.boss?'终局':B.sg?'灾厄':B.den?'据点':B.elite?'精英':'小怪';
  add(c,'rounds',B.round);add(c,'loss',h0-g.team.reduce((a,m)=>a+Math.max(0,m.hp),0)/g.team.reduce((a,m)=>a+g.maxhp(m),0));add(c,'down',g.team.filter(m=>m.dead).length);
  for(const [f,[hp,k,first]] of hits){if(k&&f.hp<=0){add(c,'hits',k);add(c,'one',k===1?1:0)}if(k)add(c,'first',first)}hits.clear()};
 const nm='hurt';
 const f0=g[nm];g[nm]=async function(u,d,o){const a=hits.get(u),h=u.hp,r=await f0.apply(this,arguments);if(a&&u.hp<h&&o?.by&&!o.by.foe){if(!a[1])a[2]=Math.min(1,(h-u.hp)/Math.max(1,u.max));a[1]++}return r};
 const e=await g.run();close();R.n++;R.end[e]=(R.end[e]||0)+1;R.stage.push(g.mq.s);R.lv.push(avg(g.team.map(m=>m.lv)));R.round.push(g.rounds()+1)
}
R.stage=avg(R.stage);R.lv=avg(R.lv);R.round=avg(R.round);for(const c in R.k){const o=R.k[c];o.n=o.rounds.length;for(const k of ['rounds','loss','down','hits','one','first'])o[k]=avg(o[k])}
console.log(JSON.stringify(R))})().catch(e=>{console.error(e);process.exitCode=1});
