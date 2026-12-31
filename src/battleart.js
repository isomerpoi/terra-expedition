/* 战斗附加演出。所有图形都从人物骨骼的投影生长，沿用原有的场景、深度和时钟。
 * 这里不调用游戏的随机数，不改血量、出手顺序、命中或技能作用。 */
const CombatArt=(()=>{
  const pal={
    blade:[0xf24d36,0xffb94b,0xfff4c7,0x671d2a],
    shield:[0x21bfab,0xc3f766,0xe3ffec,0x193749],
    staff:[0xff6418,0xffbc27,0xfff4aa,0x8f201c],
    heavy:[0xe35728,0xffaf45,0xfff6ce,0x5a3427],
    lance:[0xdd7619,0xffcf4e,0xfff9ce,0x482a1f],
    rapier:[0x54bb60,0xd3f955,0xf4ffe3,0x224443],
    bow:[0xd89a23,0xffea41,0xfff9db,0x522d36],
    gun:[0xd95929,0xffb352,0xfff7cd,0x402934],
    ice:[0x2694e0,0x83e8ff,0xf3ffff,0x213973],
    drone:[0x7951de,0xba9bff,0xf1faff,0x272c73],
    tide:[0x2195ef,0x55eff5,0xf0feff,0x143d7b],
    bell:[0xffad52,0xffea90,0xffffee,0x6e4046],
    horn:[0xe27a22,0xffd255,0xfff9df,0x633245],
    score:[0x9544d9,0xd59dff,0xf9e9ff,0x432456],
    song:[0x12aaa8,0x79ffe0,0xecfffe,0x103e5c],
    card:[0xd5257e,0xff86c9,0xfff1d3,0x51224c],
    claw:[0xee3942,0xff9273,0xfff6cf,0x602239],
    shot:[0xd64b2c,0xff9e47,0xffefe1,0x641f34],
    orb:[0x9a45c3,0xff9ae5,0xffeefb,0x381d61],
    wave:[0xca3445,0xff7a4e,0xffdbc8,0x541d34],
    slam:[0xd43040,0xff823d,0xfff4d0,0x4c1d36],
    beast:[0x4290df,0xc6f6ff,0xf7ffe6,0x353464]
  };
  const tau=Math.PI*2;
  const active=()=>scene==='arena'&&!fastT();
  const neat=()=>SPEED>2||vw<610||StrikeArt.reduce()||FXS.length>32;
  const dot=(g,x,y,r,c,a)=>{if(a>.01&&r>.08)dot_(g,x,y,r,c,a)};
  const stroke=(g,p,w,c,a)=>{
    if(a>.01&&w>.15)line(g,p,w,c,a);
  };
  const vpath=(g,p,x,y,r,angle,col,k=1,a=1)=>{
    const q=rotP(p,x,y,angle,r);
    stroke(g,q,Math.max(1,r*.14*k),INK,.89*a);
    stroke(g,q,Math.max(.62,r*.07*k),col,a);
  };
  const ray=(g,x,y,angle,r0,r1,w,c,a=1,q=1)=>{
    const u=Math.cos(angle),v=q*Math.sin(angle);
    streak(g,x+u*r0,y+v*r0,x+u*r1,y+v*r1,w,c,a);
  };
  const ellipse=(g,x,y,r,h,angle,len,w,c,a=1)=>{
    if(!a||r<=0||h<=0)return;
    const p=[],n=Math.max(4,Math.ceil(len*3.3));
    for(let i=0;i<=n;i++){
      const ang=angle+len*i/n;
      p.push(x+Math.cos(ang)*r,y+Math.sin(ang)*h);
    }
    stroke(g,p,w,c,a);
  };
  const jewel=(x,y,r,ang,c,edge,alpha)=>{
    if(alpha<.01||r<.36)return;
    const p=rotP([0,-1.22,.52,-.06,0,1.16,-.52,.06],x,y,ang,r);
    cel(p,c,alpha,Math.min(2.4,r*.15));
    poly(FxT,[p[0],p[1],p[2],p[3],p[4],p[5]],edge,alpha);
  };
  function pool(x,y,r,c,a){
    if(a<.015)return;
    const h=sq();
    for(let i=0;i<3;i++){
      const w=r*(1-i*.26);
      ell(FxL,x,y,w,w*h,c,a*(.113+i*.117));
    }
  }
  // 近战先压低重心，远程拉弦、压膛或锁定，术法在掌前聚形。
  function wind(kind,a,ms,tg,sk){
    if(!active()||!pal[kind])return;
    const [c,b,white,dark]=pal[kind],to=tg?.[0]?.a;
    const span=Math.max(45,Math.min(ms,355));
    const delay=Math.max(0,ms-span),simple=neat();
    Fx(span>287.5?span*.8:Math.min(230,span),u=>{
      if(a.dead)return;
      const p=bod(a,.48),f=foot(a),q=to?bod(to):null;
      const d=(q?Math.sign(q[0]-p[0]):a.face)||1;
      const t=E3(u),o=Math.sin(Math.PI*u*.875);
      const r=Math.min(156,p[2])*(sk?1:.84),x=p[0]+d*r*.428,y=p[1]-.061*r;
      pool(f[0],f[1],r*.772,c,.77*o);
      switch(kind){
        case 'heavy':case 'slam':case 'wave':{
          for(let i=0;i<3;i++){
            const angle=(d>0?-1.87:1.27)+d*(.14+i*.181);
            ellipse(FxT,x,y,r*(.37+.13*i),r*.38,angle-d*(1-t),1.54,r*.029,b,o);
            const j=i+u;
            jewel(f[0]+d*r*(i-.5)*.381,f[1]-.56*r*o*(.5+i%2),
              r*(.038+i*.011),j,c,white,o);
          }
          break;
        }
        case 'lance':case 'rapier':case 'claw':{
          for(let j=-1;j<=1;j++){
            const w=kind==='claw'?.18:.082;
            const px=x-r*d*(1.2-.72*t),py=y+j*r*w;
            streak(FxT,px,py,x+r*d*.31,y+r*j*w*.62,r*(j?.019:.06),j?b:white,o);
          }
          break;
        }
        case 'bow':{
          const h=r*.49*t;
          stroke(FxT,[x-d*.12*r,y-h,x+d*.129*r,y,x-d*.12*r,y+h],.051*r,dark,o);
          stroke(FxT,[x-d*.12*r,y-h,x+d*.129*r,y,x-d*.12*r,y+h],.029*r,b,o);
          stroke(FxT,[x-d*.12*r,y-h,x-d*.58*r*t,y,x-d*.12*r,y+h],r*.012,white,o);
          ray(FxT,x,y,d>0?0:Math.PI,-r*t*.62,r*(.78-.45*t),.073*r,white,o);
          break;
        }
        case 'gun':case 'shot':case 'drone':{
          for(const i of [-1,1]){
            const py=y+i*r*(.33-.24*t);
            stroke(FxT,[x-.17*r*d,py,x+.24*r*d,py],r*.047,dark,o);
            stroke(FxT,[x-.17*r*d,py,x+.24*r*d,py],r*.022,b,o);
          }
          if(q&&!simple){
            const s=q[2]*(.59-.34*t);
            for(let i=0;i<4;i++)ellipse(FxT,q[0],q[1],s,s,i*1.571+t,.99,r*.018,b,o*.96);
          }
          break;
        }
        case 'horn':case 'song':case 'score':case 'bell':{
          for(let i=0;i<3;i++){
            const w=r*(.23+i*.104)*t;
            ellipse(FxT,x,y,w,w*.91,(i%2?1:-1)*u*1.91+1.89*i,2.56,r*.029,b,o);
          }
          note(x,y,r*.19,white,o,kind==='score');
          break;
        }
        case 'card':{
          for(let i=-1;i<=1;i++)cardP(x+i*r*.21*t,y-.22*r*t+Math.abs(i)*r*.066,r*.414,i*.558*t,
            Math.cos(u*3+i),i===0?white:c,o);
          break;
        }
        default:{
          for(let i=0;i<(simple?3:6);i++){
            const ang=1.047*i+u*1.61,w=r*(.596-.42*t);
            const X=x+Math.cos(ang)*w,Y=y+Math.sin(ang)*w;
            if(kind==='tide')dot(FxT,X,Y,r*.064,c,o);
            else jewel(X,Y,r*.103,ang+1.57,c,b,o);
          }
          if(kind==='ice')flake(x,y,r*.14,u,b,o);
        }
      }
      dot(FxA,x,y,r*(.057+.181*u),c,.38*o);
      dot(FxT,x,y,r*(.023+.042*u),white,o);
    },delay);
  }
  // 技能在发起者脚下留下独立的几何标志，和骨骼施法帧同步。
  const glyph={
    chen:[6,0xeff9ff,0xff5137,'blade'],hsguma:[3,0xd2ff89,0x23c6b0,'plate'],
    typhon:[4,0xe2fdab,0x91e6a1,'reticle'],fartth:[8,0xfff6ac,0xf5c33c,'scope'],
    archet:[3,0xffe1fc,0xff76ae,'wings'],snhunt:[5,0xc8f8ff,0x4e9fec,'frost'],
    kroos2:[5,0xfde9ad,0xff9436,'reticle'],texas:[4,0xc8efff,0x71aaff,'blade'],
    mlyss:[4,0xb0ffff,0x23baff,'drop'],ifrit:[6,0xffff8f,0xff5a19,'heat'],
    mgllan:[6,0xc6fbff,0x36c0ff,'frost'],cgbird:[6,0xfff7d2,0xffdc60,'wings'],
    heidi:[3,0xfff4d4,0xffa452,'fan'],skadi:[5,0xd7faff,0x4be7da,'drop'],
    cello:[4,0xe7d3ff,0x9b70ff,'fan'],ebnhlz:[7,0xffd2eb,0xd652a5,'plate']
  };
  function seal(id,a){
    if(!active()||!glyph[id])return;
    const [n,core,c,shape]=glyph[id],lite=neat();
    Fx(394,t=>{
      if(a.dead)return;
      const [x,y,k]=foot(a),s=sq(),f=fall(t,.43),e=E3(clamp(t*2.6));
      const radius=Math.min(148,k)*(.42+.382*e+.21*t);
      pool(x,y,radius*1.22,c,.69*f);
      ring(FxL,x,y,radius,radius*s,radius*.02,c,f);
      for(let i=0;i<n;i++){
        const a0=i*tau/n+.46*t+.23;
        const dx=Math.cos(a0),dy=Math.sin(a0),px=x+dx*radius*.83,py=y+dy*s*radius*.83;
        ellipse(FxL,x,y,radius*.905,radius*.905*s,a0+.044,tau/n*.636,radius*.032,core,f);
        const r=radius*(.06+.073*e);
        if(shape==='frost'||shape==='plate'||shape==='blade'){
          jewel(px,py,r*(shape==='blade'?1.12:.72),shape==='blade'?.47:a0+.67,c,core,.91*f);
        }else if(shape==='reticle'||shape==='scope'){
          ray(FxL,x,y,a0,radius*.61,radius*1.21,radius*.072,core,f,s);
          if(shape==='scope')dot(FxT,px,py,r*.29,core,f);
        }else if(shape==='drop'){
          ring(FxL,px,py,r*1.8,r*.93,r*.22,core,f);
          dot(FxT,px,py-t*t*r*2.88,r*.48,c,f);
        }else if(shape==='wings'){
          feather(px,py-radius*t*.48,r*1.37,a0+t*1.9,i%2?core:c,f);
        }else if(shape==='heat'){
          streak(FxT,px,py,px+dx*r*.7,py-r*(1.65+t*1.74),r*.66,core,f);
        }else if(!lite||!(i%2)){
          note(px,py-r*t*2.04,r*1.32,i%2?core:c,f,i%2);
        }
      }
    });
  }
  // 补足跃迁、惯性和出手残影。伤害依然由原先的投射物或近战节拍触发。
  function release(k,a,T,sk,fast=false){
    if(!active()||!a||!pal[k]||!T?.length)return;
    if(fast&&neat())return;
    const [c,hot,white,dark]=pal[k],p=bod(a,.49),q=bod(T[0]),f=foot(a);
    const d=Math.sign(q[0]-p[0])||1,r=Math.min(158,p[2])*(fast?.61:1);
    const x=p[0]+d*r*.36,y=p[1],theta=Math.atan2(q[1]-y,q[0]-x);
    const emit=k==='shot'||k==='gun';
    const hard=['heavy','slam','wave'].includes(k);
    const point=['bow','gun','shot','drone','lance','rapier'].includes(k);
    const lite=neat()||fast;
    if(!lite&&emit)Fx(263,t=>{
      const h=fall(t,.4),s=.038*r;
      const X=x-d*r*(.31+t*.77),Y=y+r*(-1.406*t+2.088*t*t);
      cel(rotP([-1.68,-.81,1.7,-.81,1.7,.81,-1.68,.81],X,Y,t*10,s),0xe9a33e,h,s*.404);
      stroke(FxT,rotP([-1.33,0,.64,0],X,Y,t*10,s),s*.48,white,h);
    });
    Fx(fast?101:189,t=>{
      const e=E3(t),h=fall(t,.14);
      pool(f[0],f[1],r*(.72+e*.49),c,.57*h);
      if(point){
        for(const s of [-1,1]){
          const L=r*(.18+.5*t),G=theta+s*.13;
          const X=x+L*Math.cos(G),Y=y+L*Math.sin(G);
          ray(FxT,X,Y,G,.023*r,r*(.84-.25*t),r*.042,hot,h);
          if(!lite)ray(FxA,X,Y,G,.061*r,r*.64,r*.1,c,.53*h);
        }
        if(k==='drone'||k==='gun'||k==='bow'){
          for(let i=0;i<4;i++){
            const ang=.22+i*1.571,w=(.24+.26*e)*r;
            ray(FxT,x,y,ang,.12*r,w,r*.047,white,h);
          }
        }
      }else if(hard||k==='claw'){
        for(let j=-1;j<=1;j++){
          const y=f[1]+j*r*.157;
          streak(FxL,f[0]+.17*r*d,y,f[0]-d*r*(.64+.8*e),y-j*r*t*.11,r*.086,dark,h);
          streak(FxL,f[0]+.11*r*d,y,f[0]-d*r*(.34+.68*e),y-j*r*t*.11,r*.044,hot,h);
        }
      }else{
        const count=lite?3:5;
        for(let i=0;i<count;i++){
          const ang=.48+i*tau/count+t*.68,w=r*(.14+.4*e);
          const X=x+w*Math.cos(ang),Y=y+w*Math.sin(ang);
          if(k==='ice'||k==='orb')jewel(X,Y,r*.066,ang,c,white,h);
          else if(k==='card')jewel(X,Y,r*.062,t*.6,c,hot,h);
          else dot(FxT,X,Y,r*.044,i%2?hot:white,h);
        }
        ellipse(FxA,x,y,r*(.2+e*.37),r*(.17+e*.32),t*4,4.71,r*.045,hot,h*.73);
      }
    });
  }
  // 命中核心按属性区分。外圈的颜色与碎屑分别由武器和目标决定。
  function imprint(kind,x,y,s,d,t,a){
    const [c,b,white]=pal[kind],atk=KAT(kind);
    if(['shot','gun','bow','drone'].includes(kind)){
      const r=s*(1.12-.59*t);
      const tilt=kind==='bow'?.785:0;
      for(let j=0;j<4;j++){
        const angle=j*1.571+tilt-.21*t;
        ellipse(FxT,x,y,r,r,angle+.22,1.11,.122*s,INK,.86*a);
        ellipse(FxT,x,y,r,r,angle+.22,1.11,.067*s,b,a);
        ray(FxT,x,y,angle,.41*s,1.15*s,.08*s,white,a);
      }
      if(kind==='drone'){
        const marks=rotP(hexP_(s*.44,.52),x,y,t*.41);
        stroke(FxT,[...marks,...marks.slice(0,2)],s*.061,c,a);
      }
      dot(FxT,x,y,.22*s,white,a);
    }else if(atk==='tal'||kind==='bell'){
      for(let j=0;j<3;j++){
        const r=s*(.31+.24*j+t*.49);
        ellipse(FxT,x,y,r,r*.79,j*2.09+.63*t,4.15,s*.096,INK,.73*a);
        ellipse(FxT,x,y,r,r*.79,j*2.09+.63*t,4.15,s*.052,j===1?b:white,a);
      }
      if(kind==='card')cardP(x,y,s*.93,t*.61-.41,.825,c,a);
      else note(x,y,s*.46,white,a,kind==='score');
    }else if(atk==='int'||kind==='beast'){
      if(kind==='ice'||kind==='beast')flake(x,y,s*.86,t,c,a);
      else if(kind==='tide'){
        for(let j=0;j<3;j++){
          const ang=t*2+j*2.094;
          moon3(x,y,s*.8,s*.68,ang,0,2.06,s*.148,b,a);
        }
      }else{
        for(const j of [-1,1]){
          const marks=rotP(hexP_(s*(.57+j*.128),.52),x,y,j*t*.91);
          stroke(FxT,[...marks,...marks.slice(0,2)],s*.094,INK,a);
          stroke(FxT,[...marks,...marks.slice(0,2)],s*.055,j===1?white:c,a);
        }
      }
      jewel(x,y,s*.492,t*.55,b,white,a);
    }else if(kind==='rapier'||kind==='lance'||kind==='claw'){
      const count=kind==='lance'?1:kind==='rapier'?2:3;
      for(let j=0;j<count;j++){
        const angle=(kind==='lance'?-.17:kind==='claw'?-.56+.087*j:j?.86:-.59)*d;
        const px=x+(j-(count-1)*.5)*s*.435;
        const p=[-1.45,0,-.184,-.124,1.65,0,.038,.134];
        cel(rotP(p,px,y,angle,s),c,a,s*.05);
        poly(FxT,rotP(p,px,y,angle,s*.738),white,a);
      }
    }else{
      const n=kind==='wave'?6:kind==='slam'?10:8;
      cel(rotP(starP(n,s,s*.397,.12),x,y,t*.094),c,a,s*.055);
      poly(FxT,rotP(starP(n,s*.859,s*.301,.15),x,y,t*.1),b,a);
      poly(FxT,rotP(starP(n,s*.723,s*.21,.12),x,y,t*.098),white,a);
    }
  }
  function residue(kind,p,r,d,h){
    if(!active()||neat()&&map2.wn>1)return;
    const [x,y]=p,[c,light,white,dark]=pal[kind],s=sq();
    const group=['score','bell','horn','song','tide','wave'].includes(kind)?'echo':
      ['ice','beast','orb','card'].includes(kind)?'bits':
      ['rapier','lance','claw','gun','bow','shot','drone'].includes(kind)?'trail':'';
    if(!group)return;
    Fx(435,t=>{
      const f=fall(t,.221),e=E3(t);
      if(group==='echo'){
        for(let i=0;i<3;i++){
          const radius=r*(.44+.29*i+e*.89);
          ellipse(FxL,x,y,radius,radius*s,t+i*2.094,4.31-i*.63,r*.035,i%2?white:c,f*.8);
        }
      }else if(group==='trail'){
        for(let i=-1;i<=1;i++){
          const angle=(d>0?.13:Math.PI-.13)+i*.189,w=r*(.58+e*.91);
          ray(FxL,x,y,angle,r*.07,w,r*.092,dark,f*.78,s);
          ray(FxL,x,y,angle,r*.06,w*.865,r*.046,light,f*.72,s);
        }
      }else{
        for(let i=0;i<4;i++){
          const phi=i*1.57+1.07*t;
          const px=x+Math.cos(phi)*r*.964,py=y+Math.sin(phi)*s*r*.841;
          jewel(px,py,r*.113,phi-.247,c,light,f);
        }
      }
    });
  }
  // 附着状态有落下时的符号，也有脚边的持续效果，趁行动间隙可以辨认。
  const marks={
    burn:0xff682b,bleed:0xf2384f,chill:0x77caff,frz:0xb3f9ff,stun:0xffe84e,
    vul:0xcf7aff,sun:0xffa552,weak:0xb2c3d6,taunt:0xff6241,shock:0xffea41,
    conf:0xff97e5,blind:0xa290b3,wet:0x42caff,ent:0xace54a,mark:0xff2454
  };
  function sign(k,x,y,r,a,t){
    const c=marks[k];
    if(!c||a<.01)return;
    const path=(p,off=0,s=1)=>vpath(FxT,p,x,y,r*s,off,c,1,a);
    if(k==='burn'){
      cel(rotP([0,-1,.56,-.05,.31,-.51,.84,.12,.61,.83,-.32,.97,-.71,.25,-.41,-.59,-.22,-.12],x,y,.12*Math.cos(t),r),c,a,r*.13);
      poly(FxT,rotP([.01,-.42,.39,.45,0,.81,-.429,.31],x,y,0,r),0xffdf74,a);
    }else if(k==='chill'||k==='frz'){
      flake(x,y,r,t*.26,c,a);
      if(k==='frz')jewel(x,y,r*.64,.17,0x519dec,0xf6ffff,a);
    }else if(k==='bleed'||k==='wet'){
      cel(rotP([0,-1.14,.59,.015,.59,.51,.3,.82,-.31,.82,-.61,.52,-.64,.13],x,y,.16,r),c,a,.14*r);
      dot(FxT,x-r*.244,y+r*.181,r*.127,0xfffafa,a);
    }else if(k==='stun'){
      cel(rotP(starP(5,r,.45*r),x,y,t),c,a,.141*r);
    }else if(k==='shock'){
      cel(rotP([.12,-1.09,-.73,.19,-.069,.19,-.331,1.12,.764,-.19,.089,-.19,.42,-1.09],x,y,.24,r),c,a,r*.129);
    }else if(k==='vul'||k==='sun'){
      path([-.1,-.82,-.86,-.67,-.68,.36,-.163,.88,-.36,.26,.01,-.26,-.19,-.36,-.1,-.82]);
      path([.14,-.9,.88,-.69,.64,.36,.038,.97,.33,.06,.12,0,.31,-.42,.14,-.9]);
      if(k==='sun')path([-.86,-1,.11,-1.22,.93,-.99]);
    }else if(k==='weak'||k==='taunt'){
      const tilt=k==='taunt'?Math.PI:0;
      path([-.84,-.79,0,-.15,.84,-.79],tilt);
      path([-.79,.06,0,.78,.79,.06],tilt);
    }else if(k==='conf'){
      ellipse(FxT,x,y,r,r*.73,t,4.99,r*.157,c,a);
      ellipse(FxT,x,y,r*.61,r*.44,t+4.97,5.31,r*.127,c,a);
    }else if(k==='blind'){
      path([-1,0,-.5,-.42,.03,-.61,.54,-.42,1,0,.42,.43,-.08,.61,-.62,.34,-1,0]);
      path([-.76,.96,.76,-.96]);
    }else if(k==='ent'){
      for(let j=0;j<3;j++)path([-.13,.59,-.63,-.22,0,-1,.584,-.19,-.13,.59],j*2.094,.8);
    }else{
      path([-.69,-.8,.69,.8]);path([-.69,.8,.69,-.8]);
      ring(FxT,x,y,.99*r,.99*r,.118*r,c,a);
    }
  }
  function inflict(a,k){
    if(!active()||!marks[k])return;
    const c=marks[k];
    Fx(396,t=>{
      const e=E3(clamp(t*2.5)),f=fall(t,.55);
      const p=bod(a,.55),q=foot(a),r=Math.min(p[2],146);
      const side=a.face<0?-1:1,x=p[0]+side*r*(.61-.136*e),y=p[1]-r*t*.238;
      const radius=r*(.06+.193*e-.077*t);
      pool(q[0],q[1],r*(.38+.49*e),c,f*.81);
      for(let i=0;i<3;i++){
        ellipse(FxL,q[0],q[1],r*.65,r*.65*sq(),i*2.094+t,1.45,r*.033,c,f);
      }
      dot(FxT,x,y,radius*1.4,0x1c1727,f*.82);
      ring(FxT,x,y,radius*1.32,radius*1.32,radius*.089,c,f);
      sign(k,x,y,radius,f,2*t);
    });
  }
  function held(u,p,now){
    if(!active())return;
    const t=StrikeArt.reduce()?0:now*.002;
    const [x,y,r]=p;
    const keys=Object.keys(marks).filter(k=>u.s[k]>0&&!['frz','stun','taunt'].includes(k));
    if(keys.length){
      const size=Math.max(3.4,Math.min(r*.083,10));
      let i=0;
      for(const k of keys.slice(0,neat()?3:5)){
        const a=(i-1)*.674-.13,L=r*(.466+.041*Math.sin(t+i));
        const X=x+Math.cos(a)*L*(u.foe?1:-1),Y=y+Math.sin(a)*L*sq()-.083*r;
        sign(k,X,Y,size,.91,t+i++);
        if(k==='wet')ring(FxL,x,y,r*.54,r*.54*sq(),.018*r,marks.wet,.58);
        if(k==='ent')for(let j=0;j<2;j++){
          ellipse(FxT,x,y-.069*r,.41*r,.14*r,t*.32+j*3.142,2.303,.026*r,marks.ent,.84);
        }
      }
    }
    if(u.foe&&(u.rage||u.ch)){
      const c=u.ch?0xffbf4c:0xfa3047,R=Math.min(r*1.38,r*u.a.k*.77);
      const n=u.ch?6:3;
      for(let i=0;i<n;i++){
        const angle=t*.782+i*tau/n;
        ellipse(FxL,x,y,R,R*sq(),angle,tau/n*.72,.035*r,c,.62);
      }
    }
  }
  // 天气粒子与地面相接。采样位置固定，淡出再循环。
  function climate(now){
    const F=map2.fight;
    if(!F||!active()||F.den||StrikeArt.reduce())return;
    const w=F.wx;
    if(!w||w==='sun')return;
    const n=neat()?7:14;
    for(let i=0;i<n;i++){
      const x=vw*((.128+i*.618034)%1),y=vh*(.29+.37*((.056+i*.28284)%1));
      const u=(now*.00069+i*.729)%1,f=Math.sin(u*3.14159),r=cam.k;
      if(w==='rain'||w==='black'){
        const k=w==='rain'?0xbceafd:0xd28def;
        const R=r*(.018+.123*u);
        ring(FxL,x,y,R,R*sq(),.96,k,.469*(1-u));
        if(u<.46)stroke(FxL,[x,y,x+u*r*.062,y-r*.092*f],1.08,k,.577);
      }else if(w==='sand'||w==='fog'){
        const c=w==='sand'?0xffd994:0xe7f5ff;
        const l=(u-.5)*r*1.48;
        ell(FxL,x+l,y,r*(.46+u*.38),r*.072,c,.112*f);
        streak(FxL,x+l,y,x+l+r*.5,y-.031*r,.018*r,c,.3*f);
      }else if(w==='snow'){
        dot(FxL,x,y-u*r*.081,r*.019,0xeefbff,.68*f);
      }
    }
  }
  function aid(k,a){
    if(!active()||!a)return;
    const pal={guard:0x78d4ff,heal:0x69efb0,taunt:0xff7838,cheer:0xffda51,revive:0xfff6b1,calm:0x6be6fa};
    const c=pal[k];if(!c)return;
    Fx(333,t=>{
      if(a.dead)return;
      const p=foot(a),r=Math.min(151,p[2]),f=fall(t,.42),e=E3(t);
      const [x,y]=p,h=sq();
      pool(x,y,.92*r,c,.76*f);
      for(let i=0;i<4;i++){
        const ang=i*1.571+t;
        const X=x+Math.cos(ang)*r*.59,Y=y+Math.sin(ang)*r*.59*h;
        ellipse(FxL,x,y,r*.64,h*r*.64,ang,1.19,.027*r,c,f);
        if(k==='guard'){
          const z=r*.23*e;
          const shape=rotP([-.67,-1,0,-1.19,.67,-1,.52,.064,0,.6,-.52,.064],X,Y-z*.436,0,z);
          poly(FxT,shape,0x266ebd,.43*f);
          stroke(FxT,[...shape,...shape.slice(0,2)],.022*r,c,f);
        }else if(k==='heal'||k==='revive'){
          const z=Y-r*e*(i%2?.87:.459),w=r*(k==='revive'?.128:.081);
          stroke(FxT,[X-w,z,X+w,z],.047*r,c,f);
          stroke(FxT,[X,z-w,X,z+w],.05*r,c,f);
        }else if(k==='calm')jewel(X,Y-r*e*.53,r*.095,0,c,0xf0fbff,f);
        else sign('taunt',X,Y-r*e*.68,r*.104,f,t);
      }
    });
  }
  function result(k,a,d=1,mat=0){
    if(!active()||!a)return;
    const p=bod(a,.457),f=foot(a),r=Math.min(146,p[2]);
    const dying=k==='die',crack=k==='break',blocked=k==='block',dodge=k==='dodge';
    const color=[0xffab76,0xe7b774,0xd8edff,0xcab999,0xf08bff,0x75ebff][mat]||0xf0cfa4;
    const hot=dying?color:crack?0x85ffff:blocked?0x9fcfff:dodge?0xb4fbff:0xf7ab60;
    const x=p[0],y=p[1],h=sq();
    const count=dying?12:crack?8:5;
    Fx(dying?468:crack?315:182,t=>{
      const e=E3(t),fade=fall(t,dying?.46:.249);
      if(dying){
        const w=r*(.12+1.14*e);
        pool(f[0],f[1],w*.92,color,fade*.7);
        ring(FxL,f[0],f[1],w,w*h,r*.039,color,fade*.69);
        for(let j=0;j<count;j++){
          const angle=2.3999*j+.65,L=(.51+.762*((j*1.238)%1))*r;
          const X=f[0]+L*Math.cos(angle)*e;
          const Y=f[1]+L*Math.sin(angle)*h*e-r*(.19+(j%5)*.092)*Math.sin(t*Math.PI);
          const s=r*(.041+j%4*.022)*fade;
          if(mat===5)dot(FxT,X,Y,s,color,fade);
          else if(mat===2)ray(FxT,X,Y,angle,.04*r,.217*r,r*.035,color,fade);
          else jewel(X,Y,s,angle+2.63*t,0x3b3346,color,fade);
        }
        return;
      }
      if(k==='miss'||dodge){
        for(let i=0;i<3;i++){
          const X=x+r*d*(e-.38),Y=y+r*(i-1)*.197;
          streak(FxT,X-d*.77*r,Y,X+d*.41*r,Y-r*.16,r*.065,0x162532,fade);
          streak(FxT,X-d*.76*r,Y,X+d*.39*r,Y-r*.16,r*.033,hot,fade);
        }
        if(dodge)for(let j=0;j<2;j++){
          const w=.56*r+e*.18*r;
          ellipse(FxT,x+r*d*(e*.293-j*.229),y,w*.619,w,d===1?2.01:-1.04,2.096,.027*r,hot,fade);
        }
      }else if(blocked){
        const X=x-.411*r*d;
        const radius=r*(.32+.348*e);
        for(const s of [.86,1]){
          ellipse(FxT,X,y,radius*s*.577,radius*s,d>0?1.98:-1.14,2.18,s*r*.081,INK,fade);
          ellipse(FxT,X,y,radius*s*.577,radius*s,d>0?1.98:-1.14,2.18,s*r*.041,hot,fade);
        }
        for(let i=0;i<5;i++)ray(FxT,X-.31*r*d,y,(d>0?Math.PI:0)+(i-2)*.525,r*.11,r*(.22+.49*e),.041*r,0xffef92,fade);
      }else if(crack){
        for(let i=0;i<count;i++){
          const ang=i*tau/count;
          const X=x+Math.cos(ang)*r*(.38+.49*e);
          const Y=y+Math.sin(ang)*r*(.546+.36*e)+.526*r*t*t;
          const s=r*(.082+(i%3)*.038)*fade;
          cel(rotP([-1.32,0,-.28,-1.29,1.47,-.55,.7,.62],X,Y,ang+t*4.17,s),hot,fade,s*.18);
          jewel(X,Y,s*.81,ang+t*3.96,0x4dbbff,0xffffff,fade);
        }
      }else if(k==='crit'){
        const w=r*(1.16-.281*e);
        for(let i=0;i<4;i++){
          const ang=.7854+i*1.571;
          vpath(FxT,[-.49,.27,0,0,.46,.27],x+w*Math.cos(ang),y+w*Math.sin(ang),.43*r,ang+1.571,0xffd146,.83,fade);
        }
      }
    });
  }
  // 首领拥有四个阶段。萨米用鹿角与冰片，海怪用环状潮汐，其他灾厄用断裂的棱晶。
  function boss(u,phase){
    const a=u?.a,D=u?.d;
    if(!a||!D||!active())return;
    const big=!!(D.boss||D.sg||D.big),intro=phase==='in',rage=phase==='rage',down=phase==='die';
    if(!big&&(intro||down))return;
    const ice=!!D.boss,tide=!!D.hull||Snd.material(u)===5;
    const c=rage?0xff5238:ice?0x4abcf8:tide?0x21c5cc:0xc360e3;
    const rim=rage?0xffd151:ice?0xc3f6ff:tide?0x82fff6:0xffa9d4;
    const count=neat()?5:ice?9:7;
    Fx(down?756:intro?642:rage?488:578,t=>{
      if(a.dead)return;
      const [x,y,s]=foot(a),b=bod(a,.54),h=sq(),w=Math.min(166,s)*Math.min(1.66,a.k||1);
      const fade=fall(t,.62)*clamp(t*8),close=E3(t),r=w*(down?.44+close*1.39:
        intro?.69+close*.372:rage?.49+.92*close:1.57-close*.971);
      pool(x,y,r*1.184,c,.76*fade);
      for(let j=0;j<3;j++){
        ellipse(FxL,x,y,r,r*h,t*.873+2.094*j,1.66,.047*w,c,.82*fade);
        ellipse(FxL,x,y,r*.912,r*.912*h,.821-t*.661+2.094*j,1.7,.018*w,rim,fade);
      }
      for(let j=0;j<count;j++){
        const ang=j*tau/count+t*(down?1.266:.43);
        const X=x+Math.cos(ang)*r,Y=y+Math.sin(ang)*r*h;
        const k=w*.167*(1+(j%3)*.236),z=down?Math.sin(t*3.14159)*w*(1+j%3*.22):k*t;
        if(tide){
          ellipse(FxT,X,Y-z,k*.744,k*.912,ang+4*t,3.41,.043*w,rim,fade);
        }else{
          jewel(X,Y-z,k*(rage?1.29:.8),down?ang+t*2.8:ang*.028,c,rim,fade);
        }
        if(!down)streak(FxA,X,Y,X,Y-k*2.452,w*.079,c,fade*.59);
      }
      if(ice&&!down){
        for(const side of [-1,1]){
          const f=(x0,y0)=>[b[0]+side*w*x0,b[1]+w*y0];
          const l=[...f(.126,-.29),...f(.421,-.42),...f(.733,-.664),...f(.805,-.956)];
          stroke(FxT,l,w*.049,0x19385f,fade);
          stroke(FxT,l,w*.027,rim,fade);
          for(let j=0;j<3;j++){
            const X=.379+j*.19,Y=-.398-j*.137;
            stroke(FxT,[...f(X,Y),...f(X-.043,Y-.187-j*.03)],w*.028,rim,fade);
          }
        }
      }
      if(down){
        const k=w*(1-close);
        for(let i=0;i<5;i++){
          const ang=i*1.257+.21;
          ray(FxA,b[0],b[1],ang,k*.03,w*(.54+close*1.6),w*.124,c,fade*.68);
        }
      }
    });
  }
  return {pal,wind,seal,release,imprint,residue,inflict,held,climate,aid,result,boss,glyph};
})();
