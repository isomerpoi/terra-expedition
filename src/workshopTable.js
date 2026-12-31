/* 编辑器直接操作 #stage 的 WebGL2 世界。透明画布只承接手势，拾取与游戏公用同一相机。 */
const WorkshopTable=(()=>{
 const parts=/*BENCH_PARTS*/{};
 // Blender 导出的分色三角面进入 M3 的公共深度和光照，仅取微缩件。
 function model(name,size,dy=0){
  return K=>{for(const [c,p,idx] of parts[name]){
   const a=[];for(const i of idx)a.push(p[3*i]*size,p[3*i+1]*size+dy,p[3*i+2]*size);
   K.mesh(a,'#'+c)
  }}
 }
 if(M3){M3.lib.wsBeacon=model('beacon',.00118);M3.lib.wsCards=model('cards',.00079,.184);M3.lib.wsStart=model('die',.00145)}
 // 官方底图的线路保留原有端点和中转格。用户后来铺的轨道仍按邻接格连接。
 const drawn=new WeakMap;
 function atlasTracks(L,C,t,inView){
  if(!G.land.paths?.length)return;
  if(!drawn.has(C)){
   const pieces=[];
   for(const {mode,p} of G.land.paths){
    if(!mode)continue;
    for(let j=1;j<p.length;j++){
     const a=C[p[j-1]],b=C[p[j]],x=cx(a),y=cy(a),dx=cx(b)-x,dy=cy(b)-y,r=-Math.atan2(dy,dx),len=Math.hypot(dx,dy);
     if(mode==='cable'){
      const z=u=>hFull(a)*(1-u)+hFull(b)*u+2.54-.53*Math.sin(u*Math.PI);
      for(const q of [a,b])pieces.push({k:'jy_stile',x:cx(q)+1.764,y:cy(q),z:hFull(q),r:r-1.571,s:1.29,sy:1.23});
      for(let v=0;v<16;v++){
       const u=(v+.5)/16,h=z((v+1)/16)-z(v/16);
       pieces.push({k:'jy_rope',x:x+1.764+dx*u,y:y+dy*u,z:z(u),s:1,r,sx:Math.hypot(len/16,h)/1.73,sz:2.5,slope:Math.atan2(h,len/16)})
      }
      pieces.push({cabin:true,x:x+1.764,y,dx,dy,z});continue
     }
     const n=mode==='deck'?1:Math.ceil(len/.76);
     let last=hFull(a)+.056;
     for(let h=1;h<=n;h++){
      const u=(h-.5)/n,xx=x+dx*u,yy=y+dy*u,ground=cellNear(xx,yy),floor=ground?hFull(ground):0;
      const end=h===n?hFull(b)+.056:Math.max(floor+.08,.27),dz=end-last,span=Math.hypot(len/n,dz);
      pieces.push({k:mode==='deck'?'jy_plank':'railSpan',x:xx,y:yy,z:(last+end)/2,s:mode==='deck'?1.01:1,sx:mode==='deck'?1:span,r,slope:Math.atan2(dz,len/n)});
      if(mode==='train'&&end-floor>.14)pieces.push({k:'railBridge',x:xx,y:yy,z:floor-.01,s:1,sy:end-floor,r});
      last=end
     }
    }
   }
   drawn.set(C,pieces)
  }
  for(const p of drawn.get(C)){
   if(p.cabin){for(const dir of [-1,1]){
    const u=.5+dir*.47*Math.cos(performance.now()*.00055);
    L.push({k:'jy_cable',x:p.x+p.dx*u+dir*.229,y:p.y+p.dy*u,z:p.z(u)-.681,s:.672,r:.19,light:1})
   }}else if(inView(p.x,p.y,p.z))L.push({...p,light:.97})
  }
 }
 function scenery(L,shadows,k,C,t,inView){
  atlasTracks(L,C,t,inView);
  for(const q of VIS){
   if(!q.seen&&!G.wsSight&&!q.seen0)continue;
   const x=cx(q),y=cy(q),z=hFull(q),h=h2(q.i,632);
   if(!inView(x,y,z))continue;
   if(q.sea){
    if(!q.x&&q.sea===1&&h<.18)L.push({k:q.sn.some(i=>C[i].b==='snow'||C[i].b==='ice')?'floe'+q.i%3:'lm_reef',x,y,z:.005,s:.71*t,r:h*17,light:1});
    else if(!q.x&&h>.97)L.push({k:'sparkle',x,y,z:.002,s:.85*t,r:h*6,light:1});continue
   }
   if(G.land.port.has(q.i)){
    const o=C[G.land.port.get(q.i)[0]],a=Math.atan2(cy(o)-y,cx(o)-x);
    L.push({k:'dock',x:cx(o)-.44*Math.cos(a),y:cy(o)-.44*Math.sin(a),z:.012,s:.97*t,r:-a,light:1})
   }
   if(q.road||q.x?.t==='town'){
    q.wsRail=[];
    for(const i of q.nb){
     const o=C[i];if(!o.road&&o.x?.t!=='town'||!q.road&&!o.road)continue;
     const dx=cx(o)-x,dy=cy(o)-y,dz=hFull(o)-z,r=-Math.atan2(dy,dx),d=Math.hypot(dx,dy);
     q.wsRail.push({r,dist:.1});if(i<q.i)continue;
     if(q.garden&&o.garden){
      L.push({k:'jy_plank',x:x+dx*.5,y:y+dy*.5,z:z+dz*.5+.05,r,s:1.01,slope:Math.atan2(dz,d)});continue
     }
     L.push({k:'railSpan',x:x+dx*.5,y:y+dy*.5,z:z+dz*.5+.056,s:1,sx:Math.hypot(d,dz),sy:t,sz:t,r,slope:Math.atan2(dz,d),light:.97});
     if(q.deck||o.deck)L.push({k:'railBridge',x:x+dx*.5,y:y+dy*.5,z:.01,s:1,sy:z+dz*.5,r,light:.98})
    }
   }
  }
 }
 function marks(L,RG,BM,C,k){
  const add=(i,c,h=0)=>{
   const q=C[i];if(!q)return;
   const x=cx(q),y=cy(q),z=hFull(q)+.042;
   RG.push({x,y,z,c,al:.98,sel:1,s:1.02,ph:.02});if(h)BM.push({x,y,z,c,h,al:.77})
  };
  if(G.wsEditor){
   const {start,end,many}=G.wsEditor;
   add(start,'#26ffe2',2.5);add(end,'#ffe100',3.5);if(selQ)add(selQ.i,'#ff58a7');
   for(const i of many||[])add(i,'#fb33ac');
   const p=C[start];if(p&&!p.x)L.push({k:'wsStart',x:cx(p),y:cy(p),z:hFull(p)+.04,s:1,r:.4,light:1})
  }
  if(G.ping!=null)add(G.ping,'#fc52ad',4)
 }
 function make(root,gesture){
  if(!fieldReady151())throw Error('请启用 WebGL2 以编辑地图');
  const canvas=$('.ws-bench canvas',root),pointers=new Map();
  let board,opts={},frame=0,lastHome=false,closed=false;
  stage.classList.add('ws-native');scene='map';map2={act:[]};day=dayTo=1;
  function draw(){dirty=lblD=true;basis()}
  function center(q){
   if(!q)return;
   const a=canvas.getBoundingClientRect(),b=stage.getBoundingClientRect();
   cam.x=cx(q);cam.y=cy(q);cam.z=hFull(q);basis();
   const [x,y]=ground(a.left+a.width/2-b.left,a.top+a.height/2-b.top,cam.z);
   cam.x+=cx(q)-x;cam.y+=cy(q)-y;draw()
  }
  function focus(i){if(G?.map.cells[i])center(G.map.cells[i])}
  function home(){
   if(!G?.wsEditor)return;
   cam.yaw=0;cam.k=Math.min(86,Math.max(26,canvas.clientWidth/16.5,canvas.clientHeight/11));cam.tilt=.67;
   focus(board.start>=0?board.start:Math.floor(board.h/2)*board.w+Math.floor(board.w/2))
  }
  function pick(x,y){
   const r=canvas.getBoundingClientRect(),b=stage.getBoundingClientRect();
   if(!board||x<r.left||x>r.right||y<r.top||y>r.bottom)return -1;
   basis();return pickCell(x-b.left,y-b.top)?.i??-1
  }
  function select(i){const q=G?.map.cells[i]||null;if(selQ!==q){selQ=q;dirty=true}}
  function repaint(){
   frame=0;if(closed)return;
   if(opts.official){
    G?.map.cells.forEach(unpin);
    const cfg=WorkshopRules.setup({seed:12315}),doc=WorkshopRules.campaign(opts.official);
    G=new WorkshopRules.Expedition({workshop:{cfg,doc},ui:{}});
    const map=G.map;
    G.wsEditor={...opts,start:map.start,end:map.boss};board={...board,start:map.start,end:map.boss};
    prep(map);GROW.clear();DY.length=0;
    for(const q of map.cells)q.seen=q.vis=1;
    select(null);home();lastHome=false;maskD=true;draw();pinsNear(1);return
   }
   if(G?.wsEditor?.official){G.map.cells.forEach(unpin);G=null}
   const map=WorkshopRules.compile(board,true);
   if(!G?.wsEditor){
    const cfg=WorkshopRules.setup({mode:'solo'}),doc={chapters:[board]};
    G=new WorkshopRules.Expedition({workshop:{cfg,doc},ui:{}});G.team=[];G.cur=null
   }else G.doc.chapters[0]=board;
   const prev=G.map.cells;G.map=map;G.wsEditor={...opts,start:board.start,end:board.end};
   G.wsEvents=[...WorkshopRules.allCards,...board.events.map(e=>({id:'ws_'+e.id,t:esc(e.title),d:esc(e.story)}))];
   prep(map);GROW.clear();DY.length=0;
   if(board.base==='jieyuan')for(const q of map.cells)if(q.origin!=null)q.hh=Garden15.height(LAND_JIEYUAN.cells[q.origin]);
   for(const q of prev)if(q.pin||q.actor){
    const v=map.cells[q.i];
    if(!lastHome&&v?.seen&&v.c===q.c&&v.r===q.r&&v.hh===q.hh&&JSON.stringify(q.x)===JSON.stringify(v.x)){
     for(const key of ['actor','actorKind','pin','m0','mk'])v[key]=q[key];
     if(v.pin)v.pin.q=v
    }else unpin(q)
   }
   for(const q of map.cells){q.vis=+q.seen;if(q.x&&prev[q.i]?.x?.t===q.x.t)q.m0=prev[q.i].m0}
   select(opts.selected);if(lastHome)home();lastHome=false;maskD=true;draw();pinsNear(1)
  }
  function update(c,o,initial=false){
   board=c;opts=o;lastHome||=initial;
   if(initial){cancelAnimationFrame(frame);repaint()}else if(!frame)frame=requestAnimationFrame(repaint)
  }
  function pan(dx,dy){
   basis();const [x,y]=ground(vw/2+dx,vh/2+dy,cam.z);
   cam.x=Math.max(-4,Math.min(XM+4,2*cam.x-x));cam.y=Math.max(-4,Math.min(YM+4,2*cam.y-y));draw()
  }
  function transform(fn){
   const a=canvas.getBoundingClientRect(),b=stage.getBoundingClientRect(),px=a.left+a.width/2-b.left,py=a.top+a.height/2-b.top;
   basis();const p=ground(px,py,cam.z);fn();basis();const q=ground(px,py,cam.z);
   cam.x+=p[0]-q[0];cam.y+=p[1]-q[1];draw()
  }
  function scale(f){transform(()=>{cam.k=Math.max(2.4,Math.min(168,cam.k*f));cam.tilt=tiltOf(cam.k)})}
  let drag,pinch=0;
  const span=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pointers.size>1){gesture('cancel');drag=null;pinch=span();return}
   const i=pick(e.clientX,e.clientY),brush=e.button===0&&gesture('start',i,e);
   drag={x:e.clientX,y:e.clientY,i,brush,turned:e.button===2||e.altKey,moved:false}
  };
  canvas.onpointermove=e=>{
   if(!pointers.has(e.pointerId)){if(e.pointerType==='mouse')gesture('hover',pick(e.clientX,e.clientY));return}
   const a=pointers.get(e.pointerId),dx=e.clientX-a.x,dy=e.clientY-a.y;a.x=e.clientX;a.y=e.clientY;
   if(pointers.size>1){const s=span();if(pinch>4)scale(s/pinch);pinch=s;pan(dx*.5,dy*.5);return}
   if(!drag)return;
   if(Math.hypot(a.x-drag.x,a.y-drag.y)>5)drag.moved=true;
   if(drag.brush)gesture('paint',pick(a.x,a.y));
   else if(drag.turned){transform(()=>{cam.yaw+=dx*.009;cam.tilt=Math.min(1.02,Math.max(.22,cam.tilt+dy*.005))})}
   else if(drag.moved)pan(dx,dy)
  };
  canvas.onpointerup=e=>{pointers.delete(e.pointerId);if(drag){if(drag.brush)gesture('commit',drag.i);else if(!drag.moved)gesture('tap',drag.i,e)}drag=null};
  canvas.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null;gesture('cancel')};
  canvas.oncontextmenu=e=>e.preventDefault();canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0012))};
  canvas.ondragover=e=>e.preventDefault();
  canvas.ondrop=e=>e.preventDefault();

  const ro=new ResizeObserver(()=>{if(!closed&&G?.wsEditor)home()});ro.observe(canvas);
  return {update,select,focus,scale,pick,rotate:()=>transform(()=>cam.yaw+=Math.PI/6),home,dispose(){
   closed=true;ro.disconnect();cancelAnimationFrame(frame);
   if(G?.wsEditor){G.map.cells.forEach(unpin);G=null;GROW.clear();selQ=null;cam.yaw=0;switchBoard15()}
   stage.classList.remove('ws-native')
  }}
 }
 return {make,scenery,marks}
})();

