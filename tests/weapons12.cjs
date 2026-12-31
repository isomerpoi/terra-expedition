'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const src=process.env.BASE||require('path').resolve(__dirname,'../src').replace(/\\/g,'/');
require(path.join(src,'_load'))('Game,GEAR,GEAR_,ARMORY9,AT,LV,FOES,IMN,SKM,OPS,grip9,weaponKind9,clockAt');
let trace=[];
const game=()=>new Game({seed:242,team:['mlyss','typhon','heidi'],ui:{ev:async(k,d)=>trace.push({k,d})},all:true});
function prep(g,weapons,foes=['slime','bslime','snslime']){
 for(const [i,m] of g.team.entries()){
  m.eq={w:weapons[i]||m.d.wp,r:[]};m._s=null;m.san=0;m.bag=[];m.hp=g.maxhp(m)-5;m.pk={med:2}
 }
 const team=g.team.map(o=>g.unit(o)),F=foes.map((k,i)=>g.mkFoe(k,i,140,1,1));
 F.forEach((o,i)=>o.t=45+i*10);
 team.forEach((o,i)=>o.t=i*11);
 g.B={team,foes:F,round:1,now:0,cur:team[0],by:team[0].m,lv:1,q:g.q(team[0].m)};
 g.cur=g.team[0];trace=[];return g.B;
}
async function act(g,i,v,random=0,ai=false){
 const B=g.B,t=B.cur=B.team[i],m=t.m;
 let called=0;trace=[];g.ui.ask=async k=>{assert.equal(k,'combat');assert(++called===1,JSON.stringify(v));return v};
 g.R=()=>random;
 await g.opAct(B,t);assert.equal(called,1);
 for(const u of [...B.team,...B.foes])for(const n of [u.t,u.hp,u.sh,g.gap(u),...Object.values(u.s).filter(w=>typeof w==='number')])assert(Number.isFinite(n),m.eq.w+' '+JSON.stringify(v)+' -> '+n);
 return trace.find(x=>x.k==='cast')?.d
}
function find(m,g,key){const i=g.moves(m).findIndex(v=>v.fx?.[key]&&v.t==='all'||v.fx?.[key]&&v.t==='team');assert(i>=0,key);return i}
async function allMoves(){
 const g=game();let n=0,casts=0,fx=new Set(),spare=0;
 const ids=Object.keys(GEAR_).filter(id=>GEAR_[id].k==='w');
 assert.equal(Object.keys(ARMORY9).length,270);
 for(const id of ids){
  const o=GEAR_[id];if(o.spare)spare++;else assert.ok(ARMORY9[id]);
  const z=g.weaponMoves(o);
  assert.ok(z.length&&z[0].dmg>0,id);assert.equal(z.length,o.profile9.moves.length,id);
  for(let i=0;i<z.length;i++){
   let v=z[i];if(!o.spare)n++;assert.ok(v.s>0&&v.n&&!v.d.includes('undefined'));
   Object.keys(v.fx).forEach(k=>fx.add(k));
   for(const rid of o.spare?[id]:[id,id+'+3'])for(const roll of [0,.999999]){
    let B=prep(g,[rid]),t=B.team[0],m=t.m,F=B.foes;
    assert.ok(AT[g.kind(m).at]);assert.equal(g.two(m),o.profile9.hands===2);
    const hp=F.map(f=>f.hp),a=await act(g,0,{act:'mv',i,target:1},roll);
    assert.equal(a.q.n,v.s);assert.equal(a.mv.n,v.n);casts++;
    if(roll===0){
     assert.equal(a.q.all,true,id+' '+v.n);
     if(!v.dmg)assert.deepEqual(F.map(f=>f.hp),hp,id+' '+v.n);
     else assert(F[1].hp<hp[1],id+' '+v.n);
     if(v.fx.reload)assert(g.moves(m)[0].load9);
    }
   }
  }
 }
 assert.equal(n,802);assert.equal(spare,17);console.log('PASS',n,'moves,',casts,'casts,',fx.size,'effect keys,',spare,'fallbacks')
}
async function checks(){
 const g=game(),kit=['g2_curse_8','g2_grace_64','g4_res_6'];
 let B=prep(g,kit,['demon','slime','krak']),[a,b,c]=B.team,[f,u,k]=B.foes;
 f.d={...f.d,boss:1};assert(g.immT(f,'reset'));assert(g.immT(k,'wet'));
 let before=f.t;await g.reset(f,a);assert.equal(f.t,before);
 await act(g,0,{act:'mv',i:find(a.m,g,'wet'),target:0});
 assert(f.s.wet>0&&!k.s.wet);assert(!g.immT(f,'reset'));
 before=f.t;await act(g,1,{act:'mv',i:find(b.m,g,'slow')});assert(f.s.slow9&&f.t>before);
 before=f.t;const gap=g.gap(f);await act(g,2,{act:'mv',i:find(c.m,g,'reset')});assert.equal(f.t,before+gap);
 await act(g,2,{act:'mv',i:find(c.m,g,'reset')});assert.equal(f.t,before+2*gap);
 a.m.san=b.m.san=c.m.san=0;
 const calm=find(a.m,g,'focus');await act(g,0,{act:'mv',i:calm},.25);assert.deepEqual(g.team.map(m=>m.san),[2,2,2]);
 assert(g.castBlock(a.m,{act:'mv',i:calm,focus:3}).includes('本场已用'));
 g.end(f);g.end(f);assert(g.immT(f,'reset'));
 console.log('PASS wet bypass, water immunity, speed, consecutive group resets, party calm and once-per-encounter limit');
 B=prep(g,['g1_sp01']);a=B.team[0];const gun=a.m.eq.w;
 await act(g,0,{act:'mv',i:0,target:1},.999);assert(g.moves(a.m)[0].load9);
 a.m.bag.push(kit[0]);assert(await g.swapGear(B,a,kit[0]));a.swapped=0;assert(await g.swapGear(B,a,gun));
 assert(g.moves(a.m)[0].load9);await act(g,0,{act:'mv',i:0});assert(!g.moves(a.m)[0].load9);assert(trace.some(e=>e.k==='reloaded9'));
 B=prep(g,['g1_c01']);a=B.team[0];f=B.foes[0];await act(g,0,{act:'mv',i:2});assert(a.s.mirror9);
 const hp=a.hp;await g.strike(f,a,{k:3,n:3,all:true},1);assert.equal(a.hp,hp);assert(f.hp<f.max&&!a.s.mirror9);
 B=prep(g,['g3_res_9']);[a,b]=B.team;a.hp=g.maxhp(a.m);const h=b.hp;
 assert(await g.use(a.m,'med',a));assert(b.hp>h);
 B=prep(g,['g1_n10']);a=B.team[0];f=B.foes[0];await g.put(f,'burn',4,a);await g.put(f,'frost9',2,a);assert(!f.s.burn);
 let d=g.dmg(a,f,1,{n:1,k:1,tr:1});g.end(f);g.end(f);assert.equal(d,g.dmg(a,f,1,{n:1,k:1,tr:1})*1.25);
 let owner=g.team[0],to=g.team[2];to._s=[{st:{rich:40}}];const coins=to.coin;
 g.ask=async()=> 'to2';await g.distribute(owner,g.team,10,1);assert.equal(coins+14,to.coin);
 g.ask=async()=>0;owner.xp=9999;await g.level([owner]);assert.equal(owner.lv,14);assert.equal(LV.length,14);
 g.B=null;const city=g.map.cells.find(q=>q.x?.t==='town'&&!q.x.station&&!q.x.ship),x=city.x;
 const w='g1_sp01';owner.cell=city.i;owner.coin=3000;const coins0=owner.coin;assert(!await g.orderWeapon9(owner,x,w));
 g.un.push('l_'+w);assert(await g.orderWeapon9(owner,x,w));assert.equal(owner.coin,coins0-g.cost(w,x));assert(!await g.orderWeapon9(owner,x,w));
 assert(!await g.orderWeapon9(owner,x,'g1_n15'));
 const alt=new Game({seed:242,team:['mlyss','typhon','heidi'],un:['w_trainer'],all:true,ui:{ev:async()=>{}}});
 const g1=alt.map.cells.find(q=>q.x?.t==='trainer9'),mm=alt.team[0];mm.coin=200;mm.cell=g1.i;alt.ask=async()=>'wander9';
 await alt.explore9(mm,g1,g1.x);assert.equal(mm.plus.wander9,1);assert.equal(alt.st(mm,'luk'),55);assert.ok(!('mp' in mm));
 for(const k of ['str','int','awr','vit','tal','spd'])assert.equal(alt.st(mm,k),70);
 assert(alt.castBlock(mm,{act:'skill'}));console.log('PASS academic stock limits and generalist');
 console.log('PASS reload persists across swaps, reflect, party med at full health, frost, recipient and level cap')
}
allMoves().then(checks).catch(e=>{console.error(e.stack);process.exitCode=1})
