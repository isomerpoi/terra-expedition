/* 围观。队友做决定时，把他面前的界面原样摆给其他人：只能看，随时能收起，也能从等待条再打开。
   画面由各自电脑按同一局面生成。投钱、换钱、筹谋时手上正在挑的那几枚不在局面里，用 say 通道的空号位送一声。 */
const Watch16=(()=>{
 const SAYI=39,NAME={town:'看商店',denNext:'看路线'},LIVE=['jyCast5','jyTake5','jyImprove5'];
 let cur=null,shop=null,quiet=false,heard=null,timer=0,sentAt=0,sent='';
 const on=c=>!!c?.h&&c.h.isConnected&&box.firstChild===c.h&&box.classList.contains('on');
 // 空着，或者只剩一张正在淡出的队友结果
 const free=()=>!box.className||!!box.firstChild?.classList.contains('linger16');
 const auto=(what,d)=>LIVE.includes(what)||scene==='vault'&&['jyChoice','event','room','trapPass','mimicChoice'].includes(what);
 const able=(what,d)=>auto(what,d)||['jyChoice','event','town'].includes(what)||what==='denNext'&&!!d.x?.maze5;
 const who=c=>NET?esc(NET.nick(c.driver)):'';
 function bar(c){
  const n=NET?.nick(c.driver),m=c.d.m;
  const b=el(`<div class="watchBar16">${av(m)}<span><b>${n?esc(n):m.cn}</b>${n&&n!==m.cn?' · '+m.cn:''}<small>${c.what==='town'?'正在逛商店。可以翻看各柜台，买卖由本人决定':c.what==='denNext'?'正在选路。可以展开路线图一起商量':'正在选择，你这边只能看'}</small></span><button type="button" data-hide16>收起</button></div>`);
  $('button',b).onclick=e=>{e.stopPropagation();quiet=true;sfx('click',.5);hide(c)};
  return b
 }
 function hide(c){if(on(c))close();if(WN?.h===c.h)WN=null;c.h=null;c.set=null;NET?.bar()}
 // 按钮照原样显示，点了没有反应。滚动、翻页和查看钱谱照常。
 function lock(c,h){
  h.classList.add('watching16');c.h=h;
  h.addEventListener('click',e=>{
   if(cur!==c&&shop!==c)return;
   const b=e.target.closest('button,a,summary,select');
   if(b&&(b.closest('.watchBar16')||b.hasAttribute('data-book5')||c.what==='town'&&b.hasAttribute('data-t')||b.hasAttribute('data-wide16')))return;
   e.stopImmediatePropagation();e.preventDefault();
   if(b){const w=$('.watchBar16',h);w?.classList.remove('nudge16');void w?.offsetWidth;w?.classList.add('nudge16')}
  },true);
  h.appendChild(bar(c));NET?.bar()
 }
 function stall(c){
  const {m,x}=c.d,sh=x.t==='shop'||x.t==='night',nat=sh?null:natOf(x.nat),tabs=townTabs(x);
  if(!tabs.includes(c.tab))c.tab=tabs.includes('shop')?'shop':tabs[0];
  const h=el(`<div class="card tw shop16"><header>${sh?`<img class="em" alt="" src="${m3(x.t==='night'?'night':'stall',88,88)}">`:emblem(x.nat)}<div><h3>${x.n||'商店'}</h3><p>${nat?nat.cn+' · ':''}${m.cn} 正在整备</p></div></header><div class="pay"></div><nav class="tabs" role="tablist"></nav><div class="bd"></div></div>`);
  c.draw=()=>{
   const b=$('.bd',h),top=b.scrollTop,old=TP;let page='';
   TP={x,m,h,by:m.i,tab:c.tab,fuse:[]};
   try{page=TB[c.tab](m,x)}catch(e){console.error('围观商店',e);page='<p class="no_">这个柜台暂时看不到。</p>'}finally{TP=old}
   $('.pay',h).innerHTML=`<small>${m.cn} 的账户</small><button type="button" class="on">${av(m)}<b>${ING}${m.coin}</b></button><small class="shop-help">你自己有 ${ING}${G.team[ME].coin}</small>`;
   $('.tabs',h).innerHTML=tabs.map(k=>`<button type="button" role="tab" aria-selected="${k===c.tab}" class="${k===c.tab?'on':''}" data-t="${k}">${TABS[k]}</button>`).join('');
   for(const t of $$('[data-t]',h))t.onclick=()=>{sfx('click',.5);c.tab=t.dataset.t;b.scrollTop=0;c.draw()};
   b.innerHTML=page;b.scrollTop=top
  };
  c.draw();open(h);return h
 }
 function route(c){
  const {x,k,who:l}=c.d;
  const h=el(`<div class="card dn nx_ vaultMenu5 route16">${gardenPaths15(x,k)}<div class="crew big">${crewH(l)}</div></div>`);
  const w=$('[data-wide5]',h);
  if(w){w.removeAttribute('data-wide5');w.dataset.wide16=1;w.onclick=()=>{sfx('click',.54);Vault5.chart6(x,w,null)}}
  open(h);return h
 }
 function show(c){
  if(!G||G.over)return;
  const {what,d}=c;quiet=false;
  if(what==='town')lock(c,stall(c));
  else if(what==='denNext')lock(c,route(c));
  else if(what==='event'){const w=curW(d);opts_(w,d,null);lock(c,w.h)}
  else{
   // 用本人那一套界面搭同一张卡，答复作废
   c.bind=(h,set)=>{c.set=set};
   ASK[what](d,c);const h=box.firstChild;if(h&&box.classList.contains('on'))lock(c,h);
   if(c.set&&heard&&heard.n===c.n%100)c.set(heard.code)
  }
 }
 function start(what,d,n,driver){
  const c={what,d,n,driver,h:null},keep=shop;shop=null;cur=null;
  if(keep&&on(keep)){
   if(what==='town'&&keep.d.x===d.x&&keep.d.m===d.m){Object.assign(keep,{d,n,driver});cur=keep;keep.draw();return}
   hide(keep)
  }
  if(!able(what,d))return;
  cur=c;
  // 事件窗口可能已经由前一步演出打开，直接接着用
  const ready=what==='event'&&WN&&WN.m===d.m&&WN.h.isConnected&&box.firstChild===WN.h;
  if(ready||auto(what,d)&&!quiet&&free())show(c);else NET?.bar()
 }
 // 对方定下来了。商店里买完一件还会接着逛，先留着；事件窗口接着演检定和结果
 function end(v){
  const c=cur;cur=null;if(!c||!on(c))return;
  if(c.what==='town'&&v&&!['leave','heal','mind','jyTown3','jyDeskL'].includes(v.act)){shop=c;return}
  if(c.what==='event'&&scene==='vault'&&v&&!v.skip){c.h.classList.remove('watching16');$('.watchBar16',c.h)?.remove();return}
  hide(c)
 }
 const fresh=()=>{const c=cur?.what==='town'?cur:shop;if(on(c))c.draw?.()};
 function left(){if(shop){const c=shop;shop=null;hide(c)}}
 // 队友的结果留一小会儿，不挡操作，也不拖慢进度
 function linger(h){
  h.classList.add('linger16');box.classList.add('linger16');
  const end=()=>{if(box.firstChild===h&&h.classList.contains('linger16'))close()};
  setTimeout(end,2600)
 }
 function button(){
  const c=cur;if(!c||on(c)||nbar.querySelector('[data-see16]')||!nbar.className)return;
  const b=el(`<button type="button" data-see16>${NAME[c.what]||'看选择'}</button>`,nbar);
  b.onclick=()=>{if(cur!==c||!free())return;sfx('click',.6);show(c)}
 }
 function tell(code){
  const P=NET,w=P?.w;if(!P?.live||!w||w.driver!==P.seat||!Number.isInteger(code)||code<0||code>9999)return;
  const c=(P.live-1)%100*10000+code;clearTimeout(timer);
  const go=()=>{if(NET!==P||sent===c)return;sent=c;sentAt=performance.now();P.k.send('say',{i:SAYI,c},0)};
  timer=setTimeout(go,Math.max(60,360-(performance.now()-sentAt)))
 }
 function hear(by,c){
  if(!Number.isInteger(c)||c<0)return;
  heard={n:Math.floor(c/10000),code:c%10000};
  if(cur&&cur.driver===by&&cur.n%100===heard.n&&on(cur))cur.set?.(heard.code)
 }
 return {SAYI,start,end,fresh,left,linger,button,tell,hear,get cur(){return cur},get quiet(){return quiet},get open(){return on(cur)||on(shop)}}
})();
