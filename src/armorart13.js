/* 罗德岛远征装备。实物模型与图鉴图标共享形状与配色。所有原语都在造型器上下文中。 */
const MATERIAL13={
 ash:['#738897','#dde7ec','#36404a','#e8b568'],black:['#394255','#8896ab','#191d2e','#ef555c'],
 bronze:['#99603b','#da9e63','#573427','#ffd66f'],sand:['#bc8b58','#ffe5b5','#6b4634','#43c3c2'],
 sun:['#d68c27','#ffe09a','#713b28','#b12533'],ember:['#cb4520','#ffac31','#522a2a','#ffef8d'],
 red:['#b72f40','#fd7155','#411e32','#ffd07a'],rose:['#cf507f','#ffa2a5','#662e58','#fbe4a2'],
 sky:['#388ccd','#72ebfe','#153759','#ffda76'],navy:['#305695','#80a2ce','#182841','#ffbf54'],
 purple:['#7651ad','#d8a2ff','#322448','#58e3dc'],ice:['#9cccdd','#efffff','#36667c','#47ddff'],
 mint:['#459a99','#aaf1ca','#1c464e','#ffedba'],jade:['#0a8984','#50dfc2','#133944','#ffc766'],
 moss:['#6b874c','#cadc7a','#304334','#ffba5c']
};
function protectionArt13(K,item){
 const {form:f,palette}=item.model13,[p,l,d,a]=MATERIAL13[palette];
 const pi=Math.PI,S=[-1,1],rank=item.quality12.rank;
 const iron='#415263',silver='#c2d2d9',edge='#edf5f0',black='#111d28',leather='#6a3927',gold=rank>3?'#ffca5b':'#d99c50',wood='#a7653a',paper='#ffebc1';
 let seed=0;for(const c of item.ic)seed=(seed*31+c.charCodeAt(0))>>>0;
 const is=(...v)=>v.includes(f);
 const ball=(x,y,z,w,h,b,c,level=0)=>K.s(1,x,y,z,c,{sx:w,sy:h,sz:b,d:level});
 const jewel=(x,y,z,w,h,c,b=w*.75)=>K.o(1,x,y,z,c,{sx:w,sy:h,sz:b,g:.11});
 const box=(x,y,z,w,h,b,c,rz=0)=>K.g(()=>K.b(w,h,b,0,-h/2,0,c),x,y,z,{rz});
 const cyl=(x,y,z,t,b,h,c,n=8,sz=1)=>K.c(t,b,h,n,x,y-h*.5,z,c,{sz,ry:pi/n});
 const disc=(x,y,z,r,t,c,n=10)=>K.g(()=>cyl(0,0,0,r,r,t,c,n),x,y,z,{rx:pi/2});
 const hoop=(x,y,z,r,t,c,rx=0,sy=1)=>K.t(r,t,x,y,z,c,{rx,sy,k:12,m:5});
 const pole=(x,y,X,Y,z,r,c,t=r)=>K.c(t,r,Math.hypot(y-Y,x-X),7,x,y,z,c,{rz:Math.atan2(x-X,Y-y)});
 const line=(v,z,r,c)=>{for(let i=1;i<v.length;i++)pole(...v[i-1],...v[i],z,r,c)};
 // 正反面和侧壁都保留厚度，轮廓在旋转时仍然成立。
 function facet(points,z,depth,c,side=d,rise=.01){
  let area=0;const n=points.length;
  for(let j=0;j<n;j++){const [x,y]=points[j],[u,v]=points[(j+1)%n];area+=x*v-u*y}
  const q=area<0?[...points].reverse():points,front=[],rim=[];
  const center=q.reduce(([a,b],[x,y])=>[a+x/n,b+y/n],[0,0]);
  for(let j=0;j<n;j++){
   const u=q[j],v=q[(j+1)%n];
   front.push(...center,z+rise,...u,z,...v,z,...center,z-depth,...v,z-depth,...u,z-depth);
   rim.push(...u,z-depth,...v,z-depth,...v,z,...u,z-depth,...v,z,...u,z)
  }
  K.mesh(front,c);K.mesh(rim,side)
 }
 function seal(x,y,z,r,mode=seed%4){
  if(mode===0){box(x,y,z,1.55*r,1.55*r,.12,gold,pi/4);jewel(x,y,z+.09,.69*r,.76*r,a)}
  if(mode===1){disc(x,y,z,r,.14,d,6);disc(x,y,z+.08,r*.72,.12,a,6);box(x,y,z+.16,.31*r,1.43*r,.09,l)}
  if(mode===2)for(const i of S)box(x+i*r*.42,y,z,r*.6,r*1.67,.13,i>0?a:l,-.39);
  if(mode===3){box(x,y,z,1.86*r,r*.57,.14,a);box(x,y,z,.63*r,r*1.85,.15,a)}
 }
 function plume(x,y,z,rz,color=l,r=.8){
  K.g(()=>{
   facet([[0,0],[-.32,.79],[-.19,1.4],[.16,1.86],[.39,.95],[.21,.29]],.04,.13,color,d,.12);
   pole(.02,-.09,.105,1.24,.13,.066,gold,.035)
  },x,y,z,{rz,k:r})
 }
 function hat(){
  if(is('mask','skull','beard','shellcap','wig')){
   if(f==='wig'){ball(0,.63,0,1.3,1.07,1.04,p,1);for(const i of S)for(let j=0;j<3;j++)ball(i*(.85+j*.13),.42-j*.74,.34,.54,.71,.6,j===1?l:p);return}
   if(f==='beard'){for(const i of S){box(i*.53,.57,.3,1.29,.47,.65,l,-i*.38);jewel(i*.58,-.16,0,.69,1.16,p,.53)}jewel(0,-.37,0,.89,1.46,p,.63);return}
   if(f==='shellcap'){for(let i=-2;i<=2;i++)K.g(()=>ball(0,.93,0,.51,1.14,.48,i%2?p:l),0,-.84,0,{rz:i*.48});seal(0,-.32,.45,.36,0);return}
   facet([[-1.22,1.14],[0,1.34],[1.22,1.14],[1.09,-.29],[.36,-1.32],[-.36,-1.32],[-1.09,-.29]],0,.7,f==='mask'?p:paper,d,.39);
   for(const i of S){
    pole(.79*i,.68,1.34*i,1.7,-.18,.36,f==='mask'?l:wood,.01);
    box(i*.61,.17,.4,.8,.34,.25,black,i*.29);box(i*.59,.16,.55,.52,.107,.1,a,i*.29);
    box(i*.62,-.55,.28,.16,.82,.24,gold,-i*.43)
   }
   if(f==='skull')for(const i of [-1,0,1])box(i*.23,-1.03,.22,.164,.58,.21,edge);
   jewel(0,.75,.41,.24,.49,a);jewel(0,-.32,.47,.26,.66,l);return
  }
  if(is('cap','mage','top','featherhat','pirate','scholar')){
   const high=f==='top',mage=f==='mage';
   cyl(0,-.53,0,high?1.49:1.78,high?1.44:1.71,.2,d,10,.92);
   cyl(0,-.4,0,1.69,1.75,.115,p,10,.92);
   cyl(0,.12,0,high?1.04:mage?.65:.85,1,1.08,p,8);
   cyl(0,-.18,0,.999,1.045,.32,gold,8);
   if(mage){
    pole(0,.51,.38,1.6,0,.71,p,.35);pole(.38,1.54,1.1,1.62,0,.36,p,.035);jewel(1.05,1.39,0,.129,.26,a)
   }
   if(high){cyl(0,1,0,1.1,1.04,.71,p);cyl(0,1.4,0,1.14,1.13,.17,l)}
   if(f==='scholar'){K.b(2.28,.19,2.28,0,.67,0,d,{ry:pi/4});pole(1.49,.74,1.49,-.55,0,.08,gold);jewel(1.49,-.52,0,.18,.42,a)}
   if(f==='pirate')facet([[-1.74,.75],[-.87,.51],[0,1.43],[.87,.51],[1.74,.75],[1.32,-.4],[-1.32,-.4]],1,.25,p,gold,.05);
   if(f==='pirate'||f==='featherhat')plume(-.68,.17,.4,.59,l,1.01);
   seal(0,f==='pirate'?.4:-.11,1.085,.38,f==='pirate'?3:seed%4);return
  }
  if(is('band','feathers','crown','jester','unicorn')){
   cyl(0,-.37,0,1.27,1.15,.59,p,10,.86);cyl(0,-.66,0,1.22,1.22,.14,gold,10,.86);
   if(f==='feathers')for(let j=-2;j<=2;j++)plume(j*.39,-.31,.11-Math.abs(j)*.06,-j*.51,j%2?p:l,1.1-Math.abs(j)*.13);
   if(f==='crown')for(let j=0;j<7;j++)K.g(()=>{jewel(0,.29,1,.56,j===0?1.31:1.06,gold,.24);jewel(0,.31,1.23,.25,.52,p)},0,0,0,{ry:j*pi*2/7});
   if(f==='jester')for(const i of S){pole(.45*i,-.11,0+i*1.3,1.11,0,.72,i>0?p:l,.32);pole(1.3*i,1.11,1.78*i,.48,0,.33,i>0?p:l,.07);ball(1.78*i,.4,0,.23,.23,.23,gold)}
   if(f==='unicorn'){pole(0,-.14,0,1.74,.62,.45,gold,.04);for(const i of S)jewel(1.02*i,.4,.18,.32,.77,l)}
   if(f==='band'){for(const i of S)box(1.31+i*.19,-1.08,0,.43,1.81,.28,p,.24+i*.24);cyl(0,-.13,0,1.28,1.28,.22,l)}
   seal(0,-.28,1.14,.43,0);return
  }
  if(f==='hood'){
   ball(0,.05,0,1.45,1.87,1.23,p,1);
   facet([[-1.28,-1.35],[-.96,.44],[0,1.37],[.96,.44],[1.28,-1.35],[0,-1.71]],1.1,.56,l,d,.04);
   facet([[-1.01,-1.25],[-.76,.3],[0,1.12],[.76,.3],[1.01,-1.25],[0,-1.49]],1.16,.2,black,d,.11);
   seal(0,-1.28,1.32,.26);return
  }
  const face=is('visor','gladiator','horns','bucket'),wide=is('helm','fur','gladiator');
  K.h(1.29,0,.05,0,p,{sy:.97,sz:.94,k:10});cyl(0,-.24,0,1.29,1.22,.66,p,10,.94);
  cyl(0,.09,0,1.33,1.39,.21,wide?l:d,10,.94);
  if(f==='helmet')cyl(0,.02,0,1.45,1.55,.16,l,10);
  for(const i of S){
   box(1.01*i,-.73,.38,.44,1.37,1.13,f==='fur'?paper:p,-i*.09);
   if(f==='horns'){pole(i*.92,.36,1.68*i,.84,0,.44,paper,.29);pole(1.68*i,.83,i*1.49,1.71,0,.31,paper,.01)}
  }
  if(f==='gladiator')K.g(()=>hoop(0,0,0,1.38,.27,'#dd4333'),0,.27,0,{ry:pi/2});
  if(face){
   cyl(0,-.64,0,1.21,1.08,1.47,d,10);box(0,-.23,1.2,1.91,.32,.26,black);
   box(0,-.22,1.35,1.44,.09,.08,a);
   for(const i of [-1,0,1])box(i*.4,-.89,1.13,.16,.68,.16,l)
  }else if(wide)box(0,-.43,1.16,.26,1.24,.23,gold);
  seal(0,.38,1.19,.27)
 }
 function jacket(){
  const armored=f==='plate',drape=is('robe','coat','cloak','furcoat');
  const width=armored?1.27:1.14;
  cyl(0,.23,0,width,.88,1.66,p,8,.66);cyl(0,-.77,0,.91,1.04,.64,p,8,.69);
  if(drape){
   cyl(0,-1.41,0,1,1.42,1.43,p,8,.65);
   cyl(0,-2.07,0,1.46,1.49,.22,l,8,.65);
   box(0,-1.58,.84,.24,1.22,.19,d);box(.17,-1.6,.86,.075,1.23,.15,gold)
  }
  for(const i of S){
   if(drape&&f!=='cloak'){
    box(i*1.23,-.02,0,.71,2.24,.94,p,i*.25);box(i*1.46,-.94,0,.77,.35,1.04,l,i*.25)
   }
   if(f==='cloak')facet([[i*.3,1.22],[i*1.31,.85],[i*1.82,-1.83],[i*.26,-2.18]],.82,1.3,p,d,.28);
   if(armored){
    ball(i*1.18,.83,0,.76,.64,.93,p);box(i*1.32,.63,0,1.05,.26,1.41,l,-i*.3);
    facet([[0,.88],[i*1.1,1.03],[i*.97,.12],[0,-.16]],.8,.25,l,iron,.28);
    box(i*.64,-.55,.64,.84,.86,.29,d,i*.14)
   }
   if(f==='vest'){box(i*.65,.81,.57,.46,1.01,.35,d,i*.16);box(i*.64,.68,.8,.45,.21,.21,l)}
   pole(i*.84,1.11,0,.42,.91,.113,f==='furcoat'?paper:l)
  }
  cyl(0,1.12,0,.69,.75,.5,f==='furcoat'?paper:d,8,.75);
  cyl(0,1.39,0,.56,.56,.04,black,8,.76);
  if(f==='furcoat')for(let j=-2;j<=2;j++)ball(j*.49,1.08+.14*Math.abs(j),.58,.51,.43,.45,paper);
  if(f!=='cloak'){cyl(0,-.54,0,1.035,1.075,.33,d,8,.72);box(0,-.55,.8,.55,.34,.12,gold)}
  seal(0,.32,1.09,.36,armored?0:seed%4);
  if(drape&&rank>3)for(const i of S)box(.61*i,-1.49,.78,.12,1.26,.152,gold,i*.17);
 }
 function footwear(){
  for(const i of S)K.g(()=>{
   const short=f==='shoe',high=f==='greaves',top=short?-.16:high?1.48:1;
   box(0,-1.05,.38,1.16,.29,2.02,d);
   box(0,-.69,.29,1.1,.62,1.85,p);box(0,-.74,1.07,1.14,.51,.68,high?l:p);
   cyl(0,(top-.63)/2,-.12,.66,.54,top+.63,p,8,1.04);cyl(0,top,-.12,.71,.69,.31,is('furboot')?paper:l,8);
   cyl(0,top+.17,-.12,.54,.52,.05,black,8);
   if(high){jewel(0,.56,.59,.54,1.2,l,.25);seal(0,.94,.87,.24,1)}
   else if(f==='wraps')for(let j=0;j<3;j++)box(0,j*.38-.29,.55,1.16,.22,.31,paper,j%2?.23:-.23);
   else if(short){box(0,-.29,.69,1.12,.2,.49,l);jewel(0,-.17,.88,.21,.23,a)}
   else{cyl(0,.01,-.12,.66,.68,.28,d,8);box(0,.024,.59,.39,.3,.15,gold)}
   if(f==='boots'){
    const no=Number(item.ic.slice(-2))||seed;
    if(no%4===1||rank>3)box(0,.57,.53,.83,.22,.19,rank>3?gold:d,i*.16);
    if(no%4===2||rank===6)box(0,-.57,1.16,1.17,.33,.61,rank===6?a:l);
    if(no%4===3||rank>3)seal(0,.47,.66,.23,no%3)
   }
   if(f==='featherboot')plume(i*.28,.33,.1,-i*.57,l,.81)
  },i*.69,i*.095,-i*.16,{ry:i*.22+.18})
 }



 function shield(){
  const ang=seed%3,rect=is('tower','kite','wing'),ironEdge=palette==='ash'||palette==='black',c=ironEdge?silver:gold;
  const y=f==='kite'?.22:0;
  if(rect){
   const path=f==='tower'?[[-1.11,1.93],[1.11,1.93],[1.34,1.57],[1.34,-1.54],[1.01,-1.9],[-1.01,-1.9],[-1.34,-1.54],[-1.34,1.54]]:
    [[-1.48,1.23],[0,1.8],[1.48,1.23],[1.22,-.46],[0,-1.94],[-1.22,-.46]];
   facet(path,.04,.46,c,d,.1);facet(path.map(([x,y])=>[x*.88,y*.88]),.16,.21,p,d,.26);
   for(const i of S){box(.84*i,.34,.25,.15,1.55,.15,l);if(f==='wing')plume(i*.91,.23,.17,-i*.59,l,.88)}
  }else{
   const n=f==='ward'?6:f==='buckler'?8:12;
   disc(0,0,.04,1.61,.37,c,n);disc(0,0,.25,1.41,.21,p,n);
   if(f==='wheel'||f==='star'){
    for(let i=0;i<4;i++)box(0,0,.41,.15,2.83,.16,f==='wheel'?wood:l,i*pi/4);
    hoop(0,0,.43,1.13,.089,gold)
   }else if(f==='mirror'){
    ball(0,0,.39,1.21,1.21,.33,l,1);box(-.35,.35,.74,.21,1.13,.12,edge,-.63);return
   }else for(let i=0;i<n;i++)K.g(()=>{
    if(f==='spikes')pole(0,1.35,0,2.09,0,.28,silver,.01);
    else if(ang===0)ball(0,1.17,.37,.12,.12,.12,l);
    else box(0,1.18,.37,.19,.35,.09,l,ang===1?.1:.52)
   },0,0,0,{rz:2*pi*i/n})
  }
  hoop(0,0,-.44,.49,.12,leather,pi/2);
  disc(0,y,.46,.77,.18,c,8);disc(0,y,.59,.61,.14,d,8);
  if(f==='ward'||f==='star')jewel(0,y,.72,.46,.74,a,.27);
  else if(f==='spikes')K.g(()=>cyl(0,0,0,.01,.49,.92,silver),0,0,1.04,{rx:pi/2});
  else seal(0,y,.76,.46)
 }
 function necklace(){
  if(is('scarf','ruff','collar','torque')){
   if(f==='scarf')for(const i of S){box(i*.46,-.72,.35*i,.97,i>0?2.37:1.76,.24,p,i*.38);box(i*.76,i>0?-1.58:-1.34,.35*i,.99,.21,.29,l,i*.38)}
   if(f==='ruff')for(let i=0;i<13;i++)K.g(()=>box(0,.38,1.25,.62,1.07,1.08,i%2?p:l),0,0,0,{ry:2*pi*i/13});
   hoop(0,.56,0,1.17,.31,p,pi/2);hoop(0,.16,0,1.22,.24,f==='scarf'?p:d,pi/2);
   hoop(0,.24,0,1.42,.075,gold,pi/2);seal(0,.31,f==='ruff'?1.87:1.51,.46,f==='torque'?0:seed%4);return
  }
  K.g(()=>{
   hoop(0,0,0,1.19,f==='pearls'?.062:.107,f==='pendant'?silver:gold,0,1.05);
   if(f==='pearls')for(let i=0;i<14;i++){
    const u=i*pi/7;ball(1.17*Math.sin(u),1.25*Math.cos(u),0,.265,.265,.265,i%3===0?l:paper)
   }
  },0,.61,0,{rx:-.48});
  hoop(0,-.48,.56,.29,.091,gold);
  if(f==='bottle'){cyl(0,-1.33,.62,.63,.55,1.19,p,6);cyl(0,-.77,.62,.54,.58,.21,gold);jewel(0,-1.31,1.2,.35,.46,a);return}
  if(f==='boxpendant'){box(0,-1.28,.54,1.37,1.32,.38,gold,.13);box(0,-1.28,.77,1.12,1.11,.17,p,.13);seal(0,-1.28,.91,.41);return}
  if(f==='scarab')for(const i of S)for(let j=0;j<3;j++)box(i*(.87-.09*j),-.9-j*.35,.55,.93,.22,.25,j===1?p:gold,i*.24);
  if(is('medal','scarab','pearl','pearls')){disc(0,-1.17,.56,.79,.33,gold);disc(0,-1.17,.78,.64,.19,p,8);seal(0,-1.17,.94,.43,0)}
  else{jewel(0,-1.25,.53,.86,1.08,gold,.45);jewel(0,-1.25,.86,.65,.85,l,.33);jewel(0,-1.25,1.12,.43,.59,p,.17)}
 }
 function vessel(){
  if(is('cup','kettle')){
   cyl(0,-.41,0,1.5,.89,1.27,p,10);cyl(0,.26,0,1.61,1.48,.22,l);
   cyl(0,-.86,0,1.14,1.12,.23,d);seal(0,-.3,1.31,.41);
   if(f==='cup'){
    cyl(0,.39,0,1.34,1.34,.04,leather,10);
    pole(.07,.37,1.16,1.59,0,.21,wood,.27)
   }else{
    hoop(.73,.58,0,1.25,.16,d);pole(-.81,-.28,-2.18,.91,0,.6,p,.21);
    cyl(0,.65,0,.63,1.37,.58,p);cyl(0,1.1,0,.45,.38,.34,gold)
   }return
  }
  const wide=f==='filter';
  cyl(0,-.54,0,wide?1.23:.91,.98,1.69,p);cyl(0,-1.38,0,1.13,1.21,.32,d);
  cyl(0,-.61,0,1.14,1.1,.29,l);cyl(0,.37,0,.78,1.21,.51,gold);
  cyl(0,.98,0,.59,.59,.9,l);cyl(0,1.48,0,.75,.75,.33,d);seal(0,-.61,1.15,.41,3);
  if(wide){hoop(.86,-.14,0,.83,.17,wood);return}
  if(f==='still'){
   line([[0,1.56],[.78,1.88],[1.76,1.27],[1.76,-.17]],-.13,.15,gold);
   ball(1.76,-.78,-.14,.59,.76,.59,l,1)
  }else for(const i of S){box(i*1.03,-.49,.46,.25,1.91,.44,d);box(i*1.03,-.41,.72,.19,1.26,.18,a)}
 }
 function trinket(){
  switch(f){
   case 'gem':case 'gems':case 'diamond':
    if(f==='gems')for(const i of S)K.g(()=>jewel(0,.71,0,.82,1.52,p),i*.48,-.74,0,{rz:-i*.64});
    if(f==='diamond'){cyl(0,.56,0,.87,1.62,.81,l,7);cyl(0,-.67,0,1.62,.04,1.72,p,7);cyl(0,.15,0,1.64,1.62,.12,edge,7)}
    else{jewel(0,.11,.37,1.1,1.67,f==='gem'?p:l,.93);hoop(0,-.16,.25,1.11,.11,gold,1.06)}
    break;
   case 'horn':
    hoop(-.4,-.16,0,.91,.29,p);pole(-1.91,.69,.91,.69,0,.24,gold);
    pole(.34,.69,1.71,.69,0,.21,p,.91);pole(1.66,.69,1.81,.69,0,1.01,gold);pole(1.81,.69,1.85,.69,0,.82,d);break;
   case 'cat':
    ball(0,-.56,0,.92,1.08,.84,d,1);ball(0,.59,0,1.27,1.05,1.05,p,1);
    for(const i of S){jewel(.74*i,1.29,0,.53,.86,p);jewel(.47*i,.66,.95,.18,.27,gold);ball(.49*i,-1.24,.57,.38,.27,.48,l)}
    jewel(0,.22,1.03,.16,.12,a);hoop(0,-.39,0,.91,.13,a,pi/2);disc(0,-.55,.94,.22,.15,gold);break;
   case 'bell':
    hoop(0,1.24,0,.42,.13,leather);K.h(.97,0,.41,0,p);
    cyl(0,-.13,0,.96,1.39,1.22,p);cyl(0,-.79,0,1.59,1.54,.27,l);
    ball(0,-1.04,0,.42,.49,.41,d);seal(0,.14,1.15,.34);break;
   case 'compass':case 'coin':case 'wardchip':
    disc(0,0,0,1.42,.49,gold,10);disc(0,0,.28,1.19,.21,p,10);hoop(0,0,.39,1.02,.054,l);
    if(f==='compass'){hoop(0,1.48,0,.35,.11,wood);K.g(()=>{jewel(0,.39,0,.29,.74,'#f54936');jewel(0,-.45,0,.26,.64,edge)},0,0,.5,{rz:-.54});disc(0,0,.74,.16,.2,d)}
    else if(f==='coin'){box(0,0,.39,1.4,.62,.13,l,pi/4);box(0,0,.47,.42,.42,.13,d,pi/4)}
    else{box(0,0,.46,1.28,1.28,.24,d,pi/4);jewel(0,0,.65,.55,.69,l)}break;
   case 'mirrorhand':
    pole(0,-1.95,0,.07,0,.2,gold);disc(0,.65,0,1.23,.32,d);disc(0,.65,.2,1.06,.19,l);
    hoop(0,.65,.24,1.09,.13,gold);box(-.37,.79,.36,.28,1.09,.12,edge,-.58);break;
   case 'flute':case 'scope':
    K.g(()=>{
     const r=f==='flute'?.24:.44;
     cyl(0,-.72,0,r,r,2.14,f==='flute'?p:leather);cyl(0,.97,0,r*1.36,r*1.14,1.89,p);
     for(const y of [-1.78,.19,1.84])cyl(0,y,0,r*1.55,r*1.55,.23,gold);
     if(f==='flute')for(const y of [-1.09,-.67,-.25,.63,1.14])disc(0,y,r,.134,.23,d,7);
     else cyl(0,1.99,0,.54,.54,.1,'#5ecccc')
    },0,0,0,{rz:-.77,rx:.24});break;
   case 'anvil':
    box(0,-.87,0,2.18,.38,1.47,d);box(0,-.28,0,1.25,1.23,1.02,p);
    box(.11,.59,0,2.67,.96,1.56,p);box(.11,1.09,0,2.71,.15,1.59,l);
    pole(-1,.61,-2.24,1.03,0,.64,l,.05);jewel(0,.31,.85,.35,.61,a);break;
   case 'vial':case 'mist':case 'cell':case 'can':
    cyl(0,-.2,0,1.04,.99,2.04,p);cyl(0,-.17,0,1.065,1.065,.97,l);
    for(const y of [ .86,-1.23])cyl(0,y,0,1.11,1.11,.2,d);
    seal(0,-.17,1.03,.46,f==='mist'?3:0);
    if(f==='mist'){box(0,1.19,0,1.19,.67,.84,d);box(.49,1.6,0,1.75,.49,.78,edge);box(1.27,1.6,0,.29,.59,.89,a)}
    else if(f==='cell')for(const i of S)box(i*.7,1.17,0,.46,.49,.74,gold);
    else if(f==='vial'){cyl(0,1.21,0,.54,.85,.63,p);cyl(0,1.71,0,.61,.61,.4,gold)}
    else hoop(.19,1.04,.03,.39,.116,silver,1.13);break;
   case 'rune':
    facet([[-.98,1.35],[.53,1.68],[1.09,1.02],[1.04,-1.07],[.7,-1.63],[-1.06,-1.41]],.18,.69,p,d,.09);
    line([[-.59,.58],[.33,1.04],[.54,.37],[-.36,-.1],[.4,-.53],[-.3,-1.09]],.36,.146,l);break;
   case 'umbrella':
    pole(0,-1.44,0,1.46,0,.107,leather);cyl(0,.68,0,.14,1.98,1.24,p,10);
    for(let i=0;i<10;i++)K.g(()=>pole(0,1.29,1.95,.05,0,.052,l),0,0,0,{ry:i*pi/5});
    hoop(.35,-1.39,0,.34,.127,gold);break;
   case 'charm':case 'core':
    hoop(0,1.27,0,.43,.12,gold);
    if(f==='charm'){
     box(0,-.08,0,1.83,2.42,.46,p);box(0,.81,.21,1.88,.26,.19,gold);
     for(const i of S)box(i*.56,-1.36,0,.26,.9,.24,l,i*.27);
     box(0,-.11,.27,1.02,1.02,.16,d,pi/4);seal(0,-.11,.41,.56,({ice:3,ember:0,sky:1,sun:2,moss:3})[palette]??0)
    }else{
     disc(0,0,0,1.41,.74,d,6);disc(0,0,.39,1.17,.26,p,6);
     for(let i=0;i<3;i++)K.g(()=>box(0,1.05,.53,.9,.32,.31,gold),0,0,0,{rz:i*2*pi/3});
     jewel(0,0,.66,.65,.91,l,.61)
    }break;
   case 'clover':pole(-.74,-1.48,0,.1,0,.107,d);for(const i of S)for(const j of S)ball(i*.53,j*.57+.21,0,.77,.77,.44,i*j<0?p:l);break;
   case 'ring':hoop(0,-.32,0,1.09,.24,gold,-.39);jewel(0,.97,-.3,.81,.78,l,.76);break;
   case 'feather':plume(-.76,-1.36,0,-.47,p,1.79);break;
   case 'glass':
    for(const i of S){
     cyl(0,i*1.44,0,1.26,1.26,.25,p);cyl(0,i*.67,0,i===1?.92:.12,i===1?.12:.92,1.19,'#83b3c5',8);
     pole(i*1.02,-1.43,i*1.02,1.43,0,.128,gold)
    }
    cyl(0,-.98,0,.49,1,.72,wood);cyl(0,.63,0,.72,.13,.88,gold);break;
   case 'idol':case 'bone':
    ball(0,.44,0,1.25,1.18,1,p,1);box(0,-.45,.27,1.26,.77,1.15,l);
    for(const i of S){disc(i*.47,.32,.97,.34,.16,d,7);pole(i*.83,.94,i*1.45,1.73,0,.38,l,.012)}
    jewel(0,-.19,1,.19,.27,d);if(f==='idol')cyl(0,-1.12,0,.96,1.43,.75,d);break;
   case 'book':
    box(0,0,0,2.16,2.7,.5,paper);for(const i of S)box(0,0,i*.33,2.33,2.92,.16,p);
    box(-1.14,0,0,.28,2.97,.84,d);for(const i of S)box(-1.14,i,0,.33,.25,.9,gold);
    seal(.08,.09,.49,.73,3);box(.47,-1.39,0,.27,.94,.08,a);break;
   case 'shell':
    for(let i=0;i<6;i++)ball(i*.33-.81,.24*i-.56,0,1.18-i*.14,1.31-i*.16,1.06-i*.12,i%2?p:l);
    hoop(-.8,-.61,.91,.53,.19,d);break;
   case 'belt':
    cyl(0,0,0,1.64,1.64,1.17,leather,12,.8);cyl(0,.6,0,1.43,1.43,.02,d,12,.79);
    box(0,0,1.37,1.33,1.37,.31,gold);box(0,0,1.57,.97,1.02,.21,p);seal(0,0,1.74,.47);break;
   case 'speaker':
    box(-.2,-.83,0,.47,1.67,.5,d,-.31);pole(-1.47,0,.2,0,0,.56,p);pole(-.11,0,1.48,0,0,.43,l,1.22);
    pole(1.42,0,1.57,0,0,1.29,d);pole(1.57,0,1.59,0,0,1.05,p);break;
   case 'parrot':
    ball(0,-.29,0,.82,1.13,.95,p,1);ball(0,.81,0,.79,.81,.81,'#ef6351',1);
    for(const i of S){jewel(i*.81,-.52,0,.42,1.04,l);ball(i*.41,1,.62,.16,.16,.16,black)}
    jewel(0,.67,.93,.47,.62,gold,.55);pole(0,-.71,-.51,-2.08,-.49,.51,p,.08);break;
   case 'flag':
    pole(-1.28,-1.73,-1.28,1.61,0,.11,gold);jewel(-1.28,1.77,0,.24,.41,gold);
    facet([[-1.21,1.45],[1.67,1],[1.51,-1.11],[-1.21,-.57]],.06,.16,p,d,.24);
    seal(.15,.22,.38,.61,3);break;
   case 'platechip':
    facet([[-1.31,.86],[.67,1.54],[1.29,.8],[1.04,-1.35],[-1.41,-1.07]],.28,.42,p,d,.13);
    for(const i of S)for(const j of S)disc(i*.8,j*.71,.43,.16,.16,l,6);seal(0,0,.5,.68,2);break;
   case 'chain':
    for(const i of [-1,0,1])K.g(()=>hoop(0,0,0,.57,.198,i?p:l,0,1.48),i*.89,i*.91,0,{rz:-pi/4,ry:i?.3:1.19});break;
   case 'lamp':
    hoop(0,1.41,0,.51,.12,leather);cyl(0,.93,0,.5,1.13,.64,p,6);
    cyl(0,-.21,0,.86,.86,1.72,l,6);cyl(0,-1.26,0,1.05,1.19,.49,d,6);
    for(const i of S)pole(i*.86,-1.22,i*.86,.7,.15,.107,gold);
    jewel(0,-.15,.77,.48,.8,a);break;
   case 'lock':
    hoop(0,.63,0,.88,.262,l,0,1.16);box(0,-.59,0,2.6,1.89,1.07,p);
    disc(0,-.39,.58,.39,.22,d,8);box(0,-.84,.59,.36,.62,.25,d);break;
   case 'drum':
    cyl(0,0,0,1.28,1.28,1.84,p,10);
    for(const i of S){cyl(0,i*.97,0,1.4,1.4,.26,gold);pole(-.84*i,-.82,.06,.78,1.19,.066,edge)}
    cyl(0,1.12,0,1.29,1.29,.07,paper,10);break;
   default:throw Error('未知饰品造型 '+f)
  }
 }
 const group=item.sl;
 if(group==='head')hat();
 else if(group==='body')jacket();
 else if(group==='foot')footwear();
 else if(group==='off')shield();
 else if(group==='neck')necklace();
 else if(group==='vessel')vessel();
 else trinket()
}
