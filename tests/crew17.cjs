/* 人机原始席位、指令权限和重放。只用本地生成的测试队伍。 */
'use strict';
const assert=require('node:assert/strict');
require('../src/_load')('Game,GEAR');
const make=(opt={})=>new Game({
  team:['skadi','typhon','chen'],seed:98765,me:0,un:['near16','thief16','relief17','crew17','vote17'],
  hard:1,ui:{ev:async()=>{},ask:async(n,d)=>n+':'+d.m.i},...opt
});
const command=(g,m,on,by=0)=>g.op({t:'pilot17',m,on},by);
const pay=(g,m,to,by,n=5)=>g.op({t:'pay',m,to,n},by);
(async()=>{
 const solo=make(),[a,b,c]=solo.team;
 assert.deepEqual(solo.bots17,[b,c]);
 assert.equal(command(solo,0,false),false);
 assert.equal(command(solo,1,true),true);
 assert.equal(command(solo,2,true),true);
 assert.equal(solo.driver17(b),0);assert.equal(solo.driver17(c),0);
 for(const n of ['plan','combat','loot','town','dest'])assert.equal(await solo.ask(c,n,{}),n+':2');
 assert.equal(command(solo,1,false),true);assert.equal(b.human,false);assert.equal(c.human,true);
 let wake;solo.ui.ask=()=>new Promise(r=>wake=r);
 const prompt=solo.ask(c,'plan',{});
 assert.equal(command(solo,2,false),false);wake({act:'roll'});await prompt;
 assert.equal(command(solo,2,false),true);assert.equal(c.human,false);
 const old=make({un:['near16','thief16']});
 assert.equal(command(old,1,true),false);assert.equal(pay(old,1,0,0),false);
 assert.equal(make({all:true}).bots17.length,0);
 const left=make({hum:[0,1],host:0}),right=make({hum:[0,1],host:0,me:1});
 assert.equal(left.hash(),right.hash());
 for(const g of [left,right]){
  const [owner,guest,bot]=g.team;
  assert.equal(pay(g,1,0,0),false);assert.equal(pay(g,0,1,1),false);
  assert.equal(command(g,1,true),false);assert.equal(command(g,2,true,1),false);
  assert.equal(pay(g,2,1,1),false);assert.equal(pay(g,2,1,0),5);
  assert.deepEqual(g.team.map(m=>m.coin),[10,15,5]);
  assert.equal(pay(g,2,0,0,9999),5);assert.equal(bot.coin,0);
  assert.equal(g.op({t:'hand',m:2,k:'med',to:0},0),true);
  assert.equal(owner.pk.med,2);assert(!bot.pk.med);
  assert.equal(g.op({t:'hand',m:1,k:'med',to:0},0),false);
  const w=owner.eq.w;bot.bag.push(w);
  assert.equal(g.op({t:'equip',m:2,g:w},1),false);
  assert(g.op({t:'equip',m:2,g:w},0));assert.equal(bot.eq.w,w);
  const spare=bot.bag[0];assert(spare);assert.equal(g.op({t:'gift',m:2,g:spare,to:1},0),true);
  assert(guest.bag.includes(spare));assert.equal(g.op({t:'gift',m:1,g:spare,to:0},0),false);
  const cell=bot.cell;bot.cell=g.map.boss;assert(!pay(g,0,2,0));bot.cell=cell;
  bot.dead=1;assert(!pay(g,0,2,0));assert.equal(command(g,2,true),false);bot.dead=0;
  const h=g.hash();assert(command(g,2,true));assert.notEqual(g.hash(),h);
  assert.equal(g.driver17(bot),0);assert.equal(g.driver17(guest),1);
  assert.equal(await g.ask(bot,'combat',{}),'combat:2');
  g.give(bot,guest.eq.w);assert.equal(bot.eq.w,w);assert(bot.bag.includes(guest.eq.w));
  g.B={};assert.equal(command(g,2,false),false);assert.equal(pay(g,0,2,0),false);g.B=null;
  g.ui.ask=async()=>({auto:1});g.brain.plan=()=>({act:'roll'});
  assert.deepEqual(await g.ask(bot,'plan',{}),{act:'roll'});assert.equal(bot.human,false)
 }
 assert.equal(left.hash(),right.hash());
 const late=make({hum:[1,2],host:1,me:2});
 assert.equal(command(late,0,true,2),false);assert.equal(command(late,0,true,1),true);
 assert.equal(late.driver17(late.team[0]),1);assert.equal(command(late,2,true,1),false);
 console.log('PASS CREW17 单人双人机、联机换房主、转钱转物资、配装、距离和倒地、真人隔离、战斗指令、超时交还、旧局、双端一致');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
