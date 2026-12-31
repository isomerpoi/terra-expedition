/* 复现锁格回本、连续施放、换武器与战场状态。 */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
require(path.resolve(process.env.BASE||'src','_load'))('Game,GEAR_,GEAR');
const skills=Object.values(GEAR_).filter(w=>w.profile9?.moves.some(v=>v.fx.focus));
assert.equal(skills.length,13);
const game=(off=[])=>new Game({seed:4200,team:['typhon','chen','heidi'],off,all:true,ui:{}});
function encounter(g,id){
 for(const o of g.team){o.eq={w:id,r:[]};o._s=null;o.bag=[];o.san=2;o.hp=g.maxhp(o)}
 const team=g.team.map(o=>g.unit(o)),m=g.cur=g.team[0],foes=[g.mkFoe('slime',0,120,1,1)];
 return g.B={team,foes,lv:1,cur:team[0],by:m,now:0,round:1,q:g.q(m)}
}
const request=(g,t)=>({act:'mv',i:g.moves(t.m).findIndex(v=>v.foc),focus:3,ins:1,target:1});
async function tryMove(g,t,r,blocked=false){
 const B=g.B;B.cur=t;let q,calls=0;
 g.ui.ask=async k=>{assert.equal(k,'combat');assert(++calls<=2);return calls===1?request(g,t):{act:'guard'}};
 g.ui.ev=async(k,d)=>{if(k==='cast')q=d.q};
 g.R=()=>r;await g.opAct(B,t);
 if(blocked){assert(!q);assert.equal(calls,2);return}
 assert.equal(calls,1);assert(q&&!q.f&&q.l.every(v=>v<=1));return q
}
async function run(){
 const g=game(),san=()=>g.team.map(m=>m.san);
 for(const o of skills){
  const id=o.id9;
  let [t]=encounter(g,id).team;
  const act=request(g,t),v=g.moves(t.m)[act.i];
  assert(v.foc>0&&v.foc<=2);assert(g.natural(t.m,v));
  assert(v.d.includes('不能锁格'));assert(!g.castBlock(t.m,act));
  const q=await tryMove(g,t,0);
  assert(q.all&&t.focusUsed,o.n);
  assert.deepEqual(san(),[0,1,2].map(i=>2+(v.t==='team'||i===(v.t==='ally'?1:0)?v.foc:0)),o.n);
  assert(g.castBlock(t.m,act));await tryMove(g,t,0,true);
  [t]=encounter(g,id).team;
  t.sureN=1;assert(!(await tryMove(g,t,.9999)).all);
  assert.deepEqual(san(),[2,2,2]);assert(g.castBlock(t.m,act));
  assert.equal(t.sureN,1);assert(!g.castBlock(t.m,{act:'mv',i:0}))
 }
 console.log('PASS 13 recovery moves, no focus locks, attempt consumed on miss or success, no guaranteed rolls');
 let B=encounter(g,'g1_a09'),[a,b,c]=B.team;
 assert.equal(g.moves(a.m)[request(g,a).i].s,2);
 assert.equal(g.moves(a.m)[request(g,a).i].foc,2);
 await tryMove(g,a,0);assert.deepEqual(san(),[4,4,4]);
 assert(!g.castBlock(b.m,request(g,b)));
 a.m.bag.push('g2_curse_8+3');assert(await g.swapGear(B,a,'g2_curse_8+3'));
 assert(g.castBlock(a.m,request(g,a)));await tryMove(g,a,0,true);assert.deepEqual(san(),[4,4,4]);
 [a,b,c]=encounter(g,'g1_a09+3').team;
 a.s.shock=1;assert(!(await tryMove(g,a,0)).all);assert.deepEqual(san(),[2,2,2]);
 c.down=true;b.m.san=g.st(b.m,'san');const cap=b.m.san;
 await tryMove(g,b,0);assert.deepEqual(san(),[4,cap,2]);
 const no=game(['calm']),d=encounter(no,'g1_a09').cur;
 assert(no.castBlock(d.m,request(no,d)).includes('关闭'));await tryMove(no,d,0,true);assert(!d.focusUsed);
 console.log('PASS Ukulele, swaps, refinement, new encounter, separate players, shock, cap, downed allies and rules toggle')
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});
