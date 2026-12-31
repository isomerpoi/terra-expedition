/* v15.16 界园：等级跟随、碎件、封一回合、三步树洞。 */
const {fresh,guard,assert,mutation}=require('./jieyuan5-fixture.cjs');
require('../src/_load')('Game,OPS,JY_PROPS8,jyKey5,jyDepth5,JY_CROSS5,jyWay5,jyGuards5,jyLinks5,JY_FAULTS5,RT,jyTarget2,jyWax6');
guard(async()=>{
 // 等级
 {const {g}=fresh();for(const m of g.team)m.lv=7;for(const q of g.map.cells)if(q.x?.t==='foe'&&!q.x.tut&&!q.sea){const l=g.elv(q);assert(l>=5,'等级没跟上 '+l)}}
 // 碎件
 for(const [id,[,cn,n,hp]] of Object.entries(JY_PROPS8)){
  const f=fresh(300+ +id);let drops=null,B=null,die=0,burst=0;
  f.ui.watch=async(k,d)=>{
   if(k==='battle'){B=d.B;for(const u of B.team){u.m.hp=9999}}
   if(k==='summon'&&/碎落/.test(d.title||'')){drops??=B.foes.filter(u=>u.j5?.prop8).map(u=>[u.cn,u.hp]);assert(B.foes.filter(u=>u.hp>0).length<=5)}
   if(k==='jySkill'&&/逸散 · /.test(d.text))burst++
  };
  f.answers.combat=()=>({auto:1});
  await f.cast(null);const win=await f.battle([jyKey5(+id),jyKey5(+id)]);
  assert(drops,'没碎 '+id);assert(drops.every(d=>d[0]===cn));
  if(+id!==14)assert.equal(drops.reduce((a,d)=>a+d[1],0),n*hp,'段数 '+id+JSON.stringify(drops));
  assert(B.foes.filter(u=>u.j5?.prop8).every(u=>u.hp<=0&&u.ran));
  console.log(id,cn,JSON.stringify(drops),'逸散',burst,win?'胜':'负','回合',B.round)
 }
 // 逸散与溢出
 {const f=fresh(77);await f.cast(null);let B,seen=0,hp0;
  const h=f.g.battle;f.ui.watch=async(k,d)=>{if(k==='battle')B=d.B;
   if(k==='order'&&B&&!seen&&!B.t8){B.t8=1;const u=B.foes[0];u.hp=0;await f.g.fallen(u,{by:B.team[0]});
    const p=B.foes.filter(o=>o.j5?.prop8);assert.equal(p.length,3);assert.equal(p[0].hp,1);
    await f.g.hurt(p[0],5,{by:B.team[0],c:{k:3,n:3}});assert(p.every(o=>o.hp<=0),'多余命中没有接着打');
    const v=B.foes[1];v.hp=0;await f.g.fallen(v,{by:B.team[0]});const w=B.foes.filter(o=>o.j5?.prop8&&o.hp>0);assert.equal(w.length,3);
    hp0=B.team.map(t=>t.hp+t.sh);mutation(f.g,w[0].j5,'wait8',5);
    for(let i=0;i<2;i++)for(const o of w)await f.g.jyClock5(B,o);assert(w.every(o=>o.hp<=0&&o.ran));
    assert(B.team.some((t,i)=>t.hp+t.sh<hp0[i]),'逸散没有伤害');seen=1}};
  await f.battle([jyKey5(10),jyKey5(10),jyKey5(19)]);assert(seen)}
 // 受符
 {const f=fresh(88);await f.cast(null);let ok=0,B;
  f.ui.watch=async(k,d)=>{if(k==='battle')B=d.B;if(k!=='order'||ok||!B)return;ok=1;const g=f.g,[a,b]=B.team;
   assert(await g.jyPaper2(a,12));assert.equal(a.j2.paper,1);assert(!await g.jyPaper2(a,12));
   assert.equal(await g.jyClock2(B,a),false,'没封住');assert.equal(a.j2.paper,0);assert(!await g.jyPaper2(a,12),'应有间隔');
   assert.equal(await g.jyClock2(B,a),true);assert.equal(await g.jyClock2(B,a),true);assert(await g.jyPaper2(a,12));
   const s=a.sp;await g.jyPeel2(a,b);assert.equal(a.j2.paper,0);assert(a.sp>=s);assert.equal(await g.jyClock2(B,a),true);mutation(g,a.j2,'free8',9)};
  await f.battle(['jyJin',jyKey5(19)]);assert(ok)}
 // 三步树洞的结构
 const tally={};let left=0;
 for(let s=1;s<=60;s++){
  const {g}=fresh(s*31);
  for(const i of g.map.dens){const x=g.map.cells[i].x,z=x.maze5;if(!z)continue;
   assert(z.once);assert.equal(jyWax6(g),3);
   const d=z.goals[2];assert.deepEqual(z.goals.map(jyDepth5),[1,2,3]);assert.equal(z.links[d].length,1);assert.equal(z.links[d][0],z.goals[1]);
   assert.equal(jyWay5(x,z.goals[0],true,0).length,1);assert(z.links[z.goals[0]].includes(z.goals[1]));
   const door=JY_CROSS5[0].map(k=>x.rm[k]);assert(door.includes('jyTale')&&door.includes('coin5')&&door.includes(0));
   assert(x.rm.every(v=>v!==undefined));assert.equal(new Set(x.rm.filter(v=>typeof v==='number')).size,3+JY_FAULTS5[z.n].groups.length);
   const q=[[0,0]],see=new Set([0]);while(q.length){const [k,n]=q.shift();if(n<3)for(const j of z.links[k])if(!see.has(j)){see.add(j);q.push([j,n+1])}}left+=see.size;
   for(const v of x.rm)tally[v]=(tally[v]||0)+1;tally.dens=(tally.dens||0)+1}
 }
 console.log('三步内可达房间均值',(left/tally.dens).toFixed(1),'每局树洞',tally.dens/60);
 // 走法：打穿 / 三间探索 / 主动离开，都只能进一次
 for(const plan of ['deep','rooms','leave','coin']){
  const f=fresh(900),{g,q,x,m}=f;await f.cast(null);f.at(q.i);const log=[];let steps=0;
  for(const t of g.team){t.lv=8;t._s=null;t.hp=t.max=99999}
  g.quests.push({k:'calm',cell:q.i,due:99,rw:{coin:1}});
  if(plan==='coin')f.b.light=2;
  g.battle=async()=>true;
  f.answers.denNext=d=>{
   if(d.next==='reward9')return 'go';
   if(plan==='leave'&&steps)return 'out';
   steps++;
   if(plan==='deep')return {to:x.maze5.goals[steps-1]};
   const l=jyLinks5(x).filter(i=>i&&typeof x.rm[i]==='string');return {to:l[0]??jyLinks5(x).find(i=>x.rm[i]===null)}};
  f.answers.room={act:'skip'};
  f.ui.watch=async(k,d)=>{if(['denIn','denOut','denDone','jyShut8'].includes(k))log.push(k)};
  await g.denRun(m,q);
  assert.equal(q.x,null,plan+' 树洞没合拢');assert.equal(steps,plan==='deep'?3:plan==='leave'?1:x.walk);
  if(plan!=='leave')assert(steps>=3);if(plan==='coin')assert(steps>=4);
  assert.equal(g.den,plan==='deep'?1:0);assert.equal(!!g.sx.jy.shut8,plan!=='deep');assert(!g.quests.some(j=>j.k==='calm'&&j.cell===q.i));
  assert.equal(x.rm.filter((r,i)=>i&&r===null).length,plan==='leave'?1:new Set(x.maze5.fog.map((v,i)=>v===2&&i?i:0).filter(Boolean)).size,plan+' 最后一间没结算');
  console.log(plan,'步数',steps,log.join('→'),'平息',g.den,'合拢',g.sx.jy.shut8||0)
 }
});
