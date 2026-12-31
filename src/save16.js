/* 实时暂停票和存档票分开。用房间已有的临时消息传票，不写入战局回放。
   服务器标记每条消息的真实座位，只有收齐同一轮的全体同意，才一起请求服务器停表。
   36 发起，37 同意，38 拒绝或撤销，40 留给表情。 */
const Pause17=(()=>{
 let ballot=null;
 const seats=d=>d.seats.flatMap((s,i)=>s&&!s.left?[i]:[]);
 const enabled=P=>!!(P?.play&&P.cfg.un?.includes('vote17')&&P.room&&'hold' in P.room);
 const running=P=>!!(enabled(P)&&P===NET&&P.k.up&&P.room.state==='play'&&!P.room.hold&&!G?.over);
 const full=P=>seats(P.room).every(i=>P.room.seats[i].on);
 const active=P=>ballot?.P===P;
 function clear(reason){
  const a=ballot;if(!a)return;
  ballot=null;clearInterval(a.tick);a.h.remove();
  if(reason&&NET===a.P)toast(reason,1900);
  if(NET===a.P)a.P.panel?.()
 }
 function release(P){
  if(!P?.stop17)return;
  const {resolve}=P.stop17;P.stop17=null;resolve()
 }
 // 暂停只影响播放和操作。旧局仍用原存档流程，回放不执行历史暂停票。
 function room(P){
  const d=P.room;
  if(!d.hold)release(P);
  if(!active(P))return;
  const a=ballot;
  if(d.hold){
   if(a.all&&d.hold==='save'&&!P.stop17){
    let resolve;const wait=new Promise(r=>resolve=r);P.stop17={wait,resolve}
   }
   clear();return
  }
  if(!running(P)||!full(P)||a.people.join()!==seats(d).join())clear('队员离线或变动，本次暂停投票已取消');
  else if(!a.all&&d.vote?.length)clear('小队正在存档，本次暂停投票已取消')
 }
 // 战斗时优先用行动顺序下方的空位，避开血条和出手按键。
 function place(h){
  if(!document.body.classList.contains('fight')||h.parentElement!==document.body){
   h.style.removeProperty('left');h.style.removeProperty('top');return
  }
  const w=h.offsetWidth,b=h.offsetHeight,W=innerWidth,H=innerHeight;
  const rects=[...document.querySelectorAll('.hb,#bar.on,#team,#tools,#ord,#g10Tip,#nbar.on')].map(e=>{
   const r=e.getBoundingClientRect();
   return {r,weight:e.matches('.hb.e')?100:e.matches('#bar,#team,#tools,#ord')?50:e.matches('.hb')?4:1}
  }).filter(o=>o.r.width&&o.r.height);
  const top=Math.max(4,...['#ord','#tools'].map(s=>$(s)?.getBoundingClientRect().bottom||0))+4;
  let best=Infinity,pos;
  const xs=[(W-w)/2,W-w-10,10,(W-w)*.33,(W-w)*.67];
  const ys=[top,Math.round(H*.42-b/2),...rects.flatMap(({r})=>[r.bottom+5,r.top-b-5])];
  for(const y of ys)for(const x of xs){
   if(x<0||x+w>W||y<top||y+b>H-4)continue;
   let cost=0;
   for(const {r,weight} of rects){
    const dx=Math.max(0,Math.min(x+w,r.right+3)-Math.max(x,r.left-3));
    const dy=Math.max(0,Math.min(y+b,r.bottom+3)-Math.max(y,r.top-3));
    cost+=weight*dx*dy
   }
   if(cost<best){best=cost;pos={x,y}}
  }
  if(pos){h.style.left=Math.round(pos.x)+'px';h.style.top=Math.round(pos.y)+'px'}
 }
 function paint(a){
  if(a!==ballot)return;
  const {P,h,people,yes,by}=a,left=Math.ceil((a.until-performance.now())/1000);
  if(left<=0){
   if(a.all&&P.room?.vote?.includes(P.seat)&&!P.room.hold)P.k.send('hold',{on:1,no:1},0);
   clear(a.all?'暂停未成功，请稍后重试':'没能全票通过，游戏继续');return
  }
  const label=a.all?'已全票通过，正在暂停…':`需全票通过 · 剩余 ${left} 秒`;
  $('p',h).innerHTML=`<b>${esc(P.nick(by))}</b> 提议暂停 <em>${yes.size}/${people.length}</em>`;
  $('small',h).textContent=label;
  const voted=yes.has(P.seat),no=$('[data-veto17]',h),ok=$('[data-yes17]',h);
  no.textContent=voted?'撤回同意':'不同意';
  ok.textContent=voted?'已同意':'同意暂停';
  ok.disabled=!!a.pending||a.all||voted;no.disabled=!!a.pending||a.all;
  const d=document.querySelector('dialog[open]:modal');
  if(d&&!d.contains(h))d.appendChild(h);
  else if(!d&&h.parentElement!==document.body)document.body.append(h);
  place(h)
 }
 async function send(P,i,c){
  const r=await P.k.send('say',{i,c},0);
  if(!r?.ok&&NET===P)toast(esc(r?.err||'投票未送达，请重试'),1800);
  return !!r?.ok
 }
 async function start(P){
  if(!running(P)||ballot||P.room.vote?.length)return false;
  if(!full(P)){toast('还有队友离线，等大家到齐再投票',2000);return false}
  const id=1+crypto.getRandomValues(new Uint32Array(1))[0]%999999;
  return send(P,36,id)
 }
 function hear(P,by,i,c){
  if(i<36||i>38)return false;
  if(!running(P)||!Number.isInteger(c)||!full(P)||!seats(P.room).includes(by))return true;
  if(i===36){
   if(ballot||P.room.vote?.length)return true;
   const h=el('<div id="poll17" role="dialog" aria-label="投票暂停"><p></p><small></small><div><button type="button" data-veto17>不同意</button><button type="button" data-yes17>同意暂停</button></div></div>');
   const a=ballot={P,h,by,id:c,people:seats(P.room),yes:new Set([by]),until:performance.now()+30000};
   document.body.appendChild(h);
   h.onclick=async e=>{
    const b=e.target.closest('button');if(!b||a!==ballot||a.pending||a.all||b.disabled)return;
    a.pending=true;paint(a);sfx('click');
    await send(P,b.hasAttribute('data-veto17')?38:37,c);
    a.pending=false;paint(a)
   };
   a.tick=setInterval(()=>paint(a),300);
   if(P.seat!==by)sfx('joinRoom',.7);
   P.panel?.()
  }
  const a=ballot;
  if(!active(P)||a.id!==c||a.all||!a.people.includes(by))return true;
  if(performance.now()>=a.until){clear('暂停投票已过期');return true}
  if(i===38){clear(esc(P.nick(by))+(a.yes.has(by)?' 撤回了同意，游戏继续':' 没有同意暂停，游戏继续'));return true}
  a.yes.add(by);
  if(a.people.every(n=>a.yes.has(n))){
   a.all=true;a.until=performance.now()+10000;
   P.k.send('hold',{on:1},0).then(r=>{
    if(a===ballot&&r?.err)toast(esc(r.err),1800)
   })
  }
  paint(a);return true
 }
 function menu(P,h){
  const b=$('[data-vote17]',h);if(!b)return;
  b.disabled=!running(P)||!!ballot||!!P.room.vote?.length;
  $('small',b).textContent=active(P)?'暂停投票中':P.room.vote?.length?'请先完成存档投票':!full(P)?'等队友上线再投票':'所有真人同意后暂停，人机不计票';
  b.onclick=async()=>{if(b.disabled)return;b.disabled=true;sfx('click');if(await start(P)){if(h.isConnected&&h.parentNode===box)close()}else if(h.isConnected)b.disabled=false}
 }
 function down(P){if(active(P))clear('连接中断，暂停投票已取消')}
 function gone(P){if(!P||active(P))clear();release(P)}
 // 拦住会穿透暂停画面的地图和战斗快捷键。
 window.addEventListener('keydown',e=>{
  if(!NET?.stop17)return;
  if(!['Tab','Enter',' '].includes(e.key))e.preventDefault();
  e.stopImmediatePropagation()
 },true);
 return {enabled,active,hear,room,menu,down,gone}
})();
/* 联机存档：进度本来就记在房间服务上，这里管三件事——本机记住自己有哪几局、全队歇着时的画面、大厅里的存档列表。
   歇着和接着打都要在线的人里有一半同意。服务端见 terra_party.py 的 hold / peek。老服务端没有这些，按钮和天数就不显示，照旧能重返。 */
const Save16=(()=>{
 const KEY='terra-expedition-coop-saves',MAX=12,DAYS=14,HOLD='hold16';
 const ok=e=>e&&typeof e.code==='string'&&/^[2-9A-Z]{5}$/.test(e.code)&&typeof e.token==='string'&&Date.now()-e.t<DAYS*864e5;
 function list(){
  let l=[];
  try{l=JSON.parse(ls_.get(KEY))||[]}catch(e){}
  l=(Array.isArray(l)?l:[]).filter(ok);
  // 更新前只记了最后一个房间，收进来
  try{const o=JSON.parse(ls_.get(RK));if(ok(o)&&!l.some(e=>e.code===o.code))l.push(o)}catch(e){}
  return l.sort((a,b)=>b.t-a.t).slice(0,MAX)
 }
 const put=e=>ls_.set(KEY,JSON.stringify([e,...list().filter(o=>o.code!==e.code)].slice(0,MAX)));
 function drop(code){
  ls_.set(KEY,JSON.stringify(list().filter(e=>e.code!==code)));
  try{if(JSON.parse(ls_.get(RK))?.code===code)ls_.set(RK,null)}catch(e){}
 }
 /* 正在打的这一局：几号人、第几天，记一笔 */
 function mark(P=NET){
  if(!P?.play||!P.room||!G||G.over||G.practice||!G.team?.length)return;
  put({code:P.k.code,token:P.k.token,seat:P.seat,srv:P.k.base,t:Date.now(),day:G.day,lv:G.lv,hard:G.hard,
   ks:G.team.map(m=>m.k),lk:G.team.map(m=>m.lk||''),who:P.room.seats.map(s=>s?s.nick:null)})
 }
 setInterval(()=>mark(),5000);
 addEventListener('pagehide',()=>mark());
 const can=P=>!!P?.room&&'hold' in P.room;
 const names=l=>l.map(esc).join('、');
 /* 票数：谁同意了、一共要几个 */
 const yes=d=>d?.vote||[],lack=d=>Math.max(0,(d?.want||1)-yes(d).length);
 /* 队友提议存档：在“小队”按钮下面冒一小条，20 秒后收成按钮上的票数，不一直挡着沙盘 */
 let ask=null,shut='';
 const askOff=()=>{if(!ask)return;clearInterval(ask.tick);clearTimeout(ask.end);ask.h.remove();ask=null};
 function vote(P,was){
  const d=P.room,v=yes(d),on=P.play&&!d.hold&&!Pause17.active(P)&&v.length>0,me=P.seat;
  if(on)rmb.dataset.vote16=`${v.length}/${d.want}`;else{delete rmb.dataset.vote16;shut=''}
  if(!on||v.includes(me)||shut===String(v[0])){askOff();if(!d.hold&&P.play&&was&&!was.hold&&yes(was).includes(me)&&!v.includes(me)&&!P.undo16)toast('同意的人不够，存档提议已取消',1800);P.undo16=false;return}
  if(!ask){
   sfx('joinRoom',.7);
   const h=el('<div id="vote16" role="dialog" aria-label="存档休息投票"><p></p><div><button type="button" data-no16>暂不</button><button type="button" class="go16" data-yes16>同意</button></div></div>');
   document.body.append(h);
   const put=()=>{const a=rmb.getBoundingClientRect(),w=h.offsetWidth;h.style.visibility=rmb.checkVisibility()?'':'hidden';h.style.left=Math.max(8,Math.min(innerWidth-w-8,a.right-w))+'px';h.style.top=a.bottom+8+'px'};
   const hide=()=>{shut=String(yes(NET?.room)[0]);askOff()};
   h.onclick=async e=>{const b=e.target.closest('button');if(!b||NET!==P)return;sfx('click');if(b.hasAttribute('data-no16')){hide();return}b.disabled=true;if(!await save(P)&&b.isConnected)b.disabled=false};
   ask={h,tick:setInterval(put,200),end:setTimeout(hide,20000)};
   $('p',h).innerHTML='';requestAnimationFrame(put)
  }
  $('p',ask.h).innerHTML=`<b>${esc(d.seats[v[0]]?.nick||'队友')}</b> 提议存档休息<em>${v.length}/${d.want}</em>`
 }
 /* 小队面板里那颗按钮 */
 function label(P){
  const d=P.room,v=yes(d),mine=v.includes(P.seat);
  return v.length?mine?['撤回提议',`已同意 ${v.length}/${d.want}，等队友同意`]:['同意存档休息',`${esc(d.seats[v[0]]?.nick||'队友')} 提议，已同意 ${v.length}/${d.want}`]
   :['存档休息',(d.want||1)>1?`在线 ${d.want} 人同意后全队暂停，保留 ${DAYS} 天`:`全队暂停，进度保留 ${DAYS} 天`]
 }
 /* 全队歇着：盖住画面，看谁到了 */
 function hold(P,was){
  let h=document.getElementById(HOLD);const d=P.room;Pause17.room(P);vote(P,was);
  if(!P.play||!d?.hold){if(h){h.remove();if(was?.hold)toast(d?.seats.every(s=>!s||s.left||s.on)&&d.seats.filter(s=>s&&!s.left).length>1?'小队到齐，继续远征':'继续远征',1500)}return}
  const away=d.seats.map((s,i)=>s&&!s.left&&!s.on?i:-1).filter(i=>i>=0),me=P.seat,v=yes(d),mine=v.includes(me);
  const paused=!!P.stop17;
  if(!h){
   const tag=paused?'dialog':'div';
   h=el(`<${tag} id="${HOLD}" role="dialog" aria-modal="true" aria-label="${paused?'远征已暂停':'远征存档'}"><section></section></${tag}>`);
   $('#stage').append(h);h.onclick=e=>press(e);
   if(paused){h.oncancel=e=>e.preventDefault();h.showModal()}
  }
  const by=d.hold==='save'&&d.seats[d.hby],team=P.cfg?.team||[];
  const line=paused?'全票通过，倒计时已停。':away.length?by?`${esc(by.nick)} 提议存档休息，进度停在原处。`:'大家都离开后，进度自动存好了。':by?`${d.hby===me?'你':esc(by.nick)+' '}提议存档休息，进度停在原处。`:'进度停在原处。';
  $('section',h).innerHTML=`<header><small>${esc(P.k.code)}${G?.day?` · 第 ${G.day} 天`:''}</small><h3>${paused?'远征已暂停':away.length?'等待队友归队':'远征已存档'}</h3></header>
   <p>${line}${away.length?'人到齐会自动继续。':paused?'准备好了就点「继续远征」。':''}${v.length?`<b>${names(v.map(i=>d.seats[i].nick))} 想继续，再有 ${lack(d)} 人同意就接着打。</b>`:''}</p>
   <ul>${team.map((k,i)=>{const s=d.seats[i];return `<li class="${!s||s.left?'ai16':s.on?'on16':''}">${av({k,d:dress(k,P.cfg.looks?.[i]||null,P.cfg.hard)})}<span><b>${s?esc(s.nick)+(i===me?'（你）':''):'电脑'}</b><small>${esc(OPS[k]?.cn||'')}</small></span><em>${!s?G?.team?.[i]?.human?'房主指挥':'AI 协战':s.left?'已离队':v.includes(i)?'同意继续':s.on?'已到':'未到'}</em></li>`}).join('')}</ul>
   <div class="act16"><button type="button" data-out>${paused?'存档离开':'离开'}</button><button type="button" class="go16" data-go16>${mine?`撤回同意 ${v.length}/${d.want}`:v.length?`同意继续 ${v.length}/${d.want}`:away.length?'不等了，继续':'继续远征'}</button></div>
   <footer>${away.length?`继续后由 AI 代 ${names(away.map(i=>d.seats[i].nick))} 行动，本人随时可以归队。<br>`:''}进度保留 ${DAYS} 天，从“联机大厅”的联机存档进入。请用同一台设备、同一个浏览器。</footer>`
 }
 async function press(e){
  const b=e.target.closest('button'),P=NET;if(!b||!P)return;
  sfx('click');
  if(b.hasAttribute('data-out')){rest(P);return}
  b.disabled=true;const r=await P.k.send('hold',yes(P.room).includes(P.seat)?{on:0,no:1}:{on:0},2);
  if(r?.err&&b.isConnected){b.disabled=false;toast(esc(r.err),2000)}
 }
 /* 存好就走：位置留着 */
 function rest(P){mark(P);Pause17.gone(P);P.k.send('hold',{on:1,out:1},1);P.k.close();NET=null;netBar('');gone();lobby('hall151');toast('进度已存好，随时回来继续',2000)}
 async function save(P){
  if(Pause17.active(P)){toast('请先完成暂停投票',1600);return false}
  const no=yes(P.room).includes(P.seat);P.undo16=no;
  const r=await P.k.send('hold',no?{on:1,no:1}:{on:1},2);
  if(r?.err){toast(esc(r.err),2600);return false}
  sfx('confirm');if(no)toast('已撤回存档提议',1300);else if(r?.lack)toast(`已提议存档休息，还差 ${r.lack} 人同意（60 秒内有效）`,2600);
  return !!r
 }
 function gone(){Pause17.gone(NET);document.getElementById(HOLD)?.remove();askOff();shut='';delete rmb.dataset.vote16}
 /* 大厅列表 */
 const ago=t=>{const m=Math.max(0,(Date.now()-t)/6e4);return m<2?'刚刚':m<60?(m|0)+' 分钟前':m<1440?(m/60|0)+' 小时前':(m/1440|0)+' 天前'};
 function row(e,s){
  const ks=(s?.team||e.ks||[]),who=(s?s.seats.map(x=>x&&!x.left?x.nick:null):e.who||[]).filter((n,i)=>n&&i!==(s?.seat??e.seat)),on=s?s.seats.filter((x,i)=>x&&x.on&&i!==s.seat).map(x=>x.nick):[];
  return `<div class="sv16" data-code="${esc(e.code)}"><button type="button" class="resumeNet151" data-j="${esc(e.code)}">${ks.filter(k=>OPS[k]).map((k,i)=>av({k,d:dress(k,e.lk?.[i]||null,e.hard)})).join('')}<span><strong>${s?.state==='lobby'?'未启程的房间':e.day?`第 ${e.day} 天`:'联机远征'}${who.length?` · 与 ${names(who)}`:' · 单人带队'}</strong><small>${on.length?`<i>${names(on)} 正在线上</i>`:ago(e.t)}${e.day?` · ${DIFF[e.hard]?.n||''}`:''}</small></span><em>继续</em></button><button type="button" class="del16" data-jx="${esc(e.code)}" title="放弃这一局" aria-label="放弃这一局">×</button></div>`
 }
 async function paint(E){
  const L=list();if(!E)return;
  const draw=st=>{const l=L.map((e,i)=>[e,st?.[i]]).filter(([,s])=>!st||s!==null);E.hidden=!l.length;E.innerHTML=l.length?`<h5>联机存档<small>${l.length} 局${can16?` · 保留 ${DAYS} 天`:''}</small></h5><div>${l.map(([e,s])=>row(e,s)).join('')}</div>`:''};
  let can16=false;draw(null);if(!L.length)return;
  // 分开核对，服务不可用时保留本地记录，避免把临时离线当成房间过期。
  const states=L.map(()=>undefined);
  await Promise.all([SRV,SIX29].map(async url=>{
   const link=new Link(url),group=L.map((e,i)=>({e,i})).filter(({e})=>(e.srv||SRV)===link.base);
   if(!group.length)return;
   const r=await link.api('peek',{l:group.map(({e})=>({code:e.code,token:e.token}))});
   if(!E.isConnected||!Array.isArray(r.l)||r.l.length!==group.length)return;
   can16=true;
   group.forEach(({e,i},j)=>{states[i]=r.l[j];if(r.l[j]===null)drop(e.code)});
   draw(states)
  }))
 }
 async function quit(b){
  if(!b.dataset.sure){b.dataset.sure=1;b.textContent='放弃';b.classList.add('sure16');setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='×';b.classList.remove('sure16')}},3000);return}
  const e=list().find(o=>o.code===b.dataset.jx);b.disabled=true;
  if(e){const r=await new Link(e.srv||SRV).api('leave',{code:e.code,token:e.token});if(r.net){b.disabled=false;toast(noSrv(),2200);return}drop(e.code)}
  const E=b.closest('.saves16');b.closest('.sv16')?.remove();if(E&&!E.querySelector('.sv16'))E.hidden=true
 }
 return {list,drop,mark,hold,label,rest,save,can,gone,paint,quit,DAYS}
})();
