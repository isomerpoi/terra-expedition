/* 特殊地块的 3D 模型：three.js，和地形共用同一块画布和深度，所以会被山挡住。坐标：x 向右，y 向上，z 向南（朝着看的人），1 格 = 1 */
const RINGC={loot:'#ffb300',heal:'#1fb866',event:'#2f7dff',danger:'#ff2f3f',trade:'#ff7a1a',quest:'#00b8a9',boon:'#8a5cff',done:'#9aa5ab'};
const M3=(()=>{if(!window.THREE)return null;const T=THREE;T.ColorManagement.enabled=false;
/* ---------- 捏模型用的小工具 ---------- */
const hex=c=>{const v=new T.Color(c);return [v.r,v.g,v.b]};
// 布景共用实例与深度，但省去互动模型的反面描边。
const scenery = Object.create(null);
function make(fn,plain=false){const P=[],N=[],C=[],F=[],Y=[],SN=[];let M=new T.Matrix4();const v=new T.Vector3(),n=new T.Vector3();
 const add=(geo,x,y,z,c,o={})=>{const g=geo.index?geo.toNonIndexed():geo;g.computeVertexNormals();const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),new T.Vector3(o.sx||1,o.sy||1,o.sz||1)).premultiply(M),nm=new T.Matrix3().getNormalMatrix(m),p=g.attributes.position,q=g.attributes.normal,col=hex(c),pv=new T.Vector3(...(o.pv||[x,y,z])).applyMatrix4(M),s0=P.length/3,avg=new Map();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);n.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);
    if(plain){
      SN.push(n.x,n.y,n.z);
      C.push(...col);
      F.push(o.g||0,o.a||0,pv.x,pv.z);
      Y.push(pv.y,o.ph||0);
      continue;
    }
    const k=v.toArray().map(e=>e.toFixed(3)).join(),a=avg.get(k)||[0,0,0,new Set()],nk=n.toArray().map(e=>e.toFixed(2)).join();if(!a[3].has(nk)){a[3].add(nk);a[0]+=n.x;a[1]+=n.y;a[2]+=n.z}avg.set(k,a);C.push(...col);F.push(o.g||0,o.a||0,pv.x,pv.z);Y.push(pv.y,o.ph||0)}
  if(plain)return;
   for(let i=s0;i<P.length/3;i++){const a=avg.get([P[i*3],P[i*3+1],P[i*3+2]].map(e=>e.toFixed(3)).join()),l=Math.hypot(a[0],a[1],a[2])||1;SN.push(a[0]/l,a[1]/l,a[2]/l)}};
 const up=(g,h)=>g.translate(0,h/2,0),K={
  b:(w,h,d,x,y,z,c,o)=>add(up(new T.BoxGeometry(w,h,d),h),x,y,z,c,o),
  c:(r1,r2,h,k,x,y,z,c,o)=>add(up(new T.CylinderGeometry(r1,r2,h,k,1,!!(o&&o.open)),h),x,y,z,c,o),
  s:(r,x,y,z,c,o={})=>add(new T.IcosahedronGeometry(r,o.d??1),x,y,z,c,o),
  o:(r,x,y,z,c,o)=>add(new T.OctahedronGeometry(r,0),x,y,z,c,o),
  t:(R,r,x,y,z,c,o={})=>add(new T.TorusGeometry(R,r,o.m||5,o.k||12,o.arc||Math.PI*2),x,y,z,c,o),
  h:(r,x,y,z,c,o={})=>add(new T.SphereGeometry(r,o.k||8,4,0,Math.PI*2,0,Math.PI/2),x,y,z,c,o),
  g:(f,x=0,y=0,z=0,o={})=>{const old=M;M=old.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),new T.Vector3(1,1,1).multiplyScalar(o.k||1)));f();M=old},
  /* 折面网格供飞檐、山棱和小路共用，每个面单独计算法线。 */
  mesh(points,c,o={}){
    if(!points.length)return;
    const tri=new T.BufferGeometry();
    tri.setAttribute('position',new T.Float32BufferAttribute(points,3));
    add(tri,0,0,0,c,o);
  },
  /* 常用零件 */
  fire(x,y,z,k=1){K.c(0,.13*k,.36*k,6,x,y,z,'#ff7a1c',{g:1,a:2});K.c(0,.08*k,.25*k,5,x+.02*k,y+.01,z+.05*k,'#ffd23c',{g:1,a:2,ph:1.4});K.c(0,.07*k,.2*k,5,x-.07*k,y,z+.02*k,'#ff9a2a',{g:1,a:2,ph:2.6})},
  logs(x,y,z,k=1){for(let i=0;i<3;i++)K.c(.035*k,.035*k,.4*k,6,x,y+.03*k,z,'#7a4a2a',{rz:Math.PI/2,ry:i*1.05,pv:[x,y,z]})},
  smoke(x,y,z,c='#dfe6ea'){for(let i=0;i<3;i++)K.s(.09,x,y,z,c,{d:0,a:8,ph:i*1.1})},
  spark(c='#fff2a0',R=.42,y=.3){for(let i=0;i<4;i++){const a=i*1.571+.5;K.o(.035,Math.cos(a)*R,y,Math.sin(a)*R*.7,c,{g:1,a:8,ph:i*.83})}},
  crate(w,x,y,z,c='#b98149',o={}){K.g(()=>{K.b(w,w*.86,w,0,0,0,c);for(const s of [-1,1]){K.b(w*1.04,w*.12,w*1.04,0,s<0?0:w*.76,0,'#8a5a30');K.b(w*.12,w*.86,w*1.05,s*w*.46,0,0,'#8a5a30')}},x,y,z,o)},
  flag(x,z,h,c,o={}){K.c(.022,.028,h,6,x,0,z,'#5b4636');K.b(.34,.2,.02,x+.18,h-.24,z,c,{a:5,pv:[x,h-.14,z],...o})},
  man(x,z,c,k=1){K.c(.05*k,.11*k,.26*k,7,x,0,z,c);K.s(.075*k,x,.33*k,z,'#ffe0c4');K.h(.082*k,x,.33*k,z-.005,'#5a4638',{k:7})},
  beast(x,z,c,k=1,o={}){K.g(()=>{K.b(.52,.27,.27,0,.2,0,c);for(const [a,b] of [[-.19,-.09],[.19,-.09],[-.19,.09],[.19,.09]])K.b(.075,.22,.075,a,0,b,'#5e4a3c');K.b(.2,.2,.2,.33,.34,0,c);K.b(.1,.1,.12,.45,.35,0,'#e9d8c0');for(const s of [-1,1])K.c(.008,.035,.2,5,.33,.52,s*.08,'#f4ead8',{rx:s*.5});K.b(.05,.18,.05,-.29,.24,0,'#5e4a3c',{rz:-.5})},x,0,z,{k,...o})}};
 fn(K);const g=new T.BufferGeometry(),A=(k,a,s)=>g.setAttribute(k,new T.Float32BufferAttribute(a,s));A('position',P,3);A('normal',N,3);A('color',C,3);A('fx',F,4);A('fy',Y,2);A('sn',SN,3);return g}
/* ---------- 一个个模型 ---------- */
const chest=(K,b,m,gl)=>{K.b(.72,.32,.46,0,0,0,b);for(const x of [-.27,.27])K.b(.09,.34,.49,x,0,0,m);K.c(.23,.23,.72,8,.36,.32,0,b,{rz:Math.PI/2,pv:[0,.32,0]});for(const x of [-.27,.27])K.c(.245,.245,.09,8,x+.045,.32,0,m,{rz:Math.PI/2});K.b(.15,.18,.06,0,.22,.24,m);K.o(.05,0,.31,.29,gl,{g:1,a:4});K.spark(gl,.5,.25)};
const altar=c=>K=>{K.c(.74,.8,.1,6,0,0,0,'#d9dfe2');K.c(.56,.62,.1,6,0,.1,0,'#f3f5f4');K.c(.40,.43,.045,6,0,.2,0,c,{g:.75,a:4});for(let i=0;i<4;i++){const a=.785+i*1.571,x=Math.cos(a)*.6,z=Math.sin(a)*.52;K.c(.055,.07,.66,6,x,.1,z,'#f6f7f5');K.b(.17,.06,.17,x,.76,z,'#cfd7da');K.o(.065,x,.92,z,c,{g:1,a:1,ph:i})}K.o(.2,0,.78,0,c,{g:.9,a:1,sy:1.55});K.t(.31,.018,0,.78,0,'#ffffff',{g:1,a:7,rx:1.25,k:18});K.spark(c,.36,.3)};
const lib={
 // 野战帐篷独立于补给营地。双坡篷布、明暗折面与点亮的门帘共用一份几何。
 fieldTent:K=>{
  const sea='#177168',pine='#164a46',rope='#f8e9bb',oak='#61442f';
  const face=(p,c,o)=>K.mesh(p.flat(),c,o);
  const tri=(a,b,c,color,o)=>face([a,b,c],color,o);
  const quad=(a,b,c,d,color)=>face([a,b,c,a,c,d],color);
  const a=[0,.70,.40],b=[0,.70,-.43];
  K.b(.92,.065,.85,0,0,-.024,oak);
  // 对称布面留出下垂的中折，浅色织带压住前后两端。
  for(const side of [-1,1]){
   const point=(u,v,up=0)=>[side*(.45*u+.026*u*u),.70-.68*u-.036*Math.sin(Math.PI*u)+up,v];
   const band=(l,r,f,t,c,h=0)=>{
    const v=[point(l,f,h),point(r,f,h),point(r,t,h),point(l,t,h)];
    if(side<0)v.reverse();
    quad(...v,c);
   };
   band(0,.55,.44,-.46,side>0?'#efa337':'#ffbc4c');
   band(.55,.89,.44,-.46,side>0?'#d98329':'#ea942f');
   band(.89,1,.44,-.46,sea);
   for(const z of [.36,-.35]){
    band(0,.55,z+.022,z-.022,rope,.009);
    band(.55,1,z+.022,z-.022,rope,.009);
   }
   for(const z of [.36,-.35])K.b(.043,.15,.043,side*.49,0,z,oak);
   K.b(.035,.82,.035,side*.45,.045,.433,rope,{rz:side*.61});
  }
  K.b(.06,.058,1.02,0,.676,-.02,pine);
  tri([-.466,.027,.395],[.466,.027,.395],a,sea);
  tri([.466,.027,-.403],[-.466,.027,-.403],b,pine);
  tri([-.249,.04,.41],[.249,.04,.41],[0,.55,.41],pine);
  tri([-.177,.055,.419],[.16,.055,.419],[0,.454,.419],'#ffbd52',{g:.86});
  tri([-.396,.042,.421],[-.235,.036,.49],[0,.55,.422],'#319482');
  tri([.235,.036,.49],[.398,.042,.421],[0,.55,.422],'#0e6058');
  // 提灯、旗杆、燃烧的营火和木箱让远近两种视角都能分清入口。
  K.c(.018,.023,.96,6,0,0,-.39,oak);
  K.b(.305,.147,.026,.15,.79,-.39,sea,{a:5,pv:[0,.86,-.39]});
  K.b(.07,.046,.045,.07,.84,-.39,rope);
  K.b(.087,.115,.091,-.393,.16,.49,'#ffe282',{g:1});
  K.b(.112,.032,.11,-.393,.27,.49,oak);
  K.crate(.205,-.52,.01,.18,'#d89950',{ry:-.2});
  K.logs(.42,.04,.496,.66);
  K.fire(.42,.058,.496,.81);
  K.smoke(.413,.349,.49);
 },
 chest:K=>chest(K,'#b4672f','#ffcf3d','#fff3a8'),chest2:K=>chest(K,'#3f6fb5','#f2f5f7','#a9f0ff'),chest3:K=>chest(K,'#6b3fae','#ffd23c','#ffe98a'),
 drift:K=>{K.crate(.42,-.05,.02,0,'#c58c4e',{ry:.4,rz:.16});K.t(.24,.075,.4,.08,.22,'#ff5a4d',{rx:1.45});K.t(.24,.078,.4,.08,.22,'#ffffff',{rx:1.45,arc:.8,k:4});K.c(.6,.62,.012,14,0,0,0,'#e8f7fb',{a:4});K.spark('#fff2a0',.5,.3)},
 lost:K=>{K.crate(.44,0,0,.05,'#d79a55',{ry:-.35});K.b(.47,.05,.47,0,.36,.05,'#00b8a9',{ry:-.35});K.b(.1,.39,.47,0,0,.05,'#00b8a9',{ry:-.35});K.flag(.42,-.18,.86,'#00c9b7');K.spark('#a8fff2',.5,.25)},
 camp:K=>{K.g(()=>{K.c(0,.46,.62,4,0,0,0,'#37a86b',{ry:.785});K.c(0,.2,.44,3,0,0,.27,'#1f3d30',{ry:0});K.c(.02,.02,.72,5,0,0,0,'#6b4a30')},-.26,0,-.14);K.logs(.36,0,.2);K.fire(.36,.05,.2,1.1);K.smoke(.36,.5,.2);for(const [x,z] of [[.62,.02],[.1,.42]])K.c(.09,.1,.13,7,x,0,z,'#9a6a40')},
 sight:K=>{K.c(.5,.56,.09,8,0,0,0,'#cfd6d8');for(let i=0;i<3;i++){const a=i*2.094+.4;K.c(.02,.026,.56,5,Math.cos(a)*.17,.06,Math.sin(a)*.17,'#6b4a30',{rz:Math.cos(a)*.3,rx:-Math.sin(a)*.3})}K.g(()=>{K.c(.085,.085,.46,9,0,-.2,0,'#e0a53a');K.c(.11,.11,.1,9,0,.24,0,'#8f5f1f');K.c(.09,.09,.02,9,0,.34,0,'#bfeaff',{g:.8});K.c(.055,.06,.14,8,0,-.33,0,'#8f5f1f')},0,.66,0,{rz:-1.15,ry:.35});K.flag(-.42,-.2,1.02,'#ff8a1f')},
 sight0:K=>{K.c(.5,.56,.09,8,0,0,0,'#b9c1c4');K.flag(-.1,-.1,.8,'#aeb8bd')},
 gate:K=>{for(const s of [-1,1]){K.c(.13,.17,.92,6,s*.42,0,.1,'#3b2a38');K.c(.05,.13,.26,6,s*.42,.92,.1,'#241722');K.o(.07,s*.42,1.28,.1,'#ff3b47',{g:1,a:1,ph:s})}K.b(1.02,.17,.24,0,.86,.1,'#3b2a38');K.b(.62,.09,.28,0,1.03,.1,'#241722');K.c(.33,.33,.03,14,0,.46,.07,'#8f0f22',{g:.7,rx:1.571});K.t(.25,.05,0,.46,.1,'#ff3b47',{g:1,a:9,k:9});K.t(.13,.045,0,.46,.12,'#ff9a6a',{g:1,a:9,k:6,ph:1});for(let i=0;i<3;i++)K.c(0,.06,.18,5,(i-1)*.3,0,.42,'#241722',{rx:.2});K.spark('#ff5a5f',.4,.5)},
 lava:K=>{K.c(.52,.56,.03,9,0,0,0,'#2c2326');K.c(.40,.42,.035,9,0,.012,0,'#ff5a14',{g:1,a:4});K.c(.2,.22,.04,7,.05,.02,.04,'#ffd23c',{g:1,a:4,ph:1});for(let i=0;i<9;i++){const a=i*.698;K.c(.02,.1+(i%3)*.025,.16+(i%4)*.07,5,Math.cos(a)*.52,0,Math.sin(a)*.5,'#4a3a3c',{rz:Math.cos(a)*-.35,rx:Math.sin(a)*.35})}K.fire(-.12,.04,-.05,1.25);K.fire(.2,.04,.1,.8);K.smoke(0,.6,0,'#6a5a5c')},
 bog:K=>{K.c(.6,.62,.03,11,0,0,0,'#4d6b2c');K.c(.48,.5,.034,10,.02,.012,.02,'#7fae35',{g:.3,a:4});for(const [x,z,r,p] of [[-.18,.1,.09,0],[.2,-.08,.12,1.2],[.05,.26,.07,2.1],[-.05,-.2,.06,3]])K.h(r,x,.04,z,'#b8e04f',{g:.45,a:3,ph:p});for(let i=0;i<6;i++){const a=i*1.05+.4;K.c(.012,.02,.4+(i%3)*.12,4,Math.cos(a)*.58,0,Math.sin(a)*.52,'#3c5a26',{a:5,pv:[Math.cos(a)*.58,0,Math.sin(a)*.52],ph:i});K.c(.035,.035,.12,5,Math.cos(a)*.58,.36+(i%3)*.12,Math.sin(a)*.52,'#6b4426',{a:5,pv:[Math.cos(a)*.58,0,Math.sin(a)*.52],ph:i})}K.smoke(.1,.2,0,'#a9d060')},
 icehole:K=>{K.c(.5,.52,.02,9,0,0,0,'#17506e');K.c(.36,.38,.024,8,0,.008,0,'#0c2f45',{g:.2});for(let i=0;i<8;i++){const a=i*.785+.2,r=.5;K.b(.26,.05,.2,Math.cos(a)*r,.02,Math.sin(a)*r,'#dff6ff',{ry:-a+.5,rz:.35,rx:(i%2?.25:-.2)});}for(const [x,z,h] of [[-.42,-.3,.5],[.46,-.2,.38],[-.05,-.5,.62]])K.c(0,.09,h,5,x,0,z,'#a9e6ff',{g:.15,rz:x*-.4});K.smoke(0,.1,0,'#e6f8ff')},
 whirl:K=>{K.c(.8,.8,.01,20,0,0,0,'#2c86a8',{g:.2});for(const [R,c,p] of [[.66,'#ffffff',0],[.48,'#bff0fb',1],[.31,'#ffffff',2],[.15,'#0c3a50',0]])K.t(R,.035,0,.02,0,c,{rx:1.571,arc:4.4,k:16,a:10,ph:p,g:.4});K.s(.07,.5,.05,.2,'#fff',{d:0,a:3});K.s(.05,-.4,.05,-.3,'#fff',{d:0,a:3,ph:2})},
 /* 奇遇 */
 lamp:K=>{K.c(.2,.24,.05,8,-.18,0,.05,'#6b4a30');K.c(.02,.02,.95,5,-.18,0,.05,'#5b4636');K.b(.3,.03,.03,-.05,.9,.05,'#5b4636');K.g(()=>{K.c(.02,.12,.08,6,0,.0,0,'#3a3f45',{a:5,pv:[0,.12,0]});K.c(.1,.1,.17,6,0,-.17,0,'#ffc93c',{g:1,a:5,pv:[0,.12,0]});K.c(.12,.09,.05,6,0,-.21,0,'#3a3f45',{a:5,pv:[0,.12,0]})},.08,.76,.05);K.g(()=>{K.b(.36,.36,.24,0,0,0,'#c0553a');K.b(.3,.16,.1,0,.05,.16,'#e07a4e');K.b(.38,.1,.26,0,.32,0,'#8f3a28');K.c(.07,.07,.42,7,.21,.42,0,'#e9d8a8',{rz:1.571})},.34,0,.18,{rx:-.18,ry:-.4});K.s(.16,.1,0,.36,'#fff',{sy:.4});K.s(.13,.55,0,.3,'#fff',{sy:.4})},
 herd:K=>{K.beast(-.2,-.18,'#c9a06a',1.05);K.beast(.2,.24,'#a97a4a',.95,{ry:.25});K.beast(.42,-.32,'#dcc096',.62,{ry:-.2})},
 cart:K=>{K.g(()=>{K.b(.8,.06,.46,0,.24,0,'#a56a36');for(const s of [-1,1])K.b(.8,.17,.04,0,.3,s*.21,'#bf8147');K.b(.04,.17,.44,-.38,.3,0,'#bf8147');K.crate(.26,-.18,.3,0,'#d8a563');K.crate(.2,.1,.3,-.06,'#c58c4e',{ry:.4});K.c(.1,.12,.2,7,.24,.3,.08,'#e8e0cc');for(const [x,z] of [[-.22,-.27],[-.22,.27],[.26,.27]]){K.t(.17,.035,x,.17,z,'#5b3a22',{k:12});K.b(.3,.03,.03,x,.155,z,'#8a5a30');K.b(.03,.3,.03,x,.02,z,'#8a5a30')}K.b(.42,.04,.04,.58,.2,0,'#8a5a30',{rz:-.25})},0,.02,0,{rz:-.2,rx:.08});K.c(.34,.36,.02,9,.34,0,.24,'#5a4a3e')},
 stone:K=>{K.c(.46,.52,.1,6,0,0,0,'#9aa7ac');K.g(()=>{K.b(.46,.92,.16,0,0,0,'#c4ced1');K.c(0,.33,.18,4,0,.92,0,'#aab6ba',{ry:.785,sz:.35});for(let i=0;i<4;i++)K.b(.26-(i%2)*.07,.045,.02,(i%2)*.03,.7-i*.15,.085,'#3fa7ff',{g:1,a:4,ph:i*.6});},0,.1,0,{rz:.05});K.s(.13,.42,.02,.24,'#9aa7ac',{d:0});K.s(.09,-.44,.02,.28,'#b3bec2',{d:0})},
 ice:K=>{K.b(1.1,.02,.2,0,0,0,'#0c2f45',{ry:.35});K.b(.7,.022,.13,.1,0,.2,'#0c2f45',{ry:-.5});for(let i=0;i<9;i++){const a=i*.7;K.c(0,.075,.26+(i%3)*.14,5,Math.cos(a)*.5,0,Math.sin(a)*.34,'#c8efff',{rz:-Math.cos(a)*.45,rx:Math.sin(a)*.45})}K.o(.15,0,.34,.02,'#5fe0ff',{g:1,a:1,sy:1.5});K.spark('#bff6ff',.2,.2)},
 fire:K=>{K.logs(0,0,0,1.15);K.fire(0,.06,0,1);for(let i=0;i<3;i++){const a=i*2.094+.5;K.c(.016,.02,.86,5,Math.cos(a)*.3,0,Math.sin(a)*.3,'#5b4636',{rz:Math.cos(a)*.38,rx:-Math.sin(a)*.38})}K.c(.17,.12,.17,9,0,.42,0,'#3a4046');K.c(.155,.155,.02,9,0,.585,0,'#ffb35a',{g:.5});K.smoke(0,.66,0);K.c(.1,.1,.32,7,-.52,.1,.28,'#9a6a40',{rx:1.571});K.c(.1,.1,.32,7,.54,.1,.2,'#9a6a40',{rx:1.4,ry:.7})},
 spar:K=>{K.c(.3,.34,.05,8,0,0,0,'#c2a16c');K.c(.055,.065,.86,7,0,.04,0,'#a9733c');K.c(.15,.13,.36,8,0,.42,0,'#d8a563');K.b(.72,.075,.075,0,.62,0,'#a9733c');K.s(.12,0,.95,0,'#e2b878');K.t(.14,.018,0,.56,0,'#e23f3f',{rx:1.571});K.c(.075,.075,.02,8,0,.58,.14,'#e23f3f',{rx:1.571});K.g(()=>{K.b(.05,.7,.02,0,.1,0,'#dfe7ea');K.b(.2,.04,.05,0,.1,0,'#e0a53a');K.b(.045,.16,.045,0,-.05,0,'#5b4636')},.5,.08,.12,{rz:-.32});K.g(()=>{K.b(.05,.62,.02,0,.1,0,'#dfe7ea');K.b(.2,.04,.05,0,.1,0,'#8f9aa0')},-.5,.02,.16,{rz:.3})},
 band:K=>{K.c(.14,.18,.24,8,-.28,0,.1,'#9a6a40');K.c(.17,.17,.05,8,-.28,.24,.1,'#d8483f');K.g(()=>{K.c(.2,.2,.09,12,0,0,0,'#d98a3a',{rx:1.571});K.c(.15,.15,.092,12,0,.24,0,'#e9a55a',{rx:1.571});K.c(.055,.055,.095,9,0,.06,0,'#3a2a1e',{rx:1.571});K.b(.05,.5,.04,0,.36,.045,'#5b3a22');K.b(.1,.12,.045,0,.84,.045,'#3a2a1e')},.2,.2,0,{rz:-.32});K.c(.2,.2,.16,10,.52,0,.3,'#e23f3f');K.c(.205,.205,.03,10,.52,.15,.3,'#fff6e0');for(const [x,y,p,c] of [[-.4,.72,0,'#ff5c8a'],[-.08,.98,1.4,'#3fa7ff'],[.5,.8,2.7,'#ffb300']]){K.s(.055,x,y,.1,c,{a:3,ph:p,g:.6});K.b(.018,.2,.018,x+.05,y,.1,c,{a:3,ph:p,g:.6});K.b(.1,.03,.018,x+.09,y+.18,.1,c,{a:3,ph:p,g:.6})}},
 wreck:K=>{K.g(()=>{K.c(.17,.21,.8,9,0,-.4,0,'#dfe5e8',{rz:1.571,pv:[0,0,0]});K.c(.02,.17,.26,9,-.4,0,0,'#ff7a1a',{rz:1.571});K.s(.13,.0,.13,0,'#5fc7f2',{g:.25});K.b(.26,.035,.72,.08,-.02,.42,'#aab6ba',{ry:.2});K.b(.2,.3,.035,.36,.08,0,'#ff7a1a',{rz:-.3});K.b(.2,.03,.4,.38,.05,0,'#aab6ba')},0,.24,-.05,{rz:-.32,ry:.35});K.b(.3,.03,.42,-.42,.02,.36,'#aab6ba',{ry:.9,rz:.12});K.fire(.3,.12,.1,.8);K.smoke(.3,.5,.05,'#5a6064');K.smoke(.36,.62,.05,'#767d81');K.c(.42,.5,.03,9,0,0,.05,'#6d625a')},
 refugee:K=>{K.g(()=>{K.c(0,.36,.46,4,0,0,0,'#d8c39a',{ry:.785});K.b(.14,.14,.02,.08,.12,.2,'#7fb0d8',{rx:-.5})},-.32,0,-.2);K.man(.08,.02,'#4f8fd0');K.man(.32,.12,'#d06a4f',.9);K.man(.2,.32,'#e0b040',.66);K.crate(.2,.52,0,-.12,'#c58c4e',{ry:.3});K.s(.13,-.12,.1,.32,'#b9a27a',{d:0,sy:.8});K.c(.018,.02,.8,5,-.6,0,.12,'#5b4636');K.b(.28,.2,.02,-.45,.58,.12,'#ffffff',{a:5,pv:[-.6,.7,.12]});K.b(.05,.14,.024,-.45,.61,.125,'#e23f3f',{a:5,pv:[-.6,.7,.12]});K.b(.14,.05,.024,-.45,.655,.125,'#e23f3f',{a:5,pv:[-.6,.7,.12]})},
 well:K=>{K.c(.36,.38,.34,10,0,0,0,'#aab6ba',{open:1});K.t(.355,.055,0,.35,0,'#cfd8db',{rx:1.571,k:10});K.c(.32,.32,.02,10,0,.22,0,'#123b52',{g:.2,a:4});for(const s of [-1,1])K.b(.06,.86,.06,s*.36,.1,0,'#8a5a30');K.c(0,.6,.3,4,0,.92,0,'#d8583f',{ry:.785});K.c(.03,.03,.7,6,.35,.78,0,'#5b3a22',{rz:1.571});K.b(.01,.3,.01,0,.5,0,'#5b4636');K.c(.085,.065,.13,7,0,.4,0,'#c58c4e',{a:5,pv:[0,.8,0]});K.spark('#ffe98a',.2,.4)},
 idol:K=>{K.b(.52,.16,.42,-.36,0,-.2,'#8f9da3');K.b(.42,.08,.32,-.36,.16,-.2,'#b3bec2');K.g(()=>{K.c(.13,.2,.56,7,0,0,0,'#c9d2d5');K.s(.15,0,.66,0,'#d9e0e2');K.t(.21,.025,0,.7,0,'#ffcf3d',{g:.5});for(const s of [-1,1])K.b(.12,.36,.1,s*.2,.18,.03,'#b3bec2',{rz:s*.35})},.3,.16,.2,{rz:1.32,ry:-.35});K.s(.09,.0,.02,.45,'#b3bec2',{d:0});K.spark('#fff2a0',.4,.2)},
 caravan:K=>{K.b(.92,.08,.5,0,.18,0,'#5b4636');K.b(.62,.4,.48,-.14,.26,0,'#e8f0f2');for(let i=0;i<5;i++)K.b(.125,.05,.36,-.4+i*.13,.6,.3,i%2?'#ffffff':'#ff7a1a',{rx:.45});K.b(.5,.03,.18,-.14,.4,.31,'#c58c4e');for(const [x,c] of [[-.3,'#e23f3f'],[-.16,'#3fa7ff'],[0,'#ffcf3d']])K.c(.03,.045,.11,6,x,.43,.33,c,{g:.2});K.b(.3,.32,.46,.36,.26,0,'#ff7a1a');K.b(.03,.15,.36,.52,.4,0,'#bfeaff',{g:.3});for(const [x,z] of [[-.3,-.27],[-.3,.27],[.34,-.27],[.34,.27]])K.c(.13,.13,.07,10,x,.13,z+(z>0?-.035:.035)*-1,'#2c3236',{rx:1.571});K.b(.4,.16,.03,-.14,.72,-.02,'#ffcf3d',{g:.25})},
 dice:K=>{K.c(.44,.44,.05,8,0,.34,.05,'#2f8f5b');K.t(.44,.035,0,.375,.05,'#8a5a30',{rx:1.571,k:8});K.c(.06,.09,.34,6,0,0,.05,'#8a5a30');const d=(x,y,z,s,p)=>{K.b(s,s,s,x,y,z,'#ffffff',{a:1,ph:p});for(const [a,b] of [[0,0],[.28,.28],[-.28,-.28]])K.c(s*.1,s*.1,.012,7,x+a*s,y+s*.5+b*s,z+s*.5,'#e23f3f',{rx:1.571,a:1,ph:p,pv:[x,y,z]});K.c(s*.13,s*.13,.012,7,x,y+s,z,'#e23f3f',{a:1,ph:p})};d(-.13,.55,.05,.22,0);d(.2,.5,.12,.17,1.7);for(let i=0;i<3;i++)K.c(.055,.055,.03,9,-.24+i*.02,.39+i*.03,.26,'#ffcf3d',{g:.3});K.c(.1,.12,.2,7,.6,0,.16,'#9a6a40')},
 crate:K=>{K.crate(.46,.12,-.04,.12,'#8fa05a',{ry:.5,rz:.12});K.b(.16,.16,.02,.1,.12,.41,'#ffffff',{ry:.5});K.g(()=>{K.h(.44,0,0,0,'#ff7a1a',{k:10});K.h(.445,0,-.004,0,'#ffffff',{k:5})},-.32,.34,-.26,{rz:.55,rx:-.25});for(const x of [-.55,-.3,-.05])K.c(.006,.006,.5,4,x,.1,-.05,'#fff',{rz:-.5});K.spark('#fff2a0',.45,.3)},
 cage:K=>{K.c(.36,.38,.07,10,0,0,0,'#8f9aa0');for(let i=0;i<10;i++){const a=i*.628;K.c(.013,.013,.56,4,Math.cos(a)*.32,.06,Math.sin(a)*.32,'#c9d2d5')}K.t(.32,.02,0,.62,0,'#8f9aa0',{rx:1.571});for(let i=0;i<4;i++)K.t(.32,.012,0,.62,0,'#c9d2d5',{arc:Math.PI,ry:i*.785,k:9});K.t(.06,.015,0,.99,0,'#8f9aa0');K.s(.13,0,.28,0,'#ffb300',{a:3});K.s(.085,.07,.42,.02,'#ffcf3d',{a:3});K.c(0,.03,.08,4,.15,.42,.02,'#ff5a14',{rz:-1.571,a:3});K.b(.18,.05,.09,-.13,.3,0,'#e08a00',{rz:.4,a:3})},
 lab:K=>{K.b(.86,.05,.42,0,.36,0,'#dfe5e8');for(const [x,z] of [[-.38,-.16],[.38,-.16],[-.38,.16],[.38,.16]])K.b(.05,.36,.05,x,0,z,'#8f9aa0');for(const [x,c,p] of [[-.28,'#38e08a',0],[.0,'#ff5c8a',1.3],[.28,'#3fa7ff',2.2]]){K.c(.03,.1,.17,8,x,.41,.02,c,{g:.8,a:4,ph:p});K.c(.028,.028,.08,7,x,.57,.02,'#f3fbff');K.s(.03,x,.66,.02,c,{d:0,g:1,a:8,ph:p})}K.b(.26,.2,.03,-.02,.41,-.16,'#2c3236');K.b(.22,.15,.012,-.02,.435,-.143,'#58dcc6',{g:.9,a:4});K.c(.012,.012,.2,4,.14,.41,.12,'#fff',{rz:.5})},
 mine:K=>{for(const [x,z,h,r,t,c] of [[0,-.05,.86,.15,0,'#2b2530'],[-.24,.04,.56,.12,.35,'#3a2f3c'],[.24,-.02,.62,.12,-.35,'#241f29'],[-.1,.26,.36,.09,.2,'#3a2f3c'],[.16,.28,.28,.08,-.3,'#2b2530'],[-.4,-.16,.36,.09,.5,'#241f29']]){K.c(r*.72,r,h,6,x,0,z,c,{rz:t});K.c(0,r*.72,r*1.1,6,x-Math.sin(t)*h,Math.cos(t)*h,z,'#ff8a1f',{rz:t,g:.9,a:4,ph:x*5})}K.c(.6,.62,.03,9,0,0,.05,'#6d625a');K.g(()=>{K.c(.02,.024,.56,5,0,0,0,'#a9733c');K.t(.24,.026,0,.34,0,'#c9d2d5',{arc:1.7,rz:.72,k:7})},.48,.02,.26,{rz:-.5});K.spark('#ffb35a',.35,.4)},
 grave:K=>{K.s(.42,0,-.1,.12,'#8a6a4c',{sy:.55,sx:.8});K.b(.4,.5,.1,0,0,-.24,'#aab6ba');K.c(.2,.2,.1,10,0,.5,-.29,'#aab6ba',{rx:1.571});K.g(()=>{K.b(.06,.7,.02,0,0,0,'#e2eaec');K.b(.26,.05,.05,0,.62,0,'#d9a63c');K.b(.045,.18,.045,0,.66,0,'#5b3a22')},.0,.06,.14,{rx:-.08});for(const [x,c] of [[-.4,'#ff5c8a'],[.4,'#ffffff'],[.32,'#ffcf3d']]){K.c(.01,.012,.16,4,x,0,.3,'#3f8f4f');K.s(.045,x,.18,.3,c,{d:0})}K.smoke(0,.25,.1,'#b39cff')},
 tower:K=>{for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])K.c(.018,.026,1.12,4,x*.24,0,z*.24,'#d8483f',{rz:x*.15,rx:-z*.15});for(let i=0;i<4;i++){const w=.44-i*.09;K.b(w,.025,w,0,.2+i*.26,0,i%2?'#ffffff':'#d8483f')}K.b(.2,.06,.2,0,1.1,0,'#8f9aa0');K.g(()=>{K.h(.17,0,0,0,'#eef3f5',{k:9,rx:3.14});K.c(.012,.012,.15,4,0,-.02,0,'#8f9aa0')},.18,1.0,.12,{rz:-1.0,rx:.4});K.c(.012,.012,.2,4,0,1.16,0,'#8f9aa0');K.s(.05,0,1.38,0,'#ff2f3f',{g:1,a:4});for(const r of [.14,.24])K.t(r,.012,0,1.38,0,'#ff8a8f',{g:1,a:4,ph:r*9,rx:1.571,k:16});K.b(.24,.22,.18,.44,0,.2,'#5f7680');K.b(.14,.03,.01,.44,.14,.295,'#38e08a',{g:1,a:4})},
 tree:K=>{K.c(.09,.15,.5,7,0,0,0,'#8a5a30');K.c(.03,.05,.3,5,.07,.36,0,'#8a5a30',{rz:-.8});for(const [x,y,z,r,c] of [[0,.86,0,.36,'#3fae5a'],[-.28,.68,.06,.24,'#58c46c'],[.3,.7,.04,.25,'#2f9a4c'],[.02,.68,.24,.22,'#58c46c']])K.s(r,x,y,z,c,{d:1});for(const [x,y,z] of [[-.2,.84,.28],[.14,.98,.3],[.4,.72,.2],[-.4,.66,.2],[.02,.62,.42],[.24,.62,.3],[-.06,1.12,.2]])K.s(.065,x,y,z,'#ff2f3f',{d:0,g:.35});K.s(.055,.3,.03,.42,'#ff2f3f',{d:0});K.s(.055,-.24,.03,.46,'#ff2f3f',{d:0})},
 forge:K=>{K.b(.46,.44,.4,-.3,0,-.12,'#8f7f78');K.b(.26,.2,.03,-.3,.08,.09,'#ff7a1c',{g:1,a:4});K.c(.09,.15,.5,6,-.3,.44,-.14,'#6d625a');K.fire(-.3,.1,.08,.6);K.smoke(-.3,.98,-.14,'#8a9094');K.c(.13,.16,.22,7,.3,0,.16,'#8a5a30');K.b(.2,.08,.13,.3,.22,.16,'#4a545a');K.b(.36,.1,.17,.3,.3,.16,'#5f6b72');K.c(0,.07,.16,5,.56,.35,.16,'#5f6b72',{rz:-1.571});K.b(.18,.03,.05,.27,.4,.16,'#ff8a1f',{g:1,a:4});K.g(()=>{K.c(.018,.018,.34,5,0,0,0,'#a9733c');K.b(.17,.1,.1,0,.32,0,'#c9d2d5')},.12,.42,.2,{rz:-.8});K.spark('#ffd23c',.3,.4)},
 drone:K=>{K.b(.34,.14,.26,0,.62,0,'#eef3f5',{a:3});K.s(.075,0,.62,.14,'#3fa7ff',{g:1,a:3,pv:[0,.62,0]});for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){K.b(.2,.03,.04,x*.24,.7,z*.17,'#5f7680',{ry:-x*z*.6,a:3,pv:[0,.62,0]});K.c(.19,.19,.012,12,x*.36,.76,z*.25,'#ffb300',{a:3,pv:[0,.62,0],g:.2})}K.c(.04,.32,.5,10,0,.05,0,'#bfeaff',{g:.7,a:4,open:1});K.c(.36,.38,.015,12,0,0,0,'#bfeaff',{g:.7,a:4})},
 mirror:K=>{K.c(.52,.52,.03,14,0,0,0,'#bff3ff',{g:.6,a:4});K.c(.34,.34,.032,12,.05,.003,.04,'#ffffff',{g:.8,a:4,ph:1.5});for(let i=0;i<11;i++){const a=i*.571;K.s(.1+(i%3)*.03,Math.cos(a)*.6,.02,Math.sin(a)*.56,i%2?'#aab6ba':'#8f9da3',{d:0,sy:.8})}for(let i=0;i<4;i++)K.o(.055,Math.cos(i*1.57+.3)*.26,.45+i*.12,Math.sin(i*1.57+.3)*.22,'#8a5cff',{g:1,a:1,ph:i*1.3,sy:1.7})},
 camel:K=>{K.beast(0,.05,'#c9a06a',1.35);K.crate(.26,-.1,.62,.05,'#d8a563');K.crate(.18,-.08,.86,.05,'#c58c4e',{ry:.4});for(const s of [-1,1])K.b(.26,.2,.12,-.08,.4,.05+s*.25,s>0?'#e23f3f':'#3f6fb5');K.b(.5,.03,.42,-.05,.63,.05,'#ffcf3d')},
 bottle:K=>{K.c(.7,.72,.012,14,0,0,0,'#e8f7fb',{a:4});K.g(()=>{K.c(.13,.13,.36,9,0,0,0,'#8ee8c0',{g:.35,a:3});K.c(.045,.13,.12,9,0,.36,0,'#8ee8c0',{g:.35,a:3});K.c(.045,.045,.12,8,0,.48,0,'#8ee8c0',{g:.35,a:3});K.c(.05,.045,.07,7,0,.58,0,'#a9733c',{a:3});K.c(.07,.07,.24,7,0,.06,.07,'#fff6dc',{a:3,g:.3})},-.02,.06,0,{rz:-.75,k:1.25});K.spark('#d0fff0',.5,.25)},
 ghost:K=>{K.g(()=>{K.b(.92,.2,.4,0,.04,0,'#6d5a4c');K.c(.02,.2,.3,4,-.44,.05,0,'#6d5a4c',{rz:1.571,ry:0});K.b(.2,.14,.36,.4,.24,0,'#7d6a5a');K.c(.03,.035,1.05,6,-.02,.2,0,'#4a3a30');K.b(.62,.5,.02,-.02,.56,.03,'#cdd8dc',{a:5,pv:[0,1.1,0]});K.b(.16,.18,.03,.12,.6,.035,'#3f5660',{a:5,pv:[0,1.1,0]});K.b(.66,.03,.03,-.02,1.06,0,'#4a3a30');K.c(.05,.05,.1,6,.4,.42,.12,'#7dffd0',{g:1,a:4})},0,0,0,{rz:.1,ry:.2});K.smoke(0,.3,.2,'#a9d8d0');K.c(.72,.74,.012,14,0,0,0,'#e8f7fb',{a:4})},
 /* 祸源里面的房间 */
 door:K=>{for(const s of [-1,1])K.b(.2,1.0,.3,s*.42,0,0,'#5f6b72');K.b(1.06,.2,.32,0,1.0,0,'#4a545a');K.b(.64,1.0,.12,0,0,0,'#8a5a30');for(const y of [.16,.5,.84])K.b(.66,.07,.15,0,y,0,'#3a4046');K.b(.17,.2,.08,.16,.42,.1,'#ffcf3d',{g:.2});K.c(.025,.025,.02,6,.16,.5,.145,'#2c3236',{rx:1.571});K.b(.66,.02,.02,0,.01,.07,'#ffd98a',{g:1,a:4})},
 trapr:K=>{K.c(.7,.72,.05,6,0,0,0,'#5f6b72');for(let i=0;i<7;i++){const a=i*1.047,r=i<6?.34:0;K.c(.06,.06,.03,7,Math.cos(a)*r,.05,Math.sin(a)*r,'#23292d');K.c(0,.045,.36,5,Math.cos(a)*r,.05,Math.sin(a)*r,'#dfe7ea',{a:11,ph:i*.5})}for(const s of [-1,1]){K.b(.08,.42,.08,s*.62,0,.2,'#3a4046');K.s(.05,s*.62,.44,.2,'#ff2f3f',{g:1,a:4})}K.c(.008,.008,1.24,4,.62,.24,.2,'#ff5a5f',{rz:1.571,g:1})},
 pool:K=>{K.c(.56,.58,.04,12,0,0,.05,'#46c8f0',{g:.55,a:4});K.c(.34,.36,.045,10,.05,.004,.08,'#c8f6ff',{g:.8,a:4,ph:1.4});for(let i=0;i<10;i++){const a=i*.628;K.s(.13+(i%3)*.04,Math.cos(a)*.62,.02,.05+Math.sin(a)*.54,i%2?'#7f8c92':'#5f6b72',{d:0})}K.b(.24,.62,.06,0,.05,-.44,'#8fe6ff',{g:.7,a:4,ph:.7});for(const s of [-1,1])K.s(.26,s*.3,.3,-.5,'#5f6b72',{d:0,sy:1.7});K.s(.2,0,.78,-.52,'#7f8c92',{d:0});K.spark('#e6fbff',.3,.2)},
 stall:K=>{K.b(.84,.34,.34,0,0,.1,'#8a5a30');K.b(.9,.05,.4,0,.34,.1,'#c58c4e');for(const s of [-1,1])K.c(.02,.02,.95,5,s*.42,0,-.08,'#5b4636');for(let i=0;i<6;i++)K.b(.16,.04,.46,-.4+i*.16,.9,.06,i%2?'#fff':'#ff7a1a',{rx:.3});for(const [x,c] of [[-.28,'#e23f3f'],[-.1,'#38e08a'],[.08,'#3fa7ff']])K.c(.035,.055,.15,7,x,.39,.12,c,{g:.4});K.crate(.16,.28,.39,.1,'#d8a563');K.c(.05,.05,.11,6,.42,.72,.12,'#ffc93c',{g:1,a:4});K.man(0,-.2,'#6b3fae',1.75)},
 boat:K=>{K.b(.95,.13,.5,0,.02,0,'#ff7a1a');for(const s of [-1,1])K.c(.1,.1,1.0,8,.5,.13,s*.27,'#ffffff',{rz:1.571,pv:[0,0,0]});K.c(.1,.1,.56,8,-.5,.13,-.28,'#ffffff',{rx:1.571});K.c(.02,.02,1.12,6,.32,.12,-.18,'#5b4636');K.b(.02,.46,.5,.32,.58,.06,'#fff6e0',{a:5,pv:[.32,1.1,-.18]});K.b(.024,.12,.5,.32,.74,.06,'#ff7a1a',{a:5,pv:[.32,1.1,-.18]});K.c(.82,.84,.01,16,0,0,0,'#e8f7fb',{a:4})},
 mark:K=>{K.c(0,.17,.32,4,0,.32,0,'#00c9b7',{rx:Math.PI,a:1,g:.7,pv:[0,.32,0]});K.b(.09,.09,.09,0,.44,0,'#ffffff',{a:1,g:.8,pv:[0,.32,0]})},
 rubble:K=>{K.c(.5,.56,.06,6,0,0,0,'#b9c1c4');for(let i=0;i<6;i++){const a=i*1.05;K.s(.1+(i%3)*.04,Math.cos(a)*.34,.08,Math.sin(a)*.3,'#cfd6d8',{d:0})}K.c(.05,.07,.3,6,-.3,.05,-.2,'#dfe5e8',{rz:.4})}};
for(const k in ALTAR)lib['al_'+k]=altar(ALTAR[k].c);
/* ---------- 画的部分 ---------- */
const VS=(out,merged=false)=>`attribute vec3 sn;attribute vec4 fx;attribute vec2 fy;
${merged?'attribute float partId;uniform mat4 partMatrix[32];uniform vec4 partInfo[32];':'attribute vec4 ia;'}
uniform float uTime,uOut,uDay;varying float vScene;uniform vec2 uRes;varying vec3 vC,vN;varying float vG,vZ,vL;
void main(){
 ${merged?'int slot=int(partId);mat4 instanceMatrix=partMatrix[slot];vec4 ia=partInfo[slot];':''}
 vec3 p=position,n=normal,s=sn;int a=int(fx.y+.5);float t=uTime+ia.x*6.2832+fy.y,gl=fx.x;vec3 pv=vec3(fx.z,fy.x,fx.w);p-=pv;
 if(a==1||a==7){float w=t*(a==1?1.1:.7),c=cos(w),d=sin(w);mat3 R=mat3(c,0.,-d,0.,1.,0.,d,0.,c);p=R*p;n=R*n;s=R*s;if(a==1)p.y+=sin(t*1.9)*.045;}
 else if(a==2){float h=max(p.y,0.);p.y*=1.+.22*sin(t*9.)+.12*sin(t*15.3);p.x+=h*.35*sin(t*6.1);p.xz*=1.+.10*sin(t*11.);}
 else if(a==3)p.y+=sin(t*2.1)*.05;else if(a==4)gl*=.72+.28*sin(t*2.6);
 else if(a==5){float w=.16*sin(t*1.7),c=cos(w),d=sin(w);p=vec3(p.x*c+p.z*d,p.y+p.x*.10*sin(t*3.1),p.z*c-p.x*d);}
 else if(a==8){float u=fract(t*.33);p*=(1.-u)*(.45+u*1.5);p.y+=u*.72;p.x+=sin(t*1.7)*.08*u;}
 else if(a==9){float w=t*1.5,c=cos(w),d=sin(w);p.xy=mat2(c,d,-d,c)*p.xy;}
 else if(a==10){float w=-t*1.6,c=cos(w),d=sin(w);p.xz=mat2(c,d,-d,c)*p.xz;}
 else if(a==14){
   // 护栏引导灯缓缓扫过，窗格在傍晚才逐渐点亮。
   gl=gl*(1.-.84*uDay)*(.91+.09*sin(t*1.3));
 }
 else if(a==15){float w=sin(t*.8);p.x+=w*.115;p.z-=w*.02;}
 else if(a==16){float w=t*.61,c=cos(w),d=sin(w);mat2 R=mat2(c,d,-d,c);p.xy=R*p.xy;n.xy=R*n.xy;}
 else if(a==17){float w=sin(t*1.08);p.y+=w*.026;p.z+=sin(t*.51)*.022;p.xy=mat2(1.,w*.032,-w*.032,1.)*p.xy;}
 else if(a==18){p.x+=.034*max(.0,p.y)*sin(t*1.6+pv.x*2.); }
 else if(a==19){gl*=1.-uDay*.94; }
 else if(a==20){p.x+=sin(t*.5)*.35;p.y+=sin(t*.5)*.085;}
 else if(a==13)p*=step(.90,fract(t*.23))*step(.35,fract(t*2.9));
 else if(a==11){float u=smoothstep(.5,.62,fract(t*.35))*(1.-smoothstep(.8,.95,fract(t*.35)));p.y=(p.y)*(.12+.88*u);}
 ${out?"if(a==8||a>=12)p*=0.;":""}p+=pv;vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vec4 v=viewMatrix*w,c=projectionMatrix*v;vN=normalize(mat3(instanceMatrix)*n);vC=color;vG=clamp(gl,0.,1.);vZ=c.w;vL=ia.z;vScene=ia.w;
 ${out?'vec3 e=normalize(mat3(viewMatrix*modelMatrix)*mat3(instanceMatrix)*s);c.xy+=e.xy/max(length(e.xy),.25)*uOut*2.*c.w/uRes;':''}gl_Position=c;}`;
const HZ=`vec3 dn(vec3 n,vec3 d){return mix(n,d,uDay);}vec3 haze(vec3 c){return mix(c,dn(vec3(.050,.078,.098),vec3(.640,.752,.800)),smoothstep(1.12,2.5,vZ/uD)*.72);}`;
const FS=out=>`precision highp float;uniform float uDay,uD;varying vec3 vC,vN;varying float vG,vZ,vL,vScene;${HZ}
void main(){${out?'vec3 c=mix(dn(vec3(.02,.03,.04),vec3(.07,.09,.11)),vec3(1.,.88,0.),vL);':`float d=dot(normalize(vN),normalize(vec3(-.42,.78,.52)));float b=d>.52?1.07:d>.10?.90:.70;vec3 c=vC*b;c=mix(c*vec3(.40,.46,.58)+vec3(.012,.018,.028),c,uDay);vec3 g=mix(vC,vec3(1.),.16);c=mix(c,g,vG);
 if(vScene>0.){
   float lit=smoothstep(-.30,.94,d);
   vec3 sun=mix(vec3(.62,.66,.77),vec3(1.13,1.07,.96),lit);
   vec3 dusk=mix(vec3(.25,.31,.49),vec3(.54,.65,.79),lit);
   vec3 paint=vC*dn(dusk,sun)+dn(vec3(.018,.027,.064),vec3(.022,.011,.004));
   c=mix(paint,vC*1.08+vec3(.064),vG)*vScene;
 }
 c+=vL*.10;`}gl_FragColor=vec4(haze(c),1.);}`;
const U={uTime:{value:0},uDay:{value:1},uD:{value:30},uOut:{value:2},uRes:{value:new T.Vector2(1,1)}},mk=(out)=>new T.ShaderMaterial({uniforms:U,vertexShader:VS(out),fragmentShader:FS(out),vertexColors:true,side:out?T.BackSide:T.FrontSide});
/* 地上的彩圈和光柱 */
const ringM=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,vertexShader:`attribute vec4 ia;attribute vec3 ic;varying vec2 vP;varying vec3 vC;varying float vZ,vA,vS,vQ,vM;void main(){vP=position.xz;vC=ic;vA=ia.y;vS=ia.z;vQ=ia.x;vM=ia.w;vec4 c=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);vZ=c.w;gl_Position=c;}`,
 fragmentShader:`precision highp float;uniform float uDay,uD,uTime;varying vec2 vP;varying vec3 vC;varying float vZ,vA,vS,vQ,vM;${HZ}void main(){float e=.8660254-max(abs(vP.x),abs(vP.x)*.5+abs(vP.y)*.8660254),w=max(fwidth(e),.004);
 /* 范围格：低六位是哪几条边要描粗线，上面是怎么填：1 斜纹 2 浅底 3 深底 */
 if(vM>.5){float M=floor(vM+.5),K=floor(M/64.),B=M-K*64.,a=0.;for(int k=0;k<6;k++){float b=mod(floor(B/exp2(float(k))+.001),2.);if(b<.5)continue;float t=float(k)*1.0471976;float d=.8660254-dot(vP,vec2(cos(t),sin(t)));a=max(a,1.-smoothstep(.125,.125+w,d));}
  float in0=smoothstep(.05,.05+w,e),f=0.;if(K>2.5)f=.52*in0;else if(K>1.5)f=.24;else if(K>.5){float s=(vP.x+vP.y)*2.6,v=abs(fract(s)-.5),q=fwidth(s);f=in0*(.14+.40*(1.-smoothstep(.2-q,.2+q,v)));}
  float al=max(a,f)*vA;if(al<.01)discard;gl_FragColor=vec4(haze(vC),al);return;}
 float a=smoothstep(.035,.035+w,e)-smoothstep(.115,.115+w,e);float in1=(smoothstep(.165,.165+w,e)-smoothstep(.19,.19+w,e))*.8;float pu=.5+.5*sin(uTime*2.2+vQ*6.28);float f=smoothstep(.62,.0,e)*(.16+.12*pu)*step(.035,e);float al=max(max(a,in1),f+vS*.28)*vA;if(al<.01)discard;vec3 c=mix(vC,vec3(1.),a*.12+vS*.3);gl_FragColor=vec4(haze(c),al);}`});
const beamM=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute vec4 ia;attribute vec3 ic;varying float vH,vZ,vA;varying vec3 vC;void main(){vH=position.y;vC=ic;vA=ia.y;vec4 c=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);vZ=c.w;gl_Position=c;}`,fragmentShader:`precision highp float;uniform float uDay,uD;varying float vH,vZ,vA;varying vec3 vC;${HZ}void main(){gl_FragColor=vec4(haze(mix(vC,vec3(1.),.35)),pow(1.-vH,1.6)*.42*vA);}`});
let R=null,cam3,sc,sc2,rt,GEO={},POOL3={},ringI,beamI,on=false;
const geo=k=>GEO[k]||(GEO[k]=make(lib[k],!!scenery[k]));
// 屏幕之外的物件在提交实例前剔除。按模型外接范围与视锥四个侧面计算，
// 给描边、烟、旗帜和格顶光源留白，不能只用格心判断高塔和本舰。
function clipInstances(list){
  const ax=vw/(2*B.F),ay=vh/(2*B.F),rx=Math.hypot(1,ax),ry=Math.hypot(1,ay);
  let n=0;
  for(const a of list){
    // 旋转桥跨的端点可能仍在视口内，按轨道本身的投影处理。
    if(a.k==='railSpan'||a.k==='railBridge'){list[n++]=a;continue}
    const X=a.x-B.C[0],Y=a.y-B.C[1],Z=a.z-B.C[2];
    const u=Y*B.V[1]+Z*B.V[2],v=Y*B.U[1]+Z*B.U[2];
    // 大小很明显在画面之内时，不需要为首次造型额外计算边界。
    if(Math.abs(X)<=ax*u&&Math.abs(v)<=ay*u){list[n++]=a;continue}
    const g=geo(a.k);
    if(g.userData.radius===undefined){
      if(!g.boundingBox)g.computeBoundingBox();
      const {min:m,max:b}=g.boundingBox;
      g.userData.radius=Math.hypot(Math.max(Math.abs(m.x),Math.abs(b.x)),
        Math.max(Math.abs(m.y),Math.abs(b.y)),Math.max(Math.abs(m.z),Math.abs(b.z)));
    }
    const r=(g.userData.radius+(scenery[a.k]?.37:.84))*a.s*Math.max(a.sx||1,a.sy||1,a.sz||1)+.12;
    if(Math.abs(X)-ax*u>rx*r||Math.abs(v)-ay*u>ry*r)continue;
    list[n++]=a;
  }
  list.length=n;
}
const inst=(g,m,n,ic)=>{const G=g.clone?Object.assign(new T.BufferGeometry(),{}):g,q=new T.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);if(g.index)q.setIndex(g.index);const ia=new T.InstancedBufferAttribute(new Float32Array(n*4),4);ia.setUsage(T.DynamicDrawUsage);q.setAttribute('ia',ia);if(ic){const c=new T.InstancedBufferAttribute(new Float32Array(n*3),3);c.setUsage(T.DynamicDrawUsage);q.setAttribute('ic',c)}const e=new T.InstancedMesh(q,m,n);e.frustumCulled=false;e.instanceMatrix.setUsage(T.DynamicDrawUsage);e.count=0;e.matrixAutoUpdate=false;return e};
let bodyM,lineM,shadowI,glowI;
// 每种模型的实例池按实际可见数量增长，避免超过旧的 40 个上限而消失。
const pool=(k,need)=>{
  let p=POOL3[k];
  if(p&&p.n<need){
    for(const obj of [p.a,p.o])if(obj){
      sc.remove(obj);
      obj.dispose();
      obj.geometry.dispose();
    }
    p=null;
  }
  if(!p){
    const plain=scenery[k];
    const reserve=plain||((k==='boat'||k==='ship'||k==='goal')?2:40);
    const n=need>reserve?Math.pow(2,Math.ceil(Math.log2(need))):reserve;
    p=POOL3[k]={n,a:inst(geo(k),bodyM,n),o:plain?null:inst(geo(k),lineM,n)};
    if(p.o){
      p.o.instanceMatrix=p.a.instanceMatrix;
      p.o.geometry.setAttribute('ia',p.a.geometry.attributes.ia);
      p.o.renderOrder=0;
      sc.add(p.o);
    }
    p.a.renderOrder=1;
    sc.add(p.a);
  }
  return p;
};
// 软接触阴影全部合成一次透明绘制，不另外开灯或渲染通道。
const shadeM=new T.ShaderMaterial({
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  uniforms:U,side:T.DoubleSide,
  vertexShader:`attribute vec4 ia; varying vec2 uv0; varying float power;
    void main(){
      uv0=position.xz;
      power=ia.y;
      gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
    }`,
  fragmentShader:`precision highp float; varying vec2 uv0; varying float power;
    void main(){
      float r=dot(uv0,uv0);
      gl_FragColor=vec4(.085,.067,.128,power*(1.-smoothstep(.025,1.,r)));
    }`
});
// 小范围灯晕，深度测试仍有效，白天与远处没有额外绘制。
const glowM=new T.ShaderMaterial({
  uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec4 ia;attribute vec3 ic;
    varying vec2 corner;varying vec4 paint;
    void main(){
      vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      corner=position.xy;
      p.xy+=corner*ia.x;
      paint=vec4(ic,ia.y);
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`precision highp float;
    varying vec2 corner;varying vec4 paint;
    void main(){
      float d=max(0.,1.-length(corner));
      gl_FragColor=vec4(paint.rgb,paint.a*d*d);
    }`
});
const upload=(a,count)=>{
  a.clearUpdateRanges?.();
  a.addUpdateRange?.(0,count*a.itemSize);
  a.needsUpdate=true;
};
// 交互地标仍用同一个模型库。缩放到同屏几十种地标时，稀少的造型
// 共用一次实体绘制和一次描边绘制。几何仅复制一次，后续只更新变换；
// 暂时离开屏幕就从索引中移除，不靠零缩放吞掉不可见的三角形。
const groups=[], slots=new Map(), maxSlots=32, vertexCap=32766;
function newGroup(){
  const g=new T.BufferGeometry();
  const matrices=new Float32Array(maxSlots*16),values=new Float32Array(maxSlots*4);
  const uniforms={...U,partMatrix:{value:matrices},partInfo:{value:values}};
  for(const [id,n] of Object.entries({position:3,normal:3,color:3,fx:4,fy:2,sn:3})){
    g.setAttribute(id,new T.BufferAttribute(new Float32Array(vertexCap*n),n));
  }
  g.setAttribute('partId',new T.BufferAttribute(new Uint8Array(vertexCap),1));
  g.setIndex(new T.BufferAttribute(new Uint16Array(vertexCap),1).setUsage(T.DynamicDrawUsage));
  const pair=[0,1].map(out=>{
    const mesh=new T.Mesh(g,new T.ShaderMaterial({
      uniforms,vertexShader:VS(out,true),fragmentShader:FS(out),vertexColors:true,
      side:out?T.BackSide:T.FrontSide
    }));
    mesh.visible=false;mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;
    mesh.renderOrder=out?0:1;sc.add(mesh);
    return mesh;
  });
  const p={g,pair,matrices,values,rows:[],capacity:0,enabled:0,prior:0};
  groups.push(p);
  return p;
}
function collectSite(e,m,copy){
  const name=e.k+'/'+copy;
  let item=slots.get(name);
  if(!item){
    const data=geo(e.k),n=data.attributes.position.count;
    if(n>4900)return false;
    let p=groups.find(a=>a.rows.length<maxSlots&&a.capacity+n<=vertexCap);
    if(!p){
      if(groups.length>=5)return false;
      p=newGroup();
    }
    const {capacity:pos,g}=p;
    const j=p.rows.length;
    for(const [id,a] of Object.entries(g.attributes)){
      const offset=pos*a.itemSize;
      if(id==='partId')a.array.fill(j,pos,pos+n);
      else a.array.set(data.attributes[id].array,offset);
      a.addUpdateRange(offset,n*a.itemSize);a.needsUpdate=true;
    }
    item={p,j,pos,n};
    p.rows.push(item);p.capacity+=n;
    slots.set(name,item);
  }
  const {p,j}=item;
  p.enabled|=1<<j;
  m.toArray(p.matrices,j*16);
  const i=j*4;
  p.values[i]=e.ph||0;p.values[i+1]=1;p.values[i+2]=e.sel||0;p.values[i+3]=e.light||0;
  return true;
}
function flushSites(){
  for(const p of groups){
    if(p.prior===p.enabled)continue;
    p.prior=p.enabled;
    const g=p.g,ar=g.index.array;
    let total=0;
    for(const {j,pos,n} of p.rows)if(p.enabled&(1<<j)){
      for(let k=0;k<n;k++)ar[total++]=pos+k;
    }
    if(total)upload(g.index,total);
    g.setDrawRange(0,total);
    for(const mesh of p.pair)mesh.visible=!!total;
  }
}
const api={lib,U,
 checkForms(keys=Object.keys(lib)){
   if(!TEST)return;
   return keys.map(k=>{
     try{
       const g=geo(k),bad=Object.entries(g.attributes).filter(([,a])=>!a.array.every(Number.isFinite)).map(([id])=>id);
       if(bad.length)return [k,bad.join(',')];
       g.computeBoundingBox();
       return [k,g.attributes.position.count/3,...[...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()].map(v=>Math.round(v*100)/100)];
     }catch(e){return [k,String(e)]}
   });
 },
 stats(){
   const active=Object.entries(POOL3).filter(([,p])=>p.a.count>0);
   const out=active.map(([k,p])=>[k,p.a.count,p.n,p.a.geometry.attributes.position.count/3,(p.o?2:1)]);
   groups.forEach((p,i)=>{if(p.enabled)out.push(['interactive'+i,1,1,p.g.drawRange.count/3,2])});
   return out;
 },
 registerScenery(key,fn,count){
   if(lib[key])throw Error(key);
   lib[key]=fn;
   scenery[key]=count;
 },
 init(cv,gl){try{R=new T.WebGLRenderer({canvas:cv,context:gl,antialias:false,alpha:true});R.autoClear=false;R.shadowMap.enabled=false;R.setPixelRatio(1);bodyM=mk(0);lineM=mk(1);sc=new T.Scene();sc.matrixWorldAutoUpdate=false;cam3=new T.PerspectiveCamera();cam3.matrixAutoUpdate=false;cam3.matrixWorldAutoUpdate=false;
   const h=new T.BufferGeometry(),v=[0,0,0],ix=[];for(let k=0;k<6;k++){const a=(60*k-90)*Math.PI/180;v.push(Math.cos(a),0,Math.sin(a))}for(let k=0;k<6;k++)ix.push(0,1+(k+1)%6,1+k);h.setAttribute('position',new T.Float32BufferAttribute(v,3));h.setIndex(ix);ringM.side=T.DoubleSide;ringI=inst(h,ringM,5200,1);ringI.renderOrder=2;const bg=new T.CylinderGeometry(.34,.5,1,6,1,true).translate(0,.5,0);beamI=inst(bg,beamM,512,1);beamI.renderOrder=3;shadowI=inst(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),shadeM,8192);
   shadowI.renderOrder=-1;
   glowI=inst(new T.PlaneGeometry(2,2),glowM,512,1);
   glowI.renderOrder=0;
   sc.add(glowI,shadowI,ringI,beamI);on=true}catch(e){console.error(e);on=false}return on},
 get on(){return on},
 // 地下作战区用独立场景、独立相机，复用大地图的渲染器和同一个 WebGL2 上下文。
 sculpture(fn){return make(fn,true)},
 renderInterior(room,camera){
   R.resetState();
   R.setRenderTarget(null);
   R.setViewport(0,0,cg.width,cg.height);
   R.setScissorTest(false);
   R.setClearColor(0x0c161e,1);
   R.clear(true,true,true);
   R.render(room,camera);
 },
 /* L：[{k,x,y,z,s,r,ph,al,sel}]，RG：[{x,y,z,c,al,sel,ph,s}]，BM：[{x,y,z,c,h,al}] */
 set(L,RG,BM,shadows=[]){const m=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),P=new T.Vector3(),S3=new T.Vector3();for(const k in POOL3)POOL3[k].a.count=0;
  if(scene==='map')clipInstances(L);
  const count=Object.create(null),euler=new T.Euler();
  let draws=0;
  for(const e of L){
    if(!count[e.k])draws+=scenery[e.k]?1:2;
    count[e.k]=(count[e.k]||0)+1;
  }
  for(const pack of groups)pack.enabled=0;
  const combine=scene==='map'&&cam.k>15&&draws>=114;
  const next=Object.create(null);
  for(const e of L){
    if(e.slope)q.setFromEuler(euler.set(0,e.r||0,e.slope,'YXZ'));
    else q.setFromAxisAngle(Y,e.r||0);
    m.compose(P.set(e.x,e.z,e.y),q,S3.set(e.s*(e.sx||1),e.s*(e.sy||1),e.s*(e.sz||1)));
    if(combine&&!scenery[e.k]&&count[e.k]<=2&&e.k!=='ship'){
      const j=next[e.k]||0;
      next[e.k]=j+1;
      if(collectSite(e,m,j))continue;
    }
    const p=pool(e.k,count[e.k]),i=p.a.count++;
    p.a.setMatrixAt(i,m);
    p.a.geometry.attributes.ia.setXYZW(i,e.ph||0,1,e.sel||0,e.light||0);
  }
  flushSites();
  for(const k in POOL3){const p=POOL3[k];p.a.visible=p.a.count>0;if(p.o){p.o.count=p.a.count;p.o.visible=p.a.visible}if(p.a.count){upload(p.a.instanceMatrix,p.a.count);upload(p.a.geometry.attributes.ia,p.a.count)}}
  const put=(I,l,f)=>{I.count=Math.min(l.length,I.instanceMatrix.count);I.visible=I.count>0;for(let i=0;i<I.count;i++){const e=l[i];m.compose(P.set(e.x,e.z,e.y),q.identity(),f(e));I.setMatrixAt(i,m);I.geometry.attributes.ia.setXYZW(i,e.ph||0,e.al??1,e.sel||0,e.m||0);const c=COL[e.c]||(COL[e.c]=hex(e.c));I.geometry.attributes.ic.setXYZ(i,...c)}if(I.count){upload(I.instanceMatrix,I.count);upload(I.geometry.attributes.ia,I.count);upload(I.geometry.attributes.ic,I.count)}};
  shadowI.count=shadows.length;
  shadowI.visible=!!shadows.length;
  for(let i=0;i<shadows.length;i++){
    const e=shadows[i];
    m.compose(P.set(e.x,e.z,e.y),q.setFromAxisAngle(Y,e.rot),S3.set(e.rx,1,e.ry));
    shadowI.setMatrixAt(i,m);
    shadowI.geometry.attributes.ia.setXYZW(i,0,e.al,0,0);
  }
  if(shadows.length){
    upload(shadowI.instanceMatrix,shadowI.count);
    upload(shadowI.geometry.attributes.ia,shadowI.count);
  }
  const lights=shadows.lights||[];
  glowI.visible=!!lights.length;
  glowI.count=lights.length;
  for(let i=0;i<lights.length;i++){
    const e=lights[i];
    glowI.setMatrixAt(i,m.makeTranslation(e.x,e.z,e.y));
    glowI.geometry.attributes.ia.setXYZW(i,e.r,e.pow,0,0);
    glowI.geometry.attributes.ic.setXYZ(i,...(COL[e.c]||(COL[e.c]=hex(e.c))));
  }
  if(lights.length){
    upload(glowI.instanceMatrix,glowI.count);
    upload(glowI.geometry.attributes.ia,glowI.count);
    upload(glowI.geometry.attributes.ic,glowI.count);
  }
  put(ringI,RG,e=>S3.set(e.s||1,1,e.s||1));put(beamI,BM,e=>S3.set(1,e.h||2,1))},
 /* s 就是地形引擎用的那份镜头参数，投影完全一致 */
 draw(s,fb,w,h){if(!on)return;const n=s.D*.25,f=s.D*5;U.uTime.value=s.time;U.uDay.value=s.day;U.uD.value=s.D;U.uRes.value.set(w,h);U.uOut.value=Math.max(1.1,Math.min(2.3,s.r/26))*(w/s.vw);
  const C=s.C,r=s.R,u=s.U,v=s.V;cam3.matrixWorld.set(r[0],u[0],-v[0],C[0],r[2],u[2],-v[2],C[2],r[1],u[1],-v[1],C[1],0,0,0,1);cam3.matrixWorldInverse.copy(cam3.matrixWorld).invert();cam3.projectionMatrix.set(2*s.F/s.vw,0,0,0,0,2*s.F/s.vh,0,0,0,0,-(f+n)/(f-n),-2*f*n/(f-n),0,0,-1,0);cam3.projectionMatrixInverse.copy(cam3.projectionMatrix).invert();
  R.resetState();if(!rt||rt.width!==w||rt.height!==h){rt&&rt.dispose();rt=new T.WebGLRenderTarget(w,h,{depthBuffer:true})}R.setRenderTargetFramebuffer(rt,fb);R.setRenderTarget(rt);R.render(sc,cam3)},
 /* 给卡片和图例拍一张：返回图片地址 */
 thumb(k,w=300,h=220,o={}){const key=[k,w,h,o.night?1:0,o.a||0].join();if(TH[key]!==undefined)return TH[key];if(!on||!lib[k])return TH[key]='';const g=geo(k);g.computeBoundingBox();const bb=g.boundingBox,c=bb.getCenter(new T.Vector3()),sz=bb.getSize(new T.Vector3()),rad=Math.max(sz.x*.62,sz.y*.62,sz.z*.5,.42),S=new T.Scene(),a=inst(g,bodyM,1),l=inst(g,lineM,1);for(const e of [a,l]){e.count=1;e.setMatrixAt(0,new T.Matrix4().makeRotationY(o.a??-.38));e.geometry.attributes.ia.setXYZW(0,.12,1,0,0)}S.add(l,a);
  const cm=new T.PerspectiveCamera(26,w/h,.1,40);cm.position.set(c.x*.2,c.y+rad*2.5,c.z+rad*5.2);cm.lookAt(c.x*.2,c.y,c.z);cm.updateMatrixWorld();const d=2,t=new T.WebGLRenderTarget(w*d,h*d,{samples:4}),sv=[U.uDay.value,U.uD.value,U.uOut.value,U.uTime.value,U.uRes.value.x,U.uRes.value.y];U.uDay.value=o.night?0:1;U.uD.value=1e3;U.uOut.value=3.2;U.uTime.value=1.3;U.uRes.value.set(w*d,h*d);
  R.resetState();R.setRenderTarget(t);R.setClearColor(0,0);R.clear();R.render(S,cm);const px=new Uint8Array(w*d*h*d*4);R.readRenderTargetPixels(t,0,0,w*d,h*d,px);R.setRenderTarget(null);t.dispose();a.dispose();l.dispose();R.resetState();[U.uDay.value,U.uD.value,U.uOut.value,U.uTime.value]=sv;U.uRes.value.set(sv[4],sv[5]);
  const cv=document.createElement('canvas');cv.width=w*d;cv.height=h*d;const x=cv.getContext('2d'),im=x.createImageData(w*d,h*d);for(let y=0;y<h*d;y++)im.data.set(px.subarray((h*d-1-y)*w*d*4,(h*d-y)*w*d*4),y*w*d*4);x.putImageData(im,0,0);return TH[key]=cv.toDataURL('image/webp',.92)}};
const TH={},COL={};return api})();
