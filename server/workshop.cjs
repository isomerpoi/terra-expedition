/* 独立工坊服务。默认只监听回环地址。Node 24，无第三方包。
   从当前项目启动，或放在携带 rules/ 和 data/ 的预览目录中启动。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {randomBytes,randomInt,createHash}=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const base=path.resolve(__dirname,'..');
const dir=path.resolve(process.env.WORKSHOP_STORE||path.join(__dirname,'workshop-data'));
const root=base;
const source=path.join(root,'src');
require(path.join(source,'_load.js'))('WorkshopRules,OPS');
const R=WorkshopRules;
const version=fs.readFileSync(path.join(source,'_load.js'),'utf8').match(/SRC_FILES\|\|'([^']+)'/)[1].split(' ');
const fp=createHash('sha256');
for(const n of version)fp.update(fs.readFileSync(path.join(source,n+'.js'),'utf8').replace(/\r\n/g,'\n'));
for(const n of ['terra','jieyuan','jieyuan2','jieyuan3','jieyuan5'])fp.update(fs.readFileSync(path.join(root,'data',n+'.json'),'utf8').replace(/\r\n/g,'\n'));
const build=fp.digest('hex').slice(0,16);
const file=path.resolve(process.env.WORKSHOP_PAGE||path.join(root,'out/index.html'));
fs.mkdirSync(dir,{recursive:true,mode:0o700});
const db=new DatabaseSync(path.join(dir,'studio.sqlite'));
db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=4000; CREATE TABLE IF NOT EXISTS art(id TEXT, rev INTEGER, author TEXT, status TEXT, title TEXT, doc TEXT, stamp INTEGER, PRIMARY KEY(id,rev)); CREATE TABLE IF NOT EXISTS reports(id TEXT, rev INTEGER, who TEXT, reason TEXT, UNIQUE(id,rev,who)); CREATE TABLE IF NOT EXISTS rooms(code TEXT PRIMARY KEY, state TEXT, stamp INTEGER)");
const run=(s,...a)=>db.prepare(s).run(...a),one=(s,...a)=>db.prepare(s).get(...a),many=(s,...a)=>db.prepare(s).all(...a);
const check=(a,s)=>{if(!a)throw Error(s)};
const text=(s,n=36)=>typeof s==='string'?s.replace(/[\x00-\x1f<>]/g,'').slice(0,n).trim():'';
const J=JSON.stringify,code=p=>p+randomBytes(4).toString('hex').toUpperCase();
const meta=r=>{const d=JSON.parse(r.doc);return {id:r.id,rev:r.rev,status:r.status,title:d.title,author:d.author,desc:d.desc,copy:d.copy,hard:d.hard,kind:d.kind,count:d.chapters.length,stamp:r.stamp}};
function art(id,rev){
 check(/^W[A-F0-9]{8}$/.test(id),'作品码不正确');
 const a=rev?one('SELECT * FROM art WHERE id=? AND rev=?',id,rev):one("SELECT * FROM art WHERE id=? AND status NOT IN ('hidden','rejected') ORDER BY rev DESC LIMIT 1",id);
 check(a&&!['hidden','rejected'].includes(a.status),'作品不存在或已下架');return a
}
const cache=new Map();
function keep(k,x){cache.delete(k);cache.set(k,x);if(cache.size>48)cache.delete(cache.keys().next().value)}
function save(o){o.v++;o.stamp=Date.now();run('INSERT OR REPLACE INTO rooms VALUES(?,?,?)',o.code,J(o),o.stamp)}
const lifetime=14*86400000;
// 公开上线后的存量限制：整库 3 GB，每个身份每天 40 个版本、同时 12 间房。
const roomy=()=>check(one('PRAGMA page_count').page_count*one('PRAGMA page_size').page_size<3e9,'工坊存储已满，请稍后再试');
const own=new Map();
function findRoom(k){
 check(/^R[A-F0-9]{8}$/.test(k),'房间码不正确');
 const row=one('SELECT * FROM rooms WHERE code=?',k);
 check(row&&Date.now()-row.stamp<lifetime,'房间已过期或不存在');
 const o=JSON.parse(row.state);check(o.build===build,'房间规则版本不同，需由原版本继续');return o
}
async function engine(o){
 if(!o.cfg)return null;
 const g=cache.get(o.code);
 if(g&&g.seq===o.tape.length)return g;
 const a=await R.Run.restore(o.doc,o.cfg,o.tape);keep(o.code,a);return a
}
function view(o,g,who,d={}){
 const i=o.members.findIndex(m=>m?.key===who);
 check(i>=0,'请先加入房间');
 return {code:o.code,title:o.doc.title,hard:o.doc.hard,mode:o.mode,limit:o.limit,fill:o.fill!==false,id:o.id,rev:o.rev,v:o.v,me:i,host:o.host,dm:o.dm,paused:o.paused,
  members:o.members.map(m=>m&&{nick:m.nick,k:m.k,lk:m.lk,ready:m.ready}),messages:o.messages,game:g?.view(i===o.dm,Number.isInteger(d.from)&&d.from>=0&&d.from<=g.seq?d.from:0,d.from===undefined)}
}
const seat=(d,key)=>({key,nick:text(d.nick,12)||'制图员',k:Object.hasOwn(OPS,d.k)?d.k:'typhon',ready:false});
function add(o,d,i,who){
 const m=seat(d,who);if(i<o.limit&&o.members.slice(0,o.limit).some(a=>a?.k===m.k))m.k=Object.keys(OPS).find(k=>!o.members.slice(0,o.limit).some(a=>a?.k===k));
 o.members[i]=m;m.ready=i===o.host
}
async function api(d,who){
 switch(d.op){
 case 'list':return {build,public:many("SELECT * FROM art a WHERE status='public' AND rev=(SELECT max(rev) FROM art WHERE id=a.id AND status='public') ORDER BY stamp DESC").map(meta),
  mine:many("SELECT * FROM art WHERE author=? ORDER BY stamp DESC",who).map(meta)};
 case 'publish':{
  const doc=R.verify(d.doc),id=d.id||code('W');check(!doc.official,'请先复制官方底图再发布改编');
  roomy();check(one('SELECT count(*) n FROM art WHERE author=? AND stamp>?',who,Date.now()-86400000).n<40,'今天发布的版本太多，请明天再试');
  const old=one('SELECT * FROM art WHERE id=? ORDER BY rev DESC LIMIT 1',id);
  if(d.id)check(old&&old.author===who,'只能更新自己的作品');
  if(doc.source){const [k,r]=doc.source.split('.'),src=art(k,Number(r));check(JSON.parse(src.doc).copy||src.author===who,'原作者未开放改编')}
  const rev=(old?.rev||0)+1,status=d.public?'pending':'code';
  run('INSERT INTO art VALUES(?,?,?,?,?,?,?)',id,rev,who,status,doc.title,J(doc),Date.now());return {id,rev,status}
 }
 case 'get':{
  const a=art(d.id,d.rev),doc=JSON.parse(a.doc),mine=a.author===who;
  if(!mine)for(const c of doc.chapters){c.notes='';for(const e of c.events)e.private='';
   if(!doc.copy){c.events=[];c.goals=[];for(const q of c.cells)if(q.hide){q.p='';q.foes=[]}}}
  return {...meta(a),mine,doc}
 }
 case 'report':{const a=art(d.id,d.rev);check(text(d.reason,240),'请填写原因');run('INSERT OR REPLACE INTO reports VALUES(?,?,?,?)',a.id,a.rev,who,text(d.reason,240));return {ok:true}}
 case 'withdraw':{const a=art(d.id,d.rev);check(a.author===who,'仅作者可撤下');run("UPDATE art SET status='hidden' WHERE id=? AND rev=?",a.id,a.rev);return {ok:true}}
 }
 check(d.build===build,'工坊规则版本不同，请重新加载');
 if(d.op==='create'){
  roomy();const mine=(own.get(who)||[]).filter(k=>one('SELECT 1 x FROM rooms WHERE code=?',k));check(mine.length<12,'同时开着的房间太多，请先解散旧房间');
  const w=d.id?art(d.id,d.rev):null,doc=R.verify(w?JSON.parse(w.doc):d.doc);
  const mode=Object.hasOwn(R.modes,d.mode)?d.mode:'coop',gm=['guided','free'].includes(mode),limit=R.partyLimit(mode,d.limit),host=gm&&!d.dual?limit:0;
  const o={build,ftkround:true,code:code('R'),host,dm:gm?host:-1,mode,limit,fill:limit===3||d.fill!==false,id:w?.id,rev:w?.rev,v:0,paused:false,doc,tape:[],members:Array(limit+1).fill(null),messages:[]};
  add(o,d,host,who);save(o);own.set(who,[...mine,o.code]);return view(o,null,who)
 }
 const o=findRoom(d.code);let i=o.members.findIndex(m=>m?.key===who);
 if(i===-1&&d.op==='join'){
  check(!o.cfg&&o.mode!=='solo','这局已经开始或仅限单人');i=o.members.slice(0,o.limit).indexOf(null);check(i>=0,'队伍已满');
  add(o,d,i,who);save(o)
 }
 check(i>=0,'你不在这个房间');
 if(d.op==='poll'&&o.v===d.v)return {same:true};
 const host=i===o.host;
 if(d.op==='leave'&&!o.cfg){
  if(host)run('DELETE FROM rooms WHERE code=?',o.code);else{o.members[i]=null;save(o)}return {left:true}
 }
 let g=await engine(o);
 if(['poll','join'].includes(d.op))return view(o,g,who,d);
 if(d.op==='ready'){check(!g&&i<o.limit,'无法变更整备');if(d.k){check(Object.hasOwn(OPS,d.k)&&!o.members.some((m,j)=>j<o.limit&&j!==i&&m?.k===d.k),'该干员已在队伍中');o.members[i].k=d.k;o.members[i].lk=text(d.lk,90);if(host)o.crew=d.crew}
  o.members[i].ready=host||!!d.ready
 }else if(d.op==='start'){
  check(!g&&host,'仅房主可以开始');const slots=Array.from({length:o.limit},(_,j)=>j),seats=slots.filter(j=>o.members[j]);check(seats.length&&seats.every(j=>o.members[j].ready),'等待冒险队员加入并准备');
  if(o.fill===false&&o.limit>3){
   // 不补电脑：真人往前靠拢，几个人就几席，不足三人补到三人。独立团长仍排在最后。
   const old=o.members.slice(),crew=old.slice(0,o.limit).filter(Boolean),n=Math.max(3,crew.length),alone=o.dm===o.limit;
   o.members=[...crew,...Array(n-crew.length).fill(null),alone?old[o.limit]:null];
   o.messages=o.messages.map(([j,v])=>[o.members.indexOf(old[j]),v]).filter(([j])=>j>=0);
   o.host=o.members.indexOf(old[o.host]);if(alone)o.dm=n;o.limit=n;slots.length=n;seats.length=0;seats.push(...slots.filter(j=>o.members[j]))
  }
  if(o.mode==='solo'&&d.crew){o.crew=d.crew;o.members[0].k=Object.hasOwn(OPS,d.crew.team?.[0])?d.crew.team[0]:o.members[0].k;o.members[0].lk=text(d.crew.looks?.[0],90)}
  const preferred=R.setup({...o.crew,mode:o.mode,limit:o.limit}),picked=seats.map(j=>o.members[j].k),spare=[...new Set([...preferred.team,...Object.keys(OPS)])].filter(k=>!picked.includes(k));
  const team=slots.map(j=>o.members[j]?.k||spare.shift()),looks=team.map((k,j)=>o.members[j]?.lk||preferred.looks[preferred.team.indexOf(k)]||'');
  o.cfg={ftkround:o.ftkround===true,mode:o.mode,limit:o.limit,seed:randomInt(1,2147483646),seats,team,looks,all:o.mode==='solo'&&!!o.crew?.all,hard:o.crew?.hard??o.doc.hard,dual:o.dm===0};g=await engine(o)
 }else if(d.op==='say'){
  const line=text(d.text,180);check(line,'请输入消息');o.messages.push([i,line]);o.messages=o.messages.slice(-30)
 }else if(d.op==='pause'){check(g&&host,'仅房主可以休息或恢复');o.paused=!!d.on}
 else if(d.op==='act'){
  check(g&&!o.paused,'本局已暂停');check(d.seq===g.seq,'行动顺序已更新');check(d.a&&J(d.a).length<=(d.a.live?3000:1200),'指令过长');
  try{await g.play(d.a,i);o.tape=g.tape}catch(e){cache.delete(o.code);throw e}
 }else throw Error('操作无效');
 save(o);return view(o,g,who,d)
}
const cli=process.argv[2];
if(cli&&cli.startsWith('--')){
 const id=process.argv[3],rev=Number(process.argv[4]);
 if(cli==='--review')console.log(J({queue:many("SELECT id,rev,title FROM art WHERE status='pending'"),reports:many("SELECT id,rev,reason FROM reports")}));
 else if(cli==='--read')console.log(JSON.stringify(JSON.parse(art(id,rev).doc),null,2));
 else{
  const state=new Map([['--approve','public'],['--reject','rejected'],['--hide','hidden']]).get(cli);
  check(state&&Number.isInteger(rev),'请指定审核操作、作品码和版本号');
  check(run("UPDATE art SET status=? WHERE id=? AND rev=? AND (status='pending' OR ?='hidden')",state,id,rev,state).changes,'找不到待审核版本');console.log(id,rev,state)
 }
 db.close()
}else{
 let serial=Promise.resolve();
 function reply(res,n,o){res.writeHead(n,{'Content-Type':'application/json;charset=utf-8','Cache-Control':'no-store'});res.end(J(o))}
 const web=process.env.WORKSHOP_WEB&&require('./workshop-web.cjs')(process.env.WORKSHOP_WEB,process.env.WORKSHOP_ASSETS);
 const server=http.createServer(async(req,res)=>{
  try{
   const u=new URL(req.url,'http://localhost');
   if(web&&web(req,res,u.pathname))return;
   if(req.method==='GET'&&u.pathname==='/'){check(fs.existsSync(file),'请先构建游戏');res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-cache'});fs.createReadStream(file).pipe(res);return}
   if(req.method==='GET'&&u.pathname==='/here'){reply(res,200,{});return}
   if(req.method==='GET'&&u.pathname==='/favicon.ico'){res.writeHead(204);res.end();return}
   if(req.method!=='POST'||u.pathname!=='/workshop'){reply(res,404,{err:'未找到'});return}
   check(!req.headers.origin||new URL(req.headers.origin).host===req.headers.host,'仅支持同源请求');
   const key=req.headers['x-atelier'];check(/^[a-f0-9]{48}$/.test(key||''),'工坊身份无效');
   const body=[];let n=0;for await(const a of req){n+=a.length;check(n<24000000,'作品体积过大');body.push(a)}
   const d=JSON.parse(Buffer.concat(body).toString()),who=createHash('sha256').update(key).digest('hex');
   const task=serial.then(()=>api(d,who));serial=task.catch(()=>{});reply(res,200,await task)
  }catch(e){reply(res,400,{err:e instanceof SyntaxError||e instanceof TypeError||e.code?'数据格式不正确':e.message})}
 });
 function sweep(){run('DELETE FROM rooms WHERE stamp < ?',Date.now()-lifetime)}
 sweep();setInterval(sweep,3600000).unref();
 const bind=process.env.WORKSHOP_BIND||'127.0.0.1';
 server.listen(Number(process.env.WORKSHOP_PORT||48367),bind,()=>console.log('泰拉远征 · 创意工坊 http://'+bind+':'+server.address().port+'  '+build))
}

