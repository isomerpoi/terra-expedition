/* 界园 6 · 纯表现层。战场阶段由同步战报决定。每局的播放位置只保存在这个客户端。 */
const JY_SCORE6=/*SCORE6*/[];
function scoreBattle6(B){
 const id=B?.final3?.id;
 if(id===4&&(B.final3.phase===2||B.foes.some(f=>f.j3?.rage)))return 3;
 if(id>=1&&id<=5)return 10+id;
 if(B?.boss)return 11;
 if(B?.j5?.gate?.region==='now')return 9;
 if(B?.j5?.gate)return 8;
 if(B?.den===3||B?.garden2?.trial&&!B.den)return 10;
 if(B?.den)return 9;
 if(B?.sg||B?.kr||B?.q?.x?.t==='scg'||B?.q&&GardenGauge4.tier(GardenGauge4.here(B.q))>=3)return 8;
 return 7
}
function scoreLand6(tier,opened){
 return tier===5||tier===9?6:tier>=4?5:tier===3?4:tier===2||opened?2:1
}
function createScore6(sound,baseTracks,read){
 const base=createMusic15(sound,baseTracks,read),tracks=JY_SCORE6,rec=new WeakMap(),bank=new Map(),tails=new Set();
 let owner=null,session=null,area=0,inside=false,battle=false,desired=0,serial=0,live=null,request=null,timer=0;
 const row=n=>tracks[n-1],time=()=>sound.ctx.currentTime;
 const position=(s,t)=>Math.max(0,t-s.at)+s.skip;
 function pointer(w,t=time()){return w.link&&t>=w.end?w.link:w}
 function active(){return live&&pointer(live)}
 const title=n=>('0'+n).slice(-2)+'　'+row(n).title;
 function show(){
  const e=document.querySelector('.vol23 [data-track6]');
  if(e)e.textContent=inside&&desired?title(active()?.n||desired):'音乐和音效'
 }
 // 不预读其他地图曲。解码时只保留当前曲及一条接续音轨。
 async function load(n){
  const hit=bank.get(n);
  if(hit)return hit;
  const track=row(n),ctx=sound.ctx;
  const fresh=(async()=>{
   let b=await read(track.id);
   if(b instanceof Blob)b=await b.arrayBuffer();
   else if(ArrayBuffer.isView(b))b=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
   if(b.byteLength!==track.bytes)throw Error('界园配乐不完整 '+n);
   return ctx.decodeAudioData(b)
  })();
  bank.set(n,fresh);
  try{return await fresh}catch(e){if(bank.get(n)===fresh)bank.delete(n);throw e}
 }
 function trim(keep){for(const k of bank.keys())if(!keep.includes(k))bank.delete(k)}
 function remember(w,t){
  if(!w||!w.s)return;
  const s=pointer(w,t);
  if(w.n===1&&t>=w.end)w.s.done=true;
  if(!s.combat)w.s.marks[s.n]=position(s,t)%s.buffer.duration
 }
 function output(w){
  const s=pointer(w);sound.cur={id:row(s.n).id,k:sound.want,g:w.bus,s:s.node};
  if(w.link===s){w.s.done=true;if(desired===1)desired=2;bank.delete(1);w.node.disconnect();w.g.disconnect();Object.assign(w,s);w.link=null;w.end=undefined}
  show()
 }
 function stream(w,n,buf,at,skip=0){
  const c=sound.ctx,node=c.createBufferSource(),g=c.createGain();
  node.buffer=buf;node.loop=n!==1;g.gain.value=row(n).gain;
  node.connect(g).connect(w.bus);
  node.start(at,skip);
  return {node,g,n,at,skip,buffer:buf,combat:w.combat}
 }
 function fade(w,t,dt,to){
  const p=w.bus.gain;
  if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);
  else{const v=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v,t)}
  p.linearRampToValueAtTime(to,t+dt)
 }
 function finish(w){
  if(!w||w.gone)return;
  w.gone=true;clearTimeout(w.free);
  for(const u of [w,w.link])if(u?.node){
   u.node.onended=null;
   try{u.node.stop()}catch(_){}
   u.node.disconnect();u.g.disconnect()
  }
  w.bus.disconnect();tails.delete(w)
 }
 function stop(sec){
  if(!live)return;
  for(const old of [...tails])finish(old);
  const w=live;live=null;remember(w,time());
  if(!sec){finish(w);return}
  tails.add(w);
  w.node.onended=null;fade(w,time(),sec,0);
  w.free=setTimeout(()=>finish(w),sec*1000+100)
 }
 // 用同一 AudioContext 的帧时钟安排首尾，页面降帧、后台标签或 CDP 断开都不会拉长停顿。
 async function follow(w){
  if(live!==w||w.link||w.pending||w.gone)return;
  w.pending=true;
  try{
   const b=await load(2);
   if(live!==w||w.gone)return;
   w.link=stream(w,2,b,Math.max(w.end,time()));
   if(time()>=w.end)output(w)
  }catch(e){if(live===w){console.warn('自有乾坤 · 即将重试',e);setTimeout(()=>follow(w),3200)}}
  finally{w.pending=false}
 }
 function begin(n,b){
  stop(battle?.78:1.35);
  const s=session,c=sound.ctx,bus=c.createGain(),combat=battle;
  const at=Math.ceil((time()+.033)*c.sampleRate)/c.sampleRate;
  const skip=(combat?0:s.marks[n]||0)%b.duration;
  bus.connect(sound.music);bus.gain.setValueAtTime(0,at);bus.gain.linearRampToValueAtTime(1,at+(combat?.55:1.5));
  const w=live={bus,combat,s};
  Object.assign(w,stream(w,n,b,at,skip));
  if(n===1){
   w.end=at+b.duration-skip;
   w.node.onended=()=>{
    if(live!==w)return;
    w.s.done=true;
    if(w.link)output(w);else follow(w)
   };
   follow(w)
  }
  trim(n===1?[1,2]:[n]);
  output(w)
 }
 function cancel(){
  clearTimeout(timer);serial++;request=null
 }
 function start(){
  if(!inside)return base.start();
  if(!desired||!sound.ctx||!sound.on||request||active()?.n===desired&&live.s===session)return;
  const n=desired,token=++serial;request=token;
  trim(n===1?[1,2]:[n]);
  load(n).then(b=>{
   if(token!==serial||!inside||!sound.on||desired!==n)return;
   request=null;begin(n,b)
  }).catch(e=>{
   if(token!==serial)return;
   request=null;console.warn('界园配乐 · 重试 '+n,e);timer=setTimeout(start,4000)
  })
 }
 function move(n){
  if(desired!==n){cancel();desired=n;show()}
  start()
 }
 function set(k){
  if(k==='home'||!G?.isJY||!tracks.length){
   if(inside){cancel();stop(1.2);trim([]);desired=0;owner=session=null;inside=battle=false;show()}
   return base.set(k)
  }
  if(owner!==G){
   if(!inside)base.dismiss(.95);
   cancel();stop(1);owner=G;inside=true;
   if(!rec.has(G))rec.set(G,{done:false,marks:{}});
   session=rec.get(G);
   area=location()
  }
  sound.want=k;battle=k==='boss'||k==='fight';
  if(battle)move(scoreBattle6(map2.fight||G.B));
  else{
   if(live?.n===1&&time()>=live.end)session.done=true;
   area=location();move(scoreLand6(area,session.done))
  }
 }
 function location(){
  const region=G?.sx?.jy?.gates6?.active;
  if(region)return region==='now'?9:region==='tomb'?6:region==='peak'?7:8;
  if(scene==='vault'||Underground.active)return 5;
  const m=G?.cur||G?.team?.[0],q=m&&G.map.cells[m.cell];
  return q?GardenGauge4.tier(GardenGauge4.here(q)):0
 }
 function land(value){
  if(!inside||G!==owner)return;
  area=value??location();if(!battle)move(scoreLand6(area,session.done))
 }
 function fight(F){
  if(inside&&owner===G&&battle&&F)move(scoreBattle6(F))
 }
 function mute(off){
  if(!inside){if(off)for(const w of [...tails])finish(w);return base.mute(off)}
  if(off){
   cancel();stop(0);for(const w of [...tails])finish(w);base.mute(true);
   if(!battle)desired=scoreLand6(area,session.done)
  }else start();show()
 }
 function dip(cue){
  if(!inside)return base.dip(cue);
  const dips={deploy:[.52,1],win:[.4,2],lose:[.28,3],settlementTeam:[.5,1],settlementFail:[.32,2.6]};
  const d=dips[cue];if(!live||!d||!sound.on)return;
  const now=time(),p=live.bus.gain;
  fade(live,now,.28,d[0]);p.setValueAtTime(d[0],now+.28+d[1]);p.linearRampToValueAtTime(1,now+1.1+d[1])
 }
 function info(){
  const a=active(),t=sound.ctx?.currentTime||0;
  return {n:a?.n||0,area,desired,inside,combat:battle,done:session?.done||false,
   position:a?position(a,t)%a.buffer.duration:0,loop:a?.node.loop,
   duration:a?.buffer.duration||0,start:a?.at,until:live?.end,link:live?.link?.at,
   keys:[...bank.keys()],title:inside&&desired?title(a?.n||desired):'',volume:sound.on?sound.level23:0}
 }
 return {set,start,land,fight,mute,dip,info,show,choose:base.choose,
  get current(){return inside?row(active()?.n||desired):base.current},
  get playing(){return inside?active()?.node:base.playing}}
}
