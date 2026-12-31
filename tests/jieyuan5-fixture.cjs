/* JY5 定向规则测试。整局、断点和真实联机另跑 campaign / party，此处只隔离初始队伍与装备。 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../src/_load')('Game,LANDH,JY_DATA5,JY_TROOPS5,JY_DISTRICTS5,JY_FAULTS5,JY_SCOUT5,JY_FOES5,jyKey5,jyTarget2,jySpecial2,RT,JY_MINT5,JY_KINDS2,JY_UP5,JY_PATINAS5,JY_EFFECT5,jyPicks5,jyValue5,jyComb5,jyPlan5,jyCash5,jyAllowed5,jyBox5,jyCover5,jyRecovery5,jyNext5,jyWay5,jyLinks5,jySeen5,JY_GRID5,JY_CROSS5,jyNode5,jyCoord5');
const main=fs.readFileSync(path.join(__dirname,'../src/main.js'),'utf8');
const flags=Function(main.slice(main.indexOf('const mapFlags15='),main.indexOf('async function begin('))+
 ";return mapFlags15(mark16([]),'jieyuan')")().filter(k=>!process.env.JYBASE||!['jy_foe8','jy_tough7','ftkround','aegir28','city29'].includes(k));
const team=['chen','hsguma','heidi'];
function fresh(seed=125,hard=1,un=flags){
 const ev=[],ask=[],answers={},ui={
  ev:async(n,d)=>{ev.push(n);if(ui.watch)await ui.watch(n,d)},
  ask:async(n,d)=>{ask.push(n);return typeof answers[n]==='function'?answers[n](d):answers[n]??{auto:1}}
 };
 const g=new Game({seed,hard,team:[...team],me:0,all:true,un:[...un],ui});
 const m=g.team[0],j=g.sx.jy,b=j.box5,q=g.map.cells[g.map.dens[0]],x=q.x;
 const at=i=>g.team.forEach(o=>o.cell=i);
 const cast=async (keys,risk=0,pats=[])=>{
  at(g.map.sites.听运亭);
  if(keys){b.bag=keys.map((k,i)=>jyCash5(k,pats[i]));b.seen=keys.slice()}
  answers.jyCast5={ids:[0,1,2],risk};
  assert(g.jyCanCast(m));assert(await g.jyCoin(m));assert(!g.jyCanCast(m));
  assert(b.active.every(o=>!b.bag.includes(o)));assert.deepEqual(j.cash,b.active.map(o=>o.k));
  return b.active
 };
 const battle=async (foes,extra={})=>{
   at(q.i);
   return g.battle(m,q,{foes,who:g.crewA,den:4,edge:0,zone:x.lv,elite:!!foes.some(k=>g.enemies[k].leader5),guard10:true,...extra})
 };
 return {g,q,x,m,j,b,ui,ask,ev,answers,cast,battle,at}
}
function mutation(g,obj,k,value){
 const had=Object.hasOwn(obj,k),old=obj[k],h=g.hash();
 obj[k]=value;assert.notEqual(g.hash(),h,'对账漏项 '+k);
 if(had)obj[k]=old;else delete obj[k];
 assert.equal(g.hash(),h)
}
function guard(task){
 const R=Math.random;
 Math.random=()=>{throw Error('规则内禁止 Math.random')};
 (async()=>{try{await task()}finally{Math.random=R}})().catch(e=>{console.error(e);process.exitCode=1})
}
module.exports={fresh,guard,assert,mutation,flags,team};
