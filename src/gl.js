/* 泰拉远征：整张泰拉地图（白玻璃柱子）和战场（带地貌）共用一套；uWo=1 是地图。六角柱地形 + 雾面静水（从泰拉地图的引擎改来）。WebGL2，不依赖任何库。x 向右、y 向南、z 向上。 */
function mist(n){let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},o=new Uint8Array(n*n*4),val=z=>{const L=z.map(k=>[k,Float32Array.from({length:k*k},rnd)]);return (x,y)=>{let s=0,a=.56;for(const [k,v] of L){const X=x*k,Y=y*k,i=X|0,j=Y|0;let f=X-i,g=Y-j;f=f*f*f*(f*(f*6-15)+10);g=g*g*g*(g*(g*6-15)+10);const i1=(i+1)%k,j1=(j+1)%k;s+=a*((v[j*k+i]*(1-f)+v[j*k+i1]*f)*(1-g)+(v[j1*k+i]*(1-f)+v[j1*k+i1]*f)*g);a*=.5}return Math.max(0,Math.min(1,(s-.5)*1.5+.5))}},A=val([4,9,19,41]),B=val([6,13,27]);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4;o[k]=A(x/n,y/n)*255;o[k+1]=B(x/n,y/n)*255;o[k+3]=255}return o}
function makeGL(cv,D){
const gl=cv.getContext('webgl2',{antialias:false,alpha:true,powerPreference:'high-performance'}); if(!gl)return null;
const {S,W,H,cols,rows,rc}=D;
const COM=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec3 uC,uR,uU,uV;uniform vec4 uP;uniform vec2 uNF;uniform float uTime,uDay,uPx,uMir,uDpr;
uniform sampler2D tM,tN;uniform float uWo;uniform vec3 uRC[${rc.length}];
const float S=${S.toFixed(9)},W=${W.toFixed(9)},HH=${H.toFixed(9)};
vec4 proj(vec3 p){vec3 v=p-uC;float Z=dot(v,uV);return vec4(dot(v,uR)*uP.z*2./uP.x,dot(v,uU)*uP.z*2./uP.y,(Z*(uNF.x+uNF.y)-2.*uNF.x*uNF.y)/(uNF.y-uNF.x),Z);}
vec3 dn(vec3 n,vec3 d){return mix(n,d,uDay);}
ivec2 cellOf(vec2 p,out vec2 ce){vec2 q=p/S;float a=.57735027*q.x-q.y/3.,b=.66666667*q.y,c=-a-b;float ra=round(a),rb=round(b),rc=round(c);vec3 d=abs(vec3(ra-a,rb-b,rc-c));if(d.x>d.y&&d.x>d.z)ra=-rb-rc;else if(d.y>d.z)rb=-ra-rc;
 float od=mod(rb,2.),co=ra+(rb-od)*.5;ce=vec2((co+od*.5)*W,rb*HH);return ivec2(int(co),int(rb));}
vec4 info(ivec2 q){return q.x<0||q.y<0||q.x>=${D.ws?'textureSize(tM,0).x':cols}||q.y>=${D.ws?'textureSize(tM,0).y':rows}?vec4(0):texelFetch(tM,q,0);} /* r 地区号+1，g 高度，b 地貌，a 近景权重 */
/* 六个邻格：方向与坐标 */
const vec2 DIR[6]=vec2[6](vec2(1,0),vec2(.5,.8660254),vec2(-.5,.8660254),vec2(-1,0),vec2(-.5,-.8660254),vec2(.5,-.8660254));
ivec2 nb(ivec2 q,int k){int o=q.y&1;return k==0?q+ivec2(1,0):k==3?q-ivec2(1,0):k==1?q+ivec2(o,1):k==2?q+ivec2(o-1,1):k==4?q+ivec2(o-1,-1):q+ivec2(o,-1);}
${LMTerrain.common}
/* 静水：远处起雾，近处沉下去 */
vec3 water(vec2 fc,out vec2 p,out float z){vec2 s=(fc/uDpr-uP.xy*.5)/uP.z;vec3 d=uV+uR*s.x+uU*s.y;float t=-uC.z/min(d.z,-.04);p=uC.xy+d.xy*t;z=t;
 float f=smoothstep(.55,2.3,z/uP.w),v=fc.y/uDpr/uP.y;vec3 c=mix(dn(vec3(.020,.032,.044),vec3(.330,.432,.488)),dn(vec3(.050,.078,.098),vec3(.590,.706,.758)),f*.75+v*.25);
 vec2 q=p/S;float n=texture(tN,q*.0105+uTime*vec2(.0009,.0005)).r,m=texture(tN,q*.034-uTime*vec2(.0010,.0016)).g;
 c+=dn(vec3(.010,.015,.019),vec3(.026,.030,.030))*smoothstep(.45,.95,n*.8+m*.2)*(1.-f*.6);c*=1.+(n-.5)*.055;return c;}
vec3 haze(vec3 c,float z){return mix(c,dn(vec3(.050,.078,.098),vec3(.640,.752,.800)),smoothstep(1.12,2.5,z/uP.w)*.72);}
`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
const par=gl.getExtension('KHR_parallel_shader_compile'),todo=[];
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,COM.replace('precision','#define fwidth(x) .01\nprecision')+v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,COM+f));['a','b','i0','i1','i2'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={};todo.push({p,f(){for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name.replace(/\[0\]$/,'');u[a]=gl.getUniformLocation(p,a)}}});return {p,u}};
const fin=()=>{if(par&&todo.some(t=>!gl.getProgramParameter(t.p,par.COMPLETION_STATUS_KHR)))return false;for(const t of todo){if(!gl.getProgramParameter(t.p,gl.LINK_STATUS)){const l=gl.getAttachedShaders(t.p).map(s=>gl.getShaderInfoLog(s)).join('\n');throw Error(l+gl.getProgramInfoLog(t.p))}t.f()}todo.length=0;return true};
/* i0 = 中心、顶高、地貌；i1 = 选中、没探明、能走到、路线；i2 = 半径、底高、材质、亮度 */
const tile=prog(`in vec4 a;in vec2 b;in vec4 i0;in vec4 i1;in vec4 i2;out vec2 vL;out vec3 vW;out float vU,vZ;flat out float vK,vR,vH,vB;flat out vec2 vN,vC;flat out vec4 vT,vM;
void main(){float top=i0.z,h=a.z>1.5?${D.jy?'(uWo>.5?i2.y:(i2.z<.5?0.:i2.y))':'(i2.z<.5?0.:i2.y)'}:top;vL=a.xy;vC=i0.xy;vN=b;vK=a.z;vU=a.w;vR=i0.w;vH=top/S;vB=i2.y/S;vT=i1;vM=i2;
 // 对于不透明凸柱，只有正对相机的三面可能可见。按六分区转动面索引，
 // 把坐标舍入回原本的六个顶点，邻格共边不会出现浮点缝隙。
 if(uWo>.5 && uPx>15. && uMir>0. && a.z>.5){
   vec2 eye=uC.xy-vC;
   float side=eye.x<0.?-1.:1.;
   vec2 axis=abs(eye.y)>.57735027*abs(eye.x)?
     vec2(.5*side,sign(eye.y)*.8660254):vec2(side,0.);
   mat2 R=mat2(axis.x,axis.y,-axis.y,axis.x);
   vL=round((R*a.xy)*vec2(1.15470054,2.))*vec2(.8660254,.5);
   vN=R*b;
 }
 vec3 p=vec3(i0.xy+vL*S*i2.x,h);vW=p;p.z*=uMir;vec4 c=proj(p);vZ=c.w;gl_Position=c;}`,
D.jy?JY_TERRAIN.tile:`in vec2 vL;in vec3 vW;in float vU,vZ;flat in float vK,vR,vH,vB;flat in vec2 vN,vC;flat in vec4 vT,vM;out vec4 o;
${LMTerrain.tiles}
/* 地貌：0 雪原 1 树林 2 冰面 3 山 4 侵染 5 草地 6 沙地 7 荒岩 */
vec3 landTop(int R){return R==0?dn(vec3(.150,.182,.212),vec3(.945,.968,.982)):R==1?dn(vec3(.112,.160,.168),vec3(.848,.908,.900)):R==2?dn(vec3(.085,.165,.215),vec3(.690,.860,.925)):R==3?dn(vec3(.120,.142,.166),vec3(.800,.850,.885)):R==4?dn(vec3(.082,.062,.086),vec3(.420,.390,.440)):R==5?dn(vec3(.098,.138,.120),vec3(.858,.902,.840)):R==6?dn(vec3(.165,.150,.125),vec3(.945,.916,.850)):dn(vec3(.125,.132,.142),vec3(.842,.848,.858));}
/* 地图上只留一点点地貌的影子 */
vec3 tint(int R){return R==0?vec3(1.):R==1?vec3(.878,.925,.895):R==2?vec3(.880,.955,1.):R==3?vec3(.880,.900,.920):R==4?vec3(.700,.670,.740):R==5?vec3(.945,.972,.940):R==6?vec3(1.,.972,.915):vec3(.930,.936,.948);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
/* 小柱子的顶面和侧面：1 松针 2 岩石 3 木屋 4 黑晶 5 雪顶 6 灯火 7 冰棱 8 阔叶 9 砂岩 10 红岩 11 楼 12 国色屋顶 13 金 14 朱木 15 白石 16 玻璃幕墙 17 红光 */
void mat(int M,out vec3 a,out vec3 b){if(M==8){a=dn(vec3(.112,.180,.146),vec3(.655,.760,.672));b=dn(vec3(.048,.088,.070),vec3(.415,.535,.455));return;}if(M==9){a=dn(vec3(.225,.196,.158),vec3(.885,.820,.705));b=dn(vec3(.095,.080,.062),vec3(.630,.550,.440));return;}if(M==10){a=dn(vec3(.190,.156,.148),vec3(.775,.700,.672));b=dn(vec3(.080,.060,.058),vec3(.520,.440,.420));return;}
 if(M==11){a=dn(vec3(.140,.160,.180),vec3(.965,.980,.990));b=dn(vec3(.052,.064,.076),vec3(.660,.735,.782));return;}if(M==12){vec3 r=abs(uRC[int(vR+.5)]);a=dn(r*.55+.06,r*.80+.12);b=dn(r*.22+.03,r*.55);return;}
 if(M==13){a=dn(vec3(.62,.46,.16),vec3(.965,.800,.390));b=dn(vec3(.30,.20,.06),vec3(.745,.560,.215));return;}if(M==14){a=dn(vec3(.30,.10,.09),vec3(.800,.330,.270));b=dn(vec3(.13,.04,.04),vec3(.560,.190,.160));return;}if(M==15){a=dn(vec3(.36,.39,.42),vec3(1.,.998,.985));b=dn(vec3(.13,.15,.17),vec3(.780,.800,.810));return;}if(M==16){a=dn(vec3(.13,.24,.31),vec3(.700,.880,.945));b=dn(vec3(.04,.10,.15),vec3(.300,.520,.640));return;}if(M==17){a=vec3(1.,.36,.30);b=vec3(.80,.10,.14);return;}
 a=M==1?dn(vec3(.120,.210,.205),vec3(.430,.600,.575)):M==2?dn(vec3(.170,.205,.240),vec3(.660,.735,.790)):M==3?dn(vec3(.330,.270,.225),vec3(.820,.735,.655)):M==4?dn(vec3(.120,.070,.110),vec3(.300,.225,.290)):M==5?dn(vec3(.300,.350,.395),vec3(.985,.995,1.)):M==6?vec3(1.,.80,.34):dn(vec3(.190,.340,.420),vec3(.760,.925,.970));
 b=M==1?dn(vec3(.050,.100,.105),vec3(.225,.375,.370)):M==2?dn(vec3(.070,.090,.112),vec3(.415,.500,.565)):M==3?dn(vec3(.120,.095,.085),vec3(.520,.440,.385)):M==4?dn(vec3(.040,.020,.040),vec3(.140,.095,.135)):M==5?dn(vec3(.130,.165,.200),vec3(.690,.780,.835)):M==6?vec3(.86,.52,.14):dn(vec3(.080,.190,.260),vec3(.470,.730,.820));}
void main(){int R=int(vR+.5),M=int(vM.z+.5);vec3 c;float px0=uPx,px=uPx*vM.x,hid=vT.y;float ed=(.8660254-max(abs(vL.x),abs(vL.x)*.5+abs(vL.y)*.8660254))*px;
 if(M>0){vec3 a,b;mat(M,a,b);if(vK<.5){c=a*(1.+dot(vL,vec2(-.05,-.10)));c=mix(c,mix(a,vec3(1),.45),(1.-smoothstep(.5,1.6,ed))*.6*step(4.,px));}
  else{float t=clamp((vH-vW.z/S)/max(.05,vH-vB),0.,1.);c=mix(a*.86,b,smoothstep(0.,.95,t))*(1.+vN.x*-.16+vN.y*.03);if(M==1||M==2)c=mix(c,dn(vec3(.40,.46,.50),vec3(1.)),(1.-smoothstep(.0,.30,t))*.55);float e=min(vU,1.-vU)*px;c=mix(c,a*1.12,(1.-smoothstep(.2,1.2,e))*.35);if((M==11||M==16)&&px0>22.){vec2 w=vec2(vU*3.,(vW.z/S-vB)*8.5),f=fract(w),i=floor(w)+floor(vC*9.);float inb=step(.24,f.x)*step(f.x,.76)*step(.28,f.y)*step(f.y,.74)*smoothstep(22.,34.,px0)*step(.06,vH-vW.z/S);float on=step(.46,hs(i));c=mix(c,mix(c*.80,vec3(1.,.80,.42),(1.-uDay)*on),inb*mix(.95,.55,uDay));}if(M==4)c+=vec3(.30,.02,.09)*(1.-smoothstep(.2,1.4,e))*(.55+.45*sin(uTime*1.6+vC.x));}
  c*=vM.w;}
 else if(uWo>.5){float kind=R==0?0.:uRC[R].x<0.?2.:1.;bool sub=uRC[R].y<0.;vec3 rc=abs(uRC[R]);int bi=int(vM.y+.5);float near=smoothstep(13.,26.,px);
  if(vK<.5){ivec2 id;vec2 ce;id=cellOf(vC,ce);float n=texture(tN,vW.xy/S*.031).r,m=texture(tN,vW.xy/S*.077+.3).g;
   vec3 wild=dn(vec3(.088,.110,.128),vec3(.742,.832,.872)),nat=dn(vec3(.150,.178,.200),vec3(.950,.976,.988)),dark=dn(vec3(.034,.043,.052),vec3(.262,.340,.390));
   c=kind<.5?mix(wild,mix(wild,nat,.45),near):kind<1.5?nat:dark;if(sub)c=dn(vec3(.030,.105,.140),vec3(.300,.545,.640));if(R==0&&bi==4)c=mix(c,dark,.5*near);
   c*=1.+(n-.5)*(kind>1.5?.16:.075);if(kind<1.5)c*=mix(vec3(1),tint(bi),near);
   if(kind<1.5)c=mix(c,c*dn(vec3(.80,.84,.88),vec3(.885,.902,.905)),smoothstep(.50,.62,n*.62+m*.38)*smoothstep(11.,22.,px)*.8);
   if(bi==4&&kind<1.5){float s=smoothstep(.45,.5,m)-smoothstep(.5,.55,m);c=mix(c,vec3(.62,.10,.22),s*(.30+.15*sin(uTime*1.3+n*9.))*near);}
   float ao=0.,rim=0.,gro=0.,bor=0.,bw=max(1.5,px*.045);
   for(int k=0;k<6;k++){vec4 q=info(nb(id,k));float hn=q.g*255./40.,d=(.8660254-dot(vL,DIR[k])),e=d*px,dh=hn-vH;bool same=int(q.r*255.+.5)==R+1;
    ao+=clamp(dh,0.,2.)*exp(-d*2.5);float lo=step(dh,-.12);rim=max(rim,lo*(1.-smoothstep(.7,1.7,e)));gro=max(gro,(1.-lo)*(1.-smoothstep(.25,1.15,e)));if(!same)bor=max(bor,1.-smoothstep(bw-.5,bw+.6,e));}
   c*=1.-min(.42,ao*mix(.26,.17,uDay));
   float g=smoothstep(3.5,8.,px);c=mix(c,kind>1.5?dn(vec3(.085,.105,.122),vec3(.395,.480,.532)):kind>.5?dn(vec3(.235,.275,.305),vec3(.760,.836,.872)):dn(vec3(.145,.176,.200),vec3(.610,.722,.778)),gro*(.35+.5*g));
   if(kind>.5&&kind<1.5)c=mix(c,dn(rc*1.15+.10,rc*.86),bor*smoothstep(8.,14.,px)*.88);
   c=mix(c,kind>1.5?dn(vec3(.150,.182,.208),vec3(.520,.610,.660)):dn(vec3(.560,.650,.710),vec3(1)),rim*mix(.55,.95,g)*(1.-bor*smoothstep(8.,14.,px)*(kind>.5&&kind<1.5?1.:0.)));
   c=mix(c,dn(vec3(.050,.060,.070),vec3(.610,.690,.735)),hid*(kind>1.5?.15:.40)*near);
   // 先铺切面，再重描国界，最后叠加原有的行军、路线和选中信息。
   float fade=smoothstep(15.,26.,uPx)*vM.w;
   if(fade>0. && !sub){
     vec3 paper=lmTurf(bi,id,ao,rim,ed,hid,n,c,1.);
     if(kind>1.5){
       // 封锁区仍比可行走的焦土更暗，保留一圈灰蓝色断面。
       paper=mix(paper*vec3(.57,.59,.65),c*.62,.35);
       paper+=dn(vec3(.028,.025,.041),vec3(.09,.108,.135))*(1.-smoothstep(.1,1.65,ed));
     }else if(kind>.5){
       paper=mix(paper,paper*vec3(.46,.43,.42),bor*.75);
       paper=mix(paper,dn(rc*1.10+.12,rc*.96+.03),bor*.97);
     }
     float keyline=1.-smoothstep(1.3,2.4,abs(ed-(px*.05+max(1.6,px*.045)*.5)));
     paper*=1.-.48*keyline*vT.z;
     paper*=1.-.48*vT.x*(1.-smoothstep(max(2.6,px*.11),max(2.6,px*.11)+1.55,ed));
     c=mix(c,paper,fade);
   }
   // 已探索边缘的漂移雾带。亮边随格子显现而散去，最后再绘制路线。
   if(hid>.001){
     vec2 uv=vW.xy/S;
     float a=texture(tN,uv*.032+vec2(uTime*.004,-uTime*.002)).r;
     float b=texture(tN,uv*.075+vec2(-uTime*.003,uTime*.005)).g;
     float cloud=smoothstep(.26,.73,a*.68+b*.32);
     float mask7=hid*(.54+.34*cloud)*smoothstep(5.,21.,px);
     vec3 bank=dn(vec3(.065,.108,.176),vec3(.32,.433,.536));
     c=mix(c,bank+vec3(.18,.205,.24)*cloud,mask7);
     c+=vec3(.095,.155,.195)*4.*hid*(1.-hid);
   }
   float bre=.82+.18*sin(uTime*3.2);c=mix(c,dn(vec3(.62,.58,.36),vec3(1.,.945,.52)),vT.z*(.30+.22*(1.-smoothstep(0.,px*.34,ed)))*bre);c=mix(c,dn(vec3(1.,.90,.42),vec3(.86,.68,.0)),vT.z*(smoothstep(px*.05,px*.05+1.,ed)-smoothstep(px*.05+max(1.6,px*.045),px*.05+max(1.6,px*.045)+1.,ed))*.9);
   c=mix(c,vec3(1.,.882,.0),vT.w*.62);c=mix(c,vec3(1.,.882,.0),vT.x*(1.-smoothstep(max(2.6,px*.11)-.6,max(2.6,px*.11)+.6,ed)));}
  else{float z=vW.z/S,top=vH-z,side=vN.x*-.10+vN.y*.02;
   vec3 a=dn(vec3(.175,.210,.238),vec3(.905,.958,.980)),b=dn(vec3(.040,.054,.066),vec3(.500,.628,.694));if(kind<.5){a=dn(vec3(.110,.136,.156),vec3(.790,.872,.908));b=dn(vec3(.032,.044,.054),vec3(.450,.572,.636));}
   if(kind>1.5){a=dn(vec3(.046,.058,.068),vec3(.258,.332,.380));b=dn(vec3(.014,.020,.026),vec3(.160,.216,.254));}if(sub){a=dn(vec3(.030,.120,.160),vec3(.270,.520,.620));b=a*.6;}
   c=mix(a,b,smoothstep(0.,max(.7,min(vH,2.6)*.92),top))*(1.+side);
   float e=min(vU,1.-vU)*px;c=mix(c,kind>1.5?dn(vec3(.090,.110,.126),vec3(.400,.485,.535)):dn(vec3(.330,.390,.430),vec3(.985,1.,1.)),(1.-smoothstep(.2,1.25,e))*mix(.55,.16,smoothstep(0.,1.8,top))*smoothstep(4.,10.,px));
   c=mix(c,mix(kind>1.5?dn(vec3(.150,.182,.208),vec3(.520,.610,.660)):dn(vec3(.560,.650,.710),vec3(1)),vec3(1.,.862,.0),max(vT.x,vT.w*.8)),1.-smoothstep(.5,1.5,top*px*.8));
   float fade=smoothstep(15.,26.,uPx)*vM.w;
   if(fade>0. && !sub)c=lmBank(bi,top,c,fade*(kind>1.5?.27:1.));
  }
  hid=0.;}
 else if(vK<.5){ivec2 id;vec2 ce;id=cellOf(vC,ce);float n=texture(tN,vW.xy/S*.045).r,m=texture(tN,vW.xy/S*.12+.3).g;c=landTop(R);c*=1.+(n-.5)*.10;
  if(R==0)c=mix(c,c*dn(vec3(.86,.90,.95),vec3(.885,.925,.955)),smoothstep(.52,.70,n*.6+m*.4)*.75);
  if(R==2){float s=smoothstep(.47,.5,m)-smoothstep(.5,.53,m);c=mix(c,dn(vec3(.30,.45,.53),vec3(.95,.99,1.)),s*.55);}
  if(R==4){float s=smoothstep(.45,.5,m)-smoothstep(.5,.55,m);c=mix(c,vec3(.62,.10,.22),s*(.35+.2*sin(uTime*1.3+n*9.)));}
  float ao=0.,rim=0.,gro=0.;for(int k=0;k<6;k++){vec4 q=info(nb(id,k));float hn=q.g*255./40.,d=(.8660254-dot(vL,DIR[k])),e=d*px,dh=hn-vH;ao+=clamp(dh,0.,2.)*exp(-d*2.6);float lo=step(dh,-.10);rim=max(rim,lo*(1.-smoothstep(.9,2.2,e)));gro=max(gro,(1.-lo)*(1.-smoothstep(.35,1.35,e)));}
  c*=1.-min(.40,ao*mix(.24,.15,uDay));c=mix(c,R==4?dn(vec3(.20,.12,.17),vec3(.30,.24,.31)):dn(vec3(.215,.260,.300),vec3(.700,.790,.838)),gro*.72);c=mix(c,R==4?vec3(.55,.16,.26):dn(vec3(.48,.57,.64),vec3(1)),rim*.92);
  /* 战术台用同样的地表，边线稍压暗，前景留给人物和受击光。 */
   c=lmTurf(R,id,ao,rim,ed,0.,n,c,.94);
   c*=1.-.082*gro;
   /* 能走到的格子：暖白内框；路线：黄；选中：粗黄边 */
  float bre=.82+.18*sin(uTime*3.2);c=mix(c,dn(vec3(.62,.58,.36),vec3(1.,.955,.62)),vT.z*(.22+.20*(1.-smoothstep(0.,px*.34,ed)))*bre);c=mix(c,dn(vec3(1.,.90,.42),vec3(.86,.68,.0)),vT.z*(smoothstep(px*.05,px*.05+1.,ed)-smoothstep(px*.05+max(1.6,px*.045),px*.05+max(1.6,px*.045)+1.,ed))*.85);
  c=mix(c,vec3(1.,.882,.0),vT.w*.62);c=mix(c,vec3(1.,.882,.0),vT.x*(1.-smoothstep(max(2.6,px*.11)-.6,max(2.6,px*.11)+.6,ed)));}
 else{float z=vW.z/S,top=vH-z;vec3 a=landTop(R)*dn(vec3(1.12),vec3(.97)),b=R==4?dn(vec3(.020,.010,.018),vec3(.130,.095,.125)):R>4||R==1?landTop(R)*dn(vec3(.34),vec3(.56)):dn(vec3(.040,.056,.072),vec3(.430,.560,.640));c=mix(a,b,smoothstep(0.,max(.6,min(vH,2.4)*.95),top))*(1.+vN.x*-.12+vN.y*.02);
  float e=min(vU,1.-vU)*px;c=mix(c,R==4?vec3(.50,.14,.24):dn(vec3(.34,.41,.47),vec3(.985,1.,1.)),(1.-smoothstep(.2,1.3,e))*mix(.5,.14,smoothstep(0.,1.6,top)));c=mix(c,R==4?vec3(.55,.16,.26):dn(vec3(.48,.57,.64),vec3(1)),(1.-smoothstep(.6,1.7,top*px*.8))*.9);c=mix(c,vec3(1.,.882,.0),max(vT.x,vT.w*.8)*(1.-smoothstep(.6,1.9,top*px*.8)));
  c=lmBank(R,top,c,.93);}
 vec2 pp;float zz;if(uMir<0.){vec3 w=water(gl_FragCoord.xy,pp,zz);
  if(uWo>.5 && uPx>15.){
    float blend=lmBay(pp/S);
    if(blend>0.){
      vec2 center; ivec2 id=cellOf(pp,center);
      w=lmTide(w,pp/S,id,(pp-center)/S,blend);
    }
  }
  float up=abs(vW.z)/S;o=vec4(mix(w,c*dn(vec3(.7),vec3(.86)),.36*exp(-up*.95)*(1.-hid)),1.);return;}
 vec3 w=water(gl_FragCoord.xy,pp,zz);if(hid>0.){vec3 f=mix(w,dn(vec3(.075,.098,.118),vec3(.700,.790,.830)),.42);if(vK<.5)f=mix(f,dn(vec3(.120,.152,.178),vec3(.800,.870,.900)),(1.-smoothstep(.3,1.3,ed))*.7);c=mix(c,f,hid);}
 float fog=smoothstep(.55,.0,vW.z/S)*step(.5,vK);c=mix(c,w,fog*.55);
 o=vec4(haze(c,vZ),1.);}`);
/* 海面：满屏一张 */
const sea=prog(`in vec4 a;void main(){gl_Position=vec4(a.xy,1.,1.);}`,
D.jy?JY_TERRAIN.sea:`out vec4 o;void main(){vec2 p,ce;float z;vec3 c=water(gl_FragCoord.xy,p,z);ivec2 id=cellOf(p,ce);vec2 l=(p-ce)/S;float ao=0.;for(int k=0;k<6;k++){vec4 q=info(nb(id,k));if(q.r>0.)ao=max(ao,exp(-(.8660254-dot(l,DIR[k]))*1.9));}
 c*=1.-ao*.20;
 if(uWo>.5 && uPx>15.){
   float blend=lmBay(p/S);
   if(blend>0.)c=lmTide(c,p/S,id,l,blend);
 }
 o=vec4(c,1.);}`);
const slab=(()=>{const v=[],ix=[],A=k=>{const a=(60*k-90)*Math.PI/180;return [Math.cos(a),Math.sin(a)]};const add=(...q)=>(v.push(...q),v.length/6-1);const o=add(0,0,0,0,0,0),t=[...Array(6)].map((_,k)=>add(...A(k),0,1,0,0));for(let k=0;k<6;k++)ix.push(o,t[k],t[(k+1)%6]);
 for(let k=0;k<6;k++){const p=A(k),q=A((k+1)%6),m=(60*k-60)*Math.PI/180,n=[Math.cos(m),Math.sin(m)],i=[add(...p,1,0,...n),add(...q,1,1,...n),add(...p,2,0,...n),add(...q,2,1,...n)];ix.push(i[0],i[2],i[1],i[1],i[2],i[3])}return [new Float32Array(v),new Uint16Array(ix)]})();
const inst=gl.createBuffer(),IN=12;let cap=0;
const vt=gl.createVertexArray();gl.bindVertexArray(vt);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,slab[0],gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,24,16);
gl.bindBuffer(gl.ARRAY_BUFFER,inst);for(const [l,of] of [[2,0],[3,16],[4,32]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,48,of);gl.vertexAttribDivisor(l,1)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());// 顶面四片，侧面三组共六片。镜面及远景仍使用原来的完整索引。
const facing=new Uint16Array([1,2,3, 1,3,4, 1,4,5, 1,5,6, ...slab[1].slice(18,36)]);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array([...slab[1],...facing]),gl.STATIC_DRAW);gl.bindVertexArray(null);
const vs=gl.createVertexArray();gl.bindVertexArray(vs);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);gl.bindVertexArray(null);
const tex=(u,w,h,d,f,wr)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,wr],[gl.TEXTURE_WRAP_T,wr]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
const tm=tex(0,cols,rows,D.mask,gl.NEAREST,gl.CLAMP_TO_EDGE);const tn=tex(1,512,512,mist(512),gl.LINEAR,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
const RC=new Float32Array(rc.flat());
const use=(q,s,m)=>{gl.useProgram(q.p);const u=q.u,f=(n,...v)=>u[n]&&gl['uniform'+v.length+'f'](u[n],...v);f('uC',...s.C);f('uR',...s.R);f('uU',...s.U);f('uV',...s.V);f('uP',s.vw,s.vh,s.F,s.D);f('uNF',s.D*.25,s.D*5);f('uTime',s.time);f('uDay',s.day);f('uPx',s.r);f('uMir',m);f('uDpr',cv.width/s.vw);f('uWo',s.wo);if(u.uRC)gl.uniform3fv(u.uRC,RC);if(u.tM)gl.uniform1i(u.tM,0);if(u.tN)gl.uniform1i(u.tN,1)};
const sky4=D.jy?GardenSky4.init(gl,prog,use):null;
/* 边缘平滑：单独一块多重采样画布，画完拷到屏幕上；拖动吃力时可以跳过 */
let fb=null,rb=null,rd=null,fw=0,fh=0,aaOK=true;const nS=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
const aaOn=()=>{if(!aaOK||nS<2)return false;if(!fb){fb=gl.createFramebuffer();rb=gl.createRenderbuffer();rd=gl.createRenderbuffer()}gl.bindFramebuffer(gl.FRAMEBUFFER,fb);if(fw!==cv.width||fh!==cv.height){fw=cv.width;fh=cv.height;gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,nS,gl.RGBA8,fw,fh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rb);gl.bindRenderbuffer(gl.RENDERBUFFER,rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,nS,gl.DEPTH_COMPONENT24,fw,fh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rd);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){aaOK=false;gl.bindFramebuffer(gl.FRAMEBUFFER,null);return false}}return true};
let tested=false;const aaOff=()=>{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);gl.blitFramebuffer(0,0,fw,fh,0,0,fw,fh,gl.COLOR_BUFFER_BIT,gl.NEAREST);if(!tested){tested=true;if(gl.getError())aaOK=false}gl.bindFramebuffer(gl.FRAMEBUFFER,null);return aaOK};
let mw=cols,mh=rows;
return {gl,fin,aa:()=>aaOK,
 /* 换到另一张地图时交还这一块大缓冲，平板上能省一百多兆 */
 rest(){if(!fb)return;gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(rb);gl.deleteRenderbuffer(rd);fb=rb=rd=null;fw=fh=0},
 mask(d,w=cols,h=rows){gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tm);if(w!==mw||h!==mh){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);mw=w;mh=h}else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d)},
 draw(s,buf,n,m){gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.frontFace(gl.CCW);gl.clearColor(0,0,0,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tn);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tm);const aa=s.aa&&aaOn();if(!aa)gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  gl.bindVertexArray(vt);gl.bindBuffer(gl.ARRAY_BUFFER,inst);if(n>cap){cap=n*1.3|0;gl.bufferData(gl.ARRAY_BUFFER,cap*IN*4,gl.DYNAMIC_DRAW)}if(n){gl.bufferSubData(gl.ARRAY_BUFFER,0,buf,0,n*IN);
   use(tile,s,1);
   const front=s.wo>.5&&s.r>15;
   gl.drawElementsInstanced(gl.TRIANGLES,front?facing.length:slab[1].length,
     gl.UNSIGNED_SHORT,front?slab[1].byteLength:0,n);
   if(m){use(tile,s,-1);gl.drawElementsInstanced(gl.TRIANGLES,slab[1].length,gl.UNSIGNED_SHORT,0,m)}}
  use(sea,s,1);gl.bindVertexArray(vs);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindVertexArray(null);if(s.after)s.after(aa?fb:null,cv.width,cv.height);if(sky4)sky4(s,aa?fb:null,cv.width,cv.height,tn);if(aa&&!aaOff())this.draw(s,buf,n,m)}};
}
