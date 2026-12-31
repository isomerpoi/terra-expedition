/* 昔字如烟 · 岁。独立的屏幕尺寸和落爪时序，不参与队伍的镜头缩放与规则判定。
   约束实际骨架的像素高，允许上端穿出天幕，下端仍按行动格落地。 */
const SuiArt6=(()=>{
 function size(a,p){
   const mobile=!!map2.portraitView,short=!mobile&&vh<520;
   const depth=p[2]/Math.max(.01,cam.k);
   const h=mobile?Math.min(.641*vw,Math.max(.19*vh,p[1]-.038*vh),.365*vh):
     Math.min(short?.362*vw:.408*vw,(short?.69:.715)*vh,p[1]*1.162);
   return Math.max(a.hU*a.k*p[2],Math.max(1,h)*Math.min(1,depth*1.34))
 }
 function offset(a,p){
   const tall=!!map2.portraitView;
   return [tall?Math.max(0,vw*.427-p[0]):0,-Math.min(24,(tall?.021:.022)*vh)]
 }
 function tag(a,p){
   const h=size(a,p),portrait=!!map2.portraitView;
   p[0]=portrait?Math.max(57,p[0]-.242*h):Math.max(vw*.548,p[0]-.212*h);
   // 顶格时侧移，给中部的行动次序条和最上方的工具栏留出位置。
   const cap=portrait?(vw<510?136:169):vh<520?161:205;
   p[1]=Math.max(Math.min(cap,p[1]*.689),p[1]-.89*h);
   return p
 }
 function source(a){
   const p=pr(a.x+a.dx,a.y,a.z),h=size(a,p);
   const [x,y]=offset(a,p);return [p[0]+x-.127*h,Math.max(45,p[1]+y-.487*h),p[2]]
 }
 function hit(f,pos){
   // 取倾斜肢体的轮廓，近身点击爪尖时不误选旁边的怨骸。
   const a=f.a,p=pr(a.x+a.dx,a.y,a.z),h=size(a,p);
   const [bx,by]=offset(a,p);p[0]+=bx;p[1]+=by;
   const v=Math.min(.82,Math.max(.12,(p[1]-pos[1])/h)),x=p[0]+(.69*v-.35)*h;
   const r=h*(v>.65?.274:.183),s=Math.hypot(pos[0]-x,(pos[1]-p[1]+h*v)*.91);
   return [f,Math.max(0,s-r),p[2]]
 }
 function pulse(a,n){
   if(StrikeArt.reduce()||fastT()||scene!=='arena')return;
   const p=pr(a.x,a.y,a.z),h=size(a,p),w=map2.portraitView;
   const [xx,yy]=offset(a,p);p[0]+=xx;p[1]+=yy;
   const o=el(`<div class="suiBurst6" data-slam6="${n+1}" aria-hidden="true"><div><u></u><u></u><u></u><i></i></div></div>`,stage);
   o.style.setProperty('--sx6',Math.round(Math.max(h*.12,p[0]-.283*h))+'px');
   o.style.setProperty('--sy6',Math.round(p[1]-.084*h)+'px');
   o.style.setProperty('--sw6',Math.round(h*(w?1.55:1.25)*(.96+n*.155))+'px');
   o.style.setProperty('--st6',Math.max(.27,1/SPEED)+'');
   for(let i=0;i<27;i++){
     const q=document.createElement('b'),delta=(i*19%27)/27;
     q.style.setProperty('--ix6',((2*delta-1)*h*(.426+n*.09)).toFixed(1)+'px');
     q.style.setProperty('--iy6',(-h*(.105+(i*31%21)*.014)).toFixed(1)+'px');
     q.style.setProperty('--size6',(2+(i*37%5))+'px');
     q.style.setProperty('--angle6',Math.round(delta*510)+'deg');
     o.appendChild(q)
   }
   setTimeout(()=>o.remove(),Math.max(370,960/SPEED));
   shake([13,17,25][n]);
   if(n===2)a.flash(0xffcc8b)
 }
 const canMove=a=>a?.sp&&!a.dead&&!StrikeArt.reduce()&&!fastT()&&a.has('Skill_Loop_A');
 // 使用官方三个 OnAttack 锚点。一次起势，三次落地，受击时保持当次触地姿势。
 async function start(a,r){
   if(canMove(a)){
     const t=a.sp.state.setAnimation(0,'Skill_Loop_A',false);
     t.mixDuration=.17;t.timeScale=0;
     const h=a.m.hits.Skill_Loop_A;
     a.stomp6={t,h:h?.length===3?h:[.7333,1.1333,1.9333]};
     await tween(285,v=>{t.trackTime=.395*v},'out')
   }
   PINS.delete(r);r.remove()
 }
 async function slam(a,n){
   const m=a.stomp6;
   if(!m||!canMove(a)){if(m){delete a.stomp6;if(!a.dead)a.idle()}return}
   const {t,h}=m;
   if(a.sp.state.getCurrent(0)!==t){delete a.stomp6;return}
   const from=t.trackTime,to=h[n];
   await tween([210,250,465][n],v=>{t.trackTime=from+(to-from)*v},'lin');
   if(a.dead||!a.sp)return;
   t.trackTime=to;a.sp.update(0);pulse(a,n);
   if(n===2){
     delete a.stomp6;
     t.timeScale=1.24;
     a.sp.state.addAnimation(0,a.m.a.idle,true,0)
   }
 }
 function deploy(a){
   if(a.dead||!a.sp||!a.has('Skill_Begin_A')||StrikeArt.reduce()||fastT())return;
   const t=a.sp.state.setAnimation(0,'Skill_Begin_A',false);t.timeScale=1.21;
   a.sp.state.addAnimation(0,a.m.a.idle,true,0)
 }
 return {size,source,offset,tag,hit,deploy,start,slam}
})();
