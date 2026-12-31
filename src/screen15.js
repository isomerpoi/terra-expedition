/* 全屏横屏：手机竖着就能玩，想看大画面点一下转横，再点退回。
   网站版由外壳负责转屏（苹果手机没有网页全屏，只能把画面转过来）；单文件版直接向浏览器申请。 */
const Screen15=(()=>{
 const root=document.documentElement;
 const shell=()=>{try{return window.parent!==window&&window.parent.TERRA_SCREEN||null}catch(_){return null}};
 const phone=()=>!!window.matchMedia?.('(pointer:coarse)').matches;
 const able=()=>!!shell()||!!(document.fullscreenEnabled&&root.requestFullscreen);
 const on=()=>shell()?!!shell().on:!!document.fullscreenElement;
 const name=()=>on()?phone()?'退出横屏':'退出全屏':phone()?'全屏横屏':'全屏';
 const art=()=>`<svg class="ic15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${on()?
  '<path d="M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6"/>':phone()?
  '<rect x="2" y="12" width="20" height="10" rx="2"/><path d="M18.5 17h.1M4 8V4a2 2 0 0 1 2-2h3M13 3q6 0 6 6m-3-2 3 3 3-3"/>':
  '<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>'}</svg>`;
 const button=(cls='')=>able()?`<button type="button" data-screen15 class="screen15 ${cls}" aria-pressed="${on()}" title="${name()}" aria-label="${name()}">${art()}</button>`:'';
 // 网站版是通行证的一个大类：主界面左上角留一个回去的按钮。单文件版没有外壳，不显示。
 const pass=()=>{try{return window.parent!==window&&window.parent.TERRA_PASS||''}catch(_){return ''}};
 const passButton=()=>pass()?`<button type="button" data-pass16 class="pass16" title="返回通行证" aria-label="返回通行证"><svg class="ic15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 5-7 7 7 7"/></svg><span>通行证</span></button>`:'';
 function paint(){
  for(const b of document.querySelectorAll('[data-screen15]')){
   b.innerHTML=art();b.title=name();b.setAttribute('aria-label',name());b.setAttribute('aria-pressed',String(on()))
  }
 }
 async function toggle(){
  const s=shell();
  try{
   if(s)await s.toggle();
   else if(document.fullscreenElement){screen.orientation?.unlock?.();await document.exitFullscreen()}
   else{await root.requestFullscreen({navigationUI:'hide'});if(phone())await screen.orientation?.lock?.('landscape')}
  }catch(_){}
  paint()
 }
 document.addEventListener('click',e=>{
  if(e.target.closest?.('[data-pass16]')){sfx('click');window.parent.location.href=pass();return}
  const b=e.target.closest?.('[data-screen15]');
  if(!b)return;
  sfx('click');toggle()
 });
 for(const k of ['fullscreenchange','screen15'])document.addEventListener(k,paint);
 // 远征里的工具栏，放在声音开关旁边。
 const snd=document.getElementById('snd');
 if(snd&&able())snd.insertAdjacentHTML('afterend',button('tool15'));
 return {button,passButton,paint,toggle,get on(){return on()}}
})();
