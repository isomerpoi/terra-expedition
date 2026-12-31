/* 两条程序线共用的边界测试。FTK_BASE 可指向未更改的 src，以运行旧局逐步复核。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=path.resolve(__dirname,'../src'),read=n=>fs.readFileSync(path.join(src,n+'.js'),'utf8');
const D=fs.existsSync(path.join(src,'jieyuan.js'));
require('../src/_load')('Game,OPS,RULE,GEAR,ITEMS,LANDH,LV,AT,FOES,clockAt,ROUNDS_PER_DAY,ROUNDS_PER_HALF,FTK29,fitTrapRoom,grip9,FIXED_SLOT,SLOTS,SLK,hexd,dress,lookOk,MAXR,EVENTS,MQ,resumeStory11,DIFF'+(D?',jyAdjacent,jyNext,MQ_JIEYUAN,WorkshopRules':''));
const main=read('main'),part=(a,b)=>main.slice(main.indexOf(a),main.indexOf(b,main.indexOf(a)+1));
const mark=Function(part('const mark16=','async function begin(')+';return mark16')();
const current=mark([]),prev=D?'00d4e4d5a6-6pempf':'b8b34fe14d-6pempf';
const before=current.filter(k=>k!=='ftkround');
assert(current.includes('ftkround')&&!mark([],false).includes('ftkround'));
const team=['chen','hsguma','heidi'];
const make=(opt={},C=Game)=>new C({seed:8101,me:-1,un:current,team,hard:1,ui:{ev:async()=>{},ask:async()=>({auto:1})},...opt});
const clock=(g,r)=>Object.assign(g,clockAt(r));
function slots(g,ver){
 const db=new Map(),ls={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
 const body=main.match(/const SV=.*?GF=\[.*?\];/)[0]+'\n'+part('function save(){','function drop(){')+part('function restore(g,o){','/* 只给新开的远征记号')+';return {save,load,restore,SV}';
 const api=Function('G','localStorage','VER','ALL','TEST',body)(g,ls,'qa-'+LANDH,false,false);
 assert(api.save());const o=JSON.parse(ls.getItem(api.SV));o.ver=ver;ls.setItem(api.SV,JSON.stringify(o));
 const data=api.load();assert(data,'load '+ver);
 const resumed=make({un:data.un,seed:data.s,hard:data.hard});
 api.restore(resumed,data);return resumed;
}
function legacy(){
 const dir=process.env.FTK_BASE;if(!dir)return;
 const file=n=>fs.readFileSync(path.join(dir,n+'.js'),'utf8');
 const modules=file('_load').match(/SRC_FILES\|\|'([^']+)'/)[1].split(' ');
 const code=modules.map(n=>file(n).replace(/\nif\(typeof module.*/,'')).join('\n');
 return Function('TERRA','TERRA_JIEYUAN','JY_DATA2',code+';return Game')(TERRA,global.TERRA_JIEYUAN,global.JY_DATA2)
}
async function compare(){
 const old=legacy();if(!old)return;
 assert.equal(String(old.prototype.hash),String(Game.prototype.hash));
 const maps=D?[[],['map_jieyuan'],['map_jieyuan','jy_actors2']]:[[],['prep28']];
 let steps=0,events=0,cases=0;
 for(const extra of maps)for(const h of [0,1,2]){
  const un=[...before,...extra,'w_night','w_fair','wake'];
  const opt={seed:2103+h*3157,un,hard:h,hum:[0,1,2],me:0,host:0};
  const run=async C=>{
   const log=[],ev=[];
   const g=make({...opt,ui:{ev:async n=>ev.push(n),ask:async n=>n==='jyChoice'?0:{auto:1}}},C);
   const ask=g.ask.bind(g),start=g.hash();
   g.ask=async(m,k,d)=>{const v=await ask(m,k,d);log.push([m.i,k,JSON.stringify(v),g.hash(),g.R.get(),g.rounds()]);return v};
   const end=await g.run();
   return {start,end,log,ev,hash:g.hash(),r:g.R.get(),round:g.rounds()}
  };
  const a=await run(old),b=await run(Game);assert.deepEqual(b,a);
  steps+=a.log.length;events+=a.ev.length;cases++;
  console.log('legacy',extra.join(','),h,a.end,a.hash,a.log.length)
 }
 console.log('legacy parity OK',{cases,steps,events})
}
async function check(){
 assert.equal(ROUNDS_PER_DAY,15);
 assert.deepEqual(FTK29.xp,[25,70,130,220,350,510,720,1100,1600,2200,3200,4600,6800,10000]);
 const on=make(),off=make({un:before});
 assert.equal(off.stormIn(),96);assert.equal(on.stormIn(),225);
 for(const g of [off,on]){
  const m=g.team[0];assert.equal(m.xp,g.ftkround?25:0);
  const thresholds=g.xpFloors;
  for(let lv=2;lv<=14;lv++){
   m.xp=thresholds[lv-1]-1;await g.level([m]);assert.equal(m.lv,lv-1);
   m.xp++;await g.level([m]);assert.equal(m.lv,lv)
  }
  g.exp([m],200000);await g.level([m]);assert.equal(m.lv,14);if(g.ftkround)assert.equal(m.xp,99999);
 }
 for(const extra of (D?[[],['map_jieyuan','jy_actors2']]:[[]])){
  for(const fresh of [false,true]){
   const un=[...(fresh?current:before),...extra,'w_night','w_fair'];
   const old=!fresh&&legacy();
   const g=make({un},old||Game);
   clock(g,73);g.ca={n:2,nx:fresh?78:43,skip:0};g.cur=g.team[0];g.rememberGoals();
   const c=slots(g,fresh?'qa-'+LANDH:prev);
   assert.equal(c.ftkround,fresh);assert.equal(c.hash(),g.hash());assert.equal(c.R.get(),g.R.get());
   assert.deepEqual(c.wx,g.wx);assert.deepEqual(c.sch,g.sch);assert.equal(c.stormIn(),g.stormIn())
  }
 }
 const t=make({un:[...current,'w_night','w_fair']});
 const hash=(n,nx)=>{t.ca.n=n;t.ca.nx=nx;return t.hash()};
 assert.notEqual(hash(1,64),hash(2,0));assert.notEqual(hash(0,129),hash(1,65));
 const legacyHash=(n,nx)=>{off.ca.n=n;off.ca.nx=nx;return off.hash()};
 assert.equal(legacyHash(0,129),legacyHash(1,65));
 assert(t.sch.some(e=>e.k==='night'&&e.to===225));assert(t.sch.some(e=>e.k==='fair'&&e.at>=45));
 const q={hd:18,zone:3,i:-1};
 for(let r=0;r<=345;r++){
  clock(t,r);assert.equal(t.hx(),r);assert.equal(t.rounds(),r);assert.equal(t.pace(),1+Math.floor(r/15));assert.equal(t.night(),r%15>=10);
  assert.equal(!!t.wx[r],r%15>=12);if(r%15>12)assert.equal(t.wx[r],t.wx[r-1]);
  assert.equal(t.slv({up:0}),Math.min(10,2+Math.floor(r/15)));
  assert.equal(t.slv({up:1,lv:4}),4);
  for(const n of [0,3])for(const x of [{t:'den',jy:1},{t:'den',cave:1},{t:'den'},{t:'foe'},{t:'foe',elite:1},{t:'foe',job:1},{t:'haunt',up:1,lv:16},{t:'boss'},{t:'fair'},{t:'kraken'}]){
   t.ca.n=n;const L=t.elv(q,x);assert(Number.isInteger(L)&&L>=1&&L<=10);if(r>=150)assert.equal(L,10)
  }
 }
 for(let tier=0;tier<6;tier++){
  clock(t,tier*30);t.ca.n=0;
  for(const [x,row] of [[{t:'den',jy:1},[2,4,6,8,10,10]],[{t:'den',cave:1},[2,4,6,7,9,10]],[{t:'fair'},[1,2,4,6,8,10]],[{t:'foe'},[1,3,5,7,9,10]]])assert.equal(t.elv(q,x),row[tier])
 }
 for(let h=0;h<=2;h++){
  let count=0,doom=0;const pulse=6-h;
  const g=make({hard:h,off:['wander'],ui:{ev:async n=>{if(n==='doom')doom++},ask:async()=>({auto:1})}});
  const heart=g.team.map(m=>m.hp);
  const sc=g.scgs();assert(sc.length>0);
  assert.deepEqual(sc.map(x=>x.at),sc.map((_,i)=>i+2));
  assert.equal(g.chaosRule.hp[h],[5,10,20][h]);assert.equal(g.chaosRule.atk[h],0);
  assert.deepEqual(g.tline(3*pulse).filter(e=>e.k==='chaos').map(e=>e.r),[pulse,pulse*2,pulse*3]);
  assert.equal(g.tline(225).find(e=>e.k==='storm').r,225);
  const refill=g.map.refill;g.map.refill=busy=>{count++;return refill(busy)};
  for(let r=0;r<=45;r++){
   if(r)await g.advanceClock();
   await g.beat();assert.equal(g.ca.n,Math.min(3,Math.floor(r/pulse)));
   assert.equal(count,Math.floor(r/15));if(r===15)assert(sc[0].up&&sc[0].lv===3)
  }
  assert.equal(doom,0);assert.deepEqual(g.team.map(m=>m.hp),heart);
  assert(g.map.cells.some(q=>q.x?.k==='chaos'));
  await g.calmc(1,'den');await g.calmc(1,'job');await g.device(g.team[0],'item','chaos');assert.equal(g.ca.n,0);
  const before=g.ca.nx;await g.calmc(1,'job');assert.equal(g.ca.nx,before+pulse);
  g.ca.nx=g.hx()+2*pulse;assert(!g.devOpts().includes('chaos'));g.ca.n=1;assert(g.devOpts().includes('chaos'));
  clock(g,224);assert.equal(g.stormIn(),1);assert(g.brain.late());
  await g.advanceClock();assert.equal(g.stormIn(),0);assert(!g.over);
  clock(g,239);await g.advanceClock();assert.equal(g.over,'storm');
  g.den=1;assert.equal(g.dead()*g.daySpan(),240)
 }
 const shop=make(),x=shop.map.cells[shop.map.towns.find(i=>!shop.map.cells[i].x.station)].x;
 shop.stock(x);assert(shop.stockCurrent(x));clock(shop,44);assert(shop.stockCurrent(x));
 clock(shop,45);assert(!shop.stockCurrent(x));shop.stock(x);assert(shop.stockCurrent(x));
 shop.mq.s=4;assert(!shop.stockCurrent(x));
 for(const [hard,rate] of [90,100,100].entries()){
  const g=make({hard});assert.equal(g.market().rate,rate);
  for(const [id,story] of [['town',10],['den1',25],['cloud',40],['den3',60],['north',80]]){
   const i=MQ.findIndex(o=>o.id===id);assert(i>=0);g.mq.s=i+1;
   const pct=Math.round(story*rate/100);
   assert.equal(g.market().rate,rate);assert.equal(g.market().pct,pct);assert.equal(g.price(100),100+pct);
   clock(g,90);assert.equal(g.market().pct,pct);assert.equal(g.price(100),100+pct)
  }
 }
 if(D){
  const R=WorkshopRules,doc=R.campaign('jieyuan');
  for(const f of [true,false]){
   const g=new R.Expedition({ui:{},workshop:{doc,cfg:R.setup({mode:'solo',ftkround:f})}});
   assert.equal(g.ftkround,f);assert.equal(g.stormIn(),f?225:96);
  }
 }
 console.log('calendar, tiers, XP, no attrition, legacy slots, hash fields, store OK');
 await compare()
}
check().catch(e=>{console.error(e);process.exitCode=1});
