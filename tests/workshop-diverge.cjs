/* 找出工坊冷重放从哪一步开始分叉。node tests/workshop-diverge.cjs 地图 人数 种子 */
require('../src/_load')('WorkshopRules,OPS,Game');
const R=WorkshopRules,[,,id='jieyuan',n='3',sd='99']=process.argv;(async()=>{const doc=R.campaign(id,1),opt={seed:+sd,mode:'coop',limit:+n,seats:Array.from({length:+n},(_,i)=>i),ftkround:true};
const a=await R.Run.restore(doc,opt),b=await R.Run.restore(doc,opt);let last=[];const T=Date.now();
const snap=g=>JSON.stringify({sx:g.sx,mq:g.mq,team:g.team.map(m=>({...m,d:0})),x:g.map.cells.filter(q=>q.x).map(q=>[q.i,q.x]),R:g.R.get?.()},(k,v)=>v instanceof Set?[...v]:v);
const diff=(x,y)=>{let j=0;while(x[j]===y[j]&&j<x.length)j++;console.log(' A',x.slice(Math.max(0,j-160),j+100));console.log(' B',y.slice(Math.max(0,j-160),j+100))};let i=0,warned=0;
for(;i<1200&&!a.end&&Date.now()-T<45000;i++){const p=a.prompt;if(b.prompt?.hash!==p.hash||b.prompt.n!==p.n){console.log('分叉在',i,'前几步',JSON.stringify(last.slice(-4)),'现在',p.n,b.prompt?.n);diff(snap(a.g),snap(b.g));return}
const {m,...d}=a.detail,s=a.g.R.get(),h0=a.g.signature(),s0=snap(a.g),v=a.g.brain[p.n](m,d);a.g.R.set(s);if(a.g.signature()!==h0||warned<3&&snap(a.g)!==s0){warned++;console.log('大脑改了状态',i,p.n,JSON.stringify(v)?.slice(0,200));if(warned<3)diff(s0,snap(a.g))}
const w=JSON.parse(JSON.stringify(v));last.push([p.n,JSON.stringify(v).slice(0,90)]);await a.play({t:'answer',n:p.n,hash:p.hash,v:w},p.by);try{await b.play({t:'answer',n:p.n,hash:p.hash,v:w},b.prompt.by)}catch(e){console.log('b 拒绝',i,p.n,e.message);return}}
console.log(i+' 步一致','第',a.g.day,'天','主线',a.g.mq.s)})();
