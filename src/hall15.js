/* 联机大厅独立于职业整备。座位和权限始终以房间快照为准。 */
const Hall15=(()=>{
 const sig=`<svg class="radio151" viewBox="0 0 104 108" aria-hidden="true" fill="currentColor">
  <path d="M52 5 92 27 77 39 52 25 27 39 12 27ZM6 37l20 9v22l20 12v22L6 79ZM98 37l-20 9v22L58 80v22l40-23Z"/>
  <path d="M52 37 69 47 69 66 52 76 35 66 35 47Z"/>
 </svg>`;
 async function copy(P){
  let u=/^https?:/.test(location.protocol)?location.origin+location.pathname:P.k.base;
  const code=P.room.code;
  if(/\/\/(127\.|localhost)/.test(u)){
   const p=await P.k.api('ping');
   u=p.lan?u.replace(/\/\/[^/:]+/,'//'+p.lan):''
  }
  if(NET!==P)return;
  const text=`邀请你协同出击《泰拉远征》，房间码：${code}${u?'\n'+u+'?r='+code:''}`;
  try{await navigator.clipboard.writeText(text);toast(u?'邀请链接已复制至剪贴板':'房间码已复制',1650)}
  catch{
   const e=document.createElement('textarea');e.value=text;e.style.cssText='position:fixed;left:-100vw;top:0';
   document.body.appendChild(e);e.select();
   let ok=false;try{ok=document.execCommand('copy')}catch{}
   e.remove();toast(ok?'邀请信息已复制':'房间码　'+esc(code),2300)
  }
 }
 function show({mount,icon,press,topNav,rig,invite}){
  const h=mount('hall',`<div aria-hidden="true" class="wall151"><div>TERRA</div><div>CO-OP</div><div>EXPEDITION</div></div>
   <section class="relay151" aria-label="三人小队">
    <div class="table151"><img src="${url('stage15/hall')}" alt="" fetchpriority="high" draggable="false">
     <div class="lights151" aria-hidden="true"></div><div class="tags151"></div></div>
    <div class="relayFoot151"></div>
   </section>
   <div class="netHead151"></div><section class="comms151" aria-label="联机选项"></section>`);
  const head=$('.netHead151',h),lights=$('.lights151',h),tags=$('.tags151',h);
  const foot=$('.relayFoot151',h),panel=$('.comms151',h);
  const current=()=>h.isConnected&&!NET?.play;
  let active=false,last='';
  function paint(){
   if(!current())return;
   const room=NET?.room,mine=room?NET.seat:0,host=room?NET.host:true;
   const seats=room?room.seats:[{nick:ls_.get(NK)||'博士',k:PF.k,lk:PF.lk[PF.k]||'',on:true},null,null];
   const live=seats.filter(Boolean),looks=looksFor(live.map(s=>s.k),live.map(s=>s.lk));
   const who=s=>dress(s.k,looks[live.indexOf(s)],room?.hard??PF.hard);
   const me=seats[mine],d=who(me),ok=live.every(s=>s.ready);
   const six=seats.length===6,extra=Math.max(0,live.length-3),bots=(six&&room.fill===false?Math.max(3,live.length):seats.length)-live.length;let spare29=bots;
   h.classList.toggle('six29',six);
   $('.relay151',h).setAttribute('aria-label',six?'六人小队':'三人小队');
   const stamp=JSON.stringify([room?.code,room?.host,seats.map(s=>s&&[s.k,s.lk,s.nick,s.ready,s.on])]);
   if(stamp!==last){
    const first=!last;
    last=stamp;
    tags.classList.toggle('fresh151',first);
    lights.innerHTML=seats.slice(0,3).map((s,i)=>`<i class="${s?s.ready?'on151 ready151':'on151':''}" style="clip-path:polygon(${rig['rim'+i].map(([x,y])=>x+'% '+y+'%').join(',')})"></i>`).join('');
    tags.innerHTML=seats.map((s,i)=>{
     const [x,y]=rig['seat'+(i%3)][0],own=i===mine,lead=room&&i===room.host;
     const name=own&&!room?'我的干员':s?.nick;
     const hint=s?!s.on?'已离线':!room?'更换干员':lead?'队长':s.ready?'已就绪':'整备中':room?'复制邀请':'邀请队友';
     const op=own?'data-crew':s?'data-peer="'+i+'"':'data-invite';
     return `<button type="button" class="id151 id151-${i%3} ${s?'taken151':'free151'} ${own?'own151':''} ${s?.ready?'ready151':''}"
       style="--n:${i};left:${six&&i>=3?[22,50,78][i-3]:x}%;top:${six&&i>=3?73:y}%" ${op} aria-label="${'ABCDEF'[i]} 席，${s?esc(name)+'，'+hint:hint}${own&&room?'，更换干员':''}">
       <span class="plaque151"><b>${'ABCDEF'[i]}</b><span><strong>${s?esc(name):'空缺席位'}</strong><small>${s?'<span>'+esc(who(s).cn)+' · </span>':''}${hint}</small></span>
       ${s?av({k:s.k,d:who(s)}):'<i class="more151"></i>'}</span><i class="pointer151"></i></button>`
    }).join('');
   }
   if(!!room!==active||!head.firstChild){
    active=!!room;
    h.classList.toggle('inRoom151',active);
    head.innerHTML=room?`<header class="top15"><nav><button data-lv type="button">${icon('back')}<span>退出房间</span></button></nav><h1>联机大厅</h1></header>`:
     topNav('联机大厅').replace('data-15="home"','data-title15 data-15="home"');
    head.insertAdjacentHTML('beforeend',Screen15.button('corner15'));
   }
   foot.innerHTML=`<button type="button" data-crew class="crewButton151">${av({k:me.k,d})}<span><small>${d.job} · ${d.cn}</small><b>队员整备</b></span>${icon('chevron')}</button>
     <div class="seatCount151"><div>${seats.map((_,i)=>`<i class="${seats[i]?'full151':''}"></i>`).join('')}</div>
     <b>${live.length}<i> / ${seats.length}</i></b><small>${bots<seats.length-live.length?bots?'补 '+bots+' 名 AI 到三人':'不补 AI':'空位由 AI 补齐'}</small></div>`;
   if(!room){welcome(d);return}
   const row=(s,i)=>{
    if(!s)return `<article class="vacancy151"><i>${'ABCDEF'[i]}</i><b>空缺席位</b><small>${spare29-->0?'AI 补位':'不补位'}</small></article>`;
    const op=who(s);
    return `<article class="${i===mine?'self151':''}" data-row="${i}">${av({k:s.k,d:op})}
     <span><b>${esc(s.nick)}${i===mine?'（你）':''}</b><small>${op.job} · ${op.cn}</small></span>
     <em class="${s.on&&s.ready?'ok151':''}">${!s.on?'已离线':i===room.host?'队长':s.ready?'已就绪':'整备中'}</em>
     ${host&&i!==mine?`<button type="button" data-x="${i}" aria-label="移出 ${esc(s.nick)}" title="移出小队">${icon('close')}</button>`:''}</article>`
   };
   const focus=document.activeElement?.closest?.('[data-d],[data-pb],[data-nf],[data-rd],[data-s],[data-cp]');
   const restore=focus&&panel.contains(focus)?['data-d','data-pb','data-nf','data-rd','data-s','data-cp'].find(k=>focus.hasAttribute(k)):null;
   if(!panel.querySelector('.station151')){
    panel.innerHTML=`<div class="terminal151"><div class="mast151 lo-cd"><small>房间码</small><b>${esc(room.code)}</b>
       <button type="button" data-cp>${icon('party')}复制邀请</button></div>
       <div class="station151"></div></div><div class="launch151"></div>`
   }
   const station=$('.station151',panel),scroll=station.scrollTop;
   station.innerHTML=`<div class="label151"><strong>${host?(PF.map==='jieyuan'?'TE-02　炎国·界园':'TE-01　泰拉大陆'):'小队成员 · 地图由队长选择'}</strong>${Emote16.button('emo16')}<small>${live.length} / ${seats.length}</small></div>
     ${six?`<p class="level29">${extra?'敌人生命 +'+(extra*20)+'%　攻击伤害 +'+(extra*5)+'%':'前 3 名真人按原难度出发'}<small>每多一名真人，生命 +20%、伤害 +5% · 开局锁定</small></p>`:''}
     ${six?`<button type="button" class="public151 fill29" data-nf aria-pressed="${room.fill!==false}" ${host?'':'disabled'}><i></i>空位补 AI<small>${room.fill!==false?'补满六人':'来几人就几人出发'}</small></button>`:''}
     <section class="seats151 lo-se" aria-label="成员及准备情况">${seats.map(row).join('')}</section>
     <div class="rules151"><div class="label151"><strong>远征难度</strong><small>${host?'队长可调节':'由队长选择'}</small></div>
     ${segH(room.hard,!host,NET.fresh16||['23877ebb67-6pempf','b8b34fe14d-6pempf'].includes(NET.origin27))}
     <button type="button" class="public151" data-pb aria-pressed="${!!room.pub}" ${host?'':'disabled'}><i></i>公开招募<small>${room.pub?'大厅可见':'仅限邀请'}</small></button></div>`;
   station.scrollTop=scroll;
   $('.launch151',panel).innerHTML=host?`<button type="button" data-s ${ok?'':'disabled'}><b>${ok?bots?'启程（补齐 '+bots+' 名 AI）':live.length<seats.length?'启程（'+live.length+' 人）':'启程':'等待队员就绪'}</b>${sig}</button>`:
    `<button type="button" data-rd class="${me.ready?'undo151':''}"><b>${me.ready?'取消准备':'准备就绪'}</b>${sig}</button>`;
   if(restore)panel.querySelector('['+restore+'="'+focus.getAttribute(restore)+'"]')?.focus({preventScroll:true})
  }
  function enter(L,r){
   clearInterval(HL.t);
   const P=NET=new Party(L);P.paint=paint;
   head.innerHTML='';
   panel.innerHTML=`<div class="netWait151">${sig}<strong>正在连接小队</strong><button type="button" data-lv>取消连接</button></div>`;
   P.enter(r)
  }
  function welcome(d){
   panel.innerHTML=`<div class="terminal151 ${invite?'n-iv':''}">
     <div class="channel151"><small>CO-OP　 /　 ${invite?'JOIN':PF.map==='jieyuan'?'TE-02':'TE-01'}</small><b>${invite?'受邀加入小队':PF.map==='jieyuan'?'炎国·界园':'泰拉大陆'}</b>
      <span>${invite?'地图由队长选择':PF.map==='jieyuan'?'闭园镇抚':'北线失联'}</span><img src="${url('p/'+d.id)}" alt="" draggable="false">${sig}</div>
     <div class="joinFields151">
      ${nickH()}<div class="codeEntry151">${codeH(HL.c)}<button type="button" data-in>加入小队 ${icon('chevron')}</button></div>
     </div>
     <section class="saves16" aria-label="联机存档" hidden></section>
     <div class="label151"><strong>公开招募</strong>${Crowd16.mark()}<small data-ct></small><button type="button" data-rf aria-label="刷新房间列表" title="刷新房间列表"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 4v7h7M4 10a8.5 8.5 0 1 1 .6 6"/></svg></button></div>
     <div class="publicList151" data-ls aria-live="polite"></div></div>
    <div class="launch151 create29"><button type="button" data-new><b>创建三人房</b>${sig}</button><button type="button" data-six><b>创建六人房</b>${sig}</button></div>`;
   hallOn(panel,enter);hallGo(h);Save16.paint($('.saves16',panel));
   if(invite)$('[data-nk]',panel).focus({preventScroll:true})
  }
  async function send(P,options,btn){
   btn.disabled=true;
   const r=await P.k.send('set',options,1);
   if(NET!==P)return;
   if(btn.isConnected)btn.disabled=false;
   if(r.err)toast(esc(r.err),1900)
  }
  async function resume(btn){
   const join=Save16.list().find(e=>e.code===btn.dataset.j);
   if(!join)return;
   HL.busy=true;btn.disabled=true;
   const L=new Link(join.srv||SRV);
   const r=await L.api('still',{code:join.code,token:join.token});
   HL.busy=false;
   if(!current())return;
   if(r.err){
    if(r.net){btn.disabled=false;toast(noSrv(),2200)}
    else{Save16.drop(join.code);Save16.paint($('.saves16',panel));toast('这一局已经结束，或过了保留期限',2200)}
    return
   }
   enter(L,{code:join.code,token:join.token,seat:r.seat,origin27:r.state==='lobby'?join.ver||'':VER})
  }
  h.onclick=async e=>{
   const b=e.target.closest('button');
   if(!b||!h.contains(b)||b.disabled||HL.busy||!current())return;
   const P=NET,R=P?.room,has=n=>b.hasAttribute('data-'+n);
   if(has('lv')&&P){press();P.leave();HL.r=null;lobby('hall151');return}
   if(P&&!R)return;
   if(has('15')&&!P){press();lobby(b.dataset['15']==='home'?'home':HL.origin||'home');return}
   if(has('crew')){press();lobby('crew151');return}
   if(has('j')&&!P){press();resume(b);return}
   if(has('jx')&&!P){press();Save16.quit(b);return}
   if(has('peer')){
    const row=$('[data-row="'+b.dataset.peer+'"]',panel);
    row?.scrollIntoView({block:'nearest'});press('pick');
    if(row&&!StrikeArt.reduce())row.animate?.([{background:'#ff396c75'},{background:'transparent'}],{duration:580});return
   }
   if(has('cp')||has('invite')){
    press();
    if(R)copy(P);
    else{$('[data-new]',panel).focus({preventScroll:true});toast('先创建房间，再复制邀请给队友',1900)}
    return
   }
   if(!R)return;
   if(has('rd')&&!P.host){press('ready');return send(P,{ready:!P.me.ready},b)}
   if(!P.host)return;
   if(has('pb')){press('pick');return send(P,{pub:!R.pub},b)}
   if(has('nf')){press('pick');return send(P,{fill:R.fill===false},b)}
   if(has('x')){press();return send(P,{kick:+b.dataset.x},b)}
   if(has('d')){press('pick');return send(P,{hard:+b.dataset.d},b)}
   if(has('s')){
    const live=R.seats.filter(Boolean);
    b.disabled=true;Snd.boot();
    const un=metaUn();
    const marks=P.fresh16?[...mark16(un),'prep28']:
     P.origin27==='b8b34fe14d-6pempf'?[...mark16(un,false),'aegir28','prep28']:
     ['23877ebb67-6pempf','00d4e4d5a6-6pempf'].includes(P.origin27)?mark16(un,false):
     P.origin27==='bb516244ca-6pempf'?mark16(un,false).filter(k=>k!=='party27'):un;
    const r=await P.k.send('start',{fill:fillOf(live.map(s=>s.k),live.map(s=>s.lk),R.seats.length),un:mapFlags15(marks),off:PF.off},1);
    if(r.err&&NET===P){toast(esc(r.err),2000);b.disabled=false}
   }
  };
  if(NET)NET.paint=paint;
  paint()
 }
 return {show}
})();
