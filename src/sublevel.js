/* 地下作战区。以米为局部尺度，x 横向、y 高度、z 向镜头。
 * 一次合并每个房间的实体，只更新灯、扇叶和人物的位置。没有第二张 WebGL 画布。 */
const SublevelArt=(()=>{
  const {ring,skin,cap,beam,plate,panel,slab,tau}=TerraParts;
  const signs=[-1,1];
  const gardenCenter=i=>[JY_ROOMS[i][0]*2.81,JY_ROOMS[i][1]*2.62];
  const ink='#171d27',deep='#202c38',wall='#455768',stone='#637582',rim='#8798a0';
  const gold='#f4ae39',copper='#aa6231',amber='#ffbc55',hot='#ff6831',mint='#63f6e0',blue='#55baf1';
  const ivory='#e6dfc0',teal='#2b686f',red='#aa342d',dirt='#704337',steel='#313e4e';
  // 两侧工作灯照出暖边，后场是冷空气。发光区和阴影直接在同一遍着色中计算。
  const vert=`
    attribute vec3 color;
    attribute vec4 fx;
    attribute vec2 fy;
    uniform float tick,action,motion,safe;
    varying vec3 vn,vc,vp;
    varying float light;
    void main(){
      vec3 pivot=vec3(fx.z,fy.x,fx.w);
      vec3 p=position-pivot;
      float t=tick+fy.y;
      light=fx.x;
      int mode=int(fx.y+.1);
      if(mode==2){
        p.y*=1.+motion*(.12*sin(8.*t)+.06*sin(13.*t));
        p.x+=p.y*.17*sin(t*6.)*motion;
      }
      if(mode==4)light*=.91+.09*sin(t*3.)*motion;
      if(mode==16){
        float a=t*.71*motion;
        p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;
      }
      if(mode==21)p.y+=motion*.035*sin(t*1.7);
      if(mode==22)p.y+=action*1.76;
      if(mode==23)p.y+=(.06+.04*sin(3.*t)*motion+.93*action);
      if(mode==24)p.y+=action*.49;
      if(mode==25){
        float z=fract(t*.213+fy.y);
        p*=min(1.,min(z,1.-z)*5.);
        p.y+=z*1.16;
        p.x+=sin(t*1.33)*.066;
      }
      if(mode==26)p.y-=safe;
      vn=normalize(mat3(modelMatrix)*normal);
      vc=color;
      if(mode==27)vc=mix(color,vec3(.12,.89,.72),safe);
      vp=p+pivot;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(vp,1.);
    }`;
  const frag=`
    precision highp float;
    varying vec3 vn,vc,vp;
    varying float light;
    uniform float tick,action,fight;
    uniform vec3 lamp;
    float falloff(vec3 a,float r){return 1./(1.+dot(a,a)*r);}
    vec3 pool(vec3 pos,vec3 c,vec3 n,float r){
      vec3 q=pos-vp;
      return c*falloff(q,r)*(.27+.73*max(0.,dot(n,normalize(q))));
    }
    void main(){
      vec3 n=normalize(vn);
      float k=.24+.76*max(0.,dot(n,normalize(vec3(-.42,.89,.58))));
      vec3 l=vec3(.35,.45,.61)+vec3(.45,.45,.41)*k;
      float cz=mix(-2.62,-5.22,fight);
      float width=mix(4.48,6.82,fight);
      float ao=.79+.21*smoothstep(.0,.45,vp.y+abs(n.y)*.4);
      vec3 hl=pool(vec3(1.98,2.48,-.11),lamp,n,.187)*1.31;
      hl+=pool(vec3(-2.9,2.3,-.8),vec3(.32,.57,.72),n,.255);
      hl+=pool(vec3(-width,1.54,cz),vec3(.98,.46,.19),n,.23);
      hl+=pool(vec3(width,1.54,cz),vec3(.98,.46,.19),n,.23);
      hl+=pool(vec3(.0,2.38,cz),vec3(.18,.68,.97),n,.328);
      if(fight>.5)hl*=.694;
      vec3 c=vc*(l*ao+hl);
      c+=pow(1.-max(0.,abs(n.z)),2.)*vec3(.018,.034,.049);
      if(vp.y<.01)c*=.79+.21*smoothstep(.0,.91,abs(vp.z-cz));
      c=mix(c,vc*(1.21+.036*sin(tick*1.45))+vec3(.051,.036,.014),clamp(light,0.,1.));
      float farMask=smoothstep(mix(4.6,7.9,fight),mix(8.,12.,fight),abs(vp.x));
      c=mix(c,vec3(.045,.074,.113),.72*farMask);
      c*=1.-.51*smoothstep(3.,7.6,vp.z);
      gl_FragColor=vec4(c,1.);
    }`;
  const mode={
    shop:['#ffc770','#e79a38'],camp:['#ffb157','#ef9844'],pool:['#45e9e8','#52f9ef'],
    trap:['#ff542c','#ff722c'],door:['#d1deeb','#ffcb61'],chest:['#efb250','#ecbb52'],
    relay:['#74ddff','#67e7ee'],vault:['#ffa43d','#ffc052'],fight:['#ffad63','#fb953b']
  };
  const lit=(c,p=0)=>({g:.98,a:4,ph:p});
  function stripes(K,x,y,z,w,n=6,onWall=true,depth=.13,color=gold){
    let step=w/n;
    const a=step*.45,b=step*.257;
    for(let j=0;j<n;j++){
      let u=x-w/2+step*j;
      const p=onWall?[[u,y,z],[u+a,y,z],[u+a+b,y+depth,z],[u+b,y+depth,z]]:
        [[u,y,z],[u+a,y,z],[u+b+a,y,z-depth],[u+b,y,z-depth]];
      K.mesh([...p[0],...p[1],...p[2],...p[0],...p[2],...p[3]],color);
    }
  }
  function pipe(K,a,b,r,c=stone){
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],h=Math.hypot(u,v,w);
    K.c(r,r,h,8,...a,c,{ry:Math.atan2(u,w),rx:Math.acos(v/h)});
  }
  function wire(K,a,b,sag,w=.035,c=ink){
    let u=a;
    for(let j=1;j<=8;j++){
      const v=a.map((x,i)=>x+(b[i]-x)*j/8-(i===1?sag*Math.sin(j*Math.PI/8):0));
      beam(K,u,v,w,c);u=v;
    }
  }
  function rivets(K,x,y,z,w,n){
    for(let j=0;j<n;j++)K.c(.032,.032,.026,6,x+(j/(n-1)-.5)*w,y,z,rim,{rx:1.571});
  }
  function cargo(K,x,y,z,w,c=teal,a=0){
    K.g(()=>{
      K.b(.98,.841,.864,0,0,0,deep);
      K.b(1.01,.64,.892,0,.124,0,c);
      for(const u of signs){
        K.b(.094,.86,.97,u*.346,0,0,ink);
        K.b(.115,.164,.019,u*.346,.546,.495,gold);
      }
      K.b(1.04,.102,.966,0,.778,0,steel);
      panel(K,-.132,.225,.451,.232,.172,ivory);
      stripes(K,.145,.255,.455,.201,2,true,.093);
      for(let i=0;i<3;i++)panel(K,-.125,.25+i*.037,.456,.126,.014,deep);
    },x,y,z,{k:w,ry:a});
  }
  function cylinder(K,x,z,s,col=red){
    K.g(()=>{
      K.c(.344,.339,.885,9,0,.01,0,col);
      for(const y of [.038,.285,.676,.844])K.c(.367,.371,.046,9,0,y,0,deep);
      K.c(.3,.32,.053,9,0,.877,0,wall);
      K.c(.062,.069,.059,8,.156,.899,.056,ink);
      panel(K,0,.389,.347,.274,.165,ivory);
      K.o(.083,0,.475,.359,gold,{sz:.14});
    },x,0,z,{k:s});
  }
  function guard(K,x,z,w,steps=3,c=gold,y=0){
    for(let j=0;j<=steps;j++){
      const u=x+w*(j/steps-.5);
      K.b(.072,.781,.07,u,y,z,steel);
      K.b(.154,.148,.138,u,y,z,ink);
    }
    K.b(w+.083,.081,.081,x,y+.727,z,c);
    K.b(w,.045,.05,x,y+.382,z,stone);
  }
  function gearFan(K,x,y,z,r){
    K.c(r*1.1,r*1.14,.133,14,x,y,z,ink,{rx:1.571});
    K.t(r,.107,x,y,z+.141,wall,{k:16,m:5});
    K.t(r*.87,.022,x,y,z+.177,'#66aaac',{k:16,m:4,g:.67});
    for(let j=0;j<7;j++){
      const a=tau*j/7;
      K.b(.21*r,.86*r,.063,x,y,z+.191,stone,{rz:a,rx:.089,a:16,pv:[x,y,z+.191]});
    }
    K.c(.172,.248,.193,8,x,y,z+.221,copper,{rx:1.571});
    K.c(.113,.113,.052,7,x,y,z+.414,ink,{rx:1.571});
    for(let j=-2;j<=2;j++)K.b(.028,1.48*r,.032,x+j*r*.279,y-.734*r,z+.369,deep);
  }
  // 八边形的气密闸门。锚点留给操作台、货栈和两侧的调压轮。
  function gate(K,x,z,hue,lock=false,s=1){
    K.g(()=>{
      K.b(3.104,3.547,.502,0,0,0,ink);
      const rise=lock?{a:22}:undefined;
      for(const a of signs){
        K.b(1.289,2.886,.199,.663*a,.091,.254,steel,rise);
        K.b(.052,2.576,.091,.105*a,.163,.355,stone,rise);
        for(let j=0;j<3;j++){
          K.b(1.023,.728,.079,.711*a,.24+j*.865,.359,j%2?wall:deep,rise);
          K.b(.925,.043,.025,.711*a,.281+j*.865,.407,stone,rise);
        }
        K.b(.311,2.471,.554,a*1.429,0,.335,wall);
        K.b(.081,2.224,.182,a*1.544,.064,.578,rim);
        K.b(.062,1.884,.042,a*1.273,.326,.616,hue,{g:.906});
        K.b(.482,.604,.72,a*1.439,0,.329,deep);
        beam(K,[a*1.408,2.315,.361],[a*.611,3.234,.361],.326,stone,{depth:.578});
        beam(K,[a*1.196,2.315,.421],[a*.564,3.04,.421],.06,hue,{depth:.344,g:.83});
        beam(K,[a*1.276,2.592,.539],[a*.97,2.938,.539],.196,ink,{depth:.299});
      }
      K.b(1.626,.281,.595,0,3.086,.396,stone);
      K.b(1.937,.239,.431,0,3.332,.489,deep);
      K.b(1.216,.131,.055,0,3.175,.707,hue,{g:.984});
      for(const a of signs)rivets(K,a*.719,3.201,.701,.108,2);
      stripes(K,0,.143,.449,2.19,14,true,.109);
      if(!lock){
        K.b(.771,.823,.101,0,1.115,.433,ink,{rz:.785,pv:[0,1.544,.441]});
        K.o(.321,-.286,1.69,.531,hue,{g:.716,sz:.169});
      }
    },x,0,z,{k:s});
  }
  function hall(K,arena=false){
    const rear=arena?-5.77:-3.258,r=arena?10:7,f=arena?8:5;
    // 大板缝、铆钉、排水槽、埋地灯，中央活动区只有很浅的刻线。
    K.b(26,.367,17,0,-.436,1.05,ink);
    for(let i=-r;i<=r;i++){
      for(let j=0;j<f+2;j++){
        const x=1.195*i,z=rear+.5+j*1.074;
        const v=h2((i+23)*91+j,71);
        const c=v<.28?'#505b66':v<.62?'#56616a':v<.817?'#485565':'#596671';
        K.b(1.167,.091,1.051,x,-.092,z,c);
        plate(K,x,-.0008,z+.504,1.144,.027,'#718087');
        plate(K,x+.563,-.0007,z,.025,.989,'#63707b');
        if(v<.296){
          for(const a of signs)plate(K,x+a*.441,.001,z+.381,.071,.052,deep);
          plate(K,x+.316,.001,z-.425,.251,.039,wall);
        }
      }
    }
    // 前后轨道横贯房间，副轨分段接电，行走区不铺高物。
    for(const z of [rear+1.313,arena?4.67:2.48]){
      K.b(22,.025,.405,0,-.004,z,ink);
      for(const a of signs)K.b(22,.03,.058,0,.018,z+a*.17,stone);
      for(let j=-14;j<=14;j++){
        K.b(.058,.024,.304,j*.501,.021,z,deep);
        if(j%4===0)plate(K,j*.501,.048,z,.403,.047,arena?amber:mint,{g:.752});
        if(j%4===2)stripes(K,j*.501,.048,z+.089,.595,5,false,.173,arena?copper:gold);
      }
    }
    for(const a of signs){
      K.b(18,.021,.047,0,.006,a*1.74,arena?'#967d54':'#b69e68');
      for(let j=-4;j<5;j++)plate(K,j*1.484,.013,a*1.831,.417,.046,ivory);
    }
    // 主承力墙、通风窗和两层贯通的蒸汽管道。
    K.b(27,8.985,.54,0,-.18,rear-.931,deep);
    for(let i=-6;i<=6;i++){
      const x=i*1.892,z=rear-.447;
      K.b(1.853,4.992,.349,x,.106,z,wall);
      K.b(1.566,2.646,.125,x,.73,z+.166,steel);
      for(let j=0;j<7;j++)K.b(1.369,.051,.057,x,1.4+j*.259,z+.261,deep);
      K.b(1.852,.692,.742,x,0,z+.184,steel);
      if(i%2){
        K.b(.622,.107,.114,x,.39,z+.56,'#7eb7c6',{g:.618});
        K.b(.773,.094,.11,x,.503,z+.57,ink);
      }
    }
    for(let j=0;j<3;j++){
      const y=3.492+j*.374,z=rear+.039,r=j===1?.178:.095;
      pipe(K,[-11,y,z],[11,y,z],r,j===1?copper:stone);
      for(let k=-4;k<=4;k++)pipe(K,[2.083*k-.059,y,z],[2.083*k+.059,y,z],r+.044,ink);
    }
    const wide=arena?6.82:4.512;
    for(const a of signs){
      const edge=wide*a;
      for(const b of [1.893,wide,wide+2.669]){
        const x=b*a,z=rear-.032;
        K.b(.508,5.415,.736,x,0,z,ink);
        K.b(.359,4.817,.219,x,.291,z+.376,stone);
        K.b(.207,3.881,.099,x,.851,z+.535,deep);
        K.b(.601,.939,.839,x,0,z+.217,steel);
        K.b(.681,.153,.881,x,.781,z+.225,copper);
        K.b(.119,1.181,.072,x,1.182,z+.619,amber,lit(amber,b));
        K.b(.493,.239,.819,x,2.551,z+.223,deep);
        K.b(.618,.148,.862,x,3.216,z+.206,rim);
        K.b(.36,2.06,.426,x,2.819,z+.021,steel,{rx:.883});
        rivets(K,x,.664,z+.641,.329,3);
      }
      gearFan(K,(arena?3.939:3.128)*a,2.409,rear-.091,arena?1.116:.932);
      for(const j of [0,1]){
        const x=(wide+.729+j*.414)*a;
        pipe(K,[x,.064,rear+.611],[x,5.759,rear+.611],.18,j?wall:copper);
        for(let l=0;l<4;l++)K.c(.241,.244,.122,8,x,l*1.147+.242,rear+.611,ink);
      }
      wire(K,[.391*a,3.872,rear+.631],[edge,3.818,rear+.697],.761,.045);
      wire(K,[.243*a,3.996,rear+.811],[edge+.599*a,3.614,rear+.701],.771,.029);
      K.b(1.02,.233,.467,edge,2.893,rear+.389,deep);
      K.b(.794,.143,.081,edge,2.901,rear+.622,amber,{g:.799});
      guard(K,a*(arena?4.921:3.621),rear+1.028,arena?4.573:2.556,arena?5:3);
      // 房间前沿是剖开的护栏，端头用实体铸件压住台面。
      const corner=arena?8.923:5.292;
      K.b(.937,1.361,5.916,corner*a,0,.194,steel);
      K.b(.981,.171,5.846,corner*a,1.339,.164,wall);
      for(const j of [-2,0,2]){
        K.b(.197,.273,.219,(corner-.475)*a,1.186,j,ink);
        K.b(.211,.112,.185,(corner-.475)*a,1.45,j,amber,{g:.699});
      }
      K.b(.657,.593,.881,(corner-.798)*a,0,2.531,ink);
      stripes(K,(corner-.798)*a,.281,2.979,.514,4,true,.194);
      guard(K,(corner-.434)*a,3.516,2.377,4,copper);
      cargo(K,(wide-.694)*a,.022,rear+1.231,.633,a>0?teal:copper,a*.143);
      if(arena){
        cylinder(K,5.324*a,rear+1.41,.659);
        cargo(K,5.921*a,.027,rear+1.543,.874,teal,-a*.181);
        K.b(.248,1.352,.254,2.623*a,.158,rear+1.001,ink);
        K.fire(2.623*a,1.475,rear+1.001,1.61);
      }else{
        cylinder(K,4.334*a,-.941,.973);
        cylinder(K,4.386*a,-.228,.681,teal);
      }
    }
    if(arena){
      gate(K,0,rear,amber,false,1.37);
      const outer=ring(0,.014,0,2.291,20,.659),inner=ring(0,.015,0,2.228,20,.659);
      skin(K,outer,inner,'#ac8655');
      for(const a of signs)for(let i=0;i<3;i++)beam(K,[a*(1.164-.31*i),.021,-.437],[a*(1.674-.31*i),.021,.076],.082,stone);
    }else{
      cargo(K,-3.647,.026,-1.555,.893,copper,.092);
      cargo(K,-2.967,.026,-1.753,.58,wall,-.121);
      cargo(K,-3.693,.812,-1.542,.562,teal,-.128);
      K.b(.57,.757,.587,-4.289,.022,1.748,ink);
      K.c(.317,.339,.125,9,-4.291,.759,1.744,copper);
      K.c(.256,.279,.062,9,-4.291,.88,1.744,amber,{g:.795});
      K.fire(-4.291,.88,1.744,1.293);
    }
  }
  function medCase(K,x,y,z,k=1){
    K.g(()=>{
      K.b(.654,.459,.439,0,.01,0,ivory);
      K.b(.68,.059,.477,0,.321,0,'#b9b092');
      K.b(.247,.082,.018,0,.157,.231,red);
      K.b(.082,.24,.02,0,.078,.228,red);
      K.b(.28,.069,.115,0,.469,0,ink);
    },x,y,z,{k});
  }
  function flask(K,x,y,z,c,s){
    K.g(()=>{
      K.c(.089,.141,.231,7,0,.019,0,c,{g:.57});
      K.c(.054,.081,.083,7,0,.249,0,c,{g:.676});
      K.c(.062,.061,.047,7,0,.319,0,copper);
      K.b(.049,.059,.021,0,.127,.114,ivory);
    },x,y,z,{k:s});
  }
  function bazaar(K){
    // 右侧行商摊位，正面摆药瓶和补给箱。布篷前缘为独立三角摆片。
    const x=2.136,z=-1.293;
    for(const a of signs){
      K.b(.117,2.889,.112,x+a*1.415,.03,z+.072,copper);
      K.b(.214,.176,.186,x+a*1.415,.08,z+.073,ink);
      K.c(.146,.154,.307,8,x+a*1.268,1.916,z+.37,amber,lit(amber,a));
      for(const y of [1.897,2.197])K.c(.186,.192,.066,6,x+a*1.268,y,z+.37,ink);
      K.b(.029,.42,.026,x+a*1.268,2.256,z+.37,ink);
    }
    for(let j=0;j<9;j++){
      const p=x+(j-4)*.36,c=j%2?'#ebc675':'#bb4434';
      K.b(.363,.073,1.724,p,2.637,z-.336,c,{rx:.269});
      K.mesh([p-.181,2.45,z+.52,p,2.216,z+.52,p+.181,2.45,z+.52],c);
      K.b(.363,.074,.042,p,2.421,z+.511,c);
    }
    K.b(3.502,.123,.149,x,2.841,z-.991,steel);
    K.b(2.519,1.52,.232,x,.04,z-.454,dirt);
    for(let j=0;j<3;j++){
      const h=.469+j*.493;
      K.b(2.617,.07,.449,x,h,z-.39,stone);
      for(let k=0;k<7;k++){
        const a=x+(k-3)*.328;
        if((k+j)%3)flask(K,a,h+.073,z-.283,[amber,mint,'#ef7c6e'][k%3],.772);
        else K.b(.272,.279,.244,a,h+.072,z-.29,k%2?teal:ivory);
      }
    }
    K.b(1.853,.728,.716,x+.566,.039,z+1.5,'#a76438');
    K.b(1.934,.101,.814,x+.558,.748,z+1.512,'#db9450');
    K.b(1.85,.312,.092,x+.566,.281,z+1.87,ink);
    stripes(K,x+.53,.362,z+1.921,1.63,11,true,.139,amber);
    medCase(K,x+.991,.844,z+1.488,.723);
    for(let j=0;j<3;j++)flask(K,x-.133+j*.203,.854,z+1.576,[mint,blue,hot][j],.823+j*.153);
    cargo(K,.552,.022,.533,.582,teal,.229);
    cargo(K,3.57,.024,.791,.611,wall,-.225);
    for(let i=0;i<8;i++)K.c(.076,.076,.029,8,2.473,.852+i*.029,.438,gold);
  }
  function rest(K){
    // 临时医疗点的折叠床、保温篷、输液架与可点燃的炉心。
    K.g(()=>{
      K.b(2.737,.151,1.544,0,.014,0,ink);
      for(const a of signs){
        K.b(.103,2.801,1.753,a*1.333,.062,0,a>0?'#3b7263':'#407e6a',{rz:a*.495});
        K.b(.077,2.83,.098,a*1.323,.073,.913,ivory,{rz:a*.495});
        K.b(.091,2.826,.113,a*1.324,.072,-.846,wall,{rz:a*.495});
        const b=[1.239*a,.134,.809],u=[0,2.482,.809],c=[.668*a,.152,.851];
        K.mesh(a>0?[...c,...b,...u]:[...b,...c,...u],teal);
      }
      K.b(.138,.173,2.043,0,2.467,.012,ink);
      K.b(.022,.411,.044,0,2.113,.996,ink);
      K.c(.174,.162,.281,8,0,1.878,.996,gold,{g:.944});
      K.b(1.348,.217,.711,0,.112,.343,stone);
      K.b(.437,.168,.663,.382,.33,.368,ivory);
      K.b(.661,.082,.769,-.311,.32,.354,teal);
      K.b(.631,.412,.075,-.316,.076,.713,teal);
    },2.369,.036,-1.234,{ry:-.233});
    medCase(K,1.034,.094,-.292,1.076);
    K.c(.446,.49,.23,10,1.47,.028,.783,deep);
    K.c(.359,.423,.146,10,1.47,.252,.783,copper);
    K.logs(1.47,.385,.783,1.393);
    K.fire(1.47,.432,.783,1.871);K.fire(1.62,.394,.792,1.283);
    for(const a of signs)K.b(.118,.681,.159,1.472+a*.509,.032,.752,steel);
    K.b(1.233,.078,.096,1.471,.704,.749,ink);
    K.c(.158,.238,.195,8,1.476,.621,.74,ink);
    cargo(K,3.556,.034,.322,.848,teal,.122);
    medCase(K,3.556,.787,.312,.821);
    pipe(K,[3.667,0,-.656],[3.667,2.022,-.656],.036,rim);
    K.b(.577,.047,.053,3.628,2.011,-.656,rim);
    K.b(.19,.334,.086,3.447,1.648,-.656,mint,{g:.742});
  }
  function purifier(K){
    for(const a of signs){
      const x=2.322+a*.814;
      pipe(K,[x,.31,-1.211],[x,2.307,-1.211],.187,wall);
      for(const y of [.373,1.915,2.227])K.c(.246,.247,.076,10,x,y,-1.211,copper);
      pipe(K,[x,2.305,-1.211],[2.322,2.657,-1.211],.181,stone);
      K.t(.237,.028,x,1.402,-1.012,red,{m:4,k:10});
      for(let i=0;i<3;i++)K.b(.063,.431,.064,x,1.187,-1.011,red,{rz:i*1.047,pv:[x,1.401,-1.011]});
    }
    K.c(1.048,.905,.347,14,2.321,.031,-.202,steel);
    K.c(1.091,1.081,.143,14,2.321,.377,-.202,stone);
    K.c(.978,.961,.062,14,2.321,.528,-.202,'#3acabf',{g:.695,a:4});
    for(let i=0;i<3;i++){
      K.t(.274+.197*i,.027,2.319,.603,-.204,mint,{rx:1.571,m:3,k:14,g:.77,a:4,ph:i*1.216});
      K.c(.031,.045,.568,8,2.318+.1*(i-1),.673,-.211,mint,{g:.835});
    }
    K.c(.114,.134,.323,8,2.316,1.329,-.981,copper);
    pipe(K,[2.325,1.461,-.978],[2.331,1.461,-.252],.116,wall);
    K.c(.159,.183,.157,9,2.328,1.292,-.234,stone);
    K.c(.201,.189,1.182,11,2.32,1.324,-1.211,'#218e9c',{g:.681});
    for(let j=0;j<10;j++){
      const a=tau*j/10;
      K.o(.035,2.318+.561*Math.cos(a),.634,-.211+Math.sin(a)*.568,mint,{a:25,g:.938,ph:.37*j});
    }
    medCase(K,.949,.051,-.399,.846);
    cylinder(K,3.653,-.87,.711,teal);
  }
  function trap(K){
    // 橙色警戒条、交错绊线与藏在格栅内的金属刺，判定失败才弹起。
    K.b(2.394,.083,3.902,1.526,.012,-.319,ink);
    for(let j=0;j<4;j++){
      const z=.684-j*.864;
      K.b(2.119,.059,.678,1.526,.091,z,deep);
      stripes(K,1.544,.155,z+.325,2.009,12,false,.139);
      for(let i=0;i<5;i++){
        const x=.733+.398*i;
        K.c(.139,.149,.054,6,x,.129,z,ink);
        K.c(.001,.128,.687,5,x,-.513,z,rim,{a:23,ph:j*.17});
        K.c(.008,.074,.229,5,x,-.028,z,'#ff7341',{a:23,g:.797,ph:j*.17});
      }
      for(const a of signs){
        const x=1.533+a*1.163;
        K.b(.227,.71,.305,x,.093,z,wall);
        K.b(.254,.274,.32,x,.685,z,red);
        K.o(.075,x,.839,z+.17,hot,{g:.92,a:27});
      }
      const end=(j%2?.22:-.237);
      beam(K,[.361,.43+end,z],[2.682,.452-end,z],.037,'#ff3924',{g:.939,a:26});
    }
    K.b(.412,1.014,.433,3.268,.014,-2.088,steel);
    K.b(.511,.434,.126,3.268,.88,-1.959,ink,{rx:-.257});
    panel(K,3.268,.987,-1.888,.446,.267,hot,{g:.872,a:27});
    K.b(.059,.132,.042,3.273,1.083,-1.867,ivory);
    K.o(.037,3.268,1.033,-1.866,ivory);
    wire(K,[3.076,.331,-2.057],[2.647,.528,-1.908],.197,.034,copper);
  }
  function strongbox(K,x,y,z,k){
    // 物资库采用黑钢押运箱，上盖随原有房间动画升起。
    K.g(()=>pieces12.freight(K,2,true),x,y,z,{k:k*1.49,ry:-.12});
  }
  function stockpile(K){
    cargo(K,2.934,.018,-1.187,1.076,teal,-.12);
    cargo(K,1.467,.029,-1.501,.963,wall,.132);
    cargo(K,2.924,.977,-1.175,.762,copper,.128);
    strongbox(K,1.927,.052,.34,1.33);
    for(let j=0;j<6;j++){
      const x=j*.133+2.847;
      K.b(.118,.137+(j%2)*.126,.289,x,.07,.801,gold,{ry:j*.114});
    }
  }
  function control(K){
    for(const s of [-1,0,1]){
      const x=1.847+s*.924,z=.216-Math.abs(s)*.317;
      K.c(.276,.362,1.097,6,x,.053,z,steel);
      K.c(.397,.408,.118,6,x,1.107,z,copper);
      K.c(.334,.323,.062,6,x,1.231,z,mint,{g:.91,a:4,ph:s*1.07});
      K.o(.172,x,1.606,z,mint,{a:21,g:.815,ph:s*.771,sy:1.632});
      panel(K,x,.339,z+.327,.163,.523,ink);
      for(let j=0;j<=s+1;j++)panel(K,x,.417+.142*j,z+.333,.094,.071,amber,{g:.834});
      wire(K,[x,.296,z-.15],[2.032,.292,-1.494],.226,.039,red);
    }
    K.b(2.761,1.283,.112,1.864,1.594,-1.886,ink);
    K.b(2.586,1.119,.079,1.864,1.671,-1.774,'#154653',{g:.61});
    for(let j=0;j<3;j++){
      const x=.987+j*.856;
      K.t(.243,.028,x,2.236,-1.693,blue,{g:.882,k:12,m:4});
      for(let i=0;i<=j;i++)K.b(.068,.257,.049,x+(i-j*.5)*.114,2.108,-1.66,mint,{g:.91});
    }
    K.b(2.047,.025,.026,1.851,1.887,-1.671,mint,{g:.757});
  }
  function locker(K,secure){
    const x=1.624,z=-1.481;
    gate(K,x,z,secure?amber:blue,true,1.138);
    K.t(.62,.139,x,1.428,z+.669,steel,{m:5,k:12,a:22});
    K.c(.491,.471,.248,10,x,1.428,z+.558,ink,{rx:1.571,a:22});
    const n=secure?3:1;
    for(let i=0;i<n;i++){
      const a=i*tau/3,dx=secure?.326*Math.sin(a):0,dy=secure?.326*Math.cos(a):0;
      K.c(.151,.182,.162,7,x+dx,1.427+dy,z+.802,copper,{rx:1.571,a:22});
      K.o(.093,x+dx,1.427+dy,z+.969,secure?amber:mint,{g:.923,a:22});
    }
    if(secure)strongbox(K,x,0,z-.768,.824);
    cylinder(K,3.87,.204,.763);
    cargo(K,3.483,.034,.958,.724,copper,.25);
  }
  function props(K,k){
    if(!['door','vault','shop'].includes(k))gate(K,-.164,-3.119,mode[k][1],false,.91);
    if(k==='shop')bazaar(K);
    if(k==='camp')rest(K);
    if(k==='pool')purifier(K);
    if(k==='trap')K.g(()=>trap(K),-1.526,0,0);
    if(k==='chest')stockpile(K);
    if(k==='relay')control(K);
    if(k==='door'||k==='vault')locker(K,k==='vault');
  }
  // 摊位的动画角色由 Underground.party 管理，与游戏地牢中的其他 Spine 共用视角。
  function make(){
    const T=THREE,room=new T.Scene(),camera=new T.PerspectiveCamera();
    const base=new T.Group();
    room.add(base);
    const U={
      tick:{value:0},action:{value:0},motion:{value:1},fight:{value:0},safe:{value:0},
      lamp:{value:new T.Color(amber)}
    };
    const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:U,side:T.DoubleSide});
    const parts=new Map();
    function model(k,fn){
      if(parts.has(k))return parts.get(k);
      const g=M3.sculpture(fn);
      const piece=new T.Mesh(g,mat);
      piece.frustumCulled=false;
      parts.set(k,piece);base.add(piece);
      return piece;
    }
    const halo=new T.Group();base.add(halo);
    const c=document.createElement('canvas'),g=c.getContext('2d');
    c.width=c.height=96;
    const grad=g.createRadialGradient(48,48,0,48,48,48);
    for(const [q,v] of [[0,.97],[.14,.56],[.47,.19],[.75,.055],[1,0]])grad.addColorStop(q,'rgba(255,255,255,'+v+')');
    g.fillStyle=grad;g.fillRect(0,0,96,96);
    const fade=new T.CanvasTexture(c);
    const quad=new T.PlaneGeometry(1,1);
    const halos=[];
    let count=0;
    function haze(x,y,z,w,h,c,pow,flat=false){
      const i=count++;
      let m=halos[i];
      if(!m){
        m=new T.Mesh(quad,new T.MeshBasicMaterial({map:fade,transparent:true,depthWrite:false}));
        m.renderOrder=3+i;
        halo.add(m);halos.push(m);
      }
      const b=m.material;
      b.blending=c===0?T.NormalBlending:T.AdditiveBlending;
      b.color.set(c);b.opacity=pow;
      m.userData.pow=pow;m.userData.floor=flat;
      m.visible=true;m.scale.set(w,h,1);m.position.set(x,y,z);
      m.rotation.set(flat?-Math.PI/2:0,0,0);
    }
    let modeNow='',start=0,settled=0;
    // 界园与普通据点共用场景、镜头、深度缓冲、灯光、雾片和 draw 调用。
    // 静态汀步、三类踏台、道具分别缓存。每步只更新可见性，不为路线组合重建几何。
    const gardenPiece=(n,K,x,y,z,k=1,ry=0)=>K.g(()=>M3.lib['jy_'+n](K),x,y,z,{k,ry});
    function ritual2(K,court,w,d){
      const pool=court===2,red=court===3,ink=court===5;
      const colors=pool?['#408092','#518b99','#447584','#649fae']:red?['#874c40','#a2604b','#9d5344','#713c36']:
        ink?['#475967','#68797b','#3b5865','#758b87']:['#9d958a','#a5a092','#aca7a1','#c2b8aa'];
      const glint=pool?'#8cd9d4':red?'#d7ad64':ink?'#95c6c4':'#d7bc91';
      K.b(2*w,.377,2*d,0,-.462,0,pool?'#0c4255':'#253642');
      for(let i=-9;i<=9;i++)for(let j=-6;j<=6;j++){
        const odd=(i+j+21)%2;
        const v=ink?(i+j+16)%2:Math.floor(h2(i,j)*4);
        if(pool&&Math.abs(i)>6&&i*j%3)continue;
        K.b(.986,.089,.989,i,-.098,j,colors[v]);
        if(red){
          for(let n=-1;n<=1;n+=2)K.b(.989,.007,.008,i,-.009,j+n*.166,'#653635');
        }else if(ink&&odd)K.b(.77,.009,.77,i,-.013,j,'#657779');
        if(!ink&&j!==-4&&j!==3&&Math.abs(i)>1)continue;
        for(const s of signs){
          K.b(.925,.007,.018,i,-.006,j+.459*s,glint,{g:.37});
          K.b(.018,.007,.925,i+.459*s,-.006,j,glint,{g:.34})
        }
        if(ink&&Math.abs(i)>5&&h2(i,j)<.52)K.s(.267,i,.018,j,odd?'#23252f':'#e8e4d6',{d:0,sy:.312})
      }
      const prop=pool?'moongate':red?'men':ink?'ting':'mang';
      gardenPiece(prop,K,0,.018,-d+.308,red?2.432:2.164);
      for(let i=-4;i<=4;i++)if(i)gardenPiece('wall',K,2.64*i,.013,-d-.29,1.562);
      for(const s of signs){
       if(ink)gardenPiece('board2',K,s*2.731,.046,-4.384,1.913);
       gardenPiece('lamppost',K,s*2.137,.012,-4.796,1.35,s===1?Math.PI:0);
       for(let i=-3;i<=3;i++){
        gardenPiece('handrail2',K,s*6.776,.028,i*1.69,1.132,Math.PI/2);
        if(pool)gardenPiece(i%2?'lotus':'rock',K,s*7.476,-.287,i*1.6,1.319,i)
       }
       if(pool||red)gardenPiece('bamboo',K,s*4.948,.001,-4.973,1.785)
      }
    }
    function gallery(K,battle,court=0){
      const w=battle?10:6,d=battle?6.22:4.52;
      K.b(56,.17,44,0,-1.017,0,'#493a56');
      K.b(35,.067,28,0,-.801,0,'#35727b');
      if(battle&&court)ritual2(K,court,w,d);
      else if(battle){
        K.b(w*2,.43,d*2,0,-.43,0,'#ba8d89');
        for(let i=-9;i<=9;i++)for(let j=-6;j<=6;j++){
          K.b(.988,.05,.988,i,-.031,j,['#d5b6a5','#c9a89e','#c9ada2','#dbc4b3'][Math.floor(h2(i,j)*4)])
        }
        gardenPiece('men',K,0,.019,-d+.04,2.18);
        for(let i=-4;i<=4;i++)if(i!==0)gardenPiece('wall',K,2.29*i,.013,-d-.29,1.318);
      }else{
        for(let i=0;i<JY_ROOMS.length;i++){
          const [x,z]=gardenCenter(i);
          for(const j of JY_LINKS[i])if(j>i){
            const [xx,zz]=gardenCenter(j);
            gardenPiece('walk',K,(x+xx)*.5,-.013,(z+zz)*.5,.801,x===xx?Math.PI/2:0)
          }
        }
      }
      for(const side of signs){
        for(let i=-3;i<=4;i++){
          const zu=1.46*i+.202;
          gardenPiece(i%2?'cliff':'rock',K,side*(w-.96+h2(i,22)*.52),-.76,zu,1.42+.31*h2(i,13),i);
          if(i<3)gardenPiece(i%3?'peach':'bamboo',K,side*(w-.86+h2(i,23)*.41),-.12,zu,1.08+.51*h2(i,15),i*.776);
          if(!battle)gardenPiece('lot',K,side*(3.42+h2(i,49)*.8),-.697,zu,.96);
        }
        gardenPiece('lumen',K,side*(w-1.1),-.1,-.59,1.2);
        if(!battle)for(let j=0;j<4;j++)gardenPiece('wall',K,side*(.86+1.72*j),0,-4.82,1.01)
      }
      if(!battle){
       gardenPiece('ting',K,0,-.14,-4.98,1.77);
       if(G.jy2)for(const s of signs){
         gardenPiece('crest2',K,s*3.71,-.935,-6.119,1.851,s*.375);
         gardenPiece('bamboo',K,s*1.621,-.2,-4.939,.825);
         for(let i=-2;i<=2;i++){
           const z=i*1.901;
           gardenPiece(i%2?'lotus':'pad2',K,s*3.45,-.677,z,.661,.14*i);
           gardenPiece('lot',K,s*1.539,-.731,z-.318,.557,i*.37)
         }
       }
      }
      for(let i=0;i<73;i++){
        const x=h2(i,44)*w*2-w,z=h2(i,59)*d*2-d;
        K.o(.024+h2(i,29)*.027,x,h2(i,71)*.58,z,i%3?'#ffd1d2':'#ffda92',{sy:.64,a:25,g:.95,ph:i*.171});
      }
    }
    function gardendraw(d,battle,ms){
      const court=battle?Garden15.court(map2.fight):0,sculpture=!!(court&&map2.fight.garden2.hp);
      const {x,k}=d,stamp=`garden.${battle}.${court}.${sculpture}.${port()}.${k}.${x.vis}.${x.visited}.${x.rm.map(v=>v===null?1:0).join('')}`;
      if(stamp===modeNow)return;
      modeNow=stamp;start=ms;settled=0;
      U.fight.value=+battle;U.lamp.value.set('#ffd6bc');
      for(const obj of parts.values())obj.visible=false;
      for(const o of halos)o.visible=false;
      
      count=0;
      base.position.set(battle?13.86:0,battle?.308:0,battle?7.5:0);
      model(battle?'garden-ritual'+court:'garden-walks'+!!G.jy2,K=>gallery(K,battle,court)).visible=true;
      if(sculpture)model('garden-carving2',K=>gardenPiece('carving2',K,0,.029,-.428,.941)).visible=true;
      if(court)for(const q of arena)if(q.seat){
        model('garden-seat2-'+q.i,K=>{
         const x=cx(q)-13.86,z=cy(q)-7.5;
         gardenPiece('pad2',K,x,-.095,z,1.063);
         K.t(.694,.012,x,.021,z,'#dfba76',{rx:1.571,k:32,g:.32})
        }).visible=true
      }
      if(!battle){
        for(let i=0;i<9;i++){
          const [px,pz]=gardenCenter(i),v=x.rm[i],here=k===i,visible=!!(x.vis&(1<<i))||here;
          const done=!!(x.visited&(1<<i)),locked=v===2&&(x.rm.includes(0)||x.rm.includes(1));
          const col=here?'#ffd666':done?'#64c4be':visible?'#d98d91':'#566373';
          const attr=here?'now':done?'past':visible?'near':'mist';
          const tile=model('jy-floor'+i+attr,K=>{
            const rr=i?.958:1.157;
            K.c(rr,rr*.86,.63,8,px,-.79,pz,'#764849',{ry:.393});
            K.c(rr+.01,rr,.072,8,px,-.179,pz,col,{ry:.393,g:here?.9:.29});
            K.c(rr,rr,.102,8,px,-.106,pz,visible?G.jy2?'#45798a':'#d1afa6':'#515567',{ry:.393});
            K.c(rr*.86,rr*.86,.032,8,px,-.029,pz,visible?'#ede1c8':'#4a5365',{ry:.393});
            K.t(rr*.781,.019,px,.01,pz,col,{rx:1.571,k:32,g:.37});
            for(const s of signs)gardenPiece('lumen',K,px+.563*s,.016,pz-.479,.412);
            if(G.jy2&&visible){K.t(rr*.655,.007,px,.014,pz,'#b99c72',{rx:1.571,k:32,g:.42});for(let j=0;j<8;j++)K.b(.072,.011,.019,px+rr*.718*Math.cos(j*.7854),.01,pz+rr*.718*Math.sin(j*.7854),'#856e61',{ry:-.7854*j})}
            if(i===0)gardenPiece('hollow',K,px,0,pz-.54,.754)
          });tile.visible=true;
          if(visible&&!done&&i&&v!==null&&!(G.jy2&&typeof v==='number')){
            const n=locked?'moongate':v===2?'men':typeof v==='number'?'jing':
              v==='chest'?'chest':v==='jyTale'?'incense':v==='pool'?'lotus':'stepstone';
            const piece=model('jy-prop'+i+n,K=>{
              const s=n==='chest'?.78:n==='incense'?.719:.823;
              if(n==='chest')K.g(()=>M3.lib.chest2(K),px,.018,pz,{k:s});
              else gardenPiece(n,K,px,.009,pz-.231,s)
            });
            piece.visible=!here
          }
          haze(px,.038,pz,here?2.88:2.11,1.97,col,here?.36:.152,true);
          if(!visible)haze(px,.47,pz,2.835,1.788,'#e9bee0',.35)
        }
      }
      for(const s of signs){
        const dx=s*(battle?6.13:4.31);
        haze(dx,1.1,-3.177,5.9,3.68,'#ffb5c7',.46);
        haze(dx,.32,.94,4.33,1.63,'#f2c7e6',.312);
        haze(dx,1.8,-4.288,6.34,3.35,'#ffdda4',.278)
      }
    }
    function choose(key,time){
      if(key===modeNow)return;
      modeNow=key;
      start=time;settled=0;
      const battle=key==='combat';
      U.fight.value=+battle;
      U.lamp.value.set((mode[key]||mode.fight)[0]);
      for(const obj of parts.values())obj.visible=false;
      model(battle?'arena':'hall',K=>hall(K,battle)).visible=true;
      if(!battle)model(key,K=>props(K,key)).visible=true;
      base.position.set(battle?13.86:0,battle?.308:0,battle?7.5:0);
      for(const o of halos)o.visible=false;
      count=0;
      const w=battle?6.82:4.512,z=battle?-5.77:-3.258;
      for(const a of signs){
        haze(a*w,2.936,z+.718,2.427,1.812,amber,.379);
        haze(a*w,1.754,z+.722,1.239,2.535,amber,.31);
        haze(a*1.894,1.768,z+.677,1.473,2.791,amber,.219);
        haze(a*3.157,.107,z+1.553,3.271,1.513,0,.781,true);
        if(battle)haze(a*2.623,1.72,z+1.223,2.207,2.29,hot,.519);
      }
      if(!battle){
        haze(-4.291,.933,1.889,2.051,2.031,hot,.616);
        haze(-4.172,.021,1.771,2.707,2.071,hot,.414,true);
        haze(1.921,.027,-.317,5.692,4.257,0,.846,true);
        const glow=(mode[key]||mode.fight)[1];
        if(key==='shop'){
          haze(.863,1.982,-.755,1.521,1.491,amber,.546);
          haze(3.416,1.978,-.713,1.418,1.418,amber,.521);
          haze(1.429,.061,.523,1.781,.984,0,.866,true);

        }else if(key==='pool'){
          haze(2.29,.909,.069,2.96,2.63,glow,.403);
          haze(2.296,.059,-.211,4.66,4.554,glow,.434,true);
        }else if(key==='camp'){
          haze(1.417,.755,.842,2.351,2.116,hot,.55);
          haze(1.46,.063,.881,3.416,2.841,amber,.469,true);
        }else if(key==='trap'){
          for(let j=0;j<4;j++)haze(0,.245,.692-j*.864,3.219,1.473,hot,.289,true);
        }else if(key!=='fight'){
          haze(1.856,1.319,.461,2.556,2.053,glow,.172);
        }
      }
      
    }
    function draw(key,now,s,dx,dy,animate,mark,trap,garden){
      const ms=now*.001;
      const large=!!garden?.x?.maze5;
      if(!large){if(garden)gardendraw(garden,key==='combat',ms);else choose(key,ms)}
      const C=s.C,r=s.R,u=s.U,v=s.V;
      camera.matrixAutoUpdate=false;camera.matrixWorldAutoUpdate=false;
      camera.matrixWorld.set(r[0],u[0],-v[0],C[0],r[2],u[2],-v[2],C[2],r[1],u[1],-v[1],C[1],0,0,0,1);
      camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
      const f=s.D*6+20,n=Math.max(.08,s.D*.06);
      camera.projectionMatrix.set(2*s.F/vw,0,-2*dx/vw,0,0,2*s.F/vh,2*dy/vh,0,0,0,-(f+n)/(f-n),-2*f*n/(f-n),0,0,-1,0);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      if(large)return Vault5.draw(camera,garden,key==='combat',ms,animate);
      U.tick.value=animate?ms%600:2;
      U.motion.value=animate?1:0;
      if(!mark)settled=0;
      else if(!settled)settled=ms;
      U.action.value=key==='trap'?(trap?.spikes||0):mark?(animate?TerraParts.fade((ms-settled)*4.7):1):0;
      U.safe.value=Number(key==='trap'&&!!trap?.cleared);
      if(key==='trap'&&!garden){
        U.lamp.value.set(U.safe.value?mint:mode.trap[0]);
        for(let i=count-4;i<count;i++){
          halos[i].material.color.set(U.safe.value?mint:hot);
          halos[i].material.opacity=U.safe.value?.12:.289+.28*U.action.value;
        }
      }

      for(const o of halos){
        if(!o.visible||o.userData.floor)continue;
        o.rotation.x=cam.tilt-Math.PI/2;
        o.material.opacity=o.userData.pow*(animate?.951+.049*Math.sin(ms*2.1+o.id):1);
      }
      M3.renderInterior(room,camera);
    }
    const report=()=>[...parts].map(([k,v])=>[k,v.geometry.attributes.position.count/3,
      Object.values(v.geometry.attributes).every(a=>a.array.every(Number.isFinite)),v.visible]);
    return {draw,report,get room(){return room},get camera(){return camera}};
  }
  return {make,gardenCenter};
})();
