/* 通宝文字、可获得性、投钱快照、消耗、换钱、品相、重投、迷宫改道与真实战斗。 */
const {fresh,guard,assert,mutation}=require('./jieyuan5-fixture.cjs');
const by=t=>JY_MINT5.filter(k=>JY_DATA2.cash[k].kind===JY_KINDS2[t]&&!['E_23','E_28'].includes(k));
const seed=497;
async function coin(k,i){
 const {g,m,ui,b,ask,j,cast,battle,answers}=fresh(seed+i);
 const log=[];
 assert(!g.jyCanCast(m));assert.equal(b.bag.length,6);assert.equal(b.slots,8);
 const extras=['F_09','F_01','F_10','F_11'].filter(s=>s!==k);
 const o=jyCash5(k);
 if(['E_23','E_28'].includes(k)){
  let start=m.coin;
  b.bag.push(o);g.jyAppraise5(m,o);assert(!jyPicks5(b).includes(6));
  if(k==='E_23')assert.equal(m.coin,start+4);
  if(k==='E_28'){
   const hp=m.hp-=24;const tk=g.has(m,'ticket')||0;
   await g.jyRelease5(m,b.bag.pop());assert.equal(m.hp,hp+22);assert((g.has(m,'ticket')||0)>tk)
  }
  return [k,g.hash(),g.R.get()]
 }
 g.jyAppraise5(m,o);
 await cast([k,...extras.slice(0,3)]);
 const frozen=JSON.stringify(b.active);
 assert.equal(j.cash[0],k);assert.equal(j.draws[k],1);assert.equal(b.risk,0);
 assert.deepEqual(ask.filter(x=>x==='jyCast5'),['jyCast5']);
 const h=g.hash();assert.equal(await g.jyCoin(m),undefined);assert.equal(g.hash(),h);
 if(/^B_(06|07|08|09|10)$/.test(k)||['E_02','E_24','E_27','R_09'].includes(k)||/^S_[1234568]$/.test(k))assert.equal(b.bag[0].k,'B_01');
 if(k==='E_02')assert.equal(JY_DATA2.cash[b.bag[3].k].kind,'厉钱');
 if(k==='E_04')for(let n=1;n<3;n++)assert.equal(JY_DATA2.cash[b.bag[n].k].kind,'花钱');
 if(k==='B_06')assert.equal(m.coin,16);
 if(k==='E_11')assert.equal(b.bag[0].v,1);
 if(k==='E_25')assert(m.hp<g.maxhp(m));
 if(k==='B_07')assert.equal(b.wards,16);
 if(k==='R_15'||k==='U_6'||k==='S_2')assert(b.light>=2);
 answers.jyTake5={pick:-1};
 let init=false;
 ui.watch=(n,d)=>{
  if(n==='battle'){
   init=true;const B=d.B;
   assert.deepEqual(B.garden2.cash,j.cash);assert.equal(B.j5.combo,jyComb5(b.active).id);assert(B.j5.combo>0);
   assert.equal(B.j5.collection,jyCover5(b));assert.equal(b.wards,0);
   if(k==='B_07')assert(B.team.every(t=>t.sh>=16));
   if(k==='F_13')assert(B.team.every(t=>t.j2.speed>=46));
   if(k==='F_17')assert(B.team.every(t=>t.j2.dodge>=32));
   if(k==='F_31')assert(B.team.every(t=>t.j5.ward>=19));
   if(k==='B_04')assert(B.foes.every(f=>f.def>=5));
   if(k==='E_26')assert(B.team.every(t=>t.sh>=39));
   log.push(g.hash())
  }
  if(n==='order'){
   for(const u of [...g.B.foes,...g.B.team])assert(Number.isFinite(u.hp+u.sh+u.t+u.j2.speed+(u.foe?u.atk+u.hit5:u.sp+u.j2.atk)),k+' 数值');
   log.push(g.hash())
  }
 };
 const win=await battle(k==='B_04'?['jySpear','jyGourd']:['jyFencer','jyPupil'],{elite:k==='B_04'});
 assert(init);assert.equal(frozen,JSON.stringify(b.active));assert(log.length);
 if(g.crewA.length&&b.bag[0].k===k)await g.jyRelease5(g.crewA[0],b.bag.shift());
 return [k,win,log,g.hash(),g.R.get()]
}
guard(async()=>{
 assert.equal(new Set(JY_MINT5).size,106);assert.deepEqual(Object.keys(JY_EFFECT5).sort(),[...JY_MINT5].sort());
 const combos=new Set();
 for(const shape of [[0,0,0],[1,1,1],[2,2,2],[0,1,2],[0,0,1],[1,1,2],[2,2,0]]){
  const o=shape.map((n,i)=>jyCash5(by(n)[i]));
  const id=jyComb5(o).id;assert(!combos.has(id)&&id);combos.add(id);
  console.log('组合',o.map(v=>v.k),id,jyComb5(o).name)
 }
 assert.equal(jyComb5([jyCash5('F_10'),jyCash5('B_01'),jyCash5('F_01','相合')]).id,4);
 {
  const {g,b,m,answers,cast,at}=fresh();at(g.map.sites.听运亭);
  for(const ids of [[1,1,0],[5,6,7],[1,2],[],['0',1,2],[0,1,2,3],[null,1,2],[0,-1,1]]){
   answers.jyCast5={ids,risk:0};const h=g.hash(),r=g.R.get();assert.equal(await g.jyCoin(m),false);assert.equal(g.hash(),h);assert.equal(g.R.get(),r)
  }
  answers.jyCast5={ids:[0,1,2],risk:'1'};assert.equal(await g.jyCoin(m),false);
  await cast(['F_10','B_01','F_16','F_23'],1);
  assert.equal(b.active.length,4);assert.equal(b.risk,1);
  mutation(g,b,'risk',0);mutation(g,b.active[0],'p','存护');mutation(g,b.bag[0],'k','F_17');mutation(g,b.stats,'gain',3);
  const a=b.active.slice();answers.jyTake5={pick:0,put:0};await g.jyFind5(m,'拾遗',true);
  assert.equal(b.exchanges,1);assert.deepEqual(b.active,a);assert.notEqual(b.bag[0].k,a[0].k);
  const same=b.exchanges;answers.jyTake5={pick:1,put:-1};await g.jyFind5(m,'易与',false);assert.equal(b.exchanges,same);
  m.coin=0;answers.jyTake5={pick:1,put:0};await g.jyFind5(m,'易与');assert.equal(b.exchanges,same);
  answers.jyImprove5={act:'again'};answers.jyCast5={ids:[0,1,2]};await g.jyScheme5(m);
  assert.equal(b.active.length,3);assert.equal(b.risk,0);assert.equal(b.free,0);assert.equal(g.sx.jy.times,2);
  g.day++;assert(g.jyCanCast(m));
 }
 {
  // 空白衡钱由投出消耗钱得到。保留同名的两格，也要按钱种去重并在更换后保留记录。
  const {g,b,m,cast,answers}=fresh();
  const first=await cast(['B_06','B_07','F_10','F_09']);
  assert.deepEqual(first.map(o=>o.k),['B_06','B_07','F_10']);
  assert.deepEqual(b.bag.map(o=>o.k),['B_01','B_01','F_10','F_09']);
  assert.deepEqual(b.seen,['B_06','B_07','F_10','F_09','B_01']);
  assert.equal(jyCover5(b),9);assert.equal(jyRecovery5(b),1);
  g.day++;await cast();assert.equal(jyComb5(b.active).id,6);
  answers.jyTake5={pick:0,put:0};await g.jyFind5(m,'拾遗',true);
  answers.jyTake5={pick:0,put:1};await g.jyFind5(m,'拾遗',true);
  assert(!g.jyHeld5('B_01'));assert(b.seen.includes('B_01'));
  assert.equal(new Set(b.seen).size,b.seen.length);
 }
 const gained=new Set(),quality=new Set();
 {
  const {g,b,m,answers,cast}=fresh();let picked=0;
  await cast();assert(b.seen.includes('B_01'));
  answers.jyTake5=d=>{
   assert.equal(d.offer.length,3);
   assert.equal(new Set(d.offer.map(x=>x.coin.k)).size,3);
   for(const {coin:o,cost} of d.offer){gained.add(o.k);if(o.p)quality.add(o.p);assert.equal(cost,0);assert(!g.jyHeld5(o.k))}
   if(b.bag.length<8)return {pick:0,put:b.bag.length};
   return {pick:0,put:picked++%8}
  };
  for(let n=0;n<700&&gained.size<105;n++)await g.jyFind5(m,'拾遗',true);
  assert.equal(b.bag.length,8);assert.equal(gained.size,105);assert(!gained.has('B_01'));
  assert.deepEqual([...quality].sort(),[...JY_PATINAS5].sort());
  assert.equal(jyCover5(b),29);assert.equal(jyRecovery5(b),6);
  // 直接从候选里选择，逐枚实际收入木盒。菜单里出现过不算已获得。
  for(let n=0;n<1600&&b.seen.length<106;n++)await g.jyFind5(m,'拾遗',true);
  assert.deepEqual([...b.seen].sort(),[...JY_MINT5].sort());
  console.log('PASS 逐枚实际入盒',b.seen.length,'含消耗归钱');
  for(const [from,to] of Object.entries(JY_UP5)){
   b.bag=[from,'F_01','F_09'].map(k=>jyCash5(k));
   answers.jyImprove5={act:'up',slot:0};await g.jyScheme5(m);assert.equal(b.bag[0].k,to)
  }
  const mt=new Set();answers.jyImprove5=d=>{let p=d.pats.find(v=>v!==b.bag[0].p);mt.add(p);return {act:'mint',slot:0,p}};
  for(let t=0;t<160&&mt.size<10;t++)await g.jyScheme5(m);
  assert.equal(mt.size,10)
 }
 for(const p of ['易变','易花','易厉']){
  const {cast,b}=fresh();await cast(['F_16','B_01','F_01'],0,[p]);
  assert.notEqual(b.bag[0].k,'F_16');assert.equal(b.active[0].k,'F_16');
  if(p!=='易变')assert.equal(JY_DATA2.cash[b.bag[0].k].kind,p==='易花'?'花钱':'厉钱')
 }
 {
  const {g,b,cast,m,x}=fresh();
  await cast(['R_14','R_15','R_12','U_6'],1);
  g.jyEnter5(x);assert.equal(b.light,0);
  const z=x.maze5;const visited=z.fog.filter(Boolean).length;assert(visited>5);
  for(const slot of ['trade5','lamp5','coin5','choose','choose']){
   const i=jyLinks5(x).find(i=>typeof x.rm[i]==='string'&&x.rm[i]!==slot&&x.rm[i]!=='jyTale');
   assert(Number.isInteger(i));const n=b.changes[slot],r=x.rm[i];
   await g.jyDenAction5(m,x,{act:'reshape5',slot,cell:65});assert.equal(b.changes[slot],n);
   await g.jyDenAction5(m,x,{act:'reshape5',slot,cell:i});assert.equal(b.changes[slot],n-1);assert.notEqual(x.rm[i],r);assert.equal(x.rm[i],x.rm0[i])
  }
  assert.equal(z.turns,5);mutation(g,z.fog,39,z.fog[39]===1?0:1);mutation(g,z,'turns',8)
 }
 let games=0,win=0,orders=0;
 for(const [i,k] of JY_MINT5.entries()){
  try{
   const r=await coin(k,i);assert.deepEqual(await coin(k,i),r);
   if(r.length>3){games++;win+=+r[1];orders+=r[2].length}
   console.log('PASS',k,JY_DATA2.cash[k].name,r.at(-2),r.at(-1))
  }catch(e){console.error('钱谱',k);throw e}
 }
 assert.equal(games,104);console.log('PASS 铜钱',JSON.stringify({gained:gained.size,all:106,unplayable:2,patina:quality.size,combos:combos.size,games,win,orders,repeats:2}))
});
