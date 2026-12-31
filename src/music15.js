/* v15.1 · 只在游戏内播放用户提供的本地 MP3。换场交叉淡化、首尾相接、胜负音效时让位。 */
function createMusic15(sound,tracks,read,rng=Math.random){
 const list=tracks.filter(row=>row.scene==='battle');
 const byScene=new Map(tracks.filter(t=>t.scene!=='battle').map(t=>[t.scene,t]));
 const weight=list.reduce((n,t)=>n+t.weight,0);
 const choose=()=>{
  let point=rng()*weight;
  for(const t of list){if(point<t.weight)return t;point-=t.weight}
  return list[list.length-1]
 };
 // 过渡的快慢，单位秒。out 旧曲退场，hold 新曲先等多久，into 新曲升起。
 const CUE={
  open:{out:.3,hold:0,into:1.8},     // 第一次出声，或静音时换了场景
  home:{out:1.8,hold:.45,into:2.2},  // 回主界面
  map:{out:2.2,hold:.5,into:2.4},    // 主界面 → 远征地图
  back:{out:2,hold:.3,into:2.6},     // 战斗 → 地图，慢慢松下来
  battle:{out:1.1,hold:0,into:.45},  // 进战斗要利落
  soft:{out:2.6,hold:0,into:.45},    // 前奏很轻的战斗曲，旧曲多留一会儿垫着
  again:{out:0,hold:0,into:.9}       // 同一首接着放下一遍，上一遍的尾音自然收完
 };
 // 音效响起时音乐压到几成、压多久。进战斗和胜负会一直压到换曲。
 const DIP={deploy:[.42,7],win:[.4,7],lose:[.28,7],settlementTeam:[.5,1],settlementFail:[.32,2.6]};
 const CLEAR=20000,DULL=520,MUFFLED=1500;
 let selected=null,upcoming=null,serial=0,active=null,loading=null,later;
 const tails=new Set(),marks=new Map(),stock=new Map(),spare=[];
 const clock=()=>sound.ctx.currentTime;
 // 自己记住包络，不读 AudioParam.value：有的浏览器读到的不是正在变化的值。
 function levelAt(line,now){
  const e=line.env;let i=1;
  while(i<e.length&&now>=e[i][0])i++;
  if(i===e.length||now<=e[0][0])return i===e.length?e[i-1][1]:e[0][1];
  const [a,v]=e[i-1],[b,w]=e[i];
  return v+(w-v)*(now-a)/(b-a)
 }
 // 升用正弦、降用余弦，两曲叠在一起时总响度不塌。频率按倍数走。
 function glide(line,legs){
  const now=clock();let t=now,v=levelAt(line,now);
  const env=[[t,v]];
  for(const [to,span] of legs){
   const n=to===v?1:10;
   for(let i=1;i<=n;i++){
    const x=i/n;
    const y=i===n?to:line.log?v*(to/v)**x:to>v?v+(to-v)*Math.sin(x*Math.PI/2):to+(v-to)*Math.cos(x*Math.PI/2);
    env.push([t+span*x,y])
   }
   t+=span;v=to
  }
  line.env=env;line.p.cancelScheduledValues(now);line.p.setValueAtTime(env[0][1],now);
  for(let i=1;i<env.length;i++)line.p.linearRampToValueAtTime(env[i][1],env[i][0])
 }
 // 播放器在第一次点击时就备好并反复使用：苹果手机只放行点击当下启用过的播放器。
 function arm(){
  while(arm.n<4){arm.n++;const el=new Audio();el.preload='auto';el.playsInline=true;el.load();spare.push({el})}
 }
 arm.n=0;
 function free(slot){
  if(!slot||slot.disposed)return;
  slot.disposed=true;clearTimeout(slot.timer);tails.delete(slot);
  if(loading===slot)loading=null;
  if(active===slot)active=null;
  if(!slot.el)return;
  slot.el.ontimeupdate=slot.el.onended=slot.el.onloadedmetadata=null;
  slot.el.pause();slot.node.disconnect();slot.tone?.disconnect();slot.bus.disconnect();
  slot.el.removeAttribute('src');slot.el.load();URL.revokeObjectURL(slot.url);
  spare.push({el:slot.el,node:slot.node})
 }
 function expire(slot,seconds){
  clearTimeout(slot.timer);slot.timer=setTimeout(()=>free(slot),seconds*1000+90)
 }
 function fade(slot,seconds){
  glide(slot.gain,[[0,seconds]]);
  if(slot.pitch)glide(slot.pitch,[[DULL,seconds]]);
  expire(slot,seconds)
 }
 function retire(slot,cue){
  if(!slot)return;
  // 连续换场时，更早那首马上收掉，不让三首叠在一起。
  for(const old of tails)fade(old,.22);
  active=null;
  if(slot.el.paused&&cue!==CUE.again){keep(slot);free(slot);return}
  tails.add(slot);
  if(cue===CUE.again){expire(slot,Math.max(.4,(slot.el.duration||0)-slot.el.currentTime||.4));return}
  keep(slot);fade(slot,cue.out)
 }
 function keep(slot){
  const {row,el}=slot,t=el.currentTime||0;
  if(row.scene!=='battle')marks.set(row.id,row.to&&t>=row.to?row.from||0:t)
 }
 // 曲子可能就在页面里，也可能要现下。下一首提前备好，换场时不用等。
 function fetchTrack(row){
  const had=stock.get(row.id);
  if(had)return had;
  const pack=b=>b instanceof Blob?b:new Blob([b],{type:'audio/mpeg'});
  const raw=read(row.id);
  if(typeof raw?.then!=='function'){const b=pack(raw);stock.set(row.id,b);return b}
  const p=raw.then(b=>{b=pack(b);if(stock.get(row.id)===p)stock.set(row.id,b);return b},
   e=>{if(stock.get(row.id)===p)stock.delete(row.id);throw e});
  stock.set(row.id,p);return p
 }
 function ahead(){
  clearTimeout(later);
  later=setTimeout(()=>{
   if(!sound.on||!selected)return;
   const next=selected.scene==='map'?upcoming||=choose():byScene.get('map');
   for(const id of [...stock.keys()])if(![selected,upcoming,next].some(t=>t?.id===id))stock.delete(id);
   try{const p=next&&fetchTrack(next);p?.catch?.(()=>{})}catch(_){}
  },2600)
 }
 function open(row,name){
  const slot=loading={row,serial};
  const stop=()=>{
   free(slot);
   // 没下下来或没放出来：场景没变就过几秒再试一次。
   clearTimeout(open.retry);open.retry=setTimeout(start,5000)
  };
  const fire=blob=>{
   if(slot.disposed||loading!==slot)return;
   try{
    const c=sound.ctx,unit=spare.pop()||{el:new Audio()},el=slot.el=unit.el;
    slot.url=URL.createObjectURL(blob);
    slot.node=unit.node||c.createMediaElementSource(el);
    slot.bus=c.createGain();slot.bus.gain.value=0;
    slot.gain={p:slot.bus.gain,env:[[0,0]]};
    slot.tone=c.createBiquadFilter?.();
    if(slot.tone){
     slot.tone.type='lowpass';slot.tone.frequency.value=CLEAR;slot.tone.Q.value=.3;
     slot.pitch={p:slot.tone.frequency,env:[[0,CLEAR]],log:true};
     slot.node.connect(slot.tone).connect(slot.bus)
    }else slot.node.connect(slot.bus);
    slot.bus.connect(sound.music);
    el.loop=false;el.src=slot.url;
    const from=name!=='again'&&marks.get(row.id)||row.from||0;
    el.currentTime=from;
    // 有的浏览器在读到曲长之前不认起点，读到后再对一次。
    el.onloadedmetadata=()=>{if(from&&Math.abs(el.currentTime-from)>.8)el.currentTime=from};
    // 旧曲保持到新曲可播。取消过期的 play()，快速返回大厅不留重音。
    el.play().then(()=>{
     if(slot.disposed||slot.serial!==serial||!sound.on){free(slot);return}
     loading=null;
     const cue=CUE[active&&!active.el.paused||name==='again'?name:'open'];
     retire(active,cue);active=slot;
     sound.cur={k:sound.want,id:row.id,s:el,g:slot.bus};
     glide(slot.gain,cue.hold?[[0,cue.hold],[row.gain,cue.into]]:[[row.gain,cue.into]]);
     // 每首结尾都有几秒渐弱和空白：正文放完就接下一遍，不留空档。
     const next=()=>{if(active===slot&&!loading&&!slot.passed&&sound.on){slot.passed=true;open(row,'again')}};
     el.ontimeupdate=()=>{if(row.to&&el.currentTime>=row.to)next()};
     el.onended=()=>{
      if(!slot.passed)next();
      else if(active===slot&&!loading){el.currentTime=row.from||0;el.play().catch(()=>{});slot.passed=false}
     };
     ahead()
    }).catch(stop)
   }catch(_){stop()}
  };
  try{
   const b=fetchTrack(row);
   if(typeof b.then==='function')b.then(fire,()=>{if(loading===slot)stop()});else fire(b)
  }catch(_){stop()}
 }
 function start(){
  if(!sound.ctx){
   // 还没点过屏幕，浏览器不让出声；先把曲子备好，点下去就能响。
   clearTimeout(later);later=setTimeout(()=>{try{sound.on&&selected&&fetchTrack(selected).catch?.(()=>{})}catch(_){}},1500);
   return
  }
  arm();
  if(!selected||!sound.on||loading)return;
  if(active?.row===selected&&active.serial===serial){
   if(active.el.paused){
    // 取消静音：从零慢慢升回来。
    active.gain.env=[[0,0]];active.low=false;
    if(active.pitch)active.pitch.env=[[0,CLEAR]],glide(active.pitch,[[CLEAR,.01]]);
    glide(active.gain,[[active.row.gain,1.1]]);
    active.el.play().catch(()=>{})
   }
   return
  }
  const fighting=active?.row.scene==='battle';
  open(selected,selected.scene==='battle'?selected.soft?'soft':'battle':selected.scene==='map'?fighting?'back':'map':'home')
 }
 function set(scene){
  const kind=scene==='fight'||scene==='boss'?'battle':scene;
  if(selected?.scene!==kind){
   // 只在进入新战斗时用掉一次抽签，不使用局内随机数。恢复声道、静音切换均不重抽。
   selected=kind==='battle'?upcoming||choose():byScene.get(kind);
   if(kind==='battle')upcoming=null;
   serial++;free(loading)
  }else if(active?.low)raise(.7);
  sound.want=scene;start()
 }
 function raise(seconds){
  active.low=false;
  glide(active.gain,[[active.row.gain,seconds]]);
  if(active.pitch)glide(active.pitch,[[CLEAR,seconds]])
 }
 function dip(cue){
  const row=DIP[cue];
  if(!row||!active||!sound.on||active.el.paused)return;
  const [depth,hold]=row,low=active.row.gain*depth;
  active.low=true;
  glide(active.gain,[[low,.4],[low,hold],[active.row.gain,1.8]]);
  if(active.pitch)glide(active.pitch,[[MUFFLED,.4],[MUFFLED,hold],[CLEAR,1.8]])
 }
 function mute(off){
  if(off){free(loading);for(const s of [...tails])free(s);active?.el.pause()}else start()
 }
 function dismiss(span){
  clearTimeout(later);clearTimeout(open.retry);
  selected=null;serial++;free(loading);retire(active,{out:span})
 }
 return {dismiss,set,start,mute,choose,dip,get current(){return selected},get playing(){return active?.el}}
}
