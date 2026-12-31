/* 索道的跨距和坡面只取自已存在的客运线。没有逻辑时钟和规则回调。 */
const GardenLift4=(()=>{
 const A=GardenAscent4,C=LAND_JIEYUAN.cells,edge=LAND_JIEYUAN.paths.find(e=>e.cable);
 const a=C[edge.a],b=C[edge.b],ha=A.height(a),hb=A.height(b);
 const clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>(t=clamp(t),t*t*(3-2*t)),mix=(x,y,t)=>x+(y-x)*t;
 let flight=null,rest=0,dir=1,t0=-1;
 const towerX=1.742,separation=.443,scale=1.064;
 const drop=t=>1.48*(Math.cosh(.91)-Math.cosh(.91*(2*t-1)))/(Math.cosh(.91)-1);
 const alt=t=>mix(ha+3.49,hb+4.03,t)-drop(t);
 function car(t,sign=1){
  return {x:mix(cx(a),cx(b),t)+towerX+sign*separation,y:mix(cy(a),cy(b),t),z:alt(t)-1.12*scale}
 }
 function layout(L,time,k){
  // 镜头远离时模型池自动裁出。轿厢吊钩与两股索的中心对齐。
  const dx=cx(b)-cx(a),dy=cy(b)-cy(a),r=-Math.atan2(dy,dx),l=Math.hypot(dx,dy);
  for(const q of [a,b]){
   const H=q===a?3.49:4.03;
   L.push({k:'jy_stile',x:cx(q)+towerX,y:cy(q),z:A.height(q)-.035,r:r-Math.PI/2,s:1.58,sy:(H+.035)/(1.58*1.621),light:1})
  }
  const cnt=k<14?14:36;
  for(let j=0;j<cnt;j++){
   const t=(j+.5)/cnt,h=alt((j+1)/cnt)-alt(j/cnt);
   L.push({k:'jy_rope',x:cx(a)+towerX+dx*t,y:cy(a)+dy*t,z:alt(t),r,s:1,sx:Math.hypot(l/cnt,h)/1.733,sy:1.37,sz:separation/.081,slope:Math.atan2(h,l/cnt),light:.94})
  }
  const t=flight?flight.t:t0<0?.5-.47*Math.cos(time*.139):rest+dir*(.5-.5*Math.cos(Math.max(0,time-t0)*.147));
  for(const s of [-1,1]){
   const p=car(s>0?t:1-t,s);
   L.push({k:'jy_cable',...p,s:scale,r:.162+.033*Math.sin(time*1.81),light:1,sel:flight&&s>0?.24:0})
  }
 }
 function route(p){
  for(let i=1;i<p.length;i++){
   if(p[i-1]===a.i&&p[i]===b.i)return 1;
   if(p[i-1]===b.i&&p[i]===a.i)return -1
  }
  return 0
 }
 // 从塔下上索，经跨中再向高崖仰冲。远站联票的首尾段仍以实际起终站为准。
 function shot(t,forward=1){
  const f=forward>0?t:1-t,v=Math.sin(t*Math.PI),p=car(t),portrait=port();
  return {x:p.x-(portrait?1.21:2.73)*(.51+.49*v),y:p.y-(portrait?2.28:2.53)*(.68+.29*v),
   z:p.z-(.51-.64*v),k:mapK()*(.846-(portrait?.11:.215)*v*v),tilt:.835+.074*smooth(f)+.034*v}
 }
 function put(e,now){
  const n=clamp((now-e.start)/e.ms),from=e.direction<0?1:0;
  const trip=smooth((n-.164)/.652);
  e.t=from+trip*e.direction;
  const target=shot(e.t,e.direction),go=smooth(n/.167),land=smooth((n-.81)/.19);
  for(const key of ['x','y','z','k','tilt'])cam[key]=mix(mix(e.source[key],target[key],go),e.end[key],land);
  dirty=lblD=true;return n
 }
 function cancel(stop=true){
  const e=flight;if(!e)return;
  if(stop&&G===e.game&&scene==='map'&&e.id===camTo.n){Object.assign(cam,e.end);GardenLens4.mark(e.end)}
  for(const a of e.actors)if(a&&a.hide&&!a.fd)a.hide=0;
  flight=null;stage.classList.remove('rideJY4');rest=e.direction>0?1:0;dir=rest?-1:1;t0=performance.now()*.001;dirty=lblD=true;
  e.done?.()
 }
 function update(now){
  const e=flight;if(!e)return;
  if(G!==e.game||scene!=='map'||camTo.n!==e.id||!hud.classList.contains('live'))return cancel(false);
  if(put(e,now)>=1)cancel()
 }
 function play(direction,to,who,actors,path){
  cancel();
  const end=homeAt(G.map.cells[to]),ms=(NET?2700:4880+Math.min(800,(path.length-2)*260))/Math.max(.08,SPEED);
  const e=flight={id:camTo.n=(camTo.n||0)+1,game:G,source:{...cam},end,direction,to,t:direction<0?1:0,actors,start:performance.now(),ms};
  const done=new Promise(r=>{e.done=r});
  stage.classList.add('rideJY4');
  for(let i=0;i<actors.length;i++){
   const a=actors[i];a.hide=1;[a.x,a.y,a.z]=spot(who[i])
  }
  GardenLens4.forget();airOf(G.map.cells[to]);sync();put(e,e.start);
  // 网络重放不等画面。后续镜头或手势能随时接管，隐藏的队员直接在已结算的到站格复位。
  return NET?undefined:done
 }
 const onTrack=q=>q.r>=38&&q.r<=56&&Math.abs(q.c+(q.r&1)*.5-17)<.89;
 const lift=q=>!q.deck?.012:q.pl?.099:q.i===LAND_JIEYUAN.sites.红木栈道?.16:
  q.nb.some(i=>A.height(q)-A.height(C[i])>.55)?.434:q.r>=61?.316:.217;
 // 台面占格子的半宽。上坡在到达平台外沿前拾级，下坡先走过高处平台。
 function step(a,b,t,o,z){
  const delta=A.height(b)-A.height(a),d=Math.abs(delta),up=delta>0;
  if(d<=.12)return [mix(o,z,t),Math.sin(Math.PI*t)*.261];
  const w=up?smooth(t/.52):smooth((t-.48)/.52);
  const beat=Math.sin(Math.PI*t);
  const hop=beat*(.161+Math.min(1.36,d)*.139+.088*Math.abs(Math.sin(t*Math.PI*2)));
  return [mix(o,z,w),hop]
 }
 return {route,get flight(){return flight},shot,car,layout,play,cancel,update,onTrack,lift,step}
})();
