/* 依次变更难度、职业、队长席位与规则，以完整远征检验人机的自然选线。 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
require('../src/_load')('Game,OPS,RULE,META,JY_FOES5,MQ_JIEYUAN,JY_LINKS,jyAdjacent,jyRoutes3');
const main=fs.readFileSync(path.join(__dirname,'../src/main.js'),'utf8');
const flags=Function(main.slice(main.indexOf('const mapFlags15='),main.indexOf('async function begin('))+
 ';return mapFlags15(mark16([]),"jieyuan")')();
const count=Number(process.argv[2]||72),ops=Object.keys(OPS);
const cfg=[[],['scourge','lock','chaos'],['life','operative9','line','tinder','near'],Object.keys(RULE),[],[],[],[]];
const total={games:0,asks:0,win:0,storm:0,lost:0,attempts:0,encounters:0,joins:0,
 route:[0,0,0,0,0],wins:[0,0,0,0,0],difficulty:[0,0,0],prompts:{}};
const rand=Math.random;
async function trial(i){
 const seed=271826+i*1463,hard=i%3,me=(i+1)%3,off=cfg[i%8],hum=i%2?[0,1,2]:[me];
 const team=[0,5,11].map(j=>ops[(j+3*i)%ops.length]);
 const un=i%8===5?[...flags,...META.filter(m=>!m.k.startsWith('o_')).map(m=>m.k)]:[...flags];
 let asks=0,steps=0,attempts=0;
 const g=new Game({seed,hard,team,hum,me,host:me,off,un,ui:{
  ask:async(w,d)=>{
   assert(++asks<12000,'人机未结束本局');
   if(w==='jyChoice'&&d.kind.endsWith('3')){
    assert(Number.isInteger(d.prefer3)&&d.choices[d.prefer3]);
    total.prompts[d.kind]=(total.prompts[d.kind]||0)+1
   }
   return {auto:true}
  },
  ev:async(n,d)=>{
   if(n==='jyToss5')assert.equal(g.sx.jy.box5.active.length,g.sx.jy.cash.length);
   if(n==='mq')assert.equal(d.s,steps++);
   if(n==='jyWalk')assert(jyAdjacent(d.x,d.from).includes(d.to)&&d.x.maze5.links[d.from].includes(d.to));
   if(n==='jyRift3')assert.equal(g.map.boss,g.map.sites.岁陵裂隙);
   if(n==='battle'||n==='summon'){
    const B=d.B||g.B;
    if(n==='battle')total.encounters++;else total.joins++;
    for(const f of B.foes)assert(JY_FOES5[f.k],f.k);
    if(B.boss){
     assert.equal(B.final3.id,g.sx.jy.finale.route);
     assert(B.foes.length<=4&&B.foes.every(f=>Number.isFinite(f.hp)&&Number.isFinite(f.t)));
     if(n==='battle'){attempts++;total.attempts++}
    }
   }
  }
 }});
 try{
  assert(g.jy5);const end=await g.run(),j=g.sx.jy,s=j.finale,r=s.route;
  assert(['win','lost','storm'].includes(end));
  assert.equal(attempts,s.tries);assert.equal(s.log.filter(([k,v])=>k==='summit3'&&v).length,+!!r);
  if(r){
   total.route[r-1]++;
   assert(!s.rift||r===3);
   if(r===1)assert(!s.hunt&&!s.stone&&s.scroll!==2);
   if(r===2)assert(s.scroll===2&&s.tales.length&&s.log.some(([k,v])=>k==='ink3'&&v));
   if(r===3)assert(s.rift&&s.stone&&g.map.cells[g.map.sites.见字祠].x.t==='sight');
   if(r===4)assert(s.hunt&&new Set(j.vaults).size>=2);
   if(r===5)assert(s.guide&&s.stone&&s.mo)
  }
  if(end==='win'){
   assert.equal(steps,MQ_JIEYUAN.length);assert.equal(r,s.won);assert(s.record.win&&j.seal&&j.rubbing&&j.trade&&j.tower&&j.cable);
   total.wins[r-1]++
  }else assert.equal(s.won,0);
  for(const m of g.team)assert(Number.isFinite(m.hp)&&Number.isInteger(m.coin)&&m.coin>=0);
  total.games++;total.asks+=asks;total[end]++;total.difficulty[hard]++;
  console.log(seed,hard,me,team.join('+'),end,'route',r,'tries',s.tries,asks,g.hash())
 }catch(e){console.error('case',seed,hard,team,g.tn,g.mq.s,g.sx.jy.finale);throw e}
}
(async()=>{
 try{
  Math.random=()=>{throw Error('规则随机必须来自本局 R')};
  for(let i=0;i<count;i++)await trial(i);
  console.log('PASS JY5',JSON.stringify(total))
 }finally{Math.random=rand}
})().catch(e=>{console.error(e);process.exitCode=1})
