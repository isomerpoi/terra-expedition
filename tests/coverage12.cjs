/* node tests/coverage12.cjs [output.json] / 工程根目录 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require(path.resolve(process.env.BASE||'src','_load'))('Game,GEAR_,GEAR,OPS,AT,KIND,ARMORY9,META,weaponKind9,weaponStats9');
const ref=require('./registry12.json');
const entries=Object.keys(GEAR_).filter(id=>GEAR_[id].k==='w'), regular=entries.filter(k=>!GEAR[k].spare);
assert.equal(ref.length,256);assert.equal(new Set(ref.map(x=>x.id)).size,256);assert.equal(new Set(ref.map(x=>x.name)).size,256);
assert.equal(new Set(ref.map(x=>x.family)).size,13);
assert.equal(new Set(entries.map(k=>GEAR[k].n)).size,entries.length);
for(const x of ref){const v=GEAR[x.id];assert.equal(v?.k,'w',x.id);assert.equal(x.new,!!v.form12,x.id)}
const game=(seed,team,un=['leg1'])=>new Game({seed,team,un,all:true,ui:{ev:async()=>{},ask:async()=>({act:'leave'})}});
const base=['cerber','mlyss','heidi'],g=game(339,base);
const targets=regular.filter(id=>id!=='g_wander12').sort();assert.equal(targets.length,269);
const locked=game(348,base,[]);assert.equal(targets.filter(k=>!locked.may(GEAR[k])).length,4);
assert.equal(g.team[0].eq.w,'g_wander12');
function coverage(){
 const market=new Set(),drops=new Set(),mixed=new Set();
 for(const [idx,team] of [base,['chen','typhon','ifrit']].entries()){
  const h=game(idx+237,team);
  const initial=[...h.had];
  for(let tier=1;tier<=4;tier++){
   h.had=[...initial];
   for(let n=0;n<320;n++){
    const k=h.drop(tier,h.team,true);if(!k)break;
    assert.equal(GEAR[k].k,'w');assert(!GEAR[k].spare);
    if(GEAR[k].r===tier)drops.add(k);
   }
  }
  h.had=[...initial];
  for(let n=0;n<380;n++){
   h.day=1+n%13;const x={t:'town',w:6};h.stock(x);if(!x.stock?.length)break;
   for(const k of x.stock)if(GEAR[k].k==='w')market.add(k)
  }
  for(let t=1;t<=4;t++){
   h.had=[...initial];
   for(let n=0;n<700;n++){
    const k=h.gear(t);if(!k)break;
    assert(GEAR[k]&&!GEAR[k].spare);
    if(GEAR[k].k==='w')mixed.add(k);
   }
  }
 }
 for(const [what,pool] of Object.entries({market,drops,mixed})){
  assert.deepEqual(targets.filter(k=>!pool.has(k)),[],what);
  assert.equal(pool.size,targets.length,what)
 }
 console.log('PASS',market.size,'real market stocks, drops and mixed draws with legendary unlock + 1 character starter');
}
async function run(){
 coverage();
 const out=[];let fragile=0;
 const dest={one:'单体',spl:'溅射',all:'全敌',multi:'连击',ally:'友方',team:'全队',self:'自身'};
 for(const id of entries){
  const v=GEAR[id],a=v.profile9,k=weaponKind9(v),r=ref.find(x=>x.id===id),m=g.team[0];
  assert(AT[a.at]&&k.cn&&KIND[v.kd],id);
  assert(!v.d.includes('undefined'),id);
  const moves=g.weaponMoves(v).map(x=>{
   assert(dest[x.t]);return {name:x.n,t:dest[x.t],slots:x.s,dmg:x.dmg,desc:x.d}
  });
  const order=META.find(z=>z.wp===id);
  out.push({id,n:v.n,cat:k.cn,skill:KIND[v.kd].cn,rank:v.quality12.rank,r:v.r,grade:v.quality12.n,col:v.quality12.color,hue:v.quality12.hue,dmg:v.dmg,at:AT[a.at],hands:a.hands,ar:a.ar?'法术':'物理',ic:v.ic,desc:v.d,fragile:!!v.brk,canBreak:!!v.breakable9,spare:!!v.spare,price:v.spare||id==='g_wander12'?null:g.cost(id),order:order?.n||'',moves,ref:r});
  if(v.spare)continue;
  m.bag=[];m.eq={w:'g0_blade',r:[]};m._s=null;m.dead=0;m.coin=3000;m.hp=10;
  if(id!=='g_wander12'){
   assert(g.may(v));const x={t:'shop',stock:[id]},price=g.cost(id,x);
   assert(Number.isFinite(price)&&price>0);
   let visit=0;g.ask=async()=>visit++?{act:'leave'}:{act:'buy',i:0};
   await g.town(m,x);assert.equal(m.coin,3000-price,id);assert.equal(x.stock[0],null,id);
   if(m.eq.w!==id)assert(g.equip(m,id),id)
  }else{m.bag.push(id);assert(g.equip(m,id))}
  assert.equal(m.eq.w,id);assert.equal(g.kind(m).at,a.at);
  assert(g.moves(m).length>0);assert.equal(g.two(m),a.hands===2,id);
  if(v.form12&&v.breakable9){
   const t=g.unit(m);g.B={team:[t],foes:[],cur:t};await g.fumble(t,0,false);g.B=null;
   assert.equal(m.eq.w,'g12_fist00');assert.equal(g.moves(m)[0].n,'直拳');assert.equal(g.kind(m).at,'vit');
   m.bag.push(id);assert(g.equip(m,id));assert(!m.bag.includes('g12_fist00'));fragile++
  }
 }
 assert(fragile>0);assert.equal(out.filter(x=>!x.spare).reduce((a,o)=>a+o.moves.length,0),802);
 if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(out));
 console.log('PASS',ref.length,'unique reference matches,',regular.length,'equips,',fragile,'breakable new weapons -> fist -> re-equip,',out.length,'profiles')
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});

