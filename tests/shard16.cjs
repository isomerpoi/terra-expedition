/* 器伥碎落的站位：在场的不挪动，活着的不同格，小物件都在画面里。 */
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

let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const person=(foe,i,prop)=>({foe,cn:prop?'碎件':foe?'器伥'+i:'友'+i,k:foe?'jx7':'t'+i,hp:3,max:3,i,d:{},j5:foe?{...(prop!==undefined?{prop8:1,from8:prop}:{})}:undefined,a:{k:1,fly:0,hU:1.4}});
let boards=0,drops=0,tight=9,far=0,moved=0;
for(const [w,h] of [[1440,810],[1194,687],[844,369],[390,740],[820,1100],[2560,1440]])for(const line of [true,false])for(let n=1;n<=4;n++)for(let m=1;m<=4;m++)for(let run=0;run<6;run++){
 ctx.set(w,h,line);
 const F=map2.fight={q:{b:'grass'},boss:0,elite:run%2,foes:Array.from({length:m},(_,i)=>person(true,i)),team:Array.from({length:n},(_,i)=>person(false,i))};
 map2.formation15=null;A.place(F,true);ctx.refitBattle();
 for(let step=0;step<14;step++){
  const live=F.foes.filter(f=>f.hp>0);if(!live.length)break;
  const u=live[Math.floor(rnd()*live.length)];u.hp=0;u.a.dead=false;
  if(!u.j5.prop8){
   const homes=F.foes.filter(f=>f.hp>0).map(f=>[f,String(f.home)]);
   const k=Math.min(1+Math.floor(rnd()*4),Math.max(1,5-homes.length));
   const first=F.foes.length;
   for(let i=0;i<k;i++){const f=person(true,first+i,u.i);f.a=null;F.foes.push(f)}
   A.place(F,false);
   for(const f of F.foes)if(!f.a){const q=A.cell(ctx.board(),map2.SF[f.i]);f.a={k:1.12,fly:0,hU:.8,z:.3};f.home=[(q.c+.5*(q.r&1))*Math.sqrt(3),q.r*1.5];drops++}
   for(const [f,v] of homes)assert.equal(String(f.home),v,'在场单位被挪动');
   far=Math.max(far,...F.foes.slice(first).map(f=>Math.hypot(f.home[0]-u.home[0],f.home[1]-u.home[1])));if(String(F.foes[first].home)!==String(u.home))moved++
  }
  const now=F.foes.filter(f=>f.hp>0);
  assert(now.length<=5);assert.equal(new Set(now.map(f=>String(f.home))).size,now.length,'同格');
  for(const a of now)for(const b of now)if(a!==b)tight=Math.min(tight,Math.hypot(a.home[0]-b.home[0],a.home[1]-b.home[1]));
  ctx.refitBattle();
  if(run===5){A.place(F,true);assert.equal(new Set(now.map(f=>String(f.home))).size,now.length,'重排后同格')}
  for(const f of now){const [x,y]=pr(f.home[0],f.home[1],.3);assert(x>4&&x<w-4&&y>20&&y<h,'出画面 '+[w,h,x|0,y|0])}
  boards++
 }
}
assert(tight>1.7,'最近间距 '+tight);
console.log('PASS 碎件站位',boards,'局面',drops,'件 不在原主脚下',moved,'次 离原主最远',far.toFixed(1),'最近间距',tight.toFixed(2));
