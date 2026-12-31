/* 战利品陈列。模型沿用地图雕刻器合批，独立相机和光照，不占用地图的深度或清屏。 */
const Treasure10=(()=>{
 const pi=Math.PI, tau=2*pi;
 const tiers=['#b7b7ae','#c6c1b2','#6ad8d3','#cb99fb','#ffbd53'];
 function model(key){
  const item=key==='purse'?{r:4,n:'一袋源石锭'}:GEAR[key]||VESSELS13.find(v=>v.ic===key),kind=key==='purse'?'purse':item.k==='w'?item.kd:item.sl||'token';
  let id=0;for(const ch of (item.form12?item.id9:key))id=(id*31+ch.charCodeAt(0))>>>0;
  const tier=item.r||1,tint=item.quality12?.color||tiers[tier],base=['#55352c','#334b58','#503752','#784335','#23534a','#284670','#793532','#545758'][id%8];
  const form=item.form12,traits=item.profile9?.moves||[],has=k=>traits.some(v=>v.fx?.[k]);
  const accent=has('burn')?'#ff7333':has('freeze')?'#70e6ff':has('shock')?'#ffee51':has('lifesteal')?'#ec405a':has('wet')?'#379ee7':has('heal')?'#48dfa6':has('bleed')?'#e55a4c':tint;
  const gold=tier>=3||kind==='purse'?'#efb861':'#c68d4d',brass='#966138',steel=item.brk?'#73e2ee':'#bdcbd3',edge=item.brk?'#d6feff':'#eef2ec';
  const iron='#47515b',dark='#1c2631',leather='#6a3822',wood='#a55b31',cream='#ffedba',gem=item.brk?'#89f7ff':form?accent:tint;
  const signs=[-1,1],glow={g:.52};
  const shape=M3.sculpture(K=>{
   // 基本图元均以中心定位；线段和刃面具有真实截面。
   const box=(x,y,z,w,h,d,c,a=0)=>K.g(()=>K.b(w,h,d,0,-h/2,0,c),x,y,z,{rz:a});
   const shaft=(x,y,z,a,b,h,c,n=10)=>K.c(a,b,h,n,x,y-h/2,z,c);
   const ball=(x,y,z,r,c,o={})=>K.s(r,x,y,z,c,{d:0,...o});
   const gemAt=(x,y,z,r,c=gem,aspect=1.4)=>K.o(r,x,y,z,c,{sy:aspect,...glow});
   const hoop=(x,y,z,r,d,c,o={})=>K.t(r,d,x,y,z,c,{m:5,k:16,...o});
   const rod=(x,y,X,Y,z,r,c,n=7)=>K.c(r,r,Math.hypot(X-x,Y-y),n,x,y,z,c,{rz:Math.atan2(x-X,Y-y)});
   const trail=(v,z,r,c)=>{for(let k=1;k<v.length;k++)rod(...v[k-1],...v[k],z,r,c)};
   const rim=(y,r,c=gold,h=.08)=>shaft(0,y,0,r,r,h,c);
   const spike=(x,y,z,w,h,c)=>K.c(0,w,h,5,x,y,z,c);
   const coin=(x,y,z,r,c,angle=0)=>K.g(()=>{
    shaft(0,0,0,r,r,.13,c,12);hoop(0,.07,0,r*.80,.022,cream,{rx:pi/2});
    K.o(r*.55,0,.08,0,brass,{sy:.24,rz:0});K.o(r*.36,0,.108,0,cream,{sy:.21});
   },x,y,z,{rx:1.35,ry:angle});
   const rune=(x,y,z,r)=>{
    hoop(x,y,z,r,.033,gold);
    signs.forEach(i=>{rod(x,y-r*.84,x+i*r*.56,y,z,.026,cream);rod(x,y+r*.84,x+i*r*.56,y,z,.026,cream)});
    gemAt(x,y,z+.03,r*.36)
   };
   function blade(y,h,r,tip=0,z=0){
    const p=[[0,y,z],[r,y,z],[r*.78,y+h*.72,z],[tip,y+h,z],[-r*.78,y+h*.72,z],[-r,y,z]];
    signs.forEach(side=>{
     const a=[0,y,z+r*.5*side],b=[0,y+h*.70,z+r*.34*side],tip=p[3];
     K.mesh([...p[1],...p[2],...b,...b,...a,...p[1],...a,...b,...p[4],...p[4],...p[5],...a],side>0?steel:iron);
     K.mesh([...p[2],...tip,...b,...b,...tip,...p[4],...a,...p[5],...p[1]],edge);
     rod(r*.98,y,r*.78,y+h*.72,z,.018,edge);rod(r*.78,y+h*.72,...tip.slice(0,2),z,.018,edge)
    })
   }
   const handle=(y,len,r=.115)=>{
    shaft(0,y,0,r,r,len,leather);
    for(let i=0;i<6;i++)shaft(0,y+len*(i-2.5)/6,0,r*1.09,r*1.09,len*.055,i===0||i===5?gold:base);
    signs.forEach(i=>rim(y+i*len/2,r*1.3))
   };
   const staff=()=>{
    shaft(0,-.45,0,.105,.068,3.1,wood);
    handle(-.8,1.06,.12);rim(-1.94,.11);rim(.48,.135);rim(.68,.142);
    shaft(0,.90,0,.28,.12,.39,gold);gemAt(0,-2.11,0,.115)
   };
   const shield=()=>{
    shaft(0,0,0,.13,.13,1.5,leather);signs.forEach(i=>box(0,.65*i,.18,.24,.18,.5,gold));
    K.g(()=>{
     const p=[[0,-1.64],[.98,-.66],[1.14,1.11],[0,1.45],[-1.14,1.11],[-.98,-.66],[0,-1.64]];
     for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i];K.mesh([...a,0,...b,0,0,0,.38],i%2?base:iron);
      K.mesh([...a,0,...b,0,0,0,-.11],dark);ball(...b,.08,.1,gold)
     }
     trail(p,0,.09,gold);rod(0,1.4,0,-1.55,.28,.065,tint);rune(0,0,.42,.48)
    },0,0,.41)
   };
   const book=(water=false)=>{
    box(0,0,0,1.95,2.62,.48,cream);
    for(let i=-2;i<=2;i++)box(.02,0,i*.083,1.96,2.53,.015,brass);
    box(-1.02,0,0,.26,2.86,.74,water?'#2d618a':leather);
    for(const k of [-1.24,-.85,.85,1.24])box(-1.02,k,0,.32,.103,.78,gold);
    signs.forEach(s=>{
     const z=s*.38;
     box(.035,0,s*.31,2.12,2.86,.135,water?'#246896':base);
     signs.forEach(i=>{
      box(.08,i*1.22,z,1.78,.043,.03,gold);box(.08+i*.87,0,z,.043,2.45,.03,gold);
      for(const d of signs)box(.08+i*.87,d*1.22,z,.20,.20,.08,gold,pi/4)
     })
    });
    if(water){
     hoop(.08,0,.41,.67,.055,gold);gemAt(.08,.09,.53,.28,'#77eaff',1.67);
     for(const j of [-1,1])trail([[-.57,-.62+j*.16],[-.25,-.51+j*.16],[.12,-.66+j*.16],[.43,-.55+j*.16],[.72,-.58+j*.16]],.52,.042,'#98effc')
    }else rune(.05,0,.46,.64);
    box(.52,-1.32,.08,.2,.53,.05,'#9a3030')
   };
   // 军械库的缩略图及拾取时可旋转的战利品共用同一份实体。
   function axeHead(wide){
    box(0,1.02,0,.48,.66,.46,base);rim(1.46,.29);rim(.65,.24);
    for(const i of wide?signs:[1]){
     box(i*.47,1.08,0,.69,.57,.31,iron,-i*.17);
     box(i*.85,1.12,0,.55,1.06,.31,steel,-i*.12);
     box(i*1.12,1.16,0,.15,1.24,.2,edge,-i*.12);
     box(i*.64,1.12,0,.08,.85,.34,gold,-i*.12)
    }
    if(!wide)rod(0,1.09,-.65,1.25,0,.15,gold);
    gemAt(0,1.05,.27,.18)
   }
   function weapon(){
    switch(form||kind){
     case 'book':book(false);gemAt(.05,0,.57,.31,accent);break;
     case 'orb':
      ball(0,.24,0,1,accent,{d:1});hoop(0,.24,0,1.22,.13,gold,{rz:.42,rx:.82});
      hoop(0,.24,0,1.35,.06,tint,{rz:-.15,ry:.32});rim(-.8,.65,base,.31);rim(-1.03,.91,gold,.18);break;
     case 'fist':
      box(0,-.8,0,1.43,.66,1.18,base);box(0,-.47,0,1.53,.19,1.25,gold);
      box(0,.14,0,1.59,1.18,1.12,'#b88357');
      for(let i=0;i<4;i++)box(-.67+i*.45,.69-Math.abs(i-1)*.074,.1,.42,.86,1.12,'#e9b388',.06);
      box(.5,.09,.61,1.17,.57,.5,'#d59160',.29);break;
     case 'axe':case 'greataxe':case 'pick':
      shaft(0,0,0,.16,.13,3.33,wood,7);handle(-1.18,1.33,.16);rim(-1.89,.19,gold,.19);
      if(form==='pick'){
       box(0,1.08,0,.58,.73,.53,base);
       for(const i of signs)K.c(.03,.35,1.41,5,0,1.16,0,steel,{rz:i*1.79});
       gemAt(0,1.07,.31,.2)
      }else axeHead(form==='greataxe');break;
     case 'greatsword':case 'saw':case 'knife':{
      const knife=form==='knife',saw=form==='saw',w=knife?.35:.44+(id%4)*.035;
      handle(-1.31,1.17,.14);rim(-1.96,.21,gold,.19);
      box(0,-.68,0,knife?1.1:1.66,.22,.34,gold,.05);
      blade(-.61,knife?1.75:2.9,w,knife?.35:0);
      if(saw)for(let i=0;i<7;i++)box(w*(.96-i*.03),-.45+i*.29,0,.33,.21,.17,iron,.51);
      rod(0,-.6,0,knife?.15:1.3,w*.5,.056,base);
      gemAt(0,-.66,.26,.21);break
     }
     case 'club':case 'mace':
      handle(-1.28,1.14,.15);shaft(0,-.02,0,.21,.14,2.01,wood);rim(.48,.31);
      shaft(0,1.09,0,.48,.31,1.36,form==='club'?wood:iron,7);
      for(const y of [.64,1.61])rim(y,.51,base,.19);
      if(form==='mace')for(let j=0;j<6;j++)K.g(()=>box(0,1.17,.44,.17,.87,.61,steel),0,0,0,{ry:j*pi/3});
      rim(1.86,.42,gold,.21);gemAt(0,1.08,.54,.18);break;
     case 'dual':case 'axes':case 'hammers':case 'batons':case 'shakers':
      for(const side of signs)K.g(()=>{
       handle(-1.19,1.31,.155);rim(-1.9,.21);
       if(form==='dual'){box(0,-.48,0,1.26,.19,.3,gold);blade(-.4,2.34,.35,side*.33);gemAt(0,-.41,.24,.19)}
       else{
        shaft(0,.34,0,.16,.16,1.98,wood);
        if(form==='axes')K.g(()=>axeHead(false),0,0,0,{ry:side<0?pi:0});
        if(form==='hammers'){box(0,1.11,0,1.65,.79,.78,iron);box(0,1.11,0,.51,.92,.91,gold);gemAt(0,1.09,.5,.19)}
        if(form==='batons'){shaft(0,.65,0,.23,.2,2.17,base);rim(1.52,.24,gold,.18);rod(0,.02,side*.59,.02,0,.13,leather)}
        if(form==='shakers'){ball(0,1,0,.62,base,{d:1,sy:1.36});rim(1,.65,accent,.32);rim(.74,.61,gold,.15)}
       }
      },side*.32,0,side*.2,{rz:-side*.63});break;
     case 'pistol':case 'cannon':{
      const big=form==='cannon',bore=big?.52:.27;
      K.g(()=>{
       box(-.84,-.58,0,.62,1.45,.45,wood,-.37);hoop(-.23,-.39,0,.36,.074,brass);
       box(-.49,.11,0,1.9,.72,.82,base);rod(-.88,.27,1.69,.27,0,bore,iron,8);
       for(const x of [-.65,.43,1.44])rod(x,.27,x+.19,.27,0,bore+.088,gold,8);
       rod(1.69,.27,1.716,.27,0,bore*.73,dark);gemAt(-.43,.11,bore+.19,.2);
       if(big){box(-1.4,-.26,0,1.27,.62,.72,wood,.29);box(-2,-.45,0,.21,.85,.87,gold,.29)}
      },0,0,0,{rz:.38});break
     }
     case 'guitar':
      for(const i of signs)box(i*.55,-.79,0,.86,1.69,.52,base,-i*.47);
      box(0,-.73,.05,.83,1.14,.55,iron);box(0,.9,0,.35,2.71,.31,wood);box(0,2.23,0,.58,.79,.33,accent,.23);
      for(const i of [-1,0,1])rod(i*.11,-1.11,i*.075,2.48,.36,.024,cream);
      box(0,-1.18,.29,.66,.18,.16,gold);break;
     case 'trident':case 'scythe':case 'glaive':case 'pole':
      shaft(0,0,0,.13,.1,4.23,wood);handle(-.61,1.41,.145);
      rim(-2,.181,gold,.28);rim(1.09,.21,gold,.24);
      if(form==='trident'){
       for(const i of signs){rod(0,1.04,i*.59,1.22,0,.11,base);rod(i*.59,1.22,i*.59,1.89,0,.1,iron);spike(i*.59,1.74,0,.21,.68,steel)}
       spike(0,1.78,0,.26,1.06,steel)
      }else if(form==='scythe'){
       box(.53,1.65,0,1.67,.52,.29,steel,-.22);box(1.52,1.18,0,.96,.42,.24,steel,-.78);
       K.c(.015,.26,.89,5,1.79,.92,0,edge,{rz:-2.68})
      }else if(form==='glaive')blade(1.2,1.76,.47,.59);
      else rim(1.87,.19,iron,.56);
      gemAt(0,1.26,.2,.156);break;
     case 'broom':
      shaft(0,.38,0,.107,.106,3.07,wood);shaft(0,-1.25,0,.19,.79,1.49,'#db9b42',7);
      rim(-.83,.38,base,.22);rim(-.65,.32,gold,.14);rim(1.85,.15,gold,.18);break;
     case 'torch':
      shaft(0,-.69,0,.18,.13,2.13,wood);handle(-1.35,1.03,.15);
      shaft(0,.44,0,.58,.23,.79,iron,8);rim(.77,.61,gold,.18);rim(.23,.44,base,.19);
      K.o(.63,0,1.37,0,'#ff6826',{sy:1.78,rz:-.19,...glow});
      K.o(.39,0,1.24,.32,'#ffdb48',{sy:1.52,rz:.22,...glow});break;
     case 'cane':case 'wand':case 'lolli':case 'staff':
      shaft(0,-.42,0,.142,.091,2.81,form==='staff'?wood:base);handle(-1.28,.96,.13);
      rim(-1.84,.18,gold,.18);rim(.71,.27,brass,.22);rim(.92,.33,gold,.17);
      if(form==='cane')hoop(.31,1.29,0,.46,.14,wood);
      else if(form==='lolli'){
       ball(0,1.54,0,.75,'#f47c99',{d:1,sz:.49});hoop(0,1.54,.31,.41,.10,cream);gemAt(0,1.54,.41,.21)
      }else{
       const r=form==='staff'?.76:.56;
       if(id%3===1)hoop(0,1.52,0,r,.105,brass);
       else for(const i of signs)trail([[0,.89],[r*.81*i,1.36],[r*.66*i,1.91]],0,.121,gold);
       gemAt(0,1.56,.05,r*.61,accent,1.5+id%4*.2);
       if(tier>2)for(const i of signs)gemAt(i*r,1.9,.04,.155,tint);
      }break;

     case 'blade':
      handle(-1.32,1.04);ball(0,-1.95,0,.17,gold);blade(-.70,2.89,.25+(id%4)*.024,(id%3-1)*.21);
      signs.forEach(i=>{rod(0,-.71,.62*i,-.56,0,.096,gold);ball(.62*i,-.56,0,.12,brass)});
      rim(-.70,.26,iron,.23);gemAt(0,-.68,.27,.13);
      rod(0,-.4,0,.97,.149,.025,tint);break;
     case 'rapier':
      handle(-1.36,.94,.088);gemAt(0,-1.98,0,.15);
      shaft(0,-.88,0,.42,.20,.23,gold);rim(-.74,.43,brass);
      hoop(.19,-1.42,0,.49,.048,gold,{sx:.75,sy:1.16});
      signs.forEach(i=>rod(0,-.75,i*.58,-.75-i*.16,0,.055,steel));
      blade(-.74,3.14,.098);rim(-.64,.14);break;
     case 'heavy':
      handle(-1.3,1.05,.14);shaft(0,.24,0,.13,.1,2.1,wood);rim(-1.95,.20,brass,.22);
      box(0,1.14,0,2.4,.84,.76,iron);box(0,1.14,0,.75,1,.93,base);rune(0,1.14,.5,.30);
      signs.forEach(i=>{
       box(i*.78,1.14,0,.12,.96,.89,gold);box(i*1.2,1.14,0,.25,1.03,.96,steel);
       for(let j=-1;j<=1;j++)box(i*1.34,1.14+j*.28,0,.055,.13,.71,iron)
      });spike(0,1.64,0,.24,.48,gold);break;
     case 'lance':
      shaft(0,-.42,0,.088,.072,3.9,wood);handle(-.51,1.05,.102);
      for(const y of [-2.28,.87,1.02])rim(y,.136);
      blade(1.1,1.65,.265);signs.forEach(i=>{rod(0,1.13,.42*i,1.35,0,.058,gold);spike(.42*i,1.32,0,.092,.47,steel)});
      trail([[0,1.03],[-.54,.94],[-.82,.58],[-1.04,.65]],-.02,.096,'#b34738');gemAt(0,1.16,.16,.125);break;
     case 'shield':shield();break;
     case 'bow':
      K.g(()=>{
       handle(0,.74,.095);
       for(const i of signs){
        trail([[0,.3*i],[-.19,.68*i],[-.36,1.18*i],[-.75,1.68*i],[-.88,2.06*i]],0,.088,wood);
        trail([[.06,.28*i],[-.17,.69*i],[-.32,1.2*i],[-.72,1.7*i]],.025,.043,gold);
        gemAt(-.82,1.92*i,0,.107);rod(-.88,2.06*i,-1.14,0,0,.021,cream)
       }
       rod(-1.15,0,1.15,0,.14,.042,wood);
       K.g(()=>spike(0,0,0,.16,.49,steel),1.04,0,.14,{rz:-pi/2});
       for(const i of signs)rod(-.74,0,-1.1,i*.16,.14,.055,tint)
      },0,0,0,{rz:.1});break;
     case 'gun':
      K.g(()=>{
       box(0,0,0,2.19,.44,.44,base);box(-1.48,-.17,0,1.36,.63,.34,wood,.21);
       box(-2.11,-.3,0,.14,.71,.41,brass,.21);box(.28,.25,0,3.18,.18,.36,iron);
       rod(-.21,.25,2.08,.25,0,.20,iron,10);
       for(const a of [.59,.78,1.69,1.97])rod(a,.25,a+.095,.25,0,.237,gold,10);
       rod(2.08,.25,2.10,.25,0,.145,dark,10);
       box(-.5,-.37,0,.3,.85,.33,leather,-.36);hoop(-.1,-.34,0,.28,.041,brass,{sy:.81});
       box(-.06,-.24,0,.075,.29,.1,gold,.29);box(.48,-.35,0,.45,.64,.38,iron,.12);
       box(-.47,.56,0,.18,.34,.25,brass);rod(-1,.71,.24,.71,0,.15,iron);
       for(const a of [-1,.13])rod(a,.71,a+.14,.71,0,.204,gold);
       gemAt(-.62,0,.28,.17)
      },0,0,0,{rz:.29});break;
     case 'staff':
      staff();
      for(const i of signs)trail([[0,.96],[.54*i,1.37],[.58*i,1.84],[.36*i,2.19]],0,.104,brass);
      gemAt(0,1.61,0,.36,'#ff782a',1.54);
      for(const i of signs)spike(i*.26,1.41,.11,.15,i===1?.83:.52,'#ffa02c');
      gemAt(0,1.55,.27,.17,'#fff392',1.93);break;
     case 'ice':
      staff();hoop(0,1.56,0,.63,.047,steel);
      for(let i=0;i<6;i++)K.g(()=>{
       shaft(0,.59,0,.07,.125,.61,'#77ceef',5);spike(0,.82,0,.135,.31,'#c5f7ff');
       for(const s of signs)rod(0,.62,.18*s,.81,0,.046,steel)
      },0,1.56,0,{rz:i*pi/3});
      gemAt(0,1.56,0,.34,'#80f0ff');break;
     case 'drone':
      K.g(()=>{
       ball(0,0,0,.75,iron,{d:1,sy:.62,sz:1.33});box(0,.29,0,.59,.39,1.16,base);
       for(const i of signs)for(const j of signs){
        rod(i*.42,0,i*1.24,.15,j*.85,.12,iron);
        box(i*.62,0,j*.61,.35,.23,1.02,iron);
        K.g(()=>{
         hoop(0,0,0,.64,.075,gold,{rx:pi/2});
         for(let k=0;k<3;k++)K.g(()=>box(0,0,.28,.15,.066,.55,steel),0,0,0,{ry:k*tau/3});
         ball(0,.055,0,.136,gem)
        },i*1.22,.13,j*1.04,{ry:i*.53})
       }
       hoop(0,0,.89,.31,.068,dark);ball(0,0,.91,.25,gem,{g:.75,d:1});rod(0,.32,.2,1,-.6,.045,steel);ball(.20,1,-.6,.112,'#fa6657')
      },0,0,0,{rx:.49});break;
     case 'tide':book(true);break;
     case 'bell':
      hoop(0,1.18,0,.41,.11,gold);handle(.76,.52);
      shaft(0,.13,0,.43,.69,.94,gold,12);shaft(0,-.59,0,.68,1.09,.57,brass,12);
      for(const [y,r] of [[-.91,1.12],[-.36,.75],[.32,.57],[.57,.48]])rim(y,r,gold,.097);
      shaft(0,-.969,0,.95,.95,.05,'#4c2d17');ball(0,-1.09,0,.265,steel,{d:1});
      rune(0,-.07,.69,.27);break;
     case 'horn':
      K.g(()=>{
       hoop(-.39,-.07,0,.69,.155,brass,{sx:1.19});
       rod(-1.74,.58,.68,.58,0,.12,gold);
       rod(-1.86,.58,-1.65,.58,0,.196,steel);
       K.g(()=>{
        shaft(0,.45,0,.30,.125,1,gold);shaft(0,1.16,0,.82,.30,.52,brass);
        hoop(0,1.44,0,.82,.08,gold,{rx:pi/2});shaft(0,1.442,0,.74,.74,.026,'#56341e')
       },.47,.58,0,{rz:-pi/2});
       for(const i of [-.74,-.39,-.04]){shaft(i,.39,.23,.093,.105,.96,steel);shaft(i,.88,.23,.147,.147,.09,gold)}
      },0,0,0,{rz:.18});break;
     case 'lute':case 'score':
      ball(0,-.68,-.26,1.1,leather,{sx:.92,sy:1.09,sz:.56,d:1});
      ball(0,-.68,0,1.1,form?base:wood,{sx:.92,sy:1.08,sz:.19,d:1});
      box(0,.78,.10,.36,2,.22,leather);box(0,1.84,.1,.54,.71,.28,base);
      box(0,-1.19,.21,.73,.16,.13,form?accent:brass);
      hoop(0,-.47,.21,.27,.056,gold);ball(0,-.47,.21,.26,dark,{d:1,sz:.1});
      for(let i=-2;i<=2;i++)rod(i*.074,-1.2,i*.05,2,.272,.014,cream);
      for(let i=0;i<3;i++)for(const s of signs)ball(.33*s,1.6+.22*i,.08,.083,gold);break;
     case 'song':
      for(const s of signs){
       trail([[0,-1.35],[.75*s,-1.05],[1.16*s,-.44],[.92*s,.33],[1.1*s,1.13]],0,.145,brass);
       hoop(1.08*s,1.27,0,.20,.075,gold);gemAt(1.08*s,1.27,0,.112)
      }
      rod(-1.03,.86,1.03,.86,0,.095,gold);rod(-.78,-.93,.78,-.93,0,.125,wood);
      for(let i=-3;i<=3;i++){rod(i*.20,-.89,i*.21,.87,.062,.022,cream);ball(i*.21,.88,.1,.076,tint)}
      gemAt(0,-1.28,.11,.21);break;
     case 'card':
      for(let i=-1;i<=1;i++)K.g(()=>{
       box(0,0,0,1.5,2.26,.11,gold);
       box(0,0,0,1.36,2.12,.125,i?base:dark);
       for(const s of signs){rune(0,0,s*.09,.44);box(.46*s,.83*s,.08,.17,.17,.06,tint,pi/4)}
      },i*.92,-Math.abs(i)*.24,.15*(i+1),{rz:-i*.44});break;
    }
   }
   if(item.model13)protectionArt13(K,item);
   else if(item.k==='w'){
    if(!form)weapon();
    else K.g(weapon,0,0,0,{rz:['dual','axes','shakers','batons','hammers','gun','pistol','cannon','fist','book','orb'].includes(form)?0:-(.41+(id%9)*.041),sx:1+(id%5)*.04})
   }
   else switch(kind){
    case 'purse':
     shaft(0,-.93,0,1.21,.82,.53,'#824122',11);
     shaft(0,-.38,0,1.13,1.21,.58,'#a3572b',11);
     shaft(0,.31,0,.46,1.13,.8,'#ab612f',11);
     shaft(0,.99,0,.79,.38,.57,'#be743d',11);
     rim(1.28,.81,leather,.11);rim(1.34,.69,'#502c1d',.013);
     for(let i=0;i<3;i++)hoop(0,.63+i*.119,0,.56-i*.023,.08,gold,{rx:pi/2});
     for(const s of signs){
      hoop(.34*s,.69,.5,.26,.055,cream,{sy:.62,rz:s*.46});
      rod(0,.67,s*.61,-.02,.84,.05,cream);ball(.61*s,-.02,.85,.11,gold);
      coin(s*.42,1.28,.12,.34,gold,s*.63)
     }
     coin(0,1.47,-.15,.45,gold,-.18);
     coin(0,-.24,1.15,.45,gold);
     for(let i=0;i<9;i++){
      const a=i*tau/9;K.g(()=>{
       shaft(0,-.21,1.17,.07,.034,.72,'#77391d',5);
       for(let j=0;j<3;j++)ball(0,-.43+.22*j,1.23,.034,cream)
      },0,0,0,{ry:a+.36})
     }break;
    case 'head':
     K.h(1.19,0,0,0,iron,{k:12});rim(.03,1.24,gold,.22);
     for(const s of signs){
      box(.92*s,-.43,.35,.32,1.09,.66,iron,.11*s);
      ball(s*.97,-.09,.68,.134,gold);box(s*.5,-.19,.9,.71,.26,.29,dark);
      box(s*.49,-.59,.81,.72,.53,.26,steel,-.15*s)
     }
     box(0,-.32,1.12,.18,1,.16,gold);gemAt(0,.17,1.20,.19);
     for(let i=-3;i<=3;i++)ball(0,1.27-.062*i*i,i*.30,.27,base,{sy:1.59,sz:1.11});
     break;
    case 'body':
     shaft(0,-.08,0,1.1,.74,2,iron);rim(-.93,.86,gold,.14);rim(.93,.64,brass,.24);
     for(const s of signs){
      ball(1.12*s,.59,0,.63,base,{sy:.73,d:1});
      for(let i=0;i<3;i++)box(1.27*s,.38-i*.23,0,.74,.21,.94,i===1?gold:steel,-.29*s);
      rod(0,-.59,.78*s,.59,.84,.10,gold);
      box(s*.55,-1.19,0,.82,.52,1.16,base,.21*s)
     }rune(0,.41,.99,.41);break;
    case 'kit':
     box(0,-.1,0,2.01,2.26,1.32,leather);box(0,.70,0,2.12,.89,1.46,base);
     box(0,-.54,.75,1.44,.77,.45,wood);
     for(const s of signs){
      box(s*.6,0,.79,.21,2.29,.13,dark);box(s*.6,-.04,.86,.34,.27,.12,gold);
      box(s*1.07,-.49,0,.36,.9,.9,base)
     }
     rod(-.96,1.33,1.04,1.33,0,.35,cream,9);
     for(const x of [-.64,.55])rod(x,1.33,x+.16,1.33,0,.368,brass,9);rune(0,-.53,1,.225);break;
    case 'off':shield();break;
    case 'book':book();break;
    case 'trk':
     hoop(0,0,0,1.12,.162,gold,{k:20});hoop(0,0,0,.92,.064,steel);
     for(let i=0;i<8;i++)K.g(()=>gemAt(0,1.09,.16,.123),0,0,0,{rz:i*pi/4});
     shaft(0,1.36,0,.56,.37,.34,brass);gemAt(0,1.57,0,.5,gem,1.12);break;
    default:
     hoop(0,1.14,0,.324,.097,gold);
     shaft(0,.81,0,.16,.21,.42,brass);
     K.g(()=>shaft(0,0,0,1.02,1.02,.36,base,10),0,-.25,0,{rx:pi/2});
     for(const s of signs){
      hoop(0,-.25,s*.178,.97,.108,gold);rune(0,-.25,s*.238,.69);
      for(let i=0;i<6;i++)K.g(()=>ball(0,.84,s*.21,.071,steel),0,-.25,0,{rz:i*pi/3})
     }
   }
  });
  shape.computeBoundingSphere();
  const {center,radius}=shape.boundingSphere;
  if(!Number.isFinite(radius)||!radius){shape.dispose();throw Error('无模型')}
  shape.translate(-center.x,-center.y,-center.z);
  shape.scale(1/radius,1/radius,1/radius);
  return shape
 }
 const vertexShader=`
  attribute vec3 color;
  attribute vec4 fx;
  varying vec3 tone;
  void main(){
   vec3 n=normalize(normalMatrix*normal);
   vec3 l=normalize(vec3(-.55,.74,.63));
   float facet=abs(dot(l,n));
   float spec=pow(abs(dot(n,normalize(l+vec3(0.,0.,1.)))),16.);
   float rim=pow(1.-clamp(abs(n.z),0.,1.),3.);
   tone=color*(.61+.54*facet+.24*fx.x)+spec*vec3(.37,.33,.23)+rim*vec3(.09,.13,.18);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
 const fragmentShader=`varying vec3 tone;void main(){gl_FragColor=vec4(tone,1.);}`;
 // 一台小型离屏渲染器供所有预览共用，最后一个视图释放后回收上下文。
 let hub=null,users=0,retire=0;
 function acquire(){
  clearTimeout(retire);users++;
  if(hub)return;
  const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)return;
  try{
   const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
   renderer.setClearColor(0,0);hub=renderer
  }catch{gl.getExtension('WEBGL_lose_context')?.loseContext()}
 }
 function release(){
  if(--users>0)return;
  retire=setTimeout(()=>{
   if(!users&&hub){const r=hub;hub=null;r.dispose();r.forceContextLoss()}
  },150)
 }
 // 无硬件加速时也可拖转。将相同的三角面正交投影到带深度缓存的小画布上。
 function raster(ctx,g,mesh,width,height){
  const zbuf=new Float32Array(width*height);zbuf.fill(-Infinity);
  const img=ctx.createImageData(width,height),pixels=img.data;
  const {position:p,color,normal}=g.attributes,s=Math.min(width,height)*.45;
  mesh.updateMatrix();
  const A=new THREE.Vector3(),B=A.clone(),C=A.clone(),N=A.clone();
  const project=(v,i)=>{v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrix);v.x=width/2+v.x*s;v.y=height/2-v.y*s};
  for(let i=0;i<p.count;i+=3){
   project(A,i);project(B,i+1);project(C,i+2);
   const dx=B.x-A.x,dy=B.y-A.y,ex=C.x-A.x,ey=C.y-A.y,den=dx*ey-dy*ex;
   if(Math.abs(den)<.008)continue;
   N.fromBufferAttribute(normal,i).transformDirection(mesh.matrix);
   const k=155+114*Math.abs(-.50*N.x+.66*N.y+.56*N.z);
   const r=k*color.getX(i),g1=k*color.getY(i),b=k*color.getZ(i);
   const x0=Math.max(0,Math.ceil(Math.min(A.x,B.x,C.x))),x1=Math.min(width-1,Math.max(A.x,B.x,C.x)),
    y0=Math.max(0,Math.ceil(Math.min(A.y,B.y,C.y))),y1=Math.min(height-1,Math.max(A.y,B.y,C.y));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const u=((x-A.x)*ey-(y-A.y)*ex)/den,v=((y-A.y)*dx-(x-A.x)*dy)/den;
    if(u<0||v<0||u+v>1)continue;
    const j=x+y*width,z=A.z+(B.z-A.z)*u+(C.z-A.z)*v;
    if(z<=zbuf[j])continue;
    zbuf[j]=z;pixels[4*j]=r;pixels[4*j+1]=g1;pixels[4*j+2]=b;pixels[4*j+3]=255
   }
  }
  ctx.putImageData(img,0,0)
 }
 const active=new WeakMap();
 function mount(host,key){
  if(!host)return ()=>{};
  active.get(host)?.();
  const bag=key==='purse',o=bag?null:GEAR[key],name=bag?'一袋源石锭':o?gearLabel12(o):'战利品';
  function displayCard(){
   host.classList.add('treasure10','static10');
   host.style.setProperty('--loot-gold',o?.quality12?.color||tiers[bag?4:o?.r||1]);
   if(bag&&typeof m3==='function')host.innerHTML=`<img alt="源石锭" src="${m3('purse7',180,180)}">`;
   else if(o&&typeof gi==='function'){
    host.innerHTML=gi(key);
    const img=host.querySelector('img');if(img)img.alt=name
   }else host.textContent=name;
   const clear=()=>{if(active.get(host)===clear){active.delete(host);host.replaceChildren();host.classList.remove('treasure10','static10');host.style.removeProperty('--loot-gold')}};
   active.set(host,clear);return clear
  }
  // 藏品有专用的二维美术。无需创建画布、占用共享渲染器或监听拖拽。
  if(o?.relicArt13)return displayCard();
  const canvas=document.createElement('canvas');
  host.replaceChildren(canvas);host.classList.add('treasure10');host.style.setProperty('--loot-gold',o?.quality12?.color||tiers[bag?4:o?.r||1]);
  canvas.tabIndex=0;canvas.setAttribute('aria-label',name+'，拖动或使用方向键旋转，双击复位');
  let geo,mat,shared=false,watch=null,request=0,dead=false;
  function close(){
   if(dead)return;dead=true;
   if(request)cancelAnimationFrame(request);watch?.disconnect();geo?.dispose();mat?.dispose();
   if(shared)release();
   if(active.get(host)===close){active.delete(host);host.replaceChildren();host.classList.remove('treasure10');host.style.removeProperty('--loot-gold')}
  }
  active.set(host,close);
  function fallback(){close();return displayCard()}
  try{
   const ctx=canvas.getContext('2d',{alpha:true});
   if(!ctx||typeof THREE==='undefined'||typeof M3==='undefined'||!M3?.sculpture)return fallback();
   geo=model(key);
   const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,30);
   mat=new THREE.ShaderMaterial({vertexShader,fragmentShader,side:THREE.DoubleSide});
   const mesh=new THREE.Mesh(geo,mat);scene.add(mesh);
   shared=true;acquire();
   const still=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
   let yaw=-.37,pitch=.19,drag=null,last=0,hold=0,dirty=true,software=!hub;
   const roll=['heavy','blade','lance','rapier','score','staff','ice'].includes(o?.kd)?-.44:0;
   const move=(dx,dy)=>{yaw+=dx;pitch=Math.max(-1.48,Math.min(1.48,pitch+dy));hold=performance.now()+1900;dirty=true};
   const reset=()=>{yaw=-.37;pitch=.19;move(0,0)};
   canvas.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    e.preventDefault();canvas.setPointerCapture?.(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY]
   };
   canvas.onpointermove=e=>{
    if(drag?.[0]!==e.pointerId)return;
    move((e.clientX-drag[1])*.022,(e.clientY-drag[2])*.018);drag[1]=e.clientX;drag[2]=e.clientY
   };
   canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.[0]===e.pointerId){drag=null;move(0,0)}};
   canvas.ondblclick=reset;
   canvas.onkeydown=e=>{
    const delta={ArrowLeft:[-.17,0],ArrowRight:[.17,0],ArrowDown:[0,.13],ArrowUp:[0,-.13]}[e.key];
    if(delta||e.key==='Home'){e.preventDefault();e.stopPropagation();delta?move(...delta):reset()}
   };
   function frame(now){
    if(dead)return;
    if(!canvas.isConnected){close();return}
    request=requestAnimationFrame(frame);
    if(document.hidden||!dirty&&now-last<(software?70:32))return;
    const w=host.clientWidth,h=host.clientHeight;if(!(w&&h))return;
    const d=Math.min(software?1:window.devicePixelRatio||1,(software?288:512)/Math.max(w,h));
    const W=Math.max(1,Math.round(w*d)),H=Math.max(1,Math.round(h*d)),resize=canvas.width!==W||canvas.height!==H;
    const spin=!drag&&!still&&now>hold;
    if(!dirty&&!resize&&!spin)return;
    if(spin&&last)yaw+=Math.min(now-last,90)*.00043;
    last=now;dirty=false;
    if(resize){canvas.width=W;canvas.height=H}
    mesh.rotation.set(pitch,yaw,roll,'XYZ');
    if(!software){
     try{
      if(!hub||hub.getContext().isContextLost())throw Error();
      cam.aspect=W/H;cam.position.z=4.11/Math.min(1,cam.aspect);cam.far=cam.position.z+3;cam.updateProjectionMatrix();
      const source=hub.domElement;if(source.width!==W||source.height!==H)hub.setSize(W,H,false);
      hub.render(scene,cam);ctx.clearRect(0,0,W,H);ctx.drawImage(source,0,0);return
     }catch{software=true}
    }
    try{raster(ctx,geo,mesh,W,H)}catch{fallback()}
   }
   if(typeof MutationObserver!=='undefined'){
    watch=new MutationObserver(()=>{if(!canvas.isConnected)close()});
    watch.observe(document.body,{childList:true,subtree:true})
   }
   request=requestAnimationFrame(frame);
   return close
  }catch{return fallback()}
 }
 return {model,mount}
})();
function mountTreasure10(host,gearKey){return Treasure10.mount(host,gearKey)}

