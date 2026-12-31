/* 六人房「不补 AI」。用网页真实的 Link 收发。node --experimental-eventsource tests/six-nofill.cjs */
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const Link=Function(fs.readFileSync(path.join(__dirname,'../src/link.js'),'utf8')+';return Link')();
const port=48000+process.pid%900,dir=fs.mkdtempSync(path.join(os.tmpdir(),'terra-lean-')),z=ms=>new Promise(r=>setTimeout(r,ms));
const ks=['typhon','hsguma','heidi','mlyss','chen','cgbird'],bots=['ifrit','texas','skadi','cello','archet'];
const p=spawn(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),[path.join(__dirname,'../server/terra_six.py'),String(port),'--host','127.0.0.1','--data',dir],{stdio:['ignore','pipe','inherit'],env:{...process.env,PYTHONIOENCODING:'utf-8'}});
const until=async(f,w)=>{for(let i=0;i<120;i++){if(f())return;await z(25)}throw Error('等不到：'+w)};
async function room(leave,fill,cut=-1){
 const base='http://127.0.0.1:'+port+'/',L=[];
 for(let i=0;i<6;i++){const l=new Link(base);if(i)l.code=L[0].code;const r=await l.send(i?'join':'new',{nick:'队员'+i,k:ks[i],ver:'t',size:6,hard:1},1);assert(!r.err,r.err);l.enter(r);L.push(l);await until(()=>l.room,'进房')}
 for(let i=1;i<6;i++)await L[i].send('set',{ready:true},1);
 for(const i of leave){await L[i].send('leave',{},1);L[i].close()}
 await L[0].send('set',{fill},1);const live=L.filter((_,i)=>!leave.includes(i));await until(()=>live.every(l=>l.room.fill===fill),'补位选项');
 if(cut>=0){L[cut].es.close()}/* 开局瞬间断线，重连后席位也得对 */
 const r=await L[0].send('start',{fill:bots,un:['near16'],off:[]},1);assert(!r.err,r.err);
 if(cut>=0){await z(200);L[cut].open()}
 await until(()=>live.every(l=>l.room.cfg),'开局');
 const n=fill?6:Math.max(3,live.length),c=L[0].room.cfg;assert.equal(c.team.length,n);assert.equal(c.looks.length,n);assert(c.un.includes('six29'));assert.equal(new Set(c.team).size,n);
 live.forEach(l=>{assert.equal(c.team[l.seat],ks[L.indexOf(l)],'席位和干员要对上');assert.equal(l.room.seats[l.seat].nick,'队员'+L.indexOf(l));assert(c.hum.includes(l.seat))});assert.equal(c.hum.length,live.length);assert.equal(L[0].room.host,L[0].seat);
 // 每个席位各答一问，别人都收得到
 for(const l of live){const all=live.map(o=>o.ask({seat:l.seat,h:7,t:30,live:o===l?f=>f({me:l.seat}):null,op:async()=>{}}));for(const e of await Promise.all(all)){assert.equal(e.by,l.seat);assert.equal(e.v.me,l.seat)}}
 live.forEach(l=>l.close());console.log('PASS',fill?'补满六人':'不补 AI',live.length+' 名真人 → '+n+' 人队',cut>=0?'含开局断线重连':'')
}
(async()=>{await new Promise(r=>p.stdout.once('data',r));await Promise.all([room([1,4],false),room([2],false,3),room([1,2,3,5],false),room([1,2,3,4,5],false),room([],false),room([1,4],true)])})().catch(e=>{console.error('FAIL',e);process.exitCode=1}).finally(async()=>{p.kill();await z(300);fs.rmSync(dir,{recursive:true,force:true});process.exit()});
