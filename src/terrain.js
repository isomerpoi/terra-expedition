/* 全图与战场共用的微缩布景。只读规则里的格号，不写入地图和同步状态。 */
const TerraParts=(()=>{
  const tau=2*Math.PI;
  const fade=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
  const register=(k,fn,n=36)=>M3?.registerScenery(k,fn,n);
  const ring=(x,y,z,r,n=6,s=1,a=0)=>Array.from({length:n},(_,j)=>{
    const u=j*tau/n+a;
    return [x+r*Math.cos(u),y,z+r*s*Math.sin(u)];
  });
  function skin(K,a,b,c,o){
    const p=[];
    for(let j=0;j<a.length;j++){
      const k=(j+1)%a.length;
      p.push(...a[j],...b[j],...a[k],...b[j],...b[k],...a[k]);
    }
    K.mesh(p,c,o);
  }
  function cap(K,a,top,c,o){
    const p=[];
    for(let j=0;j<a.length;j++)p.push(...a[j],...top,...a[(j+1)%a.length]);
    K.mesh(p,c,o);
  }
  function beam(K,a,b,w,c,o={}){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=Math.hypot(x,y,z);
    if(len<.0001)return;
    K.b(w,len,o.depth||w,...a,c,{ry:Math.atan2(x,z),rx:Math.acos(y/len),...o});
  }
  // 正面朝着玩家。适合铺窗格、匾额、彩玻璃和防浪板。
  function panel(K,x,y,z,w,h,c,o={}){
    const a=x-w/2,b=x+w/2;
    K.mesh([a,y,z,b,y,z,b,y+h,z,a,y,z,b,y+h,z,a,y+h,z],c,o);
  }
  function plate(K,x,y,z,w,d,c,o={}){
    const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2;
    K.mesh([a,y,u,a,y,v,b,y,v,a,y,u,b,y,v,b,y,u],c,o);
  }
  function slab(K,x,y,z,w,h,d,c,rot=0){
    K.s(w,x,y,z,c,{d:0,sy:h/w,sz:d/w,ry:rot,rz:.08});
  }
  function mast(K,x,y,z,h,c='#d95036',s=.25){
    K.c(.007,.013,h,4,x,y,z,'#553b32',{open:true});
    K.b(s,s*.53,.012,x+s/2,y+h-s*.58,z,c,{pv:[x,y+h,z],a:5});
  }
  function light(K,x,y,z,w,h,c='#ffe59a',ph=0){
    panel(K,x,y,z,w,h,c,{a:14,g:.98,ph});
  }
  function blade(K,x,y,z,w,h,c,rot=0){
    const a=w*Math.cos(rot),b=w*Math.sin(rot);
    K.mesh([x-a,y,z-b,x+a,y,z+b,x+a*.55,y+h,z+b*.55],c,{a:18,pv:[x,y,z]});
  }
  return {tau,fade,register,ring,skin,cap,beam,plate,panel,slab,mast,light,blade};
})();

const LMScene=(()=>{
  const {tau,fade:ease,register:reg,ring,skin,cap,beam,plate,panel,slab,mast,light,blade}=TerraParts;
  const fade=k=>ease((k-15)/11);
  const ground=q=>q&&!q.sea&&q.k!==3?1:0;
  const replace=q=>q&&!q.sea?1:0;
  const frost=q=>q.of==='sami'||q.of==='kjerag'||q.of==='ursus'||q.b0==='snow'||q.b0==='ice';
  const desert=q=>q.b0==='sand'||q.of==='sargon'||q.of==='minos'||q.of==='siesta';
  // 只在连续移动吃紧时减少额外草木和飞屑。模型种类与种子完全独立。
  let detail=1,goal=1,duration=0,ticks=0;
  const quality={
    get value(){return detail},
    track(now,dt,moved){
      if(TEST||document.hidden||dt<=0||cam.k<=15||!M3?.on)return;
      if(moved||scene==='arena'){
        duration+=dt;
        ticks++;
        if(duration>1450&&ticks>20){
          const mean=duration/ticks;
          if(mean>38)goal=.48;
          else if(mean>26)goal=Math.min(goal,.73);
          else if(mean<20)goal=1;
          duration=ticks=0;
        }
      }
      if(Math.abs(goal-detail)>.0001){
        detail+=Math.sign(goal-detail)*Math.min(Math.abs(goal-detail),dt/1750);
        dirty=true;
      }
    }
  };
  // 雪松枝片分成几层，上面覆雪，最下方的枝尖保留深青色。
  function cedar(K,x,z,s,i){
    K.g(()=>{
      const n=5+i%2;
      K.c(.022,.054,.36,5,0,0,0,'#544338',{open:true});
      for(let j=0;j<3;j++){
        const y=.141+j*(.207+i*.012),w=.333-j*.06+i*.009;
        const a=ring(0,y,0,w,n,.95,i+j*.33);
        const b=a.map(([x,y,z],k)=>[x*.91,y+.044+.064*h2(k,41+j),z*.91]);
        const c=b.map(([x,y,z])=>[x*.92,y+.022,z*.92]);
        skin(K,a,b,['#1e4754','#23615f','#498e82'][j]);
        skin(K,b,c,'#8bb6c9');
        cap(K,c,[.016*(i-1),y+.52-.015*j,0],['#94bbcc','#cce5eb','#fffbed'][j]);
      }
    },x,0,z,{k:s,ry:i*.74});
  }
  function trunk(K,x,z,s,i){
    K.g(()=>{
      const c=i===1?'#634540':'#49373b',wood='#8e6753';
      const a=[0,0,0],b=[.023*(i-1),.35,.022],d=[.095,.606,-.04];
      beam(K,a,b,.097,c);
      beam(K,b,d,.058,c);
      beam(K,d,[.066,.83,.065],.036,wood);
      for(let j=0;j<3;j++){
        const h=j*2.23+i,p=[.19*Math.cos(h),.47+j*.061,.19*Math.sin(h)];
        beam(K,b,p,.045,c);
        beam(K,p,[p[0]*1.4,p[1]+.204,p[2]*1.12],.029,wood);
        if(j!==1)beam(K,p,[p[0]*1.28,p[1]+.034,p[2]*1.64],.028,c);
      }
    },x,0,z,{k:s,ry:i*.58});
  }
  function stone(K,x,y,z,w,h,d,i,c,c1){
    const a=ring(x,y-.021,z,w,6,d,i*.76);
    const b=a.map(([u,,v],j)=>[x+(u-x)*.7+w*.075,y+h*(.61+h2(i,j)*.36),z+(v-z)*.76]);
    skin(K,a,b,c);
    cap(K,b,[x,y+h,z],c1);
  }
  function pile(K,i,c1,c2){
    for(let j=0;j<4;j++){
      const a=j*2.24+i,s=j===0?.17:.06+.074*h2(j,i);
      slab(K,j?.19*Math.cos(a):0,s*.34,j?.17*Math.sin(a):0,s,s*(j?.61:.86),s*.83,j%2?c1:c2,a);
    }
  }
  for(let i=0;i<3;i++){
    reg('cedar'+i,K=>{
      for(let j=0;j<3;j++){
        const a=3.39+j*1.27+i*.052;
        cedar(K,Math.cos(a)*.56,Math.sin(a)*.58,.71+h2(i,j+6)*.31,(j+i)%3);
      }
      slab(K,.39,.016,.16,.203,.118,.176,'#abc3d0',i);
      slab(K,.39,.052,.16,.187,.107,.142,'#fff8e5',i);
      if(i!==2)stump(K,-.49,.266,i);
    });
    reg('deadwood'+i,K=>{
      trunk(K,-.285,-.39,.93+.094*i,i);
      trunk(K,.352,-.356,.707,i+1);
      stump(K,.45,.138,i);
      slab(K,-.52,.05,.154,.17,.122,.136,'#705c54',i);
      for(let j=0;j<4;j++)blade(K,.42+j*.03,0,.21,.027,.12+h2(j,i)*.09,'#d59751',j*.48);
    });
    reg('snowcap'+i,K=>{
      stone(K,0,0,0,.22,.15+i*.034,.78,i,'#3f4857','#555867');
      slab(K,-.025,.126+i*.027,-.02,.239,.082,.197,'#f3f8f3',i*.35);
      slab(K,.17,.046,.119,.148,.133,.115,'#cfdee9',i);
      slab(K,-.156,.01,.114,.168,.078,.131,'#fff8e7',-i*.41);
      if(i===1)cedar(K,-.02,0,.54,2);
    },80);
    reg('floe'+i,K=>{
      stone(K,0,.014,0,.34,.062+i*.019,.77,1+i,'#6bbacc','#e8f5ef');
      stone(K,-.242,.011,.137,.145,.077,.76,i,'#5a9bc3','#c9e7ea');
      if(i===1)stone(K,.321,.004,-.101,.162,.075,.59,3,'#75bad1','#f6f5e3');
    },80);
    reg('icefin'+i,K=>{
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.112,z=j%2*.102;
        const w=j===1?.113:.068,h=j===1?.43+.14*i:.13+.237*h2(i,j);
        const a=ring(x,-.01,z,w,4,.78,j);
        const b=ring(x+(j-1.7)*.028,h*.71,z-.028,w*.67,4,.78,j);
        skin(K,a,b,j===1?'#5bacce':'#6ecee5',{g:.16});
        cap(K,b,[x+(j-1.6)*.045,h,z-.07],j%2?'#efffff':'#bddfeb',{g:.24});
      }
    });
    reg('cactus'+i,K=>{
      const h=.38+i*.088;
      K.c(.067,.092,h,6,0,0,0,'#488450');
      K.s(.069,0,h,0,'#81a055',{d:0});
      for(let j=-1;j<=1;j+=2){
        const y=h*(j<0?.34:.56);
        beam(K,[0,y,0],[j*.137,y+.025,0],.078,'#537e45');
        K.c(.04,.049,.168,j<0?6:5,j*.137,y,0,'#72a45b');
        K.s(.043,j*.137,y+.169,0,'#93ac58',{d:0});
        if(j>0)K.o(.045,j*.147,y+.216,0,'#f05c3e',{sy:1.41});
      }
      for(let j=0;j<4;j++)blade(K,.18+j*.028,.003,.126,.043,.085+.07*h2(j,58),'#b69944',j*.47);
      slab(K,-.132,.031,.067,.092,.056,.065,'#b75f32');
    });
    reg('butte'+i,K=>{
      const h=.36+.16*i;
      stone(K,-.03,0,0,.22,h*.62,.81,i,'#964529','#b75a37');
      stone(K,-.016,h*.49,.012,.151,h*.35,.81,i+1,'#b77045','#ac6142');
      stone(K,.016,h*.71,.018,.223,h*.257,.81,i+2,'#b25836','#ecad6f');
      stone(K,.16,0,.091,.133,h*.214,.71,i,'#8c4b36','#d98b55');
      slab(K,-.187,.026,.162,.128,.09,.089,'#be804b',i);
    },64);
    reg('rubbleTrail'+i,K=>pile(K,i,i===1?'#b98770':'#7f6f68',i===0?'#bb8463':'#d8ae87'),120);
    reg('ore'+i,K=>{
      const v=i===0?3:5;
      for(let j=0;j<v;j++){
        const a=j*2.03,w=j?.052+.024*h2(i,j):.13;
        const h=j?.19+.31*h2(i,j):.47+.137*i;
        const x=j?.165*Math.cos(a):0,z=j?.127*Math.sin(a):0;
        const base=ring(x,-.03,z,w,5,.9,j);
        const tip=[x*1.634+.052,h,z*1.38-.056];
        const b=ring(x*1.51+.033,h*.704,z*1.24-.036,w*.75,5,.9,j);
        skin(K,base,b,j%2?'#332437':'#241e31');
        cap(K,b,tip,j%2?'#bd3541':'#8a4355');
        if(j===0||j===3){
          K.mesh([...base[1],...b[1],...b[2],...b[2],...b[1],...tip],'#ee4b27',{a:4,g:.8,ph:j});
        }
      }
      if(i>0)slab(K,.168,.051,.176,.155,.091,.139,'#463237',i);
    },162);
  }
  function stump(K,x,z,i){
    K.g(()=>{
      K.c(.059,.073,.376,6,0,.079,0,'#775644',{rz:1.48});
      K.c(.043,.044,.012,6,-.37,.115,0,'#d9ac7d',{rz:1.48});
      K.c(.026,.04,.173,5,-.163,.113,0,'#684632',{rz:-.48});
    },x,0,z,{ry:i*.52-.36});
  }
  // 同一山系沿相邻山格对脊，向两端降低。不同岩层分别决定节理和山顶轮廓。
  const rocks={
    alpine:['#494e5a','#727683','#9fabb6','#ebf1ef','#fff9e9'],
    slate:['#584f4b','#807467','#9b8c75','#b2a285','#e5c697'],
    red:['#6b3531','#a0452f','#bc6547','#df9063','#efa775'],
    sand:['#99533b','#b9754c','#d69457','#ebbc75','#fae0a2']
  };
  for(const [type,c] of Object.entries(rocks)){
    const snowy=type==='alpine',mesa=type==='red'||type==='sand';
    for(let n=0;n<2;n++)reg('crag'+type+n,K=>{
      function knot(x,z,w,h,seed){
        const m=7,ang=seed*.944;
        let last=ring(x,-.046,z,w,m,.92,ang);
        const tilt=(h2(seed,n)-.5)*.29;
        const layers=mesa?[.37,.485,.73,.894]:[.32,.62,.80,.91];
        const radii=mesa?[.71,.74,.51,.565]:[.773,.499,.302,.176];
        for(let j=0;j<4;j++){
          const y=h*layers[j],r=w*radii[j];
          const strip=ring(x+tilt*layers[j],y,z-.14*layers[j],r,m,.955,ang+.034*j);
          for(let k=0;k<m;k++){
            const u=strip[k],s=1+.32*(h2(seed,k)-.5);
            u[0]=x+(u[0]-x)*s;
            u[1]+=h*(h2(seed*4+j,k)-.48)*(mesa?.056:snowy&&j===2?.23:.104);
            u[2]=z+(u[2]-z)*s;
          }
          skin(K,last,strip,c[j]);
          last=strip;
        }
        cap(K,last,[x+tilt,h*(mesa?.936:1.053),z-.12],c[4]);
      }
      knot(-.112,-.074,.658,1.356+n*.218,3+n);
      knot(.431,.015,.401,.725+.18*n,5+n);
      knot(-.485,.132,.352,.52+.216*n,7+n);
      stone(K,.083,0,.411,.387,.435,.66,n,c[1],c[2]);
      for(let j=0;j<5;j++){
        const a=j*.94+.07;
        slab(K,.62*Math.cos(a),.041,.59*Math.sin(a),.09+.048*h2(n,j),.086,.098,c[1+j%3],a);
      }
    },80);
  }
  reg('ribs',K=>{
    for(let j=0;j<5;j++){
      const w=.112+.083*Math.sin(.68*j),x=j*.088-.17;
      K.t(w,.019,x,-.021,0,'#f4ddb0',{k:7,m:3,ry:1.571,arc:Math.PI});
    }
    beam(K,[-.245,.144,0],[.254,.106,0],.052,'#d9c097');
    K.s(.109,.255,.044,.04,'#ecdaad',{d:0,sx:1.23,sz:.84});
    K.o(.033,.282,.068,.115,'#6e4a3a');
    K.b(.141,.048,.086,.356,.01,.06,'#cbb18b');
  });
  reg('dune',K=>{
    const s=['#ba783f','#c38544','#f6d183'];
    for(let j=0;j<2;j++){
      const x=.193*j,z=.148*j,h=j?.11:.17;
      const v=[[x-.445,.004,z-.032],[x-.244,.004,z-.176],[x+.252,.004,z-.113],
        [x+.474,.004,z+.026],[x+.026,.004,z+.143],[x-.216,.004,z+.112]];
      cap(K,v,[x-.09,h,z+.039],s[j+1]);
      K.mesh([x-.445,.005,z-.032,x+.474,.005,z+.026,x-.09,h+.002,z+.039],s[0]);
    }
  });
  reg('ruinedWall',K=>{
    for(let j=0;j<4;j++){
      const h=[.52,.379,.14,.286][j],x=j*.127-.19;
      K.b(.121,h,.126,x,0,.02,j%2?'#59404b':'#433440');
      K.b(.129,.036,.139,x,h,.02,'#887875',{rz:j===1?.25:-.097});
      if(j<2)K.b(.042,h*.87,.019,x,.017,.09,'#1e1f2b');
    }
    K.b(.067,.078,.157,-.12,.068,.141,'#a39382',{rz:.3});
    K.b(.094,.183,.075,.04,.023,.216,'#432c36',{rz:-.5});
  });
  // 缩放时，先出现低面数的剪影，再逐一长出完整的模型。
  reg('coarseSnow',K=>{
    cap(K,ring(-.266,0,-.345,.28,5),[-.287,.943,-.346],'#728c8a');
    cap(K,ring(.251,0,-.296,.293,5),[.247,1.076,-.32],'#7f9997');
    cap(K,ring(.251,.497,-.296,.176,5),[.247,1.095,-.32],'#f5f7f3');
  },320);
  reg('coarseOre',K=>{
    cap(K,ring(0,0,0,.152,4),[.103,.754,-.11],'#3a2234');
    cap(K,ring(-.162,0,0,.093,4),[-.153,.43,.055],'#a83b37');
  },672);
  reg('coarseRock',K=>K.o(.219,0,.08,0,'#ad7758',{sy:1.2,sz:.8}),512);
  reg('coarseIce',K=>K.o(.206,0,.058,0,'#d5ecf2',{sy:.61,sz:.83}),380);
  reg('coarseSand',K=>cap(K,ring(0,0,0,.26,5),[.072,.183,.044],'#f2c87a'),248);
  reg('blackArch',K=>{
    // 旋涡和交互描边仍由 gate 绘制。倒塌的两翼、晶脉与齿墙围住旧门。
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const x=s*(.48+j*.133),z=-.276+.287*j,h=.773-.134*j;
        K.b(.177,h,.262,x,0,z,'#3e2838',{ry:s*.39,rz:-s*.139});
        K.b(.175,.102,.177,x+s*.094,h,z,'#82727a',{ry:s*.32});
        K.c(0,.108,.236,5,x+s*.094,h+.077,z,'#1a182b');
        K.b(.027,h*.7,.031,x+s*.054,.034,z+.132,'#ed4b32',{a:4,g:1,rz:-.134*s});
      }
      for(let j=0;j<4;j++){
        const x=s*(.206+j*.158),h=.69+(j%3)*.361;
        K.c(.04,.144,h,5,x,0,-.42,'#35233a',{rz:-.084*s});
        K.c(0,.074,.28,5,x+s*.081,h-.084,-.42,'#d02531',{rz:-.12*s,g:.56});
      }
      beam(K,[s*.686,.07,.37],[s*.238,.31,-.5],.064,'#5f3848');
    }
    for(let k=0;k<3;k++)K.b(1.13-k*.104,.054,.21,0,.005+k*.041,.582-k*.159,'#6c5363');
  });
  reg('deepSeat',K=>{
    // 原初之地留在原有的封锁格，黑曜石残环与天灾云域同心。
    for(let j=0;j<7;j++){
      const a=2.89+j*.61,x=.65*Math.cos(a),z=.66*Math.sin(a),h=.52+(j%3)*.41;
      K.c(.038,.139,h,5,x,0,z,'#201c32',{rz:-x*.47});
      K.o(.143,x+x*.42*h,h,z,'#a92f49',{g:.6,sy:2.12});
    }
    K.t(.431,.028,0,.062,0,'#f05834',{rx:Math.PI/2,g:1,a:4});
  },2);

  // 水面小景。船身、桅杆、吊索以同一枢轴起伏，码头固定在岸线。
  reg('coaster',K=>{
    const o={a:17,pv:[0,0,0]};
    const a=ring(0,-.026,0,.394,8,.305),b=ring(0,.143,0,.507,8,.36);
    skin(K,a,b,'#523934',o);cap(K,b,[0,.137,0],'#d3a36b',o);
    K.b(.137,.148,.173,-.179,.148,0,'#a04529',o);
    K.b(.172,.023,.183,-.179,.294,0,'#2c4051',o);
    K.b(.022,.584,.025,.054,.14,0,'#493631',o);
    K.mesh([.083,.32,0,.393,.24,0,.082,.714,0],'#fff2cb',o);
    K.mesh([-.184,.359,0,.028,.345,.024,.04,.656,0],'#e7983a',o);
    beam(K,[-.394,.169,0],[.054,.621,0],.009,'#523b34',o);
  });
  reg('dock',K=>{
    for(let i=-3;i<=3;i++)K.b(.128,.052,.423,i*.132,.107,0,i%2?'#a6754f':'#b58258');
    for(const x of [-.373,.344])for(const z of [-.201,.199]){
      K.c(.03,.061,.251,6,x,0,z,'#624034');
      K.c(.042,.042,.052,6,x,.18,z,'#e2d2a8');
    }
    K.crate(.184,.19,.16,.055);K.crate(.139,.015,.159,.079);
    K.b(.061,.687,.056,-.302,.131,-.122,'#48454b');
    beam(K,[-.302,.756,-.122],[.154,.84,-.122],.041,'#e8a237');
    beam(K,[-.302,.579,-.122],[.048,.824,-.122],.025,'#756156');
    K.c(.009,.009,.253,4,.139,.58,-.122,'#352f31');
    K.o(.043,.139,.547,-.122,'#ffcf53',{g:1});
    mast(K,-.305,.68,-.121,.35,'#349993',.17);
  },12);
  reg('breakwater',K=>{
    for(let j=0;j<4;j++)slab(K,j*.198-.311,.05,h2(11,j)*.26-.12,.184,.146,.133,j%2?'#716d65':'#635a53',j*.52);
  },78);
  reg('sparkle',K=>{
    // 浮冰之间的浅色水线。
    for(let j=0;j<3;j++)plate(K,j%2*.14,.014,j*.11-.15,.333-j*.074,.022,'#d9f7ee',{a:15,ph:j*.88,g:.4});
  },128);
  reg('railSpan',K=>{
    // 每段为一个实例。截面从道床过渡到枕木、双轨，轨顶单独接光。
    plate(K,0,0,0,1.008,.17,'#675144');
    for(const s of [-1,1]){
      const p=s*.085,q=s*.12;
      const tri=[-.505,-.033,q,.505,-.033,q,.505,.001,p,-.505,-.033,q,.505,.001,p,-.505,.001,p];
      if(s>0)K.mesh(tri,'#7e7163');
      plate(K,0,.023,s*.051,1.011,.029,'#362f34');
      plate(K,0,.03,s*.051,1.011,.015,'#dbd6be');
    }
    for(let j=0;j<4;j++)plate(K,(j+.5)*.25-.5,.011,0,.093,.188,'#b0956c');
  },600);
  reg('railBridge',K=>{
    K.b(.137,1,.203,0,0,0,'#61504a');
    K.b(.217,.039,.263,0,.905,0,'#93836a');
    for(const s of [-1,1])K.b(.019,.946,.014,s*.047,.016,.106,'#393535');
  },108);
  const layout=LAND.cells.map(q=>({
    x:cx(q),y:cy(q),seed:h2(q.i,173),
    // 不缓存游戏对象，不把显示属性写回规则数据。
    rail:[],port:false
  }));
  const xyIndex=new Map(layout.map(({x,y},i)=>[
    Math.round(y/HH)*COLS+Math.round(x/W-(Math.round(y/HH)&1)*.5),i
  ]));
  const closest=(x,y)=>{
    let hit=-1,dist=1.063;
    const r0=Math.round(y/HH);
    for(let r=r0-1;r<=r0+1;r++){
      const c=Math.round(x/W-(r&1)*.5);
      const i=xyIndex.get(r*COLS+c);
      if(i==null)continue;
      const d=(layout[i].x-x)**2+(layout[i].y-y)**2;
      if(d<dist){dist=d;hit=i}
    }
    return hit;
  };
  const ports=[];
  for(const [i,ids] of LAND.port){
    const t=layout[i];
    const id=ids.slice().sort((a,b)=>{
      const d=j=>(layout[j].x-t.x)**2+(layout[j].y-t.y)**2;
      return d(a)-d(b);
    })[0];
    const p=layout[id];if(!p)continue;
    p.port=true;
    const a=Math.atan2(p.y-t.y,p.x-t.x);
    ports.push({id,a});
  }
  // 每条铁路沿原始城市连线拟合纵断面，穿越海湾时自动架桥。
  // 地面高度来自当前的真实格子，避免膨胀近景模型改变乘车和通行规则。
  let beds=[],railGrid;
  function buildTrack(C){
    railGrid=C;
    beds=[];
    for(const v of layout)v.rail.length=0;
    if(G?.practice)return;
    for(const [from,to] of LAND.rail){
      const a=layout[from],b=layout[to],dx=b.x-a.x,dy=b.y-a.y;
      const length=Math.hypot(dx,dy),r=-Math.atan2(dy,dx);
      const ux=dx/length,uy=dy/length;
      const n=Math.max(2,Math.ceil((length-1.07)/.754));
      const step=(length-1.07)/n;
      const Z=new Float32Array(n+1),nearAt=[];
      for(let j=0;j<=n;j++){
        let high=.16;
        for(const dt of [-.52,-.2,0,.2,.52]){
          const t=.535+step*(j+dt);
          const i=closest(a.x+t*ux,a.y+t*uy);
          if(dt===0)nearAt.push(i);
          if(i<0)continue;
          const q=C[i];
          if(!q.sea)high=Math.max(high,hFull(q)+.028);
          const v=layout[i];
          if(!v.rail.length||v.rail[v.rail.length-1].from!==from||
             v.rail[v.rail.length-1].to!==to){
            v.rail.push({from,to,r,dist:(v.x-a.x)*uy-(v.y-a.y)*ux});
          }
        }
        Z[j]=high;
      }
      for(let j=1;j<=n;j++)Z[j]=Math.max(Z[j],Z[j-1]-.34*step);
      for(let j=n-1;j>=0;j--)Z[j]=Math.max(Z[j],Z[j+1]-.34*step);
      for(let j=0;j<n;j++){
        const t=.535+step*(j+.5),dz=Z[j+1]-Z[j],v=nearAt[j];
        const floor=v<0||C[v]?.sea?0:hFull(C[v]);
        const x=a.x+ux*t,y=a.y+uy*t,z=(Z[j]+Z[j+1])*.5;
        beds.push({x,y,z,floor,r,len:Math.hypot(step,dz),slope:Math.atan2(dz,step),
          x0:a.x+(t-step*.5)*ux,y0:a.y+(t-step*.5)*uy,h:Z[j]-floor});
      }
    }
  }
  function inView(x,y,z,size=1.2){
    const a=x-B.C[0],b=y-B.C[1],d=z-B.C[2],u=b*B.V[1]+d*B.V[2];
    if(u<.001)return false;
    const l=B.F/u,p=vw*.5+a*l,q=vh*.5-(b*B.U[1]+d*B.U[2])*l;
    return p>=-size*l&&p<=vw+size*l&&q>=-size*l&&q<=vh+size*l*2;
  }
  function trackPieces(L,t){
    if(t*cam.k<1.1)return;
    for(const b of beds){
      if(!inView(b.x,b.y,b.z,1.12))continue;
      L.push({k:'railSpan',x:b.x,y:b.y,z:b.z,s:1,sx:b.len,sz:t,sy:t,r:b.r,slope:b.slope,light:.94});
      if(b.h>.116&&t*cam.k>3.5){
        L.push({k:'railBridge',x:b.x0,y:b.y0,z:b.floor-.012,s:1,sx:t,sz:t,sy:b.h,r:b.r,light:.86});
      }
    }
  }
  const water=LAND.sea.filter(q=>q.sea<=2||h2(q.i,632)<.11).map(q=>q.i);
  function ocean(L,k,C,t,lod){
    if(lod<=0)return;
    for(const i of water){
      const q=C[i],p=layout[i];
      const v=h2(i,632),blocked=q.x||q.mk||G.boat?.cell===i;
      if(!q.seen&&!q.seen0||p.port||p.rail.length||!inView(p.x,p.y,0))continue;
      const h=t*lod;
      const ice=p.y<65||p.x<58&&p.y<78;
      const x=p.x+.264*Math.sin(v*62),y=p.y+.248*Math.cos(v*37);
      const add=(key,s,r=v*16)=>L.push({k:key,x,y,z:.002,s:s*h,r,ph:v,light:1});
      if(!blocked&&(v<.087||q.sea===1&&v<.36)){
        const s=.52+.46*h2(i,17);
        if(ice)add('floe'+(i%3),s*1.323);
        else if(q.sea===1&&v<.121)add('breakwater',.774*s,v*3);
        else add('lm_reef',s);
      }else if(v>.903)add('sparkle',.884,(v-.95)*5.4);
    }
    for(const {id,a} of ports){
      const p=layout[id],q=C[id];
      if(!inView(p.x,p.y,0,1.86))continue;
      const s=t*lod,ux=Math.cos(a),uy=Math.sin(a);
      L.push({k:'dock',x:p.x-.484*ux,y:p.y-.484*uy,z:.008,s:.92*s,r:-a,ph:p.seed,light:1});
      if(!q.x&&!q.mk&&G.boat?.cell!==id){
        L.push({k:'coaster',x:p.x+.192*ux-.321*uy,y:p.y+.192*uy+.321*ux,z:.003,
          s:.853*s,r:-a+.235,ph:p.seed,light:1});
      }
    }
  }
  function rim(b,v,y){
    if(y<-.3&&v<.17&&['forest','grass','snow','rock'].includes(b))return 'mt';
    if(b==='ice'&&v>.693)return 'snow';
    if(b==='grass'&&v<.49)return 'forest';
    if(b==='forest'&&v>.781)return 'grass';
    if(b==='sand'&&v>.825)return 'rock';
    return b;
  }
  function spread(L,shadows,cells,k,t,battle=false){
    const crews=battle?null:new Set(G.team.filter(m=>!m.dead).map(m=>m.cell));
    const detailK=battle?83:Math.min(k,k*Math.min(1,Math.sqrt(1520000/(vw*vh))));
    const lod=ease((detailK-24)/21),medium=ease((detailK-17)/14);
    const shade=(x,y,z,rx,ry,al,rot=0)=>{
      if(al>.031)shadows.push({x,y,z:z+.006,rx,ry,al,rot});
    };
    const light=(x,y,z,r,c,pow)=>{
      if(pow>.005&&shadows.lights.length<490)shadows.lights.push({x,y,z,r,c,pow});
    };
    const C=battle?null:G.map.cells;
    const array=battle?cells:VIS;
    for(const q of array){
      if(q.sea||q.k===3||battle&&q.keep||!battle&&!q.seen&&!q.seen0)continue;
      const i=q.i,x=cx(q),y=cy(q),z=hFull(q);
      const town=q.x0==='town',port=q.pl?.ship;
      if(port||!battle&&!inView(x,y,z,town?2.12:1.35))continue;
      const seed=battle?h2(i,176):layout[i].seed;
      const rail=!battle&&layout[i].rail;
      const c=!battle&&(q.x||q.cl||crews.has(i)||G.tentAt(i));
      const clear=c||rail?.length;
      const lit=(battle||town?1:.61+.39*(q.vis||0))*(q.k===2?.64:1);
      const hi=battle?1:ease((detailK-33-10*seed)/12);
      const fadeItem=battle?1:ease((detailK-15-seed*5)/7);
      const accent=battle?1:ease((detailK-26-seed*9)/10)*ease((detail-h2(i,81)+.172)/.29);
      const push=(key,dx=0,dz=0,size=1,rot=0,sy=1,yOff=0)=>{
        if(size*t*k<.575)return;
        L.push({k:key,x:x+dx,y:y+dz,z:z+yOff,s:size*t,r:rot,sy,ph:seed,
          light:lit,sel:!battle&&selQ===q?.39:0});
      };
      const shadow=(dx,dz,rx,rz,a=.55,r=0)=>shade(x+dx,y+dz,z,rx*t,rz*t,a*t,r);
      const glow=(dx,dz,dh,r,c,p=.38)=>light(x+dx*t,y+dz*t,z+dh*t,r*t,c,p*(1-day)*t);
      if(!battle&&(town||q.x0==='village'||q.sub!==undefined||q.pl)){
        const placed=TerraSites.place(q,{seed,push,shadow,glow,medium,lod,hi,k,detailK,clear,crews,t});
        if(placed)continue;
      }
      if(town)continue;
      if(!battle&&q.x0==='den'&&q.x){
        push('blackArch',0,-.037,1.014*medium);
        shadow(0,-.076,.784,.76,.61);
        glow(0,-.21,.853,.691,'#f63423',.48);
        continue;
      }
      const n=(h2(i,67)*3)|0,r=seed*tau;
      // 深浅两个模型在同一支点交接，避免平移镜头时跳动。
      const mix=(key,coarse,dx,dz,s,ry,sy=1)=>{
        if(hi<1&&coarse)push(coarse,dx,dz,s*fadeItem*(1-ease((hi-.37)/.63)),ry,sy);
        if(hi>.001)push(key,dx,dz,s*hi,ry,sy);
      };
      // 预留交互位和铁轨通道。在战场把高物件留在后排或外弧。
      const aft=battle&&y<=7.5,arenaScale=battle?(aft?.94:.53):1;
      let angle=clear?Math.PI*(1.075+h2(i,41)*.841):r;
      if(rail?.length){
        const a=rail[0];angle=-a.r+(a.dist>0?-1.571:1.571);
      }
      if(battle)angle=Math.atan2(y-7.5,x-13.86);
      const off=clear?.588:battle?.24:.287;
      const u=Math.cos(angle),v=Math.sin(angle),dx=off*u,dz=off*v;
      if(q.b==='mt'){
        const toward=!battle&&q.nb.find(j=>C[j].b==='mt');
        const dir=toward==null||battle?r:-Math.atan2(cy(C[toward])-y,cx(C[toward])-x);
        const type=frost(q)?'alpine':q.of==='rim'||q.of==='bolivar'?'red':
          desert(q)?'sand':'slate';
        const key=type==='slate'&&q.of==='yan'?'lm_ridge'+n:'crag'+type+(i%2);
        const s=(clear?.73:.939)*arenaScale;
        mix(key,'lm_lowPeak',clear?dx*.61:0,clear?dz*.61:0,s,dir,.819+.337*h2(i,94));
        shadow(.031,0,.811*s,.79*s,fadeItem*.62);
      }else if(q.b==='forest'){
        const order=(h2(i,76)*4)|0;
        const dry=!frost(q)&&(desert(q)||h2(i,140)<.082);
        const key=frost(q)?'cedar'+n:dry?'deadwood'+n:'lm_wood'+order;
        const s=(.874+.124*seed)*arenaScale;
        mix(key,frost(q)?'coarseSnow':'lm_lowWood'+order,rail?.length?dx*.33:0,
          rail?.length?dz*.33:0,s,rail?.length?rail[0].r:(seed-.5)*.64,.954+seed*.147);
        shadow(.046,-.254,.733*s,.459*s,.612*fadeItem);
        if(!clear&&!battle&&!dry&&accent>0){
          push(frost(q)?'snowcap1':'lm_single'+n,.221,.183,(.706+.22*seed)*accent,r);
          shadow(.229,.102,.41,.31,.49*accent);
        }
      }else if(q.b==='grass'){
        const code=Math.floor(h2(i,68)*5);
        if(!clear&&code===0){
          mix('lm_single'+(i%3),'lm_lowTree',u*.42,-.273-Math.abs(v)*.147,(.721+.289*h2(i,37))*arenaScale,r);
          shadow(u*.42,-.292,.331,.26,.46*medium,-.26);
        }else if(!clear&&code===1&&(q.k===1||battle)){
          push('lm_crop',0,-.27,.903*accent*arenaScale,r*.14-.42);
          shadow(0,-.24,.54,.33,.29*accent);
        }
        const a=clear?angle:h2(i,13)*tau,ax=Math.cos(a)*.593,az=Math.sin(a)*.593;
        const sprig=Math.floor(h2(i,38)*4);
        mix('lm_sprig'+sprig,'lm_lowHerb',ax,az,.793+seed*.31,seed*5.13);
        if(!clear&&code>1&&accent>0){
          push('lm_sprig'+((sprig+2)%4),-ax*.89,-az*.89,(.761+n*.093)*accent,-r);
          shadow(-ax*.89,-az*.89,.25,.15,.296*accent);
        }
      }else if(q.b==='snow'){
        if(seed<.476||battle){
          mix('snowcap'+n,'coarseIce',dx,dz,(.754+seed*.415)*arenaScale,r);
          shadow(dx+.032,dz,.246,.195,.497*medium);
        }else if(!clear&&seed<.62){
          push('cedar'+n,0,-.021,accent*.698*arenaScale,r*.058);
          shadow(.027,-.265,.561,.364,.371*accent);
        }
      }else if(q.b==='ice'){
        mix('icefin'+n,'coarseIce',dx,dz,arenaScale*(.491+.685*seed),.38*r);
        if(!clear)push('floe'+n,-dx,-dz,accent*.793*arenaScale,r);
        shadow(dx,dz,.295,.189,.5*medium);
      }else if(q.b==='rock'){
        const tall=seed<.45;
        mix((tall?'butte':'rubbleTrail')+n,'coarseRock',dx,dz,(.824+.31*h2(i,97))*arenaScale,r);
        if(!clear&&seed<.706)push('rubbleTrail'+(i%3),-dx,-dz,accent*.698,r);
        shadow(dx+.047,dz,.35,.259,.47*medium);
      }else if(q.b==='sand'){
        const key=seed<.227?'cactus'+n:seed<.308?'ribs':seed<.433?'butte'+n:'dune';
        mix(key,'coarseSand',dx,dz,(.77+.225*h2(i,39))*arenaScale,(seed-.4)*1.05);
        if(!clear&&seed<.43)push('dune',-dx,-dz,accent*.756,r*.19);
        shadow(dx+.014,dz,.319,.177,(key==='dune'?.187:.42)*medium);
      }else if(q.b==='dark'){
        if(i===LAND.boss&&!battle){
          push('deepSeat',0,0,medium);
          glow(0,-.32,.67,.58,'#f54d27',.42);
        }else{
          const base=seed<.129?'ruinedWall':'ore'+n;
          const dense=q.k!==2||seed<.53;
          if(dense||battle){
            mix(base,'coarseOre',dx,dz,(.765+.413*seed)*arenaScale,r*.516);
            shadow(dx+.024,dz,.347,.255,.556*medium);
          }else if(accent>0)push('coarseOre',dx,dz,accent*(seed>.817?.879:.491),r);
          if(!clear&&accent>0&&seed<.206)push('ore0',-dx,-dz,.652*accent,r);
        }
      }
    }
  }
  function append(L,shadows,k,C){
    if(G?.isJY)return Garden15.append(L,shadows,k,C);
    const t=fade(k);
    if(!M3?.on)return;
    if(scene==='map'&&!G.practice)SurveyCloud13.append(L,shadows,k,performance.now(),!StrikeArt.reduce(),
      reachS,pathS,selQ,C[G.cur?.cell??G.map.start],detail,G.boat?.cell);
    if(t<.001)return;
    shadows.lights=[];
    if(G.map.bands){
      WorkshopTable.scenery(L,shadows,k,C,t,inView);
      // 原版布景按地图编号查询轨道与树木偏移，工坊只在本次绘制期间借用索引槽。
      const saved=[],length=layout.length,view=VIS.slice();VIS.length=0;
      try{
       for(const q of view)if(!q.garden&&!q.sea){
        saved.push([q.i,layout[q.i]]);layout[q.i]={seed:h2(q.i,173),rail:q.wsRail||[]};
        VIS.push(G.wsSight&&!q.seen?{...q,seen0:1}:q)
       }
       spread(L,shadows,C,k,t)
      }finally{
       for(const [i,v] of saved)layout[i]=v;layout.length=length;
       VIS.length=0;for(const q of view)VIS.push(q)
      }
      Garden15.append(L,shadows,k,C,true);return
    }
    if(C!==railGrid)buildTrack(C);
    trackPieces(L,t);
    spread(L,shadows,C,k,t);
    ocean(L,k,C,t,ease((k-20)/17));
  }
  // 战场后排。按六边形岛的轮廓铺一圈断续的坡坎，在坡上放树、山脊、
  // 冰舌或遗迹。靠近作战单位的格子留白，所有布景都在人物与血条下层。
  const ledgePalette={
    grass:['#67553c','#96734a','#9fb746'],forest:['#514c36','#716446','#729546'],
    snow:['#525e6b','#98abc5','#f8fbf5'],ice:['#45778d','#7ebbcc','#c1edf1'],
    rock:['#673931','#af6641','#ca8f64'],sand:['#995933','#d88f50','#f4c96c'],
    mt:['#57483e','#8b7961','#a59c71'],dark:['#382d39','#55434d','#6e5156']
  };
  for(const [b,c] of Object.entries(ledgePalette))reg('bank_'+b,K=>{
    const y=ring(0,-.35,0,.793,7,.632,.166);
    const z=ring(.026,.052,.028,.748,7,.612,.104);
    const h=ring(.012,.174,-.016,.635,7,.654,.168);
    for(let i=0;i<7;i++){
      const n=h2(i,48)-.4;
      z[i][1]+=n*.122;
      h[i][1]+=n*.142;
      h[i][2]+=n*.051;
    }
    skin(K,y,z,c[0]);skin(K,z,h,c[1]);cap(K,h,[.081,.246,.048],c[2]);
  },18);
  const rearSet={
    grass:['lm_single2','lm_crop','lm_sprig1','lm_crop','lm_single0','lm_wood2'],
    forest:['lm_wood0','lm_wood2','lm_single1','lm_wood1','lm_single2','lm_wood3'],
    snow:['cedar1','snowcap0','cedar0','cragalpine1','snowcap1','cedar2'],
    ice:['icefin2','icefin0','snowcap2','icefin1','icefin2','icefin1'],
    rock:['cragred1','butte2','rubbleTrail1','butte0','cragred0','butte1'],
    sand:['cragsand0','cactus2','dune','ribs','cactus1','cragsand1'],
    mt:['cragslate1','cragalpine0','cragslate0','lm_ridge1','cragalpine1','lm_ridge2'],
    dark:['ruinedWall','ore2','deadwood0','ore1','ruinedWall','ore0']
  };
  function rearBank(L,shadows,cells){
    const b=cells[0]?.b0,keys=rearSet[b],F=map2.fight;
    if(!keys||!F)return;
    const spots=[...F.team,...F.foes].map(u=>u.home).filter(Boolean);
    const field=new Set(cells.map(q=>q.i));
    let index=0;
    for(const q of cells){
      const d=q.i-20+(q.r&1);
      // 上方两个邻格都在岛内的是内场。竖屏沿两侧延伸，靠前只放低矮碎景。
      if((field.has(d-1)&&field.has(d))||cy(q)>7.56)continue;
      const seed=h2(q.i,205),left=cx(q)<13.86;
      const x=cx(q)+(left?-.132:.132),y=cy(q)-.276,z=hFull(q);
      const key=keys[(index+++(map2.portraitView?2:0))%keys.length];
      const dist=Math.min(...spots.map(([a,c])=>(x-a)**2+(y-c)**2));
      if(dist<.98)continue;
      const tall=dist>2.65;
      const f=(tall?1:.69)*(.75+.34*seed);
      const r=(seed-.5)*1.465;
      const put=(k,ox,oy,dz,s,sy,ry,light)=>L.push({k,x:x+ox,y:y+oy,z:z+dz,s,sy,
        r:ry,ph:seed,sel:0,light});
      put('bank_'+b,0,-.107,-.029,1.052,.964,r*.25,.841);
      const height=b==='ice'?1.85:b==='dark'?1.421:b==='mt'?.84:b==='grass'?.846:1.045;
      put(key,0,-.077,.149,f,height,r,.864+seed*.068);
      shadows.push({x,y,z:z+.012,rx:.731,ry:.513,al:.43,rot:r});
      if(tall&&seed>.26){
        const v=b==='dark'?'ore1':b==='ice'?'icefin1':b==='mt'?'lm_lowPeak':
          b==='sand'?'dune':b==='rock'?'rubbleTrail2':b==='snow'?'snowcap2':'lm_sprig1';
        put(v,left?.456:-.456,.258,.038,.76+seed*.274,.81,-r,.89);
      }
      if(b==='dark'&&key.startsWith('ore'))shadows.lights.push({x,y,z:z+.519,r:.833,c:'#fb5128',pow:.429});
    }
  }
  function arena(L,shadows,cells){
    if(G?.isJY)return Garden15.arena(L,shadows,cells);
    if(!cells)return;
    shadows.lights=[];
    spread(L,shadows,cells,Math.max(40,cam.k),1,true);
    rearBank(L,shadows,cells);
  }
  return {fade,ground,replace,append,arena,rim,quality};
})();
