/* 龙门样品的纸面切面、树林、山脊与城市。全图投放与分级由 terrain.js 处理。 */
/* 新地表与玻璃地表共用遮罩。坐标固定在世界中，拖动、推拉不会重抽三角面。 */
const LMTerrain={
  common:`
float lmHash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
}
float lmFacet(vec2 p){
  // 在斜格上错开两组对角线，细分大块色面，不使用逐像素噪声。
  vec2 s=vec2(p.x-.47*p.y,p.y*1.14+.13*p.x);
  vec2 iv=floor(s), f=fract(s);
  float h=lmHash(iv);
  float u=h>.43?step(1.,f.x+f.y):step(f.y,f.x);
  return fract(h*5.74+u*.586)-.50;
}
float lmBay(vec2 p){
  return smoothstep(15.,26.,uPx);
}
vec3 lmTide(vec3 old,vec2 p,ivec2 id,vec2 l,float blend){
  // 每个临水格独立测六条真实岸线的距离，碎浪只沿岸移动。
  float dist=3., along=0.;
  for(int k=0;k<6;k++){
    vec2 dir=DIR[k];
    float a=dot(l,dir),b=dot(l,vec2(-dir.y,dir.x));
    if(a<-.28)continue;
    if(info(nb(id,k)).r>0.){
      float e=length(vec2(.8660254-a,max(0.,abs(b)-.5)));
      if(e<dist){dist=e;along=b;}
    }
  }
  vec2 s=p*vec2(1.,1.45);
  float f=lmFacet(s*1.56),f2=lmFacet(s*2.83+.08*sin(uTime*.65));
  float depth=smoothstep(-.06,1.04,dist-.103*f);
  vec3 deep=dn(vec3(.084,.157,.27),vec3(.115,.343,.508));
  vec3 aqua=dn(vec3(.136,.348,.40),vec3(.216,.686,.682));
  vec3 w=mix(aqua,deep,depth);
  w+=vec3(.66,1.,1.17)*(f*.111+f2*.057+.023*sin(p.y*6.+uTime*.77+p.x*.9));
  float phase=along*7.+p.x*1.85-uTime*1.44;
  float d=dist-.105-.031*sin(phase)-.022*sin(phase*1.66)-f2*.028;
  w=mix(w,dn(vec3(.166,.443,.485),vec3(.58,.83,.716)),.62*(1.-smoothstep(.04,.35,dist+f*.09)));
  float foam=1.-smoothstep(.009,.045,abs(d));
  foam=max(foam,(1.-smoothstep(.0,.026,abs(d-.126-.039*sin(uTime*.9+phase))))*smoothstep(-.15,.40,f2)*.72);
  w=mix(w,dn(vec3(.52,.75,.805),vec3(1.,.989,.848)),foam*.96);
  float swell=fract(p.y*.91+p.x*.22+.064*sin(p.x*3.36+uTime*.68)-uTime*.085);
  float fleck=step(.074,f)*step(-.21,f2);
  w+=vec3(.082,.106,.112)*fleck*(1.-smoothstep(.004,.026,abs(swell-.5)));
  float glitter=abs(fract(p.y*2.35+f*.19+.08*sin(uTime+p.x*4.))-.5);
  w+=vec3(.18,.23,.21)*(1.-smoothstep(.0,.046,glitter))*smoothstep(.26,.49,f2)*(.68+.30*sin(uTime*1.73+p.y));
  return mix(old,w,blend);
}
`,
  tiles:`
// 八种基色按天空光校准。相邻地块、战场和断面分别复用这些色阶。
vec3 lmHue(int b){
  if(b==0)return dn(vec3(.354,.466,.643),vec3(.878,.914,.935));
  if(b==2)return dn(vec3(.145,.342,.483),vec3(.581,.789,.876));
  if(b==4)return dn(vec3(.134,.108,.192),vec3(.324,.275,.344));
  if(b==6)return dn(vec3(.345,.281,.312),vec3(.867,.692,.411));
  if(b==7)return dn(vec3(.29,.246,.317),vec3(.661,.524,.432));
  if(b==1)return dn(vec3(.156,.260,.224),vec3(.428,.541,.279));
  if(b==3)return dn(vec3(.245,.251,.323),vec3(.596,.545,.441));
  return dn(vec3(.216,.323,.302),vec3(.617,.704,.357));
}
// 三角晶界由固定顶点构成，和摄像机无关。裂隙两侧用不同的短线提亮。
float lmJoin(vec2 p,float offset){
  vec2 q=vec2(p.x+p.y*.32,p.y*.95);
  q+=.13*sin(vec2(q.y,q.x)*2.1+offset);
  vec2 i=floor(q),f=fract(q);
  float a=lmHash(i),b=lmHash(i+vec2(1.,0.)),c=lmHash(i+vec2(0.,1.)),d=lmHash(i+1.);
  float v=f.x>f.y?mix(a,b,f.x)+(d-b)*f.y:mix(a,c,f.y)+(d-c)*f.x;
  return v-.485;
}
vec3 lmSurface(int bi,vec3 base,vec2 p,float facet,float face,float n,float key){
  if(bi==0){
    float drift=sin(p.x*3.2+p.y*2.2+n*9.);
    base+=dn(vec3(.033,.051,.09),vec3(.05,.051,.042))*drift;
    base=mix(base,dn(vec3(.274,.349,.53),vec3(.713,.798,.887)),.46*smoothstep(.18,.48,face-.24*facet));
    float glint=smoothstep(.451,.49,lmFacet(p*6.1))*step(.1,facet)*smoothstep(29.,58.,uPx);
    return base+vec3(.152,.16,.146)*glint;
  }
  if(bi==2){
    float r=lmJoin(p*2.16,1.);
    float thick=max(.012,1.36/max(uPx,13.));
    float cleft=1.-smoothstep(thick*.18,thick,abs(r));
    float glow=(1.-smoothstep(.0,thick,abs(r-.89*thick)));
    base+=dn(vec3(.05,.07,.1),vec3(.106,.097,.065))*(face+.45*facet);
    base=mix(base,dn(vec3(.078,.216,.369),vec3(.28,.6,.777)),.43*cleft);
    return base+dn(vec3(.079,.18,.23),vec3(.26,.22,.15))*glow;
  }
  if(bi==4){
    float r=lmJoin(p*2.84,.7);
    float pulse=.79+.11*sin(uTime*1.47+key*8.32)+.1*facet;
    float seam=max(1.3/max(uPx,16.),.016);
    float vein=(1.-smoothstep(.002,seam,abs(r)))*smoothstep(-.21,.22,face+.24*facet);
    base*=.94+.25*face+.1*facet;
    base*=1.-.33*(1.-smoothstep(.019,.085,abs(r)));
    base+=vec3(.29,.035,.04)*(1.-smoothstep(.012,.153,abs(r)))*pulse*.45;
    return mix(base,dn(vec3(1.04,.191,.089),vec3(.966,.244,.093)),.91*vein*pulse);
  }
  if(bi==6){
    float sel=p.y*13.3+p.x*3.1+.82*sin(3.21*p.x+.55*p.y)+2.98*n;
    float wave=fract(sel*.159155+face*.099);
    base*=1.-.094*(1.-smoothstep(.0,.44,wave));
    base+=vec3(.068,.056,.032)*smoothstep(.51,.94,wave);
    return base+dn(vec3(.018,.026,.033),vec3(.065,.046,.015))*facet;
  }
  if(bi==7){
    float band=fract(p.y*1.71+p.x*.43+.32*face+2.94*n);
    float ridge=1.-smoothstep(.0,.19,abs(band-.54));
    return base*(.93+.115*face+.12*ridge)+dn(vec3(.052,.022,.016),vec3(.071,.03,.015))*step(.32,facet);
  }
  return base;
}
vec3 lmTurf(int bi,ivec2 id,float ao,float rim,float ed,float hid,float n,vec3 old,float w){
  vec2 p=vW.xy/S;
  vec2 jitter=textureLod(tN,p*.031,0.).rg;
  float facet=lmFacet(p*1.87+jitter*1.73);
  float bigFace=lmFacet(p*.97+4.6);
  float key=lmHash(vec2(id));
  float ink=(key-.5)*.077+(n-.5)*.126+facet*.105+bigFace*.057;
  vec3 grass=lmHue(bi);
  vec3 paint=lmSurface(bi,grass,p,facet,bigFace,n,key);
  float d=.8660254-max(abs(vL.x),abs(vL.x)*.5+abs(vL.y)*.8660254);
  // 向相邻地貌借色，锯齿按世界位置固定。沿海一侧露出砂砾。
  if(d<.37){
    int edge=abs(vL.x)>.5*abs(vL.x)+.8660254*abs(vL.y)?(vL.x>0.?0:3):
             (vL.y>0.?(vL.x>0.?1:2):(vL.x>0.?5:4));
    vec4 adj=info(nb(id,edge));
    int other=int(adj.b*255.+.5);
    float rough=lmFacet(p*4.53-1.8)*.156+facet*.122;
    if(adj.r<.001 && uWo>.5 && lmBay(p)>.01){
      vec3 sand=bi==0||bi==2?dn(vec3(.42,.57,.7),vec3(.812,.92,.961)):
               bi==4?dn(vec3(.205,.164,.221),vec3(.439,.354,.337)):
               dn(vec3(.355,.349,.347),vec3(.917,.760,.486));
      paint=mix(paint,sand,(1.-smoothstep(.135,.25,d+rough))*lmBay(p));
    }else if(adj.a>0.&&bi!=other){
      float fringe=1.-smoothstep(.018,.14,d+rough);
      paint=mix(paint,lmHue(other),fringe*.61*adj.a);
    }
  }
  paint+=dn(vec3(.42,.48,.58),vec3(1.16,.906,.54))*
    (ink+dot(vL,vec2(-.023,.034)));
  paint=mix(paint,paint*vec3(.48,.56,.71),min(.76,ao*.48));
  // 磨亮的草皮边和凹槽分开着色，格子中心高度保持不变。
  float wpx=clamp(uPx*.037,1.,3.3);
  float lip=(1.-smoothstep(.28,wpx+1.,ed))*(.37+.28*rim);
  paint=mix(paint,paint*vec3(1.20,1.15,1.06)+dn(vec3(.065,.08,.1),vec3(.159,.115,.072)),lip);
  paint*=1.-(1.-smoothstep(.0,.88,ed))*.14;
  paint=mix(paint,dn(vec3(.154,.19,.266),vec3(.6,.64,.57)),hid*.38);
  return mix(old,paint,w);
}
vec3 lmBank(int bi,float top,vec3 old,float w){
  vec2 p=vec2(vU*3.64+vC.x*.43,vW.z*4.2+vC.y*.22);
  float facet=lmFacet(p);
  float wav=abs(fract(p.x*.43)-.5);
  float leaf=.062+.033*facet+.11*wav+.015*sin(vU*16.+vC.y);
  float stratum=top+facet*.106+wav*.037;
  vec3 clay=dn(vec3(.262,.21,.267),vec3(.687,.478,.293));
  vec3 rock=dn(vec3(.171,.161,.254),vec3(.459,.342,.292));
  if(bi==3){
    clay=dn(vec3(.282,.287,.38),vec3(.685,.607,.496));
    rock=dn(vec3(.17,.188,.288),vec3(.418,.387,.379));
  }
  if(bi==0||bi==2){
    clay=dn(vec3(.232,.316,.517),vec3(.655,.785,.887));
    rock=dn(vec3(.109,.184,.308),vec3(.329,.56,.723));
  }else if(bi==4){
    clay=dn(vec3(.229,.097,.171),vec3(.373,.218,.237));
    rock=dn(vec3(.089,.056,.122),vec3(.192,.145,.196));
  }else if(bi==6||bi==7){
    clay=dn(vec3(.339,.218,.22),vec3(.823,.484,.256));
    rock=dn(vec3(.232,.18,.221),vec3(.619,.341,.237));
  }
  vec3 mud=mix(clay,rock,smoothstep(.145,.179,stratum));
  if(bi==2)mud+=.13*(1.-smoothstep(.025,.078,abs(fract(p.x*.7+facet*.18)-.46)));
  if(bi==4)mud+=vec3(.38,.054,.022)*(1.-smoothstep(.01,.054,abs(stratum-.247)))*(.45+.12*sin(uTime));
  mud*=1.+facet*.143-.13*step(.398,stratum)+.1*step(.79,stratum);
  mud*=1.-.38*(1.-smoothstep(.0,.078,abs(top-leaf-.02)));
  vec3 c=mix(lmHue(bi)*(.84+.13*facet),mud,smoothstep(leaf-.008,leaf+.008,top));
  c*=1.-.175*vN.x+.03*vN.y;
  c*=1.-.28*smoothstep(.38,1.3,top);
  c+=dn(vec3(.10,.12,.175),vec3(.27,.244,.155))*(1.-smoothstep(0.,1.55,top*uPx));
  float hot=max(vT.x,vT.w*.8);
  c=mix(c,vec3(1.,.862,0.),hot*(1.-smoothstep(.5,1.5,top*uPx*.8)));
  return mix(old,c,w);
}
`
};

/* 所有零件直接写入 M3 的几何缓存。x 朝东，y 向上，z 朝南。 */
if (M3) (()=>{
  const reg=(id,fn,n)=>M3.registerScenery('lm_'+id,fn,n);
  const TAU=Math.PI*2;
  const ring=(x,y,z,r,n,s=1,rot=0)=>Array.from({length:n},(_,i)=>{
    const a=i*TAU/n+rot;
    return [x+r*Math.cos(a),y,z+r*s*Math.sin(a)];
  });
  // 每道棱可独立折转，正面与背面由点的顺序确定。
  function shell(K,A,B,color,opts){
    const arr=[];
    for(let j=0;j<A.length;j++){
      const k=(j+1)%A.length;
      arr.push(...A[j],...B[j],...A[k],...B[j],...B[k],...A[k]);
    }
    K.mesh(arr,color,opts);
  }
  function tip(K,A,Q,color,opts){
    const arr=[];
    for(let j=0;j<A.length;j++)arr.push(...A[j],...Q,...A[(j+1)%A.length]);
    K.mesh(arr,color,opts);
  }
  function beam(K,A,B,w,c,opt={}){
    const x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2];
    const length=Math.hypot(x,y,z);
    K.b(w,length,opt.depth||w,...A,c,{ry:Math.atan2(x,z),rx:Math.acos(y/length),...opt});
  }
  function pebble(K,x,z,w,c,i=0){
    K.s(w,x,w*.26,z,c,{d:0,ry:i*1.13,rz:.15+i*.2,sy:.6,sz:.76});
  }
  function grass(K,x,z,s,i){
    const col=['#6f8b38','#d3ce67','#93b344','#e5cc6e'][i%4],tri=[];
    for(let a=0;a<5;a++){
      const phase=a*2.4+i,j=Math.sin(phase),h=(.07+.055*h2(a,16+i))*s;
      const dx=x+Math.cos(phase)*.081*s,dz=z+j*.068*s;
      tri.push(dx-.026*s,.001,dz,dx+.026*s,.002,dz,dx+Math.cos(phase)*.055*s,h,dz+j*.025*s);
    }
    K.mesh(tri,col);
  }
  function wild(K,x,z,s,i){
    const c=['#fff0ba','#f8a12e','#f8dd67','#ed7252'][i%4];
    K.c(.01*s,.015*s,.108*s,3,x,0,z,'#688238',{open:true});
    K.o(.05*s,x,.127*s,z,c,{sy:.6,ry:i*.72});
  }
  function stump(K,x,z,i){
    K.g(()=>{
      K.c(.054,.064,.43,6,-.2,.047,0,'#704830',{rz:-1.571});
      K.c(.043,.046,.44,6,-.205,.047,0,'#d7a970',{rz:-1.571});
      K.c(.019,.027,.131,4,.03,.066,0,'#643c29',{rz:.55});
      K.s(.065,-.11,.087,.01,'#92a541',{d:0,sy:.4});
    },x,0,z,{ry:i*.61+.2});
  }
  function shroom(K,x,z,s){
    K.c(.017*s,.026*s,.064*s,5,x,0,z,'#fff2cd');
    K.c(.026*s,.074*s,.048*s,6,x,.061*s,z,'#dc542d');
    K.o(.014*s,x-.02*s,.099*s,z+.013*s,'#faf1c9');
  }
  function tree(K,x,z,s,i,pine=false){
    const n=i%3;
    K.g(()=>{
      if(pine){
        const leaves=[['#1b534a','#2f8061','#86b85f'],['#1d4b4e','#257067','#67a972'],['#305a40','#679840','#bad04b']][n];
        K.c(.038,.072,.442,5,0,0,0,'#6c402b',{open:true});
        for(let j=0;j<3;j++){
          const y=.162+j*(.177+n*.015),r=(.341-j*.063)*(1-n*.025),q=.664*i+j*.491;
          const base=ring(0,y,0,r,6,.96,q),fold=ring(0,y+.081,0,r*.84,6,.96,q+.073);
          shell(K,base,fold,leaves[Math.max(0,j-1)]);
          tip(K,fold,[.027*(n-1),y+.456+j*.036,0],leaves[j]);
        }
      }else{
        const colors=[['#497039','#83a83c','#c9d853'],['#23583f','#498451','#91bc4d'],['#985335','#de6a2e','#ffbe4b']][n];
        K.c(.051,.082,.55,5,0,0,0,'#794c35',{rz:(n-1)*.121,open:true});
        beam(K,[0,.205,0],[.181,.469,.052],.066,'#76412c');
        // 八边冠幅在视觉上连成一块，不在表面叠许多小球。
        const low=ring(0,.36,0,.219,7,.93,i),mid=ring(.011,.557,.005,.351,7,.95,i+.187);
        const high=ring(-.045,.786+n*.03,-.019,.245,7,1.07,i-.038);
        shell(K,low,mid,colors[0]);shell(K,mid,high,colors[1]);
        tip(K,high,[-.096,.928+.029*n,-.016],colors[2]);
        K.s(.176,.237,.482,.124,colors[1],{d:0,sy:.941,ry:i*.642});
      }
    },x,0,z,{k:s,ry:i*.94});
  }
  for(let i=0;i<4;i++){
    reg('wood'+i,K=>{
      for(let j=0;j<4;j++){
        const a=3.28+j*1.0+h2(i,j)*.074;
        const x=Math.cos(a)*.562,z=Math.sin(a)*.599;
        const pine=(i+j*2)%5<2 || i===3;
        tree(K,x,z,(.75+.38*h2(j,i+2))*(j===1?1.14:.93),i*5+j,pine);
      }
      const l=i%2?1:-1;
      K.s(.164,l*.52,.124,.221,'#527e3c',{d:0,sy:.84});
      K.s(.113,l*.617,.114,.146,'#95b944',{d:0});
      if(i%2)stump(K,-.54,.18,i);
      else pebble(K,.481,.223,.17,'#978773',i);
      grass(K,-l*.576,.282,.98,i);
      shroom(K,l*.365,.411,1.17);
      shroom(K,l*.471,.423,.73);
    },160);
    reg('sprig'+i,K=>{
      grass(K,.018,-.019,1.15,i);
      grass(K,.134,.041,.91,i+2);
      if(i===0||i===2){
        wild(K,-.113,.005,.91,i);
        wild(K,-.038,.077,1.27,1+i);
        wild(K,.057,.093,.81,i);
      } else if(i===1){
        pebble(K,-.097,.025,.144,'#9c8566',2);
        pebble(K,.031,.102,.078,'#c8b092');
      } else {
        K.o(.092,-.111,.041,.018,'#849b37',{sy:.68,ry:.34});
        K.o(.068,-.172,.039,.077,'#bbbd4f',{sy:.85,ry:.96});
      }
    },400);
  }
  for(let i=0;i<3;i++){
    reg('single'+i,K=>tree(K,0,0,1,i,i===1),160);
  }
  reg('crop',K=>{
    K.b(.887,.026,.492,0,0,0,'#906233');
    for(let j=0;j<5;j++){
      const z=j*.092-.18;
      K.b(.834,.073,.067,0,.02,z,j%2?'#dba537':'#efc04d');
      for(let k=0;k<6;k++){
        K.o(.05,k*.137-.34,.111,z,'#ffdb61',{sy:1.17,rz:.24,sz:.58});
      }
    }
    for(const x of [-.455,.46])K.b(.045,.196,.048,x,0,.233,'#744728');
    K.b(.95,.04,.036,0,.115,.237,'#c4904e');
  },100);

  // 石峰由几层不等高的折线构成。雪线沿每道棱下垂，背坡用冷灰。
  function peak(K,x,z,h,w,i,cap){
    const offset=h2(i,13)*1.7;
    const base=ring(x,-.021,z,w,7,.86,offset);
    const point=[x+w*(.34-h2(i,7)*.63),h,z-.131*w];
    const mid=[],snow=[];
    base.forEach((p,j)=>{
      const rad=.82+.21*h2(j,i+15);
      p[0]=x+(p[0]-x)*rad;
      p[2]=z+(p[2]-z)*rad;
      const t=.24+h2(j,i+8)*.28;
      const b=.61+.163*h2(i,j+4)-(j%3===0?.164:0);
      function on(f,s){
        return [point[0]+(p[0]-point[0])*(1-f)*s,h*f,point[2]+(p[2]-point[2])*(1-f)*s];
      }
      mid.push(on(t,1.04+h2(j,i+9)*.34));
      snow.push(on(b,1.17));
    });
    shell(K,base,mid,['#50536a','#5c5665','#726259'][i%3]);
    shell(K,mid,snow,['#867d89','#a48b78','#827983'][i%3]);
    tip(K,snow,point,cap?'#edf5ed':'#c7b298');
  }
  for(let i=0;i<3;i++)reg('ridge'+i,K=>{
    peak(K,-.057,-.075,1.196+i*.142,.58,i+6,true);
    peak(K,.456,-.039,.72+.28*h2(i,7),.412,i*3+4,i!==1);
    peak(K,-.477,.107,.49+.29*h2(i,13),.323,i+12,false);
    peak(K,.13,.382,.48+.134*i,.35,i+3,false);
    for(let j=0;j<5;j++){
      const a=j*1.145+.57;
      pebble(K,.687*Math.cos(a),.619*Math.sin(a),.114+.078*h2(i,j),j%2?'#9d8a72':'#74675e',j);
    }
    tree(K,-.295,.488,.46,i,true);
    tree(K,-.431,.389,.29,i+1,true);
  },128);
  reg('reef',K=>{
    for(let j=0;j<4;j++){
      const a=j*1.89;
      const r=j===0?.268:.084+h2(j,33)*.084;
      const x=j===0?0:.321*Math.cos(a),z=j===0?0:.305*Math.sin(a);
      K.s(r,x,.044,z,j%2?'#68676a':'#484350',{d:0,sy:1.1,ry:a,rz:.24});
      K.s(r*1.3,x,.01,z,'#c5efdf',{d:0,sy:.06,g:.3});
    }
  },160);

  // 远离时只需树冠、石峰的剪影。近处的枝杈、蘑菇和碎石在同一支点长出来。
  reg('lowPeak',K=>{
    for(const [x,z,r,h] of [[-.06,-.08,.56,1.13],[.435,-.064,.36,.76],[-.46,.142,.32,.57],[.101,.324,.31,.46]]){
      const a=ring(x,0,z,r,6,.89,.16);
      if(h>1){
        const s=ring(x-.02,h*.747,z-.031,r*.30,6,.89,.16);
        shell(K,a,s,'#8b7a6a');
        tip(K,s,[x-.026,h,z-.042],'#f9e7c9');
      }else tip(K,a,[x+.044,h,z-.06],'#8d7d6c');
    }
  },128);
  reg('lowTree',K=>{
    K.c(.04,.05,.34,3,0,0,0,'#78553e',{open:true});
    K.o(.32,0,.486,0,'#739b3f',{sy:1.41});
  },192);
  for(let i=0;i<4;i++)reg('lowWood'+i,K=>{
    for(let j=0;j<4;j++){
      const a=3.28+j+h2(i,j)*.074;
      const x=Math.cos(a)*.562,z=Math.sin(a)*.599;
      const s=(.75+.38*h2(j,i+2))*(j===1?1.14:.93);
      if((i+j*2)%5<2||i===3){
        tip(K,ring(x,.039,z,.27*s,6),[x,.912*s,z],'#386b47');
      }else{
        K.c(.042,.044,.33*s,3,x,0,z,'#7f5335',{open:true});
        K.o(.326*s,x,.513*s,z,['#96ae41','#608d43','#df8e39'][(i*5+j)%3],{sy:1.31,ry:i+j});
      }
    }
  },144);
  reg('lowHerb',K=>{
    grass(K,0,0,1.54,0);
    K.o(.061,.049,.061,.047,'#d8c553');
  },576);

  /* 龙门。后排两道龙角承托悬空冠楼，下方保留中轴门洞和集结广场。 */
  reg('city',K=>{
    const bronze='#bd7437',gold='#ffbe45',ivory='#f6d8a1',red='#b22920';
    const iron='#354355',blue='#254554',slate='#172939',jade='#177675',tile='#174b4c';
    const lamp=(g=1,ph=0)=>({g,a:14,ph});
    const light=(w,h,d,x,y,z,c='#ffcc59',ph=0)=>K.b(w,h,d,x,y,z,c,lamp(.97,ph));
    // 移动平台分层收边，轮廓小于格子的边界，给行军线留出位置。
    for(const [r1,r2,h,y,c] of [
      [.85,.785,.058,.001,slate],[.909,.85,.03,.059,bronze],
      [.909,.909,.069,.089,iron],[.927,.912,.023,.158,'#ffe09b'],
      [.902,.923,.023,.181,'#817a6b'],[.868,.871,.013,.204,'#b6a88b']
    ])K.c(r1,r2,h,6,0,y,0,c);
    for(let i=0;i<6;i++){
      const a=i*TAU/6;
      K.g(()=>{
        for(let j=-2;j<3;j++){
          K.b(.111,.092,.059,j*.16,.032,.743,slate);
          K.b(.089,.036,.012,j*.16,.075,.777,bronze);
        }
        for(let j of [-1,1])light(.183,.025,.016,j*.216,.135,.791);
      },0,0,0,{ry:a+Math.PI/6});
    }
    const deck=.217;
    // 门前的石板铺装。广场和南向道路比四周楼檐低一层。
    K.b(.304,.011,1.11,0,deck,.045,'#464f59');
    for(const s of [-1,1]){
      K.b(.016,.015,1.16,s*.126,deck,.07,gold);
      K.b(.075,.018,.593,s*.204,deck,.122,ivory);
    }
    K.c(.31,.31,.012,12,0,.231,.413,'#cf9945');
    K.c(.274,.274,.014,12,0,.244,.413,'#574f48');
    K.c(.231,.231,.01,12,0,.259,.413,'#a36748');
    for(const s of [-1,1]){
      K.b(.026,.009,.206,s*.069,.272,.412,gold,{ry:s*.67});
      K.b(.02,.009,.21,s*.07,.271,.41,gold,{ry:-s*.67});
      K.b(.072,.022,.288,s*.234,deck,.589,bronze,{ry:s*.14});
    }
    for(let j=0;j<4;j++)K.b(.252,.02,.043,0,.216+j*.009,.8-j*.048,'#f6d4a7');
    // 每幢玻璃塔分深色骨架、侧翼、纵向光轨和断续的室内灯带。
    function tower(x,z,w,d,h,i,a){
      const base=[blue,'#49576e','#236a6b','#425265','#426279'][i%5];
      const glass=['#427990','#8bb3b9','#267e82','#6192ab','#255566'][i%5];
      const hue=['#55eff6','#ff7352','#ffc549','#55efe0','#f76f4f'][i%5];
      K.g(()=>{
        K.b(w,h,d,0,0,0,base);
        K.b(w*.87,h*.925,d*1.042,0,.033,0,glass);
        K.b(w*1.04,h*.894,d*.77,0,.018,0,blue);
        for(const s of [-1,1]){
          K.b(.025,h*.912,.047,s*w*.435,.013,d*.49,s===-1?'#c5d5cc':slate);
          K.b(.027,h*.647,d*.94,s*w*.526,.019,0,iron);
        }
        const steps=Math.max(3,Math.floor(h/.109));
        for(let j=1;j<steps;j++){
          const y=j*h/steps;
          const hot=h2(i,j+42)>.36;
          K.b(w*.78,.026,.012,0,y,d*.526,j%4===1?'#67a9b2':slate);
          if(hot)light(w*(j%3===0?.63:.31),.018,.015,(j%3===0?0:(j%2?-.161:.161))*w,y+.005,d*.552,
            j%4?hue:'#ffdc80',j);
          if(j%2===0)K.b(w*1.06,.027,d*.68,0,y,-d*.037,'#9eadab');
        }
        K.b(w*1.08,.064,d*1.08,0,h-.065,0,slate);
        K.b(w*.85,.041,d*.96,0,h,0,'#a0ab9d');
        light(w*1.035,.021,d*1.09,0,h-.043,0,hue,i);
        if(i%2){
          K.b(w*.516,.112,d*.68,-w*.113,h+.04,0,iron);
          K.c(.007,.014,.238,5,-w*.19,h+.145,0,slate);
          K.o(.024,-w*.19,h+.388,0,'#ff7146',lamp(1));
        }else{
          K.b(w*.46,.074,d*.68,w*.22,h+.041,0,jade);
          light(.019,h*.605,.022,w*.355,h*.31,d*.56,hue,i*.51);
        }
        // 竖向灯箱只用几何图案，不增添文案。
        if(i%3!==1){
          const side=i%2?-1:1;
          K.b(.078,.334,.055,side*w*.531,h*.526,d*.506,slate);
          light(.058,.31,.022,side*w*.531,h*.536,d*.619,hue,i);
          for(let j=0;j<3;j++)K.b(.031,.033,.019,side*w*.531,h*.575+j*.084,d*.722,ivory,{rz:.785,g:.72});
        }
      },x,deck,z,{ry:a});
    }
    tower(-.458,-.404,.244,.246,1.523,1,-.36);
    tower(.429,-.421,.234,.236,1.698,2,.31);
    tower(-.638,-.174,.214,.216,1.002,3,-.44);
    tower(.631,-.14,.236,.24,.869,5,.41);
    tower(-.409,-.099,.195,.208,.822,4,-.08);
    tower(.406,-.046,.201,.199,.69,6,.12);
    tower(-.616,.137,.176,.16,.39,7,-.32);
    tower(.57,.167,.212,.171,.424,8,.14);

    // 主塔两侧为上宽下窄的金属折板。切角朝向天空，让负形在小尺寸仍可辨认。
    K.g(()=>{
      K.b(.526,1.042,.425,0,0,0,slate);
      K.b(.418,1.42,.397,0,.175,0,blue);
      K.b(.247,1.695,.265,0,.133,-.014,'#346e77');
      for(let j=0;j<10;j++){
        K.b(.41,.03,.432,0,.435+j*.106,.013,j%2?slate:jade);
        light(.198,.017,.017,0,.44+j*.106,.235,j%3?'#88ddcd':gold,j);
      }
      for(let j=0;j<4;j++){
        const h=.58+j*.279;
        K.b(.565,.045,.464,0,h,0,slate);
        K.b(.548,.025,.444,0,h+.036,0,bronze);
      }
      for(const s of [-1,1]){
        K.b(.129,1.65,.368,s*.174,.026,.081,'#173949');
        K.b(.052,1.438,.09,s*.233,.107,.229,bronze);
        light(.024,1.395,.024,s*.235,.116,.281,'#ffb637');
        light(.022,1.405,.028,s*.161,.206,.274,'#50f4ed');
        K.b(.082,1.068,.22,s*.287,.294,-.112,'#e0b472');
        K.b(.075,.652,.228,s*.292,.68,-.114,slate);
        const a=[.195*s,1.415,.083],b=[.251*s,1.875,.095],c=[.312*s,2.14,.105];
        beam(K,a,b,.145,slate,{depth:.202});
        beam(K,b,c,.095,bronze,{depth:.146});
        beam(K,[s*.152,1.54,.27],[s*.27,1.943,.271],.049,gold);
        tip(K,ring(.306*s,2.058,.108,.078,4,1.21,.785),[.373*s,2.33,.104],gold);
        K.c(.009,.019,.222,5,s*.337,2.061,.101,'#f4aa37');
        K.b(.057,.45,.089,s*.063,1.451,.154,'#101e29');
        K.b(.092,.25,.236,s*.126,1.537,-.018,iron);
        light(.02,.142,.033,s*.123,1.686,.111,'#62ebe6');
      }
      K.b(.49,.081,.372,0,1.48,.013,bronze);
      K.b(.522,.031,.41,0,1.535,.013,gold);
      // 悬日、镂空冠环和背后的天线。
      K.t(.151,.026,0,1.819,.278,slate,{m:4,k:12});
      K.t(.136,.021,0,1.819,.298,'#ffd66e',{m:4,k:12,g:.67});
      K.o(.081,0,1.819,.304,'#fb5137',{g:.96,sy:1.21});
      K.c(.009,.026,.457,6,0,1.807,-.116,slate);
      K.o(.021,0,2.277,-.116,'#ff6455',{g:1,a:4});
      for(const s of [-1,1]){
        beam(K,[0,1.388,.292],[.147*s,1.191,.292],.035,gold);
        beam(K,[0,.875,.295],[.15*s,1.189,.292],.035,gold);
      }
      K.o(.064,0,1.19,.313,'#ffae24',{sy:1.73,g:.92});
    },0,deck,-.482);
    // 高架架在矮楼之间，路面、护栏、车道与桥墩分别成形。
    const road=[[-.762,-.084],[-.713,.214],[-.578,.376],[-.363,.375],[-.224,.209],
                [.178,.147],[.383,.305],[.554,.315],[.725,.209],[.782,-.041]];
    for(let j=0;j<road.length-1;j++){
      const [x,z]=road[j],[x1,z1]=road[j+1];
      const len=Math.hypot(x1-x,z1-z);
      if(j!==4)K.b(.065,.254,.059,x,deck,z,'#8a8980');
      K.g(()=>{
        K.b(len+.024,.064,.134,0,.429,0,'#293741');
        K.b(len+.021,.022,.149,0,.493,0,'#596770');
        for(const s of [-1,1]){
          K.b(len+.036,.044,.017,0,.489,s*.069,ivory);
          light(len+.014,.016,.018,0,.469,s*.071,s<0?'#e86d32':'#44edff');
        }
        K.b(len*.51,.007,.015,0,.515,0,'#ffbf4c');
      },(x1+x)/2,0,(z1+z)/2,{ry:-Math.atan2(z1-z,x1-x)});
    }
    K.b(.079,.031,.04,.399,.521,.293,'#ec452a',{a:15});
    K.b(.034,.015,.033,.402,.552,.293,'#fce5bd',{a:15});
    // 传统门楼：每层屋面由弧形檐口、勾金滴水和两片陡坡组成。
    function roof(y,w,d,h){
      const corners=[[-1,-1],[-.58,-1],[0,-1],[.58,-1],[1,-1],[1,0],
                     [1,1],[.58,1],[0,1],[-.58,1],[-1,1],[-1,0]];
      const rim=(W,D,Y,rise)=>corners.map(([u,v])=>[u*W,Y+rise*Math.pow(Math.abs(u*v),3),v*D]);
      const low=rim(w,d,y,h*.48),edge=rim(w*1.014,d*1.008,y+.022,h*.52);
      const slope=rim(w*.704,d*.633,y+h*.414,.006);
      const ridge=rim(w*.474,.021,y+h,0);
      shell(K,low,edge,gold);
      shell(K,edge,slope,tile);
      shell(K,slope,ridge,'#23605c');
      K.b(w*1.28,.032,.05,0,y+h-.014,0,'#f7a728');
      for(const s of [-1,1]){
        beam(K,[s*w*.546,y+h-.011,0],[s*w*.742,y+h+.047,0],.026,gold);
        beam(K,[s*w*.449,y+h,.009],[s*w*.935,y+h*.425,d*.945],.022,'#db9953');
        K.o(.03,s*w*.989,y+h*.582,d*.974,gold,{sy:1.22});
      }
    }
    K.g(()=>{
      for(const s of [-1,1]){
        K.b(.119,.126,.231,.225*s,0,0,'#c7b288');
        K.b(.098,.165,.189,.219*s,.099,0,red);
        for(const x of [.152,.27]){
          K.c(.031,.035,.273,6,x*s,.023,.107,red);
          K.c(.04,.04,.031,6,x*s,.032,.107,gold);
        }
        K.c(.038,.038,.079,7,.331*s,.165,.116,'#ff4b18',{g:.84});
        K.c(.022,.031,.037,6,.331*s,.132,.116,gold);
      }
      K.b(.619,.072,.247,0,.235,0,'#942022');
      light(.23,.048,.014,0,.244,.128,'#ffb93d');
      roof(.302,.411,.172,.138);
      K.b(.358,.123,.157,0,.395,0,red);
      for(let i=0;i<5;i++)light(.044,.071,.019,(i-2)*.069,.433,.082,ivory,i);
      roof(.505,.32,.126,.138);
    },0,.239,.091);
    for(const s of [-1,1]){
      K.g(()=>{
        K.b(.178,.204,.163,0,0,0,red);
        light(.139,.063,.022,0,.114,.081,ivory);
        roof(.206,.159,.126,.079);
        K.c(.006,.016,.19,5,0,.281,0,bronze);
        K.b(.134,.084,.012,.074,.381,0,s<0?'#bf3525':'#ff9a22',{a:5,pv:[0,.423,0]});
      },s*.462,.244,.464,{ry:s*.31});
      K.c(.022,.023,.138,6,s*.303,deck,.583,slate);
      K.o(.044,s*.303,.371,.583,'#ffd88c',{g:.85,sy:1.21});
    }
  },1);
})();
