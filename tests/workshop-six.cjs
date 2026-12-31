/* 工坊官方战役：六名队员 + 独立团长，逐步重放必须一致。node tests/workshop-six.cjs 地图 步数 [人数] [种子] */
const assert=require('node:assert/strict');
require('../src/_load')('WorkshopRules,OPS,Game');
const {answer}=require('./ws-brain.cjs');
const R=WorkshopRules,[,,id='jieyuan',max='260',n='6',sd='4711']=process.argv,limit=+n;
(async()=>{
 const t0=Date.now(),doc=R.campaign(id,1),mode=limit>3?'guided':'coop';
 const run=await R.Run.restore(doc,{seed:+sd,mode,limit,seats:Array.from({length:limit},(_,i)=>i),ftkround:true});
 const g=run.g,seen={},owners=new Set;
 assert.equal(g.team.length,limit);assert.equal(run.cfg.dm,mode==='guided'?limit:-1);
 console.log('标志',g.un.filter(k=>/jy_|six|map_|ftk/.test(k)).join(),'额外人数',g.extra29,'人数',g.team.map(m=>m.cn).join('、'));
 let i=0;for(;!run.end&&i<+max;i++){
  const p=run.prompt,h0=g.signature(),v=answer(run);assert.equal(g.signature(),h0,p.n+' 提问改了状态');
  if(v===undefined){console.log('大脑没有回答',p.n);break}
  seen[p.n]=(seen[p.n]||0)+1;owners.add(p.by);
  await run.play({t:'answer',n:p.n,hash:p.hash,v},p.by);
  if(mode==='guided'&&i===20)await run.play({t:'dm',op:'weather',key:'rain'},limit);
  if(Date.now()-t0>45000)break
 }
 const mid=Date.now(),copy=await R.Run.restore(doc,run.cfg,JSON.parse(JSON.stringify(run.tape)));
 assert.equal(copy.g.signature(),g.signature());assert.equal(copy.g.hash(),g.hash());assert.deepEqual(copy.prompt,run.prompt);
 console.log('PASS',id,limit+'人','步',i,'第',g.day,'天 主线',g.mq.s,'胜',g.sx.win,run.end||'进行中','席位',[...owners].join(),'重放',Date.now()-mid,'ms',JSON.stringify(seen))
})().catch(e=>{console.error('FAIL',e.stack);process.exit(1)});
