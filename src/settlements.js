/* 聚落和城郊。每个地区有自己的材料、屋顶和公共建筑，三种布局共享同一套构件。 */
const TerraSites=(()=>{
  const {register:reg,ring,cap,skin,light,mast,beam,slab,panel,plate,fade}=TerraParts;
  // 墙面、屋顶、包边、木构、灯火
  const materials={
    yan:        'db7850 245358 fac45b 97312a ffca52',
    higashi:    'f2e2bc 31574c eb9f47 9e3826 ffcb66',
    ursus:      'a27760 414b69 ebddba 53252f ffc967',
    columbia:   'e8ddbd 468b98 9edef0 3d4960 8ef9ff',
    victoria:   'b06346 425263 e8c886 652e28 ffd581',
    leithanien: 'b2a495 483768 efba61 493345 f3b0fe',
    kazimierz:  'd6ba8d 323947 f3cc3f 9e3340 fff187',
    laterano:   'fff2ce 45858b f1c451 9b7148 ffe68b',
    siracusa:   'f1cea0 a84531 f1b055 693d34 ffc467',
    bolivar:    'f1ae54 6d382d 43c4b9 ae4932 ffdf6c',
    siesta:     'f8e6ae 279f9a ee6241 69504a ffb735',
    sargon:     'c69155 a77b32 e2c06d 643b32 ffc550',
    minos:      'f8e7ca 418199 dbae53 8f513f ffdd8b',
    rim:        'd48329 434958 f1b62c 643a2d ffe488',
    iberia:     'c8c9b6 34576c cd6040 61403c ffc655',
    kazdel:     '705767 342738 d46939 392632 f44c25',
    kjerag:     'dbc493 526c7f f9d977 8f4338 ffbd57',
    sami:       '9d6c45 505563 d25045 553b32 ffe89e'
  };
  const palettes={};
  for(const [k,s] of Object.entries(materials))palettes[k]=s.split(' ').map(v=>'#'+v);
  const cityMap=new Map(LAND.towns.map(t=>[t.i,t])),cities=new Map();
  function registerCity(name,fn,lights=[],size=1){
    const tile=LAND.towns.find(q=>q.pl.n===name);
    if(!tile||cities.has(tile.i))throw Error('城模重复或无对应城市 '+name);
    const key='citadel'+tile.i;
    reg(key,fn,1);
    cities.set(tile.i,{key,lights,size});
  }
  // 悬山、四坡、重檐都用独立的瓦面。脊饰与瓦檐留有空隙。
  function roof(K,x,y,z,w,h,d,color,trim,style=0){
    const dx=w*.5,dz=d*.5,side=style===0?dx*.98:style===1?dx*.48:dx*.16;
    const a=[x-dx,y,z-dz],b=[x+dx,y,z-dz],c=[x+dx,y,z+dz],e=[x-dx,y,z+dz];
    const u=[x-side,y+h,z],v=[x+side,y+h,z];
    // 屋面向外折一道檐口，端墙压暗以便在斜俯视下分清屋脊。
    const knee=(p,q)=>[p[0]*.79+q[0]*.21,y+h*.116,p[2]*.79+q[2]*.21];
    const a1=knee(a,u),b1=knee(b,v),c1=knee(c,v),e1=knee(e,u);
    K.mesh([...a,...a1,...b,...a1,...b1,...b,...e,...c,...e1,...e1,...c,...c1,
      ...a1,...u,...b1,...u,...v,...b1,...e1,...c1,...u,...u,...c1,...v],color);
    K.mesh([...a,...e,...a1,...a1,...e,...e1,...a1,...e1,...u,
      ...b,...b1,...c,...b1,...c1,...c,...b1,...v,...c1],style===0&&trim?trim:color);
    if(trim){
      K.b(w*1.02,.026,d*1.01,x,y-.018,z,trim);
      K.b(side*2+.048,.033,.035,x,y+h-.012,z,trim);
    }
  }
  function mill(K,x,y,z,r,wood,vane){
    for(let j=0;j<4;j++){
      const p=[x,y,z],o={a:16,ph:j*.32,pv:p,rz:j*Math.PI/2+.49};
      // 所有叶片绕同一根轴匀速转动。
      o.ph=0;
      K.b(r*.073,r,r*.058,x,y,z,wood,o);
      K.b(r*.182,r*.628,r*.05,x,y,z+.016,vane,{...o,sy:1.42});
    }
    K.o(r*.217,x,y,z+.031,wood,{sz:.7});
  }
  function prefab(K,id,kind,variant){
    const [wall,top,ed,post,lit]=palettes[id];
    const high=kind===1,w=high?.293:.362,d=high?.264:.296;
    const h=(high?.472:.267)+.061*h2(variant,kind+4);
    const coast=['siesta','bolivar','sargon'].includes(id);
    const north=['kjerag','ursus','sami'].includes(id);
    const stand=coast?.123:.053;
    const corn=h+stand;
    if(coast){
      for(const a of [-1,1])K.b(.045,stand,.259,a*.119,0,0,post);
    }else K.b(w+.028,stand,d+.032,0,0,0,post);
    K.b(w,h,d,0,stand,0,wall);
    K.b(w+.02,.031,d+.029,0,corn-.051,0,post);
    K.b(.092,.179,.028,-.061,stand,d*.5,post);
    light(K,.076,.121+stand,d*.5+.003,.069,.088,lit);
    if(high){
      for(const a of [-1,1])light(K,a*.071,corn-.183,d*.5+.003,.068,.079,lit,a);
    }
    const gable=(y,color=top)=>roof(K,0,y,0,w*1.217,.167,d*1.271,color,ed,0);
    if(id==='yan'||id==='higashi'||id==='kjerag'){
      roof(K,0,corn,0,w*1.35,.115,d*1.42,top,ed,1);
      if(id==='kjerag')roof(K,0,corn+.027,0,w*1.34,.115,d*1.39,'#eef3eb',null,1);
      if(high){
        K.b(.18,.13,.156,0,corn+.052,0,post);
        roof(K,0,corn+.165,0,.341,.13,.304,top,ed,id==='yan'?1:2);
      }
      K.b(.032,h,.035,-w/2,stand,d/2,post);
      K.b(.032,h,.035,w/2,stand,d/2,post);
      K.o(.048,-.141,corn-.071,d*.76,id==='higashi'?'#dd4327':'#ffad32',{a:14,g:.9,sy:1.31});
    }else if(id==='columbia'||id==='rim'||id==='kazimierz'||id==='kazdel'){
      K.b(w+.059,.064,d+.045,0,corn,0,top);
      K.b(w*.74,.081,d*.62,0,corn+.063,0,post);
      if(id==='columbia'){
        K.h(.119,0,corn+.126,0,'#82d8df',{g:.31,k:6});
        light(K,0,corn-.113,d*.51,.25,.051,lit);
      }else if(id==='kazimierz'){
        K.b(.047,.154,.047,0,corn+.145,0,ed);
        K.b(.129,.083,.019,0,corn+.199,0,post,{g:.42,rz:.55});
      }else{
        K.c(.043,.066,.275,6,.076,corn+.062,0,top);
        K.c(.057,.052,.04,6,.076,corn+.313,0,ed);
        if(high)K.smoke(.076,corn+.37,0,id==='kazdel'?'#bd695e':'#c1b9a8');
      }
    }else if(id==='ursus'||id==='laterano'||id==='leithanien'||id==='iberia'){
      if(high){
        if(id==='ursus'||id==='laterano'){
          K.h(.19,0,corn,0,top,{sy:1.142,k:8});
          K.c(.016,.048,.124,5,0,corn+.186,0,ed);
        }else K.c(0,.256,id==='iberia'?.27:.449,5,0,corn,0,top);
        K.o(.036,0,corn+(id==='ursus'||id==='laterano'?.33:id==='iberia'?.283:.445),0,ed);
      }else gable(corn,north?ed:top);
    }else if(id==='sargon'||id==='sami'){
      K.c(.052,.326,id==='sami'?.433:.266,7,0,corn,0,top);
      K.c(.063,.16,id==='sami'?.219:.113,7,0,corn+(id==='sami'?.215:.157),0,id==='sami'?'#fffbf1':ed);
      K.b(w*.796,.054,.03,0,corn*.65,d*.526,ed);
    }else if(id==='bolivar'||id==='siesta'){
      K.b(w+.055,.044,d+.083,0,corn,0,top);
      roof(K,0,corn+.029,0,w+.063,.107,d+.077,top,null,1);
      for(let j=0;j<5;j++)K.b(.07,.024,.13,j*.07-.14,corn-.051,.179,j%2?'#f8ecd2':ed,{rx:.31});
    }else{
      gable(corn);
      if(id==='minos'){
        for(let j=0;j<3;j++)K.c(.018,.023,h,5,j*.129-.129,stand,.176,'#ffeed0');
      }else{
        K.b(.066,.204,.068,-.124,corn+.031,-.017,post);
        if(high&&id==='victoria')K.smoke(-.124,corn+.238,-.017);
      }
    }
  }
  const plans=[
    [[-.432,-.263,-.24,.858],[.042,-.493,.056,1.074],[.442,-.142,.27,.745]],
    [[-.418,-.152,-.56,.901],[.212,-.453,.193,1.153],[.503,.119,.479,.693]],
    [[-.559,.061,-.28,.722],[-.25,-.402,-.186,1.142],[.347,-.312,.368,.96]]
  ];
  function buildVillage(K,id,variant){
    const [wall,roofC,ed,post]=palettes[id];
    // 聚落棋座与城市沿用一致的六角外形，前沿给队员留出落脚位置。
    K.c(.667,.718,.042,6,0,-.025,0,post);
    K.c(.623,.672,.023,6,0,.013,0,'#cbb58c');
    const west=id==='victoria'||id==='siracusa'||id==='kazimierz';
    for(const [j,[x,z,r,k]] of plans[variant].entries()){
      K.g(()=>prefab(K,id,j,variant),x,0,z,{ry:r,k});
    }
    if(west&&variant===1){
      K.c(.084,.135,.464,6,-.47,0,.211,wall);
      K.c(0,.166,.16,5,-.47,.454,.211,roofC);
      mill(K,-.47,.389,.378,.244,post,'#fff1d6');
    }else{
      const x=variant===2?.565:-.506;
      if(id==='sami'||id==='sargon'||id==='kazdel'){
        K.c(.049,.079,.41,5,x,0,.208,post);
        K.o(.093,x,.402,.208,ed,{sy:1.456});
      }else mast(K,x,.003,.21,.389,ed,.156);
      K.b(.25,.052,.047,x*.736,.122,.323,post);
    }
    for(let j=0;j<3;j++)slab(K,(j-1)*.154,.008,.509+(j%2)*.033,.073,.02,.042,'#b9a481',j*.81);
  }
  for(const id in palettes)for(let i=0;i<3;i++)reg('hamlet_'+id+i,K=>buildVillage(K,id,i),18);
  const groups=['yan','ursus','columbia','victoria','siesta','laterano','rim','kazdel'];
  for(let i=0;i<groups.length;i++)reg('smallHomes'+i,K=>{
    const [wall,cl,ed]=palettes[groups[i]];
    for(let j=0;j<3;j++){
      const x=j*.404-.405,z=j===1?-.399:-.17,h=j===1?.472:.254;
      K.b(.272,h,.271,x,0,z,wall);
      roof(K,x,h,z,.363,.175,.371,cl,null,i%2);
      if(j===1)light(K,x,h-.163,z+.137,.109,.076,ed);
    }
  },74);
  // 由真地名决定小地标的功能。山峰、湖泊和矿坑仍保留原有事件及通行条件。
  for(let n=0;n<3;n++){
    reg('quarry'+n,K=>{
      const c=n===2?'#975329':'#51423a';
      for(const s of [-1,1])beam(K,[s*.173,0,.006],[s*.113,.41,.014],.064,c);
      K.b(.367,.07,.162,0,.342,0,'#9f6941');
      K.b(.073,.041,.094,-.109,.216,.061,'#fead31',{a:14,g:1});
      K.b(.078,.583,.082,.231,0,-.094,'#393437');
      beam(K,[.23,.531,-.098],[-.225,.691,-.082],.054,'#cc8648');
      K.t(.087,.024,.222,.507,.003,'#ded1a7',{m:3,k:7});
      K.crate(.147,-.157,.001,.168);
    });
    reg('outlook'+n,K=>{
      for(let j=0;j<3;j++)slab(K,j*.109-.12,.052,j%2*.123,.102,.162,.109,j===1?'#75635e':'#baa279',j);
      K.c(.021,.032,.57,5,.107,0,.09,'#4c382e');
      for(let j=0;j<2;j++)K.b(.302,.086,.026,.043,.481-j*.131,.099,j?'#e6bd68':'#b64a30',{ry:j*.55});
    });
    reg('canal'+n,K=>{
      for(let j=0;j<4;j++)slab(K,-.202+j*.142,.031,j%2*.167,.114,.105,.086,'#908579',j);
      K.b(.436,.036,.144,0,.138,.069,'#8c5c3d');
      for(const x of [-.18,.18])K.b(.042,.256,.044,x,0,.129,'#53483b');
      K.b(.435,.038,.036,0,.228,.13,'#a87847');
      K.o(.045,-.182,.28,.13,'#ffc76b',{a:14,g:.97});
    });
  }
  function family(id){
    return ({yan:0,higashi:0,kjerag:1,sami:1,ursus:1,columbia:2,victoria:3,leithanien:3,
      kazimierz:2,siracusa:3,bolivar:4,siesta:4,sargon:4,minos:5,iberia:5,
      laterano:5,rim:6,kazdel:7})[id]??3;
  }
  for(let i=0;i<groups.length;i++)reg('outerWard'+i,K=>{
    const id=groups[i],[wall,top,ed,post,lit]=palettes[id];
    for(let j=0;j<4;j++){
      const x=j*.321-.487,z=-.31-(j%2)*.151,h=.244+.366*h2(j,i+623);
      K.b(.262,h,.244,x,0,z,wall);
      if(i===1||i===3||i===4||i===5)roof(K,x,h,z,.302,.176,.281,top,ed,i===1?2:0);
      else K.b(.281,.08,.266,x,h,z,top);
      for(let k=0;k<2;k++)light(K,x,h-.101-k*.101,z+.123,.182,.029,lit,j);
    }
    K.b(1.185,.105,.12,0,0,-.032,post);
    K.b(1.119,.028,.146,0,.106,-.032,ed);
  },12);
  const groupOrd=new Map();
  const ids=new Map();
  for(const q of LAND.cells){
    if(!q.pl||q.pl.w!==1||q.i===LAND.boss)continue;
    const k=q.of,l=groupOrd.get(k)||0;
    ids.set(q.i,(l+Math.floor(3*h2(NAT.find(n=>n.id===k)?.i||0,734)))%3);
    groupOrd.set(k,l+1);
  }
  function place(q,d){
    const {seed,push,shadow,glow,medium,lod,hi,k,clear,t}=d;
    const i=q.i;
    if(q.outland)return false;
    // 阿戈尔新城与旧版地名共用原有模型。
    if(q.of==='aegir'&&q.k===1&&q.pl?.n==='弥利亚留姆'&&(!q.x||q.x.aegir29)&&!G.map.bands){
      const camp=G.tentAt(i),occupied=d.crews.has(i);
      const s=camp ? .56 : occupied ? .81 : .977,dz=camp ? -.342 : occupied ? -.135 : 0;
      push('aegirCity',0,dz,s);
      shadow(0,dz,.851*s,.815*s,.61);
      glow(0,dz-.351*s,1.312*s,.373*s,'#23fff1',.62);
      glow(0,dz+.07*s,.383*s,.216*s,'#ffad32',.44);
      for(const side of [-1,1])glow(side*.486*s,dz+.485*s,.415*s,.189*s,'#5afaff',.47);
      return true;
    }
    if(q.x?.station){push('smallHomes'+family(q.of),0,0,.57);return true}
    if(G?.map.bands&&q.x?.t==='town'){
      const pool=[...cityMap.values()].filter(t=>t.of===q.of&&cities.has(t.i));
      const m=cities.get(pool[i%pool.length]?.i);
      if(!m){push('smallHomes'+family(q.of),0,0,1.14);return true}
      const s=m.size*(.76+.048*q.pl.w);
      push(m.key,0,0,s);for(const [x,y,h,r,c,p] of m.lights)glow(x*s,y*s,h*s,r*s,c,p);
      shadow(.024,.011,.846,.788,.675);return true
    }
    if(!G?.map.bands&&cityMap.has(i)){
      const origin=q.x?.mobile||i;
      if(q.pl?.ship)return true;
      if(cityMap.get(origin).pl.en==='LUNGMEN'){
        push('lm_city');
        glow(0,-.04,2.145,.341,'#ff8c2a',.49);
        glow(0,.01,1.57,.35,'#ef7329',.305);
        glow(-.556,.09,1.124,.435,'#00bbc7',.435);
        glow(.55,.1,1.078,.405,'#12cff9',.422);
        glow(-.279,.314,.537,.329,'#ff8028',.55);
        glow(.279,.314,.537,.329,'#ff8028',.55);
        glow(0,.507,.32,.363,'#ffc059',.185);
        shadow(.02,.04,.86,.84,.66);
        return true;
      }
      const model=cities.get(origin);
      push(model.key,0,0,model.size);
      for(const [x,y,h,r,c,p] of model.lights)glow(x*model.size,y*model.size,h*model.size,r*model.size,c,p);
      shadow(.024,.011,.846,.788,.675);
      return true;
    }
    if(q.sub!==undefined){if(G.map.cells[q.sub]?.x?.station)return false;
      if(q.x||d.crews.has(i)||G.tentAt(i))return false;
      const id=cityMap.get(q.sub)?.of||q.of;
      push('outerWard'+family(id),0,0,.96*medium,(seed-.5)*.31,.77+.31*seed);
      shadow(0,-.238,.71,.358,.43*medium);
      return true;
    }
    if(q.x0==='village'){
      const id=palettes[q.of]?q.of:'yan',j=ids.get(i)??i%3;
      const e=fade((d.detailK-27-7*seed)/11),a=(seed-.5)*.48;
      if(e<1)push('smallHomes'+family(id),0,0,(1-fade((e-.56)/.44))*.89,a);
      if(e>0)push('hamlet_'+id+j,0,0,(.843+.147*seed)*e,a);
      shadow(.012,-.228,.722,.46,.621);
      glow(.031,-.216,.279,.391,palettes[id][4],.251*e);
      return true;
    }
    if(ids.has(i)){
      const n=q.pl?.n||'';
      const k=/矿|研究所|公路|工业|特区|精进|博登/.test(n)?'quarry':
        /湾|湖|溪|河|港|瀑|海/.test(n)?'canal':'outlook';
      const dx=h2(i,88)<.5?-.486:.481;
      push(k+ids.get(i),dx,clear?-.448:.246,medium*.764,(seed-.43)*.52);
      shadow(dx,clear?-.448:.246,.24,.183,.49*medium);
    }
    return false;
  }
  // 界园没有城市扩张格，整座建筑跟随一个地标。模型注册由 cities.js 提供同一套屋面与斗拱。
  const gardenSites15={
    邙山镇:['mang',1.16],听运亭:['ting',1.16],迎客楼:['lou',1.21],回望门:['men',1.14],
    留影祠:['ci',1.23],藏宝阁:['ge',1.17],录籍塔:['ta',1.15],见字祠:['jianzi',1.24],
    观景长廊:['gallery',1.06],岁陵裂隙:['stone',1.07],石爷:['rock',1.32],
    月洞门:['moongate',1.11],飞瀑:['smallBridge',.91],寒潭:['stepstone',1.02],红木栈道:['plank',1]
  };
  const gardenLandmark=q=>q.jy&&q.pl?gardenSites15[q.pl.n]:null;
  return {place,palettes,registerCity,cityMap,cities,roof,mill,plans,prefab,ids,gardenLandmark};
})();
