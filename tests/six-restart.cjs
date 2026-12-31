/* 不补 AI 的六人房：开局后服务重启，席位与流水账都要接得上。node --experimental-eventsource tests/six-restart.cjs */
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const Link=Function(fs.readFileSync(path.join(__dirname,'../src/link.js'),'utf8')+';return Link')();
const port=47100+process.pid%800,dir=fs.mkdtempSync(path.join(os.tmpdir(),'terra-back-')),z=ms=>new Promise(r=>setTimeout(r,ms)),ks=['typhon','hsguma','heidi','mlyss','chen'];
const up=async()=>{const p=spawn(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),[path.join(__dirname,'../server/terra_six.py'),String(port),'--host','127.0.0.1','--data',dir],{stdio:['ignore','pipe','inherit'],env:{...process.env,PYTHONIOENCODING:'utf-8'}});await new Promise(r=>p.stdout.once('data',r));return p};
const until=async(f,w)=>{for(let i=0;i<400;i++){if(f())return;await z(25)}throw Error('等不到：'+w)};
(async()=>{let p=await up();const base='http://127.0.0.1:'+port+'/',L=[];
 for(let i=0;i<5;i++){const l=new Link(base);if(i)l.code=L[0].code;const r=await l.send(i?'join':'new',{nick:'队员'+i,k:ks[i],ver:'t',size:6,hard:1},1);assert(!r.err,r.err);l.enter(r);L.push(l);await until(()=>l.room,'进房')}
 for(let i=1;i<5;i++)await L[i].send('set',{ready:true},1);
 await L[2].send('leave',{},1);L[2].close();await L[0].send('set',{fill:false},1);await until(()=>L[0].room.fill===false,'选项');
 const r=await L[0].send('start',{fill:['ifrit'],un:['near16'],off:[]},1);assert(!r.err,r.err);const on=L.filter((_,i)=>i!==2);await until(()=>on.every(l=>l.room.cfg),'开局');
 const ask=async()=>{for(const l of on){const all=on.map(o=>o.ask({seat:l.seat,h:7,t:30,live:o===l?f=>f({me:l.seat}):null,op:async()=>{}}));for(const e of await Promise.all(all))assert.equal(e.by,l.seat)}};await ask();
 const before=on.map(l=>[l.seat,l.log.length]);p.kill();await z(400);p=await up();await until(()=>on.every(l=>l.up),'重连');
 assert.deepEqual(on.map(l=>[l.seat,l.log.length]),before);on.forEach(l=>{assert.equal(l.room.cfg.team[l.seat],ks[L.indexOf(l)]);assert.equal(l.room.seats[l.seat].nick,'队员'+L.indexOf(l))});assert.equal(on[0].room.cfg.team.length,4);await ask();
 console.log('PASS 4 人队 服务重启后席位、流水账与作答都接上',JSON.stringify(before));on.forEach(l=>l.close());p.kill();setTimeout(()=>{fs.rmSync(dir,{recursive:true,force:true});process.exit(0)},300)
})().catch(e=>{console.error(e);process.exit(1)});
