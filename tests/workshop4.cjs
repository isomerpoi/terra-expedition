/* Node 24。用临时隔离库、回环端口和六个队员席和一个主持席跑完整流程。 */
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn,execFileSync}=require('node:child_process');
const {randomBytes}=require('node:crypto');
const {once}=require('node:events');
require('../src/_load')('WorkshopRules,OPS,Game');
const R=WorkshopRules,bin=path.resolve(__dirname,'../server/workshop.cjs');
let port=0,proc,build;
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'terra-w6-'));
const env=()=>({...process.env,WORKSHOP_PORT:String(port),WORKSHOP_BIND:'127.0.0.1',WORKSHOP_STORE:dir});
const cli=(...a)=>execFileSync(process.execPath,[bin,...a.map(String)],{env:env(),encoding:'utf8',windowsHide:true});
const keys=Array.from({length:8},()=>randomBytes(24).toString('hex'));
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
const six=[0,1,2,3,4,5],team=['typhon','hsguma','heidi','mlyss','chen','cgbird'];
const pick=(slot,code)=>({code,nick:'队员'+(slot+1),k:team[slot]});
async function party(id,mode,dual=false){
 const independent=mode!=='coop'&&!dual,gm=independent?6:0;
 const doc=id==='custom'?R.samples()[0]:R.campaign(id);
 let r=await api(gm,'create',{mode,dual,doc,limit:6,...pick(gm)}),code=r.code;
 assert.equal(r.limit,6);assert.equal(r.me,gm);assert.equal(r.dm,mode==='coop'?-1:gm);
 if(independent)await assert.rejects(api(gm,'start',{code}),/等待/);
 for(const i of six){
  if(i!==gm){
   r=await api(i,'join',pick(i,code));assert.equal(r.me,i);
   assert.equal(r.members[i].k,team[i]);await api(i,'ready',{code,ready:true})
  }
 }
 await assert.rejects(api(7,'join',{code}),/队伍已满/);
 if(!independent)await assert.rejects(api(6,'join',{code}),/队伍已满/);
 if(independent)await assert.rejects(api(6,'ready',{code,ready:true}),/无法变更/);
 await assert.rejects(api(4,'ready',{code,k:team[2]}),/已在队伍/);
 await api(4,'ready',{code,ready:false});await assert.rejects(api(gm,'start',{code}),/等待/);
 await api(4,'ready',{code,ready:true});
 r=await api(gm,'start',{code});
 assert.equal(r.members.filter(Boolean).length,independent?7:6);
 assert.deepEqual(r.game.cfg.team,team);assert.deepEqual(r.game.cfg.hum,six);
 const poll=i=>api(i,'poll',{code}),act=async(i,a)=>r=await api(i,'act',{code,a,seq:r.game.seq});
 const dm=(op,d={})=>act(gm,{t:'dm',op,...d});
 const answer=(i,v)=>act(i,{t:'answer',n:r.game.prompt.n,hash:r.game.prompt.hash,v});
 const restore=async who=>{const {game}=await poll(who),copy=await R.Run.restore(game.doc,game.cfg,game.tape);assert.deepEqual(copy.prompt,game.prompt);return copy.g};
 const g=await restore(4);assert.deepEqual(g.line.slice().sort(),six);assert(g.team.every(m=>m.human));assert.equal(g.team.length,6);assert.equal(g.extra29,3);
 assert.equal(g.mkMerc('typhon',1).i,6);
 await assert.rejects(act(4,{t:'dm',op:'gift',key:'med',target:3}),/仅团长/);
 await assert.rejects(act(4,{t:'op',v:{t:'pos',m:3,to:2}}),/无法进行/);
 await act(3,{t:'op',v:{t:'pos',m:3,to:g.line.indexOf(3)===4?0:4}});
 if(mode!=='coop'){
  await dm('gift',{key:'med',target:4});await dm('gear',{key:R.gear[0],target:3});
  const got=await restore(4);assert.equal(got.team[4].pk.med,g.team[4].pk.med+1);assert(got.team[3].bag.includes(R.gear[0]));
  await dm('test',{target:4,key:'str'});assert.equal(r.game.prompt.by,4);await answer(4,{i:0,focus:0});
  await dm('card',{live:{title:'全队决定',story:'是否继续',vote:true}});
  for(const i of six){assert.equal(r.game.prompt.by,i);assert.equal(r.game.prompt.n,'event');await answer(i,{i:0,focus:0})}
 }
 for(const i of six){
  assert.equal(r.game.prompt.n,'plan');assert.equal(r.game.prompt.by,i);
  await answer(i,{act:'roll',focus:0});assert.equal(r.game.prompt.n,'dest');assert.equal(r.game.prompt.by,i);
  if(i===4){await stop();await start();assert.equal((await api(4,'join',{code})).me,4);await restore(4)}
  await answer(i,g.map.start)
  if(r.game.prompt.n==='plan'&&r.game.prompt.by===i){
   const again=await restore(i);
   assert.equal(again.team[i].two,1);assert.equal(again.rounds(),0);
   await answer(i,{act:'roll',focus:0});assert.equal(r.game.prompt.n,'dest');assert.equal(r.game.prompt.by,i);
   await answer(i,g.map.start)
  }
 }
 assert.equal(r.game.prompt.by,0);
 const snap=await restore(gm);
 for(const i of six){const v=await restore(i);assert.equal(v.signature(),snap.signature());assert.equal(v.hash(),snap.hash())}
 console.log('PASS',id,mode,r.dm,'六席轮流行军，人数与权限，掉线续局，全员对应一致',snap.signature())
}
async function combat(){
 const d=R.template('grass',12,88,8),c=d.chapters[0],enemy=c.start+1;
 Object.assign(c.cells[enemy],{p:'foe',foes:['slime']});
 const r=await R.Run.restore(d,{mode:'coop',limit:6,team,seats:six,seed:28});
 const answer=v=>r.play({t:'answer',n:r.prompt.n,hash:r.prompt.hash,v},r.prompt.by);
 await answer({act:'roll',focus:1});await answer(enemy);
 assert.equal(r.detail.who.length,6);await answer({act:'fight'});assert.equal(r.prompt.n,'combat');
 assert.deepEqual(r.g.B.team.map(u=>u.m.i).sort(),six);
 const copy=await R.Run.restore(d,r.cfg,r.tape);assert.equal(r.g.signature(),copy.g.signature());
 console.log('PASS 六名队员进入同一原生战场、冷重放',copy.prompt.hash)
}
// 不补 AI：空位去掉，真人往前靠拢，团长仍排最后；不足三人补到三人
async function lean(d){
 for(const [stay,alone] of [[[0,2,3,5],true],[[1],true],[[0,3],false],[[0,2,3,4,5],false]]){
  const gm=alone?6:0,c=await api(gm,'create',{doc:d,mode:alone?'guided':'free',dual:!alone,limit:6,fill:false,...pick(alone?5:0)}),code=c.code,who=alone?stay:stay.slice(1);
  assert.equal(c.fill,false);
  const guest=six.filter(i=>i!==gm);for(const i of guest){await api(i,'join',pick(i,code));await api(i,'ready',{code,ready:true})}
  for(const i of guest)if(!who.includes(i))await api(i,'leave',{code});
  await api(who[0],'say',{code,text:'出发'});
  const a=await api(gm,'start',{code}),n=Math.max(3,stay.length),live=alone?who:[0,...who];
  assert.equal(a.limit,n);assert.equal(a.game.cfg.team.length,n);assert.deepEqual(a.game.cfg.hum,live.map((_,j)=>j));assert.equal(a.dm,alone?n:0);assert.equal(a.host,alone?n:0);
  for(const [j,i] of live.entries()){const v=await api(i,'poll',{code});assert.equal(v.me,j);assert.equal(v.game.cfg.team[j],team[i]);assert.equal(v.messages[0][0],live.indexOf(who[0]))}
  let r=a;const run=await R.Run.restore(a.game.doc,a.game.cfg,a.game.tape);assert.equal(run.g.team.length,n);assert.equal(run.g.extra29,Math.max(0,live.length-3));assert.equal(new Set(run.g.line).size,n);assert(run.g.line.every(Number.isInteger));
  r=await api(live[0],'act',{code,seq:r.game.seq,a:{t:'answer',n:r.game.prompt.n,hash:r.game.prompt.hash,v:{act:'roll',focus:0}}});assert.equal(r.game.prompt.by,0);
  if(alone)r=await api(gm,'act',{code,seq:r.game.seq,a:{t:'dm',op:'gift',key:'med',target:n-1}});
  console.log('PASS 不补 AI',live.length+' 名真人 → '+n+' 人队',alone?'独立团长':'房主兼任','席位靠拢、聊天归属、行动权限')
 }
}
async function smoke(){
 assert.equal(R.setup({mode:'solo',limit:6}).team.length,3);assert.equal(R.setup({mode:'coop'}).team.length,3);
 assert.equal(R.setup({mode:'guided',limit:6}).dm,6);assert.equal(R.setup({mode:'guided',limit:7}).dm,3);
 await combat();await start();
 await party('terra','coop');await party('jieyuan','guided');await party('custom','free',true);
 const d=R.campaign('terra'),q=await api(0,'create',{doc:d,mode:'coop'}),code=q.code;
 for(const i of [1,2])await api(i,'join',{code});await assert.rejects(api(3,'join',{code}),/队伍已满/);
 const s=await api(6,'create',{doc:d,mode:'free',limit:6}),z=s.code;
 for(const i of six){await api(i,'join',pick(i,z));await api(i,'ready',{code:z,ready:true})}
 await api(1,'leave',{code:z});const a=await api(6,'start',{code:z});
 assert.deepEqual(a.game.cfg.hum,[0,2,3,4,5]);assert.equal(a.game.cfg.team[4],team[4]);assert.equal(new Set(a.game.cfg.team).size,6);
 console.log('PASS 默认三人房限额，六人房中间离席保留其他席号，空位电脑助战')
 await lean(d)
}
smoke().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await stop();fs.rmSync(dir,{recursive:true,force:true})});


