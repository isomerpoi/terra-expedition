/* 战斗命中与反馈。只使用 Pixi 的原有图层；不写入战斗或联机状态。 */
const StrikeArt=(()=>{
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduce=()=>motion.matches;
  const theme=CombatArt.pal;
  const style=(t,sk,k)=>{
    if(sk&&!t.foe)return t.m.k==='hsguma'?'shield':SKK[t.m.k]||k;
    return theme[k]?k:'';
  };
  const sample=(t,sk,k)=>!t.foe&&(sk?
    ['chen','ifrit','hsguma'].includes(t.m.k):['blade','shield','staff'].includes(k));
  const fxLen=ms=>ms>287.5?ms*.8:Math.min(ms,230);
  const arc=(g,x,y,r,start,sweep,w,c,al,aspect=1)=>{
    const p=[],count=Math.max(4,Math.ceil(Math.abs(sweep)*7));
    for(let i=0;i<=count;i++){
      const a=start+sweep*i/count;
      p.push(x+Math.cos(a)*r,y+Math.sin(a)*r*aspect);
    }
    line(g,p,w,c,al);
  };
  const trail=(g,x,y,u,v,s,col,alpha)=>{
    const angle=Math.atan2(v-y,u-x);
    const len=Math.hypot(u-x,v-y);
    poly(g,rotP([0,0,len*.63,-s,len,0,len*.57,s*.64],x,y,angle),col,alpha);
  };
  const glint=(x,y,r,rot,c,a=1)=>{
    const p=[-r,0,-r*.114,-r*.073,0,-r*.52,r*.098,-r*.074,r,0,r*.094,r*.085,0,r*.49,-r*.1,r*.077];
    poly(FxA,rotP(p,x,y,rot,1.36),c,a*.37);
    poly(FxT,rotP(p,x,y,rot),0xfff9dd,a);
  };
  const halo=(x,y,r,c,a)=>{
    ell(FxL,x,y,r,r*sq(),c,a*.14);
    ell(FxL,x,y,r*.73,r*.73*sq(),c,a*.26);
    ell(FxL,x,y,r*.42,r*.42*sq(),c,a*.46);
  };
  // 利用骨骼原本的前摇时间。镜头、步法和站位变化时始终从人物计算坐标。
  function gather(kind,a,tg,ms,sk){
    if(!kind||fastT())return;
    if(!['blade','shield','staff'].includes(kind))return CombatArt.wind(kind,a,ms,tg,sk);
    const [c,accent,white,deep]=theme[kind];
    const target=tg?.[0]?.a;
    const sign=target?(Math.sign(target.x-a.x)||1):a.face;
    const life=Math.max(60,Math.min(338,ms));
    const delay=Math.max(0,ms-life);
    Fx(fxLen(life),t=>{
      const p=bod(a,kind==='staff'?.54:.41),f=foot(a),r=p[2]*(sk?.95:.78);
      const press=t*t, fade=Math.sin(t*Math.PI*.89);
      const x=p[0]+sign*r*(kind==='staff'?.71:.414),y=p[1]-.037*r;
      halo(f[0],f[1],r*.8,c,.58*fade);
      if(kind==='blade'){
        const angle=-.23*sign;
        const path=rotP([-r*.86*sign,0,r*.45*sign,0],x,y,angle);
        line(FxT,path,r*.048,deep,fade);
        line(FxT,path,r*.024,accent,fade);
        glint(x+sign*r*(.36-.63*t),y+r*t*.12,r*(.13+.223*press),angle,accent,fade);
        for(let j=0;j<3;j++){
          const w=(j-1)*.213*r;
          trail(FxT,x-sign*r*(1.46-press),y+w,x-sign*r*.07,y,r*.016,c,fade*.77);
        }
      }else if(kind==='shield'){
        for(let j=0;j<3;j++){
          const ang=j*2.094+.97*t;
          arc(FxT,x,y,r*(.64-.305*press),ang,1.595,r*.038,deep,fade,.89);
          arc(FxT,x,y,r*(.64-.305*press),ang,1.58,r*.02,accent,fade,.89);
        }
        glint(x,y,r*(.115+.25*press),.12,white,fade);
      }else{
        for(let j=0;j<7;j++){
          const ang=2.4*j+t*.86,dist=r*(.44-.38*press);
          const X=x+Math.cos(ang)*dist,Y=y+Math.sin(ang)*dist;
          trail(FxT,X,Y,lerp(X,x,.6),lerp(Y,y,.6),r*.033,accent,fade);
        }
        dot_(FxA,x,y,r*(.08+.19*t),c,fade*.64);
        dot_(FxT,x,y,r*(.03+.072*t),white,fade);
      }
    },delay);
  }
  // 由内至外的四层刀锋。冲程和余势在同一条弧线上，不依赖屏幕像素。
  function cut(x,y,r,dir,angle,wind,span,at=0){
    const theta=dir===1?angle:Math.PI-angle;
    const width=r*(wind?.197:.146);
    Fx(wind?273:216,t=>{
      const head=E3(clamp(t*1.94)),tail=E3(clamp((t-.207)*1.262));
      const f=fall(t,.244),a0=-span*.57+tail*span*.945;
      const a1=-span*.57+Math.max(.024,head)*span;
      const draw=(g,o,w,c,a,lead=0)=>{
        const rx=r*(1+o),ry=r*(.535+o);
        moon(g,x,y,rx,ry,theta,a0+lead,a1+lead,w,c,a);
      };
      if(a1-a0<=.013)return;
      draw(FxT,.018,width*1.39,INK,f*.86);
      draw(FxT,.004,width*1.17,0xc2202b,f);
      draw(FxT,.008,width*.77,0xff6231,f,-.038);
      draw(FxT,.002,width*.39,0xfff4d2,f,-.078);
      draw(FxA,.049,width*.73,0xff471f,f*.46);
      draw(FxT,.105,width*.108,0xffb24c,f*.89,-.21);
    },at);
  }
  function buckler(x,y,r,rot,f,dir,whirl=false){
    const radial=(n,m=1)=>rotP(starP(3,n,n*.657,0),x,y,rot,m);
    const rim=radial(r);
    cel(rim,0x244351,f,r*.082);
    poly(FxT,radial(r,.9),0xa3ecb1,f);
    poly(FxT,radial(r,.80),0x146067,f);
    for(let j=0;j<3;j++){
      const a=rot+j*2.094;
      const p=rotP([.87,0,.35,-.2,.14,-.066,.38,.13],x,y,a,r);
      poly(FxT,p,j===0?0xe9ffd3:0x81d079,f);
      const e=rotP([.68,-.018,.27,-.012,.451,.09],x,y,a,r);
      poly(FxT,e,0x24544b,f);
      arc(FxT,x,y,r*.87,a+.245,1.117,r*.07,0xa5ed52,f);
      if(whirl)arc(FxA,x,y,r*1.09,a+.241,1.51,r*.15,0x5eff9a,f*.45);
    }
    dot_(FxT,x,y,r*.3,0x142734,f);
    ring(FxT,x,y,r*.232,r*.232,r*.032,0xd7e7af,f);
    poly(FxT,rotP(hexP_(r*.146),x,y,-rot),0xbfef51,f);
    dot_(FxA,x,y,r*.26,0x51dc7d,.38*f);
  }
  function drive(a,b,ms,big){
    const p=bod(a,.46),q=bod(b,.42),s=q[2],sign=Math.sign(q[0]-p[0])||1;
    const origin=p[0]+sign*s*.3;
    const end=q[0]-sign*s*.105;
    const span=ms+192;
    Fx(fxLen(span),t=>{
      const u=t*span,run=clamp(u/ms),after=clamp((u-ms)/192);
      const k=run*run*(1.26-.26*run);
      const x=lerp(origin,end,k)-sign*s*after*.18;
      const y=lerp(p[1],q[1],k)-Math.sin(run*Math.PI)*s*.087;
      const r=s*(big?.71:.546)*(1-after*.166);
      const al=1-after*after;
      for(let j=-2;j<=2;j++){
        const X=x-.16*r*sign,Y=y+j*.314*r;
        trail(FxT,X-sign*r*(1.65-.167*j*j)*k,Y+.04*r*j,X,Y,r*.06,
          j%2?0x64ccbd:0xd9fb8b,.86*al);
      }
      buckler(x,y,r,-1.57+sign*(k*.54-after*.184),al,sign);
      arc(FxA,x,y,r*1.12,sign>0?-.91:2.23,1.82,r*.116,0x83ffe4,.64*al);
    });
  }
  function fireBolt(a,b,ms,heavy){
    const p=bod(a,.52),q=bod(b,.397);
    const d=Math.sign(q[0]-p[0])||1;
    const x0=p[0]+p[2]*.52*d,y0=p[1]-.061*p[2];
    const s=q[2]*(heavy?.28:.186);
    const from=heavy?ms-230:0,dur=ms-from;
    if(heavy)gather('staff',a,[{a:b}],from,true);
    Fx(dur,t=>{
      const pos=u=>[lerp(x0,q[0],u),lerp(y0,q[1],u)-Math.sin(u*Math.PI)*s*.79];
      const [X,Y]=pos(t),[A,B]=pos(Math.max(.01,t-.35));
      const theta=Math.atan2(Y-B,X-A);
      for(let j=0;j<3;j++){
        const dist=(j===0?1:.81)*Math.min(4.41,1+Math.hypot(X-A,Y-B)/s);
        const w=(1-j*.318);
        const pts=[.934*w,0,.6*w,-.73*w,-.28*w,-1.02*w,-dist*.83,-.267*w,
                   -dist*.68,-.053*w,-dist,.321*w,-dist*.47,.328*w,-dist*.64,.741*w,
                   -.217*w,.91*w,.5*w,.68*w];
        const shape=rotP(pts,X,Y,theta,s);
        if(j===0)cel(shape,0xda3214,1,Math.max(1,s*.13));
        else poly(FxT,shape,j===1?0xff8e11:0xfff8b6,1);
      }
      for(let j=0;j<7;j++){
        const t0=Math.max(0,t-.049*(j+1)),[u,v]=pos(t0);
        const z=Math.sin(j*17.4+t*6)*s*(.85+.11*j);
        trail(FxT,u-z*.5,v+z,u-s*d*.66,v+z-.219*s,s*.104,j%2?0xffb429:0xff581c,1-t*.26);
      }
      glint(X,Y,s*.704,theta,0xffb751,.8);
      dot_(FxA,X,Y,s*1.61,0xfc611b,.34);
      halo(X,lerp(foot(a)[1],foot(b)[1],t),s*2.2,0xff570e,.54);
    },from);
  }
  // 火舌按同一脊线逐段缩短，顶端送出余烬。
  function flare(x,y,r,life,at,scale=1){
    const marks=Array.from({length:6},(_,i)=>[rnd(-.55,.55),rnd(.78,1.8),rnd(.016,.047),i*2.16]);
    Fx(fxLen(life),t=>{
      const strength=fall(t,.175),e=E3(clamp(t*3.5));
      const w=r*(.30+.62*e)*(.67+strength*.33);
      for(let j=-1;j<=1;j++){
        const h=r*scale*(j===0?1.53:1.024)*(.275+e*.725)*(1-.61*t);
        const shift=(.155*Math.sin(t*8+j*2.17)+.14*j)*w;
        const base=x+j*w*.42;
        const polyline=(q,c,ink)=>{
          const path=[-.31,0,-.41,-.26,-.19,-.52,-.25,-.79,.13,-1,.06,-.643,.255,-.733,.41,-.257,.3,0];
          const pts=[];
          for(let k=0;k<path.length;k+=2){
            const v=path[k+1]*q;
            pts.push(base+w*q*path[k]+v*v*shift+Math.sin(t*6+j)*w*.061*v,y+h*v);
          }
          if(ink)cel(pts,c,strength,w*.033);else poly(FxT,pts,c,strength);
        };
        polyline(1,0xb63217,true);
        polyline(.82,0xff6717);
        polyline(.585,0xffb419);
        polyline(.355,0xfff7ab);
      }
      for(const [u,v,size,bias] of marks){
        const dx=(u+Math.sin(bias+t*6)*.125)*w,dy=-r*(.275+t*v);
        poly(FxT,rotP([0,-2,1,0,0,1,-1,0],x+dx,y+dy,t*4+bias,size*r),0xffd263,1-t);
      }
      ell(FxA,x,y-.292*r,w*.99,.54*r,0xff480c,.22*strength);
    },at);
  }
  async function fire(kind,a,T,big,all,skill,multi){
    const p=bod(a,.466),q=bod(T[0]),d=Math.sign(q[0]-p[0])||1;
    Snd.swing(kind,SPEED);
    if(kind==='blade'){
      if(skill){
        const f=foot(a);
        Fx(188,t=>{
          const r=f[2]*1.05*(1-.77*t);
          arc(FxL,f[0],f[1],r,t*2.1,5.15,r*.062,0xf54323,1-t,sq());
          glint(p[0],p[1],r*.65,-.09,0xff9c40,Math.sin(t*Math.PI));
        });
        await wait(120);
        if(multi)return;
      }
      if(all){
        const m=mid(T).p,R=m[2]*(1.37+T.length*.277);
        for(let j=0;j<(big?3:2);j++){
          cut(m[0]-.22*d*R,m[1]-m[2]*.52+j*.1*m[2],R*(1-.115*j),
            j%2?-d:d,(j%2?-.085:.063),true,4.86,j*54);
        }
        await wait(110);return;
      }
      const r=q[2]*(big?1.07:.927);
      cut(q[0]-d*r*.65,q[1]+r*.128,r,d,(big?.41:-.63)*d,big,3.96);
      if(big){
        cut(q[0]+d*r*.67,q[1]-.09*r,r*.98,-d,-.65*d,true,3.68,91);
        await wait(120);
      }
      await wait(50);return;
    }
    if(kind==='shield'){
      if(skill){
        const points=[p,...T.map(x=>bod(x)),p];
        // 经过每个目标后才回旋到持盾者。首段和跳字使用相同的时间基准。
        const ms=230+(T.length-1)*130+284;
        Fx(fxLen(ms),t=>{
          const elapsed=t*ms,j=elapsed<230?0:Math.min(T.length,1+Math.floor((elapsed-230)/130));
          const part=clamp(j===0?elapsed/230:(elapsed-230-(j-1)*130)/(j===T.length?284:130));
          const A=points[j],B=points[j+1];
          const x=lerp(A[0],B[0],part),y=lerp(A[1],B[1],part)-Math.sin(part*Math.PI)*p[2]*.346;
          const r=p[2]*.471;
          trail(FxA,lerp(A[0],x,.5),lerp(A[1],y,.5),x,y,r*.47,0x8dfa87,.53);
          buckler(x,y,r,t*16.78,fall(t,.863),d,true);
          for(let i=0;i<5;i++){
            const phase=t*19.82+i*1.256;
            const w=Math.cos(phase)*r,h=Math.sin(phase)*r;
            trail(FxT,x+1.39*w,y+1.39*h,x+w,y+h,r*.033,0xffce50,.81*fall(t,.63));
          }
        });
        return wait(230);
      }
      if(all){
        const sorted=[...T].sort((a,b)=>d*(bod(a)[0]-bod(b)[0]));
        drive(a,sorted.at(-1),170,true);
        const f=foot(T[0]);
        wave(f[0],f[1],f[2]*1.31,0x6cdfae,365,.085);
        await wait(170);return;
      }
      drive(a,T[0],110,big);
      await wait(110);return;
    }
    if(skill||all){
      const ms=skill?230:150;
      for(let j=0;j<T.length;j++){
        const b=T[j],f=foot(b),s=f[2],size=s*(skill?.748:.589);
        Fx(ms,t=>{
          const e=E3(t);
          halo(f[0],f[1],s*(1-.43*e),0xfa5923,t*.781);
          arc(FxL,f[0],f[1],s*(.8-.42*e),-3*t+j,5.61,s*.032,0xff6a22,t,sq());
          arc(FxL,f[0],f[1],s*(.84-.42*e),-3*t+j,2.98,s*.016,0xffd455,t,sq());
          const u=clamp(1.64*t),v=clamp(u-.34);
          const at=X=>[lerp(p[0],f[0],X),lerp(p[1],f[1],X)-Math.sin(X*Math.PI)*s*.354];
          trail(FxT,...at(v),...at(u),.073*s,0xff6a1c,fall(t,.62));
          trail(FxA,...at(v),...at(u),.034*s,0xffde4c,fall(t,.62));
        });
        flare(f[0],f[1],size,452,ms-39+j*72,skill?1.316:1.07);
      }
      return wait(ms);
    }
    const span=big?420:190;
    fireBolt(a,T[0],span,big);
    return wait(span);
  }
  function follow(a,x,serial){
    const q=bod(x),p=bod(a),d=Math.sign(q[0]-p[0])||1;
    const rot=(serial%2?.71:-.59)*d;
    const r=q[2]*(.778+.061*(serial%3));
    Snd.swing('blade',SPEED,true);
    cut(q[0]-.646*r*d,q[1],r,d,rot,false,3.2);
    return wait(40);
  }
  const chips=[
    [0xcd6047,0xffac61], [0x6f5745,0xffda90], [0x607588,0xdbf7ff],
    [0x756b62,0xcdb58c], [0x422844,0xf05e76], [0x33aac9,0xb1f5ff]
  ];
  function debris(p,f,mat,r,d,h,short){
    const [base,rim]=chips[mat];
    const fragments=Array.from({length:Math.max(3,Math.round((short?5:9+h*2)/Math.sqrt(Math.max(1,SPEED))))},(_,j)=>{
      const side=j%4===0?-1:1;
      return [rnd(.43,1.54)*side*d,rnd(-1.716,.093),rnd(.048,.105),rnd(0,6.28),rnd(-7,7)];
    });
    Fx(fxLen(short?265:438),t=>{
      const falloff=fall(t,.44);
      for(const [vx,vy,l,a,spin] of fragments){
        const x=p[0]+vx*r*(t*1.478+.085),z=(vy*t+t*t*2.024)*r;
        let y=p[1]+z;
        if(y>f[1])y=f[1]-(y-f[1])*.22;
        const size=l*r*falloff,rot=a+t*spin;
        if(mat===5||mat===0){
          const v=mat===5?1.31:.78;
          const shape=rotP([-1.8,0,.04,-.719,.89,-.39,1,0,.69,.54,.1,.701],x,y,Math.atan2(vy+t*3.38,vx),size*v);
          poly(FxT,shape,base,falloff*.926);
          dot_(FxT,x,y-size*.24,size*.34,rim,falloff);
        }else if(mat===2){
          const dx=vx*size*3.24,dy=(vy+t*2.216)*size*2.54;
          trail(FxT,x-dx,y-dy,x,y,size*.38,0xff9c33,falloff);
          trail(FxT,x-dx*.63,y-dy*.63,x,y,size*.176,0xfff6cc,falloff);
          if(!short)trail(FxA,x-dx,y-dy,x,y,size*.875,0xffc050,.33*falloff);
        }else{
          const outline=mat===4?[0,-2.12,.76,.19,0,1.61,-.769,.24]:
            mat===1?[-1,-.56,.931,-.88,.44,.81,-.81,.38]:[-1,-.19,-.32,-.98,.87,-.59,.83,.57,.1,.92,-.82,.52];
          cel(rotP(outline,x,y,rot,size),base,falloff,Math.max(.46,size*.24));
          poly(FxT,rotP([...outline.slice(0,4),0,.38],x,y,rot,size),rim,falloff);
        }
      }
    });
  }
  function contact(kind,x,y,r,d,h,quick,shieldBreak){
    const [col,accent,core]=theme[kind];
    const rays=Array.from({length:quick?5:8+h*2},(_,j)=>{
      const a=j%4===1?Math.PI+rnd(-1.14,1.42):rnd(-1.18,1.067);
      return [Math.cos(a)*d,Math.sin(a),rnd(.575,1.54),rnd(.038,.121)];
    });
    Fx(quick?138:204,t=>{
      const e=E3(t),a=fall(t,.204),s=r*(.551+.49*e);
      const rot=d*(kind==='blade'?-.694:kind==='shield'?-.043:.227);
      if(kind==='blade'){
        const edge=(w,k,c)=>{
          const L=s*k;
          poly(FxT,rotP([-L,0,-.226*L,-w,L,0,.073*L,w],x,y,rot),c,a);
        };
        edge(s*.184,1.635,INK);
        edge(s*.129,1.59,col);
        edge(s*.051,1.49,core);
        glint(x,y,s*.981,rot+.78,accent,a);
      }else if(kind==='shield'){
        for(let j=0;j<3;j++){
          const angle=(d>0?-.998:2.143)-.21*j;
          arc(FxT,x,y,s*(.67+.31*j),angle,2+.42*j,s*(.106-.025*j),j?accent:core,a,.943);
        }
        const hex=rotP(hexP_(s*.5,.51),x,y,t*.37);
        hex.push(...hex.slice(0,2));
        line(FxT,hex,s*.087,INK,a);
        line(FxT,hex,s*.044,core,a);
        glint(x,y,s*.56,0,accent,a);
      }else if(kind!=='staff'){
        CombatArt.imprint(kind,x,y,s,d,t,a);
      }else{
        poly(FxT,rotP(starP(7,s*.81,s*.4),x,y,.27+t*.455),col,a);
        poly(FxT,rotP(starP(7,s*.684,s*.283),x,y,.27+t*.455),accent,a);
        glint(x,y,s*.841,-.24,core,a);
      }
      for(const [u,v,length,width] of rays){
        const outer=length*s*(.98+.64*e),inner=outer*(.146+.786*t);
        const q=[x+inner*u,y+inner*v,x+outer*u,y+outer*v];
        trail(FxT,...q,s*width*.877,accent,a);
        trail(FxT,...q,s*width*.364,core,a);
      }
      dot_(FxA,x,y,s*.65,col,(quick?.18:.34)*a);
      if(h===2&&!quick)for(let j=0;j<4;j++){
        const ang=j*1.571+.35;
        arc(FxT,x,y,s*1.26,ang+t*.33,.827,s*.05,0xffd244,a,.894);
      }
      if(shieldBreak)for(let j=0;j<6;j++){
        const ang=j*1.0472;
        const X=x+Math.cos(ang)*s*e*.86,Y=y+Math.sin(ang)*s*e*.86;
        cel(rotP([-.38,-.19,.42,-.27,.023,.423],X,Y,ang+t,s*.624),0x8be8ff,a,s*.033);
      }
    });
  }
  function groundMark(kind,p,r,d,h,quick){
    const [x,y]=p,tilt=sq(),[col,accent,,dark]=theme[kind];
    const count=kind==='shield'?6:4;
    const lines=Array.from({length:count},(_,i)=>{
      const a=(i+.263)*6.283/count;
      const vx=Math.cos(a)*r*rnd(.576,1.168),vy=Math.sin(a)*r*tilt;
      return [x,y,x+vx*.256,y+vy*.293,x+vx*.374-vy*.11,y+vy*.593,x+vx,y+vy];
    });
    Fx(fxLen(quick?264:h?886:681),t=>{
      const e=E3(clamp(t*3.71)),a=fall(t,.221),f=clamp(1-3.017*t);
      halo(x,y,r*1.58,col,f*.959);
      if(!quick){
        if(kind==='blade'||kind==='rapier'||kind==='lance'||kind==='claw'){
          const w=1.186*e*r;
          trail(FxL,x-d*w,y+w*.59*tilt,x+d*w,y-w*.59*tilt,r*.084,INK,a*.62);
          trail(FxL,x-d*w,y+w*.59*tilt,x+d*w,y-w*.59*tilt,r*.041,accent,f);
        }else if(['staff','shield','heavy','slam'].includes(kind)){
          ell(FxL,x,y,r*.615*e,r*.566*e*tilt,dark,a*.339);
          for(const pts of lines){
            line(FxL,pts,r*.043,0x2b2026,a*.61);
            if(f)line(FxL,pts,r*.017,accent,f*.91);
          }
        }
      }
      if(f>0)for(let i=0;i<3;i++){
        arc(FxL,x,y,r*(.31+e*1.079),i*2.094+.18,1.73,r*.047,accent,f,tilt);
      }
    });
  }
  let kick=null,lastPush=-1;
  function react(a,b,d,h,quick){
    if(reduce()||fastT())return;
    const now=performance.now(),freeze=(quick?38:[41,84,107][h])/SPEED;
    const life=(quick?141:238)/SPEED;
    const power=quick?.497:[.67,.871,1.04][h];
    a.hitPose={now,freeze,life,power,d};
    if(b&&!b.dead)b.freeze=Math.max(b.freeze||0,now+freeze*.85);
    if(now-lastPush>335&&!quick){
      lastPush=now;
      kick={now,len:(172+h*32)/SPEED,power};
      shake([1.84,3.23,4.48][h]);
    }
  }
  function pose(a,now){
    const m=a.hitPose;
    if(!m||reduce()||fastT()||scene!=='arena')return null;
    const t=(now-m.now-m.freeze)/m.life;
    if(t>=1){a.hitPose=null;return null}
    const u=clamp(t);
    const bounce=(1-u)**2*Math.cos(5.25*u)*m.power;
    return {push:bounce*m.d,press:bounce,hold:t<0};
  }
  function camera(now){
    if(!kick)return;
    const t=clamp((now-kick.now)/kick.len);
    if(t>=1||reduce()||scene!=='arena'||fastT()){
      cg.style.transform=cp.style.transform='';
      kick=null;
      return;
    }
    const k=kick.power*(1-t)**2;
    cg.style.transform=cp.style.transform='scale('+(1+.023*k).toFixed(4)+')';
  }
  // 与跳字在同一事件里触发，命中后不再加等待。
  function hit(K,u,{quick,small,crit,abs,c}){
    const a=u.a,src=K.a,kind=K.style||K.k;
    const mat=Snd.material(u),d=Math.sign(a.x+a.dx-src.x-src.dx)||1;
    const h=(c?.crt||K.critical)?2:(K.b>1||crit||['shield','heavy','slam'].includes(kind))?1:0;
    const weight=quick?Math.min(h,1):h;
    Snd.hit(kind,mat,weight,SPEED,!!(quick||small),map2.wide,0,u);
    if(abs)Snd.effectCue(u.sh===0?'break':'block',SPEED);
    const p=bod(a,.42),f=foot(a);
    const r=Math.min(p[2],143)*(quick?.403:small?.343:map2.wide?.522:.638)*(1+.146*weight);
    const cracked=!!abs&&u.sh===0;
    contact(kind,p[0],p[1],r,d,weight,quick,false);
    if(cracked)CombatArt.result('break',a,d);
    else if(abs)CombatArt.result('block',a,d);
    if(h===2&&!quick)CombatArt.result('crit',a,d);
    if(!quick&&!small)CombatArt.residue(kind,f,r,d,weight);
    debris(p,f,cracked?4:mat,r,d,weight,quick||small);
    groundMark(kind,f,r,d,weight,quick||small);
    if(kind==='staff'&&!quick&&!small&&!map2.wide){
      flare(f[0],f[1],r*.832,497,18,1.16);
    }
    react(a,src,d,weight,quick||small);
  }
  return {style,sample,gather,fire,follow,hit,pose,camera,reduce};
})();
