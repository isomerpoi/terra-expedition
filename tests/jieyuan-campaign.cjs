/* 多种队伍、难度与规则组合。只检查可完成性、敌人出处、主线校验及资源约束，不预设胜率。 */
const assert=require('node:assert/strict');
require('../src/_load')('Game,OPS,RULE,META,ITEMS,GEAR,JY_FOES2,JY_LINKS,MQ,MQ_JIEYUAN,EVENTS_JIEYUAN,jyAdjacent');
const count=Number(process.argv[2]||48);
const ops=Object.keys(OPS),flags=['map_jieyuan','jy_actors2','near16','thief16','relief17','crew17','vote17','supply20','support21','pyro22','comfort23','balance24','brew25','tale26'];
const setups=[[],['scourge','lock','chaos'],['life','operative9','line','tinder','near'],Object.keys(RULE),[],[],[],[]];
const totals={n:0,win:0,storm:0,lost:0,coins:0,cable:0,rooms:0,turns:0,beams:0,breaks:0,asks:0};
for(const [i,st] of MQ_JIEYUAN.entries())assert.deepEqual(st.rw,MQ[i].rw);
for(const e of EVENTS_JIEYUAN)for(const o of e.o)for(const v of [o.ok,o.no])if(v?.item)assert(ITEMS[v.item]);
async function test(j){
 const changes=j%8,me=(j+1)%3,team=[0,5,11].map(i=>ops[(i+3*j)%ops.length]);
 const un=changes===5?[...flags,...META.filter(m=>!m.k.startsWith('o_')).map(m=>m.k)]:flags;
 const seed=271826+j*1463,off=setups[changes],hard=j%3,hum=changes%2?[0,1,2]:[me];
 let asks=0,beats=0,prev=0;const stages=[];
 const g=new Game({seed,team,hard,un,off,me,hum,host:me,ui:{
  ev:async(n,d)=>{
   if(n==='jyWalk'){assert(JY_LINKS[d.from].includes(d.to));assert(jyAdjacent(d.x,d.from).includes(d.to));totals.rooms++}
   if(n==='mq'){assert(d.s===0||d.s===prev+1);prev=d.s;stages.push(prev)}
   if(n==='battle'){for(const f of d.B.foes)assert(JY_FOES2[f.k],f.k);beats++}
   if(n==='jyCoin')assert(d.coins.every(v=>v===0||v===1))
  },
  ask:async(w,d)=>{
   assert(++asks<12000,'回合未结束');
   if(w==='jyChoice'&&d.kind==='trade')return j%2;
   return {auto:true}
  }
 }});
 try{
  assert.equal(g.map.clouds.length,2);
  const end=await g.run(),s=g.sx.jy;
  assert(['win','lost','storm'].includes(end));assert(!s.cable||s.inn);
  if(end==='win'){
   assert(s.seal&&s.rubbing&&s.trade&&s.tower&&s.cable&&s.coins&&s.vaults.length);
   assert.equal(stages.length,MQ_JIEYUAN.length);
  }
  for(const m of g.team)assert(Number.isFinite(m.hp)&&Number.isInteger(m.coin)&&m.coin>=0);
  totals.n++;totals[end]++;totals.asks+=asks;totals.coins+=!!s.coins;totals.cable+=s.cable;
  totals.turns+=s.turns;totals.beams+=s.beams;totals.breaks+=s.breaks;
  console.log(seed,hard,changes,team.join('+'),end,g.mq.s,beats,asks,g.hash());
 }catch(e){console.error('失败',seed,hard,changes,team,g.mq,g.sx.jy,g.tn,g.step?.n);throw e}
}
(async()=>{for(let j=0;j<count;j++)await test(j);console.log('PASS TE-02',JSON.stringify(totals))})().catch(e=>{console.error(e);process.exitCode=1})
