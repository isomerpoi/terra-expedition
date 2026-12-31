/* 在素材包解析前启动。开场只控制加载图层，不读写远征进度。 */
window.TerraArrival15=(()=>{
 const load=document.getElementById('load'),stage=document.getElementById('stage');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const invite=/^[2-9A-Z]{5}$/i.test(new URLSearchParams(location.search).get('r')||'');
 const shot=()=>document.querySelector('.studio15 .set15>img');
 let running=false,started=false,elapsed=false,skip=false,leaving=false;
 let minTimer,endTimer,slowTimer,focusBack,unlock=null,gesture=false;
 // 快慢写在 arrival15.css 的 --pace151。片头放完再停一下，让标题看得清。
 const hold=300;
 const pace=(()=>{try{return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pace151'))||1}catch(_){return 1}})();
 function close(){
  if(!running)return;
  running=false;
  clearTimeout(endTimer);clearTimeout(minTimer);clearTimeout(slowTimer);
  load.className='off';stage.classList.remove('introWait151');stage.inert=false;
  load.removeEventListener('click',jump);
  window.removeEventListener('keydown',keys,true);
  if(focusBack?.isConnected)focusBack.focus({preventScroll:true});
  else document.querySelector('.home15')?.focus({preventScroll:true});
  focusBack=null
 }
 function turn(){
  if(!running||!started||leaving)return;
  const desk=document.querySelector('.home15');
  if(!desk||skip||reduce.matches){close();return}
  if(!elapsed)return;
  leaving=true;
  stage.classList.remove('introWait151');
  desk.classList.add('introDeck151');
  shot()?.closest('.studio15')?.classList.add('introSet151');
  load.classList.add('finish151');
  endTimer=setTimeout(close,770*pace)
 }
 function jump(e){
  if(!running)return;
  if(e){e.preventDefault();e.stopImmediatePropagation();gesture=true;unlock?.()}
  skip=true;
  if(started){close();return}
  load.classList.add('waiting151')
 }
 function keys(e){
  if(!running||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  if(['Escape','Enter',' ','Spacebar'].includes(e.key))jump(e)
 }
 function begin(replay=false){
  if(running)return;
  running=true;started=replay;elapsed=leaving=false;
  skip=reduce.matches||(!replay&&invite);
  focusBack=replay?document.activeElement:null;
  document.querySelector('.home15')?.classList.remove('introDeck151');
  shot()?.closest('.studio15')?.classList.remove('introSet151');
  stage.inert=true;stage.classList.add('introWait151');
  load.className=skip?'waiting151':'rolling151';
  load.addEventListener('click',jump);
  window.addEventListener('keydown',keys,true);
  if(!skip)load.querySelector('.skip151').focus({preventScroll:true});
  // 根据实际绘制的动画收尾。切换标签页、禁用 CSS 时计时器兜底。
  minTimer=setTimeout(()=>{elapsed=true;turn()},2330*pace+hold);
  slowTimer=setTimeout(()=>{if(running&&!started)load.classList.add('slow151')},2550*pace+hold);
  turn()
 }
 function ready(boot){
  unlock=boot;if(gesture||navigator.userActivation?.isActive)unlock?.();
  const img=shot();
  if(!img||skip){started=true;turn();return}
  const reveal=()=>{started=true;turn()};
  const fonts=document.fonts?.ready||Promise.resolve();
  const image=img.decode?.().catch(()=>{})||Promise.resolve();
  Promise.race([Promise.all([fonts,image]),new Promise(resolve=>setTimeout(resolve,2200))]).then(reveal,reveal)
 }
 function fail(){
  close();load.className='error151'
 }
 load.addEventListener('animationend',e=>{
  if(!running)return;
  if(e.animationName==='route151'&&!leaving){
   clearTimeout(minTimer);minTimer=setTimeout(()=>{elapsed=true;turn()},40+hold)
  }else if(e.animationName==='gold151'&&leaving){
   clearTimeout(endTimer);endTimer=setTimeout(close,30)
  }
 });
 reduce.addEventListener?.('change',()=>{
  if(reduce.matches&&running)jump();
  const tag=document.querySelector('.revision15');
  if(tag){
   tag.disabled=reduce.matches;
   if(reduce.matches){tag.removeAttribute('title');tag.removeAttribute('aria-label')}
   else{tag.title='重播开场动画';tag.setAttribute('aria-label',tag.title)}
  }
 });
 begin();
 return {ready,fail,replay(){if(!running&&!reduce.matches&&document.querySelector('.home15'))begin(true)}}
})();
