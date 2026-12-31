/* 是非境 · 九列七行。索引 0 永远是月洞门。规则只用整数索引和普通数组，
 * 1=已见，2=踏过。不能用移位掩码，否则第 33 格会覆盖中心。 */
/* 本局、每个入口各有一盏灯。读整备存档时不重新点烛。
 * 火尽时先保留落脚点，再回到地表，未处理的事件在续探时处理。 */
const JY_OUT6='烛火已尽，神识回归本我';
// jy_foe8：树洞一洞一次，每次 3 点烛火，引光通宝最多再添 1 点。今昔境沿用原来的 7 点。
const jyWax6=(g,layer=false)=>g.jyF&&!layer?3+Number((g.sx.jy.box5.light||0)>0):(layer?7:8)+Math.min(3,Math.ceil((g.sx.jy.box5.light||0)/2));
const jyFuel8=z=>z.once?2:3;
function jyLight6(g,z,deep=false){
 const start=jyWax6(g,deep);
 const v=z.fire6;
 // 沿用上次实走步数用于图册，left 只属于当前入境。
 z.fire6={visits:(v?.visits||0)+1,initial:start,left:start,spent:0,gained:0,open:1,out:'',total:v?.total||0};
 if(deep){
   z.light=start;
   // 在残识中也可消耗下次入境的引光，每多一层探明即多一层真实视野。
   const n=g.sx.jy.box5.light||0,seen=new Set([z.pos]);
   for(let i=0;i<=n;i++)for(const j of [...seen])for(const p of jyLinked6('now',j))seen.add(p);
   for(const j of seen)if(!z.seen.includes(j))z.seen.push(j);
   g.sx.jy.box5.light=0
 }
}
function jyMoveLight6(z){
 const v=z.fire6;
 if(!v?.open||v.left<1)throw Error('烛火记录已失效');
 v.left--;v.spent++;v.total++;
 if(z.key==='now')z.light=v.left;
 return v.left
}
function jyFeed6(z,n){
 const v=z.fire6;if(!v?.open||n<=0)return;
 v.gained+=n;v.left+=n;
 if(z.key==='now')z.light=v.left
}
function jySnuff6(z,why){
 const v=z?.fire6;
 if(v?.open){v.open=0;v.out=why}
}

const JY_DIRS5=[[0,-1,'北'],[1,0,'东'],[0,1,'南'],[-1,0,'西']];
const JY_GRID5=(()=>{
 const v=[[0,0],...JY_DIRS5.map(([x,y])=>[x,y])];
 for(let y=-3;y<=3;y++)for(let x=-4;x<=4;x++)if(Math.abs(x)+Math.abs(y)>1)v.push([x,y]);
 return v
})();
const jyIndex5=(x,y)=>JY_GRID5.findIndex(([a,b])=>x===a&&y===b);
const JY_CROSS5=JY_GRID5.map(([x,y])=>JY_DIRS5.map(([u,v])=>jyIndex5(x+u,y+v)));
const jyDepth5=i=>Math.abs(JY_GRID5[i][0])+Math.abs(JY_GRID5[i][1]);
const jyDirection5=(a,b)=>JY_DIRS5[JY_CROSS5[a].indexOf(b)]?.[2]||'';
const jyCoord5=i=>String.fromCharCode(69+JY_GRID5[i][0])+(JY_GRID5[i][1]+4);
const jyGuards5=x=>Number(x.rm.includes(0))+Number(x.rm.includes(1));
const jyLocked5=(x,i)=>x.rm[i]===2&&!!jyGuards5(x);
const jySeen5=(x,i)=>i===0||x.maze5.fog[i]>0;
const jyCount5=x=>x.maze5.fog.reduce((s,u)=>s+Number(u===2),0);
const jyLinks5=(x,i=x.pos)=>x.maze5.links[i].filter(k=>!jyLocked5(x,k));
const JY_LABELS5={
 coin5:['拾遗','择取一枚通宝','jade'],trade5:['易与','用随身源石锭换钱','jade'],scheme5:['筹谋','提升品相或再投','teal'],
 jyTale:['志异','调查榆蝶与故肆','purple'],doubt5:['杂疑','查看异象','teal'],lamp5:['引光','探明附近道路','jade'],
 chest:['宝箱','可先侦查','gold'],pool:['寒潭','恢复生命，清除侵蚀','teal'],camp:['安全的角落','全队休整','jade'],
 trap:['机关','逐人通过','red'],pass5:['回廊','沿石阶前行','grey']
};
function jyNode5(x,i,full=false){
 const z=x.maze5,r=x.rm0[i],done=x.rm[i]===null;
 if(i===0)return ['月洞门',z.fire6?'随时可离境':'回到中心可离境','gold'];
 if(!full&&!jySeen5(x,i))return z.goals.includes(i)?[r===2?'深处':'守卫','尚未探明','dim']:['未探明','雾中','dim'];
 if(typeof r==='number'){
   const team=x.fl[r],leader=team.some(k=>JY_FOES5[k].leader5);
   return [r===2?x.trial2:r<2?'守卫':leader?'险路恶敌':'祸乱',done?'已镇抚':jyLocked5(x,i)?'尚余 '+jyGuards5(x)+' 处守卫':team.map(k=>JY_FOES5[k].cn).join('、'),r===2?'gold':r<2?'red':leader?'pink':'purple']
 }
 if(z.fire6&&r==='lamp5')return ['引光',done?'已引光':'烛火 +'+jyFuel8(z)+'，探明三步内的门路','jade'];
 return JY_LABELS5[r]||JY_LABELS5.pass5
}
function jyReveal5(x,k,steps){
 const fog=x.maze5.fog,queue=[k],dist={[k]:0};
 for(let i=0;i<queue.length;i++){
   const a=queue[i];if(!fog[a])fog[a]=1;
   if(dist[a]===steps)continue;
   for(const b of x.maze5.links[a])if(dist[b]===undefined){dist[b]=dist[a]+1;queue.push(b)}
 }
 x.vis=fog.reduce((n,v)=>n+Number(v>0),0)
}
function jySee5(x,k){
 x.pos=x.in=k;x.maze5.fog[k]=2;
 jyReveal5(x,k,1);x.visited=jyCount5(x)
}
function jyLink5(z,a,b){
 if(a<0||b<0||!JY_CROSS5[a].includes(b)||z.links[a].includes(b))return false;
 for(const [i,k] of [[a,b],[b,a]]){
   z.links[i].push(k);z.links[i].sort((u,v)=>JY_CROSS5[i].indexOf(u)-JY_CROSS5[i].indexOf(v))
 }
 return true
}
function jyMakeMaze5(g,x,n){
 const N=JY_GRID5.length,ids=JY_GRID5.map((_,i)=>i),f=JY_FAULTS5[n];
 const z=x.maze5={n,links:ids.map(()=>[]),fog:ids.map(()=>0),goals:[],events:{},turns:0,claimed:[],extra:0};
 const mix=v=>jyShuffle5(g,v),coord=(d,r)=>jyIndex5(JY_DIRS5[d][0]*r,JY_DIRS5[d][1]*r);
 const [a,b]=mix([0,1,2,3]);
 const deep=g.pick(ids.filter(i=>jyDepth5(i)===7));
 z.goals=[coord(a,2),coord(b,3),deep];
 if(g.jyF)return jyShort8(g,x,z,f,a);
 const sets=[...ids],root=i=>{while(i!==sets[i])i=sets[i];return i};
 const union=(i,k)=>{
   const u=root(i),v=root(k);if(u===v)return false;
   sets[v]=u;return jyLink5(z,i,k)
 };
 // 先保留十字中轴和两名守卫的进路。深处独立接到网尾，避免终门挡住其他房间。
 for(let d=0;d<4;d++)for(let t=1;t<=3;t++)union(coord(d,t-1),coord(d,t));
 const pairs=ids.flatMap(i=>JY_CROSS5[i].filter(v=>v>i&&i!==deep&&v!==deep).map(v=>[i,v]));
 const spare=mix(pairs).filter(([i,k])=>!union(i,k));
 for(const [i,k] of mix(spare).slice(0,12+g.r(6)))jyLink5(z,i,k);
 union(deep,g.pick(JY_CROSS5[deep].filter(i=>i>=0)));
 if(ids.some(i=>root(i)!==root(0)))throw Error('是非境道路断开');
 const rm=ids.map(()=>undefined);rm[0]=null;
 z.goals.forEach((i,r)=>rm[i]=r);
 mix(['coin5','trade5','jyTale','scheme5']).forEach((r,i)=>rm[1+i]=r);
 const free=()=>mix(ids.filter(i=>rm[i]===undefined));
 const side=free().filter(i=>jyDepth5(i)>=4&&z.links[i].length<3);
 const risk=free().filter(i=>jyDepth5(i)>=4);
 // 三道原守关线保持编号。额外裂隙以各自的原型编队出战，不抢占终局和信物。
 const extras=mix(f.groups).sort((a,b)=>Number(b.some(k=>JY_FOES5[jyKey5(k)].leader5))-Number(a.some(k=>JY_FOES5[jyKey5(k)].leader5)));
 for(const group of extras){
   const i=[...side,...risk,...free()].find(i=>rm[i]===undefined);
   rm[i]=x.fl.length;x.fl.push(group.map(jyKey5))
 }
 const slots=free();
 for(const [key,count] of Object.entries({jyTale:1,doubt5:3,scheme5:3,trade5:3,coin5:5,chest:4,trap:4,pool:4,camp:2,lamp5:3})){
   for(let i=0;i<count;i++)rm[slots.pop()]=key
 }
 for(const i of slots)rm[i]='pass5';
 const events=mix(g.events.filter(e=>['jyGuide','jyHungry','jyPath','jyLiang','jyBreeze'].includes(e.id)).map(e=>e.id));
 rm.forEach((v,i)=>{if(v==='doubt5')z.events[i]=events.pop()||'jyIncense'});
 x.rm0=rm;x.rm=[...rm];x.walk=0;z.initial=z.links.map(v=>[...v]);jySee5(x,0)
}
/* 三步树洞。守卫、守卫、深处连成一条直线，三步恰好打穿。
 * 其余三个方向是志异、拾遗与易与（或筹谋），两三步内都是有收获的房间。每洞只能取一条路线。 */
function jyShort8(g,x,z,f,a){
 const ids=JY_GRID5.map((_,i)=>i),mix=v=>jyShuffle5(g,v),coord=(d,r)=>jyIndex5(JY_DIRS5[d][0]*r,JY_DIRS5[d][1]*r);
 z.once=1;z.goals=[1,2,3].map(r=>coord(a,r));
 const deep=z.goals[2],sets=[...ids],root=i=>{while(i!==sets[i])i=sets[i];return i};
 const union=(i,k)=>{const u=root(i),v=root(k);if(u===v)return false;sets[v]=u;return jyLink5(z,i,k)};
 for(let d=0;d<4;d++)for(let t=1;t<=3;t++)union(coord(d,t-1),coord(d,t));
 // 深处只连第二处守卫。其余道路先接通，再在近处多开几道门，让三步有得选。
 const pairs=ids.flatMap(i=>JY_CROSS5[i].filter(v=>v>i&&i!==deep&&v!==deep).map(v=>[i,v]));
 const spare=mix(pairs).filter(([i,k])=>!union(i,k)),near=([i,k])=>jyDepth5(i)<=3&&jyDepth5(k)<=3;
 for(const [i,k] of spare.filter(near).slice(0,9))jyLink5(z,i,k);
 for(const [i,k] of spare.filter(v=>!near(v)).slice(0,8+g.r(5)))jyLink5(z,i,k);
 if(ids.some(i=>root(i)!==root(0)))throw Error('是非境道路断开');
 const rm=ids.map(()=>undefined);rm[0]=null;z.goals.forEach((i,r)=>rm[i]=r);
 const doors=mix(['jyTale','coin5',g.pick(['trade5','scheme5'])]);
 for(const i of JY_CROSS5[0])if(rm[i]===undefined)rm[i]=doors.pop();
 const extras=mix(f.groups).sort((a,b)=>Number(b.some(k=>JY_FOES5[jyKey5(k)].leader5))-Number(a.some(k=>JY_FOES5[jyKey5(k)].leader5)));
 const camp=(i,group)=>{rm[i]=x.fl.length;x.fl.push(group.map(jyKey5))};
 const fill=(slots,list)=>{for(const [key,n] of Object.entries(list))for(let i=0;i<n&&slots.length;i++)rm[slots.pop()]=key;return slots};
 const inner=mix(ids.filter(i=>rm[i]===undefined&&jyDepth5(i)<=3)),outer=mix(ids.filter(i=>rm[i]===undefined&&jyDepth5(i)>3));
 for(let i=0;i<2;i++)camp(inner.pop(),extras.pop());
 for(const i of fill(inner,{coin5:3,chest:3,doubt5:3,trade5:2,scheme5:2,lamp5:1,camp:1,pool:1}))rm[i]='pass5';
 for(const group of extras)camp(outer.pop(),group);
 for(const i of fill(outer,{coin5:4,chest:4,doubt5:2,scheme5:2,trade5:2,trap:4,pool:4,camp:2,lamp5:2}))rm[i]='pass5';
 const events=mix(g.events.filter(e=>['jyGuide','jyHungry','jyPath','jyLiang','jyBreeze'].includes(e.id)).map(e=>e.id));
 rm.forEach((v,i)=>{if(v==='doubt5')z.events[i]=events.pop()||'jyIncense'});
 x.rm0=rm;x.rm=[...rm];x.walk=0;z.initial=z.links.map(v=>[...v]);jySee5(x,0)
}
function jyClear5(x){
 // 信标重置道路和守军。已领取的通宝及筹谋不可重复结算。
 const z=x.maze5;z.fog.fill(0);z.links=z.initial.map(v=>[...v]);z.turns=0;
 for(const i of z.claimed)x.rm[i]=null;
 jySee5(x,0)
}
// Dijkstra：一条边就是一步。人工导航只允许穿过已清理格；自动推演绕开非必要恶敌。
function jyWay5(x,target,bot=false,from=x.pos){
 const z=x.maze5,dist=z.links.map(()=>Infinity),used=new Set(),prev=[];dist[from]=0;
 for(let n=0;n<dist.length;n++){
   let v=-1;for(let i=0;i<dist.length;i++)if(!used.has(i)&&dist[i]<Infinity&&(v<0||dist[i]<dist[v]))v=i;
   if(v<0)break;used.add(v);
   if(v===target||(typeof target==='function'&&target(v))){
     const path=[];for(let a=v;a!==from;a=prev[a])path.unshift(a);return path
   }
   if(v!==from&&!bot&&x.rm[v]!==null)continue;
   for(const i of jyLinks5(x,v)){
     const r=x.rm[i],cost=bot?(typeof r==='number'&&r>2?18:r==='trap'?6:r==='chest'?3:1):1;
     if(dist[v]+cost<dist[i]){dist[i]=dist[v]+cost;prev[i]=v}
   }
 }
 return []
}
function jyNext5(x){
 if(!x.rm.includes(2))return null;
 const z=x.maze5;
 const want=i=>x.rm[i]===0||x.rm[i]===1;
 const destination=jyGuards5(x)?want:z.goals[2];
 return jyWay5(x,destination,true)[0]??null
}
function jyScout5(x){
 const z=x.maze5;
 // 只有已探明道路能用于手动引导，未见目标只提供坐标。
 if(!jyGuards5(x))return z.goals[2];
 return z.goals.filter(i=>x.rm[i]===0||x.rm[i]===1).sort((a,b)=>jyWay5(x,a,true).length-jyWay5(x,b,true).length)[0]
}

Object.assign(Game.prototype,{
 jyHash5(a,s){
   s('jy_maze5');
   for(const i of this.map.dens){
     const x=this.map.cells[i].x;if(!x?.maze5)continue;
     a(i);s(JSON.stringify(x.maze5));s(JSON.stringify(x.rm));a(x.retry12?1:0);s((x.loreChest||[]).join())
   }
   for(const q of this.map.cells){
     const v=q.x;if(!v?.jx5&&!v?.fixed5&&!v?.dayFoes)continue;
     a(q.i);a(v.jx5);a(v.fixed5);s((v.dayFoes||[]).join())
   }
   const B=this.B;
   if(B?.j5){
     s(JSON.stringify(B.j5));
     for(const u of [...B.team,...B.foes]){
       s(JSON.stringify(u.j5||{}));a(u.polarity);a(u.def);a(u.res);a(u.sp);a(u.sh);
       a(Math.round((u.shift||0)*1000));a(u.it?.tg?.m?.i??-1);a(u.it?.other?.m?.i??-1);
       s(u.it?.k||'');s(u.it?.tag5||'');a(u.hit5);a(u.imm);a(u.fell);a(u.jyFlipped)
     }
   }
 },
 jyEnter5(x){
   if(this.jy6)jyLight6(this,x.maze5);
   const b=this.sx.jy.box5;
   if(b.light){
     jyReveal5(x,x.pos,Math.min(6,1+b.light));b.light=0
   }
   if(x.maze5.once)jyReveal5(x,x.pos,2);
   if(this.jyHeld5('S_7'))this.jyPass5(x,x.pos)
 },
 // 没打穿就离开的树洞随即合拢。对应的平息委托一并撤销，不算违约。
 async jyShut8(q,x){
   q.x=null;this.sx.jy.shut8=(this.sx.jy.shut8||0)+1;
   const i=this.quests.findIndex(j=>j.k==='calm'&&j.cell===q.i);
   if(i>=0)this.quests.splice(i,1);
   this.fresh();await this.ev('jyShut8',{x,cell:q.i,quest:i>=0,see:1})
 },
 jyPass5(x,k){
   const z=x.maze5;
   if(k===z.goals[2])return;
   for(const d of [0,2]){
     const i=JY_CROSS5[k][d];if(i>=0&&i!==z.goals[2]&&jyLink5(z,i,k))z.extra++
   }
   jyReveal5(x,k,1)
 },
 async jyRoom5(m,q,x,r,who,b){
   const z=x.maze5,k=x.in;
   if(r==='coin5'||r==='trade5')await this.jyFind5(b,r==='coin5'?'拾遗':'易与',jyDepth5(k)>=5);
   else if(r==='scheme5')await this.jyScheme5(b);
   else if(r==='doubt5')await this.event(b,this.events.find(e=>e.id===z.events[k]),1);
   else if(r==='lamp5'){
     jyReveal5(x,k,3);
     if(this.jy6&&!z.claimed.includes(k)){
       jyFeed6(z,jyFuel8(z));await this.ev('jyPurse5',{m:b,text:'引光 · 烛火 +'+jyFuel8(z)+'　已探明三步内的门路'})
     }
   }
   else if(r==='camp'&&this.jyA5('R_01')){
     const c=await this.ask(b,'jyChoice',{kind:'camp5',title:'安全的角落 · 庆丰收',body:'停步整备。可照常休整，或换取通宝。',choices:['全队休整','查看通宝']});
     if(c===1)await this.jyFind5(b,'拾遗',true);else await this.room(m,q,x,r,who,b)
   }else if(r!=='pass5'&&!await this.room(m,q,x,r,who,b))return false;
   if(!z.claimed.includes(k)){
     if(r!=='trap')z.claimed.push(k);
     await this.jyStep5(b,x,r);
     if(this.jyL)await this.jySettleL(b,q,x)
   }
   return true
 },
 async jyDenAction5(b,x,a){
   if(!a||typeof a!=='object')return false;
   if(a.act==='elmL'&&this.jyL){await this.jyRelayL(b,x);return true}
   if(a.act==='coin'){
     if(this.jyCanCast(b))await this.jyCoin(b);
     return true
   }
   if(a.act==='reshape5'){
     const v=this.sx.jy.box5,slot=a.slot;
     if(typeof slot!=='string'||!['trade5','lamp5','coin5','choose'].includes(slot)||!(v.changes[slot]>0))return true;
     const i=a.cell;
     if(!Number.isInteger(i)||!jyLinks5(x).includes(i)||!x.rm[i]||typeof x.rm[i]!=='string'||x.rm[i]==='jyTale')return true;
     const next=slot==='choose'?this.pick(['coin5','lamp5','trade5','scheme5','pool'].filter(t=>x.rm[i]!==t)):slot;
     if(x.rm[i]!==next){
       x.rm[i]=x.rm0[i]=next;v.changes[slot]--;x.maze5.turns++;
       await this.ev('jyPurse5',{m:b,text:jyCoord5(i)+' · '+jyNode5(x,i)[0]})
     }
     return true
   }
   return false
 }
});
