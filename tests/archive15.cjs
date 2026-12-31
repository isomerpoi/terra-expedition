/* 从正式战局和本机记录验证统计，绝不访问玩家的浏览器存储。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=path.resolve(process.env.BASE||'src');
require(path.join(src,'_load'))('Game,DIFF,CHAP,OPS,META,MQ,OPEN,RULE,DAYS,LORE_GOALS');
const read=f=>fs.readFileSync(path.join(src,f+'.js'),'utf8');
const text=read('main'),head=text.slice(text.indexOf('const MV='),text.indexOf('/* 上次选的干员'));
const saved=new Map(),storage={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)};
const key='terra-expedition-meta';
const makeAPI=()=>Function('localStorage','toast','const TEST=false;let NET=null;\n'+read('archive15')+'\n'+head+'\nreturn {Archive15,read:()=>Archive15.read(metaRead()),syncLore,setNet:b=>NET=b?{}:null,metaRead,get meta(){return meta}};')(storage,()=>{});
const A=makeAPI(),F=A.Archive15;
assert.equal(A.read().history.length,0);
assert.equal(A.read().points,0);
assert.equal(F.id({seed:17},true),'net-17');assert.equal(F.id({seed:17,_netRun15:false},true),'solo-17');
assert.equal(F.slotFree({seed:17,_netRun15:true},{s:17}),false);
assert.equal(F.slotFree({seed:17,_netRun15:true},{s:23,netRun15:true}),false);
assert.equal(F.slotFree({seed:17,_netRun15:true},{s:17,netRun15:true}),true);
assert.equal(F.slotFree({seed:17},{s:17}),true);
assert.equal(F.slotFree({seed:17},{s:23}),false);
assert.equal(F.slotFree({seed:17},null),true);
const g0=new Game({team:['typhon','heidi','cerber'],seed:4242});
g0.practice=true;assert.equal(A.syncLore(g0,'win'),0);assert(!saved.has(key));
assert.equal(F.settle({}, {},g0,'win'),false);
const prior={p:9,counts:{start:5,final:2,stage2:3},al:{hope:2},runs:{'solo-91':{paid:13,start:1,final:1},'net-33':{start:1,paid:6}},un:['w_fair']};
saved.set(key,JSON.stringify(prior));
assert.equal(A.read().starts,5);assert.equal(A.read().paid,19);assert.equal(A.read().clears,2);assert.equal(A.read().history.length,0);
assert.equal(A.read().get('stage2'),3);
const g=new Game({seed:20010,team:['typhon','heidi','cerber'],hard:1});
A.syncLore(g);A.syncLore(g);
assert.equal(A.read().starts,6);assert.equal(A.read().history.length,0);
g.wins=2;g.lore=9;g.sx.lore9={start:1,scourge:2};A.syncLore(g);A.syncLore(g);
assert.equal(A.read().points,18);assert.equal(A.read().paid,28);
g.team[0].dmg=215;g.team[1].dmg=158;g.team[2].dmg=1;g.team[1].healed=43;g.team[0].kills=5;g.sx.lore9.final=1;
const paid=A.syncLore(g,'win');const s=A.read();
assert.equal(s.clears,3);assert.equal(s.points,9+paid);assert.equal(s.get('scourge'),2);
assert.equal(s.list('solo',1)[0].dmg,374);
assert.equal(s.history[0].kills,5);assert.equal(s.history[0].healed,43);assert.equal(s.history[0].wins,2);assert.equal(s.history[0].crew.length,3);
assert.deepEqual(A.metaRead().un,['w_fair']);
const before=saved.get(key);A.syncLore(g,'win');makeAPI().syncLore(g,'win');assert.equal(saved.get(key),before);
A.setNet(true);g._netRun15=true;A.syncLore(g,'win');A.setNet(false);A.syncLore(g,'win');assert.equal(A.read().history.length,2);
assert.equal(A.read().list('net').length,1);
console.log('PASS old records, practice excluded, incomplete campaign, duplicate settlement/reload, solo and online seed isolation');
const data={};for(let i=0;i<60;i++){
 const rec=data['solo-'+i]={start:1};assert(F.settle(data,rec,g,['win','lost','storm'][i%3],1720000000000+i));
}
assert.equal(F.read({runs:data}).history.length,60);
assert.equal(Object.values(data).filter(v=>v.crew15).length,24);
assert.equal(F.read({runs:data}).history[23].crew.length,3);
assert.equal(F.read({runs:data}).history[24].crew.length,0);
assert.equal(F.read({runs:{'solo-12':{end15:'bad'},'net-5':null}}).history.length,0);
console.log('PASS 60 summaries, 24 recent crews, incomplete metadata');
async function sample(){
 saved.clear();
 const log=[];
 for(let n=1;n<=6;n++){
  const hard=(n-1)%3,net=n%2===0,seed=n*7919;
  let game;
  const a=makeAPI();
  a.setNet(net);
  game=new Game({hard,seed,team:['typhon','hsguma','heidi'],me:-1,ui:{
   ask:async k=>{throw Error(k)},
   ev:async(k,d)=>{
    if(game._loreDirty||game._lorePaid!==game.lore||k==='over')a.syncLore(game,k==='over'?d.how:null)
   }}});
  const end=await game.run();const state=saved.get(key);
  a.syncLore(game,end);assert.equal(saved.get(key),state);
  const record=a.read().list(net?'net':'solo',hard)[0];
  assert.equal(record.how,end);
  for(const field of ['day','wins','den'])assert.equal(record[field],game[field]);
  for(const field of ['kills','dmg','healed','tank','downs'])assert.equal(record[field],game.team.reduce((s,m)=>s+m[field],0));
  log.push({seed,hard,net,end,day:record.day,kills:record.kills,wins:record.wins});
 }
 assert.equal(A.read().starts,6);assert.equal(A.read().history.length,6);
 assert.equal(A.read().clears,log.filter(o=>o.end==='win').length);
 if(process.argv[2])fs.writeFileSync(process.argv[2],saved.get(key));
 console.log('PASS six simulated expeditions including all difficulty / mode filters, each counted once',JSON.stringify(log))
}
sample().catch(e=>{console.error(e);process.exitCode=1});
