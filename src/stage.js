/* 舞台：镜头、地形、小人、声音。规则在 sim.js，面板在 ui.js */
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)], esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const el=(h,p)=>{const t=document.createElement('template');t.innerHTML=h.trim();const e=t.content.firstChild;p&&p.appendChild(e);return e};
/* 只改变了的节点：a 是页面上的，b 是新做的。b 没有的属性、多出来的节点都去掉，结果和整块重写一样 */
const morph24=(a,b)=>{
 if(a.isEqualNode(b))return;
 if(a.nodeName!==b.nodeName){a.replaceWith(b);return}
 if(a.nodeType!==1){a.data=b.data;return}
 for(const k of a.getAttributeNames())if(!b.hasAttribute(k))a.removeAttribute(k);
 for(const k of b.getAttributeNames()){const v=b.getAttribute(k);if(a.getAttribute(k)!==v)a.setAttribute(k,v)}
 inner24(a,b)
};
const inner24=(a,b)=>{const x=[...a.childNodes],y=[...b.childNodes];y.forEach((n,i)=>x[i]?morph24(x[i],n):a.appendChild(n));for(const n of x.slice(y.length))n.remove()};
const html24=(e,h)=>{const t=document.createElement('template');t.innerHTML=h;inner24(e,t.content)};
const S=1,W=Math.sqrt(3),HH=1.5,TEST=location.hash.includes('test');let SPEED=1;
const wait=ms=>new Promise(r=>{const t=ms/SPEED;TW.push({t0:performance.now(),ms:t,f:()=>{},r})}), TW=[];
const EASE={io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,out:t=>1-(1-t)**3,lin:t=>t,back:t=>1+2.2*(t-1)**3+1.2*(t-1)**2};
const tween=(ms,f,e='io',raw)=>new Promise(r=>TW.push({t0:performance.now(),ms:raw?ms:ms/SPEED,f:t=>f(EASE[e](t)),r}));
const B64=s=>{const b=atob(s),n=b.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=b.charCodeAt(i);return u}, PACK=JSON.parse($('#pack').textContent),PK2=()=>{const e=$('#pack2');if(!e)return;const o=JSON.parse(e.textContent);e.remove();for(const k in o)Object.assign(PACK[k],o[k])}, /* 衣柜那一包平时不解开，有人换样子才读 */
  MIME={webp:'image/webp',png:'image/png',mp3:'audio/mpeg'};
const url=(k)=>{if(!PACK.img[k]&&/^[vpt]\//.test(k))PK2();const f=PACK.img[k];return f?URLS[k]||(URLS[k]=URL.createObjectURL(new Blob([B64(f)],{type:'image/webp'}))):''}, URLS={};
const gunz=async s=>new Uint8Array(await new Response(new Blob([B64(s)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());

/* ---------- 声音 ---------- */
const Snd=createFieldSound(PACK.aud,B64);
const sfx=(k,v,r)=>Snd.play(k,v,r);

/* ---------- 镜头 ---------- */
const stage=$('#stage'),cg=$('#gl'),cp=$('#px');let vw=1,vh=1,dpr=1,eng=null,B=null,day=1,dayTo=1,dirty=true,scene='map',G=null;
const TC=['#ffe100','#45c4f2','#ff9468','#abef83','#d6adff','#ff91c2'], NEAR=19;let XM=COLS*W,YM=ROWS*HH;const cam={x:14,y:8,k:54,tilt:.74,z:.4},FOV=Math.tan(13.5*Math.PI/180), port=()=>vw<vh*.86;
function basis(){const ct=Math.cos(cam.tilt),st=Math.sin(cam.tilt),F=scene==='vault'&&G?.jy5&&Vault5.zoom()||vh/2/FOV,D=F/cam.k,V=[0,-st,-ct],U=[0,-ct,st];const yaw=scene==='map'&&G?.map?.bands?cam.yaw||0:0,cs=Math.cos(yaw),sn=Math.sin(yaw);
 if(yaw){U[0]=ct*sn;U[1]=-ct*cs;V[0]=st*sn;V[1]=-st*cs}
 B={R:[cs,sn,0],U,V,F,D,C:[cam.x-V[0]*D,cam.y-V[1]*D,cam.z-V[2]*D]}}
const pr=(x,y,z)=>{const a=x-B.C[0],b=y-B.C[1],c=z-B.C[2],Z=a*B.V[0]+b*B.V[1]+c*B.V[2],s=B.F/Z;return [vw/2+(a*B.R[0]+b*B.R[1])*s+(scene==='vault'?Underground.dx:0),vh/2-(a*B.U[0]+b*B.U[1]+c*B.U[2])*s+(scene==='vault'?Underground.dy:0),s]};
const ground=(px,py,z)=>{const u=(px-vw/2)/B.F,v=(vh/2-py)/B.F,d=[B.V[0]+B.R[0]*u+B.U[0]*v,B.V[1]+B.R[1]*u+B.U[1]*v,B.V[2]+B.U[2]*v],t=(z-B.C[2])/Math.min(d[2],-.05);return [B.C[0]+d[0]*t,B.C[1]+d[1]*t]};
const cx=q=>(q.c+(q.r&1)*.5)*W, cy=q=>q.r*HH;
function pickCell(px,py){if(!G)return null;if(G.isJY&&scene==='map')return GardenLens4.pick(px,py,96);for(let level=G.isJY||G.map.bands?96:25;level>=0;level--){const z=level*.06,p=ground(px,py,z),q=cellNear(p[0],p[1]);if(q&&hOf(q)>=z-.03)return q}return null}
function cellNear(x,y){let b=null,bd=1.02;const r0=Math.round(y/HH);for(let r=r0-1;r<=r0+1;r++){const c0=Math.round(x/W-(r&1)*.5);for(let c=c0-1;c<=c0+1;c++){const i=G.map.at.get(r+','+c);if(i===undefined)continue;const q=G.map.cells[i],d=(cx(q)-x)**2+(cy(q)-y)**2;if(d<bd){bd=d;b=q}}}return b}
/* 推拉镜头：远近按倍数走，横移跟着远近走，画面里目标点一直是稳的 */
const camTo=(t,ms=700)=>{if(G?.isJY&&scene==='map')GardenLens4.mark(t);const a={...cam},me=camTo.n=(camTo.n||0)+1,k1=t.k||a.k,zo=Math.abs(Math.log(k1/a.k))>.12&&scene==='map';return tween(ms,e=>{if(me!==camTo.n)return;const k=a.k*(k1/a.k)**e,s=zo?(1/a.k-1/k)/(1/a.k-1/k1):e;for(const n in t)cam[n]=n==='k'?k:n==='x'||n==='y'?a[n]+(t[n]-a[n])*s:a[n]+(t[n]-a[n])*e;if(zo&&t.tilt!==undefined)cam.tilt=tiltOf(k)+(t.tilt-tiltOf(k1))*e;dirty=true})};
const mapK=()=>port()?Math.max(30,Math.min(46,vw/9.2)):Math.max(34,Math.min(66,Math.min(vw/24,vh/11.5)));
const kMin=()=>Math.max(3.2,Math.min(vw/(XM+14),vh/(YM*.95+8))), tiltOf=k=>{if(G?.isJY&&scene==='map')return GardenLens4.tilt(k);const t=Math.max(0,Math.min(1,(k-12)/24));return .30+((port()?.66:.76)-.30)*t*t*(3-2*t)};
const homeAt=(q,k)=>{if(G?.practice)return G.lens();if(q.jy)return GardenLens4.home(q,k);k=k||mapK()*zoom;return {x:Math.max(2,Math.min(XM-2,cx(q))),y:Math.max(0,Math.min(YM,cy(q)+(port()?1:vh<520?1.5:2.9))),k,tilt:tiltOf(k),z:q.jy?hFull(q):.4}};let zoom=1;

/* ---------- 地形 ---------- */
const BH={snow:.44,forest:.5,ice:.17,mt:.86,dark:.36,grass:.46,sand:.42,rock:.5},BI={snow:0,forest:1,ice:2,mt:3,dark:4,grass:5,sand:6,rock:7},LVH=[.46,1.06,.34,.2];
const h2=(i,k)=>{const v=Math.sin(i*127.1+k*311.7+7.3)*43758.5453;return v-Math.floor(v)};
const hFull=q=>q.jy?Garden15.height(q):q.garden&&q.origin!=null?Garden15.height(LAND_JIEYUAN.cells[q.origin]):q.court?(q.seat?.394:q.keep?.355:q.court===2?.155:.30):q.arena?BH[q.b]+(q.b==='ice'?0:(h2(q.i,1)-.5)*.16):q.hh??(q.hh=LVH[q.k]+(q.k===1?(q.z*.37%1-.5)*.2:0)+(q.x0==='town'?.12:0)+(q.b==='mt'?.1:0)), hOf=hFull;
let buf=new Float32Array(12*9000),nI=0,nC=0,mask=new Uint8Array(4),arena=null,reachS=null,pathS=null,selQ=null;
/* 小摆设：松树三层叠起来，雪山是一簇带雪顶的石柱 */
function decor(q){
 const clear=!!(q.x||q.keep||!q.arena&&G?.tents?.length&&G.tentAt(q.i));
 if(q.dec&&(q.arena||q.dcl===clear))return q.dec;q.dcl=clear;if(q.pl&&q.pl.ship)return q.dec=[];const l=[],i=q.i+(q.arena?500:0),wm=q.of==='sami'||q.of==='kjerag'||q.b0==='snow',add=(x,y,r,h,m,b=0,l_=1)=>l.push([x,y,r,h,m,b,l_]);
 if(q.x0==='halt')houses(q,i,(x,y,r,h,m,b=0,l_=1)=>add(x*.5,y*.5,r*.6,h*.6,m,b*.6,l_));else if(q.x0==='town'||q.x0==='village'){const s=q.x0!=='town'?1:q.pl&&q.pl.w>=5?1.22:1.1;houses(q,i,s===1?add:(x,y,r,h,m,b=0,l_=1)=>add(x*s,y*s,r*s,h*s,m,b*s,l_))}
 else if(q.x0==='den')denDeco(q,i,add);
 else if(q.sub!==undefined&&!q.arena){if(!clear)houses(q,i,add)}
 else if(q.b==='forest'&&!wm){const n=clear?3:3+(h2(i,2)*3|0);for(let k=0;k<n;k++){const a=clear?3.5+k*1.15+h2(i,k+3)*.5:h2(i,k+3)*6.283+k*1.7,d=clear?.68:.24+h2(i,k+9)*.42,x=Math.cos(a)*d,y=Math.sin(a)*d*.95,s=.75+h2(i,k+20)*.55;add(x,y,.05*s,.34*s,3);add(x,y,.25*s,.62*s,8,.2*s);add(x,y,.17*s,.84*s,8,.3*s,1.08)}}
 else if(q.b==='forest'){const n=clear?3:4+(h2(i,2)*2|0);for(let k=0;k<n;k++){const a=clear?3.5+k*1.15+h2(i,k+3)*.5:h2(i,k+3)*6.283+k*1.7,d=clear?.66:.28+h2(i,k+9)*.38,x=Math.cos(a)*d,y=Math.sin(a)*d*.95,s=.8+h2(i,k+20)*.5;add(x,y,.27*s,.36*s,1);add(x,y,.20*s,.66*s,1,0,1.06);add(x,y,.12*s,.95*s,1,0,1.14)}}
 else if(q.b==='mt'){const n=4+(h2(i,2)*2|0);for(let k=0;k<n;k++){const a=k*6.283/n+h2(i,k+3),d=k?.42+h2(i,k+8)*.14:.06,r=.32+h2(i,k+13)*.2,h=(k?.35:1.0)+h2(i,k+17)*(k?.8:.9),x=Math.cos(a)*d,y=Math.sin(a)*d;const o=q.of||q.b0,sn=wm||h>1.15&&o!=='sargon'&&o!=='minos'&&o!=='siesta'&&q.b0!=='sand';add(x,y,r,h,o==='sargon'||o==='minos'||o==='siesta'||q.b0==='sand'?9:o==='rim'?10:2);if(sn)add(x,y,r*1.02,h+.09,5,h)}}
 else if(q.b==='grass'&&!clear&&h2(i,2)<.42){const n=1+(h2(i,3)*2|0);for(let k=0;k<n;k++){const a=h2(i,k+4)*6.283,d=.3+h2(i,k+6)*.3,x=Math.cos(a)*d,y=Math.sin(a)*d,s=.55+h2(i,k+8)*.4;add(x,y,.24*s,.34*s,8);add(x,y,.15*s,.5*s,8,.1,1.07)}}
 else if(q.b==='sand'&&!clear&&h2(i,2)<.34){const a=h2(i,3)*6.283,x=Math.cos(a)*.4,y=Math.sin(a)*.4;add(x,y,.2,.16+h2(i,4)*.5,9);add(x+.22,y+.12,.12,.14,9);if(h2(i,5)<.4)add(x-.1,y+.2,.09,.4,9)}
 else if(q.b==='rock'&&!clear&&h2(i,2)<.46){const a=h2(i,3)*6.283,x=Math.cos(a)*.38,y=Math.sin(a)*.38,M=q.of==='rim'?10:2;add(x,y,.22,.2+h2(i,4)*.36,M);add(x+.2,y+.16,.13,.16,M);add(x-.2,y+.1,.1,.12,M)}
 else if(q.b==='ice'&&!clear&&h2(i,2)<.42){for(let k=0;k<3;k++){const a=k*2+h2(i,4)*6;add(Math.cos(a)*.3,Math.sin(a)*.3,.09+h2(i,k+5)*.06,.2+h2(i,k+6)*.4,7)}}
 else if(q.b==='snow'&&h2(i,2)<(clear?.2:.26)){const a=3.6+h2(i,3)*2,x=Math.cos(a)*.6,y=Math.sin(a)*.6;add(x,y,.18,.16,2);add(x,y,.19,.22,5,.16);add(x+.22,y+.1,.11,.13,5)}
 else if(q.b==='dark'){const n=clear?5:2+(h2(i,2)*2|0);for(let k=0;k<n;k++){const a=clear?3.3+k*.78:h2(i,k+3)*6.283,d=clear?.72:.5;add(Math.cos(a)*d,Math.sin(a)*d,.10+h2(i,k+7)*.09,.4+h2(i,k+9)*(q.x0==='boss'?1.7:.7),4)}}
 return q.dec=l}
/* 城：每个国家一种样子，越大的城楼越高、越密。全是六角柱叠出来的 */
const HM={yan:[14,12],higashi:[3,4],ursus:[11,12],kazimierz:[15,12],victoria:[10,2],leithanien:[15,12],siracusa:[9,10],columbia:[11,16],bolivar:[9,10],siesta:[15,12],sargon:[9,13],minos:[15,9],rim:[10,2],laterano:[15,13],iberia:[2,12],sami:[3,5],kjerag:[3,5],kazdel:[4,17]};
function houses(q,i,add){const o=q.of,[B0,R0]=HM[o]||[11,12],w=q.pl?q.pl.w:4,cone=(x,y,r,b,h,m,n=4)=>{for(let k=0;k<n;k++)add(x,y,r*(1-k/n),b+h*(k+1)/n,m,b+h*k/n)},dome=(x,y,r,b,m)=>{for(const [a,t] of [[1,.34],[.88,.60],[.64,.82],[.34,.95]])add(x,y,r*a,b+r*t,m,b)},ring=(n,R,f,a0=0)=>{for(let k=0;k<n;k++){const a=a0+k*6.2832/n;f(Math.cos(a)*R,Math.sin(a)*R*.92,k)}},
  hut=(x,y,s,h,k=0)=>{add(x,y,s,h,B0);if(o==='columbia'||o==='kazdel')add(x,y,s*.7,h+.05,R0,h);else cone(x,y,s*1.28,h,s*.85,R0,2)};
 if(q.x0!=='town'){const n=q.x0==='village'?5:4,big=q.x0==='village'?1:1.15;for(let k=0;k<n;k++){const a=(q.x0==='village'?3.35:h2(i,1)*6)+k*(q.x0==='village'?.72:6.283/n)+h2(i,k)*.3,d=q.x0==='village'?.62:.34+h2(i,k+11)*.32;hut(Math.cos(a)*d,Math.sin(a)*d*.88,(.12+h2(i,k+3)*.05)*big,(.18+h2(i,k+6)*.2)*big)}return}
 const H=.92+w*.15,X=w>=6;add(0,0,.97,.07,15);add(0,0,.90,.10,o==='kazdel'?4:o==='sargon'||o==='minos'||o==='siesta'||o==='bolivar'?9:2);const Z=.10;
 if(o==='yan'||o==='higashi'){const P=(x,y,r,n,s)=>{let z=Z;for(let k=0;k<n;k++){const R=r*(1-k*.13);add(x,y,R,z+.25*s,o==='yan'?14:15,z);z+=.25*s;add(x,y,R*1.52,z+.05*s,o==='yan'?(X?13:12):4,z);add(x,y,R*1.12,z+.10*s,o==='yan'?12:4,z);z+=.09*s}cone(x,y,r*.34,z,.34*s,13,3)};P(0,-.16,.30,X?5:3,.62+w*.055);if(X){for(const [x,y,h] of [[-.55,-.38,1],[.56,-.36,.86],[-.72,.04,.62],[.74,.06,.70]]){add(x,y,.14,Z+H*h,16);add(x,y,.09,Z+H*h+.08,6,Z+H*h)}}else for(const x of [-.58,.58])P(x,-.12,.17,2,.6);hut(-.5,.42,.15,.26);hut(.5,.42,.15,.26)}
 else if(o==='columbia'){for(const [x,y,h,r] of [[0,-.18,1.35,.20],[-.36,-.36,1.0,.16],[.38,-.32,1.12,.16],[-.62,.02,.74,.15],[.64,.04,.62,.16],[-.30,.22,.50,.13],[.32,.26,.42,.13]]){const t=Z+H*h;add(x,y,r,t,h>.7?16:11);add(x,y,r*.72,t+.10,15,t);if(h>.95){add(x,y,.03,t+.55,2,t);add(x,y,.05,t+.60,17,t+.54)}}}
 else if(o==='victoria'){add(0,-.16,.23,Z+H*.98,10);add(0,-.16,.27,Z+H*1.06,15,Z+H*.98);add(0,-.16,.245,Z+H*.90,6,Z+H*.74);cone(0,-.16,.25,Z+H*1.06,H*.52,12,5);for(const [x,y,s] of [[-.52,-.32,.19],[.52,-.32,.19],[-.66,.12,.16],[.66,.12,.16],[-.32,.42,.14],[.34,.42,.14]]){hut(x,y,s,.34+H*.10);add(x+s*.6,y-.05,.035,.62+H*.14,14)}if(X)for(const x of [-.32,.34]){add(x,-.52,.11,Z+H*.72,11);cone(x,-.52,.13,Z+H*.72,.34,2,3)}}
 else if(o==='leithanien'){for(const [x,y,h,r] of [[0,-.22,1.22,.17],[-.36,-.12,.86,.12],[.37,-.14,.94,.12],[-.60,.18,.55,.12],[.60,.18,.60,.12],[0,.36,.36,.16]]){const t=Z+H*h;add(x,y,r,t,15);add(x,y,r*1.22,t+.06,13,t);cone(x,y,r*1.32,t+.06,r*3.4,12,5)}}
 else if(o==='laterano'){add(0,-.06,.62,Z+.16,15);ring(10,.56,(x,y)=>{add(x,y-.06,.055,Z+.62,15)},.3);add(0,-.06,.60,Z+.70,15,Z+.62);add(0,-.06,.40,Z+.92,15,Z+.7);dome(0,-.06,.40,Z+.92,13);add(0,-.06,.05,Z+1.62,13,Z+1.28);if(X)ring(14,.44,(x,y)=>add(x,y-.06,.075,Z+H*1.12+.06,6,Z+H*1.12));hut(-.74,.36,.12,.3);hut(.74,.36,.12,.3)}
 else if(o==='ursus'){let z=Z;for(const [r,h] of [[.44,.34],[.33,.30],[.23,.32],[.14,.26]]){add(0,-.14,r,z+h*H,11,z);z+=h*H;add(0,-.14,r*1.06,z+.04,15,z)}cone(0,-.14,.10,z,.46*H*.6,13,3);ring(4,.66,(x,y)=>{add(x,y-.04,.14,Z+H*.52,11);add(x,y-.04,.15,Z+H*.56,12,Z+H*.52);cone(x,y-.04,.11,Z+H*.56,.22,12,2)},.785);if(X)for(const x of [-.36,.36]){add(x,-.56,.10,Z+H*.86,2);add(x,-.56,.07,Z+H*.92,17,Z+H*.86)}}
 else if(o==='kazimierz'){ring(14,.62,(x,y,k)=>{const h=y>.1?.26:.50;add(x,y,.15,Z+h,15);add(x,y,.155,Z+h+.07,k%2?12:6,Z+h)});add(0,0,.46,Z+.06,8);for(const [x,h] of [[-.42,1.1],[.42,.94],[0,1.28]]){add(x,-.62,.13,Z+H*h,16);add(x,-.62,.145,Z+H*h*.8,6,Z+H*h*.74);cone(x,-.62,.10,Z+H*h,.26,12,3)}}
 else if(o==='siracusa'){add(-.34,-.24,.13,Z+H*1.05,9);add(-.34,-.24,.17,Z+H*1.12,15,Z+H*1.05);cone(-.34,-.24,.16,Z+H*1.12,.40,10,4);add(.18,-.14,.34,Z+.42*H,9);dome(.18,-.14,.30,Z+.42*H,10);add(.18,-.14,.04,Z+.42*H+.46,13,Z+.42*H+.26);for(const [x,y,s] of [[-.66,.10,.17],[.70,.08,.17],[-.24,.36,.17],[.34,.42,.16],[.62,-.38,.15]])hut(x,y,s,.30+H*.08)}
 else if(o==='bolivar'){ring(10,.70,(x,y)=>add(x,y,.17,Z+.34,9));ring(5,.72,(x,y)=>{add(x,y,.13,Z+.62,9);add(x,y,.15,Z+.68,10,Z+.62)},.3);add(0,-.08,.30,Z+H*.62,9);add(0,-.08,.34,Z+H*.68,10,Z+H*.62);add(0,-.08,.17,Z+H*.98,9);cone(0,-.08,.19,Z+H*.98,.24,12,3);hut(-.34,.30,.12,.28);hut(.34,.30,.12,.28)}
 else if(o==='siesta'){for(const [x,y,h,r] of [[-.30,-.32,1.0,.17],[.30,-.36,1.18,.17],[-.64,-.04,.62,.15],[.66,-.02,.72,.15]]){for(let k=0;k<4;k++){add(x,y,r*(k%2?.92:1.05),Z+H*h*(k+1)/4,k%2?16:15,Z+H*h*k/4)}add(x,y,r*.8,Z+H*h+.06,12,Z+H*h)}for(const [x,y] of [[-.34,.34],[.08,.46],[.46,.32]]){add(x,y,.03,Z+.28,3);cone(x,y,.19,Z+.24,.13,k3(x),2)}}
 else if(o==='sargon'){let z=Z;for(const [r,h] of [[.62,.22],[.49,.22],[.36,.24],[.23,.26]]){add(0,-.12,r,z+h*H*.86,9,z);z+=h*H*.86}add(0,-.12,.13,z+.18,13,z);cone(0,-.12,.13,z+.18,.24,13,3);for(const x of [-.72,.72]){add(x,.10,.08,Z+H*.62,9);cone(x,.10,.085,Z+H*.62,.18,13,2)}hut(-.44,.48,.12,.22);hut(.44,.48,.12,.22)}
 else if(o==='minos'){add(0,-.08,.70,Z+.12,15);add(0,-.08,.62,Z+.22,15);ring(10,.50,(x,y)=>add(x,y-.08,.065,Z+.22+H*.46,15));const t=Z+.22+H*.46;add(0,-.08,.60,t+.09,15,t);cone(0,-.08,.58,t+.09,.36,9,3);add(0,-.08,.06,t+.68,13,t+.4);for(const x of [-.78,.78]){add(x,.22,.09,Z+.46,15);add(x,.22,.06,Z+.62,13,Z+.46)}}
 else if(o==='rim'){for(const [x,y,h] of [[-.30,-.26,1.12],[.40,-.10,.86]]){for(let k=0;k<5;k++)add(x,y,.22-.035*k,Z+H*h*(k+1)/5,k%2?2:10,Z+H*h*k/5);add(x,y,.05,Z+H*h+.20,2,Z+H*h);add(x,y,.075,Z+H*h+.27,17,Z+H*h+.19)}add(.02,.26,.20,Z+.40,2);add(.02,.26,.21,Z+.46,12,Z+.40);add(-.62,.20,.16,Z+.34,10);add(.70,.34,.14,Z+.30,10);add(.10,-.52,.09,Z+H*.74,2);add(.28,-.52,.09,Z+H*.62,2)}
 else if(o==='iberia'){for(let k=0;k<6;k++)add(0,-.22,.24-.022*k,Z+H*1.02*(k+1)/6,k%2?12:15,Z+H*1.02*k/6);const t=Z+H*1.02;add(0,-.22,.19,t+.05,2,t);add(0,-.22,.11,t+.24,6,t+.05);cone(0,-.22,.17,t+.24,.20,2,3);for(const [x,y,s] of [[-.52,-.18,.19],[.54,-.14,.19],[-.42,.32,.16],[.44,.34,.16]])hut(x,y,s,.32+H*.08)}
 else if(o==='kazdel'){for(const [x,y,h,r] of [[0,-.20,1.25,.22],[-.40,-.08,.9,.17],[.42,-.10,1.0,.17],[-.64,.26,.5,.14],[.64,.26,.56,.14]]){const t=Z+H*h;add(x,y,r*1.15,Z+H*h*.42,2);add(x,y,r,t,4);add(x,y,r*.62,t+.10,17,t)}}
 else{for(let k=0;k<6+w;k++){const a=k<3?4.712+(k-1)*1.25:3.05+(k-3)*(3.3/Math.max(1,w+1)),d=k<3?.36:.70,x=Math.cos(a)*d,y=Math.sin(a)*d*.86-.1,s=k<3?.17:.13,h=(k<3?.62+h2(i,k)*.4:.26+h2(i,k)*.3)*H;add(x,y,s,Z+h,B0);cone(x,y,s*1.2,Z+h,.2,R0,3)}}}
const k3=x=>x<-.2?17:x<.3?6:16;
/* 祸源：一圈黑晶围着一道红光 */
function denDeco(q,i,add){add(0,0,.84,.05,4);for(let k=0;k<9;k++){const a=k*.698+h2(i,k)*.3,d=.62+(k%3)*.08;if(Math.sin(a)>.3)continue;add(Math.cos(a)*d,Math.sin(a)*d*.92-.04,.13+h2(i,k+4)*.07,.55+h2(i,k+9)*.9+(Math.sin(a)<0?.5:0),4)}}
const wmOf=q=>q.of==='sami'||q.of==='kjerag';
function writeCells(cells){let n=0;const put=(x,y,h,R,sel,hid,re,pa,r,b,m,l)=>{if(n*12+12>buf.length){const o=buf;buf=new Float32Array(o.length*1.5|0);buf.set(o)}const i=n++*12;buf[i]=x;buf[i+1]=y;buf[i+2]=h;buf[i+3]=R;buf[i+4]=sel;buf[i+5]=hid;buf[i+6]=re;buf[i+7]=pa;buf[i+8]=r;buf[i+9]=b;buf[i+10]=m;buf[i+11]=l};
if(scene==='arena'){for(const q of cells)put(cx(q),cy(q),hFull(q),BI[q.b],0,0,0,0,1,0,0,q.court&&q.keep?(q.seat?3:2):1);nC=n;if(!M3?.on)for(const q of cells){const x=cx(q),y=cy(q),h=hFull(q);for(const [dx,dy,r,dh,m,b,l] of decor(q))put(x+dx,y+dy,h+dh,0,0,0,0,0,r,h+b-.02,m,l)}nI=n;return}
 /* 只写镜头里看得见的格子；靠海的排前面，倒影只画它们 */
 const jy=G?.isJY,{SHORE,INLAND,SEAC}=G?.map.bands||(jy?Garden15.bands:terraBands15);
 if(jy||G?.map.bands)nC=0;
 const p0=ground(0,0,0),p1=ground(vw,0,0),p2=ground(0,vh,jy?5.8:1.4),p3=ground(vw,vh,jy?5.8:1.4),ws=G?.map.bands,x0=ws?Math.min(p0[0],p1[0],p2[0],p3[0])-5:Math.min(p0[0],p2[0])-1.5,x1=ws?Math.max(p0[0],p1[0],p2[0],p3[0])+5:Math.max(p1[0],p3[0])+1.5,y0=ws?Math.min(p0[1],p1[1],p2[1],p3[1])-5:p0[1]-1.5,y1=ws?Math.max(p0[1],p1[1],p2[1],p3[1])+5:p2[1]+(jy?9.5:4.5);VIS.length=0;SurveyCloud13.begin();
 for(const l of [SHORE,INLAND])for(const i of l){const q=cells[i];if(q.outside11)continue;const y=cy(q);if(y<y0||y>y1)continue;const x=cx(q);if(x<x0||x>x1)continue;VIS.push(q);if(!jy)SurveyCloud13.collect(q);put(x,y,hFull(q),q.z,selQ===q?1:0,1-(q.vis||0),reachS&&reachS.has(q.i)?1:0,pathS&&pathS.has(q.i)?1:0,1,jy?Garden15.base(q):BI[q.b],jy?BI[q.b]:0,jy?(q.cl?2:q.deck?1:0)+GardenAscent4.flag(q)*4+(GardenAscent4.wet(q)?12:0):LMScene.ground(q));if(l===SHORE)nC=n}
 if(jy&&M3?.on){nI=n;return}
 if(G?.practice)nC=n;
 const n1=VIS.length;for(const i of SEAC){
  const q=cells[i];if(q.outside11)continue;
  const y=cy(q);if(y<y0||y>y1)continue;
  const x=cx(q);if(x<x0||x>x1)continue;
  SurveyCloud13.collect(q);
  if(q.x||q.mk||ws)VIS.push(q)
 }
 // 远景完全保留原摆件。近景逐步收起旧柱，布景接管。
 const v=Math.max(0,Math.min(1,(cam.k-15)/7));
 const mix3=M3?.on ? LMScene.fade(cam.k) : 0;
 // 普通老摆件在远景本来就不可见。只保留老城和据点的渐隐，
 // 避免过渡中间先长出成千根旧柱再切成树和石块。
 if(v>.03&&mix3<.999&&!M3?.on)for(const q of VIS){
   if(q.sea||q.k>1&&q.x0!=='boss'||v<=.97&&(q.x0==='town'||q.x0==='den'))continue;
   const old=1-mix3*LMScene.replace(q);
   if(old<.001)continue;
   const x=cx(q),y=cy(q),h=hFull(q);
   for(const [dx,dy,r,dh,m,b,l] of decor(q)){
     put(x+dx*old,y+dy*old,h+dh*v*old,q.z,0,0,0,0,r*(.4+.6*v)*old,h+b*v*old-.02,m,l*(q.seen||q.x0==='town'?1:.86));
   }
 }
 /* 拉远以后城市按倍数放大，整张地图上也看得见 */
 const tz=1+1.5*(1-Math.max(0,Math.min(1,(cam.k-6.5)/13)));
 if(M3?.on?mix3<.999:v<=.97)for(const q of VIS)if(q.x0==='town'||q.x0==='den'&&q.x){
   const x=cx(q),y=cy(q),h=hFull(q),w=tz*(1-mix3*LMScene.replace(q));
   for(const [dx,dy,r,dh,m,b,l] of decor(q))
     put(x+dx*w,y+dy*w,h+dh*w,q.z,0,0,0,0,r*w,h+b*w-.02,m,l);
 }
 nI=n
}
const VIS=[],SHORE=LAND.cells.filter(q=>!q.sea&&q.nb.length<6).map(q=>q.i),INLAND=LAND.cells.filter(q=>!q.sea&&q.nb.length===6).map(q=>q.i),SEAC=LAND.sea.map(q=>q.i);
const terraBands15={SHORE,INLAND,SEAC};
let terraEngine15,gardenEngine15,workshopEngine;
const rgb16=(col,low=0)=>[0,2,4].map(i=>Math.max(low,parseInt(col.slice(i,i+2),16)/255));
function terraBoard16(){return terraEngine15??=makeGL(cg,{S,W,H:HH,cols:COLS,rows:ROWS,rc:NAT.map(n=>{const c=rgb16(n.col,.02);return n.k===2?[-c[0],c[1],c[2]]:n.k===3?[c[0],-c[1],c[2]]:c}),mask:new Uint8Array(COLS*ROWS*4)})}
/* 当前这一局该用哪块沙盘；没建过的现在建，换下来的交还大缓冲 */
function pickBoard16(){
 const was=eng,area=G?.map.land;
 if(area)eng=workshopEngine??=makeGL(cg,{S,W,H:HH,cols:area.cols,rows:area.rows,ws:true,rc:NAT.map(n=>rgb16(n.col,.02)),mask:new Uint8Array(area.cols*area.rows*4)});
 else if(G?.isJY){
  const {cols,rows}=LAND_JIEYUAN;
  eng=gardenEngine15??=makeGL(cg,{S,W,H:HH,cols,rows,jy:true,rc:NAT_JIEYUAN.map(n=>rgb16(n.col)),mask:new Uint8Array(cols*rows*4)})
 }else eng=terraBoard16();
 if(was&&was!==eng)was.rest();
 return eng
}
function switchBoard15(){
 if(gardenView15){gardenSurvey15(false);camBack=null}
 const jy=G?.isJY;
 const area=G?.map.land;XM=(area?.cols??(jy?LAND_JIEYUAN.cols:COLS))*W;YM=(area?.rows??(jy?LAND_JIEYUAN.rows:ROWS))*HH;
  if(!area)cam.yaw=0;else if(M3?.on)TerraSites.registerGarden()
 stage.classList.toggle('garden15',!!jy);
 stage.classList.remove('rideJY4');if(jy)GardenLens4.forget();
 if(!eng)return;
 pickBoard16();
 if(jy&&!area&&M3?.on)TerraSites.registerGarden()
}
function writeMask(cells){
  const area=scene==='map'&&G?.map.land,cols=area?.cols??(G?.isJY?LAND_JIEYUAN.cols:COLS),rows=area?.rows??(G?.isJY?LAND_JIEYUAN.rows:ROWS);
  mask=new Uint8Array(cols*rows*4);
  for(const q of cells){
    if(q.sea||q.outside11)continue;
    const i=(q.r*cols+q.c)*4;
    mask[i]=(q.arena?BI[q.b]:q.z)+1;
    mask[i+1]=Math.min(255,Math.round(hFull(q)*40));
    mask[i+2]=BI[q.b];
    mask[i+3]=q.jy?q.deck?255:0:Math.round(255*LMScene.ground(q));
  }
  eng.mask(mask,cols,rows)
}
/* 战场：一小块同地貌的地台 */
function makeArena(b,spots){const P=port(),cells=[],X=13.86,Y=7.5;for(let r=0;r<ROWS;r++)for(let c=2;c<15;c++){const q={i:r*20+c,r,c,b,b0:b,arena:1},x=cx(q)-X,y=cy(q)-Y,e=(x/(P?4.3:8.1))**2+(y/(P?7.2:4.1))**2;const occupied=spots.some(s=>s[0]===r&&s[1]===c);if(e>1&&!occupied)continue;q.keep=e<.56||occupied;if(map2.fight?.garden2){q.court=Garden15.court(map2.fight);q.seat=occupied}if(e>.56&&!q.keep){const v=h2(q.i,33);q.b=LMScene.rim(b,v,y)}else if(q.keep)q.x=null;cells.push(q)}
 for(const q of cells)if(q.keep){q.dec=[]}return cells}

/* ---------- 小人 ---------- */
let PX=null;
const world=new PIXI.Container(),fx=new PIXI.Container();world.sortableChildren=true;
function startActors151(){
 if(PX)return;
 PX=new PIXI.Application({view:cp,backgroundAlpha:0,antialias:Screen16.aa,autoStart:false,resolution:1,autoDensity:false,width:16,height:16});
 PX.stage.sortableChildren=true;PIXI.Ticker.shared.stop&&PIXI.Ticker.shared.stop();
 PX.stage.addChild(world,fx)
}
const avatarPack22='avatar22-6ef43b742a30';
const SK={},U=1.72/400;
// 角色图集已经预乘透明度。压缩会把亮色带进透明边缘，在生成 mipmap 前恢复约束。
function actorTexture23(im,m){
 const opts={alphaMode:PIXI.ALPHA_MODES.PMA,mipmap:PIXI.MIPMAP_MODES.ON};
 if(!m.battle22&&!m.dorm22)return PIXI.BaseTexture.from(im,opts);
 const c=document.createElement('canvas'),w=c.width=im.naturalWidth,h=c.height=im.naturalHeight;
 const ctx=c.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(im,0,0);
 const data=ctx.getImageData(0,0,w,h).data;
 c.width=c.height=0;
 for(let i=0;i<data.length;i+=4){
  const a=data[i+3];
  if(a===255)continue;
  data[i]=Math.min(a,data[i]);data[i+1]=Math.min(a,data[i+1]);data[i+2]=Math.min(a,data[i+2])
 }
 return PIXI.BaseTexture.fromBuffer(new Uint8Array(data.buffer),w,h,{...opts,type:PIXI.TYPES.UNSIGNED_BYTE})
}
async function skel(id){id=jyImageId(id);if(SK[id])return SK[id];if(!PACK.spine[id])PK2();return SK[id]=(async()=>{const m=PACK.spine[id],lp=PIXI.Assets.loader.parsers.find(p=>{try{return typeof p?.parse==='function'&&typeof p?.testParse==='function'&&p.test?.('character.skel')===true}catch{return false}});
 const im=new Image();im.src=url('t/'+id);await im.decode();const bt=actorTexture23(im,m);
 const atlas=await new Promise((ok,no)=>new PIXI.spine.TextureAtlas(m.atlas,(n,d)=>d(bt),a=>a?ok(a):no(Error('atlas'))));const bytes=await gunz(m.skel),raw=m.json22?JSON.parse(new TextDecoder().decode(bytes)):bytes.buffer;
 const res=await lp.parse(raw,{src:m.json22?'c.json':'c.skel',data:{spineAtlas:atlas}},PIXI.Assets.loader);
 if(m.dorm22||m.battle22){
  textures22.set(id,bt);
  if(URLS['t/'+id])URL.revokeObjectURL(URLS['t/'+id]);
  delete URLS['t/'+id];delete PACK.img['t/'+id];delete PACK.spine[id];
  trimLooks22()
 }
 return {data:res.spineData||res,m}})()}
const textures22=new Map();
function trimLooks22(){
 if(textures22.size<=8)return;
 const live=new Set([...actors].map(a=>a.model22));
 for(const [id,bt] of textures22){
  if(textures22.size<=8)break;
  if(!live.has(id)){textures22.delete(id);delete SK[id];bt.destroy()}
 }
}
const actors=new Set();
const disc=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(6,12,16,1)');g.addColorStop(.55,'rgba(6,12,16,.85)');g.addColorStop(1,'rgba(6,12,16,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return PIXI.Texture.from(c)})();
const ringT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.lineWidth=20;x.strokeStyle='#fff';x.beginPath();x.arc(128,128,112,0,7);x.stroke();return PIXI.Texture.from(c)})();
class Actor{
 constructor(id,o={}){this.id=id;this.x=o.x||0;this.y=o.y||0;this.z=o.z||0;this.hop=0;this.face=o.face||1;this.k=o.k||1;this.arena=!!o.arena;this.c=new PIXI.Container();this.sh=new PIXI.Sprite(disc);this.sh.anchor.set(.5);this.sh.alpha=.42;this.ring=new PIXI.Sprite(ringT);this.ring.anchor.set(.5);this.ring.visible=false;this.c.addChild(this.sh,this.ring);this.al=o.al??1;this.ph=Math.random()*3;this.dx=0;this.sx=0;world.addChild(this.c);actors.add(this);this.ready=this.load();this.fly=o.fly?.55:0}
 async load(){
  // 选人、行军、地城、战斗均使用原战斗小人，没有行走动作时继续待机。
  this.id=jyImageId(this.id);
  const look=skins22.get(this.id);
  this.model22=look?.battle||this.id;
  let s;
  try{s=await skel(this.model22)}catch(e){
   if(!skins22.has(this.id))throw e;
   delete SK[this.model22];if(this.dead)return;
   console.warn('形象加载失败，临时显示推荐形象',this.id);
   this.model22=look?.model?.startsWith('dorm22_')?this.id:'char_249_mlyss';
   s=await skel(this.model22)
  }
  if(this.dead)return;this.m=s.m;
  // 空弦原装沿用旧版选用的第三技能和原文件里的命中时刻。
  if(this.model22==='battle22_332_archet'&&s.data.findAnimation('Skill_3'))this.m={...s.m,a:{...s.m.a,skill:{loop:'Skill_3'}},hits:{...s.m.hits,Skill_3:[.533]}};
  this.sp=new PIXI.spine.Spine(s.data);if(this.m.jy3)GardenActors.fitPaths(this.sp,this.m.jy3);this.sp.autoUpdate=false;this.sp.state.data.defaultMix=.12;this.c.addChild(this.sp);this.idle();this.sp.update(this.ph);this.hU=(s.m.h||380)*U}
 has(n){return !!n&&!!this.sp.spineData?.findAnimation(n)}
 idle(){if(this.sp&&this.has(this.m.a.idle))this.sp.state.setAnimation(0,this.m.a.idle,true)}
 dur(n){const a=n&&this.sp.spineData?.findAnimation(n);return a?a.duration*1000:0}
 /* 播一次动作，返回打中的那一刻要等多久 */
 act(kind,rate=1){if(!this.sp||this.m.dorm22)return {hit:200,end:500};const A=this.m.a,s=kind==='skill'&&A.skill||A.attack;if(!s||!this.has(s.loop))return {hit:220,end:480};const raw=this.dur(s.begin)+((this.m.hits[s.loop]||[.4])[0])*1000,all=this.dur(s.begin)+this.dur(s.loop)+this.dur(s.end);rate=Math.max(rate,raw/900,all/2600);const st=this.sp.state;st.timeScale=1;let t=0,first=true;const push=n=>{if(!this.has(n))return;const e=first?st.setAnimation(0,n,false):st.addAnimation(0,n,false,0);e.timeScale=rate;first=false;const d=this.dur(n)/rate;const t0=t;t+=d;return t0};
  push(s.begin);const t0=push(s.loop)??0,h=(this.m.hits[s.loop]||[.4])[0]*1000/rate;push(s.end);if(this.has(A.idle))st.addAnimation(0,A.idle,true,0);return {hit:t0+Math.max(120,h),end:t}}
 die(){if(this.sp&&this.has(this.m.a.die)){this.sp.state.setAnimation(0,this.m.a.die,false);return Math.min(1100,this.dur(this.m.a.die))}return 300}
 start(){if(this.sp&&this.has(this.m.a.deploy)&&this.m.a.deploy!==this.m.a.idle){this.sp.state.setAnimation(0,this.m.a.deploy,false);this.sp.state.addAnimation(0,this.m.a.idle,true,0)}}
 move(on){const v=this.m&&this.m.a.move;if(this.sp&&v&&this.has(v.loop))this.sp.state.setAnimation(0,on?v.loop:this.m.a.idle,true)}
 flash(c=0xff9a9a){if(!this.sp)return;this.sp.tint=c;tween(170,()=>{},'lin').then(()=>{if(this.sp&&!this.dead)this.sp.tint=this.tint||0xffffff})}
 head(){if(this.sui6)return SuiArt6.source(this);const b=this.shy();return pr(this.x+this.dx,this.y+b*.8,this.z+this.fly+(this.hU||1.7)*this.k*(1-.42*b)*.94)}
 /* 站在本舰那一格的时候往前挪、画小一点：船才显得大，也不会被挡住 */
 shy(){if(this.arena||this.denSprite||!G||scene==='arena')return 0;const q=G.map.cells[G.map.start],d=Math.hypot(this.x-cx(q),this.y-cy(q));return d<1.1?Math.min(1,(1.1-d)*2.5):0}
 upd(dt,now){const by_=this.shy(),sz=this.k*(1-.42*by_),[px,py,s]=pr(this.x+this.dx,this.y+by_*.8,this.z),up=(this.hop+this.fly+(this.fly?Math.sin(now/600+this.ph)*.05:0))*s*Math.sin(cam.tilt),r=s*.42*sz*Math.min(1.5,(this.m&&this.m.w||300)/300);this.c.position.set(px*dpr,py*dpr);this.c.zIndex=py;this.on=px>-160&&px<vw+160&&py>-60&&py<vh+260;const vis=scene==='vault'?this.denSprite&&this.on:!this.denSprite&&this.arena===(scene==='arena')&&this.on&&(this.arena||cam.k>=NEAR&&!this.hide);this.c.visible=vis&&this.al>.01;if(!vis)return;this.c.alpha=this.al;
  this.sh.width=r*2.3*dpr;this.sh.height=r*2.3*Math.cos(cam.tilt)*dpr;this.sh.alpha=.42*(1-Math.min(.6,this.hop*.5));if(this.ring.visible){this.ring.width=r*2.5*dpr;this.ring.height=r*2.5*Math.cos(cam.tilt)*dpr}
  if(this.sp){
    const monster=this.sui6?SuiArt6.size(this,[px,py,s]):0;
    if(monster){
       const [mx,my]=SuiArt6.offset(this,[px,py,s]);this.c.position.set((px+mx)*dpr,(py+my)*dpr);
       this.sh.position.x=-monster*.207*dpr;this.sh.width=monster*.606*dpr;this.sh.height=monster*.174*dpr;
       if(this.ring.visible){this.ring.position.x=this.sh.position.x;this.ring.width=monster*.61*dpr;this.ring.height=monster*.198*dpr}
    }
    const k=(monster?monster/this.m.h:s*U*sz)*dpr*(this.m.ratio22||1);
    const hit=this.arena&&StrikeArt.pose(this,now);
    const tilt=hit?.push||0,press=hit?.press||0;
    this.sp.scale.set(k*this.face*(1+.056*press),k*(1-.084*press));
    if(this.m.anchor3){
     const [x,y]=this.m.anchor3;
     this.sp.position.set((this.sx+tilt*s*.095)*dpr-x*this.sp.scale.x,-up*dpr-y*this.sp.scale.y)
    }else this.sp.position.set((this.sx+tilt*s*.095)*dpr,-up*dpr);
    this.sp.rotation=tilt*.113;
    if(dt>0&&!hit?.hold&&(!(this.freeze>now)||StrikeArt.reduce()||fastT()))this.sp.update(dt);
  }
 }
 kill(){this.dead=true;actors.delete(this);this.c.destroy({children:true})}}
/* 雪 */
const FL=[];{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d'),g=x.createRadialGradient(8,8,0,8,8,8);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,16,16);const t=PIXI.Texture.from(c);for(let i=0;i<70;i++){const s=new PIXI.Sprite(t);s.p=[Math.random(),Math.random(),.4+Math.random()*.9,Math.random()*6];fx.addChild(s);FL.push(s)}}
let gust=.35,air=[0,0xffffff],airA=0;const GROW=new Set();/* 天气：0 飘落，1 雨丝，2 横着刮的沙 */const AIRS={rain:[.8,0xa9cbe6,1],snow:[1,0xffffff,0],sand:[.8,0xe8cf9a,2],black:[.95,0x7d5590,1]},airOf=q=>{const w=q&&G&&G.wxAt?G.wxAt(q):'',b=q&&(q.of==='sami'||q.of==='kjerag'?'snow':BIO[q.of]);air=AIRS[w]||(b==='snow'?[.4,0xffffff,0]:b==='dark'||!q?[.6,0xd08aa0,0]:[0,0xffffff,0]);stage.dataset.wx=w};
/* 一道光从 a 飞到 b */
function bolt(a,b,col,ms=170,w=5){const g=new PIXI.Graphics();fx.addChild(g);const A=a.head(),C=b.head(),y0=A[1]+(A[2]*.75),y1=C[1]+C[2]*.7;return tween(ms,t=>{g.clear();const p=Math.max(0,t-.35),L=(k)=>[(A[0]+(C[0]-A[0])*k)*dpr,(y0+(y1-y0)*k-Math.sin(k*Math.PI)*18)*dpr],u=L(p),v=L(t);g.lineStyle({width:w*dpr,color:col,alpha:.95,cap:'round'});g.moveTo(u[0],u[1]);g.lineTo(v[0],v[1])},'lin').then(()=>g.destroy())}
function burst(a,col,n=9,pow=1){const p=a.head(),x=p[0],y=p[1]+p[2]*.75,l=[];for(let i=0;i<n;i++){const s=new PIXI.Graphics(),r=(2+Math.random()*4)*pow;s.beginFill(col);s.drawPolygon([0,-r,r*.87,-r/2,r*.87,r/2,0,r,-r*.87,r/2,-r*.87,-r/2].map(v=>v*dpr));s.endFill();const an=Math.random()*6.283,d=(30+Math.random()*50)*pow;fx.addChild(s);l.push([s,Math.cos(an)*d,Math.sin(an)*d*.8-20])}tween(420,t=>l.forEach(([s,a,b])=>{s.position.set((x+a*t)*dpr,(y+b*t+40*t*t)*dpr);s.alpha=1-t;s.rotation=t*3}),'out').then(()=>l.forEach(o=>o[0].destroy()))}
let shakeV=0;const shake=v=>{if(!StrikeArt.reduce())shakeV=Math.max(shakeV,v)};

/* ---------- 每帧 ---------- */
let last=0,lastGL=0,lastP=0,camKey='',onCam=()=>{},onDraw=()=>{},slow=0,aaDrag=true;
function size(){const b=stage.getBoundingClientRect();vw=Math.max(2,b.width);vh=Math.max(2,b.height);dpr=Screen16.fit(Math.max(1,Math.min(2,devicePixelRatio||1)*Pace24.sharp));cg.width=Math.round(vw*dpr);cg.height=Math.round(vh*dpr);PX?.renderer.resize(Math.round(vw*dpr),Math.round(vh*dpr));cp.style.width=vw+'px';cp.style.height=vh+'px';dirty=true;basis();onCam(true)}
const after3=function(fb,w,h){M3.draw(this,fb,w,h)};
/* 当场补画一帧：换场动画要给当前画面拍照 */
function drawNow16(){const now=performance.now();dirty=true;lastGL=0;lastP=Math.min(lastP,now-31);tick16(now)}
/* 只管手机、平板。电脑照旧。
   高刷屏隔一帧画一次；calm：战斗里等人选招时，待机动作和雪花 30 帧足够；
   sharp：连续吃力才降一档清晰度，降了没变快（是省电模式锁了帧，不是画面重）就换回来，不再试 */
const Pace24=(()=>{
 const on=!!window.matchMedia?.('(pointer:coarse)').matches,LV=[1,.8,.64];
 let lv=0,prev=0,sum=[],rest=0,base=0,lock=false;
 // 改画布大小会清空画面，让同一帧就重画，不然会闪一下
 const set=n=>{lv=n;sum=[];rest=2;size();lastP=Math.min(lastP,prev-30);shown24=0};
 return {on,get sharp(){return on?LV[lv]:1},get level(){return lv},get slow(){return lv>0},
  // 有人在出招、倒下、登场时动画不是循环的，照常全速
  calm:()=>on&&scene==='arena'&&!TW.length&&!FXS.length&&shakeV<=.2&&[...actors].every(a=>{const t=a.sp?.state.tracks[0];return !t||t.loop||t.trackTime>t.animation.duration}),
  // 传进来的是浏览器给的每一帧，没有跳过的
  see(now){
   const d=now-prev;prev=now;
   if(!on||lock||document.hidden||d>400||!eng?.up||scene==='map'&&!hud.classList.contains('live'))return;
   sum.push(d);if(sum.length<45)return;
   const m=sum.sort((a,b)=>a-b)[sum.length>>1];sum=[];
   if(rest>0){rest--;return}
   if(base){const was=base;base=0;if(m>was*.9){lock=true;set(lv-1);return}}
   if(m>25&&lv<LV.length-1){base=m;set(lv+1)}
  }}
})();
/* 平板和手机切到后台、或者显存吃紧时，系统会把 3D 画面收走。
   还回来以后把沙盘重新建一遍（布景和干员由各自的画面库重传）；一直不还就请玩家重新载入。
   大屏触控设备限制画布像素，收走过的再低一档，七天后恢复。 */
const Screen16=(()=>{
 const KEY='terra-screen-loss16',held=new Set();
 const touch=Pace24.on||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform||'');
 let n=0,timer=0,note=null,woke=0;
 try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Date.now()-o.t<6048e5)n=o.n|0}catch(e){}
 function remake(){
  terraEngine15=gardenEngine15=workshopEngine=undefined;eng=null;
  try{pickBoard16()}catch(e){console.error(e);eng=null}
  if(!eng){ask();return}
  maskD=dirty=lblD=true;camKey='';size()
 }
 const watch=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!held.size)return;if(document.hidden){watch();return}ask()},7000)};
 function ask(){
  if(note)return;
  note=el('<div class="lost16" role="alert"><p><b>地图画面被系统收回</b><small>设备显存不足。联机可从首页重返房间，单人从最近一次自动存档继续。</small></p><button type="button">重新载入</button></div>',document.body);
  $('button',note).onclick=()=>location.reload()
 }
 function bind(c){
  if(c.bound16)return;c.bound16=true;
  c.addEventListener('webglcontextlost',e=>{
   e.preventDefault();held.add(c);
   // 刚从后台回来时丢的是系统惯例，前台丢的才算吃紧
   if(touch&&c===cg&&!document.hidden&&performance.now()-woke>4000){n=Math.min(9,n+1);try{localStorage.setItem(KEY,JSON.stringify({n,t:Date.now()}))}catch(x){}}
   watch()
  });
  c.addEventListener('webglcontextrestored',()=>{
   held.delete(c);if(!held.size){clearTimeout(timer);note?.remove();note=null}
   // 等各画面库自己的恢复先跑完
   if(c===cg)setTimeout(()=>{if(!held.has(cg))remake()},0);else dirty=true
  })
 }
 document.addEventListener('visibilitychange',()=>{woke=performance.now();if(held.size)watch()});
 return {bind,get lost(){return held.has(cg)},get count(){return n},get aa(){return !touch||n<3},
  fit:d=>touch?Math.max(1,Math.min(d,Math.sqrt((n?1.8e6:2.6e6)/(vw*vh)))):d}
})();
let shown24=0;
function frame(now){requestAnimationFrame(frame);Pace24.see(now);if(Pace24.on&&now-shown24<10.5)return;shown24=now;tick16(now)}
function tick16(now){const dt=Math.min(80,now-last);if(document.hidden)return;last=now;
 for(let i=0;i<TW.length;i++){const t=TW[i],k=Math.min(1,(now-t.t0)/Math.max(1,t.ms));if(k>=0)t.f(k);if(k>=1){TW.splice(i--,1);t.r()}}
 if(!eng||!G&&!arena)return;
 // 过场盖住画布时仅停绘，前面的控制器和位移动画正常走时。
 if(G?.jy6&&scene!=='arena'&&(ScreenJY6.showing||scene==='vault'&&FloorUI6.coversVault)){lastP=now;dirty=true;return}
 if(G?.jy6&&scene==='map'&&box.classList.contains('explore6')){if(GateAtlas6)GateAtlas6.draw(now,false);return}
 // 恢复界园存档时，先等行军小人和行动记录就位。避免将马上会被替换的
 // 整幅地表送进 GPU，让迷宫或战斗在联机倒计时开始后及时显示。
 if(G?.jy5&&scene==='map'&&(map2?.loading5||NET?.fast||NET?.stale||G._jyTape3?.muted))return;
 if(Math.abs(day-dayTo)>.003){day+=(dayTo-day)*Math.min(1,dt/520);dirty=true}else day=dayTo;if(GROW.size){for(const q of GROW){q.vis=Math.min(1,(q.vis||0)+(StrikeArt.reduce()?1:dt/670));if(q.vis>=1)GROW.delete(q)}dirty=true}
 if(gardenView15)gardenFrame15();if(G?.isJY)GardenLift4.update(now);Underground.update();basis();const key=[cam.x,cam.y,cam.k,cam.tilt,cam.z,cam.yaw||0,vw,vh].map(v=>v.toFixed(3)).join()+scene;const moved=key!==camKey;camKey=key;StrikeArt.camera(now);let ox=0,oy=0;if(shakeV>.2&&!StrikeArt.reduce()){ox=(Math.random()-.5)*shakeV;oy=(Math.random()-.5)*shakeV;shakeV*=Math.exp(-dt/90)}else shakeV=0;const sh=ox||oy;stage.style.transform=sh?`translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px)`:'';
 LMScene.quality.track(now,dt,moved);
 if(Screen16.lost){}
 else if(Underground.area()){
   if(moved||dirty||now-lastGL>(Pace24.slow&&scene==='arena'?62:32)){Underground.draw(now);lastGL=now;dirty=false}
 }else if(moved||dirty||now-lastGL>(m3n?33:reachS?50:90)){if(!eng.up){if(eng.fin())eng.up=true;else return}const cells=scene==='arena'?arena:G.map.cells;if(maskD){writeMask(cells);maskD=false}writeCells(cells);place3(now);const rr=cam.k;eng.draw({C:B.C,R:B.R,U:B.U,V:B.V,vw,vh,F:B.F,D:B.D,time:now/1000%1000,day,r:rr,aa:Screen16.aa,wo:scene==='arena'?(map2.fight?.garden2?-Garden15.court(map2.fight):0):G?.jy2?2:1,after:M3&&M3.on?after3:null},buf,nI,nC);lastGL=now;dirty=false}
 if(G?.jy6)GateAtlas6.draw(now,moved);
 if(scene!=='vault'){if(moved)onCam();onDraw(now,moved)}
 const busy=moved||TW.length>0,step=scene==='arena'?Pace24.calm()?30:0:busy?0:30;if(now-lastP>=step){const d=(now-lastP)/1000;lastP=now;for(const a of actors)a.upd(Math.min(.1,d)*SPD(a),now);fxTick(now);TrailEffects13.draw(now);GardenAir.draw(now);const w=vw*dpr,h=vh*dpr;const md=air[2]||0;for(const s of FL){const p=s.p;p[1]+=d*(md===1?1.5:md===2?.05:.045)*p[2];p[0]+=d*(md===1?.16*p[2]:md===2?.55*p[2]:gust*.05*p[2]+Math.sin(now/1600+p[3])*.006);if(p[1]>1.02){p[1]=-.02;p[0]=Math.random()}if(p[0]>1.02)p[0]=-.02;s.position.set(p[0]*w,p[1]*h);s.rotation=md===1?-.1:0;s.width=(md===1?1.8:md===2?22+p[2]*16:3+p[2]*3.4)*dpr;s.height=(md===1?18+p[2]*14:md===2?1.8:3+p[2]*3.4)*dpr;s.alpha=(.35+.35*p[2])*(day>.5?.95:.7)*airA;s.tint=air[1]}airA+=((scene==='map'&&cam.k<20?0:air[0])-airA)*Math.min(1,d*2);PX.renderer.render(PX.stage)}
 onFrame(now)}
let maskD=true,onFrame=()=>{};const SPD=a=>scene==='arena'?SPEED:1;

