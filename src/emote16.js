/* 表情：和卫戍协议同一套图、同一种写法「[表情:编号]」。
   远征里走小队聊天的消息通道（断线重连后聊天记录里还在），等人的房间里走“说句话”的通道，都不碰规则和随机数。 */
const Emote16=(()=>{
 const CDN=globalThis.TERRA_CDN||''/* 表情图片的网址前缀，自己准备；不设就只剩文字 */,KEY='terra-expedition-emotes',GAP=1100,SAYI=40,ALLE=new Map(),BYN=new Map();
 for(const [id,[f,x,p,w,ms,own]] of Object.entries(EMO16.add)){
  const base=CDN+'emotes/raw/',raw=base+f+'.'+x;
  ALLE.set(id,{id,n:+id.slice(1),name:'表情 '+(+id.slice(1)),small:base+p+'.preview.webp',big:own?CDN+'emotes/own/'+own:w?CDN+'emotes/webp/'+f+'.webp':raw,raw,live:ms>0,ms:Math.min(7000,Math.max(4000,ms))})
 }
 for(const [dir,,list] of EMO16.old)for(const [id,n,pic,name] of list){
  const u=`${CDN}assets/ui/emoticon/${dir}/pic_${pic}_battle.png`;
  ALLE.set(id,{id,n,name,small:u,big:u,raw:u,ms:3000})
 }
 for(const e of ALLE.values())BYN.set(e.n,e.id);
 const text=id=>'[表情:'+id+']';
 const read=s=>{const id=/^\[表情:(\w{2,40})\]$/.exec(s||'')?.[1];return id&&ALLE.has(id)?id:null};
 /* 先出小图，原图下好再换上。系统里关了动画也照样会动：表情是别人发来的内容，不是界面特效 */
 const wake=(im,e)=>{
  if(im.dataset.big16||e.big===e.small)return;
  im.dataset.big16='1';
  const full=new Image(),done=()=>im.dispatchEvent(new Event('big16'));
  full.referrerPolicy='no-referrer';full.onload=()=>{im.src=e.big;done()};full.onerror=done;full.src=e.big
 };
 // 都取不到就写名字
 function pic(id,big,lazy){
  const e=ALLE.get(id),im=document.createElement('img');
  im.className='pic16';im.alt=e.name;im.draggable=false;im.decoding='async';im.referrerPolicy='no-referrer';
  im.onerror=()=>{im.onerror=()=>{const s=document.createElement('span');s.className='miss16';s.textContent=e.name;im.replaceWith(s)};im.src=e.raw};
  if(lazy)im.loading='lazy';
  im.src=e.small;
  if(big)wake(im,e);
  return im
 }
 /* 气泡：远征里从队员卡上方冒出来，房间里从座位牌上方冒出来 */
 const live=new Map();
 const anchor=by=>{
  const a=NET&&!NET.play?document.querySelector('.id151-'+by):document.querySelector('#team .hero10[data-i="'+by+'"]');
  return a?.checkVisibility()?a:null
 };
 function pop(by,id){
  live.get(by)?.();
  const a0=anchor(by);
  if(!a0||document.hidden)return false;
  const e=ALLE.get(id),b=el(`<div class="pop16" role="img" aria-label="${esc(e.name)}"><i></i></div>`);
  b.style.setProperty('--ink',TC[by]);const im=pic(id,true);b.prepend(im);document.body.append(b);
  const put=()=>{
   const a=anchor(by);b.style.visibility=a?'':'hidden';if(!a)return;
   const r=(a.querySelector('.portrait10')||a).getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight,c=r.x+r.width/2,low=r.y-h-10<4;
   const x=Math.max(6,Math.min(innerWidth-w-6,c-w/2));
   b.classList.toggle('low16',low);b.style.left=x+'px';b.style.top=(low?r.bottom+10:r.y-h-10)+'px';b.style.setProperty('--tip',Math.max(12,Math.min(w-12,c-x))+'px')
  };
  put();
  const tick=setInterval(put,120);
  let bye=0,end=0;
  const off=()=>{clearInterval(tick);clearTimeout(end);clearTimeout(bye);b.remove();if(live.get(by)===off)live.delete(by)};
  /* 会动的：等动图下好（最多 8 秒）再开始计时，至少放完一遍 */
  const stay=ms=>{clearTimeout(end);clearTimeout(bye);bye=setTimeout(()=>b.classList.add('bye16'),ms-240);end=setTimeout(off,ms)};
  stay(e.live?8000:e.ms);if(e.live)im.addEventListener('big16',()=>{if(b.isConnected)stay(e.ms)},{once:true});
  live.set(by,off);return true
 }
 /* 收藏和上次看的那一页，记在本机 */
 let mem={fav:[],tab:'add'};
 try{const o=JSON.parse(ls_.get(KEY))||{};mem={fav:(Array.isArray(o.fav)?o.fav:[]).filter(k=>ALLE.has(k)),tab:o.tab==='old'?'old':'add'}}catch(e){}
 const keep=()=>ls_.set(KEY,JSON.stringify(mem));
 let panel=null,from=null,last=-1e9,seen16=null;
 const touch=()=>!!window.matchMedia?.('(pointer:coarse)').matches;
 function close(){seen16?.disconnect();seen16=null;if(!panel)return;panel.remove();panel=null;from=null}
 const cell=id=>{
  const e=ALLE.get(id),on=mem.fav.includes(id);
  return `<div class="cell16${on?' on16':''}" data-id="${id}"><button type="button" data-send title="${esc(e.name)}" aria-label="${esc(e.name)}"></button><button type="button" data-fav aria-pressed="${on}" title="${on?'取消收藏':'收藏'}" aria-label="${on?'取消收藏':'收藏'} ${esc(e.name)}">${on?'★':'☆'}</button></div>`
 };
 function draw(){
  const D=$('.list16',panel),row=(name,l)=>l.length?`<h5>${name}</h5><div class="grid16">${l.map(cell).join('')}</div>`:'';
  for(const b of $$('[data-tab16]',panel))b.setAttribute('aria-selected',String(b.dataset.tab16===mem.tab));
  const old=mem.tab==='old',own=id=>EMO16.add[id]?!old:old,fav=mem.fav.filter(own);
  D.className='list16'+(old?' old16':'');
  D.innerHTML=row('收藏',fav)+(old?[...new Set(EMO16.old.map(t=>t[1]))].map(n=>row(n,EMO16.old.filter(t=>t[1]===n).flatMap(t=>t[2].map(e=>e[0])).filter(k=>!fav.includes(k)))).join(''):row(fav.length?'全部':'',Object.keys(EMO16.add).filter(k=>!fav.includes(k))));
  for(const h of $$('h5',D))if(!h.textContent)h.remove();
  // 面板里会动的那些：滚到眼前才下动图。开了省流量就只看小图，点了照样会动
  seen16?.disconnect();
  seen16=navigator.connection?.saveData||!window.IntersectionObserver?null:new IntersectionObserver(l=>{for(const o of l)if(o.isIntersecting){seen16?.unobserve(o.target);const im=$('img',o.target),e=ALLE.get(o.target.dataset.id);if(im&&e)wake(im,e)}},{root:D,rootMargin:'30px'});
  for(const c of $$('.cell16',D)){const im=pic(c.dataset.id,false,true);im.alt='';$('[data-send]',c).append(im);if(ALLE.get(c.dataset.id).live)seen16?.observe(c)}
 }
 function place(){
  if(!panel)return;
  const r=(from?.isConnected&&from.checkVisibility()?from:document.querySelector('.emo16:not([hidden])')||document.body).getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight;
  const under=innerHeight-r.bottom-14,over=r.y-14;
  let y=under>=h||under>=over?r.bottom+8:r.y-h-8;
  panel.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';panel.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px'
 }
 function open(btn){
  if(panel){const same=from===btn;close();if(same)return}
  if(!NET?.room)return;
  from=btn;
  panel=el(`<section id="emo16" role="dialog" aria-label="表情"><header role="tablist"><button type="button" role="tab" data-tab16="add">新增表情</button><button type="button" role="tab" data-tab16="old">原版表情</button><button type="button" class="x16" aria-label="关闭">×</button></header><div class="list16"></div><footer>${touch()?'点一下发送，长按收藏':'点图发送，点 ☆ 收藏'}</footer></section>`);
  document.body.append(panel);draw();place();
  let hold=0,held=false;
  const flip=id=>{const i=mem.fav.indexOf(id);if(i<0)mem.fav.unshift(id);else mem.fav.splice(i,1);keep();const D=$('.list16',panel),y=D.scrollTop,n=D.scrollHeight;draw();D.scrollTop=y+D.scrollHeight-n;sfx('pick',.5)};
  panel.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.className==='x16'){sfx('click',.6);close();return}
   if(b.dataset.tab16){mem.tab=b.dataset.tab16;keep();sfx('click',.5);draw();$('.list16',panel).scrollTop=0;place();return}
   const id=b.closest('.cell16')?.dataset.id;if(!id)return;
   if(b.hasAttribute('data-fav')){flip(id);return}
   if(held){held=false;return}
   send(id)
  };
  // 手机上长按收藏：手指挪动就算滚动，不算长按
  let x0=0,y0=0;
  panel.onpointerdown=e=>{held=false;clearTimeout(hold);const c=e.target.closest('.cell16');if(!c||e.pointerType==='mouse')return;x0=e.clientX;y0=e.clientY;hold=setTimeout(()=>{held=true;flip(c.dataset.id);toast(mem.fav.includes(c.dataset.id)?'已收藏':'已取消收藏',900)},480)};
  panel.onpointermove=e=>{if(Math.hypot(e.clientX-x0,e.clientY-y0)>9)clearTimeout(hold)};
  panel.onpointerup=panel.onpointercancel=()=>clearTimeout(hold);
  panel.oncontextmenu=e=>e.preventDefault()
 }
 async function send(id){
  const P=NET,e=ALLE.get(id);if(!P?.room||!e)return;
  if(!P.k.up){toast('正在重连，表情尚未发送',1400);return}
  if(performance.now()-last<GAP){toast('发送过于频繁，请稍候',1100);return}
  last=performance.now();close();
  const r=P.play?await P.k.send('op',{o:{t:'chat',text:text(id)}},0):await P.k.send('say',{i:SAYI,c:e.n},0);
  if(!r?.ok)toast('未发出，请重新发送',1500)
 }
 // 房间里收到的（by 是座位）
 function hear(by,n){const id=BYN.get(n);if(!id||!Number.isInteger(by)||by<0||by>5)return;sfx('emote',.5);pop(by,id)}
 document.addEventListener('click',e=>{const b=e.target.closest?.('[data-emo16]');if(b){e.preventDefault();sfx('click',.6);open(b)}});
 document.addEventListener('pointerdown',e=>{if(panel&&!panel.contains(e.target)&&!e.target.closest?.('[data-emo16]'))close()},true);
 window.addEventListener('keydown',e=>{if(panel&&e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();close()}},true);
 addEventListener('resize',place);
 const face='<svg class="face16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.6 9.6v.6M15.4 9.6v.6M7.8 14.2c2.3 2.9 6.1 2.9 8.4 0"/></svg>';
 const button=(cls='',word='表情')=>`<button type="button" data-emo16 class="${cls}" title="发送表情" aria-label="发送表情">${face}${word}</button>`;
 return {SAYI,read,pic,pop,hear,close,button,send,get open(){return !!panel},all:ALLE}
})();
