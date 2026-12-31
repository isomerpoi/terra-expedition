/* 行军云层。模型和光照都交给地图的实例渲染器，视觉随机数与行军种子分离。 */
const SurveyCloud13=(()=>{
 const {ring,skin,cap,fade,register}=TerraParts;
 const bank=[],seeds=[],hidden=new WeakSet();
 const fmt=['#7894ae','#abc4d3','#dfeef2','#f7f8ee'];
 // 每一团以偏心的上下轮廓构成。底部沿蓝灰阴面收窄，上层以大小不同的云瓣打破六角轮廓。
 function billow(K,x,z,y,w,h,d,k,n,soft=false){
  const angle=.117*k;
  const rim=ring(x,y+.23*h,z,w,n,d,angle);
  const crown=ring(x-.084*w,y+.75*h,z-.046*w,w*.72,n,d,angle+.115);
  for(let j=0;j<n;j++){
   const t=Math.sin(4.116*j+2.195*k);
   crown[j][1]+=.098*h*t;rim[j][1]+=.042*h*t;
   rim[j][0]+=.043*w*t
  }
  cap(K,[...rim].reverse(),[x,y-.18*h,z],fmt[0]);
  skin(K,rim,crown,fmt[soft?1:2]);
  cap(K,crown,[x-.15*w,y+h,z-.04*w],fmt[soft?2:3])
 }
 register('surveyFar13',K=>{
  const a=ring(0,.03,0,1.018,6,1,-Math.PI/2);
  const b=ring(-.04,.32,0,.79,6,.958,-Math.PI/2+.104);
  skin(K,a,b,'#9eb8ca');cap(K,b,[-.19,.53,.09],'#d4e6ec');
 },2048);
 for(let i=0;i<3;i++)register('surveyCloud13_'+i,K=>{
  billow(K,0,0,.01,1.102,.487,.942,2+i,8,true);
  billow(K,-.18+i*.117,-.064,.217,.652,.635+[.025,.179,-.108][i],.945,i+4,7);
  billow(K,.598,.133,.191,.493,.475,.933,i+5,6);
  billow(K,-.569,.166,.162,.507,.536-.071*i,.925,i+7,6);
  billow(K,.038,.529,.123,.448,.32,.89,i+1,5,true);
  billow(K,.365,-.547,.158,.428,.394,.923,i+3,5);
 },256);
 register('surveyWisp13',K=>billow(K,0,0,0,.41,.246,.704,5,6),96);
 function begin(){bank.length=0}
 function collect(q){
  if(G?.wsSight||q.seen0||q.outside11||q.arena||q.x0==='town'||q.x0==='boss')return;
  if(q.seen){
   if(!hidden.has(q)||(q.vis||0)>=1){hidden.delete(q);return}
  }else hidden.add(q);
  bank.push(q)
 }
 function append(list,shade,k,now,motion,access,path,hover,source,detail,sea){
  const t=motion?now*.00049:0,overview=k<11,landmark=source?.i;
  const f=fade((k-6)/23);
  for(const q of bank){
   const i=q.i;
   if(i===landmark||i===sea)continue;
   const v=seeds[i]||(seeds[i]=[h2(i,451),h2(i,452),h2(i,453)]);
   const [a,b,c]=v,far=overview||k<11+6*a;
   const clear=q.seen?(motion?fade(((q.vis||0)-.094*b)/(.9-.094*b)):1):0;
   if(clear>.994)continue;
   const trail=path?.has(i)||hover===q,way=access?.has(i),storm=!!q.cl;
   const scale=(1-clear)*(trail?.21:way?.535:storm?.76:1);
   const x=cx(q),y=cy(q),floor=q.sea?.018:hFull(q);
   const breeze=!far&&motion?Math.sin(t+x*.34+y*.25):0;
   const flat=far?0:fade((k-13)/12)*.41+.59;
   const lift=(.09+f*(.092+.093*a)+breeze*.042)*scale;
   const top=floor+lift+clear*(.47+.55*a);
   const dx=flat*(.058*breeze+(b-.5)*.192)+clear*(b-.45)*1.43;
   const dy=flat*(c-.5)*.18+clear*(c-.57)*.8;
   const size=scale*(far?1:.974+.118*c);
   list.push({k:far?'surveyFar13':'surveyCloud13_'+Math.min(2,Math.floor(a*3)),
    x:x+dx,y:y+dy,z:top,s:size,sy:(.64+.45*b)*(.59+.41*f),sz:1+.083*a,
    r:far?0:Math.floor(c*6)*Math.PI/3+.097*(b-.5),ph:c,light:(.902+.071*b)*(storm?.83:1)});
   if(!far&&k>21&&shade.length<8120)shade.push({x:x+.102*size,y:y-.061*size,z:floor+.009,rx:1.15*size,ry:1.05*size,rot:0,al:.346*scale});
   if(!far&&clear>.015&&clear<.95&&detail>.52&&motion&&!way){
    for(const side of [-1,1]){
     const u=side*clear;
     list.push({k:'surveyWisp13',x:x+dx+u*.835,y:y+dy+u*(a-.5),
      z:top+.12+clear*.32,s:(.41+.32*c)*Math.sin(Math.PI*clear),r:a*3,sy:.8,light:.99})
    }
   }
  }
 }
 return {begin,collect,append}
})();



/* 脚下和防御反馈跟随投影。每帧最多保留四段落脚痕迹，切离地图立即回收。 */
const TrailEffects13=(()=>{
 let pen=null;
 const marks=[];
 function land(cell,old,more,last){
  const sea=!!cell.sea,snow=cell.b==='snow'||cell.b==='ice',sand=cell.b==='sand';
  Snd.detail13(sea?'wake':snow?'snow':sand?'sand':'step',SPEED,last?1:.79,cell.i);
  if(more)Snd.detail13('clear',SPEED,Math.min(1,.35+.12*more),cell.i);
  if(fastT()||StrikeArt.reduce()||cam.k<10)return;
  if(!pen){pen=new PIXI.Graphics();pen.zIndex=-.5;world.addChild(pen)}
  marks.push({t0:performance.now(),ms:(sea?615:last?440:316)/Math.min(2,SPEED),
   x:cx(cell),y:cy(cell),z:sea?.028:hFull(cell)+.024,dir:Math.atan2(cy(cell)-cy(old),cx(cell)-cx(old)),
   sea,more,last,c:sea?0xc3f4ff:snow?0xedffff:sand?0xffe6b5:0xe0d1a8});
  if(marks.length>4)marks.shift()
 }
 function draw(now){
  if(!pen)return;
  pen.clear();
  if(scene!=='map'||StrikeArt.reduce()||fastT()){marks.length=0;return}
  pen.scale.set(dpr);
  for(let j=marks.length-1;j>=0;j--){
   const m=marks[j],t=clamp((now-m.t0)/m.ms);
   if(t>=1){marks.splice(j,1);continue}
   const [x,y,s]=pr(m.x,m.y,m.z),e=E3(t),a=(1-t)**1.6;
   if(s<9||x<-s||x>vw+s||y<-s||y>vh+s)continue;
   if(m.sea||m.more){
    const r=(.24+.61*e)*s;
    ring(pen,x,y,r,r*sq(),Math.max(.9,s*.027*(1-t)),m.sea?0x9fe9fc:0xffe5a2,a*.83);
    if(m.sea)ring(pen,x,y,r*.65,r*.65*sq(),1.15,0xefffff,.66*a)
   }
   for(let i=0;i<(m.last?8:5);i++){
    const an=m.dir+Math.PI+(i%2?1:-1)*(.44+.79*h2(i,71)),r=s*(.17+e*(.25+.37*h2(i,78)));
    const px=x+r*Math.cos(an),py=y+r*Math.sin(an)*sq()-s*(m.sea?.09:.17)*Math.sin(t*Math.PI);
    const b=(.04+.056*h2(i,379))*s*(1-.66*t);
    poly(pen,rotP([-b,0,-b*.34,-b*.68,b*.86,-b*.12,b*.6,b*.6,-b*.55,b*.6],px,py,an+t),m.c,a*(m.sea?.91:.65))
   }
  }
 }
 // 三层折面在盾尖合拢。击破时各瓣沿受力方向分开并下坠。
 function shield(a,d,mode){
  if(!a||fastT()||StrikeArt.reduce()||scene!=='arena')return;
  const broken=mode==='break',full=mode==='guard';
  const edge=broken?0xff9557:full?0xffda88:0x86eaff;
  Fx(broken?292:224,t=>{
   const [x,y,s]=bod(a,.43),e=E3(t),alpha=fall(t,.21);
   const r=Math.min(69,.49*s)*(.74+e*.23)*(full?1.1:1),X=x-d*r*(.4-.17*Math.sin(Math.PI*t));
   for(let j=0;j<6;j++){
    const row=i=>{const u=(i*60-90)*Math.PI/180;
     return [Math.cos(u)*.68*r,Math.sin(u)*r]};
    const [p,q]=row(j),[u,v]=row(j+1),dx=broken?(p+u)*.48*e+d*.39*r*t:0;
    const dy=broken?(q+v)*.37*e+r*t*t*.59:0;
    const ax=X+dx,ay=y+dy;
    poly(FxT,[ax,ay,ax+p,ay+q,ax+u,ay+v],j%2?edge:0xf6ffff,(j%2?.32:.19)*alpha);
    line(FxA,[ax+p,ay+q,ax+u,ay+v],Math.max(1.4,r*.067*(1-.4*t)),edge,alpha);
    if(broken||j%2===1)line(FxT,[ax,ay,ax+p,ay+q],1.1,0xffffff,alpha*.75)
   }
  })
 }
 return {land,draw,shield}
})();
