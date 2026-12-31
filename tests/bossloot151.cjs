/* 跳过战斗回合，只检查实际胜利结算路径。不改正式规则。 */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
require(path.resolve(process.env.BASE||'src','_load'))('Game,SCG,FOES,GEAR');
async function verify(w,final=false){
 const rewards=[],drops=[];
 const game=new Game({seed:2181,team:['typhon','hsguma','heidi'],hard:1,all:true,me:-1,
  ui:{ev:async(k,v)=>{
   if(k==='battle')for(const f of v.B.foes)f.hp=0;
   if(k==='scgDown')drops.push(v.g)
  },ask:async()=>({auto:true})}});
 const m=game.cur=game.team[0],q=game.q(m);
 const share=game.share.bind(game);
 game.share=async (who,items,...args)=>{rewards.push(...items.filter(Boolean));return share(who,items,...args)};
 if(final){
  q.x={t:'boss',foes:['deer'],lv:9};
  await game.fight(m,q,0);
  assert.equal(game.over,'win');assert.equal(rewards.length,0);
  console.log('PASS',FOES.deer.cn,'victory, no equipment roll');return
 }
 const s=SCG[w];
 q.x={t:'scg',w,lv:5,up:1};
 assert.equal(await game.duel(m,q,0),true);
 assert.equal(rewards[0],s.uq);
 assert.equal(rewards.length,2);
 assert.equal(GEAR[s.uq].k,'r');
 assert(GEAR[s.uq].uq);
 assert(!game.may(GEAR[s.uq]));
 assert.deepEqual(drops,[s.uq]);
 assert(game.had.includes(s.uq));
 console.log('PASS',FOES[s.f].cn,GEAR[s.uq].n,'+',GEAR[rewards[1]].n)
}
(async()=>{
 const keys=Object.keys(SCG);
 assert.equal(keys.length,12);
 assert.equal(new Set(keys.map(w=>SCG[w].uq)).size,12);
 for(const w of keys)await verify(w);
 await verify(null,true)
})().catch(e=>{console.error(e);process.exitCode=1});
