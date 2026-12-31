/* 换界面的过场：点下去的那一刻把旧画面定格成一张“影子”，黄色斜线扫过，扫到哪里旧画面就收到哪里，露出底下已经换好的新界面。
   新界面是马上换好的，影子不挡点击；全程只动 transform，开局那种很重的加载也不会卡住它。
   用法：在真正换界面之前叫一声 go(去哪)。同一次点击里连着叫几次只算一次；去的还是同一个界面就不扫。 */
const Sweep16=(()=>{
 const LV={home:0,workshop:1,data:1,store:1,rule:1,map:1,hall:2,solo:2,crew:3,run:4},MS=700;
 let at='',held=false,off=null;
 /* 三张画布叠成一张图。WebGL 的画面过了这一刻就读不到，所以先当场补画一帧 */
 function photo(){
  const l=[cg,LC,cp].filter(c=>c&&c.width>1&&c.checkVisibility({visibilityProperty:true}));
  if(!l.length)return null;
  drawNow16();
  const c=document.createElement('canvas'),k=Math.min(dpr,1.5),x=c.getContext('2d');
  c.width=Math.round(vw*k);c.height=Math.round(vh*k);
  for(const e of l)x.drawImage(e,0,0,c.width,c.height);
  return c
 }
 function shadow(){
  const g=stage.cloneNode(false),p=photo(),pairs=[];
  g.style.transform='';if(p)g.append(p);
  for(const e of stage.children){
   if(e.tagName==='CANVAS'||e.id==='toast'||e.id==='nbar'||e.id==='tip'||!e.firstChild&&e.id!=='veil')continue;
   const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')continue;
   const c=e.cloneNode(true);c.style.setProperty('display',s.display,'important');g.append(c);
   const A=[e,...e.querySelectorAll('*')],B=[c,...c.querySelectorAll('*')];
   A.forEach((o,i)=>{if(o.scrollTop||o.scrollLeft)pairs.push([B[i],o.scrollTop,o.scrollLeft])})
  }
  /* 列表滚到哪里，影子里也停在哪里；要等影子挂上页面才能设 */
  return [g,()=>{for(const [o,y,x] of pairs){o.scrollTop=y;o.scrollLeft=x}}]
 }
 function go(to){
  const from=at;at=to;
  if(held)return;
  held=true;queueMicrotask(()=>{held=false});
  if(!from||from===to||document.hidden||StrikeArt.reduce()||!box.firstChild&&from!=='run')return;
  off?.();
  let cut,line;
  try{
   const W=innerWidth,H=innerHeight,back=(LV[to]??0)<(LV[from]??0),a=Math.atan(Math.min(.46,.62*W/H)),S=Math.tan(a)*H/2,bw=Math.max(74,Math.min(190,W*.135)),d=back?-1:1;
   const wide=W+2*S+2*bw,o=back?'100% 50%':'0 50%',deg=a*180/Math.PI,side=back?'right':'left';
   const X0=-d*(S+bw),X1=d*(W+S+bw),T=x=>`translateX(${x.toFixed(1)}px) skewX(${-deg.toFixed(3)}deg)`,N=x=>`skewX(${deg.toFixed(3)}deg) translateX(${(-x).toFixed(1)}px)`;
   const [g,scroll]=shadow();
   cut=document.createElement('div');cut.className='sweep16';cut.inert=true;cut.setAttribute('aria-hidden','true');
   cut.style.cssText=`${side}:0;width:${wide}px;transform-origin:${o}`;
   const hold=document.createElement('div');hold.style.cssText=`${side}:0;width:${W}px;transform-origin:${o}`;hold.append(g);cut.append(hold);
   line=document.createElement('div');line.className='line16'+(back?' back16':'');line.setAttribute('aria-hidden','true');
   line.style.cssText=`${side}:0;--w:${bw.toFixed(0)}px;transform-origin:${o}`;line.innerHTML='<span><i></i><i></i><i></i><i></i></span>';
   cut.style.transform=line.style.transform=T(X0);hold.style.transform=N(X0);
   document.body.append(cut,line);scroll();
   const t={duration:MS,easing:'cubic-bezier(.4,.1,.56,.94)',fill:'both'},A=[cut.animate([{transform:T(X0)},{transform:T(X1)}],t),hold.animate([{transform:N(X0)},{transform:N(X1)}],t),line.animate([{transform:T(X0)},{transform:T(X1)}],t)];
   let end=false;const done=off=()=>{if(end)return;end=true;if(off===done)off=null;cut.remove();line.remove()};
   A[0].finished.then(done,done);setTimeout(()=>{if(document.hidden)done()},MS+400);setTimeout(done,6000)
  }catch(e){cut?.remove();line?.remove();off=null;console.warn('过场没放成',e)}   // 过场坏了也不能耽误换界面
 }
 return {go,get at(){return at}}
})();
