/* 可复现的完整战局。FTK_RUN=old/new，MAP=terra/jieyuan，DIFF=0/1/2，OFF=跳过种子数。
 * 保留普通 bal.js 参数；不跳战斗、不替换决策、不重抽失败种子，逐局输出 JSON。 */
const assert=require('node:assert/strict');
const roster=Object.keys(OPS),map=process.env.MAP||'terra',hard=Number(process.env.DIFF||0),fresh=process.env.FTK_RUN==='new';
const flags=['near16','thief16','relief17','crew17','vote17','supply20','support21','pyro22','comfort23','balance24','brew25','tale26','party27','aegir28','prep28'];
if(map==='jieyuan')flags.push('map_jieyuan','jy_actors2');
if(fresh)flags.push('ftkround');
const avg=l=>l.reduce((a,b)=>a+b,0)/l.length;
async function one(s){
 const seed=s*7919, team=[0,5,11].map(i=>roster[(i+3*s)%roster.length]);
 const z={map,hard,seed,team,fresh,battles:0,clears:0,maxEnemy:0,full:0,pressure:0,rises:0,cleans:0,delays:0,beasts:0,doom:0,shops:0,bought:0,stages:[],reasons:{},days:[],at11:0,at14:0,maxPlayer:1},marks=process.env.PARITY?require('node:crypto').createHash('sha256'):null;
 let count=0;
 const g=new Game({seed,team,hard,me:-1,off:[],un:flags,ui:{ask:async()=>{throw Error('没有真人')},ev:async(n,d)=>{
  if(++count>400000)throw Error('事件超限 '+seed);
  if(marks)marks.update(n+'/'+g.hash()+'\n');
  const r=g.rounds()+1;
  if(n==='round'){z.full+=+(g.ca.n>=3);z.pressure+=g.ca.n;
   if((r-1)%15===0)z.days.push([r,avg(g.team.map(m=>m.lv)),g.ca.n,g.price(100),g.market().pct,g.mq.s]);
  }
  if(n==='battle'){const L=d.B.lv;z.battles++;z.maxEnemy=Math.max(z.maxEnemy,L);
   if(fresh)assert(Number.isInteger(L)&&L>=1&&L<=10);
   if(d.B.boss)z.final=[r,L,g.team.map(m=>m.lv),g.ca.n]}
  if(n==='win')z.clears++;
  if(n==='mq')z.stages.push([r,d.s,g.lv]);
  if(n==='chaos'){z.rises+=Math.max(0,d.d);z.cleans+=Math.max(0,-d.d);z.delays+=d.cut||0;
   if(d.d<0||d.cut)z.reasons[d.why]=(z.reasons[d.why]||0)-d.d+(d.cut||0)}
  if(n==='beastUp')z.beasts++;
  if(n==='doom')z.doom++;
  if(n==='buy')z.bought++;
  if(n==='town')z.shops++;
  if(n==='level'||n==='round'||n==='battle'||n==='mq'){
   const mx=Math.max(...g.team.map(m=>m.lv));z.maxPlayer=Math.max(mx,z.maxPlayer);
   if(mx>=11&&!z.at11)z.at11=r;if(mx>=14&&!z.at14)z.at14=r
  }
 }}});
 assert.equal(g.mapId||'terra',map);
 z.end=await g.run();assert(['win','lost','storm'].includes(z.end));
 Object.assign(z,{round:g.rounds()+1,day:g.day,stage:g.mq.s,den:g.den,lvs:g.team.map(m=>m.lv),xp:g.team.map(m=>m.xp),money:g.team.map(m=>m.coin),price:g.price(100),market:g.market().pct,chaos:g.ca.n,hash:g.hash(),events:count});
 if(marks)z.trace=marks.digest('hex');
 assert(z.money.every(x=>Number.isInteger(x)&&x>=0)&&Math.max(...z.lvs)<=14);
 if(fresh){
  assert.equal(z.doom,0);
  if(z.end==='win')for(const m of g.team)if(!m.dead&&m.lv<14)assert(m.xp<g.xpFloors[m.lv],'胜利时经验达到门槛仍未升级')
 }
 console.log(JSON.stringify(z))
}
(async()=>{const off=Number(process.env.OFF||0);for(let i=1;i<=+(process.argv[2]||1);i++)await one(i+off)})().catch(e=>{console.error(e);process.exitCode=1});
