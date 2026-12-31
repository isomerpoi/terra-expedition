/* 本地教学局。保留原世界的格号、寻路和演出坐标，只开放龙门附近的 19 格。
   不走正式日程、主线、联机、存档及学识结算。所有行动交给 Game 的原始判定。 */
const lessons11={
 march:['离舰行军','龙门','点「行军」，再点金色标记前往龙门。',[
  '这里是凯尔希。外勤演练现在开始——提丰在刚才的对抗测试中受了轻伤，先带她进龙门采购一份外勤急救包。年和浊心斯卡蒂就在周边待命。',
  '注意底部的五个六角检定格，每命中一格便多推进一格。点亮首格就能用一点理智锁定命中。点「行军」后，只有迈出第一步前还能用理智加步。']],
 buy:['城市补给','龙门','进入城市，双击外勤急救包并确认购买。',[
  '已抵达龙门外勤补给点。先在「战术补给」购入一份外勤急救包。双击条目核对价格，确认后费用直接从提丰的个人账户划扣。']],
 arm:['挑选武器','龙门','切到「军械藏品」，双击鸣镝吹筒并确认购买。',[
  '切到「军械藏品」，双击鸣镝吹筒。留意它调用的检定属性——提丰感知敏锐，熟习弓弩类兵器，这支吹筒很契合她。核对招式与售价后买下它。']],
 wear:['手动换装','龙门','点城市右上角「背包」，选鸣镝吹筒，再点「装备武器」。',[
  '正式远征中购得更趁手的兵器会自动换装。这次我让后勤把吹筒先收进了她的背包。点右上角「背包」，在装备页选中吹筒，亲手替她换上。']],
 forge:['精炼武器','龙门','切到「锻造工坊」，核对伤害和价格，精炼到 +1。',[
  '接着去「锻造工坊」。精炼可提升当前主武器的基础伤害，每把上限 +3。年就在支援范围内，有铁匠协理能省下三成工费。先精炼至 +1，完成后出城。']],
 heal:['随身急救',null,'点提丰血条下的外勤急救包，再点「使用」。',[
  '观察提丰的血条下方。这两排快捷格直接映射她行囊里的随身物资，右上角数字代表余量。点选外勤急救包，核对回复数值后点「使用」。打开背包在「行囊」页也能完成同样操作。']],
 altar:['圣所的庇护','疾风圣所','前往疾风圣所，选择「缔结此圣所」。',[
  '下一站前往荒野中的疾风圣所。缔结契约的瞬间会回满生命与理智，往后行军还能获得额外移动力。每名干员全程只能择定一座圣所，正式行动前务必审慎评估。']],
 foe:['协同作战','源石虫','前往源石虫所在的格子，检查参战队员后迎战。',[
  '前方有两只活性源石虫挡路。接敌前先确认同伴是否在三格支援圈内，脱节太远只能孤身应战。抵达后核对参战名单，选择「迎战」。']],
 camp:['营地休整','野外营地','前往营地，给附近的队员恢复生命与理智。',[
  '战利品清点完毕。带提丰前往前方的野战营地——遗留营地能让周边队员一同恢复生命与理智，但每处营地只能休整一次。']],
 den:['地牢加练','演习地堡','抵达地堡，与小队会合，穿过机关并击败守军。',[
  '突入据点前先看清内部结构。这座演习地堡依次布设了机关廊道、联动控制台、封锁闸门与守军，我已在提丰行囊里配发了一把特种破锁器。抵达后选择「协同突入」，每通过一间都可整备队伍。']]
};
class Practice11 extends Game{
 constructor(o){
  super({...o,seed:1107,team:['typhon','hsguma','heidi'],looks:[],me:0,all:true,hard:0,un:[],off:['lock','merc','ship']});
  this.practice=true;this.part='march';this.taught=new Set();
  const M=this.map,C=M.cells,cell=(r,c)=>C[M.at.get(r+','+c)];
  const center=this.center=cell(54,56);
  const ship=C[M.start],town=cell(55,56),altar=cell(54,58),foe=cell(53,57),camp=cell(52,56),den=cell(55,54);
  this.weapon12='g5_blockg_5';
  const points=this.points={march:town,buy:town,arm:town,wear:town,forge:town,altar,foe,camp,den};
  const townInfo={...town.x,mobile:0,sd:1,w:Math.max(4,town.x.w||0),goods:{med:1},stock:[this.weapon12],marketRank:this.market().rank,jobs:[]};
  const shipInfo=ship.x;
  for(const q of C){
   const inside=hexd(center,q)<=2;
   q.outside11=!inside;q.go=inside;q.x=null;q.seen=inside;q.seen0=0;q.cl=0;q.mk=null;
   if(inside){q.sub=undefined;q.hd=1;q.zone=0;q.hill=false;q.b=q.b==='snow'?'forest':q.b}
  }
  // 世界格网是共享模板，演练只能替换自己的索引和相邻表。
  M.at=new Map(C.filter(q=>q.go).map(q=>[q.r+','+q.c,q.i]));
  for(const q of C)if(q.go){q.nb=q.nb.filter(i=>C[i].go);q.sn=[]}
  ship.x=shipInfo;town.x=townInfo;altar.x={t:'altar',k:'wind'};
  foe.x={t:'foe',foes:['slime','slime'],tut:1};
  camp.x={t:'camp'};
  den.x={t:'den',nat:'yan',n:'演习地堡',lv:1,w:'slow',at:999,fl:[['slime','slime']],rm:['trap','relay','door',0],rm0:['trap','relay','door',0]};
  for(const key of ['clouds','haunts','cults','heros','balls','caves','docks','islands','supplies'])M[key]=[];
  Object.assign(M,{towns:[ship.i,town.i],altars:[altar.i],dens:[den.i],tut:{town:town.i,foe:foe.i}});
  this.sch=[];this.watchIds9=[];this.wx.fill(0);
  const m=this.team[0];m.hp-=14;m.pk={};
  // 按真实价格预留预算，即使精炼未享受到附近铁匠的折扣也足够。
  m.coin=this.icost('med',townInfo)+this.cost(this.weapon12,townInfo)+Math.max(this.upc(0,m),UPC[0])+5;
  this.had.push(this.weapon12);
  this.team[1].pk={med:1};this.team[2].pk={med:1,tonic:1}
 }
 get step(){
  if(!this.part)return super.step;
  const [n,,d]=lessons11[this.part];
  return {id:'drill',n,d,at:()=>this.points[this.part]?.i??null}
 }
 get inTown12(){return ['buy','arm','wear','forge'].includes(this.part)}
 idleGain(m,steps){return this.inTown12||['march','heal'].includes(this.part)?0:super.idleGain(m,steps)}
 give(m,g){
  if(this.part==='arm'&&g===this.weapon12&&m===this.team[0]){m.bag.push(g);return}
  super.give(m,g)
 }
 cant(m,k,t){
  if(this.inTown12&&k==='med')return '离城后再练习急救';
  return super.cant(m,k,t)
 }
 rides(){return []}
 rememberGoals(){}
 staff(){}
 offer(){}
 // 教学不会刷出随机事件。高亮目标和通往目标的中间格均可落脚。
 reach(m,n){
  const all=super.reach(m,n),goal=this.points[this.part];
  if(!goal)return new Map();
  const path=this.path(m,goal.i)||[];
  return new Map(path.slice(1).filter(i=>all.has(i)).map(i=>[i,all.get(i)]))
 }
 place(m){
  return this.inTown12?this.q(m).x:null
 }
 op(o,by){
  if(this.inTown12&&['off','auto','equip'].includes(o.t)&&!(o.t==='equip'&&o.m===0&&o.g===this.weapon12&&this.part==='wear')){
   toast('先装备鸣镝吹筒，再完成精炼。');return false
  }
  if((this.inTown12||['march','heal'].includes(this.part))&&['gift','hand','pay'].includes(o.t)){
   toast('先让提丰完成急救，再试着转交物资。');return false
  }
  return super.op(o,by)
 }
 async say(key,lines){
  if(this.taught.has(key)||G!==this)return;
  this.taught.add(key);this.lastLines=lines;
  await talk(lines,{lesson:1})
 }
 async setPart(k){
  this.part=k;dirty=lblD=true;this.paint();
  await this.say(k,lessons11[k][3])
 }
 async town(m,x){
  await super.town(m,x);
  if(m.pk.med&&m.eq.w===this.weapon12+'+1')await this.setPart('heal')
 }
 async use(m,k,t,target){
  const ok=await super.use(m,k,t,target);
  if(ok&&this.part==='heal'&&m===this.team[0]&&k==='med'&&!t)await this.setPart('altar');
  return ok
 }
 async arrive(m,travel){
  const q=this.q(m),k=this.part;
  if(q!==this.points[k])return 'free';
  if(k==='march')await this.setPart('buy');
  if(G!==this)return 'end';
  await super.arrive(m,travel);
  if(G!==this||m.dead||this.over)return 'end';
  if(k==='altar'&&m.al)await this.setPart('foe');
  if(k==='foe'&&!q.x)await this.setPart('camp');
  if(k==='camp'&&!q.x||k==='den'&&!q.x)this.complete=true;
  // 补给后回到部署界面练习用药。圣所之后可以在同次行军中接着走。
  return k==='altar'&&m.al?'free':'end'
 }
 async plan2(m,a,x){
  if(a.act==='retry11'){await this.arrive(m);return 'end'}
  return super.plan2(m,a,x)
 }
 async run(){
  const m=this.cur=this.team[0];cards();this.frame();
  await this.setPart('march');
  while(G===this&&!this.over){
   await this.turn(m);
   if(G!==this)return;
   if(m.dead||this.over||this.team.every(o=>o.dead))break;
   if(this.complete){
    const extra=this.part==='den';
    await this.say('end'+this.part,[extra?'守军已肃清，全员平安归建。记住，远征的首要准则永远是把整支小队活着带回来。':'基础科目到此结束。正式远征中，三名干员各行动一次才算推进一轮，务必随时留意顶栏的昼夜与天灾倒计时。你也可以继续加练地堡攻坚。']);
    const next=await this.finish(extra);
    if(!next||G!==this)return;
    this.complete=false;this.add(m,'pick');await this.setPart('den')
   }
  }
  if(G===this)this.failed()
 }
 async prompt(n,d){
  if(n==='town'){
   if(this.part==='buy'&&d.m.pk.med)await this.setPart('arm');
   if(this.part==='arm'&&d.m.bag.includes(this.weapon12))await this.setPart('wear')
  }
  if(n==='relay')await this.say('relay',['联动台看的是全队总命中数。每人轮流检定，优先使用自己的强项。试着点亮检定格，用理智确保命中。总数不够，所有人都会受伤。留在这里，从第一人重新开始。']);
  if(n==='room'&&d.r==='door')await this.say('gate',['这道封锁闸门必须突破，可靠力量强行破门，也能凭才艺开锁；破门失手会受反震创伤。失败后小队退回入口，重新突入可换人再试。','想稳妥过关就直接动用特种破锁器。绝境难度下二星以上据点设有加固闸门，徒手开启必须达成全格命中的大成功。']);
  if(n==='combat'){
   await this.say('combat',['看顶部的行动顺序。下方发亮的队员由你指挥。先选招式，再点一只敌人，确认黄色标记后点「行动」。','攻击前也能点六角格锁定命中。所有格子都命中就是完美检定。有些招式会因此追加效果。出手前可以点血条下的格子用一件道具，也可以打开背包换装。']);
   if(d.t.sp>=this.skc(d.m))await this.say('skill',['技力攒够了。试试闪电图标的职业技能。出手后还能继续积攒技力。'])
  }
  if(n==='loot')await this.say('loot',['先看轮到谁领取。双手武器会占用副手，拿着吹筒就不能再装备盾牌。遇到不合适的战利品，可以顺延给队友，也可以先存入个人背包。']);
  if(n==='purse')await this.say('purse',['钱袋由参战者分配。看看平分时每人能领多少，也可以把钱集中交给一名队员。接下来还有装备要分。']);
  if(n==='trapPass')await this.say('trap',['单独穿过看感知，拆除机关看才艺。这里穿过只需命中两格，拆除要全中。失败的人会受伤，但仍能通过。可以让才艺高的队友先上，拆除成功后其他人便能安全通过。']);
  if(G!==this)return new Promise(()=>{});
  this.waiting=n;this.paint();
  const waiting=ASK[n](d);
  const sel={meet:'.mtc .mn .go',altar:'.ev .op .go',den:'.dn .bs .go',purse:'.decide7 .go',denNext:'.dn [data-k="go"],.dn [data-claim]'};
  if(sel[n])$(sel[n],box)?.classList.add('hint11');
  if(n==='room'&&d.r==='door')$('[data-pick12] .go:not(:disabled)',box)?.classList.add('hint11');
  const v=await waiting;
  this.waiting=null;
  if(G!==this)return new Promise(()=>{});
  return v
 }
 planUI(h,m){
  const roll=$('[data-k="roll"]',h),town=$('[data-k="town"]',h),bag=$('[data-bag11]',h);
  const repeat=this.q(m)===this.points[this.part]&&!this.inTown12;
  if(this.part==='heal'||this.inTown12||repeat){
   $('.dw',h).remove();roll.remove();
   let action=this.part==='heal'&&$('.active10 [data-pocket12="med"]',hud.team)||bag;
   if(repeat){
    action=el(`<button type="button" class="bt pri" data-retry11>${({altar:'再次查看圣所',foe:'再次迎战',den:'再探地堡'})[this.part]||'继续演练'}</button>`,$('.gr',h));
    action.onclick=()=>map2.plan({act:'retry11'})
   }else if(town)action=town;
   action.classList.add('hint11')
  }else roll.classList.add('hint11')
 }
 townUI(h,m){
  const w=this.weapon12,done=m.eq.w===w+'+1';
  if(this.part==='wear'&&m.eq.w===w)this.setPart('forge');
  const k=this.part,tab={buy:'kit',arm:'shop',wear:'shop',forge:'up'}[k],body=$('.bd',h);
  const bag=$('.see',h),exit=$('.lv',h);
  bag.hidden=k!=='wear';bag.classList.toggle('hint11',k==='wear');
  exit.classList.toggle('hint11',done);
  for(const b of $$('[data-t]',h)){
   b.disabled=b.dataset.t==='up'&&k!=='forge'||b.dataset.t==='shop'&&k==='buy';
   b.classList.toggle('hint11',!done&&k!=='wear'&&b.dataset.t===tab&&TP.tab!==tab)
  }
  // 不展示刷新、回收或熔铸。演练物资只发一份，提前离城仍可回来继续。
  const list=$('.gl',body),head=TP.tab==='up'?$('h4',body):null;
  body.replaceChildren(...[head,list].filter(Boolean));body.scrollTop=0;
  const guide=el(`<aside class="teach12"><i><img src="${url('v/kal')}" alt=""></i><div><b>凯尔希　·　${done?'精炼完成':this.step.n}</b><span>${done?'鸣镝吹筒已精炼到 +1。点「离开」，回到地图用外勤急救包。':this.step.d}</span></div></aside>`);
  body.prepend(guide);
  if(TP.tab==='up'&&done){
   const b=$('[data-u]',body);b.disabled=true;
   $('span small',b).textContent='已精炼 · 基础伤害 '+GEAR[w].dmg+' → '+GEAR[m.eq.w].dmg;
   $('.pr',b)?.remove()
  }
  if(!done&&k!=='wear'&&TP.tab===tab)$('[data-kit="med"],[data-b="0"],[data-u="0"]',body)?.classList.add('hint11')
 }
 bagUI({m,h,tab,sel}){
  if(this.part==='wear'){
   const w=this.weapon12,done=this.team[0].eq.w===w;
   const action=done?$('.x',h):m.i!==0?$('[data-m="0"]',h):tab!=='eq'?$('[data-tab="eq"]',h):
    sel?.g===w?$('[data-on]',h):$('[data-nf]',h)||$('[data-b="'+w+'"]',h);
   $('[data-auto]',h)?.remove();
   for(const b of $$('.hint11',h))b.classList.remove('hint11');
   if(action){action.classList.add('hint11');requestAnimationFrame(()=>action.isConnected&&action.scrollIntoView({block:'nearest',inline:'nearest'}))}
   const p=$('.det .no_',h);if(p)p.textContent=done?'已换上吹筒。点右上角 ×，返回城市精炼武器。':'选提丰背包里的鸣镝吹筒，再点「装备武器」。';
   return
  }
  if(this.part!=='heal')return;
  const b=tab==='pk'?($('[data-use]',h)||$('[data-o="0"][data-it="med"]',h)):$('[data-tab="pk"]',h);
  if(b){b.classList.add('hint11');requestAnimationFrame(()=>b.isConnected&&b.scrollIntoView({block:'nearest',inline:'nearest'}))}
  const p=$('.gv .no_',h);if(p)p.textContent='选提丰的外勤急救包，再点「使用」。'
 }
 lens(){
  const k=Math.max(22,Math.min(94,vw/9.72,(vh-(vh<520?124:port()?250:244))/6.1));
  return {x:cx(this.center),y:cy(this.center)+(port()?.35:vh<520?.72:1.14),tilt:.69,k,z:.4}
 }
 frame(){
  if(G!==this||scene!=='map')return;
  camTo.n=(camTo.n||0)+1;Object.assign(cam,this.lens());basis();dirty=lblD=true
 }
 pin(){
  const b=this.marker;
  if(!b)return;
  const q=this.points[this.part],enabled=scene==='map'&&!box.className&&!TK&&this.waiting==='dest'&&q&&map2.pick;
  b.hidden=!enabled;
  if(!enabled)return;
  const id=reachS?.has(q.i)?q.i:[...(reachS||[])].pop(),to=this.map.cells[id];
  if(!to){b.hidden=true;return}
  const [x,y]=pr(cx(to),cy(to),hOf(to));
  if(b.dataset.id!==String(id)){
   b.dataset.id=id;b.textContent=q===to?lessons11[this.part][1]:'先走到这里';
   b.onclick=()=>{if(G===this&&!box.className&&!TK&&reachS?.has(id))map2.pick?.(to,false)}
  }
  b.style.transform=`translate(${Math.max(53,Math.min(vw-53,x))}px,${y}px) translate(-50%,-50%)`
 }
 attach(){
  document.body.classList.add('drill11');
  this.marker=el('<button type="button" id="aim11" hidden></button>',stage);
  this.menu=el('<button type="button" id="leave11">退出演练</button>',document.body);
  this.menu.onclick=()=>this.confirmExit();
  hud.goal.setAttribute('aria-label','重听凯尔希的演练提示');
  hud.days.innerHTML='';hud.lab.innerHTML='';hud.res.innerHTML='';$('#news').innerHTML='';
  $('#clock')?.classList.remove('al');
  this.frame()
 }
 detach(){
  document.body.classList.remove('drill11');
  this.menu?.remove();this.marker?.remove();$('#drillMenu11')?.remove();
  hud.goal.setAttribute('aria-label','主线任务');
  camTo.n=(camTo.n||0)+1;map2.key=map2.bag11=map2.use12=null;tipE.className='';
  $('#cut').className='';toastE.innerHTML='';PT.clear();drag=null;TAP=null;
  REC.length=0
 }
 paint(){
  if(G!==this||!this.menu)return;
  const {n,d}=this.step,i=Object.keys(lessons11).indexOf(this.part);
  const aim=this.points[this.part],num=this.part==='den'?'加练':String(i+1).padStart(2,'0')+' / '+String(Object.keys(lessons11).length-1).padStart(2,'0');
  const text=this.waiting==='dest'&&aim?'点击金色地标 · '+lessons11[this.part][1]:n;
  hud.goal.innerHTML=`<i>${KTI}</i><span><small>凯尔希　·　${num}　重听</small><b>${text}</b><u>${this.waiting==='dest'?'到提示格停下。步数不足时，再次行军。':d}</u></span>`;
  if(!this.B)hud.res.innerHTML='';
  else hud.res.innerHTML=resH()
 }
 review(){
  if(!this.waiting||TK||box.className||scene!=='map')return;
  this.frame();talk(lessons11[this.part][3],{lesson:1})
 }
 confirmExit(){
  if($('#drillMenu11')||G!==this)return;
  if(!this.waiting&&!TK){toast('演出结束后即可退出演练。',850);return}
  const pane=el(`<dialog id="drillMenu11"><h3>退出新手演练？</h3><p>演练下次从头开始。正式远征存档和学识都会保留。</p><div><button data-cancel>继续演练</button><button data-leave>返回主界面</button></div></dialog>`,document.body);
  const cancel=()=>{pane.close();pane.remove()};
  pane.oncancel=e=>{e.preventDefault();cancel()};$('[data-cancel]',pane).onclick=cancel;
  $('[data-leave]',pane).onclick=()=>{cancel();lobby()};
  pane.showModal()
 }
 failed(){this.finish(false,true)}
 finish(extra,failed=false){
  if(G!==this)return Promise.resolve(false);
  return new Promise(resolve=>{
   const h=el(`<section class="card summary11"><header><small>罗德岛　/　新手演练</small><h3>${failed?'重新集结':extra?'地堡已肃清':'基础演练完成'}</h3></header>
    <p>${failed?'回到本舰，重新演练行军和协同作战。':extra?'你带队通过了机关和联动台、打开了闸门，击败了守军，领到了首领宝箱。':'你在龙门买了补给和武器，亲手换装并精炼到 +1。急救、圣所、战斗和营地休整也都完成了。'}</p>
    <p>正式远征存档与学识保持不变。${failed?'':'回大厅后，可从「单人远征」启程或继续旧档。'}</p>
    <div class="bs"><button class="lv" data-home11>返回主界面</button><button class="go" data-next11>${extra||failed?'再练一次':'地牢加练'}</button></div></section>`);
   this.menu.hidden=true;
   $('[data-home11]',h).onclick=()=>{lobby();resolve(false)};
   $('[data-next11]',h).onclick=()=>{close();if(extra||failed){lobby();begin(0,null,null,true);resolve(false)}else{this.menu.hidden=false;resolve(true)}};
   open(h)
  })
 }
}

