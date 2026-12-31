/* 端到端联机测试。启动项目自带的房间服务，仅监听回环地址。
   三个客户端使用正式 Link 和 Game，经服务器提交行动；最后清空第三端本地状态，从服务器流水重放。
   需要 Python 3 和 Node 22.4+（支持 EventSource）。 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const os=require('node:os'),net=require('node:net'),{spawn,spawnSync}=require('node:child_process');
if(!globalThis.EventSource){
 if(process.execArgv.includes('--experimental-eventsource'))throw Error('请换用支持 EventSource 的 Node.js 版本');
 const r=spawnSync(process.execPath,['--experimental-eventsource',__filename],{stdio:'inherit',windowsHide:true});
 process.exit(r.status??1)
}
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
require('../src/_load')('Game,LANDH,jyNext');
const Link=Function(read('src/link.js')+'\nreturn Link')();
const main=read('src/main.js');
const un=Function(main.slice(main.indexOf('const mapFlags15='),main.indexOf('async function begin('))+
 ";return mapFlags15(mark16([]),'jieyuan')")().filter(k=>k!=='jy_ends3');
const server=path.resolve(__dirname,'../server/terra_party.py'),opts={windowsHide:true};
const ver='qa-'+LANDH,team=['chen','hsguma','heidi'],links=[],log=console.log;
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
function run(l,playback=false){
 const trace=[],events=[],cfg=l.room.cfg;
 assert.equal(cfg.un.filter(x=>x==='map_jieyuan').length,1);
 assert.equal(cfg.un.filter(x=>x==='jy_actors2').length,1);
 const g=new Game({...cfg,me:l.seat,host:l.room.host,ui:{
  ev:async(n,d)=>{
   if(['jyCoin','jySkill','jySculpt','jyWalk','denIn','denDone','jyTurn','jyBreak','jyPhase','mq','over'].includes(n))
    events.push([n,g.hash(),g.mq.s,g.R.get(),d.from,d.to,d.coins,d.clip,d.text,d.left])
  },
  ask:async(what,d)=>{
   const n=l.n,seat=g.driver17(d.m),h=g.hash(),v=d.x?.jy?[d.x.pos,d.x.vis,d.x.visited]:null;
   const row=[n,seat,what,h,g.R.get(),g.mq.s,v,d.kind];trace.push(row);
   const result=await l.ask({seat,h,t:120,op:async e=>g.op(e.op,e.by),live:(send,index)=>{
    assert(!playback,'回放缺少第 '+index+' 条行动');
    if(l.seat!==seat)return;
    // 通宝与拓印发送数值 0，验证 JSON 的假值也能正常传播。其余由原版自动选择。
    let action={auto:1};
    if(what==='jyChoice')action=0;
    if(what==='denNext'&&d.x.jy&&d.next!=='reward9')action={to:d.x.walk===1?0:jyNext(d.x)};
    if(what==='combat'&&d.B.jy&&d.B.jy.beam!==null&&d.t.polarity!==d.B.jy.beam&&!d.t.jyFlipped)action={act:'jyFlip'};
    send(action)
   }});
   assert.equal(l.bad,undefined,'服务器发现不同步');
   assert.equal(result.by,seat,'非本席作答');assert.equal(result.n,n);
   row.push(JSON.stringify(result.v));return result.v
  }
 }});
 assert(g.isJY);
 return g.run().then(end=>({trace,events,end,hash:g.hash(),jy:g.sx.jy}))
}
async function test(dir){
 const port=await address(),base='http://127.0.0.1:'+port+'/';
 const exe=process.env.PYTHON||(process.platform==='win32'?'python':'python3');
 const svc=spawn(exe,[server,''+port,'--host','127.0.0.1','--data',dir,'--fast','2'],{...opts,stdio:['ignore','pipe','inherit']});
 let timeout;
 const runParty=async()=>{
  await new Promise((ok,no)=>{svc.stdout.once('data',ok);svc.once('error',no);svc.once('exit',c=>no(Error('测试服务退出 '+c)))});
  const host=await join(base,0),code=host.code;
  const b=await join(base,1,code),c=await join(base,2,code);
  const front=[host,b,c];
  assert.equal((await host.send('start',{un,off:[],fill:[]})).ok,1);
  await until(()=>front.every(p=>p.room.cfg),'房间配置');
  const cfg=host.room.cfg;assert.deepEqual(cfg.team,team);assert.deepEqual(cfg.un,un);
  const head=JSON.parse(fs.readFileSync(path.join(dir,code+'.json'),'utf8'));
  assert.deepEqual(head.cfg.un,cfg.un);
  log('服务已写盘，三席已连接',cfg.seed,cfg.un.at(-1));
  const [a,t,u]=await Promise.all(front.map(l=>run(l)));
  assert.deepEqual(a,t);assert.deepEqual(a,u);
  const counts=a.trace.reduce((s,t)=>(s[t[1]]++,s),[0,0,0]);
  log('三端同局',a.end,a.hash,'行动',a.trace.length,'各席',counts,'投钱',a.jy.coins,'是非境',a.jy.vaults.length,'破梁',a.jy.breaks);
  assert(counts.every(n=>n>0));assert(a.jy.coins?.length===3);assert.equal(a.jy.cash?.length,3);log('通宝',a.jy.cash.join(' / '),'结算雕伥',a.jy.sculptures,'额外赏金',a.jy.pay);
  const reconnect=fresh(base),who={code,seat:c.seat,token:c.token};
  c.close();
  assert.equal((await reconnect.api('still',who)).seat,c.seat);
  reconnect.enter(who);
  await until(()=>reconnect.room?.cfg&&reconnect.log.length===a.trace.length,'重连读取完整行动序列');
  const replay=await run(reconnect,true);
  assert.deepEqual(a,replay);
  assert.equal(reconnect.ptr,reconnect.log.length);
  log('PASS 服务端实际广播、逐问对账、全流水冷重连',a.hash);
  await host.send('over',{},1)
 };
 try{
  await Promise.race([runParty(),new Promise((_,no)=>{
   timeout=setTimeout(()=>no(Error('联机测试超时')),180000)
  })])
 }finally{
  clearTimeout(timeout);
  links.forEach(l=>l.close());
  if(svc.exitCode===null&&svc.pid){const closed=new Promise(ok=>svc.once('exit',ok));svc.kill();await closed}
 }
}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'jieyuan-party-'));

test(dir).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
 fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})
});
