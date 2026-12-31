/* Node 24。用临时隔离库、回环端口和四个独立席位跑完整流程。 */
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn,execFileSync}=require('node:child_process');
const {randomBytes}=require('node:crypto');
const {once}=require('node:events');
require('../src/_load')('WorkshopRules,OPS,Game');
const R=WorkshopRules,bin=path.resolve(__dirname,'../server/workshop.cjs');
let port=0,proc,build;
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'terra-w2-'));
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
const identity=w=>({id:w.id,rev:w.rev});
async function smoke(){
 const docs=R.samples();
 assert.equal(R.verify(docs[0]).chapters[0].events[0].private.length>0,true);
 const answer=(r,v)=>r.play({t:'answer',n:r.prompt.n,hash:r.prompt.hash,v},r.prompt.by);
 const brain=r=>{const {m,...d}=r.detail,seed=r.g.R.get();try{return r.g.brain[r.prompt.n](m,d)}finally{r.g.R.set(seed)}};
 for(const doc of docs){
  const run=await R.Run.restore(doc,{seed:7131,mode:'solo',all:true});
  assert(run.g instanceof Game);assert.equal(run.g.mapId,'workshop');
  for(const name of ['run','march','town','battle','reach','advanceClock','hash','denRun','crew','use'])assert.equal(run.g[name],Game.prototype[name],name);
  for(let i=0;!run.end&&i<90;i++){
   const n=run.prompt.n,v=brain(run);
   await answer(run,v);
   if(i===6){const copy=await R.Run.restore(doc,run.cfg,run.tape);assert.deepEqual(copy.view(),run.view())}
  }
  const copy=await R.Run.restore(doc,run.cfg,run.tape);
  assert.equal(copy.g.signature(),run.g.signature());assert.equal(copy.g.hash(),run.g.hash());
  console.log('PASS 原版开局与逐步冷重放',doc.title,run.seq,run.end||'进行中',run.g.hash())
 }
 for(const k of Object.keys(R.themes))for(const n of [7,11,15,21,31])R.verify(R.template(k,n));
 for(const [w,h] of [[60,60],[100,80],[83,126]]){
  const a=R.template('ridge',w,190,h);assert.deepEqual(R.template('ridge',w,190,h),a);
  const run=await R.Run.restore(a,{seed:81});assert.equal(run.g.map.cells.length,w*h);assert(run.g.land.sea.length>0)
 }
 const cut=R.clone(docs[0]),head=cut.chapters[0],old=head.start;
 head.goals.push({k:'visit',at:old+1});R.resize(head,head.w+10,head.h+8,4,4);
 assert.equal(head.events[0].at,head.start+1);assert.equal(head.goals.at(-1).at,head.events[0].at);R.verify(cut);
 const d=R.template('blank',7),c=d.chapters[0];
 c.cells[c.end].b='water';assert.throws(()=>R.verify(d),/终点/);
 c.cells[c.end].road=true;
 const e=R.fresh(c.start,'intro');c.events.push(e);e.choices[0].ok.to='gone';assert.throws(()=>R.verify(d),/事件牌/);
 e.choices=[R.choice({name:'取出装备',ok:{k:'gear',key:R.gear[0]}})];
 const g=await R.Run.restore(d,{mode:'solo'});await answer(g,{i:0});assert(g.g.owned(R.gear[0]));
 if(!g.g.team[0].bag.includes(R.gear[0]))await g.play({t:'op',v:{t:'equip',m:0,g:g.g.team[0].bag[0]}},0);
 await g.play({t:'op',v:{t:'equip',m:0,g:R.gear[0]}},0);
 console.log('PASS 扩边坐标、种子大陆、45 组模板、不可达终点、悬空分支、穿戴');
 const hosted=R.clone(docs[0]);hosted.chapters.push(R.clone(docs[1].chapters[0]));
 const stage=await R.Run.restore(hosted,{mode:'free',dual:true,seats:[0],seed:48});
 assert.equal(stage.prompt.n,'plan');
 await stage.play({t:'dm',op:'next'},0);
 assert.equal(stage.g.mq.s,1);assert.equal(stage.g.c.name,hosted.chapters[1].name);
 const replayed=await R.Run.restore(hosted,stage.cfg,stage.tape);assert.deepEqual(replayed.prompt,stage.prompt);
 await stage.play({t:'dm',op:'next'},0);assert.equal(stage.end,'win');
 console.log('PASS 自由主持主动换幕、第二幕冷重放与收团');
 const game=await R.Run.restore(docs[0],{all:true,seed:444});
 await answer(game,{act:'town'});assert.equal(game.prompt.n,'town');assert(game.detail.x.stock.length&&game.detail.x.jobs.length);
 await answer(game,{act:'leave'});assert.equal(game.prompt.n,'plan');
 const town=game.g.rides(game.g.team[0])[0];assert(town);assert(game.g.railPath(old,town.i).length>=3);
 const beach=R.template('grass',16,145,10),cc=beach.chapters[0];cc.cells[cc.start].p='port';
 const cave=cc.start-cc.w;Object.assign(cc.cells[cave],{b:'water',p:'cave',road:false});
 const games=await R.Run.restore(beach,{all:true,seed:333});assert(games.g.land.port.get(cc.start).includes(cave));
 assert(games.g.map.cells[cave].x.rm.length>3);assert(games.g.map.dens.length>0);
 await games.g.board(games.g.team[0],cave);assert(games.g.team.every(o=>o.cell===cave));assert(games.g.boat);
 console.log('PASS 城镇、商店、委托、专列、多房间地牢、港口与登船');
 const raid=R.template('grass',12,88,8),c1=raid.chapters[0],enemy=c1.start+1;
 Object.assign(c1.cells[enemy],{p:'foe',foes:['slime']});
 const battle=await R.Run.restore(raid,{mode:'coop',seats:[0,1,2],seed:28});await answer(battle,{act:'roll',focus:1});
 assert.equal(battle.prompt.n,'dest');assert(battle.detail.steps>0);await answer(battle,enemy);
 assert.equal(battle.prompt.n,'meet');assert.equal(battle.detail.who.length,3);
 await answer(battle,{act:'fight'});assert.equal(battle.prompt.n,'combat');assert.equal(battle.g.B.team.length,3);assert.equal(battle.g.B.foes[0].k,'slime');
 const replay=await R.Run.restore(raid,battle.cfg,battle.tape);assert.equal(battle.g.signature(),replay.g.signature());
 console.log('PASS 掷步、专注、接敌、三人邻格支援、原生战斗、战斗中冷重放');
 await start();
 const doc=docs[0],w=await api(3,'publish',{doc});
 assert.equal(w.status,'code');assert.deepEqual((await api(0,'list')).public,[]);
 const pub=await api(3,'publish',{doc,id:w.id,public:true});
 assert.equal(pub.status,'pending');assert.equal(pub.rev,2);assert.equal((await api(2,'list')).public.length,0);
 assert.equal(JSON.parse(cli('--review')).queue.length,1);
 assert.equal(JSON.parse(cli('--read',pub.id,2)).title,doc.title);
 cli('--approve',pub.id,2);assert.equal((await api(1,'list')).public[0].rev,2);
 const third=await api(3,'publish',{doc:{...doc,title:'新版本',copy:false},id:w.id,public:true});
 assert.equal((await api(1,'list')).public[0].rev,2);assert.equal((await api(0,'get',identity(third))).doc.chapters[0].events.length,0);
 cli('--reject',pub.id,3);
 const other=await api(0,'get',identity(w));assert.equal(other.doc.chapters[0].notes,'');assert.equal(other.doc.chapters[0].events[0].private,'');
 await api(2,'report',{...identity(pub),reason:'试验举报'});assert.equal(JSON.parse(cli('--review')).reports.length,1);
 console.log('PASS 分享码、审核、拒绝、版本锁定、隐私与举报');
 let r=await api(3,'create',{...identity(w),mode:'guided',nick:'带团人'}),code=r.code;
 assert.equal(r.dm,3);assert.equal(r.host,3);assert.equal(r.rev,1);
 for(let i=0;i<3;i++){
  r=await api(i,'join',{code,nick:'队员'+i,k:R.units[i]});assert.equal(r.me,i);
  await api(i,'ready',{code,ready:true})
 }
 r=await api(3,'start',{code});assert(r.game.doc.chapters[0].notes);assert.equal(r.members.filter(Boolean).length,4);
 const poll=i=>api(i,'poll',{code}),act=async(i,a)=>r=await api(i,'act',{code,a,seq:r.game.seq}),control=(op,d)=>act(r.dm,{t:'dm',op,...d});
 const startPos=r.game.doc.chapters[0].start;
 const respond=v=>act(r.game.prompt.by,{t:'answer',n:r.game.prompt.n,hash:r.game.prompt.hash,v});
 await api(3,'withdraw',{...identity(w)});await assert.rejects(api(0,'get',identity(w)),/下架/);
 await api(3,'pause',{code,on:true});assert((await poll(0)).paused);await api(3,'pause',{code,on:false});
 await api(0,'say',{code,text:'准备好了'});assert.equal((await poll(3)).messages.at(-1)[1],'准备好了');
 await control('weather',{key:'rain'});await control('focus',{at:1});await control('reveal',{at:7,area:true});
 await control('fog',{at:7});
 const at=doc.chapters[0].cells.findIndex((q,i)=>R.pass(q)&&!q.p&&i!==startPos);
 await control('foe',{at,key:'slime'});
 await control('gift',{target:0,key:'med'});await control('test',{target:0,key:'str'});
 assert.equal(r.game.prompt.n,'event');await respond({i:0,focus:0});assert.equal(r.game.prompt.n,'plan');
 await control('tell',{text:'测试通知'});await control('line',{text:'插入播报'});
 await respond({act:'roll',focus:0});assert.equal(r.game.prompt.n,'dest');
 await respond(startPos+1);assert.equal(r.game.prompt.n,'event');
 for(let i=0;i<3;i++){assert.equal(r.game.prompt.by,i);await respond({i:1,focus:0})}
 const pre=await poll(3);assert(pre.game.doc.chapters[0].events[0].private);
 for(let i=0;i<3;i++){
  const v=(await poll(i)).game;assert(!v.doc.chapters[0].notes);assert(!v.doc.chapters[0].events[0].private);assert.deepEqual(v.prompt,pre.game.prompt)
 }
 await stop();await start();assert.deepEqual((await poll(3)).game,pre.game);
 assert.equal((await api(1,'join',{code})).me,1);
 const resumed=await R.Run.restore(doc,pre.game.cfg,pre.game.tape);assert.equal(resumed.g.map.cells[at].x.t,'foe');assert.equal(resumed.g.narration,'插入播报');
 console.log('PASS 独立团长 + 3 队员、席位私注、投票、控场、断点冷重放',pre.game.prompt.hash);
 for(const mode of ['solo','coop','free','guided']){
  r=await api(0,'create',{doc,mode,dual:true,k:'typhon'});code=r.code;
  assert.equal(r.dm,['free','guided'].includes(mode)?0:-1);
  r=await api(0,'start',{code});assert.equal(r.game.prompt.n,'plan');
  if(mode==='free')await control('card',{key:'cellar'});
  else{await respond({act:'roll',focus:0});await respond(startPos+1)}
  assert.equal(r.game.prompt.n,'event');console.log('PASS',mode,'主持席',r.dm)
 }
}
smoke().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await stop();fs.rmSync(dir,{recursive:true,force:true})});

