/* 作品是纯数据。编译后交给原版 Game.run，客户端和房间服务共用同一组规则。 */
const WorkshopRules=(()=>{
 const schema=1, clone=x=>JSON.parse(JSON.stringify(x)), own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
 const capacity=32768,side=512;
 const terrain={grass:'草地',forest:'森林',rock:'岩原',snow:'雪原',ice:'冰棱',dark:'暗域',sand:'荒漠',mt:'山脊',water:'海洋 · 挖空'};
 const nations={auto:'随地貌',...Object.fromEntries(NAT.filter(n=>n.k===1).map(n=>[n.id,n.cn])),garden:'炎国 · 界园'};
 const props={town:'城镇',port:'港城',islet:'海岛补给点',village:'村落',wharf:'码头',bridge:'桥梁',den:'多层地牢',cave:'海蚀洞',camp:'营地',supply:'补给营',cache:'宝箱',altar:'圣所',tower:'信标',stop:'风景地',foe:'敌群',elite:'精英',boss:'首领',gate:'据点',event:'奇遇',bog:'毒沼',icehole:'薄冰',lava:'熔岩',whirl:'漩涡',reef:'暗礁',hero:'英雄像',cult:'祭坛',ball:'热气球',haunt:'祸源',night:'夜市',fair:'集市'};
 Object.assign(props,Object.fromEntries(Object.entries(ATLAS9).map(([k,v])=>[k,v.n])));
 const effects={none:'继续探索',item:'获得物资',gear:'获得装备',coin:'获得源石锭',heal:'回复生命',hurt:'受到伤害',san:'恢复理智',fight:'遭遇敌群',open:'揭示通路',flag:'记下线索',weather:'改变天气',next:'进入下一幕',win:'达成结局',lost:'失败结局'};
 const triggers={cell:'抵达地块',round:'指定回合',battle:'战斗胜利',item:'持有物资',flag:'记下线索后',manual:'手动触发'};
 const goals={visit:'抵达目标',kill:'击败指定敌群',collect:'取得物资',hold:'坚持回合',flag:'找齐线索',event:'完成奇遇',escort:'护送至终点'};
 const weather={sun:'晴朗',rain:'降雨',fog:'浓雾',night:'夜幕',day:'白昼'};
 const themes={random:'自然大陆',water:'海峡群岛',ridge:'山脉水系',garden:'界园山水',grass:'草原',forest:'林海',sand:'荒漠',snow:'雪原',blank:'空白海域'};
 const mob=p=>['foe','elite','boss','gate'].includes(p);
 const foeKeys=Object.keys(FOES).filter(k=>FOES[k].id&&FOES[k].cn&&!FOES[k].sg&&!FOES[k].boss);
 const eventIds=EVENTS.map(v=>v.id);
 const items=Object.keys(ITEMS).filter(k=>ITEMS[k].n);
 const gear=Object.keys(GEAR).filter(k=>GEAR[k].n&&!k.includes('+')&&!GEAR[k].brk);
 const pick=(o,x,d)=>own(o,x)?x:d, val=(a,x,d)=>a.includes(x)?x:d;
 const t=(x,n=64)=>typeof x==='string'?x.replace(/[\u0000-\u0008\u000b-\u001f\u007f<>]/g,'').trim().slice(0,n):'';
 const int=(x,l,h,d=l)=>Number.isInteger(x)&&x>=l&&x<=h?x:d;
 function need(ok,msg){if(!ok)throw Error(msg)}
 function list(x,max){need(Array.isArray(x)&&x.length<=max,'作品列表无效或超出容量');return x}
 const bounded=(x,n)=>int(x,0,n-1,-1);
 function effect(z={},n=0){
  const k=pick(effects,z.k,'none'),a={k,q:int(z.q,1,99,1),text:t(z.text,240),to:t(z.to,22)};
  a.key=k==='item'?val(items,z.key,'med'):k==='gear'?val(gear,z.key,gear[0]):k==='fight'?val(foeKeys,z.key,'slime'):k==='weather'?pick(weather,z.key,'rain'):k==='open'?bounded(z.key,n):t(z.key,22);
  return a
 }
 function choice(o={},n=0){return {name:t(o.name,64)||'继续',attr:pick(AT,o.attr,''),dice:int(o.dice,1,6,3),need:int(o.need,1,6,2),ok:effect(o.ok,n),no:effect(o.no,n)}}
 function card(e,n){return {id:t(e.id,22),at:bounded(e.at,n),title:t(e.title,40)||'野外调查',story:t(e.story,640),private:t(e.private,480),when:pick(triggers,e.when,'cell'),param:t(e.param,40),who:val(['lead','vote'],e.who,'lead'),choices:list(e.choices,5).map(o=>choice(o,n))}}
 function clean(src){
  need(src&&src.schema===schema,'不支持该作品格式');
  if(src.official)return campaign(src.official,src.hard);
  const out={schema,title:t(src.title,36),author:t(src.author,16)||'匿名制图员',desc:t(src.desc,240),kind:val(['探索','剧情','战斗','解谜','生存'],src.kind,'探索'),hard:int(src.hard,0,2,0),copy:src.copy===true,fog:src.fog!==false,source:t(src.source,32),chapters:[]};
  for(const c of list(src.chapters,12)){
   let w=int(c.w,3,side,0),h=int(c.h,3,side,0),n=w*h;
   need(n&&list(c.cells,capacity).length===n,'单边 3 至 512 格，单幕最多 32768 格');
   const base=own(campaigns,c.base)?c.base:'',refs=new Set();
   const ref=v=>{
    const o=base&&origin(c,v);
    if(!o||refs.has(o.i))return base&&v.blank&&v.b==='water'&&!v.p&&!v.road?{blank:true}:{};
    refs.add(o.i);return {ref:o.i,cut:!!v.cut,blocked:!o.go&&basePass(v,o)}
   };
   out.chapters.push({base,name:t(c.name,36),intro:t(c.intro,520),notes:t(c.notes,800),w,h,start:bounded(c.start,n),end:bounded(c.end,n),weather:pick(weather,c.weather,'sun'),
    cells:c.cells.map(q=>({...ref(q),nat:pick(nations,q.nat,'auto'),name:t(q.name,28),size:int(q.size,3,8,5),asset:allCards.some(e=>e.id===q.asset)?q.asset:'',altar:pick(ALTAR,q.altar,''),b:pick(terrain,q.b,'grass'),l:int(q.l,0,4),p:pick(props,q.p,''),road:!!q.road,hide:!!q.hide,foes:list(q.foes||[],4).map(k=>pick(allFoes,k,'slime'))})),
    events:list(c.events,64).map(e=>card(e,n)),
    goals:list(c.goals,16).map(a=>({k:pick(goals,a.k,'visit'),at:bounded(a.at,n),key:t(a.key,44),n:int(a.n,1,99,1),label:t(a.label,50)}))})
  }
  need(out.chapters.length,'请至少保留一幕');return out
 }
 function around(c,i){const x=i%c.w,y=Math.floor(i/c.w),s=y%2,r=[];
  for(const [a,b] of [[1,0],[-1,0],[s-1,-1],[s,-1],[s-1,1],[s,1]])if(x+a>=0&&x+a<c.w&&y+b>=0&&y+b<c.h)r.push(i+b*c.w+a);return r}
 const pass=q=>!!q&&(!q.blocked&&!['mt','water'].includes(q.b)||q.p==='bridge'||q.road);
 const water=q=>q.b==='water'&&!pass(q),sail=q=>water(q)&&!q.blank;
 const portAt=(c,i)=>['town','port','wharf'].includes(c.cells[i].p)&&around(c,i).some(j=>sail(c.cells[j])||c.cells[i].p!=='wharf'&&around(c,j).some(k=>sail(c.cells[k])));
 function reachable(c){
  const todo=[c.start],set=new Set(todo);
  for(let h=0;h<todo.length;h++){
   const i=todo[h],q=c.cells[i],border=around(c,i),ship=portAt(c,i);
   if(ship&&q.p!=='wharf')for(const j of border.slice())border.push(...around(c,j));
   for(const j of border)if(!set.has(j)&&(pass(c.cells[j])&&around(c,i).includes(j)||sail(c.cells[j])&&(sail(q)||ship))){
    todo.push(j);set.add(j)
   }
  }
  return set
 }
 function issues(doc){
  if(doc.official)return [];
  const a=[];if(!doc.title)a.push({msg:'请给作品起名',ch:0,at:-1});
  doc.chapters.forEach((c,ch)=>{
   const add=(msg,at=-1)=>a.push({msg,ch,at}),ids=new Set(c.events.map(e=>e.id));
   if(!pass(c.cells[c.start])||mob(c.cells[c.start]?.p))add('起点需要能安全落脚',c.start);
   const r=c.start>=0?reachable(c):new Map;
   if(!r.has(c.end)||!pass(c.cells[c.end]))add('无法抵达终点，试着铺路或搭桥',c.end);
   if(c.start===c.end)add('起点与终点需要分开',c.end);
   if(c.cells.filter(q=>['town','port'].includes(q.p)).length>180)add('每幕最多设 180 座铁路城镇');
   if(ids.size!==c.events.length||ids.has(''))add('事件编号重复或缺失');
   c.cells.forEach((q,i)=>{
    if(q.p==='event'&&!q.asset&&!c.events.some(e=>e.at===i&&e.when==='cell'))add('奇遇未关联事件',i);
    if(['port','wharf'].includes(q.p)&&!portAt(c,i))add('港口需靠近可航行的海面',i);
    if(mob(q.p)&&!q.foes.length)add('敌群还没有成员',i);
    if(['town','port','village','wharf','den','altar','ball','haunt','night','fair'].includes(q.p)&&water(q))add('陆上建筑请放在陆地',i);
    if(['islet','whirl','reef','cave','watch9','fish9'].includes(q.p)&&!water(q))add('水上地点请放在海面',i);
    if(q.p&&q.p!=='bridge'&&!r.has(i))add('地标无法到达',i)
   });
   for(const g of c.goals){
    if(['visit','escort','kill'].includes(g.k)&&!r.has(g.at))add('任务地点无法到达',g.at);
    if(g.k==='kill'&&!mob(c.cells[g.at]?.p))add('任务目标需要一个敌群',g.at);
    if(g.k==='event'&&!ids.has(g.key))add('任务关联的奇遇已不存在');
    if(g.k==='collect'&&!items.includes(g.key))add('请选择任务物资');
    if(g.k==='flag'&&(!g.key||!c.events.some(e=>e.choices.some(o=>[o.ok,o.no].some(z=>z.k==='flag'&&z.key===g.key)))))add('任务缺少对应的线索')
   }
   for(const e of c.events){
    const warn=m=>add(e.title+' · '+m,e.at);
    if(!/^[a-zA-Z0-9_-]+$/.test(e.id))warn('事件编号无效');
    if(!e.choices.length)warn('至少添加一个选项');
    if(e.when==='cell'&&!r.has(e.at))warn('触发地点不可达');
    if(['round','battle'].includes(e.when)&&(!Number.isInteger(Number(e.param))||!(Number(e.param)>0)))warn('需要填写正整数');
    if(e.when==='item'&&!items.includes(e.param))warn('物资无效');
    if(e.when==='flag'&&!e.param)warn('缺少线索名');
    for(const o of e.choices){
     if(o.attr&&o.need>o.dice)warn('所需命中超过检定格数');
     for(const z of [o.ok,...(o.attr?[o.no]:[])]){
      if(z.to&&!ids.has(z.to))warn('下一张事件牌已不存在');
      if(z.k==='open'&&z.key<0)warn('需要选择通路');
      if(z.k==='flag'&&!z.key)warn('需要填写线索名');
     }
    }
   }
  });return a
 }
 function verify(x){const a=clean(x),err=issues(a);need(!err.length,err[0]?.msg);return a}
 function fresh(i,id){return card({at:i,id,title:'新的奇遇',story:'你听见远处传来动静。',choices:[{name:'靠近调查',attr:'awr',ok:{k:'item',key:'med'},no:{k:'fight',key:'slime'}},{name:'谨慎绕开'}]},capacity)}
 function resize(c,w,h,dx=0,dy=0){
  need(Number.isInteger(w)&&Number.isInteger(h)&&Math.min(w,h)>=3&&Math.max(w,h)<=side&&w*h<=capacity,'单边 3 至 512 格，单幕最多 32768 格');
  const offset=i=>{if(i<0)return -1;const x=i%c.w+dx+((dy&1)&&((i/c.w|0)&1)?1:0),y=(i/c.w|0)+dy;return x>=0&&x<w&&y>=0&&y<h?x+y*w:-1};
  const cells=Array.from({length:w*h},()=>({b:'water',l:0,p:'',road:false,hide:false,foes:[],nat:'auto'}));
  c.cells.forEach((q,i)=>{const j=offset(i);if(j>=0)cells[j]=q});
  for(const e of c.events){e.at=offset(e.at);for(const o of e.choices)for(const z of [o.ok,o.no])if(z.k==='open')z.key=offset(z.key)}
  for(const a of c.goals)a.at=offset(a.at);
  Object.assign(c,{start:offset(c.start),end:offset(c.end),w,h,cells})
 }
 function template(type='random',w=32,seed=171,h=w){
  need(Math.min(w,h)>=3&&Math.max(w,h)<=side&&w*h<=capacity,'地图尺寸超出范围');
  const R=rng(seed),mid=h>>1,pad=Math.min(Math.floor(w*.13),w>>2),start=mid*w+pad,end=mid*w+w-pad-1;
  const noise=(x,y,f)=>{
   x*=f;y*=f;const a=Math.floor(x),b=Math.floor(y),v=(i,j)=>hsh((a+i)*131+b+j,seed%9981),lerp=(l,r,k)=>l+(r-l)*k*k*(3-2*k);
   return lerp(lerp(v(0,0),v(1,0),x-a),lerp(v(0,1),v(1,1),x-a),y-b)
  };
  const cells=Array.from({length:w*h},(_,i)=>{
   const r=i/w|0,x=i%w,X=(x+.5)/w,Y=(r+.5)/h,a=noise(X,Y,5),n=noise(X,Y,12),f=noise(X,Y,23),v=a*.52+n*.31+f*.17;
   const d=(X-.5)**2+(Y-.5)**2,sea=type==='blank'||d>.085+v*.285||type==='water'&&v<.505;
   const river=(type==='ridge'||type==='garden')&&Math.abs(X-.45-.095*sin_(Y*10+seed)-.04*sin_(Y*26))<Math.max(.018,.57/w);
   let b=sea||river?'water':v>(type==='ridge'?.56:.697)?'mt':n>.74?'rock':f>.61?'forest':type==='random'||type==='ridge'?Y<.24?'snow':Y>.78?'sand':a<.19?'dark':'grass':type==='garden'||type==='water'?'grass':type;
   const road=r===mid&&i>=start&&i<=end;
   if(road)b=['snow','sand'].includes(type)?type:'grass';
   const nat=type==='garden'?'garden':type==='water'?'iberia':type==='sand'?'rim':type==='snow'?'sami':type==='forest'?'leithanien':type==='random'||type==='ridge'?Y<.24?'sami':Y>.78?'sargon':X<.33?'victoria':X>.69?'yan':a<.23?'kazdel':'leithanien':'auto';
   return {b,nat,l:b==='water'||road?0:b==='mt'?4:Math.max(0,Math.floor(v*5-1)),road:road&&type!=='blank',p:'',foes:[],hide:false}
  });
  if(type!=='blank'){
   cells[start].p='town';cells[end].p='town';
   if(end-start>3)cells[start+2].p='camp';
   if(end-start>4)Object.assign(cells[end-2],{p:'foe',foes:['slime','slime']});
   if(w>=15)for(const [j,p] of ['cache','altar','den','bog','village','hero'].entries()){
    const q=cells[start+(j%3)*2+1+(j<3?w:-w)];if(q)Object.assign(q,{p,b:j<3?'grass':'forest'})
   }
  }
  return {schema,title:'未命名远征',author:'制图员',desc:'',kind:'探索',hard:0,copy:false,fog:true,chapters:[{name:'出发',intro:'',notes:'',w,h,start,end,weather:'sun',cells,events:[],goals:[]}]}
 }
 function samples(){
  const a=template('sand',24,758,16);
  Object.assign(a,{title:'矿镇最后的信号',author:'远征行动组',kind:'剧情',copy:true,desc:'一封没有署名的求援电报，来自雷姆必拓一座废弃的矿镇。沿废轨寻找信号源。'});
  let c=a.chapters[0],i=c.start+1,e=fresh(i,'cellar');
  c.name='废轨回音';c.intro='斜阳照在废弃的路牌上。沿着旧轨道向东，信号最强的地方是那座地窖。';c.notes='调查地窖后可以揭开北侧山脊，指引队员寻找发信人。';
  c.cells[i].p='event';c.cells[c.end].p='tower';Object.assign(c.cells[c.start+c.w*2],{b:'grass',p:'town',road:true});
  Object.assign(c.cells[c.start+c.w],{b:'grass',road:true});
  Object.assign(c.cells[c.start-1],{b:'rock',p:'foe',foes:['slime'],road:false,nat:'rim'});
  Object.assign(c.cells[c.start-c.w-1],{b:'water',p:'',road:false});
  Object.assign(c.cells[c.start-c.w-2],{b:'water',p:'cave',road:false});
  const src=EVENTS.find(e=>e.id==='mine_cellar');
  e.title=src.t;e.story=src.d;e.who='vote';e.private='注意铁链的响声。只有主持人能读到这行字。';
  e.choices=src.o.map(o=>choice({name:o.n,attr:o.s,dice:o.c,need:o.need,ok:{text:o.okt,k:o.ok.item?'item':'coin',key:o.ok.item,q:o.ok.coin,to:'answer'},no:{text:o.not,k:o.no.fight?'fight':'hurt',key:'slime',q:5,to:'answer'}}));
  const f=fresh(-1,'answer');Object.assign(f,{title:'最后的电文',when:'manual',story:'终端滚出一行字。「接收站还亮着。沿轨道走，别回头。」',choices:[choice({name:'收好记录，前往东侧信标',ok:{k:'flag',key:'电文'}})]});
  c.events=[e,f];c.goals=[{k:'event',key:'cellar',label:'调查紧锁的地窖'}];
  const b=template('snow',9);Object.assign(b,{title:'雪线接力',author:a.author,desc:'在风雪封路前穿过两处哨站，重新接通前线通讯。',kind:'战斗',copy:true});
  b.chapters[0].name='第一哨站';b.chapters.push(template('forest',11,92).chapters[0]);
  const d=b.chapters[1];d.name='林间信标';d.cells[d.end].p='tower';d.goals=[{k:'kill',at:d.end-2,label:'清除信标前的源石虫'}];
  const h=template('water',13);Object.assign(h,{title:'雾港的引航灯',author:a.author,desc:'补给线在浓雾中中断。穿过岛链，找到港口。',kind:'探索',copy:true});
  const j=h.chapters[0];j.name='雾港';j.weather='fog';j.cells[j.end].p='town';
  for(const k of [4,5,8])Object.assign(j.cells[j.start+k],{b:'water',p:'bridge',foes:[]});
  return [a,b,h].map(verify)
 }

 const modes={solo:'单人远征',coop:'联机远征',guided:'预设带团',free:'自由主持'};
 const units=['typhon','hsguma','heidi'];
 const flags=['crew17','vote17','near16','thief16','relief17','supply20','support21','pyro22','comfort23','balance24','brew25','tale26'];
 // 六人房与联机大厅同一套规则（six29）。不补电脑的房间开局后按实到人数收成 4–6 席。独立主持席永远排在玩家席之后。
 const partyLimit=(mode,n)=>[4,5,6].includes(n)&&['coop','guided','free'].includes(mode)?n:3;
 const px=(i,limit)=>int(i,0,limit-1,-1);
 // 官方房只保存地图标识。地理、随机表、主线及战斗始终由原版 Game 构造。
 const campaigns={terra:{title:'泰拉大陆',name:'北线失联',desc:'从罗德岛本舰出发，循三枚谐振簧片的信号前往原初之地。'},jieyuan:{title:'炎国·界园',name:'闭园镇抚',desc:'沿红木栈道踏入五峰六筑，投三钱、渡是非境，与易和梁试阵。'}};
 function campaign(id,hard=1){
  need(own(campaigns,id),'请选择官方战役');
  const {title,name,desc}=campaigns[id],jy=id==='jieyuan';
  return {schema,official:id,title,desc,author:'官方战役',kind:'剧情',hard:int(hard,0,2,1),fog:true,copy:true,
   chapters:[{name,intro:desc,w:jy?LAND_JIEYUAN.cols:COLS,h:jy?LAND_JIEYUAN.rows:ROWS,notes:'',goals:[],events:[],cells:[]}]}
 }
 const nativeFlags=id=>id==='jieyuan'?[...flags,'map_jieyuan','jy_actors2','jy_ends3','jy_maze5','jy_liuer','jy_gates6','jy_tough7','jy_foe8']:[...flags];
 function deck(g){
  return eventsFor(g.mapId).filter(e=>e.o?.length&&(!e.tag||g.un.includes(e.tag)))
 }
 function roster(g){
  return Object.keys(g.official?g.enemies:g.c.base==='jieyuan'?JY_FOES2:FOES).filter(k=>g.enemies[k].cn&&g.enemies[k].id&&!['jyLiang','jySlip'].includes(k))
 }
 // 单独的投放首领也可启用原版首领机制，但只有主线终点的首领能结束战役。
 function enemyPiece(g,key,rank='foe'){
  need(roster(g).includes(key),'请选择本图敌人');
  const e=g.enemies[key],boss=rank==='boss'||e.boss||key==='jyYi',elite=boss||rank==='elite'||e.elite;
  return {t:boss?'boss':'foe',n:e.cn,foes:key==='jyYi'?['jyYi','jyLiang','jyLiang']:rank==='pack'&&!boss?[key,key]:[key],elite:+!!elite,wsSpawn:1}
 }
 function improv(g,d){
  const title=t(d?.title,40),story=t(d?.story,480);
  need(title&&story,'请填写奇遇名和正文');
  const mk=(name,key,text)=>choice({name,attr:key,dice:3,need:2,ok:{text:t(text,140)||'调查完成'},no:{text:t(d.fail,140)||'检定未通过'}});
  const choices=[mk(t(d.pick,42)||'上前调查',d.attr,d.ok)];
  if(t(d.other,42))choices.push(mk(t(d.other,42),'',d.after));
  const e=eventCard({id:'live'+(++g.cardNo),title,story,choices,who:d.vote?'vote':'lead'});
  g.wsEvents.push(e);return e
 }
 // 二创使用独立、可序列化的底图。原生地图的稀疏编号与编辑器的行列编号不是同一套索引。
 const allFoes={...FOES,...JY_FOES2};
 const allCards=[...EVENTS,...EVENTS_JIEYUAN.filter(e=>!eventIds.includes(e.id))];
 const baseTerrain=q=>q.sea?'water':q.b;
 const baseStyle=(id,q)=>id==='jieyuan'?'garden':pick(nations,q.of,'auto');
 const basePass=(q,o)=>!!o&&q.b===baseTerrain(o)&&q.p!=='bridge'&&!q.road&&q.l===(o.hill?2:0);
 function paper(id){
  const d=campaign(id),c=d.chapters[0],jy=id==='jieyuan',w=c.w;
  const g=new Game({...setup({seed:12315}),un:nativeFlags(id),me:0,ui:{}});
  const loc=i=>{const q=g.map.cells[i];return q.r*w+q.c};
  const cells=Array.from({length:w*c.h},()=>({blank:true,b:'water',nat:'auto',l:0,p:'',foes:[],hide:false,road:false}));
  for(const q of g.map.cells){
   const x=q.x||{},m=loc(q.i);
   const p=x.t==='town'?(g.land.port.has(q.i)?'port':'town'):x.t==='village'?(x.wharf?'wharf':x.island?'islet':'village'):
    x.t==='foe'?x.elite?'elite':'foe':x.t==='chest'?'cache':x.t==='sight'||x.t==='lost'?'stop':x.t==='camp'?x.supply?'supply':'camp':
    x.t==='trap'?x.k==='ice'?'icehole':x.k:x.t==='den'&&x.cave?'cave':pick(props,x.t,'');
   const v=cells[m];
   delete v.blank;Object.assign(v,{ref:q.i,blocked:!g.land.cells[q.i].go,b:baseTerrain(q),nat:baseStyle(id,q),l:q.hill?2:0,p,foes:[...(x.foes||[])],name:x.n||q.pl?.n||(x.signal11?'求救信标':''),size:x.w||5,altar:x.k,asset:x.e});
   if(q.i===g.map.boss)v.name=jy?'见字祠':'原初之地'
  }
  Object.assign(c,{base:id,weather:'sun',cells,start:loc(g.map.start),end:loc(g.map.boss)});
  delete d.official;d.author='';d.title+=' · 改编';d.desc='基于'+campaigns[id].title+'的地理与交通网改编。';d.fog=true;
  return d
 }
 function origin(c,q){
  return c.base&&Number.isInteger(q.ref)?landFor(c.base).cells[q.ref]:null
 }
 // 保留官方线路端点和经过的栈道。扩边后从地块引用重新定位，避免把跨海铁路改成陆桥。
 function lines(c,C){
  const paths=[];if(!c.base)return paths;
  const ref=new Map();
  c.cells.forEach((v,i)=>{if(Number.isInteger(v.ref))ref.set(v.ref,i)});
  const l=landFor(c.base);
  for(const [a,b,d] of l.rail){
   const x=ref.get(a),y=ref.get(b);
   if(C[x]?.x?.t!=='town'||C[y]?.x?.t!=='town')continue;
   const line=l.paths?.find(v=>v.a===a&&v.b===b);
   const p=(line?.p||[a,b]).map(i=>ref.get(i));
   if(p.some(i=>i==null||!C[i].go||c.cells[i].cut))continue;
   const mode=line?.cable?'cable':line?'deck':'train';
   if(mode==='deck')for(const i of p)C[i].deck=1;
   const rails={a:x,b:y,d,p,mode,cable:!!line?.cable};
   paths.push(rails)
  }
  return paths
 }

 function setup(opt){
  const mode=pick(modes,opt.mode,'solo'),limit=partyLimit(mode,opt.limit);
  const team=[...new Set([...(opt.team||[]).filter(k=>own(OPS,k)),...units,'mlyss','chen','cgbird'])].slice(0,limit);
  const seats=[...new Set((opt.seats||[0]).filter(i=>px(i,limit)>=0))].sort();
  need(seats.length,'等待队员加入');
  const all=mode==='solo'&&!!opt.all;
  return {team,seats,mode,limit,...(opt.ftkround===true?{ftkround:true}:{}),seed:int(opt.seed,1,2147483646,171),dm:['free','guided'].includes(mode)?opt.dual?0:limit:-1,dual:!!opt.dual,hard:int(opt.hard,0,2,1),all,hum:all?[0,1,2]:seats,host:seats[0],looks:team.map((k,i)=>lookOk(k,opt.looks?.[i])),un:[...flags],off:[]}
 }
 // 铁路须通过铺好的轨道连通。两站间保存实际线路，乘车时沿线路移动。
 function railway(c,C,towns,preview){
  const paths=lines(c,C),rail=[],railCells=new Map,way=new Map,net=new Map(towns.map(q=>[q.i,[]]));
  for(const {a,b,d,p} of paths){
   rail.push([a,b,d]);railCells.set(a+','+b,p);railCells.set(b+','+a,[...p].reverse());
   net.get(a).push([b,d]);net.get(b).push([a,d])
  }
  for(const {i:a} of towns){
   if(preview)break;
   const queue=[a],parent=new Map([[a,-1]]);
   for(let k=0;k<queue.length;k++)for(const j of C[queue[k]].nb){
    if(parent.has(j)||!C[j].go||!C[j].road&&!net.has(j))continue;
    parent.set(j,queue[k]);
    if(!net.has(j)){queue.push(j);continue}
    if(j<a||railCells.has(a+','+j)||!C[a].road&&!C[j].road&&queue[k]===a)continue;
    const p=[];for(let b=j;b!==-1;b=parent.get(b))p.push(b);p.reverse();
    rail.push([a,j,p.length-1]);paths.push({p});net.get(a).push([j,p.length-1]);net.get(j).push([a,p.length-1]);
    railCells.set(a+','+j,p);railCells.set(j+','+a,[...p].reverse())
   }
  }
  for(const {i:a} of towns){
   const d=new Map([[a,0]]),pv=new Map(),queue=[a];
   for(let k=0;k<queue.length;k++){const i=queue[k];for(const [j,l] of net.get(i))if(!(d.get(j)<=d.get(i)+l)){d.set(j,d.get(i)+l);pv.set(j,i);queue.push(j)}}
   way.set(a,{d,pv})
  }
  return {rail,paths,railCells,way}
 }
 function compile(c,preview=false){
  const {w:cols,h:rows}=c,start=c.start<0?0:c.start,boss=c.end<0?start:c.end,at=new Map(),towns=[],main=[],sea=[],port=new Map(),HE=[],INLAND=[],SHORE=[],SEAC=[];
  const C=c.cells.map((v,i)=>{
   const r=i/cols|0,col=i%cols,s=water(v),nat=v.nat==='garden'?'yan':v.nat&&v.nat!=='auto'?v.nat:({snow:'sami',ice:'sami',dark:'kazdel',sand:'sargon',forest:'leithanien',rock:'iberia'}[v.b]||'victoria');
   const z=NAT.findIndex(n=>n.id===nat),go=pass(v),b=s?'sea':v.b==='water'?'rock':v.b;
   at.set(r+','+col,i);
   const q={r,c:col,i,z:s?-1:z,k:s?9:1,b,b0:b,go,of:s?'sea':nat,mt:b==='mt',hill:v.l>1,road:v.road||v.p==='bridge',deck:v.p==='bridge',garden:v.nat==='garden',wsProp:v.p,art:v.asset,
    hh:s?0:v.p==='bridge'?.36:.76+.24*(v.l||0)+(b==='mt'?.32:0)+.15*hsh(i,12),nb:[],x:null,seen:false,dt:FAR,db:FAR};
   const raw=origin(c,v);
   if(!s&&raw&&basePass(v,raw)&&baseStyle(c.base,raw)===v.nat){
    q.origin=raw.i;q.hill=raw.hill;q.mt=raw.mt;
    if(c.base==='terra'){
     q.z=raw.z;q.k=raw.k;q.of=raw.of;delete q.hh
    }
   }
   // 官方底图跳过的内湖和界园外围只显示海面。作者重新涂海后才可航行。
   if(s){q.sea=FAR;q.sn=[];if(v.blank)q.wsBlank=true;else{sea.push(q);SEAC.push(i)}}else if(go)main.push(q);
   return q
  });
  const W={cells:C,start,boss,at,main,towns:[],dens:[],caves:[],haunts:[],heros:[],cults:[],balls:[],altars:[],lines:[],docks:[],clouds:[],islands:[],supplies:[],tut:{},bands:{SHORE,INLAND,SEAC}};
  for(const q of C){
   const i=q.i,v=c.cells[i],p=v.p,P=POOL[q.of]||POOL.yan;
   let coast=false;
   for(const j of around(c,i)){
    const o=C[j];if(q.wsBlank||o.wsBlank)continue;
    if(q.sea&&!o.sea)coast=true;
    if(!!o.sea===!!q.sea)q.nb.push(j);
    else if(q.go||o.go)(q.sn??=[]).push(j)
   }
   if(!q.sea)(q.nb.length===6?INLAND:SHORE).push(i);
   else if(c.base?coast:q.sn.length){q.sea=1;HE.push(i)}
   q.hd=hexd(q,C[start]);q.zone=Math.min(2,q.hd<=NEW1?0:q.hd<=NEW2?1:2);
   const n=t(v.name,28)||props[p],nat=q.sea?'iberia':q.of;
   if(p==='town'||p==='port'){
    const name=t(v.name,28)||(v.nat==='garden'?'园中驿':NAT[q.z]?.cn||'沿海')+(p==='port'?'港':'城')+' '+(towns.length+1);
    const pl=origin(c,v)?.pl;
    q.pl={...pl,n:name,en:pl?.en||NAT[q.z]?.en||'',w:v.size||5};q.x={t:'town',...q.pl,nat:pl?.ship?'rhodes':nat,qd:-9,sd:-9};
    towns.push(q);W.towns.push(i)
   }else if(p==='islet'){q.x={t:'village',n,island:1,nat,w:2};W.islands.push(i)}
   else if(p==='village'||p==='wharf'){q.x={t:'village',n,nat,...(p==='wharf'?{wharf:1,w:2,port:1}:{})};if(p==='wharf')W.docks.push(i)}
   else if(mob(p))q.x={t:p==='boss'?'boss':'foe',foes:v.foes?.length?[...v.foes]:['slime'],elite:+(p!=='foe'),n:p==='boss'?(v.name||'领地首领'):undefined};
   else if(p==='cache')q.x={t:'chest',r:1+q.zone,sea:+!!q.sea};
   else if(p==='camp'||p==='supply')q.x={t:'camp',supply:+(p==='supply'),n};
   else if(own(ATLAS9,p))q.x={t:p,n:ATLAS9[p].n,atlas9:1};
   else if(p==='tower'||p==='stop')q.x={t:'sight',n};
   else if(p==='altar'){const l=Object.keys(ALTAR);q.x={t:'altar',k:pick(ALTAR,v.altar,l[i%l.length])};W.altars.push(i)}
   else if(p==='den'||p==='cave'){
    const cave=p==='cave',pool=cave?POOL.sea:P,fl=[[pool.a[0],pool.a[0]],[pool.b[0]],[pool.e[0]]];
    q.x={t:'den',cave:+cave,nat:cave?'sea':nat,n:t(v.name,28)||(cave?'海蚀洞':DENN[nat]||'废弃地窟'),lv:1+q.zone,at:FAR,w:null,fl,rm:[0,'trap','chest',1,'pool',2]};
    fitTrapRoom(q.x);W[cave?'caves':'dens'].push(i)
   }else if(['bog','icehole','lava','reef','whirl'].includes(p))q.x={t:'trap',k:p==='icehole'?'ice':p};
   else if(p==='event'){
    const e=c.events.find(e=>e.when==='cell'&&e.at===i);q.x={t:'event',e:e?'ws_'+e.id:v.asset||'mine_cellar'}
   }else if(p==='haunt'){const l=Object.keys(SCG).filter(k=>k!=='drift');q.x={t:p,w:l[i%l.length],s:1,at:3+W.haunts.length};W.haunts.push(i)}
   else if(['hero','cult','ball','night','fair'].includes(p)){q.x={t:p,n,at:'str'};W[p+'s']?.push(i)}
   if(!q.x){const e=c.events.find(e=>e.when==='cell'&&e.at===i);if(e)q.x={t:'event',e:'ws_'+e.id}}
   if(preview)q.seen=!v.fog
  }
  for(let k=0;k<HE.length;k++){const q=C[HE[k]];for(const j of q.nb)if(C[j].sea>q.sea+1){C[j].sea=q.sea+1;HE.push(j)}}
  for(const q of towns){
   const v=c.cells[q.i];if(c.base&&origin(c,v)?.pl&&v.p==='town')continue;
   const l=new Set(q.sn||[]);for(const j of around(c,q.i))for(const k of around(c,j))if(C[k].sea&&!C[k].wsBlank)l.add(k);
   if(l.size){const docks=[...l];if(c.base)docks.sort((a,b)=>hexd(C[a],q)-hexd(C[b],q)||(c.cells[a].ref??a)-(c.cells[b].ref??b));port.set(q.i,docks);q.x.port=1}
  }
  if(!preview){
   const db=bfs(C,boss),Q=W.towns.slice();for(const t of towns)t.dt=0;
   for(let k=0;k<Q.length;k++){const q=C[Q[k]];for(const j of q.nb)if(C[j].go&&C[j].dt===FAR){C[j].dt=q.dt+1;Q.push(j)}}
   for(const q of C)q.db=db[q.i]
  }
  W.land={cols,rows,cells:C,at,main,towns,port,sea,start,boss,coast:sea.filter(q=>q.sea<=4),...railway(c,C,towns,preview)};
  W.chart={RED:[],NAT:[],LAND:W.land,PLACE:towns,POPN:[],NXY:[]};
  W.pack=q=>({t:'foe',foes:[(POOL[q.of]||POOL.yan).a[0]]});
  W.refill=()=>{}; // 作者放置的空格与已清理的任务点必须保留
  return W
 }
 function eventCard(e){
  return {id:'ws_'+e.id,custom:e,t:e.title,d:e.story,o:e.choices.map(a=>{
   const fx=z=>({coin:{coin:z.q},san:{san:z.q},item:{kit:z.key,n:z.q}}[z.k]||{});
   return {n:a.name,s:a.attr||'awr',c:a.attr?a.dice:0,need:a.need,ok:fx(a.ok),no:fx(a.no),okt:a.ok.text||effects[a.ok.k],not:a.no.text||effects[a.no.k]}
  })}
 }
 class Expedition extends Game{
  constructor(o){
   const {doc,cfg}=o.workshop;
   super({...o,...cfg,un:[...nativeFlags(doc.official),...(cfg.ftkround===true?['ftkround']:[]),...(cfg.limit>3?['six29']:[])],me:0,wsMap:doc.official?undefined:compile(doc.chapters[0])});
   this.official=doc.official;this.cardNo=0;
   this.doc=doc;this.cfg=cfg;this.flags=new Set;this.pending=[];
   if(this.official){
    this.wsEvents=eventsFor(this.mapId).slice();this.cardsDone=new Set;this.kills=new Set;this.visited=new Set;
    return
   }
   this.script=doc.chapters.map((c,ch)=>({id:'work'+ch,ch,n:c.name,d:c.intro||'抵达终点',say:[c.intro||c.name],at:()=>c.end,has:g=>g.mq.s>ch}));
   this.enter(0)
  }
  mkMerc(k,lv){
   const m=super.mkMerc(k,lv);m.i=this.team.length;return m
  }
  canSkip(e){return e?.custom?false:super.canSkip(e)}
  get land(){return this.mapId==='workshop'?this.map.land:super.land}
  get enemies(){return this.mapId==='workshop'?allFoes:super.enemies}
  foeD16(k){return this.mapId==='workshop'&&JY_FOES2[k]?JY_FOES2[k]:super.foeD16(k)}
  get events(){return this.wsEvents||super.events}
  get story(){return this.mapId==='workshop'?this.script:super.story}
  get chapters(){return this.mapId!=='workshop'?super.chapters:this.doc.chapters.map(c=>c.name)}
  get c(){return this.doc.chapters[this.official?0:this.mq.s]}
  get step(){
   if(this.mapId!=='workshop')return super.step;
   const c=this.c,a=c.goals.find(o=>!this.goal(o)),d=a?a.label||goals[a.k]+(a.k==='hold'?' '+a.n+' 轮':a.key?' · '+(ITEMS[a.key]?.n||a.key):''):'抵达终点';
   const at=a?.k==='event'?c.events.find(e=>e.id===a.key)?.at:a?.at;
   return {...this.script[this.mq.s],d:this.cfg.mode==='free'?'自由主持 · 由团长推进':d,at:()=>at>=0?at:c.end,has:()=>this.advance||this.cfg.mode!=='free'&&!a&&this.team.some(m=>!m.dead&&m.cell===c.end&&!['foe','boss'].includes(this.q(m).x?.t))}
  }
  open(){return this.mapId==='workshop'||super.open()}
  enter(ch){
   this.mq.s=ch;
   if(ch){this.map=compile(this.c);if(this.ftkround)this.scgs().forEach((x,i)=>x.at=this.day+1+i);this.boat=null;this.quests=[];this.tents=[];this.brain=new Brain(this);this.journey=null;
    for(const m of this.team){m.cell=this.map.start;delete m.goal;delete m.prev}
   }
   this.watchIds9=this.map.cells.filter(q=>q.x?.t==='watch9').map(q=>q.i);
   this.advance=false;this.visited=new Set([this.c.start]);this.kills=new Set;this.cardsDone=new Set;this.enterRound=this.rounds();this.victories=0;
   this.wsEvents=[...allCards,...this.c.events.map(eventCard)];
   if(this.cfg.mode==='free')for(const q of this.map.cells)if(q.x?.e?.startsWith('ws_'))q.x=null;
   this.reveal(this.c.start,4);
   for(const q of this.map.cells){if(!this.doc.fog||q.x?.t==='town'||q.i===this.c.end)q.seen=true;if(this.c.cells[q.i].hide){q.seen=false;q.seen0=0}}
   this.weather(this.c.weather)
  }
  railPath(a,b){
   if(this.official)return super.railPath(a,b);
   const path=super.railPath(a,b),out=[a];
   for(let i=1;i<path.length;i++)out.push(...this.land.railCells.get(path[i-1]+','+path[i]).slice(1));return out
  }
  weather(k){
   if(k==='night'||k==='day'){this.half=+(k==='night');this.lap=0}
   else this.wx[this.hx()]=k==='rain'?1:k==='fog'?2:0
  }
  rememberGoals(){if(this.mapId!=='workshop')return super.rememberGoals();if(this.visited)for(const m of this.crewA)this.visited.add(m.cell)}
  goal(a){
   switch(a.k){
    case 'visit':case 'escort':return this.visited.has(a.at);
    case 'flag':return this.flags.has(a.key);
    case 'collect':return this.team.some(m=>m.pk[a.key]>0);
    case 'hold':return this.rounds()-this.enterRound+1>=a.n;
    case 'kill':return this.kills.has(a.at);
    case 'event':return this.cardsDone.has(a.key)
   }
  }
  async fight(m,q,edge){
   if(this.official&&!q.x?.wsSpawn)return super.fight(m,q,edge);
   const seal=this.sx.jy?.seal;
   const wins=this.sx.win,boss=q.x?.t==='boss';await super.fight(m,q,edge);
   if(boss&&this.over==='win'){this.over=null;if(this.isJY)this.sx.jy.seal=seal;q.x=null;this.sx.win++;await this.level(this.crew(q).filter(o=>!o.dead))}
   if(!this.official&&this.sx.win>wins){this.victories++;this.kills.add(q.i);for(const o of this.c.goals)if(o.k==='kill'&&!this.map.cells[o.at]?.x)this.kills.add(o.at)}
  }
  async turn(m,continued){
   if(!this.official&&!continued&&m.i===0){this.cur=m;await this.triggers(m);if(this.advance||this.over)return}
   return super.turn(m,continued)
  }
  async arrive(m,travel){
   if(this.official)return super.arrive(m,travel);
   this.rememberGoals();const z=await super.arrive(m,travel);
   await this.triggers(m);return this.advance||this.step.has(this)?'end':z
  }
  async triggers(m){
   if(this.cfg.mode==='free'||this.over||this.advance||!m||m.dead)return;
   for(const e of this.c.events){
    if(this.cardsDone.has(e.id))continue;
    if(e.when==='cell'&&e.at===m.cell||e.when==='battle'&&this.victories>=+e.param||e.when==='round'&&this.rounds()-this.enterRound+1>=+e.param||e.when==='item'&&this.team.some(o=>o.pk[e.param]>0)||e.when==='flag'&&this.flags.has(e.param))
     await this.event(m,eventCard(e),this.q(m).x?.e!=='ws_'+e.id);
    if(this.over||this.advance||m.dead)break
   }
  }
  async quest(){
   if(this.official){if(this.cfg.mode!=='free')return super.quest();return}
   if(this.over)return;
   this.rememberGoals();await this.triggers(this.cur||this.lead());
   if(this.over||!this.step.has(this))return;
   const ch=this.mq.s+1;if(ch>=this.story.length){this.over='win';return}
   const old=this.map;this.enter(ch);this.pending.length=0;
   await this.ev('wsChapter',{old});await this.ev('mq',{s:ch,see:1})
  }
  async event(m,e,road){
   if(!e?.custom)return super.event(m,e,road);
   const chain=new Set;
   while(e?.custom&&!chain.has(e.id)&&!this.over&&!this.advance&&!m.dead){
    chain.add(e.id);const id=e.custom.id;
    this.wsResult=null;await super.event(m,e,road);
    const z=this.wsResult;if(!z)return;this.cardsDone.add(id);
    if(z.k==='flag')this.flags.add(z.key);
    if(z.k==='weather')this.weather(z.key);
    if(z.k==='open'){const q=this.map.cells[z.key];if(q){q.go=true;q.road=true;q.seen=true;if(q.sea){q.sea=0;q.k=1;q.b='rock';q.hh=.36;q.deck=true;q.of='yan';q.z=NAT.findIndex(n=>n.id==='yan');
     const A=this.map.bands;A.SEAC=A.SEAC.filter(i=>i!==q.i);A.SHORE.push(q.i);this.map.main.push(q);
     for(const i of [z.key,...around(this.c,z.key)]){const p=this.map.cells[i];p.nb=[];p.sn=[];for(const j of around(this.c,i)){const v=this.map.cells[j];if(!!v.sea===!!p.sea)p.nb.push(j);else if(v.go||p.go)p.sn.push(j)}}
    }await this.ev('wsMap',{})}}
    if(z.k==='gear'){this.give(m,z.key);await this.ev('picked',{m,g:z.key})}
    if(z.k==='fight'){const q=this.q(m),old=q.x;q.x={t:'foe',foes:[z.key],ev:1};await this.fight(m,q,0);if(!q.x||q.x.ev)q.x=old}
    if(z.k==='next')this.advance=true;
    if(['win','lost'].includes(z.k))this.over=z.k;
    e=z.to?this.events.find(v=>v.id==='ws_'+z.to):null;road=true
   }
  }
  ev(n,d){
   if(n==='event'&&d.e.custom){
    const a=d.e.custom.choices[d.e.o.indexOf(d.o)],z=this.wsResult=d.ok?a.ok:a.no;
    if(z.k==='heal')d.got.push('生命 +'+this.heal(d.m,z.q));
    if(z.k==='hurt'){const h=Math.min(d.m.hp-1,z.q);d.m.hp-=h;d.got.push('生命 −'+h)}
    if(z.k==='flag')d.got.push('线索 · '+z.key)
   }
   return super.ev(n,d)
  }
  owner(m){return this.cfg.mode==='solo'?0:this.cfg.seats.includes(m.i)?m.i:this.cfg.host}
  async ask(m,n,d){
   if(n==='event'&&d.e?.custom){
    const voters=d.e.custom.who==='vote'?this.cfg.seats:[this.owner(m)],votes=[];
    for(const by of voters)votes.push(await this.ui.ask(n,{m,...d,wsBy:by}));
    const score=v=>votes.filter(o=>o.i===v.i).length;
    return votes.sort((a,b)=>score(b)-score(a))[0]
   }
   if(n==='plan'&&this.pending.length)await this.controls(m);
   if(n==='plan'&&(this.advance||this.over))return {act:'wsEnd'};
   for(;;){
    const a=await super.ask(m,n,d);if(!a?.wsInterrupt)return a;
    await this.controls(m);if(this.advance||this.over||m.dead)return n==='plan'?{act:'wsEnd'}:m.cell
   }
  }
  async controls(m){
   while(this.pending.length&&!this.over&&!this.advance){
    const a=this.pending.shift();
    if(a.op==='jump')await this.directStage(a.stage);
    if(a.op==='card')await this.event(m,this.events.find(e=>e.id===a.key),true);
    if(a.op==='test'){
     const e={id:'dm',title:'团长检定 · '+AT[a.key],story:a.text||'请分配专注点，完成本次检定。',choices:[choice({name:'接受检定',attr:a.key,dice:3,need:2,ok:{text:'检定通过'},no:{text:'检定未通过'}})]};
     await this.event(this.team[a.target],eventCard(e),true)
    }
    if(a.op==='next')this.advance=true;
    if(a.op==='close')this.over='win'
   }
  }
  // 插入式指令和装备操作也属于房间流水。上帝视角只改客户端显示。
  // 主线跳转不发放被跳过的奖励，不撤销已经完成的任务或已消耗的地标。
  async directStage(s){
   const prev=this.mq.s,final=this.story.length-1;
   if(s>prev){
    if(this.isJY){
     const j=this.sx.jy;
     if(s>6)this.sx.core=Math.max(this.sx.core,1);
     if(s>7)j.rubbing=1;
     if(s>8&&!j.trade)j.trade=1;
     if(s>9)j.tower=1
    }else{
     ['log','chart','key','lung','d0','lab',null,'d1','stamp','relay'].slice(0,s).forEach(k=>{if(k)this.mq.finds11[k]=1});
     if(s>6)this.sx.core=Math.max(this.sx.core,1);
     if(s>7)this.mq.finds11.d2=1
    }
   }
   this.mq.s=s;this.mq.ready&=(1<<s)-1;this.mq.last=this.tn;delete this.mq.earlyGate11;
   if(s===final)this.gate();
   else if(this.map.cells[this.map.boss].x?.t==='boss'&&!this.team.some(m=>m.cell===this.map.boss))this.map.cells[this.map.boss].go=false;
   await this.ev('mq',{s,see:1})
  }
  side(a,by){
   if(a.t==='op'){need(this.cfg.seats.includes(by)&&this.op(a.v,this.cfg.mode==='solo'&&this.all?undefined:by),'无法进行该操作');return}
   need(a.t==='dm'&&by===this.cfg.dm&&by>=0,'仅团长可以使用');
   const {op,key,at,target}=a,q=Number.isInteger(at)&&this.map.cells[at],m=this.team[px(target,this.team.length)];
   const draw=()=>{
    const e=a.live?improv(this,a.live):a.pool?deck(this).find(e=>e.id===key):this.wsEvents.find(e=>e.id==='ws_'+key&&e.custom);
    need(e,'选择奇遇');return e.id
   };
   if(op==='foe'||op==='drop'){
    need(q&&!q.wsBlank&&(q.go||q.sea)&&!q.x&&!this.team.some(o=>o.cell===at),'请选择可到达的空格');
    q.x=op==='foe'?enemyPiece(this,key,a.rank):{t:'event',e:draw()};
    q.seen=true
   }else if(op==='reveal'||op==='fog'||op==='focus'){
    need(q,'请选择地格');if(op==='focus')this.ping=at;
    else {
     const ns=a.area?nbr(q.r,q.c).map(([r,c])=>this.land.at.get(r+','+c)).filter(j=>j!=null):[];
     for(const i of [at,...ns]){const o=this.map.cells[i];o.seen=op==='reveal';o.seen0=0}
    }
   }else if(op==='weather'){need(own(weather,key),'选择天气');this.weather(key)}
   else if(op==='gift'){need(m&&items.includes(key),'请选择队员和物资');need(this.add(m,key),'背包已满')}
   else if(op==='gear'){need(m&&gear.includes(key),'请选择队员和装备');this.give(m,key)}
   else if(op==='tell'||op==='line'){need(t(a.text,480),'请填写旁白');this.narration=t(a.text,480)}
   else{
    need(this.pending.length<10,'待处理指令过多');
    if(op==='jump'||op==='next'&&this.official){
     const stage=op==='jump'?a.stage:this.mq.s+1;
     need(this.official&&Number.isInteger(stage)&&stage>=0&&stage<this.story.length,'已到最后阶段，可选择收团');
     this.pending.push({op:'jump',stage});return
    }
    need(['next','close','card'].includes(op)||op==='test'&&m&&!m.dead&&own(AT,key),'控场指令无效');
    this.pending.push({op,key:op==='card'?draw():key,target,text:t(a.text,240)})
   }
  }
  signature(){
   let h=this.hash()|0;const mix=v=>{h=Math.imul(h^(v|0),16777619)};
   for(const q of this.map.cells){mix(+q.seen);if(q.x){mix(q.i);for(const x of q.x.foes||[])for(const c of x)mix(c.charCodeAt(0))}}
   for(const c of JSON.stringify([this.mq.s,this.wx,this.pending,this.cardNo,this.narration,[...this.flags],[...this.cardsDone],[...this.kills],[...this.visited]]))mix(c.charCodeAt(0));
   return h>>>0
  }
 }
 // 房间在同一套 Game.run 的真人询问处停住。只记录答案和独立指令，动画不参与同步。
 class Run{
  constructor(doc,options){
   this.doc=doc;this.cfg=setup(options);this.tape=[];this.seq=0;
   this.g=new Expedition({workshop:this,ui:{ev:async()=>{},ask:(n,d)=>new Promise(r=>{
    this.prompt={n,by:d.wsBy??this.g.owner(d.m),hash:this.g.signature()};this.detail=d;this.resume=r;this.ready()
   })}})
  }
  until(f){return new Promise((res,rej)=>{this.ready=res;this.fail=rej;f()})}
  async start(){await this.until(()=>this.g.run().then(how=>{this.end=how;this.prompt=null;this.ready()},e=>this.fail(e)))}
  async play(a,by){
   const p=this.prompt;need(p&&!this.end,'本局已结束');
   const cmd=clone({a,by});const side=a.t==='dm'||a.t==='op';
   if(side)this.g.side(cmd.a,by);
   else{
    need(by===p.by&&a.t==='answer'&&a.n===p.n&&a.hash===p.hash,'行动顺序已更新');
    if(p.n==='event'&&!a.v?.skip)need(Number.isInteger(a.v?.i)&&this.detail.e.o[a.v.i],'请选择事件分支');
    if(p.n==='plan')need(a.v&&typeof a.v.act==='string'&&a.v.act!=='wsEnd','请选择部署行动')
   }
   this.tape.push(cmd);this.seq++;
   if(!side||interrupt(this.g,p.n))await this.until(()=>this.resume(side?{wsInterrupt:true}:clone(a).v));
   else this.prompt.hash=this.g.signature()
  }
  view(dm,from=0,init=true){
   const {doc,cfg,tape,seq,end,prompt}=this;
   return {seq,end,prompt,cfg,from,tape:tape.slice(from),doc:init?dm?doc:{...doc,chapters:doc.chapters.map(c=>({...c,notes:'',events:c.events.map(e=>({...e,private:''}))}))}:undefined}
  }
  static async restore(doc,options,tape=[]){
   const r=new Run(verify(doc),options);await r.start();
   for(const {a,by} of tape)await r.play(a,by);return r
  }
 }
 function interrupt(g,n){return g.pending.length&&['plan','dest'].includes(n)&&!g.B}
 return {schema,partyLimit,campaigns,campaign,paper,roster,deck,allFoes,allCards,clean,verify,issues,clone,setup,Run,Expedition,compile,resize,capacity,side,nations,interrupt,template,samples,fresh,choice,effect,around,pass,terrain,props,effects,triggers,weather,goals,themes,foeKeys,items,gear,modes,mob,units}
})();

