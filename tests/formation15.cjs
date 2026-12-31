/* 复用正式生成战场的函数、镜头、布阵、真实推条和行动预告。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=path.resolve(process.env.BASE||'src'),read=k=>fs.readFileSync(path.join(src,k+'.js'),'utf8');
require(path.join(src,'_load'))('Game,RT');
const part=(file,from,to)=>{
 const s=read(file),a=s.indexOf(from),b=s.indexOf(to,a);
 assert(a>=0&&b>a);return s.slice(a,b);
};
const ctx=Function([
 'let arena,maskD=false,dirty=false,lblD=false,vw=1366,vh=768,L=true,B,scene="arena";',
 'const map2={},cam={},stage={},document={scrollingElement:{}},camTo=()=>{},onCam=()=>{};',
 'const W=Math.sqrt(3),HH=1.5,ROWS=140,FOV=Math.tan(13.5*Math.PI/180),U=1.72/400,port=()=>vw<vh*.86;',
 'const h2=()=>0,LMScene={rim:b=>b},G={on:()=>L},hFull=q=>.3,steps=[];',
 'const tween=(ms,f)=>{steps.push(f);f(.5);f(1);return Promise.resolve()};',
 part('stage','function basis()','const ground='),
 part('stage','const cx=q',';')+';',
 part('stage','function makeArena(','/* ---------- 小人'),
 read('formation15'),
 part('play','function arenaLens(','Object.assign(EV,'),
 'return {cam,map2,stage,steps,pr,basis,document,A:Formation15,B:arenaLens,restoreBattleView15,refitBattle,set:(w,h,l)=>{vw=w;vh=h;L=l},board:()=>arena}'
].join('\n'))();
const {A,map2,steps,cam,pr}=ctx;
function person(foe,i){
 return {foe,cn:foe?'萨卡兹穿刺手':'友'+i,k:foe?'dlancer':'t'+i,hp:55,i,a:{k:1,fly:0,hU:1.63}}
}
function battle(n,m,boss,elite){
 map2.fight={q:{b:'grass'},boss,elite,foes:Array.from({length:m},(_,i)=>person(true,i)),team:Array.from({length:n},(_,i)=>person(false,i))};
 return map2.fight
}
let layout=0,charged=0,restored=0,shifts=0;
const verify=u=>assert.deepEqual([u.a.x,u.a.y,u.a.dx,u.a.back],[...u.home,0,0]);
async function formations(){
 for(const [w,h] of [[1366,768],[2560,1440],[844,390],[720,540],[390,844],[320,568],[768,1024],[1280,900]]){
  const P=w<h*.86;
  for(const line of [true,false])for(const flags of [[false,false],[false,true],[true,false]])for(let n=1;n<=4;n++)for(let m=1;m<=6;m++){
   ctx.set(w,h,line);const F=battle(n,m,...flags);A.place(F,true);ctx.refitBattle();
   const all=[...F.foes,...F.team],board=ctx.board();
   const seats=[...map2.SF.slice(0,m),...map2.SA];
   assert.equal(new Set(seats.map(String)).size,n+m);
   assert.equal(new Set(all.map(u=>String(u.home))).size,n+m);
   assert.equal(new Set(board.map(q=>q.i)).size,board.length);
   for(const [j,u] of all.entries()){
    const q=A.cell(board,seats[j]);assert(q.keep&&q.arena);
    assert.deepEqual([(q.c+.5*(q.r&1))*Math.sqrt(3),1.5*q.r],u.home);
    assert.equal(!!u.foe,P?u.home[1]<7.5:u.home[0]>13.86);
    assert.equal(A.label(u,F),u.foe&&m>1?String(j+1):'');
    verify(u);
    const [px,py]=pr(...u.home,u.a.z);
    assert(px>0&&py>0&&px<w&&py<h,'outside '+[w,h,u.home,px,py]);
    const opponent=(u.foe?F.team:F.foes)[0],i=P?1:0;
    const run=A.approach(u,opponent.a,false,115);await run.forward;
    const at=P?u.a.y:u.a.x+u.a.dx,side=(P?-1:1)*(u.foe?1:-1);
    for(const v of (u.foe?F.team:F.foes))assert((at-v.home[i])*side>=1.3,'charge overrun');
    await run.returnIn(190);verify(u);charged++
   }
   // 复苏和转屏时旧冲刺的回调不得污染新站位。
   const shot=F.foes[0],rush=A.approach(shot,F.team[0].a,true,180),old=steps.at(-1);
   ctx.set(h,w,line);ctx.refitBattle();old(.8);await rush.returnIn(150);all.forEach(verify);
   const expected=ctx.B(F);Object.assign(cam,{x:-22,y:50,k:.25,z:-3,tilt:1.4});
   ctx.stage.scrollTop=27;ctx.document.scrollingElement.scrollLeft=18;
   ctx.restoreBattleView15(F);
   assert.deepEqual(cam,expected);assert.equal(ctx.stage.scrollTop,0);assert.equal(ctx.document.scrollingElement.scrollLeft,0);
   restored++;steps.length=0;layout++;
  }
 }
 ctx.set(1366,768,true);const F=battle(3,4,false,false);A.place(F,true);
 // 固定复现原第 1、4 名同名敌人被放到左边首格的问题。
 assert.deepEqual(map2.SF,[[4,9],[6,10],[4,11],[6,12]]);
 for(const [r,c] of [[3,11],[7,11]])assert(!ctx.board().some(q=>q.r===r&&q.c===c));
 assert.throws(()=>A.cell(ctx.board(),[3,11]),/战斗格/);
 const boss=battle(4,1,true,false);A.place(boss,true);
 const chief=[...boss.foes[0].home];boss.foes.push(person(true,1),person(true,2));A.place(boss);
 assert.deepEqual(boss.foes[0].home,chief);
 assert.equal(new Set(map2.SF.map(String)).size,4);
 const a=boss.team[1],b=boss.team[3],run=A.move(a,b.a.x+.55,b.a.y,120);
 await run.forward;const run2=A.move(a,b.a.x-.55,b.a.y,100);await run.returnIn(190);assert(a.a.back);
 await run2.returnIn(200);verify(a);
}
async function timeline(){
 const g=Object.create(Game.prototype);g.gap=u=>u.interval;
 for(const current of [0,1,2,3,4])for(const target of [0,1,2,3,4])for(const v of [-900,-78,-10,0,10,44,122,900]){
  const all=[person(false,0),person(false,1),person(true,0),person(true,1),person(true,2)];
  const cur=all[current],unit=all[target],now=RT-4;
  g.B={team:all.slice(0,2),foes:all.slice(2),cur,now};
  all.forEach((u,i)=>{u.interval=[13,38,89,55,111][i];u.t=now+[15,55,19,45,45][i]});cur.t=now;
  const base=unit===cur?now+unit.interval:unit.t,before=g.soon(9),times=all.map(u=>u.t);
  let event;g.ev=async(k,d)=>{assert.equal(k,'push');event=d};
  await g.push(unit,v);
  const next=Math.max(now,base+v),delta=next-base;
  assert.equal(!!delta,!!event);if(event){assert.equal(event.v,delta);assert.equal(event.u,unit);assert.equal(event.cross,Math.floor(next/RT)-Math.floor(base/RT))}
  for(let i=0;i<all.length;i++)assert.equal(all[i].t,all[i]===unit&&cur!==unit?next:times[i]);
  assert.equal(cur.shift||0,cur===unit?delta:0);
  // 按实际交棒的时间和原数组稳定顺序独立重放，包含同速并列和连续出手。
  const future=all.map((u,i)=>({u,i,time:u===cur?Math.max(now,now+u.interval+(u.shift||0)):u.t})),first=[cur];
  while(first.length<9){future.sort((a,b)=>a.time-b.time||a.i-b.i);const e=future[0];first.push(e.u);e.time+=e.u.interval}
  const after=g.soon(9);for(let i=0;i<first.length;i++)assert.equal(after[i],first[i]);
  const pos=l=>l.slice(1).indexOf(unit)<0?9:l.slice(1).indexOf(unit)+1;
  assert.equal(A.position(after,unit,cur),pos(first)===9?'条外':String(pos(first)));
  assert(v>0?pos(after)>=pos(before):pos(after)<=pos(before));shifts++;
 }
 const [f0,f1]=g.B.foes;f0.hp=0;g.B.team[0].down=true;
 g.ev=()=>assert.fail('倒地或死亡不能被推条');
 await g.push(f0,28);await g.push(g.B.team[0],-55);
 assert(!g.soon(18).includes(f0)&&!g.soon(18).includes(g.B.team[0]));
 assert.equal(A.position(null,f1,g.B.cur),'条外');
}
(async()=>{await formations();await timeline();console.log('PASS',JSON.stringify({layout,charged,restored,shifts}))})().catch(e=>{console.error(e);process.exitCode=1});
