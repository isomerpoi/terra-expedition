// 真实规则与联机流水离线重放。拿到同一份历史后，房主、队员和重连页面必须等到同一个人出手。
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
require('../src/_load')('Game');
const Link=new Function(fs.readFileSync(__dirname+'/../src/link.js','utf8')+';return Link')();
async function once(seed,room,me,history){
 const tape=[],picks=[],log=history||[],read=new Link('local');
 read.log=structuredClone(log);read.need=()=>{throw Error('重放期间不应发起新请求')};
 const g=new Game({seed,team:['typhon','skadi','heidi'],me,hum:room,host:room[0],hard:1,
   un:['near16','thief16','crew17','relief17','vote17'],ui:{
   ev:async()=>{},ask:async(what,d)=>{
    const m=d.m,seat=g.driver17(m),h=g.hash(),n=tape.length;
    tape.push([what,m.i,seat,h]);
    if(what==='combat'&&!room.includes(m.i)){assert.equal(seat,room[0]);picks.push(m.i)}
    if(history)return (await read.ask({seat,h,t:80,op:e=>{assert(g.op(e.op,e.by))}})).v;
    if(n===0){
     for(const bot of g.bots17){
      for(const op of [{t:'pilot17',m:bot.i,on:true},{t:'pay',m:bot.i,to:room[0],n:5}]){
       assert(g.op(op,room[0]));log.push({op,by:room[0]})
      }
     }
    }
    const {m:who,...opts}=d;
    const v=what==='plan'?{act:'roll',focus:0}:g.brain[what](m,opts);
    const entry=JSON.parse(JSON.stringify({n,by:seat,v:v??null}));log.push(entry);return entry.v
   }
  }});
 const lead=g.team[room[0]];
 await g.ask(lead,'plan',{});
 assert(g.bots17.every(m=>m.human));
 const cell=g.map.cells[lead.cell],q=g.map.cells[cell.nb.find(i=>g.map.cells[i].go)];
 await g.battle(lead,q,{foes:['liprr','hvyslr'],who:g.team,zone:0,edge:1,own:2,side:0,field10:true});
 if(history)assert.equal(read.ptr,log.length);
 return {tape,picks,end:g.hash(),log,crew:g.team.map(m=>[m.coin,m.hp,m.human,m.eq.w])}
}
(async()=>{
 let turns=0,bots=0;
 for(const room of [[0],[0,1],[1,2],[1,0]])for(let seed=5;seed<10;seed++){
  const a=await once(seed,room,room[0]);
  const b=await once(seed,room,room.at(-1),a.log);
  const c=await once(seed,room,room[0],a.log);
  assert.deepEqual(b,a);assert.deepEqual(c,a);turns+=a.tape.length;bots+=a.picks.length
 }
 assert(bots>0);console.log('PASS CREW REPLAY17',turns,'次决策，含',bots,'次接手人机战斗决策。20 场双端及重连结果一致')
})().catch(e=>{console.error(e.stack);process.exitCode=1});
