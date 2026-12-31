/* 界园透视镜。用地图格号索引高程，镜头位置、雾、索道演出均不进入模拟。 */
const GardenLens4=(()=>{
 const A=GardenAscent4,{cells,cols,rows,sites}=LAND_JIEYUAN;
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),saturate=x=>{x=clamp(x);return x*x*(3-2*x)};
 const view=(z)=>1-.112*saturate((z-.46)/4.92);
 const tilt=k=>.30+((port()?.85:.89)-.30)*saturate((k-7)/26);
 const follow=new WeakMap();
 let aim=-1;
 function home(q,k){
  const z=A.height(q),top=q.i===sites.见字祠,low=q.i===sites.岁陵裂隙;
  const def=mapK()*zoom;
  k=(k||def)*view(z);
  const near=clamp(mapK()/k,.46,1.12),small=vh<520,portrait=port();
  const bias=top?(small?2.66:portrait?2.72:4.72):low?(small?.35:portrait?.62:1.12):portrait?1:small?1.16:2.56;
  const x=clamp(cx(q)+(top?(portrait?1.59:1.14):low?-.62:0)*near,2,XM-2);
  const y=clamp(cy(q)+bias*near,0,YM);
  const target={x,y,z,k,tilt:tilt(k)};
  follow.set(target,q.i);return target
 }
 function mark(t){aim=follow.get(t)??-1}
 function bookmark(t){if(aim>=0)follow.set(t,aim);return t}
 function forget(){aim=-1}
 function focus(){
  if(!G?.isJY)return;
  const C=G.map.cells;
  if(aim>=0)return C[aim];
  const at=cellNear(cam.x,cam.y-(port()?1:vh<520?1.16:2.56))||cellNear(cam.x,cam.y);
  return at||C[G.cur?.cell??G.map.start]
 }
 // 平顶六角形的对偶。坐标 y 隔行交错，超过斜边才跨行。表中 -1 是图外。
 const ids=new Int32Array(cols*rows).fill(-1);
 for(const q of cells)ids[q.r*cols+q.c]=q.i;
 function at(x,y){
  let r=Math.round(y/HH),c=Math.round(x/W-(r&1)*.5);
  const u=x-(c+(r&1)*.5)*W,v=y-r*HH;
  if(Math.abs(u)+W*Math.abs(v)>W){c+=(r&1)-(u<0?1:0);r+=v<0?-1:1}
  return r>=0&&r<rows&&c>=0&&c<cols?ids[r*cols+c]:-1
 }
 function pick(px,py,steps){
  // 96 层遍历整条视线。柱面遮住后排格心时，优先判定投影格心，再取射线最前方的可见面。
  // 即便谷底低于前景岩壁，队员、路径和可交互标记仍可直接点选。
  const C=G.map.cells,o=B.C;
  const u=(px-vw*.5)/B.F,v=(vh*.5-py)/B.F,dy=B.V[1]+B.U[1]*v,dz=Math.min(-.05,B.V[2]+B.U[2]*v);
  const sx=u/dz,sy=dy/dz;
  let first=null,center=null,min=.28*.28,prev=-2,pixel=null,plane=Infinity;
  for(let level=steps;level>=0;level--){
   const z=level*.06,rx=o[0]+(z-o[2])*sx,ry=o[1]+(z-o[2])*sy,i=at(rx,ry);
   if(i<0){prev=-1;continue}
   const q=C[i],h=A.height(q);
   if(!first&&z<=h+.03&&z>=A.base(q)-.03)first=q;
   if(prev===i)continue;
   prev=i;
   const [x,y,k]=pr(cx(q),cy(q),h);
   if(k<=0)continue;
   const d=((px-x)**2+(py-y)**2)/(k*k);
   if(d<1e-15)return q;
   // 不同台地的格心可能落在同一逻辑像素。精确射线仍优先，取整后优先当前焦平面所在的台地。
   if(q.go&&Math.abs(px-x)<=.50000001&&Math.abs(py-y)<=.50000001){
    const delta=Math.abs(h-cam.z);
    if(delta<plane){pixel=q;plane=delta}
   }
   if(q.go&&d<min){
    const raised=selQ===q||reachS?.has(i)||pathS?.has(i);
    if(d<.026||raised||q.x&&q.seen||q.pl){center=q;min=d}
   }
  }
  return pixel||center||first
 }
 // 给缩放中心照原高程反投影，不会把屏幕上的山顶向低地拉走。
 function zoomAt(p,k,from=p){
  basis();
  const q=pick(from[0],from[1],96),z=q?A.height(q):cam.z;
  const a=ground(from[0],from[1],z);
  cam.z=z;cam.k=k;cam.tilt=tilt(k);
  basis();
  const b=ground(p[0],p[1],z);
  cam.x=clamp(cam.x+a[0]-b[0],0,XM);
  cam.y=clamp(cam.y+a[1]-b[1],0,YM);
  setZoom();forget();basis();dirty=true
 }
 // 将最高屋脊、低处裙边、边界山石全部纳入透视视锥。
 // 先求给定 k 时合法的镜头 y 区间，再按真实深度求 x 区间。全图只在打开和旋屏时计算。
 let hull;
 function overview(){
  const portrait=port()||vw<625,short=vh<=540,F=vh/2/FOV;
  const tilt=portrait?.395:short?.964:.878,ct=Math.cos(tilt),st=Math.sin(tilt),z=2.65;
  const side=portrait?13:short||vw<1160?Math.min(163,vw*.188)+12:Math.min(254,vw*.192)+20;
  const top=short?45:portrait?85:73,bottom=portrait?Math.min(264,Math.max(196,.268*vh)):short?13:28;
  const t=top-vh*.5,b=vh*.5-bottom,w=vw*.5-side;
  hull??=cells.map(q=>{
   const site=q.pl?.w>=3||q.i===sites.见字祠;
   return [cx(q),cy(q),Math.max(-.12,A.base(q))-z,A.height(q)-z+(site?8:q.k===2?2.71:1.87),site?3.52:1.18]
  });
  function fit(k){
   const D=F/k;
   let lo=-Infinity,hi=Infinity;
   for(const [,y,z0,z1,r] of hull){
    lo=Math.max(lo,y+r-(b*D+(F*st-b*ct)*z0)/(F*ct+b*st));
    hi=Math.min(hi,y-r-(t*D+(F*st-t*ct)*z1)/(F*ct+t*st));
    if(lo>hi)return null
   }
   const y=(lo+hi)*.5;
   let l=-Infinity,r=Infinity;
   for(const [x0,y0,,z1,r0] of hull){
    const dx=w*(D-st*(y0+r0-y)-ct*z1)/F-r0;
    l=Math.max(l,x0-dx);r=Math.min(r,x0+dx);if(l>r)return null
   }
   return {x:(l+r)*.5,y,z,k,tilt}
  }
  let a=.1,b1=24,take=fit(a);
  for(let i=0;i<18;i++){const k=(a+b1)/2,q=fit(k);if(q){a=k;take=q}else b1=k}
  return take||{x:XM/2,y:YM/2,k:kMin(),tilt,z}
 }
 return {tilt,home,focus,mark,bookmark,forget,view,at,pick,zoomAt,overview}
})();
