const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../src/_load')('Game,GEAR,SUBS,OPS,FOES,RULE,LOOKN,lookOk,looksFor,skins22');
const un=['near16','thief16','relief17','crew17','vote17','supply20','support21','operative9','pyro22'];
function make(id='ifrit',level=1,w=null){
 const g=new Game({seed:3,hard:1,team:[id,'chen','hsguma'],me:0,un:[...un],ui:{ask:async()=>{},ev:async()=>{}}});
 const m=g.team[0];if(w)m.eq.w=w;for(const u of g.team){u.lv=level;u._s=null;u.hp=g.maxhp(u)}
 return g
}

const fmt=x=>Number(x.toFixed(2));
function setup(g,count,foe='slime',pre=0){
 const team=g.team.map(m=>g.unit(m)),t=team[0],foes=Array.from({length:count},(_,i)=>g.mkFoe(foe,i,1,1));
 for(const f of foes){f.t=130+f.i;f.s.burn=pre;if(pre)f.s.by=t}
 const m=t.m;t.t=100;t.sp=5;m.dmg=0;m.san=3;const B=g.B={team,foes,round:2,cur:t,now:100,lv:m.lv};
 return {t,m,foes,B}
}
function mvOf(g,m,i){return i==='sk'?SUBS[m.d.sub].skill:g.moves(m)[i]}
async function run(g,i,count,foe,k,crit=0,pre=0,mode='base'){
 const {t,m,foes,B}=setup(g,count,foe,pre);
 const mv=mvOf(g,m,i),ev=[];
 g.ask=async()=>({act:i==='sk'?'skill':'mv',target:0,i:i==='sk'?0:i});
 g.rollAids=()=>({});g.roll=(p,n)=>g.sum({l:Array.from({length:n},(_,j)=>+(j<k)),p,n});
 g.critChance=()=>crit?100:0;
 g.ev=async(n,d)=>{if(n==='cast')assert.equal(d.q.k,k);if(n==='hurt')ev.push([d.u.i,d.d,d.burn?'火':'直'])};
 await g.opAct(B,t);
 const direct=m.dmg,left=foes.map(f=>f.s.burn),taken=foes.map(f=>f.max-f.hp),parts=ev.slice();
 for(const f of foes)if(f.hp>0)await g.tick(f);
 const total=m.dmg;
 assert.equal(direct,taken.reduce((a,b)=>a+b,0));
 return {direct,total,left,taken,parts}
}
async function mean(g,i,count,foe){
 const {t,m}=setup(g,count,foe),mv=mvOf(g,m,i),p=g.moveChance(t,i==='sk'?m.d.main:g.kind(m).at,mv);
 delete g.rollAids;const odds=g.rollOdds14(t,mv,p,0,false),cc=Game.prototype.critChance.call(g,m,0)/100;
 let direct=0,total=0,zero=0;
 for(let k=0;k<=mv.s;k++){
  for(const crit of k===mv.s?[0,1]:[0]){
   const wt=odds.q[k]*(k!==mv.s?1:crit?cc:1-cc);
   if(!wt)continue;
   const r=await run(g,i,count,foe,k,crit);
   direct+=wt*r.direct;total+=wt*r.total;if(!r.direct)zero+=wt
  }
 }
 return {name:i==='sk'?m.d.sk:mv.n,p,perf:fmt(100*odds.all),direct:fmt(direct),tick:fmt(total),zero:fmt(zero*100)}
}
async function summary(g,foes,which=[0,1,'sk']){
 for(const foe of foes){
  const f=g.mkFoe(foe,0,1,1);
  const entries=[];
  for(const i of which){
   const vals=[];let info;
   for(const n of [1,2,3]){info=await mean(g,i,n,foe);vals.push(info.direct+'/'+info.tick)}
   entries.push(info.name+' '+vals.join(' ')+' 零直伤'+info.zero+'%')
  }
  console.log(f.cn,'法抗',f.res,entries.join(' | '));
 }
}

async function focus22(){
 const now=make(),old=make(),other=make('mlyss',1,'g5_fight_18');
 old.un=old.un.filter(x=>x!=='pyro22');
 for(const [a,b,c] of [[1,4,4],[2,5,4],[3,5,4]]){
  for(const [g,amount] of [[now,b],[old,c],[other,c]]){
   const {m,t,foes}=setup(g,a);
   const v=g.moves(m)[1];assert.equal(v.dmg,amount);assert.equal(g.moves(m)[0].dmg,8);
   const pred=foes.map(f=>g.forecast14(t,f,v,4,0));
   const r=await run(g,1,a,'slime',4);
   assert.deepEqual(r.taken,pred);
   if(a>1){for(let i=1;i<a;i++)g.B.foes[i].hp=0;assert.equal(g.moves(m)[1].dmg,4)}
  }
  const d=await mean(now,1,a,'slime'),s=await mean(old,1,a,'slime');
  console.log('落火',a,'只，直伤与首跳',s.direct,s.tick,'→',d.direct,d.tick)
 }
 for(const i of [0,1,'sk'])for(const k of [0,1,2,3,4])for(const pre of [0,3]){
  assert.deepEqual(await run(now,i,1,'slime',k,0,pre),await run(old,i,1,'slime',k,0,pre));
  if(i===0||i==='sk'&&(!pre||k!==4))assert.deepEqual(await run(now,i,3,'slime',k,0,pre),await run(old,i,3,'slime',k,0,pre))
 }
 for(const i of [1,'sk']){
  const proc=r=>r.parts.filter(x=>x[2]==='火').map(x=>x[0]);
  assert.deepEqual(proc(await run(now,i,3,'slime',4,0,3)),[0,1,2]);
  assert.deepEqual(proc(await run(old,i,3,'slime',4,0,3)),[0]);
  assert.deepEqual(proc(await run(now,i,3,'slime',4,0,0)),[]);
  assert.deepEqual(proc(await run(now,i,3,'slime',3,0,3)),[])
 }
 const {t,m,foes,B}=setup(now,3,'slime',3);foes[0].s.burn=0;foes[2].hp=1;
 const events=[];now.ev=async(n,d)=>{if(n==='hurt'&&d.burn)events.push(d.u.i)};
 now.ask=async()=>({act:'mv',i:1,target:0});now.roll=(p,n)=>now.sum({l:[1,1,1,1],n,p});
 await now.opAct(B,t);assert.deepEqual(events,[1]);
 const v=setup(now,3,'slime',3);const ctx={f:v.foes[0]};
 await now.hook(v.t,'cast',{all:true},ctx);
 for(const i of [1,1,1])await now.hook(v.t,'hit',v.foes[i],{...ctx,all:true,multi:true},1);
 await now.hook(v.t,'hit',v.foes[2],{...ctx,chase:true},1);
 events.length=0;await now.hook(v.t,'act',ctx);
 assert.deepEqual(events,[1]);
 const x=setup(now,3);x.m.plus.wander9=1;assert.equal(now.moves(x.m)[1].dmg,4);
 console.log('PASS PYRO22 单敌、其他职业、原有灼燃、刚点燃、击倒、多段、追击、预览和旧局')
}
function wardrobe(){
 assert.equal(Object.keys(LOOKN).length,986);assert.equal(skins22.size,982);
 const a=[...skins22.entries()];assert.equal(a.filter(([id,v])=>v.costume).length,539);
 assert.equal(a.filter(([id,v])=>v.title).length,539);
 for(const [id,v] of a){
  assert.match(id,/^char_\d{1,4}_[a-z0-9]{1,24}$/);
  assert.equal(lookOk('ifrit',id)||OPS.ifrit.id,id)
 }
 const id=a.find(x=>x[1].title==='残余')[0],team=['ifrit','typhon','chen'];
 assert.deepEqual(looksFor(team,[id,id,null]),[id,null,null]);
 assert.equal(lookOk('ifrit','__proto__'),null);
 console.log('PASS LOOK22 986 套、房间 ID、重选与重复检查')
}
const prev=un.filter(n=>n!=='pyro22'),fresh=[...un];
function game22(opt,Engine=Game){
 return new Engine({team:['ifrit','typhon','chen'],seed:3,me:0,hard:1,ui:{ask:async()=>({auto:true}),ev:async()=>{}},...opt})
}
function previous(){
 if(!process.argv[2])return null;
 const root=path.resolve(process.argv[2]);
 const list='rule data more cls ftk looks story world sim sim2 brain weapons9 armor13 atlas9 tactics14'.split(' ');
 return new Function('TERRA',list.map(n=>fs.readFileSync(path.join(root,n+'.js'),'utf8').replace(/\nif\(typeof module.*/,'')).join('\n')+';return Game;')(global.TERRA)
}
async function replay(Engine,un,me,seed){
 const g=game22({un,seed,me,hum:[0,1],host:0},Engine),acts=[],answer=g.ask.bind(g);
 g.ask=async(m,what,d)=>{const output=await answer(m,what,d);acts.push([m.i,what,g.hash(),g.R.get(),JSON.stringify(output)]);return output};
 const result=await g.run();return {result,acts,hash:g.hash(),end:g.team.map(m=>[m.eq.w,m.coin,m.hp,m.dmg,m.kills,m.bag.join(',')])}
}
(async()=>{
 wardrobe();await focus22();
 const old=previous();
 for(const seed of [15838,31676,47514]){
  if(old)assert.deepEqual(await replay(Game,prev,1,seed),await replay(old,prev,0,seed),'旧规则变化 '+seed);
  assert.deepEqual(await replay(Game,fresh,0,seed),await replay(Game,fresh,1,seed),'多端不一致 '+seed)
 }
 console.log('PASS PYRO22 同队两端、旧局逐步回放',old?'含原版逐步比对':'')
})().catch(e=>{console.error(e.stack.slice(0,1300));process.exitCode=1})
