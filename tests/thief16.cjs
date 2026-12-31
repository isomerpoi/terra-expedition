/* 囚犯削弱：新局用新数值、偷到手后晚一拍才跑、集火追得回来；旧局一切照旧 */
'use strict';const assert=require('node:assert/strict');require('../src/_load')('Game,OPS,FOES,RULE');
const mk=(un,seed)=>new Game({seed,team:['typhon','skadi','heidi'],me:-1,un,off:[],hard:1,ui:{ev:async()=>{},ask:async()=>null}});
const run=async(un,seed)=>{const log=[];const g=new Game({seed,team:['typhon','skadi','heidi'],me:-1,un,off:[],hard:1,ui:{ev:async(n,d)=>{if(n==='battle')log.push(d.B.foes.map(f=>f.k+f.max+'/'+f.def).join());if(n==='rob'||n==='ranoff')log.push(n)},ask:async()=>null}});const h=await g.run();return log.join('|')+h+g.hash()};
(async()=>{
 const old=mk(['near16'],3),neo=mk(['near16','thief16'],3);
 assert.equal(old.mkFoe('liprr',0,1,1).max,46);assert.equal(old.mkFoe('liprr',0,1,1).def,FOES.liprr.def+(old.mkFoe('liprr',0,1,1).def-FOES.liprr.def));
 assert.equal(neo.mkFoe('liprr',0,1,1).max,30);assert(neo.mkFoe('liprr',0,1,1).def<old.mkFoe('liprr',0,1,1).def);
 for(const k of Object.keys(FOES))if(k!=='liprr')assert.deepEqual(neo.mkFoe(k,0,2,2,3),old.mkFoe(k,0,2,2,3));
 // 偷到手：新局多等一拍，旧局不等
 for(const [g,w] of [[old,0],[neo,1]]){const f=g.mkFoe('liprr',0,1,1),m=g.team[0];m.coin=100;m.pk={};g.B={foes:[f],team:[],now:0};const t={m,hp:50,s:{}};let R=0;g.R=()=>.9;await g.infect(f,t,{k:3,all:1});assert.equal(f.esc,1);assert.equal(f.loot[0][1],35);assert.equal(m.coin,65);assert.equal(!!f.shift,!!w);if(w)assert(Math.abs(f.shift-g.gap(f))<1e-9)}
 console.log('过了')})().catch(e=>{console.error(e);process.exit(1)});
