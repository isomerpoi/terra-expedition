/* 邻格敌军参战：必来、人数上限、部分来援、悬赏与精英、伏击不惊动、逃走后保留伤势、旧局不受影响 */
'use strict';const assert=require('node:assert/strict');require('../src/_load')('Game,OPS,NEW1,RULE,FOES');
const mk=(un,seed=5)=>new Game({seed,team:['typhon','skadi','heidi'],me:-1,un,off:[],hard:1,ui:{ev:async(n,d)=>{if(n==='battle')mk.last=d.B},ask:async()=>null}});
const calm=async(g,f)=>{const o=g.battle;let got=null;g.battle=async(m,q,a)=>{got=a;return f?f(a):true};const r=await g.fight(g.team[0],g.t0,g.edge||0).catch(e=>{throw e});g.battle=o;return got};
const scene=(g,early,packs,own)=>{const C=g.map.cells,q=C.find(c=>c.go&&!c.sea&&c.nb.length===6&&c.nb.every(j=>C[j].go&&!C[j].sea&&!C[j].pl)&&!c.pl&&(early?c.hd<=NEW1&&c.hd>2:c.hd>NEW1+8));for(const j of q.nb)C[j].x=null;q.x={t:'foe',foes:own};g.map.tut.foe=-1;packs.forEach((x,i)=>C[q.nb[i]].x=x);for(const m of g.team)m.cell=q.i;g.t0=q;return q};
(async()=>{let n=0;for(let s=1;s<60;s++){
 let g=mk(['near16'],s),q=scene(g,false,[{t:'foe',foes:['slime']},{t:'foe',foes:['bslime']}],['slime','slime']),C=g.map.cells;
 assert.equal(g.joins(q).length,2);let a=await calm(g);assert.deepEqual(a.foes,['slime','slime','slime','bslime']);assert.equal(a.side,2);assert.equal(a.own,2);assert(!q.x&&!C[q.nb[0]].x&&!C[q.nb[1]].x);
 // 上限：4 名里已有 2 名，来的一队 3 名只进来 2 名，剩 1 名留在原地
 g=mk(['near16'],s);q=scene(g,false,[{t:'foe',foes:['slime','bslime','mhslim'],hp:[0,7,9]}],['slime','slime']);C=g.map.cells;a=await calm(g);assert.deepEqual(a.foes,['slime','slime','slime','bslime']);assert.deepEqual([...a.hp],[undefined,undefined,0,7]);assert.deepEqual(C[q.nb[0]].x.foes,['mhslim']);assert.deepEqual(C[q.nb[0]].x.hp,[9]);
 // 新手区最多 3 名
 g=mk(['near16'],s);q=scene(g,true,[{t:'foe',foes:['slime','slime']}],['slime','slime']);a=await calm(g);assert.equal(a.foes.length,3);
 // 伏击成功不惊动
 g=mk(['near16'],s);q=scene(g,false,[{t:'foe',foes:['slime']}],['slime']);g.edge=1;a=await calm(g);assert.equal(a.foes.length,1);assert(g.map.cells[q.nb[0]].x);
 // 反被压制照样来
 g=mk(['near16'],s);q=scene(g,false,[{t:'foe',foes:['slime']}],['slime']);g.edge=-1;a=await calm(g);assert.equal(a.foes.length,2);
 // 悬赏目标与精英也来；打掉就算完成
 g=mk(['near16'],s);q=scene(g,false,[{t:'foe',foes:['slime'],elite:1,job:1}],['slime']);const j=q.nb[0];g.quests=[{k:'hunt',cell:j,foes:['slime'],due:99,rw:{coin:3},from:'x'}];const c0=g.team[0].coin;let paid=0;const pz=g.prize;g.prize=async k=>{paid++;assert.equal(k.cell,j)};a=await calm(g);assert.equal(a.elite,1===1);assert.equal(paid,1);assert.equal(g.quests.length,0);
 // 首领战不拉人
 g=mk(['near16'],s);q=scene(g,false,[{t:'foe',foes:['slime']}],['slime']);q.x={t:'boss',foes:['deer']};assert.deepEqual(g.joins(q),[]);
 // 没有记号的旧局、关掉模块：和以前一样，精英和悬赏不来
 g=mk([],s);q=scene(g,false,[{t:'foe',foes:['slime'],elite:1}],['slime']);assert.deepEqual(g.joins(q),[]);assert.deepEqual(g.pull(q),[]);a=await calm(g);assert.equal(a.foes.length,1);assert.equal(a.hp,undefined);
 n++}
 // 真打一场输掉或逃走：来援的那一格留着伤势，人数不变
 let kept=0;for(let s=1;s<=40;s++){const g=mk(['near16'],s),q=scene(g,false,[{t:'foe',foes:['sfji','sfji']}],['sfji','sfji']);g.ui.ask=async(w,d)=>w==='combat'?{act:'flee',focus:0}:g.brain[w]?g.brain[w](d.m,d):null;for(const m of g.team){m.hp=999;m.human=true}g.R=(r=>Object.assign(()=>r(),{get:r.get}))(g.R);g.all=true;await g.fight(g.team[0],q,0);const y=g.map.cells[q.nb[0]].x;if(y){assert.equal(y.foes.length,2);if(y.hp){kept++;assert.equal(y.hp.length,2);assert(y.hp.every(v=>v==null||v>0))}}}
 console.log('过了',n,'组；逃跑后留有伤势',kept,'次');assert(kept>0)})().catch(e=>{console.error(e);process.exit(1)});
