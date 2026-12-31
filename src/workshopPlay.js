/* 工坊只接管作品、房间和输入。编队、地图、行动、战斗与背包都由原版界面呈现。 */
const WorkshopPlay=(()=>{
 let choosing=null;
 function choose(ctx,options){
  ctx.release();const old=WorkshopRules.clone(PF),team=mates.slice();
  return new Promise(resolve=>{
   choosing={...options,done:v=>{Object.assign(PF,old);mates=team;lobby();resolve(v)}};
   PF.hard=options.hard??PF.hard;
   if(options.k&&opOpen(options.k))PF.k=options.k;
   if(options.lk)PF.lk[PF.k]=options.lk;
   if(mates.includes(PF.k))mates=fillOf([PF.k]);
   lobby('solo')
  })
 }
 function finish(v){if(!choosing)return;const {done}=choosing;choosing=null;done(v)}
 return {get choosing(){return choosing},choose,finish}
})();
async function workshopPlay(ctx,state){
 const {R,b,select,input,esc:E,icon,announce,dialog,closeDialog,send,safe}=ctx;
 const {record,trial}=state,back=()=>trial?ctx.edit(record):ctx.home();
 let room=state.room,root,timer,stopped=false,choosing=false;
 const me=()=>room?.me??0,host=()=>room&&me()===room.host,dm=()=>!!room&&me()===room.dm&&room.dm>=0;
 const party=()=>room&&room.mode!=='solo';
 const ident=i=>E(room?.members[i]?.nick||'助战');
 const title=(v,w)=>`<div class="ws-title"><i>${v}</i><b>${E(w)}</b></div>`;
 const img=(a,k)=>`<img class="ws-face" src="${url(a+'/'+k)}" alt="">`;
 const messages=()=>room.messages.map(([i,v])=>`<p><b>${ident(i)}</b>　${E(v)}</p>`).join('');
 const call=(op,d={})=>send(op,{code:room.code,...d});
 async function formation(member){
  choosing=true;clearTimeout(timer);
  const choice=await WorkshopPlay.choose(ctx,{title:room?.title||state.doc.title,network:!!party(),host:host(),limit:room?.limit,k:member?.k,lk:member?.lk,hard:state.doc?.hard??room?.hard});
  choosing=false;return choice
 }
 function lobbyRoom(){
  if(stopped||choosing)return;
  if(!root?.isConnected)root=ctx.show('play');
  const u=room.members[me()],limit=room.limit,ownSeat=me()<limit,roster=room.members.slice(0,limit);
  root.classList.toggle('ws-six',limit>3);
  const seat=(m,i)=>`<section class="ws-member ${m?'':'vacant'}">${m?img('p',OPS[m.k].id):icon('start')}<div><small>${i===room.dm?'团长兼任':i===room.host?'房主':'队员 0'+(i+1)} ${i===me()?'· 我':''}</small><strong>${m?E(m.nick):'等待加入'}</strong>${m?E(OPS[m.k].cn):room.fill===false?'空席不补 AI':'AI 可助战'}</div><b>${m?m.ready?'已就绪':'整备中':'＋'}</b></section>`;
  root.innerHTML=`<div class="ws-top">${b('back','‹　工坊','back')}${title('PARTY　/　'+R.modes[room.mode],room.title)}${b('invite',room.code+'　复制','yellow')}</div>
   <div class="ws-station ${room.dm>=0?'host':''}"><div><small>${room.id?room.id+' · V'+room.rev:'本局快照'}</small><h2>${R.modes[room.mode]}${limit>3?' · 六人房':''}</h2>${room.dm>=0?'<b>团长　'+ident(room.dm)+'</b>':''}</div></div>
   <aside class="ws-panel ws-prepare"><h3>${limit>3?'六人房':'出发准备'} <small>${roster.filter(Boolean).length} / ${limit}</small></h3>
   <div class="ws-roster4">${roster.map(seat).join('')}</div>
   <div class="ws-row">${ownSeat?b('unit','编队 / 幻化','grow'):''}${host()?b('start','开始行动　›','yellow grow'):b('ready',u.ready?'取消准备':'准备','yellow grow')}</div>
   <p>${room.dm===limit?'独立团长不占队伍席位。':''}分享房间码，邀请同伴加入。开局后队伍锁定。</p>
   <div class="ws-row">${b('say','队内消息','dark grow')}${b('leave',host()?'解散房间':'退出房间','warn')}</div><div class="ws-feed">${messages()}</div></aside>`;

  ctx.listen(safe(async key=>{
   if(key==='back'){stopped=true;clearTimeout(timer);return back()}
   if(key==='invite')return ctx.share(room.code);
   if(key==='say'){let line='';return dialog('队内消息',input('msg','消息','',180),async()=>{closeDialog();await update('say',{text:line})},(_,v)=>line=v,'发送')}
   if(key==='unit'){
    const crew=await formation(u);
    lobbyRoom();pollRoom();
    if(crew)return update('ready',{ready:false,k:crew.team[0],lk:crew.looks[0],crew})
   }
   if(key==='leave')return dialog('离开房间',host()?'解散当前准备室？':'放弃当前席位？',()=>update('leave'),null,'确认');
   if(key==='ready')return update('ready',{ready:!u.ready});
   if(key==='start')return update('start')
  }))
 }
 async function update(op,d){
  const r=await call(op,d);
  if(stopped||choosing||r.same||r.v<room.v)return;
  if(r.left){stopped=true;clearTimeout(timer);return ctx.leave(room.code)}
  room=r;
  if(room.game){clearTimeout(timer);stopped=true;return start(room.game)}
  lobbyRoom()
 }
 function pollRoom(){
  clearTimeout(timer);if(stopped||choosing)return;
  timer=setTimeout(async()=>{try{await update('poll',{v:room.v})}catch(e){if(!stopped)announce(e.message)}pollRoom()},900)
 }
 if(room&&!room.game){
  if(state.onlineSolo){
   const crew=await formation(room.members[0]);if(!crew){await call('leave');return ctx.leave(room.code)}
   room=await call('start',{crew})
  }else{lobbyRoom();pollRoom();return}
 }
 if(room)return start(room.game);
 if(!trial&&!state.tape&&ctx.get('nativeSave')){
  return dialog('保留上次的工坊进度？','<p>新局会替换上次的工坊单人进度。常规远征和草稿不受影响。</p>'+b('old','继续上次进度','block'),k=>k==='old'?workshopPlay(ctx,ctx.get('nativeSave')):workshopPlay(ctx,{...state,tape:[]}),null,'开始新局')
 }
 if(state.build&&state.build!==ctx.build)throw Error('需要原工坊版本继续这次行动');
 const doc=R.verify(state.doc);
 let cfg=state.cfg;
 if(!cfg){
  const v=await formation();if(!v)return back();
  cfg=R.setup({...v,mode:'solo',ftkround:true,seed:1+Math.floor(Math.random()*2147483645)})
 }
 return start({doc,cfg,tape:state.tape||[]});
 async function start(data){
  ctx.release();stopped=true;clearTimeout(timer);
  const {doc,cfg}=data,tape=data.tape.slice();
  let pos=0,live=true,overlay,opened=false,aim='',tab='stage',wake,loop,active=false,moveId=0,sent=false,notice='',task='',retry=0;
  let enemy='slime',card='',item='med',target=0,attr='awr',full=dm(),view=false,queued=Promise.resolve();
  const ws={cfg,doc,me:me(),cardPage:me()<cfg.limit?Math.floor(me()/3):0,fast:!!tape.length,attach,ask,op,over,exit,refresh,get pos(){return pos},get room(){return room}};
  function persist(){
   if(room||trial||ws.fast||!live)return;
   try{ctx.put('nativeSave',{doc,cfg,tape,build:ctx.build})}catch{toast('工坊进度保存失败，请检查存储空间',3000)}
  }
  function signal(){const f=wake;wake=null;f?.()}
  function received(r){
   if(!live||r.same||r.v<room.v)return;
   const extra=r.game;
   if(extra.from>tape.length)return;
   for(let j=tape.length-extra.from;j<extra.tape.length;j++)tape.push(extra.tape[j]);
   const last=room.messages.at(-1);room=r;
   if(last?.join()!==room.messages.at(-1)?.join()&&room.messages.length){
    const [i,v]=room.messages.at(-1);toast(ident(i)+'　'+E(v),3600)
   }
   signal();refresh(true)
  }
  async function poll(){
   if(!live||!room)return;
   try{const r=await call('poll',{v:room.v,from:tape.length});if(retry){notice='已重新连线';retry=0}received(r)}
   catch(e){if(!retry++)toast('工坊连接中断，正在重连',2200)}
   if(live)loop=setTimeout(poll,retry||document.hidden?2100:480)
  }
  function dispatch(a){
   queued=queued.then(async()=>{
    if(!live)return;
    if(room?.paused)throw Error('房间暂停中');
    if(room)received(await call('act',{seq:tape.length,a,from:tape.length}));
    else{tape.push(R.clone({a,by:0}));signal()}
   }).catch(e=>{if(!live)return;notice=e.message;toast(E(e.message),2200);if(a.t==='answer'){sent=false;moveId++;signal()}refresh(true)});
   return queued
  }
  function op(v){
   if(!active||ws.me===cfg.limit||room?.paused)return false;
   if(!room){try{ws.g.side({t:'op',v},0);tape.push({a:{t:'op',v:R.clone(v)},by:0});pos++;persist();return true}catch{return false}}
   dispatch({t:'op',v});return true
  }
  function restoreBoard(){
   if(!ws.g||!live)return;
   const g=ws.g;g.wsSight=dm()&&full;
   for(const q of g.map.cells){
    const visible=g.wsSight||q.seen;
    if(!visible&&(q.actor||q.pin))unpin(q);
    q.vis=+visible;GROW.delete(q)
   }
   dayTo=g.night()?0:1;dirty=maskD=lblD=true;
   if(scene==='map'){pinsNear(1);top();cards();airOf(g.q(g.cur||g.team[0]))}
  }
  function effect(a){
   if(ws.fast||!live)return;
   if(a.op==='tell'||a.op==='line'){
    notice=ws.g.narration;const text=overlay.querySelector('.ws-voice');text.textContent=notice;text.hidden=false;
    clearTimeout(view);view=setTimeout(()=>text.hidden=true,9000)
   }
   if(a.op==='gear')toast(ws.g.team[a.target].cn+' 收到 '+GEAR[a.key].n);
   if(a.op==='jump'||a.op==='next')stageTo=-1;
   if(a.op==='gift')toast(ws.g.team[a.target].cn+' 收到 '+ITEMS[a.key].n);
   if(a.op==='focus')camTo(homeAt(ws.g.map.cells[a.at]),480);
   restoreBoard();refresh(true);
   if(!ws.g.B&&map2.redraw&&!R.interrupt(ws.g,task))map2.redraw()
  }
  function clearChoice(){
   map2.plan=map2.rg=map2.redraw=map2.pick=map2.hov=null;reachS=pathS=selQ=null;dirty=true;setBar();tipE.className='';
   if(box.className&&!TP)close()
  }
  async function ask(n,d){
   const g=ws.g,by=d.wsBy??g.owner(d.m),mine=by===ws.me;
   task=n;active=true;sent=false;let openedAt=-1;moveId++;
   while(live&&G===g){
    if(pos<tape.length){
     const {a,by:actor}=tape[pos++];
     if(a.t==='answer'){
      if(actor!==by||n!==a.n||a.hash!==g.signature())throw Error('工坊行动校验不一致，第 '+pos+' 步 '+n);
      moveId++;active=false;persist();return R.clone(a).v
     }
     g.side(a,actor);effect(a);persist();
     if(R.interrupt(g,n)){moveId++;active=false;if(!ws.fast)clearChoice();return {wsInterrupt:true}}
     continue
    }
    if(ws.fast){ws.fast=false;prep(g.map);await rebuild(g);restoreBoard();continue}
    if(openedAt!==moveId&&!room?.paused){
     openedAt=moveId;const tag=moveId;persist();refresh(true);
     if(mine){
      notice='';Promise.resolve(ASK[n](d)).then(v=>{
       if(live&&G===g&&tag===moveId&&!sent){
        sent=true;dispatch({t:'answer',n,v,hash:g.signature()})
       }
      }).catch(e=>{console.error(e);toast(E(e.message),4200)})
     }else{
      notice='等待 '+ident(by)+' · '+d.m.cn;
      refresh(true)
     }
    }
    if(pos===tape.length)await new Promise(r=>wake=r)
   }
   return new Promise(()=>{})
  }
  let rank='foe',weapon=R.gear[0],pool=false,immediate=null,stageTo=-1,stageFrom=-1,seatWatch,layoutFrame=0;
  let draftCard={title:'途中见闻',story:'',pick:'上前调查',attr:'',ok:'',fail:'',other:'',after:''};
  // 使用实际 HUD 边缘，在战斗、旋转屏幕及卡片换行后重新收边。
  function placePanel(){
   if(!live||layoutFrame)return;
   layoutFrame=requestAnimationFrame(()=>{
    layoutFrame=0;if(!overlay?.isConnected)return;
    const board=stage.getBoundingClientRect(),h=board.height;
    let low=h-8,high=8;
    for(const e of $$('#team .hero10,#team,#tools')){
     const r=e.getBoundingClientRect();if(!r.height||!r.width)continue;
     if(r.top>board.top+h*.4)low=Math.min(low,r.top-board.top-12);
     else if(r.bottom-board.top<h*.45)high=Math.max(high,r.bottom-board.top+8)
    }
    overlay.style.setProperty('--ws-height',Math.floor(low-high)+'px');
    overlay.style.setProperty('--ws-y',Math.ceil(high)+'px')
   })
  }
  function note(){
   const d=draftCard;
   const h=el(`<dialog class="ws-dia ws-native-dialog ws-inscribe"><header><strong>现场编写奇遇</strong>${b('cancel','×','square')}</header>
   <div class="ws-body">
    ${input('title','牌名',d.title,40)}${input('story','公开旁白',d.story,480,'area')}
    <div class="ws-row">${input('pick','行动',d.pick,42)}${select('attr','检定 · 三格取二',{'':'直接通过',...AT},d.attr)}</div>
    ${input('ok','成功叙述',d.ok,140)}${input('fail','失败叙述',d.fail,140)}
    <div class="ws-row">${input('other','另一条选择（可不填）',d.other,42)}${input('after','对应叙述',d.after,140)}</div>
    ${select('vote','选择权',{lead:'当前队员',vote:'小队表决'},d.vote?'vote':'lead')}
    <p role="alert"></p>
   </div><footer>${b('drop','点格落牌')}${b('card','立即翻牌','yellow')}</footer></dialog>`,overlay);
   h.addEventListener('close',()=>h.remove(),{once:true});h.onchange=e=>e.stopPropagation();
   h.onclick=e=>{
    e.stopPropagation();const op=e.target.closest('[data-wa]')?.dataset.wa;if(!op)return;
    if(op==='cancel'){h.close();return}
    const v=Object.fromEntries($$('[data-bind]',h).map(x=>[x.dataset.bind,x.value.trim()]));
    v.vote=v.vote==='vote';
    if(!v.story||!v.title){$('[role=alert]',h).textContent='请填好牌名和公开旁白。';return}
    if(op==='drop'&&scene!=='map'){$('[role=alert]',h).textContent='请回到地图后再落牌。';return}
    draftCard=v;h.close();opened=false;
    if(op==='drop'){immediate=v;aim='drop';toast('点一处空格，放下「'+E(v.title)+'」')}
    else dispatch({t:'dm',op:'card',live:v});
    refresh(2)
   };
   h.showModal()
  }
  function director(g){
   const keys=R.roster(g);
   if(!keys.includes(enemy))enemy=keys[0];
   const encounter=Object.fromEntries(keys.map(k=>{const v=g.enemies[k];return [k,(v.boss?'首领 · ':v.elite?'精英 · ':'')+v.cn]}));
   const c=g.c;
   if(!c.events.length)pool=true;
   const stack=pool?R.deck(g).map(e=>[e.id,e.t]):c.events.map(e=>[e.id,e.title]);
   if(!stack.some(([k])=>k===card))card=stack[0]?.[0]||'';
   if(stageFrom!==g.mq.s||stageTo<0||stageTo>=g.story.length){stageFrom=g.mq.s;stageTo=Math.min(g.mq.s+1,g.story.length-1)}
   const story=g.official?Object.fromEntries(g.story.map((s,i)=>[i,(i+1)+' · '+step11(g,s).n])):null;
   return `<div class="ws-row">${b('eyes',full?'切队员视野':'切全图','purple grow')}${b('focus','标记')}${b('pause',room.paused?'继续':'暂停')}</div>
    <div class="ws-row">${b('reveal','揭雾')}${b('fog','遮雾')}${b('next',g.official?'推进主线':'下一幕','yellow grow',g.official&&g.mq.s===g.story.length-1?'disabled':'')}</div>
    ${story?`<div class="ws-row">${select('phase','主线　'+(g.mq.s+1)+' / '+g.story.length,story,stageTo)}${b('jump','跳转')}</div>`:''}
    <div class="ws-section">地格投放</div>
    <div class="ws-row">${select('enemy','敌群',encounter,enemy)}${select('rank','编制',{foe:'原编制',pack:'两人小队',elite:'精英',boss:'首领'},rank)}${b('foe','投敌','pink')}</div>
    <div class="ws-row">${c.events.length?b('pool',pool?'原版池':'剧本牌'):''}${select('card',pool?'官方奇遇':'作者奇遇',Object.fromEntries(stack),card)}${b('drop','落牌')}${b('card','翻牌')}</div>
    ${b('inscribe','＋　现场编写奇遇','block')}
    <div class="ws-section">天象与时段</div><div class="ws-row">${Object.keys(R.weather).map(k=>b('sky:'+k,({sun:'晴',rain:'雨',fog:'雾',night:'夜',day:'昼'})[k],'grow')).join('')}</div>
    <div class="ws-section">队员指令</div>
    <div class="ws-row">${select('target','指定队员',Object.fromEntries(g.team.map(m=>[m.i,(g.team.length>3?(m.i+1)+' · ':'')+m.cn])),target)}${select('attr','属性',AT,attr)}${b('test','检定')}</div>
    <div class="ws-row">${select('item','物资',Object.fromEntries(R.items.map(k=>[k,ITEMS[k].n])),item)}${b('gift','发物资')}</div>
    <div class="ws-row">${select('weapon','装备',Object.fromEntries(R.gear.map(k=>[k,GEAR[k].n])),weapon)}${b('gear','发装备')}</div>
    <div class="ws-row"><input placeholder="描述眼前的情景" maxlength="240">${b('tell','播报','yellow')}</div>
    <small>${g.pending.length?'排队等待下次部署 · '+g.pending.length:'战斗或事件中的翻牌、检定与换幕将在下一次部署执行。'}</small>
    ${g.official?b('endSession','结束带团','warn block'):''}`
  }
  function attach(){
   overlay=el(`<section class="atelier15 ws-control"><div class="ws-voice" hidden></div><button class="ws-tab" data-wa="panel"></button><aside hidden></aside></section>`,stage);
   overlay.style.setProperty('--rostrum','url("'+url('stage15/rostrum')+'")');
   overlay.addEventListener('pointerdown',e=>e.stopPropagation());
   overlay.addEventListener('wheel',e=>e.stopPropagation());
   overlay.onclick=e=>{e.stopPropagation();const a=e.target.closest('button[data-wa]');if(a)Promise.resolve(control(a.dataset.wa)).catch(err=>toast(E(err.message)))};
   overlay.onchange=e=>{const v=e.target.value;switch(e.target.dataset.bind){case 'rank':rank=v;break;case 'phase':stageTo=Number(v);break;case 'weapon':weapon=v;break;case 'enemy':enemy=v;break;case 'card':card=v;break;case 'item':item=v;break;case 'target':target=Number(v);break;case 'attr':attr=v;break}};
   stage.addEventListener('pointerdown',drop,true);stage.addEventListener('pointerup',releaseDrop,true);
   if(full){ws.g.wsSight=true;for(const q of ws.g.map.cells)q.vis=1}
   seatWatch=new ResizeObserver(placePanel);
   for(const node of [stage,$('#team'),$('#tools')])if(node)seatWatch.observe(node);
   placePanel();refresh(true);if(room)poll()
  }
  let location;
  function drop(e){
   if(!aim||scene!=='map'||overlay.contains(e.target)||e.target.closest('#box.on,#hud button,#bar'))return;
   const b=stage.getBoundingClientRect();location={x:e.clientX,y:e.clientY,id:e.pointerId,b};e.preventDefault();e.stopImmediatePropagation()
  }
  function releaseDrop(e){
   const p=location;if(!p||p.id!==e.pointerId)return;
   location=null;e.preventDefault();e.stopImmediatePropagation();
   if(Math.hypot(p.x-e.clientX,p.y-e.clientY)>12)return;
   const q=pickCell(e.clientX-p.b.left,e.clientY-p.b.top);
   if(!q)return toast('请点选地图内的地格');
   const op=aim;aim='';dispatch({t:'dm',op,at:q.i,key:op==='foe'?enemy:card,rank,pool,live:immediate,area:true});immediate=null;refresh(true)
  }
  function refresh(force=false){
   if(!live||!overlay)return;
   const g=ws.g,btn=$('.ws-tab',overlay),panel=$('aside',overlay);
   const label=room?.paused?'暂停中':aim?'点地图 · 取消':dm()?full?'团长 · 全图':'团长 · 队员':party()?'队伍':'剧本';
   const status=room?.game?.prompt,wait=party()&&status&&status.by!==me()?' · '+ident(status.by):'';
   if(btn.dataset.s!==label+wait){btn.dataset.s=label+wait;btn.innerHTML=(dm()?'<i></i>':'')+E(label)+wait}
   panel.hidden=!opened;overlay.classList.toggle('spread',opened);if(!opened||!force)return;
   placePanel();
   const before=panel.scrollTop;
   const nav=`<header class="${dm()?'with-screen':''}"><b>${dm()?'团长控场台':R.modes[cfg.mode]}</b>${b('panel','×','square')}</header>
    <div class="ws-row">${g.official?'':b('yaw','旋转')}${dm()?b('stage','控场',tab==='stage'?'on':''):''}${b('story','剧本',tab==='story'?'on':'')}${party()?b('chat','队伍',tab==='chat'?'on':''):''}${b('exit','离开','warn')}</div>`;
   let html='';
   if(tab==='stage'&&dm()){
    html=director(g)
   }else if(tab==='chat'&&party()){
    html=`<p>房间码　<b>${E(room.code)}</b></p>${host()?b('pause',room.paused?'继续':'暂停'):''}<div class="ws-feed">${messages()}</div><div class="ws-row"><input maxlength="180" placeholder="队内消息">${b('say','发送','yellow')}</div>`
   }else{
    const c=g.c;
    html=g.official?`<h3>${E(doc.title)} · ${g.mq.s+1} / ${g.story.length}</h3><p>${E(g.step.n)}</p>
     ${b('goal','定位 · '+E(g.step.d),'yellow block')}
     ${g.story.map((st,i)=>'<p class="'+(g.mq.s===i?'current':'')+'">'+(g.mq.s>i?'✓':g.mq.s===i?'▶':'◇')+'　'+E(step11(g,st).n)+'</p>').join('')}`:`<h3>第 ${g.mq.s+1} 幕　${E(c.name)}</h3><p>${E(c.intro)}</p>
      ${c.goals.map(a=>`<p>${g.goal(a)?'✓':'◇'} ${E(a.label||R.goals[a.k])}</p>`).join('')}
      ${b('goal','定位 · '+E(g.step.d),'yellow block')}
      <p>已记录　${[...g.flags].map(E).join(' · ')||'暂无'}</p>
      ${dm()?'<h4>团长备忘</h4><p>'+E(c.notes)+'</p>'+c.events.filter(e=>e.private).map(e=>'<p>'+E(e.title)+'　'+E(e.private)+'</p>').join(''):''}`
   }
   if(panel.querySelector('input:focus,select:focus')&&force!==2)return;
   const old=panel.querySelector('input')?.value,changed=panel.dataset.tab!==tab;
   panel.innerHTML=nav+html;panel.dataset.tab=tab;panel.scrollTop=changed?0:before;
   if(!changed&&old&&panel.querySelector('input'))panel.querySelector('input').value=old
  }
  async function control(key){
   if(key==='panel'){if(aim){aim='';immediate=null}else opened=!opened;return refresh(2)}
   if(key==='inscribe')return note();
   if(key==='pool'){pool=!pool;card='';return refresh(2)}
   if(key==='endSession')return modal('结束本次带团','<p>所有队员都将结束这一局，无法再恢复。</p>'+b('stay','取消')+b('finish','确认收团','warn'),k=>{if(k==='finish')dispatch({t:'dm',op:'close'})});
   if(key==='jump'){opened=false;refresh(2);dispatch({t:'dm',op:'jump',stage:stageTo});return}
   if(key==='exit')return exit();
   if(['stage','story','chat'].includes(key)){tab=key;return refresh(2)}
   if(key==='goal'){if(scene==='map')camTo(homeAt(ws.g.map.cells[ws.g.step.at(ws.g)]),580);opened=false;return refresh(true)}
   if(key==='yaw'){if(scene==='map')camTo({yaw:(cam.yaw||0)+Math.PI/6},280);return}
   if(key==='eyes'){full=!full;restoreBoard();return refresh(2)}
   if(key==='pause')return received(await call('pause',{on:!room.paused,from:tape.length}));
   if(['say','tell'].includes(key)){
    const field=$('aside input',overlay),text=field.value.trim();if(!text)return;
    field.value='';if(key==='say')return received(await call('say',{text,from:tape.length}));
    return dispatch({t:'dm',op:key,text})
   }
   if(['focus','fog','reveal','drop','foe'].includes(key)){
    if(scene!=='map')return toast('返回地图后可以落子');
    immediate=null;aim=key;opened=false;refresh(true);return toast('点地图选格，点团长标签取消')
   }
   const op=key.startsWith('sky:')?'weather':key;
   dispatch({t:'dm',op,target,pool,key:op==='gear'?weapon:op==='gift'?item:op==='test'?attr:op==='weather'?key.slice(4):card});
   if(['test','card','next'].includes(op)){opened=false;refresh(true)}
  }
  function modal(name,content,action){
   const h=el(`<dialog class="ws-dia ws-native-dialog"><header><strong>${E(name)}</strong></header><div class="ws-body">${content}</div></dialog>`,overlay);
   h.onclick=e=>{e.stopPropagation();const k=e.target.closest('[data-wa]')?.dataset.wa;if(k){h.close();h.remove();action(k)}};
   h.oncancel=e=>e.preventDefault();h.showModal()
  }
  function exit(){
   if(!live)return;
   modal('离开工坊远征',`<p>${trial?'返回编辑器，试跑不会写入作品。':room?'可在最近房间重新连接。':'进度保存在本机的工坊专用存档中。'}</p><div class="ws-row">${b('stay','继续')}${b('leave',trial?'返回编辑':'返回工坊','yellow')}</div>`,k=>{if(k==='leave')leave()})
  }
  function over(how){
   if(!room&&!trial)ctx.forget('nativeSave');
   clearTimeout(loop);active=false;
   modal(how==='win'?'远征完成':'远征中止',`<h3>${E(doc.title)}</h3><p>${E(ws.g.c.name)}　·　第 ${ws.g.day} 天　·　胜场 ${ws.g.sx.win}</p>${ws.g.team.map(m=>'<p>'+E(m.cn)+'　Lv.'+m.lv+'　击败 '+m.kills+'</p>').join('')}${b('leave',trial?'返回编辑':'返回工坊','yellow block')}`,leave)
  }
  function leave(){
   live=false;clearTimeout(loop);clearTimeout(view);signal();moveId++;
   stage.removeEventListener('pointerdown',drop,true);stage.removeEventListener('pointerup',releaseDrop,true);
   seatWatch?.disconnect();cancelAnimationFrame(layoutFrame);overlay?.remove();cam.yaw=0;wipe('all');lobby();back()
  }
  await begin(cfg.seed,null,cfg,false,ws)
 }
}

