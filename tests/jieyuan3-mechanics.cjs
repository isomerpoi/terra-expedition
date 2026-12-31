/* 分叉、棋局、神火等非最优选项也必须结算，并具有可复验的散列。
   这里直接构造最低等级战斗检查边界。完整战役由 jieyuan3-campaign.cjs 另测。 */
'use strict';
const assert=require('node:assert/strict'),eq=assert.equal,same=assert.deepEqual;
require('../src/_load')('Game,RT,JY_PATHS3,JY_FOES3,JY_DATA3,jyTarget2,jyState3,jyRoutes3,jyNet3,jyBodies3,jyDepth3,jyPoint3,jyGuard3,jyUp2,jyActor3');
const un='map_jieyuan jy_actors2 jy_ends3 near16 thief16 relief17 crew17 vote17 supply20 support21 pyro22 comfort23 balance24 brew25 tale26 operative9'.split(' ');
const changed=new Set(),events=new Set(),asked=new Set();
function game(seed=31){
 const input=[],seen=[],moves=[],ui={
  async ask(w,d){
   const kind=d.kind||w;assert(input.length,'意外询问 '+kind);
   const [which,v]=input.shift();eq(kind,which);
   const value=w==='jyChoice'&&typeof v==='string'?d.choices.indexOf(v):v;
   assert.notEqual(value,-1,'选项不存在 '+v);asked.add(kind);moves.push([d.m.i,kind,value]);return value
  },
  async ev(w,d){
   events.add(w);
   if(w==='cast'&&d.t?.j3){
    eq(d.q.l.length,d.q.n,'缺少逐格骰子');eq(d.q.k,d.q.l.filter(Boolean).length)
   }
   seen.push([w,d.text||d.title||'',d.n])
  }
 };
 const g=new Game({seed,hard:0,team:['chen','hsguma','heidi'],me:0,host:0,hum:[0,1,2],un:[...un],ui});
 g.diag={input,seen,moves};return g
}
function verify(g,obj,k,v,label=k){
 const h=g.hash(),x=obj[k];
 obj[k]=v;assert.notEqual(g.hash(),h,'未对账 '+label);
 obj[k]=x;eq(g.hash(),h);changed.add(label)
}
function arena(id,seed=23,override){
 const g=game(seed),q=g.map.cells[g.map.boss],names=override||JY_PATHS3[id].boss;
 q.x={t:'boss',foes:[...names],final3:id,n:JY_PATHS3[id].site};
 g.sx.jy.finale.route=id;
 const B=g.B={team:g.team.map(m=>g.unit(m)),foes:names.map((k,i)=>g.mkFoe(k,i,1,1,1)),by:g.team[0],boss:true,den:0,q,round:1,now:0,lv:1,sc:1,sa:1};
 if(id===1)g.jyFormation(B);
 g.jyBattle2(B);g.jyBattle3(B);
 for(const f of B.foes)g.intent(f);
 return [g,B,B.team,B.foes,B.final3]
}
async function act(g,t,...commands){
 g.diag.input.push(...commands.map(v=>['combat',v]));g.B.cur=t;
 await g.opAct(g.B,t);g.end(t);g.B.cur=null;eq(g.diag.input.length,0)
}
async function runEnemy(g,f){
 const B=g.B;B.cur=f;
 if(!f.it)g.intent(f);
 await g.foeAct(B,f);g.end(f);B.cur=null;
 if(!f.it&&f.hp>0)g.intent(f)
}
async function routes(){
 const g=game(),j=g.sx.jy,s=j.finale,m=g.team[0],C=g.map.cells,P=g.map.sites,boss=C[g.map.boss],{input}=g.diag;
 eq(g.jy3,true);same(s,jyState3());
 for(const k of Object.keys(s))verify(g,s,k,Array.isArray(s[k])?['probe']:1,'信物.'+k);
 same(jyRoutes3(s),[]);
 input.push(['summit3','回去整备']);m.cell=boss.i;
 eq(await g.jySummit3(m,boss),false);eq(s.route,0);assert.notEqual(m.cell,boss.i);
 const q=C[g.map.dens[0]],p=C[g.map.dens[1]];
 m.cell=q.i;
 input.push(['tale3','继续探路']);
 await g.jyTale3(m,q,{in:4});await g.jyTale3(m,q,{in:3});eq(s.tales.length,1);eq(s.mo,0);
 j.vaults.push(q.i);input.push(['trace3','携盒再探一境']);await g.jyDepthEvent3(m);eq(s.trace,1);eq(s.hunt,0);
 j.vaults.push(q.i);eq(jyDepth3(j),1);
 m.cell=p.i;input.push(['tale3','榆蝶 · 取隐蝶墨']);await g.jyTale3(m,p,{in:8});eq(s.scroll,1);
 m.cell=P.留影祠;eq(g.jyTownKey3(m),'');j.rubbing=1;
 input.push(['ink3','留白']);await g.jyTown3(m);eq(s.scroll,1);same(jyRoutes3(s),[]);
 m.cell=P.录籍塔;j.tower=1;input.push(['ink3','点墨显字']);await g.jyTown3(m);eq(s.scroll,2);same(jyRoutes3(s),[2]);
 m.cell=P.藏宝阁;j.trade=1;input.push(['black3','不入棋局']);await g.jyTown3(m);eq(s.stone,0);
 input.push(['black3','接下黑子']);await g.jyTown3(m,true);eq(s.stone,1);
 m.cell=p.i;j.vaults.push(p.i);eq(jyDepth3(j),2);
 input.push(['hunt3','启盒取无墨长卷，破开障壁']);await g.jyDepthEvent3(m);same(jyRoutes3(s),[4,3,2]);eq(s.trace,0);
 m.cell=boss.i;input.push(['mo3','借追忆仪唤出小磨唧'],['guide3','留在祠中'],['summit3','交接云与漆']);
 eq(await g.jySummit3(m,boss),false);eq(s.guide,0);eq(s.rift,1);eq(g.map.boss,P.岁陵裂隙);eq(C[P.见字祠].x.t,'sight');same(C[P.岁陵裂隙].x.foes,['jyWang']);
 m.cell=P.岁陵裂隙;eq(await g.jySummit3(m,C[m.cell]),true);same(jyRoutes3(s),[3]);eq(input.length,0);
 const t=game(),a=t.sx.jy.finale,o=t.team[0];o.cell=t.map.boss;
 a.mo=1;a.hunt=1;a.scroll=2;
 t.diag.input.push(['black3','接下黑子'],['guide3','应望筹谋，收下忘生珍珑'],['summit3','随小磨唧入来去处']);
 await t.jyBlack3(o,'硅基伥棋局');eq(a.stone,1);eq(a.guide,0);
 eq(await t.jySummit3(o,t.q(o)),true);eq(a.route,5);eq(a.guide,1);same(jyRoutes3(a),[5]);eq(t.diag.input.length,0)
}

async function skills(){
 {
  const [g,B,T,[f],z]=arena(2);
  for(const obj of [z,T[0].j3,f.j3])for(const k of Object.keys(obj)){
   const name=(obj===z?'局面.':obj===f.j3?'敌人.':'干员.')+k;
   verify(g,obj,k,Array.isArray(obj[k])?[0]:typeof obj[k]==='object'?{施放:1}:obj[k]+1,name)
  }
  verify(g,f.it,'title','预告');verify(g,f,'t',f.t+3,'行动序');
  await runEnemy(g,f);eq(z.charge,1);eq(f.it.title,'撼山河 ×3');
  for(const t of T){eq(t.j3.lock,1);assert(g.castBlock(t.m,{act:'skill'}).includes('不寐'))}
  await act(g,T[1],{act:'guard'});eq(T[1].j3.lock,0);
  await runEnemy(g,f);eq(z.counts.撼山河,3);eq(g.diag.seen.filter(e=>e[0]==='jyShock3').length,3);
  f.hp=Math.floor(f.max/2)+1;await g.hurt(f,2,{by:T[2],small:1});eq(z.phase,2);eq(z.counts.强不寐,1);
  await g.hurt(f,3,{by:T[2],small:1});eq(z.counts.强不寐,1);
  assert(g.up().length>0&&T.every(t=>t.down||t.j3.lock===2));eq(f.d.a,0)
 }
 {
  const [g,B,T,[f],z]=arena(3);eq(f.d.a,1);
  z.eyes=[0,1,4];eq(g.jyRatio3(f,T[0],{}),.4);same(jyNet3(B).sealed,[0]);
  g.intent(f);eq(f.it.title,'征 · 失气');await runEnemy(g,f);eq(z.counts.征,1);assert(T[0].s.stun);assert(!T[1].s.stun);
  z.eyes=[1,3,5];g.intent(f);eq(f.it.title,'征 · 全局');eq(jyNet3(B).all,true);await runEnemy(g,f);eq(z.counts.征,2);
  for(const t of T){t.s.stun=0;t.down=0;t.m.hp=g.maxhp(t.m)}
  z.eyes=[0,2,3,4];T[2].polarity=1;
  await act(g,T[2],{act:'jyFlip'},{act:'jyFlip'},{act:'jyCut3',target:-1},{act:'jyCut3',target:1});
  same(z.eyes,[0]);eq(z.counts.转相,1);eq(z.counts.破阵眼,1);eq(T[2].polarity,0);
  f.hp=0;await g.fallen(f,{by:T[1]});eq(z.phase,2);eq(f.hp,f.max);eq(z.eyes.length,6);
  for(const i of [1,2,0])await act(g,T[0],{act:'jyCut3',target:i});
  eq(f.hp,0);eq(z.counts.棋尽,1);eq(z.eyes.length,0)
 }
 {
  const [g,B,T,[a,b],z]=arena(4);
  eq(jyTarget2(a),false);assert(jyTarget2(b));eq(B.garden2.hp,B.garden2.max);
  const far=T.find(t=>!g.jyNear2(t)),near=T.find(t=>g.jyNear2(t));assert(far&&near);
  const reduced=g.jyRatio2(b,far,{});assert(reduced<=.25);
  for(let i=0;i<5&&B.garden2.hp;i++)await act(g,near,{act:'jySmash'});
  eq(z.counts.击破古雕伥,1);eq(z.barrier,0);eq(B.garden2.hp,0);eq(B.garden2.bounty,0);assert(jyTarget2(a));
  for(const t of T){eq(t.j3.bless,2);assert(t.sh>0)}assert(g.jyRatio2(b,far,{})>=reduced*4);
  await act(g,near,{act:'guard'});eq(near.j3.bless,1);await act(g,near,{act:'guard'});eq(near.j3.bless,0);
  await runEnemy(g,a);eq(z.barrier,1);eq(z.rebuilt,1);eq(z.counts.布设古雕伥,1);
  await runEnemy(g,a);eq(z.charge,1);eq(jyTarget2(a),true);
  const raw=a.atk;await runEnemy(g,a);eq(z.charge,0);eq(z.barrier,0);eq(B.garden2.hp,0);assert(a.atk>raw);
  const speed=a.j2.speed;b.hp=0;await g.fallen(b,{by:T[0]});
  eq(a.j3.rage,1);assert(a.j2.speed>speed);eq(z.counts.兼爱,1);
  const [h,C,U,[x,y]]=arena(4);x.hp=0;await h.fallen(x,{by:U[2]});eq(y.j3.rage,1);eq(C.final3.counts.激怒,1)
 }

 {
  const [g,B,T,F,z]=arena(5);
  const [shell,body]=F,t=T[0];eq(jyTarget2(shell),false);same(g.live(),[body]);
  await g.hit(t,shell,1,{n:3,k:3});eq(shell.hp,shell.max);
  body.hp=0;await g.fallen(body,{by:t});eq(jyTarget2(shell),true);
  const rolls=[];for(let i=0;i<40;i++)rolls.push(await g.jyFront3(shell,t,{}));
  assert(rolls.some(Boolean)&&!rolls.every(Boolean));eq(z.counts.暴武,rolls.filter(Boolean).length);
  await act(g,t,{act:'guard'});assert(jyGuard3(t));
  const rng=g.R.get();eq(await g.jyFront3(shell,t,{}),false);eq(g.R.get(),rng);
  await runEnemy(g,shell);await runEnemy(g,shell);eq(z.counts.醉生,1);eq(z.counts.溯律,1);assert(z.counts.敛傲);
  await runEnemy(g,shell);eq(jyBodies3(B),1);eq(jyTarget2(shell),false);
  F[1].hp=0;await g.fallen(F[1],{by:T[0]});shell.hp=0;await g.fallen(shell,{by:T[1]});
  eq(z.phase,2);eq(B.foes,F);same(F.map(f=>f.k),['jyDragon','jyBody','jyBody','jyFire']);
  const [dragon,b1,b2,fire]=F;
  eq(g.jyRatio2(dragon,t,{}),.25);eq(g.jyRatio2(dragon,t,{tr:1}),1);
  verify(g,fire.j3,'heat',fire.j3.heat+1,'愠怒热量');
  const at=dragon.t;
  b1.hp=0;await g.fallen(b1,{by:t});eq(g.jyRatio2(dragon,t,{}),.5);assert(dragon.t>at);
  b2.hp=0;await g.fallen(b2,{by:t});eq(g.jyRatio2(dragon,t,{}),1);
  await runEnemy(g,fire);eq(z.counts.愠怒爆裂,1);eq(fire.hp,0);assert(T.some(o=>o.s.burn>0));
  await runEnemy(g,dragon);const orb=jyActor3(B,'jyFire');assert(orb&&orb!==fire);
  orb.hp=0;await g.fallen(orb,{by:t});eq(z.counts.击破愠怒,1);eq(z.counts.愠怒爆裂,1);
  dragon.hp=Math.floor(dragon.max*.69);await g.jyAfter3(dragon,1,{by:t});eq(jyBodies3(B),1);
  dragon.hp=Math.floor(dragon.max*.39);await g.jyAfter3(dragon,1,{by:t});eq(jyBodies3(B),2);
  await runEnemy(g,dragon);await runEnemy(g,dragon);eq(z.counts.织牢,1);eq(B.foes.length,4);
  dragon.hp=0;await g.fallen(dragon,{by:t});eq(g.live().length,0);assert(B.foes.every(f=>f.hp===0))
 }
}
(async()=>{
 await routes();await skills();
 console.log('PASS　信物、路线与技能对账 '+changed.size+' 项', [...changed].join('/'));
 console.log('PASS　分支与战术', [...asked].join('/'),[...events].join('/'))
})().catch(e=>{console.error(e);process.exitCode=1});
