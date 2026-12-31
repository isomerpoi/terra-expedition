/* 始末陵、明灭顶、今昔境、来去处。规则图也供 studio15 生成实景和投影，一张图只排一次。
   所有可变的房间、战场、掉落都在 sx.jy.gates6 和 B.j5.gate，对账同 jyHash / jyHash5。
   新局须有 jy_gates6，单人旧档保留当时的规则。 */
const JY_FLOOR6={"tomb":{"name":"始末陵","n":6,"badge":6,"route":3,"entrance":0,"goal":9,"quote":"由斯而生，不以为终。","lost":"岁兽长眠于此，汝与岁兽同眠。","tags":["岁陵入口","烛堂","诡意行商","人镇","炎灼","地镇","越山海","借力打力","收笔","谋岁者"],"pos":[[0,-5.98,-0.55],[-3.7,-3.76,0.18],[3.7,-3.76,0.18],[-6.15,-0.44,-0.18],[6.15,-0.44,-0.18],[0,-1.14,-0.54],[-4.8,2.95,-0.38],[4.8,2.95,-0.38],[0,2.18,-0.16],[0,5.18,0.4]],"edges":[[0,1],[0,2],[1,2],[1,3],[2,4],[3,5],[4,5],[5,6],[5,7],[6,8],[7,8],[8,9]]},"peak":{"name":"明灭顶","n":7,"badge":12,"route":4,"entrance":0,"goal":9,"quote":"长卷现，前路开，始末诞亡处，虚实交会。","lost":"往日无望，明日不明。","tags":["无墨长卷","烛堂","炎灼","越山海","古今交汇","借力打力","人镇","诡意行商","大狩维天","末狩"],"pos":[[-6.67,-5.14,-0.73],[-6.48,-1.45,-0.43],[-6.45,3.05,-0.17],[-3.37,-3.72,-0.17],[-3.19,0.89,0.07],[-0.68,4.4,0.37],[0.32,-3.92,0.37],[1.95,0.46,0.54],[5.85,-2.46,0.82],[5.86,3.46,1.1]],"edges":[[0,1],[1,2],[1,3],[2,4],[3,4],[4,5],[4,6],[6,7],[7,8],[8,9],[5,7]]},"now":{"name":"今昔境","n":9,"badge":0,"route":4,"entrance":10,"goal":14,"quote":"炎火熊熊，岁躯盘桓，兽影遥遥，大狩将至。","lost":"兵未厉，驮未秣，万事未备，东风难至。","tags":["拾遗","祸乱","祸乱","易与","拾遗","易与","筹谋","祸乱","拾遗","祸乱","残识入口","拾遗","祸乱","筹谋","重返明灭顶","祸乱","易与","祸乱","拾遗","易与","筹谋","祸乱","祸乱","祸乱","筹谋"],"pos":[[-6.12,5.32,0.13],[-3.06,5.32,-0.1],[0,5.32,0.02],[3.06,5.32,0.07],[6.12,5.32,-0.12],[-6.12,2.66,0.12],[-3.06,2.66,-0.06],[0,2.66,-0.03],[3.06,2.66,0.11],[6.12,2.66,-0.13],[-6.12,0,0.09],[-3.06,0,-0.01],[0,0,-0.08],[3.06,0,0.13],[6.12,0,-0.11],[-6.12,-2.66,0.05],[-3.06,-2.66,0.04],[0,-2.66,-0.11],[3.06,-2.66,0.13],[6.12,-2.66,-0.08],[-6.12,-5.32,0],[-3.06,-5.32,0.09],[0,-5.32,-0.13],[3.06,-5.32,0.11],[6.12,-5.32,-0.04]],"edges":[[0,1],[0,5],[1,2],[1,6],[2,3],[2,7],[3,4],[3,8],[4,9],[5,6],[5,10],[6,7],[6,11],[7,8],[7,12],[8,9],[8,13],[9,14],[10,11],[10,15],[11,12],[11,16],[12,13],[12,17],[13,14],[13,18],[14,19],[15,16],[15,20],[16,17],[16,21],[17,18],[17,22],[18,19],[18,23],[19,24],[20,21],[21,22],[22,23],[23,24]]},"end":{"name":"来去处","n":8,"badge":1102,"route":5,"entrance":0,"goal":1,"quote":"求索古今，于万变的结局中，寻求定数。","lost":"祂有定变的威权，而你已囿于流变。","tags":["最后整备","定乾坤"],"pos":[[-4.25,-3.32,-0.12],[4.27,0.76,0.52]],"edges":[[0,1]]}};
const JY_TRIAL6={
 '人镇':{key:'ro5_n_6_2',desc:'先破雕伥，断其护持。每回合第一记来自远处的敌方攻击被残垣挡下六成。',packs:[['jyFencer','jySlip','jyBa'],['jyGourd','jyFencer','jySlip']]},
 '炎灼':{key:'ro5_n_6_1',desc:'废弃火灶旁，烟火将起。每回合交替召来「人间烟火」灼穿敌阵，或「饮露餐风」冲击我方全阵。',packs:[['jx17','jyPupil','jx20'],['jyFencer','jx17','jySlip']]},
 '越山海':{key:'ro5_n_7_1',desc:'古今相叠。两座雕伥共用一条耐久，破尽后可领取双份赏金。小心异相得意与追击。',packs:[['jx2','jx14','jx28'],['jx2','jx13','jx30']]},
 '借力打力':{key:'ro5_n_7_2',desc:'借废灶反制兽群。火路每轮反转，先引「人间烟火」可震伤沿途的化物。',packs:[['jx15','jx17','jySlip'],['jx16','jx20','jx17']]},
 '录忆':{key:'ro5_b_8',desc:'墨色渐成形。回忆在场上凝作器伥，每轮为尚未消散的化物添一重屏障。击破化物后须追击本体。',packs:[['jx6','jx8','jx14'],['jx7','jx13','jx11']]}
};
const jyRoom6=(zone,i)=>{
 const k=JY_FLOOR6[zone.key].tags[i];
 if(k==='定乾坤'&&zone.stop)return '止变';
 return k
};
const jyGateState6=()=>({active:'',zones:{},trial:0,prep:0,stop:0,ember:0,scroll:0,buff:0,turn:0,
  waiting:null,battle:null,last:null,log:[],exit:null});
const jyArea6=s=>['','','','tomb','peak','end'][s.route]||'';
function jyUnlocked6(s,key,a){
 switch(key){
  case 'tomb':return !!(s.route===3&&s.stone&&s.rift);
  case 'peak':return !!(s.route===4&&s.hunt);
  case 'now':return !!(s.route===4&&s.hunt&&a?.zones?.peak?.done.includes(4));
  case 'end':return !!(s.route===5&&s.stone&&s.mo&&s.guide&&a?.trial)
 }
 return false
}
function jyLinked6(key,i){
 return JY_FLOOR6[key].edges.flatMap(([u,v])=>i===u?[v]:i===v?[u]:[])
}
function jySight6(z){
 for(const i of [z.pos,...jyLinked6(z.key,z.pos)])if(!z.seen.includes(i))z.seen.push(i)
}
function jyZone6(k,g){
 const a=JY_FLOOR6[k],b=a.entrance,now=k==='now',finished=k==='end'?[]:[b];
 const z={key:k,pos:b,prev:b,seen:[],done:finished,walk:0,light:now?7:0,foes:{},last:[],stop:0,visit:1};
 for(const [i,s] of a.tags.entries()){
  if(JY_TRIAL6[s])z.foes[i]={name:s,enemies:[...g.pick(JY_TRIAL6[s].packs)]};
  if(s==='祸乱'){
   const name=g.pick(['炎灼','越山海','人镇','借力打力']);
   z.foes[i]={name,enemies:[...g.pick(JY_TRIAL6[name].packs),g.pick(['jx5','jyBa','jx30'])]}
  }
 }
 jySight6(z);return z
}
function jyAim6(z,a){
 // 只沿可用的路，避开已经烧尽的烛火。抵达出口前至少需经过一次强化祸乱。
 const key=z.key,def=JY_FLOOR6[key],end=def.goal;
 if(key==='now'&&z.light<=0)return -1;
 const queue=[[z.pos,[]]],seen=new Set([z.pos]);
 const targets=key==='peak'?[4,7,8,end]:key==='tomb'?[5,8,end]:[end];
 const goal=targets.find(k=>!z.done.includes(k))??end;
 for(let p=0;p<queue.length;p++){
  const [i,path]=queue[p];if(i===goal)return path[0]??-1;
  let to=jyLinked6(key,i);
  if(key==='tomb'&&a?.favor===1||key==='peak'&&i===4)to.reverse();
  for(const j of to)if(!seen.has(j)){
   seen.add(j);queue.push([j,[...path,j]])
  }
 }
 return -1
}
function jyTell6(s,a){
 return s.route===3?a?.zones?.tomb?.done.includes(8)?'棋手等待多时了':'循石阶经人镇或炎灼，往岁陵深处收笔':
 s.route===4?'经古今交汇、诡意行商，入卷备战':'以追忆仪试炼录忆，再随“小磨唧”入来去处'
}

// 每帧重建当前可选的指令。网络只回传一个短键，费用、奖励和下一格都由规则在本机核对。
function jyPrompt6(g,m,q,a,z){
 const key=z?.key||'trial',t=JY_FLOOR6[key],id=z?.pos??-1;
 const label=z?jyRoom6(z,id):'录忆',pack=z?.foes[id],fight=z?pack?.name:'录忆';
 const cleared=z&&z.done.includes(id),now=key==='now';
 const who=g.crew(q),cost=g.price(6);
 const d={key,label,id,who,walker:m,options:[],action:'event',stage:fight||'',image:'',target:-1,advice:'',note:'',text:'',boss:false};
 const put=(key,name,desc='',to=-1,disabled=false)=>d.options.push({key,name,desc,to,disabled:!!disabled});
 const boost=()=>put('ward','燃烛','全队下场战斗获得相当于最大生命 18% 的屏障');
 const meal=(free=false)=>put('meal',free?'休整':'整备行装',(free?'':cost+' 锭 · ')+'全队恢复 '+(now?'42':'28')+'% 生命与 1 点理智',-1,!free&&m.coin<cost);
 if(!z){
  d.action='trial';d.text='追忆仪上的墨痕动了。代理人的记忆已能使墨成仪器，点睛的一着，仍须由人来行。';
  d.note='先通过录忆。试炼后才由“小磨唧”引路，见来去处。';
  d.enemies=a.recall.enemies;d.image='ro5_b_8';
  put('face','迎击 · 录忆','识破器伥的本体，破除无字碑后的封印');
  put('retreat','退回碑前','保留信物，待整备后重试');return d
 }
 if(cleared){
  d.action='walk';d.target=jyAim6(z,a);
  d.text=now?'每走一步消耗 1 点烛火。火尽立即返回大地图。走到东面出口可带回残识的庇护。':jyTell6(g.sx.jy.finale,a)+'。';
  for(const j of jyLinked6(key,id)){
   const visited=z.done.includes(j),n=jyRoom6(z,j);
   const info=now?({1:'东','-1':'西',5:'南','-5':'北'}[j-id]+' · '):'';
   const next=z.foes[j];
   put('go'+j,info+n,visited?'已走过 · 可折返':j===t.goal?now?'卷中归路':'终局作战':next?(now?'强化 · ':'作战 · ')+next.enemies.map(u=>g.enemies[u].cn).join('、'):jyType6(n),j,now&&z.light<1)
  }
  if(key==='peak'&&id===4&&!a.scroll)put('now','重入今昔境',jyWax6(g,true)+' 点烛火 · 从上次停留的房间继续');
   if(g.jyCanCast(m))put('cast','开盒投钱','照常扣除本日次数或余下投掷');
  if(now)put('retreat','离开今昔境','回到大地图，可从古今交汇续探');
  else put('retreat','退回大地图','已探索的道路会保留，下次由此继续');
  return d
 }
 if(id===t.goal){
  d.action='final';d.boss=!now;
  d.text=now?'炎火退去，卷上的山水已分得清虚实。':label==='止变'?'让无休止的演化，留驻于此。':JY_DATA3.ends[t.route].desc;
  if(now)put('out','循长卷归去','全队恢复 36% 生命，末狩开局另加 16% 屏障');
  else{
   d.enemies=q.x.foes;d.image=label==='止变'?'ro5_b_9_a':['','','','ro5_b_6','ro5_b_9','ro5_b_10'][t.route];
   put('final','迎战 · '+label,d.enemies.map(u=>g.enemies[u].cn).join('　'))
  }
  put('back','退回前一处','不进入决战');return d
 }
 if(fight){
  const r=JY_TRIAL6[fight];d.action='fight';d.image=r.key;d.enemies=pack.enemies;
  d.text=r.desc;d.note=now?'强化祸乱 · 生命 +26%，攻击 +18%，击破另得 14 锭。':'战胜后本路畅通，折返无需再战。';
  if(['炎灼','借力打力'].includes(fight)){
   put('face','点燃废灶','奇数回合先以「人间烟火」灼敌');
   put('wind','引饮露餐风','首轮己方先受冲击，获得先手与额外 8 锭')
  }else put('face','迎击 · '+fight,'以当前阵容进入作战');
  put('back','另择岔路','守军不变');return d
 }
 switch(label){
  case '烛堂':
   d.image='event20';d.text='闭园以后，烛堂便是司岁台经略界园的大本营。烛火照着四方来客的姓名，也照着下一段山路。';
   boost();meal(true);break;
  case '地镇':
   d.image='event21';d.text='天梯以下，石梁悬空。镇仪仍有余温，先稳住阵脚，再往陵心去。';
   meal(true);put('coin','检视通宝','三枚通宝中选取一枚，另获一次投掷');break;
  case '诡意行商':
  case '易与':
   d.text='绩以奇珍易物，任人观其所藏，自择所需。'+m.cn+'现有 '+m.coin+' 锭。';
   if(now)put('coin','易取奇珍','获得一枚带锈色的通宝与一次投掷');
   else put('trade','易与 · 选钱','查看三枚通宝，确认换取时付锭');
   meal();put('pass','收起钱盒','继续前行');break;
  case '古今交汇':
   d.image='event56';d.text='现实与岁兽的残识只隔一层薄膜。往昔的大狩猎就在火光彼端。';
   put('now','融入残识','进入今昔境 · '+jyWax6(g,true)+' 点烛火，五纵五横，祸乱强化');
   put('rest','焚香点烛','留在明灭顶，全队恢复 22% 生命');break;
  case '收笔':
   d.image='event24';d.text='司岁台的仪式到见字祠便已结束。易搭的天梯之下，碎石散落如书简，似活字。把望留下的谜团掷入岁陵。';
   put('light','为同行者燃烛','同行全员可参战，开场各得 12% 屏障');
   put('advance','去！','全队急行，进入棋局时先行动');break;
  case '大狩维天':
   d.image='event57';d.text='长卷的尽头，岁陵与岁识合一。先护送未入卷者离开。随你同行的干员要以何种阵势入卷？';
   put('bind','全员入卷','当场恢复 26% 生命，跟随镇仪见证大狩猎');
   put('advance','迎击兽群','先手入场，末狩开局获得 8% 屏障');break;
  case '筹谋':
   d.text='炎火灼亮了前路，远方的兽影仍在聚合。';
   put('lamp','接续烛火','烛火 +3，探明两步内的格子');meal(true);break;
  case '拾遗':
   d.text='火光里，有通宝散落在昔日行伍所经之处。';
   put('loot','拾遗','小队分得 21 锭，烛火 +1');
   put('coin','拣取通宝','任选一枚稀有通宝，另获一次投掷');break;
  case '最后整备':
   d.image='event23';d.text='四围没有尺度，眼前只剩一笔。应望的筹谋，让“小磨唧”引向万种可能之中的一处。';
   put('set','定乾坤','全队恢复 35% 生命，以常规姿态迎战朔壳与妄躯');
   put('stop','止变 · 险路','身形反弹所受伤害的 10%，愠怒生命 +50%。全员获 24% 屏障');
   break
 }
 return d
}
function jyType6(n){
 return ({'烛堂':'指点迷津','地镇':'指点迷津','诡意行商':'易与、休整','古今交汇':'误入奇境','大狩维天':'命运所指','收笔':'命运所指','最后整备':'命运所指','拾遗':'源石锭或通宝','易与':'通宝与休整','筹谋':'补充烛火'})[n]||'前往调查'
}

function jyAuto6(g,m,d){
 const use=k=>d.options.some(o=>o.key===k&&!o.disabled),low=d.who.some(o=>o.hp<.59*g.maxhp(o));
 if(d.action==='walk'){
  if(use('go'+d.target))return 'go'+d.target;
  return use('out')?'out':'retreat'
 }
 if(d.action==='fight'||d.action==='trial')return 'face';
 if(d.action==='final')return d.boss?'final':'out';
 if(d.label==='古今交汇')return 'now';
 if(d.label==='最后整备')return 'set';
 if(d.label==='筹谋')return 'lamp';
 if(low&&use('meal'))return 'meal';
 if(use('coin'))return 'coin';
 return d.options.find(o=>!o.disabled)?.key
}
Object.assign(Brain.prototype,{jyFloor6(m,d){return jyAuto6(this.g,m,d)}});
Object.assign(Game.prototype,{
 jyWake6(q){
  const s=this.sx.jy.finale,a=this.sx.jy.gates6;
  if(!a||q.i!==this.map.boss||q.x?.t!=='boss'||q.x.final3!==s.route)return false;
  const b=jyArea6(s);
  return jyUnlocked6(s,b,a)||!!(b==='end'&&s.stone&&s.mo&&s.guide)
 },
 async jyCross6(a,key,back=false){
  const s=this.sx.jy.finale;
  if(!jyUnlocked6(s,key,a))return false;
  if(!a.zones[key])a.zones[key]=jyZone6(key,this);
  else a.zones[key].visit++;
  if(a.active==='now'&&key!=='now')jySnuff6(a.zones.now,a.scroll?'done':'leave');
   a.active=key;
   if(key==='now')jyLight6(this,a.zones.now,true);
   await this.ev('jyCross6',{key,back,see:1});
  return true
 },
 jyHome6(a,m,q,go){
  if(a.active==='now')jySnuff6(a.zones.now,'leave');
   a.exit={key:a.active||'trial',by:m.i,at:q.i};
  a.active='';a.waiting=null;a.battle=null;
  if(go&&m.cell===q.i&&!m.dead){
   const dest=m.prev!==q.i&&this.map.cells[m.prev]?.go?m.prev:q.nb.find(k=>this.map.cells[k].go&&!this.map.cells[k].x);
   if(dest!=null)m.cell=dest
  }
 },
 async jyDuel6(a,z,m,q,move){
  const i=z?z.pos:-1,p=z?z.foes[i]:a.recall,k=z?z.key:'trial';
  const who=this.crew(q);if(!who.length||!p)return false;
  // 保持 q.x 为真实的封印地块。前哨的残血永不覆盖终局阵容，撤离后重进只重置本场守军。
  const wind=move==='wind';
  a.battle={region:k,name:p.name,i,wind:+wind};
  const win=await this.battle(m,q,{who,foes:[...p.enemies],elite:true,zone:Math.max(q.zone||0,2),edge:wind?1:0,guard10:true});
  a.battle=null;
  if(!win)return false;
  const extra=8*wind+14*(k==='now');
  if(extra)this.split(who.filter(o=>!o.dead),extra);
  a.log.push([k,i,p.name,extra]);a.last={key:k,text:p.name+' · 已镇抚'+(extra?'　额外 +'+extra+' 锭':'')};
  if(z){z.done.push(i);if(k==='now')jyFeed6(z,1)}else a.trial=1;
  return true
 },
 async jyDive6(m,q,resume=false){
  const j=this.sx.jy,a=j.gates6,s=j.finale,main=jyArea6(s);
  if(!this.jyWake6(q))return false;
  if(this.quiet){this.quiet=false;await this.ui.ev('away',{m,log:this.log,soft:1});this.log=[]}
  const leave=async(go,text='')=>{
   const key=a.active||'trial';this.jyHome6(a,m,q,go);
   await this.ev('jyLeave6',{m,q,key,text,go,see:1});return false
  };
  if(!resume){
   a.favor=+(m.coin>=this.price(6));
   if(main==='end'&&!a.trial){
    a.active='';
    if(!a.recall)a.recall={name:'录忆',enemies:[...this.pick(JY_TRIAL6['录忆'].packs)]}
   }else if(!await this.jyCross6(a,main))return false
  }else if(!a.waiting||a.waiting.at!==q.i||a.waiting.by!==m.i||
     (a.active&&!jyUnlocked6(s,a.active,a))||(!a.active&&(!a.recall||a.trial)))return leave(true);
  while(!this.over&&!m.dead&&m.cell===q.i){
   const key=a.active,z=a.zones[key],now=key==='now',i=z?.pos??-1;
   if(now&&!z.fire6)jyLight6(this,z,true);
   if(now&&z.light<1){
     jySnuff6(z,'spent');
     a.last={key:'peak',text:'可在古今交汇重新点亮烛火'};
     return leave(true,JY_OUT6)
   }
   const d=jyPrompt6(this,m,q,a,z),c=m.human?m:this.crewA.find(o=>o.human)||m;
   if(now&&!d.options.some(t=>t.key==='retreat'))d.options.push({key:'retreat',name:'离开今昔境',desc:'返回大地图，保留进度',to:-1,disabled:false});
   if(!d.options.length)return leave(true);
   a.waiting={by:m.i,at:q.i,key:d.key,i,action:d.action};
   await this.ev('jyRest6',{m,q,key:d.key,see:1});
   const answer=await this.ask(c,'jyFloor6',d);
   // 只允许本次分叉列出的指令。畸形输入交还当前点的自动决策，不接受跨层坐标。
   const option=k=>d.options.find(o=>o.key===k&&!o.disabled);
   const move=option(answer)||option(jyAuto6(this,c,d));
   a.waiting=null;
   if(!move)return leave(true);
   const k=move.key,who=d.who;
   if(k==='retreat')return leave(true);
   if(k==='cast'){await this.jyCast5(m);continue}
   if(k==='face'||k==='wind'){
    if(!await this.jyDuel6(a,z,m,q,k))return leave(false,JY_FLOOR6[key]?.lost||'追忆仪暂歇。');
    if(!z&&!m.dead)await this.jyCross6(a,'end');
    continue
   }
   if(k==='back'||move.to>=0){
    const dest=k==='back'?z.prev:move.to;
    if(!jyLinked6(key,i).includes(dest))return leave(true);
    z.prev=i;z.pos=dest;z.walk++;a.turn++;a.last=null;
    z.last=[...z.last.slice(-4),i];jySight6(z);
    if(now)jyMoveLight6(z);
    await this.ev('jyWalk6',{key,from:i,to:dest,see:1});continue
   }
   if(k==='final'){
    if(!jyUnlocked6(s,key,a)||key!==main||!d.boss||i!==JY_FLOOR6[key].goal)return leave(true);
    if(!a.prep||!a.log.some(e=>key==='end'?e[0]==='trial':e[0]===key))return leave(true);
    a.exit=null;
    return true
   }
   const rest=(v,san=1)=>{for(const o of who){this.heal(o,this.maxhp(o)*v);this.san(o,san)}};
   if(k==='out'){
    if(i===JY_FLOOR6.now.goal&&!a.scroll){
     a.scroll=1;rest(.36);
     a.last={key:'peak',text:'带回残识 · 生命 +36%　末狩屏障 +16%'}
    }else a.last={key:'peak',text:'抽身残识 · 返回古今交汇'};
    await this.jyCross6(a,'peak',true);continue
   }
   // 先处理事件，再标记已取。下一安全节点才写盘，不能在选钱/分配战利品中途重复领取。
   const name=d.label;
   if(k==='meal'){
    if(name==='诡意行商'||name==='易与'){
     const cost=this.price(6);if(m.coin<cost)continue;
     this.jyCredit5(m,-cost)
    }
    rest(now?.42:.28)
   }
   if(k==='ward')a.buff=18;
   if(k==='coin'){j.box5.free++;await this.jyFind5(m,'拾遗',true)}
   if(k==='trade')await this.jyFind5(m,'易与');
   if(k==='lamp'){
    jyFeed6(z,3);
    for(const v of jyLinked6(key,i))for(const u of jyLinked6(key,v))if(!z.seen.includes(u))z.seen.push(u)
   }
   if(k==='loot'){this.split(who,21);jyFeed6(z,1)}
   if(k==='rest')rest(.22);
   if(k==='light'||k==='bind'||k==='advance'){
    a.prep=k==='advance'?2:1;
    a.ember=k==='light'?12:k==='advance'&&key==='peak'?8:0;
    if(k==='bind')rest(.26)
   }
   if(k==='set'||k==='stop'){
    a.prep=1;a.stop=z.stop=+(k==='stop');
    if(a.stop)a.ember=24;else rest(.35)
   }
   if(!z.done.includes(i))z.done.push(i);a.log.push([key,i,name,k]);a.last={key,text:name+' · '+move.name};
   if(k==='now')await this.jyCross6(a,'now')
  }
  return leave(false)
 }
});

// 终局前的战斗仍由 Game.battle 完整结算。门内战场的阶段数据只含标量。
Object.assign(Game.prototype,{
 jyWarm6(B){
  const a=this.sx.jy.gates6,trial=a?.battle,z=B.final3;
  if(!trial&&!(z?.id>=3&&a?.active))return;
  const hp=trial?a.buff:a.ember+(a.scroll&&z.id===4?16:0);
  if(hp)for(const t of B.team)t.sh+=Math.round(this.maxhp(t.m)*hp/100);
  if(!trial){
   if(a.prep===2)for(const t of B.team)t.j5.first-=34;
   if(z.id===5&&a.stop){
    z.stop=1;
    for(const f of B.foes)this.jyChange6(f)
   }
   return
  }
  a.buff=0;
  const p=B.j5.gate={...trial,beat:0,cover:0,pulses:0};
  if(p.region==='now')for(const f of B.foes){
   if(!jySpecial2(f))f.hp=f.max=Math.round(f.max*1.26);
   f.atk*=1.18
  }
  if(p.name==='人镇'||p.name==='越山海'){
   const heavy=p.name==='越山海',r=B.garden2;
   r.max=r.hp=Math.round(this.atL(B.lv)*(heavy?19:12));
   for(const f of B.foes)f.j2.aura=true
  }
 },
 jyChange6(f){
  if(f.k==='jyFire'){f.max=Math.ceil(f.max*1.5);f.hp=Math.min(f.max,Math.ceil(f.hp*1.5))}
 },
 async jyReturn6(B,f,kind){
  const z=B.final3;
  if(z?.id!==4||z.phase!==1||!f)return false;
  z.phase=2;z.houAt=B.round;z.passage=kind;z.rebuilt=1;
  if(f.hp<=0){f.hp=Math.ceil(f.max*.26);f.gone=0;f.s=S0();f.it=null;f.t=Math.max(B.now+RT*.65,f.t)}
  f.j3.hide=0;
  const r=B.garden2;r.hp=Math.max(r.hp,Math.ceil(r.max*.6));z.barrier=1;
  for(const o of B.foes)o.j2.aura=true;
  this.jyCount3('返璞');await this.jyNews2(f,'返璞 · 后兽第二形态','barrier');
  if(!f.it)this.intent(f);
  return true
 },
 async jyPulse6(B){
  if(B.final3?.id===4&&B.final3.phase===1&&B.round>=5)await this.jyReturn6(B,jyActor3(B,'jyHou'),'时移');
  const v=B.j5.gate;if(!v||v.beat===B.round)return;
  v.beat=B.round;
  if(v.name==='人镇')v.cover=1;
  const line=B.foes.filter(f=>f.hp>0);
  if(v.name==='录忆'){
   for(const f of line)if(!jySpecial2(f))f.sh+=3;
   if(line.length)await this.jyNews2(line[0],'录忆 · 墨成仪器　屏障 +3','barrier');
   return
  }
  if(v.name!=='炎灼'&&v.name!=='借力打力')return;
  const ally=(v.beat%2)!==v.wind,targets=ally?line:this.up();
  if(!targets.length)return;
  v.pulses++;
  await this.ev('jyStove6',{B,ally,see:1});
  for(const f of targets){
   if(f.foe&&f.hp<1||!f.foe&&f.down)continue;
   const hit=ally?Math.max(4,Math.round(f.max*.115)):Math.max(2,Math.round(this.maxhp(f.m)*.07));
   await this.hurt(f,hit,{noBleed:1,small:1,stove6:1,burn:1})
  }
 },
 async jyThorns6(B,f,d,o){
  const t=o.by;
  if(B.final3?.stop&&f.k==='jyBody'&&d>0&&t?.m&&!t.foe&&!t.down){
   this.jyCount3('止变');
   await this.hurt(t,Math.max(1,Math.round(d*.1)),{small:1,noBleed:1,burn:1,stop6:1})
  }
 }
});
