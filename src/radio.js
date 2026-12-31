/* 房间文字使用已有的 op 消息队列，在收到流水时展示，不参与规则或重放。 */
const radio7=el(`<aside id="radio7" hidden><section id="panel7" class="mini" aria-label="小队频道" hidden><header><b>小队频道</b><button type="button" data-big>展开</button><button type="button" data-fold>收起</button></header><div role="log"></div><form><input maxlength="120" placeholder="发送小队消息" autocomplete="off" aria-label="聊天内容">${Emote16.button('emo16','')}<button class="go sm">发送</button></form></section><button type="button" aria-controls="panel7" class="say7">小队聊天<i></i></button>${Emote16.button('emo16')}<button class="ping7" title="点选地块标记；也可直接双击地块">${ico('flag')}标记</button><button class="brief7" hidden></button></aside>`,document.body);
const panel7=$('#panel7',radio7);IC.undo7='<path d="M6 6l12 12M18 6 6 18"/>';
const pingTypes=['集合','进攻','危险','补给','探索','撤离'],pingIcons=['flag','atk','skull','heal','eye','run'],PINGMS=40000,CK7='terra-expedition-chat';
let unread7=0,markUI=null,briefWait=0;
/* 战斗里右上角是敌人的名牌，聊天不能待在那儿：收进顶上的工具栏（“图鉴”在战斗里用不了，正好让位），
   队友说的话冒在他自己的队员卡上。 */
const fight16=()=>document.body.classList.contains('fight');
$('#lgd').insertAdjacentHTML('afterend',`<button type="button" class="talk16" data-talk16 title="小队聊天" aria-label="小队聊天"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5"/></svg>聊天<i></i></button>${Emote16.button('talk16')}`);
const count7=()=>{for(const e of [$('i',radio7),$('[data-talk16] i')])e.textContent=unread7?String(unread7):''};
function talk16(){
 if(!NET?.play)return;
 unread7=0;count7();Emote16.close();
 let bar=false;try{bar=window.parent!==window&&!!window.parent.TERRA_SCREEN&&matchMedia('(pointer:coarse)').matches}catch(_){}
 // 手机、平板：直接打开外壳的打字条（上面带最近三句）。电脑：展开聊天记录，发完自己收起
 if(bar){$('input',panel7).click();return}
 if(panel7.className==='full'&&!panel7.hidden){chatView(home7());return}
 chatView('full');$('input',panel7).focus()
}
$('[data-talk16]').onclick=()=>{sfx('click',.6);talk16()};
document.addEventListener('pointerdown',e=>{if(fight16()&&panel7.className==='full'&&!panel7.hidden&&!e.target.closest?.('#panel7,#emo16,.talk16'))chatView(home7())},true);
const said16=new Map();
function speak16(by,s){
 const card=()=>{const a=document.querySelector('#team .hero10[data-i="'+by+'"]');return a?.checkVisibility()?a:null};
 said16.get(by)?.();
 if(document.hidden||!card())return false;
 const b=el('<div class="say16" role="status"><span></span></div>',document.body);
 b.style.setProperty('--ink',TC[by]);b.firstChild.textContent=s;
 const put=()=>{
  const a=card();b.style.visibility=a?'':'hidden';if(!a)return;
  const r=a.getBoundingClientRect(),f=$('.portrait10',a)?.getBoundingClientRect(),k=$('.pockets12',a),q=k?.checkVisibility()?k.getBoundingClientRect():null;
  const x=f&&r.width>210?f.right+4:r.x+2,y=q&&q.height>8?q.y-3:r.y+r.height*.42;
  b.style.left=x+'px';b.style.width=r.right-3-x+'px';b.style.top=y+'px';b.style.height=r.bottom-2-y+'px';
  b.firstChild.style.webkitLineClamp=Math.max(1,Math.floor((r.bottom-10-y)/(parseFloat(getComputedStyle(b).lineHeight)||18)))
 };
 put();
 const tick=setInterval(put,150),off=()=>{clearInterval(tick);clearTimeout(end);b.remove();if(said16.get(by)===off)said16.delete(by)};
 // 自己说的只闪一下，免得挡着自己的道具
 const end=setTimeout(off,by===ME?2200:Math.min(9000,4200+s.length*110));
 said16.set(by,off);return true
}
// 三种样子：mini 小窗（默认）、full 完整记录、空＝收起只留按钮。收起与否记在本机。
function chatView(v){
 panel7.hidden=!v||!NET;panel7.className=v||'mini';
 const ping=$('.ping7',radio7);
 // 小窗里的「标记」与开合按钮同排，收起后仍能在地图上标记。
 if(v==='mini'&&!panel7.hidden)$('header',panel7).insertBefore(ping,$('[data-big]',panel7));
 else radio7.insertBefore(ping,$('.brief7',radio7));
 $('.say7',radio7).setAttribute('aria-expanded',String(!panel7.hidden));
 queueLay17();
 $('[data-big]',panel7).textContent=v==='full'?'缩小':'展开';
 const f=$('[role=log]',panel7);f.scrollTop=f.scrollHeight;seen7()
}
const home7=()=>ls_.get(CK7)==='0'?'':'mini',shown7=()=>!radio7.hidden&&panel7.checkVisibility();
function seen7(){if(unread7&&shown7()){unread7=0;count7()}}
setInterval(seen7,800);
function resetComms(hide=false){
 $('#receipt8')?.remove();
 radio7.hidden=hide;Emote16.close();
 $('.say7',radio7).hidden=!NET;
 $('.brief7',radio7).hidden=true;
 $('[role=log]',panel7).replaceChildren();$('input',panel7).value='';
 unread7=0;count7();for(const f of [...said16.values()])f();markUI?.remove();chatView(hide?'':home7());
 $$('.beacon7').forEach(e=>{PINS.delete(e);e.remove()});
 if(!hide)NET?.chatBack?.()
}
// 要打字：小窗看得见就直接用，被弹窗挡着就打开完整记录
function openChat(){
 if(!NET?.play)return;
 if(fight16()){talk16();return}
 if(!shown7())chatView('full');
 $('input',panel7).focus()
}
// 地图小窗靠右下的队员栏停放。操作栏或队友倒计时延伸到右侧时，才向上让出位置。
let layout17=0;
function queueLay17(){if(!layout17){layout17=1;queueMicrotask(lay7)}}
function lay7(){
 layout17=0;if(radio7.hidden||fight16())return;
 const team=$('#team'),r=radio7.getBoundingClientRect();
 let y=team.offsetHeight?team.getBoundingClientRect().top:innerHeight;
 for(const a of [bar,$('#nbar')]){
  if(!a.classList.contains('on')||!a.offsetHeight)continue;
  const p=a.getBoundingClientRect();
  if(p.right>r.left-6&&p.top>innerHeight*.35)y=Math.min(y,p.top,a===bar?bar.offsetTop:p.top)
 }
 const bottom=Math.ceil(innerHeight-y)+(innerHeight<500?7:12);
 radio7.style.bottom=bottom+'px';
 const top=$('#tb').getBoundingClientRect().bottom+6;
 radio7.style.setProperty('--room17',Math.max(0,innerHeight-bottom-top)+'px')
}
{
 const o=new ResizeObserver(queueLay17),v=new MutationObserver(queueLay17);
 for(const a of [radio7,$('#team'),bar,$('#nbar'),$('#tb')])o.observe(a);
 for(const a of [hud,bar,$('#nbar'),document.body])v.observe(a,{attributes:true,attributeFilter:['class']});
 bar.addEventListener('transitionend',queueLay17);window.addEventListener('resize',queueLay17)
}
function glow7(){panel7.classList.remove('new');void panel7.offsetWidth;panel7.classList.add('new')}
// quiet：true 补历史，不提醒；'cue' 已经另有提示，小窗只闪一下
function receiveLine(by,text,quiet=false,cell=null){
 if(typeof text!=='string'||!Number.isInteger(by)||by<0||by>5||!NET?.play)return;
 const s=text.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,120);
 if(!s)return;
 const feed=$('[role=log]',panel7),p=el(`<p><b style="color:${TC[by]}"></b><span></span></p>`,feed);
 $('b',p).textContent=NET.nick(by);const face=Emote16.read(s);
 if(face)$('span',p).append(Emote16.pic(face,true,true));else $('span',p).textContent=s;
 if(cell!=null){p.className='loc7';p.onclick=()=>locate7(cell)}
 while(feed.children.length>80)feed.firstChild.remove();
 feed.scrollTop=feed.scrollHeight;
 if(quiet===true)p.classList.add('old7');else setTimeout(()=>p.classList.add('old7'),9000);
 if(face&&quiet!==true){sfx('emote',.45);if(!Emote16.pop(by,face)&&by!==ME&&!shown7())toast(`<b>${esc(NET.nick(by))}</b>　发来表情`,1600)}
 if(quiet!==true&&by!==ME){
  if(shown7()){glow7();if(!quiet&&!face)sfx('emote',.4)}
  else{
   unread7++;count7();
   if(!quiet&&!face&&!(fight16()&&speak16(by,s)))toast(`<b>${esc(NET.nick(by))}</b>　${esc(s.slice(0,54))}`,2200)
  }
 }
 if(quiet!==true&&by===ME&&!face&&!quiet&&fight16())speak16(by,s);
 return p
}
$('form',panel7).onsubmit=async e=>{
 e.preventDefault();
 const input=$('input',panel7),s=input.value.trim().slice(0,120);if(panel7.className!=='full'||fight16())input.blur();if(fight16()&&s&&panel7.className==='full')chatView(home7());if(!s||!NET?.play)return;
 if(!NET.k.up){toast('正在重连，消息尚未发送',1400);return}
 input.value='';
 const r=await NET.k.send('op',{o:{t:'chat',text:s}},0);
 if(!r?.ok){if(!input.value)input.value=s;toast('未发出，请重新发送',1500)}
};
$('[data-big]',panel7).onclick=()=>chatView(panel7.classList.contains('full')?'mini':'full');
$('[data-fold]',panel7).onclick=()=>{Emote16.close();ls_.set(CK7,'0');chatView('')};
$('.say7',radio7).onclick=()=>{ls_.set(CK7,null);chatView('mini');if(!shown7())chatView('full')};
$('.ping7',radio7).onclick=()=>{
 if(!G||scene!=='map'||box.className||map2.ride){toast('请回到地图后标记',1100);return}
 map2.ping=!map2.ping;toast(map2.ping?'请点选要标记的地块':'已取消标记',1500)
};
window.addEventListener('keydown',e=>{
 if(e.target.closest?.('#panel7')){
  if(e.key==='Escape'&&!e.isComposing){e.target.blur?.();if(panel7.classList.contains('full'))chatView(home7())}
  e.stopImmediatePropagation();return
 }
 if(radio7.hidden)return;
 if(e.key==='Escape'){markUI?.remove();map2.ping=0}
 if(e.key==='Enter'&&NET?.play&&e.target===document.body&&!box.className&&!map2.key&&!e.repeat){
  e.preventDefault();e.stopImmediatePropagation();openChat()
 }
},true);
stage.addEventListener('contextmenu',e=>{if(!radio7.hidden)e.preventDefault()});
function locate7(i){
 const q=G?.map.cells[i];if(!q||scene!=='map'||box.className)return;
 if(panel7.classList.contains('full'))chatView(home7());camTo(homeAt(q),480)
}
/* 双击地块、右键，或先点“标记”再点地块：立刻落下标记，类型按地块推断；旁边一排按钮可改类型或撤销。
   再双击一次自己标过的地块也是撤销。 */
function bestPing(q){
 if(!(q.seen||q.seen0))return 4;
 const x=q.x,t=x&&!x.by?x.t:'';
 return ['foe','boss','den','haunt'].includes(t)?1:t==='trap'||q.cl?2:['town','village','shop','camp','altar'].includes(t)?3:t?4:0
}
const mark7=(q,i)=>{if(NET)NET.k.send('say',{c:q.i,i},0).then(v=>{if(!v?.ok)toast('发送失败，请重试',1200)});else receivePing(ALL&&G.cur?G.cur.i:ME,q.i,i)};
function markAt(q){
 if(!q||!G||scene!=='map'||box.className||radio7.hidden)return;
 tipE.className='';markUI?.remove();
 const me=NET?ME:ALL&&G.cur?G.cur.i:ME;
 if((map2.pings||[]).some(p=>p.by===me&&p.c===q.i)){mark7(q,-1);return}
 const i=bestPing(q);mark7(q,i);
 const w=markUI=el(`<div class="mark7" role="group" aria-label="更改标记">${pingTypes.map((s,k)=>`<button type="button" data-signal="${k}"${k===i?' aria-pressed="true"':''}>${ico(pingIcons[k])}${s}</button>`).join('')}<button type="button" class="off7" data-signal="-1">${ico('undo7')}撤销</button></div>`,document.body);
 // 放在地块下方；被底部面板挡住就放到标记牌上方
 const [x,y]=pr(cx(q),cy(q),hOf(q)),r=w.getBoundingClientRect(),b=bar.className==='on'?bar.getBoundingClientRect():null;
 const left=Math.max(8,Math.min(innerWidth-r.width-8,x-r.width/2));let top=y+30;
 if(top+r.height>innerHeight-8||b&&left<b.right&&left+r.width>b.x&&top+r.height>b.y-4)top=y-r.height-64;
 w.style.left=left+'px';w.style.top=Math.max(8,top)+'px';
 // 手机抬手时才弹出，同一下点按的 click 不算数
 const born=performance.now();let off=setTimeout(()=>w.remove(),4200);
 w.onclick=e=>{
  const b=e.target.closest('[data-signal]');if(!b||performance.now()-born<250)return;
  clearTimeout(off);w.remove();const k=+b.dataset.signal;if(k!==i)mark7(q,k)
 }
}
addEventListener('pointerdown',e=>{if(markUI&&!markUI.contains(e.target))markUI.remove()},true);
function receivePing(by,c,i){
 if(!G||!Number.isInteger(c)||!G.map.cells[c]||!G.team[by])return;
 const now=performance.now(),old=(map2.pings||[]).find(o=>o.by===by),same=old&&old.c===c&&now-old.t<8000;
 if(old){PINS.delete(old.pin);old.pin?.remove();map2.pings=map2.pings.filter(o=>o!==old);dirty=true}
 if(i===-1){if(old&&old.c===c)old.line?.remove();return}
 const type=pingTypes[i]||'注意',q=G.map.cells[c],nick=NET?NET.nick(by):G.team[by].cn;
 const label=type+'　['+q.c+', '+q.r+']',p={by,c,t:now};
 (map2.pings=map2.pings||[]).push(p);
 const e=p.pin=el(`<div class="beacon7" style="--ink:${TC[by]}"><b>${esc(nick)} · ${type}</b><i></i></div>`,pins);
 e.q=q;e.dy=-.65;e.any=scene==='map';PINS.add(e);posPin(e);
 setTimeout(()=>{e.remove();PINS.delete(e);if(map2.pings)map2.pings=map2.pings.filter(o=>o!==p);dirty=true},PINGMS);
 // 刚标完就改类型：改原来那一行，不再刷一行
 if(same&&old.line?.isConnected){p.line=old.line;$('span',p.line).textContent=label;if(by!==ME)glow7()}
 else{rec(nick+' · '+label);if(NET)p.line=receiveLine(by,label,'cue',c);if(NET&&by!==ME&&!shown7())toast(esc(nick)+' · '+label,1800)}
 sfx('emote',.55);dirty=true
}
// 旁观者看到一行结果，完整决策仍由当事人提交。只折叠个人事件，保留共同战斗与机关演出。
function brief7(msg){
 rec(msg);const b=$('.brief7',radio7);b.textContent=msg;b.title='查看日志';b.hidden=false;
 b.onclick=()=>{if(!box.className)recBox()};
 clearTimeout(briefWait);briefWait=setTimeout(()=>b.hidden=true,4600)
}
function foldEvent(n,d){
 if(!NET?.play)return false;
 if(n==='grew'){
  for(const u of d.l)if(!isMe(u.m))brief7(u.m.cn+' 升至 '+u.l+' 级'+(u.t?' · '+u.t:''));
  refresh();return true
 }
 if(['loot','look','pass','got','lootEnd'].includes(n)){
  if(n==='lootEnd')return false;
  if(n==='got'&&!isMe(d.m))brief7(d.m.cn+' 获得 '+GEAR[d.g].n);
  if(n==='pass'&&LT){if(LT.h===box.firstChild)close();LT=null}
  return n==='loot'||!isMe(d.m)
 }
 const m=d.m||G.cur;
 // 树洞里大家站在一起，事件、宝箱和闸门都摆出来看
 if(scene==='vault'&&!Watch16.quiet&&['tile','tileEnd','event','room','mimic'].includes(n))return false;
 if(!m||isMe(m)||!['tile','tileEnd','event','chest','altar','sight','camp','trap','hero','cult','fair','prize','room','mimic'].includes(n))return false;
 if(n==='tile'||n==='tileEnd')return true;
 const q=G.q(m);if(!q.x||q.x.by)unpin(q);
 const action=d.e?.t||d.x?.n||({event:'遭遇',chest:'打开宝箱',altar:'缔结圣所',sight:'勘察古迹',camp:'休整',trap:'触发陷阱',hero:'瞻仰雕像',cult:'检视密文板',fair:'参与剧团',prize:'完成委托',room:'探索房间',mimic:'遭遇宝箱怪'})[n];
 brief7([m.cn,action,d.o?.n,d.ok==null?'':d.ok?'成功':'失败',...(d.got||[]),...(d.l||[]).map(([o,v])=>o.cn+' −'+v)].filter(Boolean).join(' · '));
 refresh();sync();return true
}

