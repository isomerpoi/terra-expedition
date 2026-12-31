/* 可重现的护甲、威胁判断、目标选择与理智测试。 */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
require(path.resolve(process.env.BASE||'src','_load'))('Game,Brain,GEAR,FOES,RULE');
const events=[];
const g=new Game({seed:997,team:['cerber','typhon','heidi'],hard:1,all:true,me:-1,off:['doll'],ui:{ev:async(k,v)=>events.push([k,v])}});
function prep(id='g1_a09'){
 const m=g.cur=g.team[0];
 Object.assign(m,{lv:1,plus:{wander9:1},eq:{w:id,r:[]},_s:null,san:3,pk:{},bag:[]});
 for(const o of g.team){o.hp=g.maxhp(o);o.dead=false}
 const team=g.team.map(o=>g.unit(o)),[t,b,c]=team,foes=['slime','dushld','xdsnow'].map((k,i)=>g.mkFoe(k,i,5,1,1));
 const [f,d,h]=foes;const B=g.B={cur:t,team,foes,by:m,lv:1,q:g.q(m),round:1,now:0};
 for(const v of team.concat(foes))v.t=25;
 return {m,t,b,c,B,f,d,h}
}
async function armor(){
 const {m,t,b,c,B,f,d}=prep();m._s=[];b.down=c.down=true;
 const base=g.atk(m);assert.equal(base,14);
 f.def=5;f.res=3;
 const raw=(magic,k=2,extra={})=>g.dmg(t,f,1,{mv:{book9:1},k,n:2,ar:magic,all:k===2,...extra});
 assert.equal(raw(false),9);assert.equal(raw(true),11);
 assert.equal(raw(false,1),2);assert.equal(raw(true,1),4);
 assert.equal(raw(false,2,{tr:1}),14);assert.equal(raw(true,1,{tr:1}),7);
 f.s.sun=1;assert.equal(raw(false),12);assert.equal(raw(true),13);f.s.sun=0;
 f.res=18;assert.equal(raw(true),0);
 m._s=[{st:{rpen:2,def:5,res:3}}];f.res=3;assert.equal(raw(true),13);
 f.atk=14;f.d={...f.d,a:0};
 assert.equal(g.raw(f,t,1),9);assert.equal(g.raw(f,t,1,{k:1,n:2}),2);
 f.d.a=1;assert.equal(g.raw(f,t,1),11);assert.equal(g.raw(f,t,1,{k:1,n:2}),4);
 t.s.steel11=1;assert.equal(g.raw(f,t,1),4);t.s.steel11=0;
 f.d.pier=1;assert.equal(g.raw(f,t,1),14*.82);
 m._s=[];f.hp=f.max=100;f.sh=6;f.s.bleed=0;
 const shot=()=>g.hit(t,f,.5,{mv:{book9:1},n:2,k:2,ar:0,flat:1,multi:1,all:true});
 await shot();await shot();assert.deepEqual([f.hp,f.sh],[100,2]);
 await shot();await shot();assert.deepEqual([f.hp,f.sh],[98,0]);
 f.def=10;await shot();assert.equal(f.hp,98);
 for(const key of Object.keys(FOES))for(const level of [1,3,6,10]){
  const u=g.mkFoe(key,0,1,1,level);
  for(const art of [0,1]){
   const cost=g.defense14(u,art);
   assert(Number.isInteger(cost)&&cost>=0&&cost<=11);
   assert.equal(g.dmg(t,u,1,{k:2,n:2,ar:art}),base-cost,key);
   u.s.sun=1;assert.equal(g.defense14(u,art),Math.floor(cost/2));u.s.sun=0
  }
 }
 console.log('PASS 65 enemies at 4 levels, both sides, partial hits, per-hit armor, sunder, true damage, full block and shield order')
}
function targeting(){
 const {t,b,c,B,m,f,d,h}=prep();
 f.d={...f.d,hunt:1};f.atk=25;
 b.hp=1;assert.equal(g.aim(f),b);b.s.block9=1;assert.notEqual(g.aim(f),b);
 c.s.taunt=1;assert.equal(g.aim(f),c);c.s.taunt=0;
 f.it={k:'spl',pow:1,tg:b};assert(g.incoming14(f,t)>0);
 b.prot=1;assert.equal(g.incoming14(f,t),0);b.prot=0;
 f.it={k:'atk',pow:1,tg:t};t.s.block9=1;assert.equal(g.brain.danger14(t),0);
 t.s.block9=0;assert(g.brain.danger14(t)>0);
 f.t=900;assert.equal(g.brain.danger14(t),0);
 f.t=1;f.d.boss=1;assert.equal(g.brain.utility14(t,f,{fx:{reset:1}},true),0);
 f.s.wet=1;assert(g.brain.utility14(t,f,{fx:{reset:1}},true)>0);
 const giant=g.mkFoe('duphlx',0,5.66,3.2,4);
 assert(g.enemyWard14(giant)<.07*giant.max);
 const before=g.hash(),rng=g.R.get();
 const action=()=>g.brain.combat(m,{t,B});
 assert.deepEqual(action(),action());assert.equal(g.R.get(),rng);assert.equal(g.hash(),before);
 const relay=(hits,need=6)=>g.brain.relay(m,{spec:{slots:3,need},who:g.team,i:2,l:[{q:{k:hits}}],at:'tal'}).focus;
 assert.equal(relay(6),0);assert.equal(relay(1),0);assert.equal(relay(4),2);
 console.log('PASS taunt, guard, hunt, splash, timing, immunity, no random-number consumption, relay conservation')
}
function decisions(){
 const {t,b,c,B,m,f,d,h}=prep('g1_a09');
 const brain=g.brain,act=()=>brain.combat(m,{B,t});
 b.down=true;m.pk.rev=1;assert.deepEqual(act(),{act:'use',k:'rev',target:1});
 b.down=false;m.pk.rev=0;
 f.hp=1;d.hp=h.hp=0;f.def=f.res=0;
 const mv=g.moves(m)[0];
 t.sureN=1;let a=act();assert.equal(a.act,'mv');assert.equal(a.focus,0);assert.equal(a.target,0);t.sureN=0;
 b.down=c.down=true; // 单独计算自然命中率，去除队友鼓舞。
 assert.equal(g.rollOdds14(t,mv,50,0,false).all,.0625);
 assert.equal(g.rollOdds14(t,mv,50,0,true).all,0);
 for(const v of g.moves(m))for(const sh of [0,1])for(const lock of [0,1,2]){
  const p=g.rollOdds14(t,v,78,lock,sh);
  assert(Math.abs(p.q.reduce((a,x)=>a+x,0)-1)<1e-8);assert(p.mean<=v.s+1e-8&&p.mean>=0)
 }
 const calm=g.moves(m).find(v=>v.foc);
 assert.equal(calm.foc,2);assert(Math.abs(g.rollOdds14(t,calm,78,2,0).all-.6084)<1e-8);
 m._s=[{st:{gold:1,enc:0,flip:50}}];const r=g.rollOdds14(t,mv,0,0,false);
 assert.equal(r.all,.125);assert.equal(r.mean,2.5);
 console.log('PASS revival, guaranteed lethal priority, locked dice, 60.84% natural Party Calm and reroll distribution')
}
(async()=>{await armor();targeting();decisions()})().catch(e=>{console.error(e.stack);process.exitCode=1})

