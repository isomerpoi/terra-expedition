/* Node 24。用临时隔离库、回环端口和四个独立席位跑完整流程。 */
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn,execFileSync}=require('node:child_process');
const {randomBytes}=require('node:crypto');
const {once}=require('node:events');
require('../src/_load')('WorkshopRules,OPS,Game,LAND,LAND_JIEYUAN,EVENTS,EVENTS_JIEYUAN,JY_FOES2,FOES');
const R=WorkshopRules,bin=path.resolve(__dirname,'../server/workshop.cjs');
let port=0,proc,build;
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'terra-w3-'));
const env=()=>({...process.env,WORKSHOP_PORT:String(port),WORKSHOP_BIND:'127.0.0.1',WORKSHOP_STORE:dir});
const cli=(...a)=>execFileSync(process.execPath,[bin,...a.map(String)],{env:env(),encoding:'utf8',windowsHide:true});
const keys=Array.from({length:4},()=>randomBytes(24).toString('hex'));
async function start(){
 proc=spawn(process.execPath,[bin],{env:env(),stdio:['ignore','pipe','inherit'],windowsHide:true});
 const [line]=await Promise.race([once(proc.stdout,'data'),once(proc,'exit').then(()=>[null])]);
 const m=String(line).match(/:(\d+)\s+([a-f0-9]+)/);
 assert(m,'工坊服务未启动');port=Number(m[1]);build=m[2]
}
async function stop(){if(proc&&proc.exitCode===null&&!proc.signalCode){const task=once(proc,'exit');proc.kill();await task}}
async function api(i,op,d={}){
 const r=await fetch('http://127.0.0.1:'+port+'/workshop',{method:'POST',headers:{'X-Atelier':keys[i],'Content-Type':'application/json'},body:JSON.stringify({op,build,...d})});
 const a=await r.json();if(a.err)throw Error(a.err);return a
}
// 两个入口都必须保留原版 Game 的完整行动、随机数和战役状态。
async function roll(id,seed,useDM){
 const doc=R.campaign(id),cfg=R.setup({mode:'guided',dual:true,seed,seats:[0,1],hard:1,team:['chen','hsguma','heidi']});
 const actions=[],events=[],ui={ev:async n=>events.push(n),ask:async()=>({auto:true})};
 const g=useDM?new R.Expedition({workshop:{doc,cfg},ui}):new Game({...cfg,me:0,un:[...cfg.un,...(id==='jieyuan'?['map_jieyuan','jy_actors2','jy_ends3','jy_maze5','jy_liuer','jy_gates6','jy_tough7','jy_foe8']:[])],ui});
 const base=g.hash(),ask=g.ask.bind(g);
 g.ask=async(m,n,d)=>{const v=await ask(m,n,d);actions.push([m.i,n,g.R.get(),g.hash(),JSON.stringify(v)]);return v};
 const end=await g.run();return {base,end,actions,events,hash:g.hash()}
}
async function atlas(id){
 const jy=id==='jieyuan',land=jy?LAND_JIEYUAN:LAND,doc=R.campaign(id),r=await R.Run.restore(doc,{mode:'guided',seed:12315,seats:[0,1,2]}),g=r.g;
 assert.equal(doc.chapters[0].cells.length,0);
 assert.equal(g.land,land);assert.equal(g.mapId,id);assert.equal(g.story.length,11);
 for(const flag of ['tale26','brew25',...(jy?['map_jieyuan','jy_actors2','jy_ends3','jy_maze5','jy_liuer','jy_gates6','jy_tough7','jy_foe8']:[])])assert(g.un.includes(flag));
 assert.deepEqual(R.deck(g).map(e=>e.id),(jy?EVENTS_JIEYUAN:EVENTS).map(e=>e.id));
 assert(R.roster(g).includes(jy?'jyYi':'deer'));assert.equal(R.roster(g).includes('jyPupil'),jy);
 // 同时经过浏览器草稿压缩与读取，确保内湖与地图外围不会在重开时变成航道。
 const source=fs.readFileSync(path.resolve(__dirname,'../src/workshop.js'),'utf8');
 const {pack,unpack}=Function(source.slice(source.indexOf('const unpack='),source.indexOf('const get='))+';return {pack,unpack}')();
 const paper=R.paper(id),stored=JSON.stringify(paper,pack),d=R.verify(JSON.parse(stored,unpack)),c=d.chapters[0];
 assert.equal(c.cells.filter(q=>q.blank).length,c.w*c.h-land.cells.length);
 assert.deepEqual(d,R.verify(paper));
 assert(!d.official);assert.equal(c.base,id);
 const check=()=>{
  const w=R.compile(c),loc=i=>{const q=land.cells[i];return q.r*c.w+q.c};
  for(const q of land.cells){
   const a=w.cells[loc(q.i)];assert.equal(a.b,q.b);assert.equal(a.go,q.go);assert.equal(a.sea||0,q.sea||0);
   assert.deepEqual(a.nb.slice().sort(),q.nb.map(loc).sort());assert.deepEqual([...(a.sn||[])].sort(),(q.sn||[]).map(loc).sort())
  }
  assert.equal(w.land.sea.length,land.sea.length);
  assert.equal(w.land.rail.length,land.rail.length);assert.equal(w.land.port.size,land.port.size);
  for(const [a,b,n] of land.rail)assert(w.land.rail.some(([x,y,d])=>loc(a)===x&&loc(b)===y&&n===d));
  for(const [i,a] of land.port)assert.deepEqual(w.land.port.get(loc(i)),a.map(loc));
  for(const p of land.paths||[]){const line=w.land.paths.find(t=>t.a===loc(p.a)&&t.b===loc(p.b));assert.equal(line.cable,!!p.cable);assert.deepEqual(line.p,p.p.map(loc))}
  for(const k of ['towns','docks','caves'])assert.deepEqual(w[k].slice().sort(),g.map[k].map(loc).sort());
  return w
 };
 const copy=check();
 const i=copy.cells.find(q=>q.go&&!q.x&&q.i!==c.start&&q.i!==c.end&&q.nb.some(j=>copy.cells[j].go)).i;
 c.cells[i].p='event';c.events.push(R.fresh(i,'story'));
 const play=await R.Run.restore(d,{mode:'solo'});assert.equal(play.g.mapId,'workshop');assert.equal(play.g.map.cells[i].x.e,'ws_story');
 R.resize(c,c.w+2,c.h+2,1,1);const ext=R.compile(R.verify(d).chapters[0]);
 assert.equal(ext.land.rail.length,land.rail.length);assert.equal(ext.cells[c.events[0].at].x.e,'ws_story');
 console.log('PASS',id,'地形、通行、海深、相邻、航路、城镇、码头、海蚀洞、轨道、扩边与自制奇遇',land.cells.length,land.sea.length,land.rail.length,land.port.size);
}
async function party(id){
 const doc=R.campaign(id),jy=id==='jieyuan';
 await assert.rejects(api(3,'publish',{doc}),/复制官方/);
 let r=await api(3,'create',{doc,mode:'guided'}),code=r.code;
 for(let i=0;i<3;i++){r=await api(i,'join',{code,k:R.units[i]});assert.equal(r.me,i);await api(i,'ready',{code,ready:true})}
 r=await api(3,'start',{code});assert.equal(r.dm,3);assert.equal(r.members.filter(Boolean).length,4);
 const poll=i=>api(i,'poll',{code}),act=async(i,a)=>r=await api(i,'act',{code,a,seq:r.game.seq}),control=(op,d)=>act(r.dm,{t:'dm',op,...d});
 const respond=v=>act(r.game.prompt.by,{t:'answer',n:r.game.prompt.n,hash:r.game.prompt.hash,v});
 const view=async()=>{const x=(await poll(3)).game;const copy=await R.Run.restore(doc,x.cfg,x.tape);assert.deepEqual(copy.prompt,x.prompt);return copy.g};
 const g=await view(),p=g.map.cells.filter(q=>q.go&&!q.x&&!g.team.some(m=>m.cell===q.i)).slice(0,7).map(q=>q.i),key=jy?'jyPupil':'slime';
 await assert.rejects(act(0,{t:'dm',op:'next'}),/团长/);
 await control('reveal',{at:p[6],area:true});await control('fog',{at:p[6]});
 await control('weather',{key:'rain'});await control('weather',{key:'night'});
 await control('focus',{at:p[0]});
 await control('foe',{key,rank:'pack',at:p[0]});await control('foe',{key,rank:'elite',at:p[1]});
 await control('foe',{key:jy?'jyYi':'deer',rank:'boss',at:p[2]});
 for(const [at,live] of [[p[3],null],[p[4],{title:'门外',story:'调查'.repeat(240),ok:'甲'.repeat(140),other:'折返',after:'乙'.repeat(140)}]]){
  await control('drop',{at,pool:!live,key:R.deck(g)[0].id,live})
 }
 await control('gear',{key:R.gear[0],target:2});await control('gift',{key:'med',target:0});
 await control('tell',{text:'哨音响起'});await control('test',{key:'str',target:2});
 assert.equal(r.game.prompt.n,'event');assert.equal(r.game.prompt.by,2);await respond({i:0,focus:0});
 await control('card',{live:{title:'前路',story:'沿驿站前行',vote:true}});
 for(let i=0;i<3;i++){assert.equal(r.game.prompt.n,'event');assert.equal(r.game.prompt.by,i);await respond({i:0,focus:0})}
 assert.equal(r.game.prompt.n,'plan');
 const h=await view(),q=i=>h.map.cells[p[i]];
 assert.equal(h.narration,'哨音响起');assert(h.night());assert(!q(6).seen);assert.equal(h.ping,p[0]);
 assert.deepEqual(q(0).x.foes,[key,key]);assert(q(1).x.elite);assert.equal(q(2).x.t,'boss');assert.equal(q(2).x.foes.length,jy?3:1);
 assert.equal(q(3).x.e,R.deck(g)[0].id);assert(h.events.some(e=>e.id===q(4).x.e&&e.t==='门外'));
 assert.equal(h.team[0].pk.med,(g.team[0].pk.med||0)+1);
 assert(h.team[2].bag.includes(R.gear[0]));
 await control('next');assert.equal((await view()).mq.s,1);
 await control('jump',{stage:10});const j=await view();assert.equal(j.mq.s,10);assert(j.map.cells[j.map.boss].go);
 await control('jump',{stage:2});assert.equal((await view()).mq.s,2);
 const saved=(await poll(3)).game;await stop();await start();assert.deepEqual((await poll(1)).game.prompt,saved.prompt);
 await view();
 for(const mode of ['guided','free']){
  r=await api(0,'create',{doc,mode,dual:true,k:'typhon'});code=r.code;r=await api(0,'start',{code});
  assert.equal(r.dm,0);assert.equal(r.game.prompt.n,'plan');
  await control('card',{key:R.deck(g)[0].id,pool:true});assert.equal(r.game.prompt.n,'event')
 }
 console.log('PASS',id,'四席、权限、地图控场、原生与即兴奇遇、检定投票、物资、跳转、重连、双模式房主兼任')
}
async function smoke(){
 let n=0;
 for(const id of ['terra','jieyuan']){
  await atlas(id);
  for(const seed of [7,11,29]){
   const a=await roll(id,seed,false),b=await roll(id,seed,true);
   assert.deepEqual(b,a);n+=b.actions.length;console.log(id,seed,b.actions.length,b.hash)
  }
 }
 console.log('PASS 原生对照，较普通局逐步一致',n);
 await start();for(const id of ['terra','jieyuan'])await party(id)
}
smoke().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await stop();fs.rmSync(dir,{recursive:true,force:true})});


