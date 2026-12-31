/* 用实际战斗结算核对拉条预览。无 DOM，不消耗玩家存档。node tests/order17.cjs */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
require('../src/_load')('Game,GEAR,SUBS,OPS');
const Order17=new Function(fs.readFileSync(__dirname+'/../src/play.js','utf8').split('/* /Order17 */')[0]+';return Order17')();
const g=new Game({seed:32,team:['heidi','typhon','chen'],me:0,un:['near16','thief16','relief17','crew17','vote17','operative9'],ui:{ev:async()=>{},ask:async()=>null}});
const m=g.team[0],id=u=>u.foe?'f'+u.i:'p'+u.m.i;
let checked=0,distinct=0;
async function compare(w,index,variant,target=1){
 m.eq.w=w;m.eq.r=variant===4||variant===5?['g4_final_4']:[];m.tal=variant===6?[[2,0]]:[];m._s=null;
 const skill=index==='skill',mv=skill?SUBS.minst.skill:g.moves(m)[index];
 const T=g.team.map(o=>g.unit(o)),F=[g.mkFoe('slime',0,1,1),g.mkFoe('slime',1,1,1)];
 const t=T[0],al=T[target],B=g.B={team:T,foes:F,now:100,round:2,cur:t};
 t.sp=9;t.t=100;T[1].t=165;T[2].t=140;F[0].t=135;F[1].t=195;
 if(variant===1){T[2].t=100;F[0].t=100;t.s.chill=1;t.shift=-12;T[1].s.haste9=1;T[1].haste9p=20}
 if(variant===2){T[3-target].down=true;F[1].hp=0}
 if(variant===3){T[1].t=101;T[2].t=103;F[0].t=120;t.s.haste9=1;t.haste9p=50}
 if(variant===4||variant===6){T[1].t=233;T[2].t=227;F[0].t=180;F[1].t=190}
 if(variant===5)t.lgt=B.round;
 assert.equal(Order17.forecast(g,t,null,false,al),null);
 if(mv.t==='ally'){
  assert.equal(Order17.forecast(g,t,mv,false,t),null);
  if(variant===2)assert.equal(Order17.forecast(g,t,mv,false,T[3-target]),null)
 }
 const snapshot=()=>JSON.stringify([g.hash(),g.R.get(),B.team.map(o=>[o.t,o.s,o.shift,o.hp,o.sp,o.haste9p,o.m.san]),F.map(o=>[o.t,o.s,o.hp]),B.cur===t]);
 const old=snapshot(),pred=Order17.forecast(g,t,mv,skill,al);
 assert.ok(pred,w);assert.equal(old,snapshot(),w);
 assert.deepEqual(pred.before.map(id),g.soon(9).slice(1).map(id));
 if(variant===0&&mv.fx?.rush){assert.equal(pred.list[0],mv.t==='ally'?al:T[1]);assert.ok(pred.moved.has(pred.list[0]))}
 if(variant===2)assert.ok(!pred.list.some(o=>o.foe?o.hp<=0:o.down));
 if(variant===6)assert.ok(g.src(m).some(s=>s.key==='t20'));
 if(variant===4)assert.ok(g.src(m).some(s=>s.key==='g4_final_4'));
 let asked=0,cast=false;
 g.ask=async()=>{assert.equal(++asked,1,w);return {act:skill?'skill':'mv',i:index,target}};
 g.roll=(p,n)=>g.sum({l:Array(n).fill(1),n,p});
 g.ev=async(k,d)=>{if(k==='cast'){assert.ok(d.q.all);cast=true}};
 await g.opAct(B,t);assert.ok(cast,w+' '+index);
 g.end(t);t.t=Math.max(B.now,B.now+g.gap(t)+(t.shift||0));t.shift=0;B.cur=null;
 assert.deepEqual(pred.list.map(id),g.soon(8).map(id),[w,index,variant,target].join('/'));
 assert.equal(Order17.forecast(g,t,mv,skill,al),null);checked++;
}
(async()=>{
 for(const w in GEAR){
  if(!GEAR[w].kd||w.includes('+'))continue;
  m.eq.w=w;m._s=null;
  for(const [i,mv] of g.moves(m).entries())if(mv.fx?.rush||mv.fx?.speed){
   distinct++;
   for(const v of [0,1,2,3,4,5])for(const n of mv.t==='ally'?[1,2]:[1])await compare(w,i,v,n)
  }
 }
 for(const v of [0,1,2,3,4,5,6])await compare('g1_q03','skill',v);
 assert.ok(distinct>=27);
 g.B.cur=g.B.team[0];assert.equal(Order17.forecast(g,g.B.cur,g.moves(m)[0],false,g.B.team[1]),null);
 console.log('PASS ORDER RULE17',distinct,'weapons plus song,',checked,'full casts');
})().catch(e=>{console.error(e);process.exitCode=1});
