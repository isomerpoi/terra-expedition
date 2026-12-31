/* 端到端联机测试。启动项目自带的房间服务，仅监听回环地址。
   三个客户端使用正式 Link 和 Game，经服务器提交行动；第二席在开战后、第三席在首领变招后分别断线，结算后再做一次完整冷重放。
   需要 Python 3 和 Node 22.4+（支持 EventSource）。 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const os=require('node:os'),net=require('node:net'),{spawn,spawnSync}=require('node:child_process');
if(!globalThis.EventSource){
 if(process.execArgv.includes('--experimental-eventsource'))throw Error('请换用支持 EventSource 的 Node.js 版本');
 const r=spawnSync(process.execPath,['--experimental-eventsource',__filename,...process.argv.slice(2)],{stdio:'inherit',windowsHide:true});
 process.exit(r.status??1)
}
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
require('../src/_load')('Game,LANDH,jyNext');
const Link=Function(read('src/link.js')+'\nreturn Link')();
const main=read('src/main.js');
const un=Function(main.slice(main.indexOf('const mapFlags15='),main.indexOf('async function begin('))+
 ";return mapFlags15(mark16([]),'jieyuan')")().filter(k=>k!=='jy_maze5'); // JY4 存量对局用旧版标记。
const server=path.resolve(__dirname,'../server/terra_party.py'),opts={windowsHide:true};
const built=path.resolve(__dirname,'../out/app.js');
const ver=(fs.existsSync(built)?read('out/app.js').match(/const BUILD="(\w+)"/)[1]:'qa')+'-'+LANDH,team=['chen','hsguma','heidi'],links=[],log=console.log;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(f,msg){
 for(let i=0;i<450;i++){if(f())return;await wait(25)}
 throw Error('等待超时 '+msg)
}
async function address(){
 const sock=net.createServer();
 await new Promise((ok,no)=>sock.once('error',no).listen(0,'127.0.0.1',ok));
 const port=sock.address().port;
 await new Promise(ok=>sock.close(ok));
 return port
}
const fresh=(url)=>{
 const l=new Link(url);links.push(l);
 l.on.bad=n=>{l.bad=n};return l
};
async function join(url,seat,code){
 const l=fresh(url);
 const p=await l.api(seat?'join':'new',{nick:'座位'+seat,k:team[seat],hard:0,ver,pub:false,code});
 assert(!p.err,p.err);assert.equal(p.seat,seat);l.enter(p);
 await until(()=>l.room&&l.up,'入座');
 if(seat)assert.equal((await l.send('set',{ready:true})).ok,1);
 return l
}
// 只点实际可见的选项。房间种子来自未改动的 terra_party，地图、队伍、奖励均在 Game 中生成。
const choose=(what,d,g,id)=>{
 if(what==='jyChoice'){
  const text={tale3:id===2?'榆蝶 · 取隐蝶墨':id===5?'故肆 · 点墨生器，唤出小磨唧':'继续探路',scroll3:id===2?'收下隐蝶墨':'暂且搁下',
    ink3:id===2?'点墨显字':'留白',trace3:id===4?'携盒再探一境':'照常赶路',hunt3:id===4?'启盒取无墨长卷，破开障壁':'退回人间',
    black3:[3,5].includes(id)?'接下黑子':'不入棋局',mo3:id===5?'借追忆仪唤出小磨唧':'只交接',guide3:id===5?'应望筹谋，收下忘生珍珑':'留在祠中',
    summit3:['','依律试阵','奉碑行仪','交接云与漆','展卷破障','随小磨唧'][id]}[d.kind];
  return text?Math.max(0,d.choices.findIndex(x=>x.startsWith(text))):0
 }
 if(what==='combat'&&d.B.boss){
  const h=g.hash(),v=g.brain.combat(d.m,d);
  assert.equal(h,g.hash(),'作战预判须是纯查询');return v
 }
 return {auto:1}
};
const broken=Symbol('断开');
const run=async(l,id,mode='live',prefix=null)=>{
 const trace=[],events=[],cfg=l.room.cfg;
 let handled=0;
 const g=new Game({...cfg,me:l.seat,host:l.room.host,ui:{
  ev:async(n,d)=>{
   if(n.startsWith('jy')||['mq','battle','die','over','denIn','denDone','summon'].includes(n))
    events.push([n,g.hash(),g.R.get(),d.text,d.title,d.clip,d.u?.k,d.f?.k,d.B?.final3?.id])
  },
  ask:async(what,d)=>{
   // 与 main.begin 的联机 UI 一致，离开地牢前确认领取不追加服务器行动。
   if(what==='denNext'&&d.next==='reward9')return 'go';
   const n=l.n,seat=g.driver17(d.m),h=g.hash(),boss=what==='combat'&&d.B.boss;
   const row=[n,seat,what,h,g.R.get(),g.mq.s,d.kind,g.B?.final3?.phase];
   const changed=boss&&(id===1?d.B.jy?.step===2:id===4?d.B.final3.counts.激怒:d.B.final3.phase===2);
   if(boss&&((mode==='early'&&++handled===3)||(mode==='late'&&changed))){
    // 丢弃断开端的 Game 与 Link，不把参与运算的存档或 R 状态传给新实例。
    const who={code:l.code,seat:l.seat,token:l.token};
    l.close();throw {reason:broken,who,check:{n,h,r:g.R.get(),trace,events}}
   }
   if(prefix&&n===prefix.n){
    assert.deepEqual(trace,prefix.trace);assert.deepEqual(events,prefix.events);
    assert.equal(h,prefix.h);assert.equal(g.R.get(),prefix.r);
    log('  战中恢复',id,'席',l.seat+1,l.seat===1?'指令 3':['','易再起','强不寐','望再起','激怒','妄躯'][id],'第',n,'问',h,'随机态',prefix.r);prefix=null
   }
   trace.push(row);
   const result=await l.ask({seat,h,t:150,op:e=>g.op(e.op,e.by),live:(send,index)=>{
    assert(mode!=='cold'&&!prefix,'丢失流水 #'+index);
    if(l.seat===seat)send(choose(what,d,g,id))
   }});
   assert.equal(l.bad,undefined,'对账异常 '+l.bad);
   assert.equal(result.n,n);assert.equal(result.by,seat,'服务器代答 / 非本席作答 #'+n);
   row.push(JSON.stringify(result.v));return result.v
  }
 }});
 const end=await g.run();assert(!prefix);
 return {end,hash:g.hash(),r:g.R.get(),trace,events,jy:g.sx.jy}
};
async function rejoin(base,who,n){
 const link=fresh(base);
 assert.equal((await link.api('still',who)).seat,who.seat);
 link.enter(who);
 await until(()=>link.up&&link.room?.cfg&&link.log.length>=n,'冷重放服务端流水');
 return link
}
async function room(base,dir,id){
 const host=await join(base,0),code=host.code,b=await join(base,1,code),c=await join(base,2,code),front=[host,b,c];
 assert.equal((await host.send('start',{un,off:[],fill:[]})).ok,1);
 await until(()=>front.every(l=>l.room.cfg),'开局');
 const cfg=host.room.cfg;
 assert.deepEqual(cfg.team,team);assert.deepEqual(cfg.un,un);assert(cfg.un.includes('jy_ends3'));
 assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,code+'.json'),'utf8')).cfg.un,un);
 log('开局',id,cfg.seed,cfg.hard);
 const disconnect=[null,null];
 const reconnectRun=async idx=>{
  try{return await run(front[idx],id,idx===1?'early':'late')}
  catch(e){
   if(e.reason!==broken)throw e;
   disconnect[idx-1]=e.check.n;
   await wait(230);
   const link=await rejoin(base,e.who,e.check.n);
   front[idx]=link;return run(link,id,'warm',e.check)
  }
 };
 const [a,t,u]=await Promise.all([run(host,id),reconnectRun(1),reconnectRun(2)]);
 assert.deepEqual(a,t,'第 2 席');assert.deepEqual(a,u,'第 3 席');
 const counts=a.trace.reduce((s,t)=>(s[t[1]]++,s),[0,0,0]);
 assert(counts.every(n=>n>0));
 const c0=front[2],who={code,seat:c0.seat,token:c0.token};c0.close();
 const last=await rejoin(base,who,a.trace.length);front[2]=last;
 const replay=await run(last,id,'cold');assert.deepEqual(a,replay);assert.equal(last.ptr,last.log.length);
 const s=a.jy.finale,valid=a.end==='win'&&s.won===id&&disconnect.every(Number.isInteger);
 log(valid?'PASS':'同局未通关，重试',JSON.stringify({id,ver,seed:cfg.seed,hero:counts,end:a.end,won:s.won,steps:a.trace.length,disconnect,events:a.events.length,hash:a.hash,rng:a.r,counts:s.record?.counts}));
 await host.send('over',{},1);for(const l of front)l.close();
 return valid
}
async function test(dir){
 const port=await address(),base='http://127.0.0.1:'+port+'/';
 const exe=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
 const svc=spawn(exe,[server,''+port,'--host','127.0.0.1','--data',dir,'--fast','2'],{...opts,stdio:['ignore','pipe','inherit']});
 let timer;
 const go=async()=>{
  await new Promise((ok,no)=>{svc.stdout.once('data',ok);svc.once('error',no);svc.once('exit',c=>no(Error('房间服务退出 '+c)))});
  const which=process.argv.slice(2).map(Number);
  for(const id of which.length?which:[1,2,3,4,5]){
   assert(id>=1&&id<=5);
   for(let trial=0;!await room(base,dir,id);trial++)assert(trial<8,'未达成指定结局')
  }
 };
 try{await Promise.race([go(),new Promise((_,no)=>{timer=setTimeout(()=>no(Error('联机测试超时')),1500000)})])}
 finally{
  clearTimeout(timer);links.forEach(l=>l.close());
  if(svc.exitCode===null&&svc.pid){const closed=new Promise(ok=>svc.once('exit',ok));svc.kill();await closed}
 }
}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'jieyuan-finals-'));
test(dir).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
 if(path.dirname(dir)===os.tmpdir()&&path.basename(dir).startsWith('jieyuan-finals-'))fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})
});
