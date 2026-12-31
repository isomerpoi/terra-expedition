/* 只负责战场表现。用战斗数组里的位置区分同名单位，不写规则层的坐标、速度或行动值。 */
const Formation15=(()=>{
 function slots(F,P,line,m=F.foes.length){
  const n=F.team.length;
  const friends=P?(n===1?[[7,7]]:n===2?[[7,6],[7,9]]:n===3?[[6,8],[7,6],[8,9]]:[[6,8],[7,6],[8,8],[7,9]])
    :line?[[[5,6]],[[5,6]],[[4,5],[6,5]],[[4,5],[5,6],[6,5]],[[4,5],[5,6],[6,5],[7,6]]][Math.min(4,n)]
      :[[5,6],[4,5],[6,5],[7,6]];
  // 横屏原来有两格在椭圆形战场之外，两个单位一起回退到了左侧同一个格子。
  // 预留本场可能出现的增援位置，避免首领召唤时重排已上场的单位。
  const enemies=P?(m>3?[[3,8],[2,6],[1,7],[2,10]]:[[4,9],[3,6],[2,8],[1,7]])
   :F.boss||!line&&F.elite?[[5,9],[3,10],[7,10],[5,11]]
    :m>=4?[[4,9],[6,10],[4,11],[6,12]]
     :!line?[[5,9],[4,11],[6,11],[3,9]]
      :m===1?[[5,9],[3,10],[7,10],[5,11]]
       :m===2?[[4,11],[6,9],[6,12],[3,9]]:[[4,9],[6,10],[4,11],[6,12]];
  // 界园矮横屏把队伍展开成两排，让近处单位和第二排的名牌错开。仅使用既有六角格。
  if(F.garden2&&!P&&vh<520&&vw>vh){
   const a=n>=3?[[4,4],[6,5],[4,6],[6,7]]:n===2?[[4,5],[6,6]]:[[5,5]];
   const e=m>2?[[6,10],[4,9],[4,12],[6,12]]:m===2?[[4,11],[6,9],[6,12],[4,9]]:[[5,10],[4,12],[6,12],[4,9]];
   friends.splice(0,friends.length,...a);enemies.splice(0,enemies.length,...e)
  }
  // 终局中巨兽和伴生物的站位按体量展开。定乾坤预留四个互不重叠的召唤位。
  if(F.final3?.id>1){
   const id=F.final3.id;
   const layout=P?(id===5?[[3,7],[2,6],[2,9],[4,10]]:[[4,7],[3,9],[1,7],[1,9]])
     :id===5?[[5,9],[3,11],[7,10],[5,12]]
     :id===3?[[5,10],[3,11],[7,10],[5,12]]:[[5,9],[4,11],[7,10],[5,12]];
   if(id===2&&!P){layout[0]=[6,9];layout[1]=[4,vh<530||vw/vh<1.52?12:11]}
   enemies.splice(0,enemies.length,...layout)
  }
  // 非标准增援或额外友军只向本方尚空的地格扩展。
  function extend(list,count,foe){
   if(list.length>=count)return;
   const at=([r,c])=>[(c+.5*(r&1))*Math.sqrt(3),r*1.5],pool=[];
   for(let r=1;r<=9;r++)for(let c=3;c<14;c++){
    const [x,y]=at([r,c]);
    if(P?(foe?r>4:r<6):(foe?x<15.1:x>12.6))continue;
    if(((x-13.86)/(P?4.3:8.1))**2+((y-7.5)/(P?7.2:4.1))**2>.98)continue;
    pool.push([r,c])
   }
   while(list.length<count){
    let index=-1,best=0;
    for(let j=0;j<pool.length;j++){
     const [x,y]=at(pool[j]);
     const dist=Math.min(...list.map(s=>{const [a,b]=at(s);return (x-a)**2+.52*(y-b)**2}));
     if(dist>best){index=j;best=dist}
    }
    if(index<0)throw Error('战场可用站位不足');
    list.push(pool.splice(index,1)[0])
   }
  }
  extend(friends,n,false);extend(enemies,m,true);
  return {friends:friends.slice(0,n),enemies}
 }
 const cell=(board,[r,c])=>{
  const q=board.find(s=>s.r===r&&s.c===c);
  if(!q)throw Error('缺少预留战斗格 '+r+','+c);
  return q
 };
 // 器伥碎落：在场的都不动，小物件落在原主倒下的位置和附近空格。倒下的单位让出座位。
 function scatter(F,P,kept){
  const own=F.foes.filter(f=>!f.j5?.prop8),{friends,enemies}=slots(F,P,G.on('line'),own.length);
  const xy=([r,c])=>[(c+.5*(r&1))*Math.sqrt(3),r*1.5],gap=(a,b)=>Math.hypot(xy(a)[0]-xy(b)[0],xy(a)[1]-xy(b)[1]);
  const pool=[];
  for(let r=1;r<=9;r++)for(let c=3;c<14;c++){
   const [x,y]=xy([r,c]);
   if(P?r>4:x<15.1)continue;
   if(((x-13.86)/(P?4.3:8.1))**2+((y-7.5)/(P?7.2:4.1))**2<=.98)pool.push([r,c])
  }
  const seats=F.foes.map((f,i)=>kept?.[i]&&f.a?kept[i]:null);
  const taken=()=>F.foes.flatMap((f,i)=>f.hp>0&&seats[i]?[seats[i]]:[]);
  const near=(at,room)=>{
   const busy=taken();let best=null,score=1e9;
   for(const s of [at,...pool]){
    const close=Math.min(9,...busy.map(b=>gap(s,b)));
    const v=gap(s,at)*.62+Math.max(0,(s===at?1.6:room)-close)*3.4+(close<.2?99:0);
    if(v<score-1e-6){best=s;score=v}
   }
   return best
  };
  F.foes.forEach((f,i)=>{
   if(seats[i])return;
   const at=f.j5?.prop8?seats[f.j5.from8]||enemies[0]:enemies[own.indexOf(f)]||enemies[0];
   seats[i]=f.hp>0?near(at,P?2.1:2.4):at
  });
  return {friends,enemies:seats}
 }
 function place(F,reflow=false){
  const p=port(),same=map2.formation15===F&&map2.portraitView===p,broken=F.foes.some(f=>f.j5?.prop8);
  // 补员沿用之前已确定的坐标，只给新单位分配空座。
  if(!reflow&&same&&map2.SF?.length>=F.foes.length&&!(broken&&F.foes.some(f=>!f.a)))return;
  const {friends,enemies}=broken?scatter(F,p,same&&!reflow?map2.SF:null):slots(F,p,G.on('line'));
  const b=F.den?'dark':F.q.sea?'rock':F.q.b;
  map2.formation15=F;map2.portraitView=p;map2.SA=friends;map2.SF=enemies;
  arena=makeArena(b,[...friends,...enemies]);maskD=dirty=lblD=true;
  for(const [list,seats] of [[F.team,friends],[F.foes,enemies]])list.forEach((u,i)=>{
   if(!u.a)return;
   const q=cell(arena,seats[i]);u.home=[cx(q),cy(q)];u.a.z=hFull(q);reset(u)
  })
 }
 function reset(u){
  if(!u?.a||!u.home)return;
  const a=u.a;
  a.moveId15=(a.moveId15||0)+1;
  a.x=u.home[0];a.y=u.home[1];a.dx=0;a.back=0
 }
 // 冲刺和援护始终从本人的固定站位往返。转屏会让旧补间失效。
 function move(u,x,y,ms){
  reset(u);
  const a=u.a,id=a.moveId15,[ox,oy]=u.home;
  a.back=1;
  const apply=v=>{if(!a.dead&&id===a.moveId15){a.dx=(x-ox)*v;a.y=oy+(y-oy)*v}};
  return {forward:tween(ms,apply,'out'),async returnIn(ms){
   if(a.dead||id!==a.moveId15)return;
   await tween(ms,v=>apply(1-v),'io');
   if(id===a.moveId15)reset(u)
  }}
 }
 function approach(u,target,multi,ms){
  const F=map2.fight,others=(u.foe?F.team:F.foes).filter(v=>v.home&&v.hp>0&&!v.down);
  const p=map2.portraitView,i=p?1:0,from=u.home[i],to=p?target.y:target.x;
  const side=p?(u.foe?-1:1):(u.foe?1:-1);
  const edge=Math.max(side*to+(multi?1.75:1.35),...others.map(v=>v.home[i]*side+(p?1.95:1.32)));
  const end=side*Math.min(from*side,edge);
  return p?move(u,target.x,end,ms):move(u,end,target.y+.05,ms)
 }
 function label(u,F){
  if(!u.foe||!F||!F.foes.some(v=>v!==u&&v.cn===u.cn))return '';
  return String(F.foes.indexOf(u)+1)
 }
 const position=(L,u,cur)=>{
  const i=L?.findIndex((v,j)=>v===u&&(j>0||v!==cur))??-1;
  return i<0?'条外':String(i+Number(L[0]!==cur))
 };
 return {slots,place,cell,reset,move,approach,label,position}
})();
