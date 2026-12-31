/* 福地山岚。只在界园第一次入场时绘制纹理。一批薄雾和花瓣合在人物下方，
   随镜头缓移，不读写规则随机流，也不会覆盖格子上的操作标签。 */
const GardenAir=(()=>{
  let layer,sun,edge;
  function texture(petal){
    const c=document.createElement('canvas');
    c.width=petal?32:512;c.height=petal?24:176;
    const ctx=c.getContext('2d');
    if(petal){
      ctx.fillStyle='#fff4ed';ctx.beginPath();ctx.moveTo(1,14);
      ctx.bezierCurveTo(8,3,21,-2,30,6);ctx.lineTo(26,9);
      ctx.bezierCurveTo(34,16,17,27,1,14);ctx.fill()
    }else{
      for(let i=0;i<68;i++){
        const p=h2(i,241)*2-1,f=1-p*p;
        const x=256+p*203,y=84+(h2(i,219)-.5)*62*f+18*Math.sin(p*6);
        const w=(24+67*h2(i,221))*(.45+.55*f),h=7+45*h2(i,223)*f;
        ctx.save();ctx.translate(x,y);ctx.scale(w,h);
        const g=ctx.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,'rgba(255,252,250,.48)');g.addColorStop(.48,'rgba(255,248,246,.17)');
        g.addColorStop(1,'rgba(255,235,243,0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
      }
    }
    return PIXI.Texture.from(c)
  }
  function init(){
    layer=new PIXI.Container();layer.zIndex=-10;layer.interactiveChildren=false;
    const mist=texture(false),bloom=texture(true);
    for(let i=0;i<40;i++){
      const s=new PIXI.Sprite(i<10?mist:bloom);s.anchor.set(.5);
      s.phase=h2(i,239);s.depth=h2(i,220);layer.addChild(s)
    }
    // 斜照与薄霭只覆在近景两侧。树木、飞瀑也吃到一层柔光，干员和文字仍在前面。
    const glow=document.createElement('canvas');glow.width=glow.height=256;
    const ctx=glow.getContext('2d'),a=ctx.createRadialGradient(128,128,0,128,128,127);
    a.addColorStop(0,'#fff');a.addColorStop(.28,'rgba(255,254,250,.64)');
    a.addColorStop(.67,'rgba(255,247,242,.18)');a.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=a;ctx.fillRect(0,0,256,256);
    const tex=PIXI.Texture.from(glow);
    sun=new PIXI.Sprite(tex);edge=new PIXI.Sprite(tex);
    for(const s of [sun,edge]){s.anchor.set(.5);layer.addChild(s)}
    PX.stage.addChildAt(layer,0)
  }
  function draw(now){
    const battle=scene==='arena'&&map2.fight?.garden2;
    if(!battle&&scene!=='map'||!G?.isJY){if(layer)layer.visible=false;return}
    if(!layer)init();
    layer.visible=true;layer.alpha=battle?.29:1;
    const stop=StrikeArt.reduce(),t=stop?0:now*.001,k=Math.min(1,Math.max(0,(cam.k-8)/32));
    const w=vw*dpr,h=vh*dpr,loop=x=>x-Math.floor(x);
    const driftX=cam.x*cam.k/vw,driftY=cam.y*cam.k/vh;
    sun.position.set(w*(.064+.063*Math.sin(t*.061-driftX*.41)),-.03*h);
    sun.width=w*1.36;sun.height=h*1.92;sun.tint=0xffe8cb;sun.alpha=(.12+.31*k)*day;
    edge.position.set(w*1.015,h*(.75+.12*Math.cos(t*.065-driftY*.44)));
    edge.width=1.26*w;edge.height=1.49*h;edge.tint=day<.5?0xdba4e1:0xffabc8;
    edge.alpha=(.08+.25*k)*(.59+.41*day);
    for(let i=0;i<40;i++){
      const s=layer.children[i],u=s.phase,d=s.depth;
      if(i<10){
        const side=i%2?1:-1,a=.31+.105*(i%3);
        const x=.5+side*a+.115*Math.sin(6*u+t*.081-driftX*.84);
        const y=.075+(i>>1)*.216+.058*Math.sin(9*d-t*.11-driftY*.81);
        s.position.set(x*w,y*h);s.rotation=(u-.5)*.35;
        s.width=w*(.62+d*.39);s.height=h*(.28+u*.26);
        s.tint=day<.5?0xc4a6d4:i%3?0xffdfef:0xfff3e5;
        s.alpha=(battle?1:.53)*(.24+.34*k)*(.63+.37*day)*(.7+.3*Math.sin(i*9+t*.21))
      }else{
        s.visible=!stop&&k>.16;
        if(!s.visible)continue;
        const a=t*(.037+d*.033),x=loop(u+a*.6-driftX*.232+.019*Math.sin(i+t*.97));
        const y=loop(d+a-driftY*.19+.008*Math.cos(i+t*2));
        s.position.set(x*w,y*h);s.rotation=i+t*.75;
        s.width=(5+9*d)*dpr*k;s.height=s.width*(.26+.45*Math.abs(Math.cos(i+t*1.42)));
        s.tint=i%3?0xff9fbd:0xfff8d8;s.alpha=(.4+.53*d)*Math.min(1,y*8,(1-y)*8)*(.6+.4*day)
      }
    }
  }
  return {draw}
})();

/* 独立的界园地形材质。北线继续使用原程序、原纹理、原着色器。
   vM.w 仅在界园地图里作水陆分区的补充记号，1 栈道，2 岁气祸乱。 */
const JY_TERRAIN={
 tile:`in vec2 vL;in vec3 vW;in float vU,vZ;flat in float vK,vR,vH,vB;flat in vec2 vN,vC;flat in vec4 vT,vM;out vec4 o;
 float jHash(vec2 p){vec3 j=fract(vec3(p.xyx)*vec3(.1031,.1127,.1399));j+=dot(j,j.zyx+31.32);return fract((j.x+j.y)*j.z);}
 void main(){
   bool map=uWo>.5;
   float n=jHash(vC+1.),hid=map?clamp(vT.y,0.,1.):0.;
   float px=uP.z/max(.25,vZ),hb=map?vM.z:vR;
   vec2 p=vW.xy,uv=vL,at=gl_FragCoord.xy/uP.xy/uDpr;
   float d=.8660254-max(abs(uv.x),.5*abs(uv.x)+.8660254*abs(uv.y));
   float theme=map?floor(vM.w*.25):0.,flags=mod(vM.w,4.);
   bool shoal=theme==3.;
   float rift=shoal?0.:theme;
   float cloud=map?step(1.5,flags):0.,deck=map?step(.5,flags)*(1.-cloud):0.;
   vec3 paper=vec3(1.,.932,.826),red=vec3(.875,.37,.373),cedar=vec3(.545,.69,.576);
   vec3 c=map?uRC[clamp(int(vR+.5),0,9)]:vec3(.875,.748,.71);
   vec2 grain=texture(tN,p*vec2(.16,.128)).rg;
   float g=texture(tN,p*.028).r,marble=grain.r*.6+grain.y*.4;
   vec2 wind=vec2(.0021*uTime,.0005*uTime);
   float v=texture(tN,vec2(p.x*.0131,p.y*.037)+wind).g;
   float w=texture(tN,vec2(p.x*.017,p.y*.085)-wind*1.3).r;
   float fog=smoothstep(.32,.87,v*.67+w*.33);
   bool pool=map&&vR>8.5,cliff=map&&vR>7.5&&vR<8.5;
   vec3 pearl=dn(vec3(.38,.334,.47),vec3(1.,.851,.906));
   if(pool){
     float waves=texture(tN,p*vec2(.087,.49)-wind*2.).r;
     float gloss=smoothstep(.48,.9,waves)*smoothstep(.29,.72,grain.g);
     c=mix(vec3(.168,.452,.51),vec3(.425,.786,.77),g*.65+marble*.35);
     c+=vec3(.29,.193,.197)*gloss;
     c=mix(c,vec3(.918,.838,.818),fog*.36);
   }else if(cliff){
     c=mix(vec3(.331,.29,.39),vec3(.63,.563,.65),.38*g+.38*n+.24*marble);
   }else{
     // 青石、砂砾和花径用同一组世界坐标采样。近看有石板拼接、浮花与淡金描边。
     vec3 base=mix(c,paper,.31+n*.15);
     vec3 green=mix(vec3(.47,.635,.492),vec3(.839,.826,.46),smoothstep(.1,.83,g));
     vec3 blush=mix(vec3(.883,.585,.608),vec3(1.,.83,.805),n*.5+marble*.5);
     if(hb==1.)base=mix(green,blush,smoothstep(.25,.79,grain.y+g*.17));
     else base=mix(base,green,smoothstep(.5,.87,marble*.65+g*.35)*.69);
     c=mix(base,mix(vec3(.721,.703,.658),paper,n*.53+marble*.34),deck*.86);
     c=mix(c,mix(blush,red,smoothstep(.38,.78,marble)),cloud*.83);
     if(vK<.5){
       vec2 b=p*vec2(1.83,2.67);
       b.x+=mod(floor(b.y),2.)*.49;
       vec2 h=abs(fract(b)-.5);
       float seam=smoothstep(.463,.499,max(h.x,h.y));
       float paving=max(deck,1.-smoothstep(0.,.47,abs(hb-5.)));
       c*=1.+paving*smoothstep(23.,60.,px)*((jHash(floor(b))-.5)*.069-.145*seam);
       vec2 fl=p*4.1;vec2 id=floor(fl);fl=fract(fl)-.5;
       float phi=jHash(id)*6.28318;
       vec2 flr=vec2(fl.x*cos(phi)-fl.y*sin(phi),fl.x*sin(phi)+fl.y*cos(phi));
       float petal=1.-smoothstep(.127,.209,length(flr*vec2(.83,1.61)));
       c=mix(c,mix(paper,vec3(1.,.52,.622),n),petal*step(.83-cloud*.29,jHash(id+2.))*smoothstep(16.,65.,px));
     }
   }
   // 地图采用原有十个分区，战场由独立的负编号选材。位置和光照来自实际镜头。
   if(uWo>1.5&&vK<.5){
     float close=smoothstep(21.,56.,px);
     vec2 bl=p*vec2(1.38,2.04);
     bl.x+=.5*mod(floor(bl.y),2.);
     vec2 tile=abs(fract(bl)-.5);
     float joint=smoothstep(.461,.5,max(tile.x,tile.y));
     if(pool){
       // 沿汀步有两层涟漪和粉色反光，水深处压低亮度。
       float ed=.5+.5*sin((v+marble*.24)*36.-uTime*1.41);
       float caustic=smoothstep(.822,.98,ed)*smoothstep(.27,.72,grain.y);
       c=mix(c,vec3(.05,.325,.416),.22+.24*g)+vec3(.225,.212,.171)*caustic*close;
     }else if(!cliff){
       float urban=1.-step(.5,vR),high=1.-step(.5,abs(vR-7.));
       vec3 pave=mix(vec3(.49,.464,.435),vec3(.887,.836,.733),.32+.43*n+.25*grain.g);
       float p0=urban*.49+deck*.52+high*.22;
       c=mix(c,pave,close*p0*(1.-.55*cloud));
       c*=1.-joint*close*min(p0,.64)*.27;
       float line=1.-smoothstep(.007,.027,abs(d-.085));
       c=mix(c,vec3(.994,.894,.598),line*(.52*high+.33*deck)*close);
       if(cloud>.5){
         vec2 q=p*1.16;vec2 cell=abs(fract(q)-.5);
         float ink=smoothstep(.467,.5,max(cell.x,cell.y));
         float halo=1.-smoothstep(.016,.039,abs(length(uv)-.69));
         c=mix(c,vec3(.602,.249,.338),close*.224*ink);
         c+=close*vec3(.15,.092,.04)*halo;
       }
     }
   }
   if(map&&vK<.5){
     // 石阶在阴面透出青紫色，汀步作可走的浅滩，仍给玩家画出完整的六角边界。
     if(rift>.5){
      float seam=abs(fract(uv.y*3.73+.07*grain.r)-.5);
      float flash=1.-smoothstep(.008,.035,seam);
      vec3 jade=mix(vec3(.145,.197,.267),vec3(.36,.388,.526),grain.g*.49+n*.45);
      jade+=vec3(.053,.48,.424)*flash*grain.r;
      jade=mix(jade,vec3(.185,.587,.56),(1.-smoothstep(.0,.18,d))*.49);
      c=mix(c,jade,min(1.,.44*rift+.11));
     }else if(shoal){
      float bands=texture(tN,p*vec2(.051,.367)-wind*3.).g;
      float shimmer=smoothstep(.76,.99,sin(23.*bands+grain.r*3.76+uTime*.82));
      c=mix(c,mix(vec3(.165,.489,.512),vec3(.652,.862,.786),marble)+vec3(.265,.284,.21)*shimmer,.74);
     }
     // 北侧高崖在相邻低处留下接触阴影。取相邻地面高程，独立于探索迷雾。
     if(px>12.){
      vec2 ce;ivec2 id=cellOf(vC,ce);float ao=0.;
      for(int j=0;j<6;j++){
       float dz=info(nb(id,j)).g*6.375-vH;
       float near=.8660254-dot(uv,DIR[j]);
       ao=max(ao,(1.-smoothstep(.0,.11+.154*clamp(dz,.0,3.9),near))*smoothstep(.08,.94,dz));
      }
      c*=1.-ao*vec3(.287,.265,.199);
     }
   }
   if(uWo<-.5){
     float court=-uWo;
     bool market=court<1.5,pond=abs(court-2.)<.5,walk=abs(court-3.)<.5,peak=abs(court-4.)<.5;
     bool outer=vM.w<1.5,pad=vM.w>2.5;
     vec3 brass=vec3(.937,.73,.382),ink=vec3(.153,.228,.277),milk=vec3(.908,.885,.803);
     vec2 bl=p-vec2(13.86,7.5);
     vec2 axes=walk?vec2(bl.y*2.97,bl.x*.512):bl*vec2(.81,.81);
     if(market)axes=bl*vec2(1.57,2.413);
     if(walk||market)axes.y+=mod(floor(axes.x),2.)*.5;
     vec2 id=floor(axes),tx=abs(fract(axes)-.5);
     float piece=jHash(id),line=max(tx.x,tx.y);
     float seam=smoothstep(.477,.499,line);
     float edge=1.-smoothstep(.004,.018,abs(d-.044));
     float rr=length(uv),med=1.-smoothstep(.61,.635,rr);
     float ring=1.-smoothstep(.007,.026,abs(rr-.559));
      if(court>5.5){
        // 昔字如烟的云台与岁陵三场棋盘使用相同六角站位，石缝落在世界坐标。
        bool scroll=court<6.5,go=abs(court-7.)<.5,hunt=abs(court-8.)<.5;
        vec2 mat=bl*vec2(.799,.792)+.5,cut=abs(fract(mat)-.5),tile=floor(mat);
        float lo=min(cut.x,cut.y),hi=max(cut.x,cut.y),rnd=jHash(tile);
        float joint=smoothstep(.481,.499,hi),trim=1.-smoothstep(.009,.027,abs(hi-.413));
        float knot=1.-smoothstep(.014,.039,abs(lo+hi-.781));
        vec3 green=vec3(.108,.310,.289),celadon=vec3(.347,.638,.592),bone=vec3(.931,.90,.823);
        vec3 black=vec3(.077,.133,.168),leaf=vec3(.878,.74,.391),ruby=vec3(.712,.142,.242);
        float patina=.14+.36*rnd+.395*marble+.11*piece;
        if(scroll){
         bool strip=abs(tile.x)==3.;
         c=strip?mix(vec3(.174,.417,.388),vec3(.722,.807,.549),patina):
                  mix(vec3(.439,.516,.588),vec3(.978,.965,.932),patina);
         if(strip)c=mix(c,leaf,trim);
         if(outer){
          float brace=1.-smoothstep(.042,.076,hi-lo);
          c=mix(vec3(.197,.272,.32),vec3(.366,.481,.487),patina);
          c=mix(c,black,.69*brace);
          c=mix(c,milk,.66*trim);
         }else if(abs(tile.x)<2.5){
          float sun=smoothstep(.29,.465,lo)*smoothstep(.224,.41,hi);
          c=mix(c,vec3(1.,.872,.495),sun*.9+.45*knot);
         }
         c=mix(c,vec3(.226,.329,.429),.63*joint);
         c+=vec3(.235,.164,.046)*edge;
        }else{
         bool marked=!go&&(hunt?(tile.x<0.&&tile.x>=-3.):(tile.x>=2.||tile.x<-4.));
         float band=smoothstep(.7,1.22,-bl.y-.24*bl.x+.28*marble);
         c=mix(black,vec3(.398,.416,.341),patina);
         c=mix(c,green,.29*mod(tile.x,2.));
         c=mix(c,vec3(.871,.884,.729),(.711+.216*rnd)*band);
         if(marked){
           // 红边云雷纹方砖，四角内收，中心留白。
           float diag=1.-smoothstep(.014,.04,abs(hi-lo));
           float diamond=1.-smoothstep(.012,.028,abs(lo+hi-.244));
           float hook=1.-smoothstep(.008,.034,abs(abs(hi-.23)+abs(lo-.144)-.093));
           float cloud=max(diamond,max(hook,diag*step(.085,hi)*step(hi,.345)));
           c=mix(c,mix(green,celadon,patina),1.-smoothstep(.347,.38,hi));
           c=mix(c,mix(celadon,bone,patina),cloud*.747);
           c=mix(c,vec3(.903,.975,.854),1.-smoothstep(.012,.061,hi+lo));
           c=mix(c,ruby,1.-smoothstep(.024,.043,abs(hi-.399)));
         }else{
           float star=1.-smoothstep(.026,.048,abs(length(cut)-.143));
           c=mix(c,leaf,max(trim*.161,knot*.695));
           if(go&&mod(tile.x,2.)==0.&&mod(tile.y,2.)==0.)c=mix(c,black,.81*star);
         }
         c=mix(c,vec3(.116,.142,.192),.71*joint);
         c+=vec3(.25,.24,.39)*(1.-smoothstep(.005,.015,abs(hi-.475)));
         if(outer)c=mix(c,black,.422);
         c=mix(c,go?vec3(.513,.847,.811):leaf,edge*(pad?.77:.47));
        }
        if(pad){
         c=mix(c,scroll?bone:mix(black,green,marble),med*(scroll?.49:.619));
         c=mix(c,scroll?brass:mix(celadon,leaf,.51),.64*ring);
        }
      }else if(market){
       c=mix(vec3(.395,.413,.43),vec3(.746,.735,.681),.23+.50*piece+.27*marble);
       c=mix(c,vec3(.607,.39,.257),outer?.45:.035);
       c*=1.-seam*.27;
       c+=vec3(.073,.065,.049)*edge;
     }else if(pond){
       float waves=texture(tN,p*vec2(.139,.386)+vec2(.007,-.027)*uTime).r;
       float caustic=smoothstep(.82,.995,sin(waves*23.+grain.g*5.1))*smoothstep(.19,.78,marble);
       c=mix(vec3(.116,.298,.363),vec3(.392,.69,.742),.35*piece+.43*waves+.22*v);
       c+=vec3(.104,.227,.215)*caustic;
       c=mix(c,ink,seam*.4);
       c+=vec3(.123,.196,.2)*(1.-smoothstep(.005,.025,abs(line-.456)));
       if(outer)c*=vec3(.67,.8,.821);
       c+=vec3(.13,.294,.296)*edge;
       if(pad){
         c=mix(c,ink,1.-smoothstep(.677,.705,rr));
         c=mix(c,mix(vec3(.65,.641,.626),milk,marble),med);
         c=mix(c,brass,ring+.57*(1.-smoothstep(.009,.029,abs(rr-.675))));
       }
     }else if(walk){
       float streak=texture(tN,p*vec2(.93,.054)).r;
       c=mix(vec3(.346,.175,.156),vec3(.813,.504,.336),.32*piece+.43*streak+.25*marble);
       c*=1.-.406*seam;
       c=mix(c,brass,edge*.46);
       if(pad)c=mix(c,vec3(.833,.7,.532),med*.73);
     }else{
       // 破岁阵祀的金线、石板及两侧青色错台，棋局则收成墨灰青。
       float cheq=mod(id.x+id.y,2.);
       float bevel=1.-smoothstep(.01,.03,abs(line-.424));
       float cross=1.-smoothstep(.019,.04,abs(tx.x-tx.y));
       float fillet=(1.-smoothstep(.037,.071,abs((tx.x+tx.y)-.777)))*step(.241,min(tx.x,tx.y));
       if(outer)c=mix(vec3(.146,.187,.214),vec3(.369,.436,.466),.42*marble+.48*cross);
       else if(peak){
         bool lane=abs(bl.x)<2.43;
         c=lane?mix(vec3(.582,.613,.675),milk,.28+marble*.52):mix(vec3(.298,.538,.532),vec3(.716,.829,.65),.25+.43*piece+.32*marble);
         c=mix(c,brass,(lane?.63:.27)*bevel);
         c=mix(c,vec3(1.,.86,.49),fillet*.81);
       }else{
         c=mix(vec3(.344,.412,.48),vec3(.594,.613,.602),.43*cheq+.57*marble);
         c=mix(c,ink,bevel*.28);
       }
       c*=1.-seam*.24;
       c=mix(c,peak?brass:vec3(.49,.781,.729),.754*edge);
       if(pad){
        c=mix(c,mix(milk,vec3(.53,.549,.602),.45*marble),med*.68);
        c=mix(c,peak?brass:ink,ring*.81);
       }
     }
     if(vK>.5)c=mix(ink,c,.22);
   }
   c*=.932+marble*.099+.044*n;
   if(map&&pool)c=mix(c,vec3(.092,.49,.52),.13);
   if(map&&cloud>.5)c+=.044*sin(vec3(1.,.7,.81)*vW.y*39.+uTime*.517)*vec3(1.,.36,.53);
   if(uWo< -6.5){fog*=.47;pearl=mix(pearl,vec3(.184,.388,.411),.704);}
   c=dn(c*vec3(.35,.339,.54)+vec3(.037,.055,.095)+deck*vec3(.122,.039,.026),c);
   if(vK<.5){
     float sel=max(vT.x,.93*vT.w),reach=vT.z;
     float e=max(0.,d)*px;
     float ink=(1.-smoothstep(.11,1.47,e))*mix(.15,.66,smoothstep(9.,42.,px));
     if(!pool){
       c=mix(c,dn(vec3(.183,.133,.236),vec3(.452,.363,.383)),ink*.72);
       c+=vec3(.079,.062,.045)*smoothstep(.1,.93,e)*(1.-smoothstep(1.,2.4,e));
     }
     c=mix(c,dn(vec3(.553,.843,.83),vec3(1.,.979,.878)),reach*(.096+.75*(1.-smoothstep(.68,1.73,e))));
     c=mix(c,vec3(.965,.498,.168),sel*(.262+.711*(1.-smoothstep(1.,3.6,e))));
     c=mix(c,vec3(1.,.936,.196),sel*(1.-smoothstep(.63,2.32,e)));
     c+=vec3(.084,.066,.024)*sel;
   }else if(map){
     // 一个世界坐标的层面穿过六个侧面。水平线不随每一格重新起算，竖向岩缝错层。
     float top=max(0.,vH-vW.z),depth=max(.1,vH-vB);
     float h=vW.z,detail=smoothstep(7.,31.,px);
     float u=dot(p,vec2(.61,.783));
     vec2 wallUV=vec2(u*.091,h*.284);
     vec2 flake=texture(tN,wallUV+p*.036).rg;
     float slice=h+.271*grain.r+.116*grain.y+.157*flake.g+.043*sin(p.x*4.1+p.y*.762);
     float bed=slice*2.67,coal=jHash(vec2(floor(bed),floor(u*1.6+.071*flake.r)));
     float cut=abs(fract(bed+.5)-.5);
     float joint=(1.-smoothstep(.012,.095,cut))*detail;
     float block=vU*(1.58+n*.85)+.466*flake.r+.157*floor(bed*.792)+.53*n+.061*sin(5.72*slice+u*2.4);
     float line=abs(fract(block+.5)-.5);
     float crack=(1.-smoothstep(.007,.061,line))*(.32+.68*detail)*smoothstep(.034,.4,top);
     float corner=1.-smoothstep(.0,.061,min(vU,1.-vU));
     vec3 rock=mix(vec3(.235,.281,.354),vec3(.522,.605,.636),flake.r*.43+coal*.29+grain.g*.28);
     rock=mix(rock,vec3(.667,.456,.349),smoothstep(.47,.86,flake.g*.369+grain.g*.323+g*.308)*.64);
     rock=mix(rock,mix(vec3(.161,.143,.261),vec3(.193,.432,.484),coal),min(.9,rift*.43));
     rock*=1.057-vN.x*.203+vN.y*.034+.071*fract(bed);
     rock*=1.-.232*joint-.398*crack-.227*corner;
     rock*=.83+.22*flake.g+.081*grain.r;
     float terrace=abs(fract(slice*8.3+flake.g*.47)-.55);
     rock+=vec3(.071,.057,.038)*(1.-smoothstep(.003,.177,terrace))*detail;
     rock+=vec3(.137,.109,.069)*(1.-smoothstep(.002,.101,abs(fract(bed)-.124)))*detail;
     rock*=1.-.31*smoothstep(.004,min(3.3,depth),top)-.15*(1.-smoothstep(.0,.39,h-vB));
     rock=mix(rock,vec3(.169,.215,.26),(1.-smoothstep(.021,.131,abs(top-.163)))*.485);
     rock=mix(rock,vec3(.963,.805,.618),.88*(1.-smoothstep(.013,.068,top)));
     rock=mix(rock,vec3(.452,.714,.741),.32*(1.-smoothstep(.11,.63,h)));
     c=dn(rock*vec3(.393,.423,.58)+vec3(.027,.043,.088),rock);
   }else{
     float top=vH-vW.z;
     float dd=smoothstep(.05,1.9,top);
     c=mix(c,dn(vec3(.099,.102,.177),vec3(.45,.38,.51)),.32+.564*dd);
     c*=.891-.127*vN.x+.027*vN.y+.06*grain.g;
     c*=1.-.063*smoothstep(.78,1.,fract((vW.z+marble*.043)*5.7));
     c=mix(c,pearl,(1.-smoothstep(.015,.054,top))*.56);
     c=mix(c,pearl,(1.-smoothstep(.02,.55,vW.z))*.5);
   }
   float far0=smoothstep(1.,1.43,vZ/uP.w);
   float mist0=(1.-smoothstep(1.,4.,vW.z))*.18+.064;
   vec3 unseen=mix(pearl,dn(vec3(.27,.32,.426),vec3(.772,.759,.846)),.17+g*.53);
   c=mix(c,unseen,hid*(.52+fog*.263)*(vK>.5?.235:rift>.5?.224:pool?.53:cliff?.68:mix(.42,.793,smoothstep(7.,22.,px))));
   c=mix(c,pearl,min(.58,fog*(mist0+.223*cloud)+.31*far0)*(1.-.65*max(vT.x,vT.w)));
   if(uMir<0.)c=mix(pearl,c,.27*exp(-abs(vW.z)*1.8));
   o=vec4(c,1.);
 }`,
 sea:`out vec4 o;
 void main(){
   vec2 p;float z;vec3 discardWater=water(gl_FragCoord.xy,p,z);
   vec2 wind=vec2(.0017,.00042)*uTime;
   // 远处的云海用旋转后的低频流纹扰动取样，避免拉远后在水面看见周期方块。
   float panorama=1.-smoothstep(5.,21.,uPx);
   vec2 n0=texture(tN,p*.0037-wind).rg;
   vec2 q=mix(p,p*.513,panorama)+8.*(n0-.5);
   vec2 n=texture(tN,q*vec2(.011,.031)+wind).rg;
   float veil=texture(tN,mat2(.034,-.009,.018,.074)*q-wind).r*.28+n.y*.34+n.x*.17+n0.r*.21;
   vec3 pink=dn(vec3(.232,.191,.313),vec3(.955,.751,.804));
   vec3 c=mix(dn(vec3(.116,.149,.245),vec3(.626,.645,.76)),pink,smoothstep(.12,.69,n.r));
   c=mix(c,dn(vec3(.383,.331,.427),vec3(1.,.953,.922)),smoothstep(.26,.82,veil)*.91);
   c=mix(c,dn(vec3(.235,.19,.31),vec3(.978,.783,.848)),panorama*(.18+.3*n0.g));
    if(uWo<-.5){
      vec2 st=gl_FragCoord.xy/(uP.xy*uDpr);
      // 六角汀步外的池水，月洞后面的山影。取实际屏幕比例，竖屏不拉平远山。
      vec2 a=vec2((st.x-.5)*uP.x/uP.y,st.y);
      bool pool=abs(uWo+2.)<.25||abs(uWo+5.)<.25,high=abs(uWo+4.)<.25||abs(uWo+6.)<.25;
      vec3 jade=dn(vec3(.074,.147,.22),vec3(.151,.329,.388)),ivory=dn(vec3(.385,.348,.519),vec3(.99,.901,.872));
      float horizon=smoothstep(.54,.91,st.y);
      float wave=texture(tN,p*vec2(.099,.41)-wind*9.).g;
      vec3 lower=pool?mix(jade,ivory,.035+.175*wave):mix(c,ivory,.32);
      if(pool)lower+=vec3(.086,.144,.131)*smoothstep(.86,.99,sin(24.*wave+n0.g*3.3));
      c=mix(lower,c,horizon);
      for(int i=0;i<3;i++){
        float t=float(i);
        float x=a.x*(1.51+.38*t)+4.11*t+uC.x*.007;
        float profile=texture(tN,vec2(.147*x,.118+t*.222)).r;
        float tooth=texture(tN,vec2(.52*x,.207+t*.134)).g;
        float ridge=.768-.053*t+(.178*profile+.077*tooth-.065)*(high?1.61:.95)+abs(a.x)*.047;
        float f=ridge-st.y;
        vec3 tint=mix(jade,pink,(high?.632:.318)+.051*t);
        vec3 m=mix(ivory,tint,(.35+.18*t)*(1.-smoothstep(.01,.23,max(0.,f))));
        float top=1.-smoothstep(.003,.041,max(0.,f));
        m=mix(m,pink,top*(high?.67:.27));
        c=mix(c,m,smoothstep(-.004,.003,f)*horizon);
      }
      float haze=texture(tN,vec2(.17*a.x-wind.x,.91*st.y)).r;
      if(uWo< -6.5){
        // 岁陵殿檐外的青色云谷；终局的暮色从斜照的缝隙中透出。
        float field=texture(tN,p*.049+vec2(.007,-.003)*uTime).g;
        float deep=smoothstep(.51,.97,a.y+.067*field);
        float belt=smoothstep(.196,.72,field*.54+haze*.38+.099*sin(a.x*4.+a.y*1.1));
        vec3 valley=mix(vec3(.089,.227,.256),vec3(.447,.746,.739),belt);
        vec3 mistTint=uWo< -8.5?vec3(.76,.274,.214):vec3(.42,.211,.381);
        c=mix(valley,mix(vec3(.048,.056,.133),mistTint,belt*.83),deep);
        c+=vec3(.155,.248,.232)*(1.-smoothstep(.00,.097,abs(a.y-.51+.17*haze)));
        if(uWo< -8.5){
          vec2 cell=a*vec2(69.,39.)+vec2(uTime*.475,-uTime*1.72);
          float flare=1.-smoothstep(.028,.127,length(fract(cell)-.5));
          c+=vec3(1.,.54,.2)*flare*step(.957,texture(tN,(floor(cell)+.5)/256.).r*.5+.409+fract(dot(floor(cell),vec2(.1031,.11369)))*.32);
        }
      }
      c=mix(c,ivory,.57*(1.-smoothstep(.01,.17,abs(st.y-.667-haze*.13))));
      if(high){
        // 横向流云接住山脚，中央留出格面与晦明标记的轮廓。
        float band=st.y+.023*sin(3.*a.x+haze)+.035*haze;
        float mist=texture(tN,vec2(.117*a.x-wind.x*3.,band*4.)).r;
        float silk=(1.-smoothstep(.001,.006,abs(fract(10.*band)-.48)))*smoothstep(.37,.76,mist);
        float sunray=.43*(1.-smoothstep(.03,.295,abs(band-.398)));
        c=mix(c,ivory,sunray*mist+.245*silk);
        c=mix(c,dn(vec3(.49,.374,.525),vec3(1.,.927,.691)),.57*silk);
      }
    }
   o=vec4(c,1.);
 }`
};

const Garden15=(()=>{
 const land=LAND_JIEYUAN;
 const A=GardenAscent4,{height,base,bands}=A;
 const events={core:'incense',crys:'jing',wrecks:'stone',jyWhisper:'floret',jyIncense:'incense',jyGo:'jing',
   jyLiang:'lumen',jyMirror:'jing',jyScroll:'stone',jyGuide:'stone',jyHungry:'stall',jyPath:'moongate',jyBreeze:'bamboo'};
 const eventKey=e=>'jy_'+(events[e]||'lamppost');
 const shadow=(list,x,y,z,s,al=.52)=>list.push({x:x+.044,y:y+.025,z:z+.016,rx:s,ry:s*.71,rot:0,al});
 const glow=(list,x,y,z,r,c,pow)=>{if(list.lights.length<480)list.lights.push({x,y,z,r,c,pow})};
 const walk=A.walk,lowPath=new Set(A.gap);
 function bridge(L,shadows,C,k,time){
  const done=new Set(),pier=new Set();
  const level=q=>height(q)+GardenLift4.lift(q);
  const add=(name,x,y,z,r,opts={})=>L.push({k:'jy_'+name,x,y,z,r,s:1,light:1,...opts});
  // 沿格中心连线铺设。高格若跨过相邻面的上棱会吞掉斜板，所以只在低格半跨内爬升。
  for(const path of walk){
   const stone=path===A.gap;
   for(let j=1;j<path.length;j++){
    let a=C[path[j-1]],b=C[path[j]];
    const id=Math.min(a.i,b.i)*C.length+Math.max(a.i,b.i);if(done.has(id))continue;done.add(id);
    if(level(a)>level(b))[a,b]=[b,a];
    const dx=cx(b)-cx(a),dy=cy(b)-cy(a),r=-Math.atan2(dy,dx);
    const lo=level(a),hi=level(b),h=hi-lo,slope=Math.atan2(h,W);
    const span=(name,t,z,opts)=>add(name,cx(a)+dx*t,cy(a)+dy*t,z,r,opts);
    const support=(q,t,z)=>{
     const y=height(q)-.024;
     if(z-y>.071)span('pier4',t,y,{sy:z-y})
    };
    if(!stone){
     for(const q of [a,b])if(!pier.has(q.i)){
      pier.add(q.i);support(q,q===a?0:1,level(q)-.018)
     }
    }
    if(h>.12||Math.abs(height(a)-height(b))>.12||stone){
     span(stone?'stairStone4':'stair4',.24,lo,{sx:W*.505/.91,sy:h||.01,sz:stone?1.19:1});
     span(stone?'stairFinish4':'finish4',.744,hi,{sx:W*.525/.9,sz:stone?1.19:1});
     if(stone){
      for(const t of [.07,.44,.946]){
       const side=j%2?1:-1;
       const x=cx(a)+dx*t+Math.sin(r)*.438*side,y=cy(a)+dy*t+Math.cos(r)*.438*side;
       const z=lo+h*Math.min(1,t/.44)+.014;
       add('lumen',x,y,z,r,{s:.459});glow(shadows,x,y,z+.175,.62,'#4de4cd',.52)
      }
     }else{
      support(a,.206,lo+h*.463);
      support(a,.426,lo+h*.912);
      support(b,.711,hi-.02);
      for(const t of [0,.479,.94])span('railPost4',t,lo+h*Math.min(1,t/.479)-.023);
      span('railRise4',.24,(lo+hi)/2+.216,{sx:Math.hypot(.481*W,h),slope:Math.atan2(h,.481*W)});
      span('railRise4',.74,hi+.216,{sx:.521*W})
     }
    }else{
     span('walk',.5,(lo+hi)*.5-.005,{sx:Math.hypot(W,h)/W,sy:k>17?1:.71,sz:k>17?1.21:1.52,slope});
     support(a,.388,lo+h*.388-.019);support(b,.611,lo+h*.611-.019)
    }
    if(!stone&&k>17&&j%3===2&&!b.pl){
      const X=cx(b)+Math.sin(r)*.419,Y=cy(b)+Math.cos(r)*.419;
      add('lamppost',X,Y,hi-.063,r,{s:.751});
      glow(shadows,X+.071,Y,hi+.5,.59,'#ff9e4b',.21+.61*(1-day))
    }
   }
  }
  GardenLift4.layout(L,time,k)
 }
 function banks(L,shadows,k,C,q,time){
   const i=q.i,x=cx(q),y=cy(q),z=height(q),rift=A.flag(q);
   const push=(n,x,y,z,r,s,opt)=>L.push({k:'jy_'+n,x,y,z,r,s,light:.97,...opt});
   if(k>=11)for(const j of A.rims[i]){
     const b=C[j],nx=(cx(b)-x)/W,ny=(cy(b)-y)/W,r=Math.atan2(nx,ny),h=z-height(b);
     const seed=h2(i+j*3,736),u=x+nx*.794,v=y+ny*.794;
     if(!rift||h>1.1)push('handrail2',u,v,z-.013,r,1,{sy:q.deck?.85:1});
     if(h>1&&seed<.59&&k>15){
      const X=x+nx*.94,Y=y+ny*.94;
      push('ledge4',X,Y,z-.164,r,1,{sy:1.17});
      if(seed<.145&&!q.pl&&!rift&&k>17)push('pine',X+nx*.139,Y+ny*.139,z-.101,r,.437+h2(i,871)*.412,{slope:(j%2?1:-1)*.27});
      else if(seed>.39)push('rock',X,Y,z-.075,r,.434)
     }
   }
   if(rift&&k>9){
    if(i===land.sites.岁陵裂隙){
      push('rift4',x,y,z,0,1);
      for(const d of [-1,1]){
       push('shard4',x+d*.719,y-.18,z,d*.68,.832);
       glow(shadows,x+d*.51,y-.11,z+.321,1.48,'#31f7d9',.71+.159*Math.sin(time*1.77+d))
      }
    }else if(!lowPath.has(i)&&h2(i,636)<.74){
      push('shard4',x+(h2(i,838)-.5)*.89,y-.409,z,6*h2(i,818),.566+.454*h2(i,14));
      if(h2(i,338)>.67)glow(shadows,x,y,z+.152,.93,'#42bfba',.42)
    }
   }
   if(A.wet(q)&&k>13&&!q.pl&&!q.deck)push('stepstone',x,y,z,.377,.629)
 }
 function cascade(L,shadows,C,k,time){
  for(const [i,j] of A.falls){
   const a=C[i],b=C[j],nx=(cx(b)-cx(a))/W,ny=(cy(b)-cy(a))/W,r=Math.atan2(nx,ny);
   const high=height(a),low=height(b),h=high-low,phi=h2(i+j,224),speed=.84+.27*phi;
   const push=(name,d,z,s,opts)=>L.push({k:'jy_'+name,x:cx(a)+nx*d,y:cy(a)+ny*d,z,s,r,light:1,...opts});
   const drops=[0,.224+.241*phi,.598+.197*h2(j,920),1];
   const width=.713+.39*h2(i+2*j,417);
   if((a.r===17&&[31,34].includes(a.c)&&nx>0)||(a.r===23&&a.c===28&&nx<0)){
    for(let n=0;n<3;n++)push('ledge4',.993,low+h*(.217+.328*n),1.052,{sy:3.21,sz:1.68});
    if(k>18)push('pine',1.214,high-.665,.558);
    continue
   }
   // 三段水帘逐层向外，衔接处翻出薄沫。水纹从崖顶一路跟随到真实的低格水面。
   for(let j=0;j<3;j++){
    const to=high-h*drops[j+1],dh=h*(drops[j+1]-drops[j]),d=.867+j*.087;
    push('fall',d,to-.061,1,{sx:width*(1.03+j*.115),sy:dh*1.041+.136,sz:1.14});
    if(k>16&&j<2){
     push('ledge4',d+.031,to-.084,.935,{sy:.63});
     push('foam',d+.14,to+.017,.588+.109*Math.sin(time*2.13+phi*8),{sy:1.22})
    }
   }
   const phase=(time*speed+phi)%1;
   push('foam',1.166,low+.024,1.221+.189*Math.sin(time*3.04+phi*6));
   if(k>14){
    push('foam',.874,high+.035,.796,{sy:.547});
    push('spray4',1.287,low+.048,.412+.658*phase,{sy:1.57*(1-phase)+.19,sz:.83});
    for(let n=0;n<2;n++){
     const t=(phase+n*.5)%1,dist=t*(.45+t*.55);
     push('runnel4',.971+dist*.287,high-.452-(h-.584)*dist,.96,{sy:.799+.72*dist})
    }
   }
  }
 }
 function append(L,shadows,k,C,workshop=false){
   const time=StrikeArt.reduce()?0:performance.now()*.001;
   if(!workshop){shadows.lights=[];bridge(L,shadows,C,k,time);cascade(L,shadows,C,k,time)}
   const detail=Math.min(1,Math.max(.0,(k-10)/19)),far=Math.max(1,Math.min(3.17,27/k));
   const busy=new Set(G.team.map(m=>m.cell));
   for(const q of VIS){
     if(workshop&&(!q.garden||q.sea||!q.seen&&!G.wsSight))continue;
     const x=cx(q),y=cy(q),z=workshop?hFull(q):height(q),i=q.i,h=h2(i,42),a=h2(i,77),d=h2(i,51),v=q.vis||0;
     const lit=.7+.3*Math.max(v,q.pl?1:.04),hot=selQ===q||map2.hq===q;
     const add=(n,s,dx=0,dy=0,dz=0,r=h*6.28,extra)=>L.push({k:'jy_'+n,x:x+dx,y:y+dy,z:z+dz,s,r,ph:h,light:lit,...extra});
     if(G.jy2){
       if(q.k===2&&q.nb.length<6&&k>13&&d<.363)add('crest2',.754+a*.561,0,-.387,-.373);
       if(q.x?.sculpt2&&q.x.t==='foe'&&(q.seen||q.seen0)&&k>13)add('carving2',.58,.463,-.354,.038,.131);
       if(q.x?.trial2&&q.x.t==='foe'&&q.seen&&k>21){
        add('redrail2',.597,.06,-.662,0,.089);
        if(!q.x.sculpt2)add('lumen',.518,-.529,-.435,.023)
       }
       if(i===G.map.chess&&k>12)add('board2',.83,-.42,.39,.029,.258);
       if(q.k===3&&k>21&&d>.59&&a<.27&&q.nb.some(j=>C[j].k===1))add('pad2',.64+.27*h,0,0,.021);
       if(q.pl?.n==='听运亭'&&k>21)for(const j of [-1,1]){
         add('redrail2',.67,.941*j,-.158,0,j*1.031);add('lotus',.604,.981*j,.583,0,.231*j)
       }
     }
     if(workshop&&q.x?.t==='town'){add(['mang','ting','lou','ge','ta'][i%5],1.22,0,-.17,.03,0);shadow(shadows,x,y,z,1.01);continue}
     if(workshop&&q.b==='mt'){add('cliff',1.16,0,0,-.02);if(k>21)add('pine',.81,.21,-.05,.77);continue}
     if(!workshop)banks(L,shadows,k,C,q,time);
     const site=TerraSites.gardenLandmark(q);
     if(site){
       const [name,s0]=site,large=q.pl.w>=3||q.i===land.boss,s=s0*(large?far:1);
       const dz=q.deck?.087:.025,dy=busy.has(i)?-.47:large?-.217:0;
       if(k>10||large){
         if(q.pl.n!=='红木栈道'&&q.pl.n!=='岁陵裂隙')add(name,s,0,dy,dz,0,{sel:hot?.52:0});
         shadow(shadows,x,y+dy,z,s*.916);
         if(q.pl.n==='飞瀑'){
             add('cliff',.882,-.743,-.81,-.143,.475);
             add('bamboo',.75,.713,-.485,.057,.38)
          }
          if(large){
           glow(shadows,x,y+.25,z+.75,1.03,'#ff993e',.29+.67*(1-day));
           if(k>16){
             for(const sign of [-1,1])add('lumen',.64,.71*sign,.302,0,0);
             if(q.pl.start||q.pl.n==='回望门')for(const j of [-1,1])add('wall',.87,1.44*j,-.374,-.013,.091*j)
           }
         }
       }
       continue
     }
     if(q.k===3){
       if(k>12&&d<.49)add(k>33&&d<.222?'lotus':'lot',.59+.39*a);
       continue
     }
     if(q.k===2){
       if(k>10||a<.7)add('cliff',.667+a*.55,0,0,-.06,h*6.28,{sy:q.nb.length===6?.84:1.17});
       if(k>19&&d<.54)add(d<.23?'pine':'ginkgo',.539+.335*h,.21,-.205,.61);
       continue
     }
     if(A.flag(q)||A.wet(q)||GardenLift4.onTrack(q)||lowPath.has(i))continue;
      if(k<12){
        if(!q.deck&&q.dt>1&&q.b==='forest'&&d<.902)
          add(h<.27?'grove_leaf':h<.66?'grove_pale':'grove_amber',1.02+a*.52);
        continue
      }
     const clear=q.deck||q.x&&(q.seen||q.seen0)||busy.has(i)||q.keep||hot||G.tents?.length&&G.tentAt(i);
     const offset=d>.5?-.485:.501;
     if(q.cl){
       if(k>16||h<.45)add('floret',.82+.477*h,offset,-.37);
       if(k>21&&d<.55)add('peach',.68+a*.309,-offset,-.393);
        if(k>28&&a<.51)add('floret',.728,offset*.84,.422);
       if(k>20)glow(shadows,x+offset,y-.36,z+.382,.92,'#ff6676',.185+.13*Math.sin(time+h*4));
       continue
     }
     if(q.deck){
       if(h<.53&&k>21)add('floret',.594,offset,-.46);
       continue
     }
     const woody=q.b==='forest'||!clear&&h<.114;
     const bg=clear?-.511:-.202;
     if(woody&&(!clear||a<.41)&&h<.29+.71*detail){
       let n=d<.457?'peach':d<.66?'ginkgo':d<.738?'redTree':d<.836?'bamboo':d<.918?'pine':'willow';
       const s=(clear?.474:.641)+a*(clear?.14:.42);
       if(k<19)n=d<.68?'floret':'bush';
       add(n,k<19?s*1.34:s,clear?offset:(h-.5)*.52,bg);
       if(k>17)shadow(shadows,x+(clear?offset:(h-.5)*.52),y+bg,z,s*.68,.55);
       if(k>28&&h<.6&&!clear)add(h<.38?'floret':'rock',.51+.32*d,-offset*.94,.136)
     }else if(!clear&&k>15&&a<.48*detail){
       const n=d<.19?'bamboo':d<.31?'rock':d<.74?'floret':'bush';
       add(n,.5+.43*h,offset*.76,-.38);
       if(k>28)shadow(shadows,x+offset*.76,y-.38,z,.333,.32)
     }else if(k>24&&a>.95)add('lumen',.47,offset,-.52,0,.07)
   }
 }
 function court(F){
   if(!F?.garden2)return 0;
   if(F.jy)return 4;
   if(F.final3?.id>1)return F.final3.id+4;
   if(F.garden2.trial==='夕娥忆'||F.foes.some(f=>f.k==='jyMoon'))return 5;
   if(F.garden2.trial==='求道'||F.garden2.trial==='点化')return 2;
   if(F.garden2.trial==='仁·义·武'||F.garden2.trial==='剑·刀·矛')return 3;
   return ({mangshan:1,tingyun:2,yingke:3,huiwang:3,liuying:2,cangbao:1,luji:5,jianzi:4})[F.q.of]||2
 }
 function finalStage3(at,cells,F,shadows,P,back,span,n,time,center){
  const scroll=n===6,go=n===7,hunt=n===8,fire=n===9,z=F.final3;
  for(const q of cells)if(q.keep)shadow(shadows,cx(q),cy(q),hFull(q),.79,q.seat?.29:.08);
  for(const side of [-1,1]){
   const s=P?.78:1;
   if(scroll){
    at('arch3',side*(P?2.54:4.55),back-2.195,-.483+.05*Math.sin(time*.433+side),s*(side>0?2.045:1.783),side*.235,1);
    at('drum3',side*(P?2.4:3.76),back+.398,.327,1.152*s,-side*.119);
    for(let k=0;k<(P?2:4);k++){
     at('crest2',side*(P?2.2+k*1.824:4.764+k*1.618),back-1.522+h2(k,32)*1.14,-2.39,1.371+h2(k,12)*1.01,k*.53);
     at('redrail2',side*(.839+1.684*k),back+.522,.344,1.126,.0068*side);
    }
   }else{
    // 岁陵裂隙后方的层叠斗栱，保留中央留白。
    for(let i=0;i<(P?2:4);i++){
     const x=side*(1.28+i*2.489),y=back-1.142+.056*i;
     at('frame3',x,y,-.077,1.136,side>.5?Math.PI:0,.898,{sy:1.12+.38*h2(i+17,68)});
     if(i%2)at(hunt?'peach':'pine',x+.406,y-1.279,-.324,hunt?1.724:1.853,.27*i,.625)
    }
    for(let i=0;i<(P?5:3);i++){
     const x=side*(span+.832-.184*Math.abs(i-1)),y=back+1.58+i*2.219;
     at('frame3',x,y,-.324,.948,-side*1.571,.861);
     if(i%2===0)at(fire?'lumen':hunt?'floret':'bamboo',x-.93*side,y-.241,.211,fire?.928:1.36)
    }
    for(let j=0;j<(P?1:3);j++){
     const x=side*(2.168+j*2.39);
     at('base3',x,back+.793,.332,.978);
     if(j===1||P)at(fire?'lumen':hunt?'floret':'incense',x,back+.793,.573,hunt?1.195:.82,side*.22,.94);
    }
    if(fire)at('incense',side*(P?3.805:7.312),back-.301,.318,1.184)
   }
   glow(shadows,center+side*2.574,back+1.343,1.09,2.371,scroll?'#ffe9b5':fire?'#fd7951':'#86fff4',.383+.07*Math.cos(time*1.44))
  }
  if(scroll){
   at('crest2',.39,back-2.365,-2.28,1.663,.15);
   at('drum3',0,back+.653,.387,P?.763:1.016);
   for(const q of cells)if(!q.keep&&Math.abs(cx(q)-center)>1.94&&cy(q)>6.51)
     at(h2(q.i,83)>.611?'rock':'base3',cx(q)-center,cy(q),hFull(q),.855)
  }else if(go){
   // 规则里的“瑕”对应一枚黑子；没被占用的交点不摆棋子。
   const n=F.team.length,a=P?.622:.873;
   for(let r=0;r<2;r++)for(let c=0;c<n;c++){
    const i=jyPoint3(c,r),x=(P?2.84:0)+(c-(n-1)*.5)*a,y=(P?4.926:6.421)+(r-.5)*a;
    at('base3',x,y,.395,a*.965);shadow(shadows,center+x,y,.42,.384,.215);
    if(z.eyes.includes(i)){
     at('eye3_0',x,y,.411+a*.237,a*1.348);
     glow(shadows,center+x,y,.61,.648,'#ffe898',.414)
    }
   }
  }else if(hunt){
   const y=P?7.085:6.982;
   at('base3',0,y,.375,1.292);
   if(F.garden2.hp){
    at('carving2',0,y,.692,P?.85:1.159,.062*Math.sin(time*.6));
    glow(shadows,center,y,1.245,1.596,'#ffcf71',.876+.117*Math.sin(time*2.4));
    shadow(shadows,center,y,.657,.787)
   }
  }else if(fire){
   at('base3',0,back+.827,.354,1.242);
   at('incense',0,back+.863,.646,1.235);
   if(z.phase===2){
    for(let j=0;j<3;j++)glow(shadows,center+1.54*(j-1),6.616,1.034,2.234,'#ff8048',.566+Math.sin(j+time*1.93)*.133)
   }
  }
 }
 function stage2(L,shadows,cells,F){
   const n=court(F),P=port(),center=13.86,back=P?.71:3.464,span=P?4.2:8.8;
   const high=n===4,wet=n===2||n===5,wood=n===3,town=n===1;
   const time=StrikeArt.reduce()?0:performance.now()*.001;
   const at=(k,x,y,z,s,r=0,l=1,extra)=>L.push({k:'jy_'+k,x:center+x,y,z,s,r,light:l,...extra});
   if(n>5)return finalStage3(at,cells,F,shadows,P,back,span,n,time,center);
   const theme=high?'jianzi':town?'mang':wood?'men':n===5?'ting':'moongate';
   const scale=(P?.858:1)*(high?1.46:town?1.14:wood?1.37:n===5?1.578:1.682);
   at(theme,0,back,.349,scale);
   if(n===5)at('board2',0,back+.938,.328,1.22);
   if(n===2){
     // 月洞作为借景的窗口，石汀朝向水面。低栏和荷叶放在白墙之后。
     at('pad2',0,back-.227,.137,.998);
     at('pad2',.094,back-1.088,.144,.727);
     at('lot',-.499,back-.839,.128,.812,.15);
     at('lotus',.597,back-1.535,.13,.768,-.591);
     at('redrail2',0,back-2.388,.173,1.283,.081,.74)
   }
   for(const sign of [-1,1]){
     // 远峰、粉墙、月洞和靠水的低栏分层，不在近侧抬高遮挡角色。
     if(high)for(let j=P?1:2;j<(P?4:7);j++){
       const h=h2(j+13,sign+18);
       at('crest2',sign*(.92+j*1.739),back-1.71-h*.71,-2.15,1.725+h*.626,sign*h,1.1,{sy:1.22})
     }
     const k0=high?1:wood?1.54:town?1.64:1.313;
     for(let j=0;j<(P?2:4);j++){
       const x=sign*(k0+.928+1.836*j),y=back-.285-.081*j;
       if(high)at('redrail2',x,y+.361,.366,1.221,.024*sign);
       else at('wall',x,y,.201,1.14,.042*sign,.91,{sy:wet?1.615:1.25});
       if(j===0&&town||j===1&&wood)at('stall',x,y+.354,.318,.99,.166*sign);
       if(wet){
        at(j%2?'bamboo':'willow',x,y-.678,.142,j%2?1.49:1.833,.43*sign,.81);
        at('lotus',x+.342*sign,y+.784,.139,.806,j*1.61)
       }else if(j%2||high){
        at(high?'pine':j===1?'ginkgo':'peach',x,y-.566,.181,1.516,.57*j)
       }
       if(!j||j===3)at('lamppost',x+.36*sign,y+.203,.362,.976,sign<0?0:Math.PI)
     }
     for(let j=0;j<(P?5:3);j++){
       const y=back+1.345+1.613*j,x=sign*(span+.376-.33*Math.abs(j-2));
       at('redrail2',x,y,.163,1.089,Math.PI/2,.963);
       if(j%2===0)at(wet?'lotus':high?'rock':'floret',x-.415*sign,y+.197,.115,.856,sign*.719)
     }
     if(wet)for(let i=0;i<4;i++){
       const y=8.95+.49*i+.37*Math.sin(i*2),x=sign*(span-2.5+i*1.035);
       at('lot',x,y,.032,1.086,i,.93)
     }
     const lit=sign<0?'#95ece6':'#ff977c';
     glow(shadows,center+sign*2.616,back+.63,1.119,1.98,lit,.364+.071*Math.cos(time*2.5))
   }
   for(const q of cells){
     const x=cx(q)-center,y=cy(q),z=hFull(q),h=h2(q.i,47),a=h2(q.i,713);
     if(q.keep){
       shadow(shadows,cx(q),y,z,.828,q.seat?.325:.102);
       continue
     }
     const rear=y<6.01;
     if(y<back+.642||Math.abs(x)<2.2&&rear)continue;
     if(wet){
       at(h<.211?'pad2':h<.67?'lotus':'lot',x,y,z,.742+h*.237,h*5.15);
       if((y>8.9||rear)&&a<.44)at('rock',x+.338,y-.414,z,.473+a*.339,h*4)
     }else if(rear){
       at(high?'rock':town?'stall':h<.57?'bamboo':'peach',x,y,z,.754+.225*h,a*2)
     }else if(Math.abs(x)>2&&a<.72){
       at(wood?'redrail2':high?'lumen':h<.62?'floret':'rock',x,y,z,.64+.197*a,wood?.086:h)
     }
   }
   if(F.garden2.hp){
     at('carving2',.021,P?7.11:7.035,.39,P?.745:.927,.095*Math.sin(time*.44));
     glow(shadows,center,7.035,.787,1.286,'#ffbe55',.71+.119*Math.sin(time*2));
     shadow(shadows,center,7.035,.414,.813)
   }
 }
 function arena(L,shadows,cells){
   if(!cells)return;
   const b=G.B?.jy;
   if(b&&b.beam!==null){
     const z=.79+(StrikeArt.reduce()?0:Math.sin(performance.now()*.002)*.068);
     L.push({k:'jy_beam'+b.beam,x:13.86,y:6.94,z,s:port()?.422:.736,r:.104,light:1})
   }
   shadows.lights=[];
   if(map2.fight?.garden2)return stage2(L,shadows,cells,map2.fight);
   const back=port()?1.65:4.542;
    const site=b?'jianzi':'moongate';
    L.push({k:'jy_'+site,x:13.86,y:back,z:.359,s:b?1.267:.957,r:0,light:1});
    for(const side of [-1,1])L.push({k:'jy_wall',x:13.86+side*1.657,y:back-.092,z:.29,s:1.046,r:side*.105,light:.961});
   for(const q of cells){
     if(q.keep)continue;
     const x=cx(q),y=cy(q),z=hFull(q),t=h2(q.i,47),near=y>7.5;
     let n=near?t<.59?'floret':'rock':t<.2?'bamboo':t<.62?'peach':'ginkgo';
     if(Math.abs(x-13.86)<2.51&&Math.abs(y-back)<.95)continue;
     const s=near?.58+t*.24:.95+.32*t;
     L.push({k:'jy_'+n,x,y,z,s,r:t*3,light:1});
     shadow(shadows,x,y,z,s*.67)
   }
 }
 return {height,base,bands,eventKey,append,arena,court}
})();
