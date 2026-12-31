/* 仅观察当前席位的操作，不发送游戏指令。 */
const guide10=(()=>{
 const list=[
 ['crew','选择职业','初次游玩可先点「新手演练」。正式出发前点头像选职业。','看高亮属性与武器是否匹配。近战承伤，弓手远程支援，术师对付高物防，辅助负责增益和治疗。点「幻化」自由换肤，点职业推荐的头像可恢复初始形象。换肤不改变技能和属性。'],
 ['launch','开启首局','主界面点「新手演练」可跟凯尔希实操。正式游玩点「开始游戏」，选中泰拉大陆后点「开始行动」。初次远征推荐初探难度。','可随机更换队友，或勾选自己操控三名干员。选好职业后点「启程」，跟随主线前进。「规则模块」可以调整下一局的玩法。'],
 ['link','联机协作','建房或加入房间，选自己的角色并准备。行动时留意倒计时。','房主先启动开房程序，队友通过同一局域网地址进游戏。双击或右键格子打开标记轮盘，用小队聊天约好集合地点。点「战绩」看三人的伤害，点里面的「行动日志」查看队友的事件。'],
 ['roll','掷步数','点「行军」掷步数。第一轮可先保留理智，往金色主线标记靠近。','点主线任务或时钟看战略简报，定位下一站。行军看速度，航行看才艺。红色警戒区可能伏击，支援范围内的队友才有机会一同参战。'],
 ['walk','选择落点','点亮起的格子前进。步数可以分开用，提前结束时每剩一步回 1 点生命。','拖动地图，滚轮缩放。掷完后、迈出第一步前，可用 1 点理智多走 1 步。移动后不能再加步。新局掷完后、迈出第一步前也能用高塔折跃盘，保留步数。仅可折跃到 7 格内已探索的安全陆地。'],
 ['focus','检定与理智','看需要命中几格。点可用检定格锁定命中，每锁一格消耗 1 理智。','例如每格 80%，三格全中约 51%。理智恢复稀少，留给关键攻击或机关。易碎武器与回复理智的招式不能锁格。每名干员每场战斗只能尝试一次理智回复招式，换武器也不能再用。'],
 ['town','进城补给','先买外勤急救包。双击商品看详情，再确认购买。留宿只恢复本人。','用本人的钱买药、住宿和冥想。留宿会结束行动。升级器皿增强药效。主线推进后装备涨价，敌人掉的钱也会增加。'],
 ['gear','整备与出售','选个人背包里的装备，查看属性和将换下的物品。出售前核对价格。','装备按白、绿、蓝、紫、金、红分六档。精炼只提高武器伤害。头、身、足、颈各限一件，和饰品、其他藏品共用六个常规位。盾牌放在额外的副手位，换上双手武器会收回背包。转交或出售前先卸下。城镇军械页可以出售，器皿工坊可以升级药具。'],
 ['meet','开战前集合','看参战队友、敌人等级和附近增援。落单时别急着迎战。','先集合再接触强敌。可选伏击时看成功率，成功能避免惊动邻敌。需要保命时选择离开或躲避。'],
 ['battle','第一回合','点招式，再点敌人。核对目标、伤害和完美效果，最后点「行动」。','优先打掉即将出手的脆弱敌人。每点物防抵消 1 点物理伤害，每点法抗抵消 1 点法术伤害，最低降到 0。多段逐段扣，穿透可绕过双防，屏障再抵消剩余伤害。全中可触发完美效果。支援招式可点友军。来不及击倒敌人时用戒备减伤。'],
 ['skills','技力与换装','技力够了再放职业技能。点「背包」选装备换装，确认后仍可出手。','单格易碎武器无法锁格。标有「全失手易损」的武器可用理智锁格。碎裂后会换上应急武器或徒手格斗，打开背包即可换装备。每次常规行动限换装一次。铳械击发后可能需要装填。'],
 ['aid','用药与复活','出手前点血条下的物品，再点「使用」。点强心复苏针可以选队友，医疗支援在背包里。','血条下两排各五格，同类物品叠放。每次常规行动可用一件道具。支援复活消耗 1 点全队医疗支援及本次出手。强心复苏针占用药次数，仍可出手。阵亡后可到信标救起，或在城镇用个人经验或源石锭转运。'],
 ['purse','分配战利品','看到账预览，选择平分、独吞或整袋交给队友。','前期平分便于大家买药。要买船或昂贵装备时可集中给一人。收款人的收入加成影响实收。单人自动领取。装备可穿戴、收下或转给队友。'],
 ['den','进入地牢','看参战名单与关卡路线，补足血量、药品，再挑战守军。','陆地地牢可集合本区或支援范围内的干员，海洞需同船同格。房间之间可整备。遇到宝箱先观察，发现拟态按队伍状态决定战斗或撤离。联动台失手，全队扣血后原地重试。闸门失败退回入口，保留通过的房间。绝境二星以上须大成功，闸门也可消耗特种破锁器。'],
 ['trap','逐人过机关','感知高可单独通过，才艺高可替全队拆除。也能让队友先过。','单独通过通常需命中两格，绝境二星以上需全中。拆除需全中，失败受伤更重。工程拆解钳可直接拆除。失误只伤本人，扣血后仍能通过。每人每间可让位一次。'],
 ['sail','购船与航行','港口购船，靠近后点船登船。点可达海面航行，点海岸登陆。','登船带上支援范围内的陆地队友。留意耐久，到港修船。海上可找补给、海岛和洞窟。守望塔周围七格免海嗣巨兽伏击，普通敌人仍会拦截。'],
 ['storm','追赶天灾','看时钟上的坍缩与灾厄，平息祸源来争取北上的时间。','全队各行动一次算一轮，白昼 10 轮、夜晚 5 轮。主线、密文板和悬赏可降低坍缩。讨伐或驱散灾厄可解除其影响。平息祸源可延后天灾并削弱最终首领。跟随主线北上击败它。'],
 ['save','存档与学识','地图点「退出」选择存档并退出。回大厅可花学识解锁新内容。','单机在地牢整备或首领宝箱前也可存档。直接退出回到上次存档。换浏览器或地址可能看不到原进度。宝箱、地牢和灾厄能给学识，新解锁的职业、奇遇与装备下局生效。']
 ];
 const gardenPages={
   launch:['出发入园','已选炎国·界园。选好职业后点「启程」，从邙山镇前往听运亭。','可以随机更换队友，也可勾选单人操控全队。由房主选图时，三人共享同一场闭园镇抚。'],
   den:['探查是非境','进入树洞，从中心向四方选路。选择邻格，沿外环探索，回到中心可以离境。','先镇抚两处守卫，再进入深处。整备时可以用药、扎营、打开背包或在单人远征中存档。'],
   storm:['岁气淤积','沿主线镇抚，清除是非境可以延缓岁气淤积。','在听运亭卜卦，循栈道到迎客楼，乘高空缆车去回望门。镇压岁息凝核，拓碑、经藏宝阁、交接拓片后前往见字祠。']
 };
 const page10=row=>G?.isJY&&gardenPages[row[0]]?[row[0],...gardenPages[row[0]]]:row;
 const by=Object.fromEntries(list.map(v=>[v[0],v])),K='terra-first-guide10',q=s=>document.querySelector(s);
 let o={};try{o=JSON.parse(localStorage.getItem(K))||{}}catch{}
 const done=new Set(Array.isArray(o.done)?o.done.filter(k=>by[k]):[]);
 let off=!!o.off,active=null,shown='',last='',target=null,reading='',back=null,pending=false;
 const save=()=>{try{if(!TEST||window.keep)localStorage.setItem(K,JSON.stringify({done:[...done],off}))}catch{}};
 const mark=k=>{if(by[k]&&!done.has(k)){done.add(k);save()}};
 const count=()=>done.size+' / '+list.length;
 const tip=el('<aside id="g10Tip" hidden aria-live="polite"></aside>',document.body);
 const book=el('<div id="g10Book" hidden><section role="dialog" aria-modal="true" aria-label="远征手册" tabindex="-1"></section></div>',document.body);
 const dlg=book.firstElementChild;
 const entry=parent=>{
  const b=el('<button type="button" class="g10Entry" aria-label="新手教学与远征手册" title="新手教学与远征手册">?</button>',parent);
  b.onclick=()=>manual(shown||last)
 };
 entry(q('#tools'));
 function queue(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;paint()})}}
 function clear(){target?.removeAttribute('data-taught10');target=null}
 function hide(){tip.hidden=true;shown='';clear()}
 function close(){book.hidden=true;dlg.replaceChildren();reading='';if(back?.isConnected)back.focus({preventScroll:true});back=null;queue()}
 function manual(id){
  if(book.hidden){back=document.activeElement;book.hidden=false;hide()}
  const source=by[id]||list.find(v=>!done.has(v[0]))||list[0],row=page10(source),index=list.indexOf(source);
  reading=row[0];
  const stats=['crew','focus'].includes(reading)?'<div class="g10Stats">'+[['str','力量','重型武器'],['int','智慧','法术'],['awr','感知','弓与陷阱'],['tal','才艺','琴与航行'],['vit','体魄','身体检定'],['spd','速度','先手与行军'],['luk','运气','特殊事件']].map(([k,n,d])=>`<div>${statIcon10(k)}<b>${n}</b>${d}</div>`).join('')+'</div>':'';
  dlg.innerHTML=`<header><strong>远征手册</strong><span class="g10Count">已学 ${count()}</span><button data-cmd="shelf">武器图鉴</button><button data-cmd="armor13">护具饰品</button><button data-cmd="back" aria-label="关闭手册">×</button></header>
   <div class="g10Read"><nav aria-label="教学目录">${list.map(page10).map(([k,n],i)=>`<button data-page="${k}" aria-current="${k===reading}"><span>${done.has(k)?'✓':String(i+1).padStart(2,'0')}</span>${n}</button>`).join('')}</nav>
   <article><div>第 ${index+1} 节　·　${done.has(reading)?'已完成':'待学习'}</div><h2>${row[1]}</h2><p>${row[2]}</p><p>${row[3]}</p>${stats}
   <button data-cmd="read">${index===list.length-1?'读完并返回':done.has(reading)?'下一节':'学会了，下一节'}</button></article></div>
   <footer><button data-cmd="retry">重新教学</button><button data-cmd="switch">${off?'继续引导':'关闭引导'}</button><span>${NET?'联机计时继续':'仅本机记录进度'}</span></footer>`;
  dlg.querySelector('[aria-current="true"]').scrollIntoView?.({block:'nearest',inline:'nearest'});dlg.focus({preventScroll:true})
 }
 window.addEventListener('keydown',e=>{
  if(book.hidden){if(e.target.closest?.('#g10Tip,.g10Entry'))e.stopPropagation();return}
  e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();close()}
  if(e.key==='Tab'){
   const bs=[...dlg.querySelectorAll('button,input,select,summary')],i=bs.indexOf(document.activeElement);
   e.preventDefault();bs[(i+(e.shiftKey?-1:1)+bs.length)%bs.length]?.focus()
  }
 },true);
 tip.onclick=book.onclick=e=>{
  if(e.target===book){close();return}
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.page){manual(b.dataset.page);return}
  switch(b.dataset.cmd){
   case 'back':close();break;
   case 'index':manual(reading);break;
   case 'armor13':{
    dlg.innerHTML=`<header><strong>护具饰品</strong><button data-cmd="shelf">武器图鉴</button><button data-cmd="index">返回手册</button><button data-cmd="back" aria-label="关闭图鉴">×</button></header><div class="arm12"></div><footer>点装备查看效果和来源<span>${NET?'联机计时继续':'按默认规则显示'}</span></footer>`;
    mountProtection13(dlg.querySelector('.arm12'),protectionCards13(k=>url('g/'+k)));
    dlg.focus({preventScroll:true});break
   }
   case 'shelf':{
    dlg.innerHTML=`<header><strong>武器图鉴</strong><button data-cmd="armor13">护具饰品</button><button data-cmd="index">返回手册</button><button data-cmd="back" aria-label="关闭图鉴">×</button></header><div class="arm12"></div><footer>基础面板 · 点武器展开招式<span>${NET?'联机计时继续':'含应急武器'}</span></footer>`;
    const target={one:'单体',spl:'溅射',all:'全敌',multi:'连击',ally:'友方',team:'全队',self:'自身'};
    const orders=new Map(META.filter(p=>p.wp).map(p=>[p.wp,p.n]));
    const list=Object.values(GEAR_).filter(o=>o.k==='w').map(o=>{
     const a=o.profile9,q=o.quality12;
     return {id:o.id9,n:o.n,img:url('g/'+o.ic),cat:weaponKind9(o).cn,skill:KIND[o.kd].cn,at:AT[a.at],hands:a.hands,dmg:o.dmg,
      desc:o.d,grade:q.n,rank:q.rank,col:q.color,hue:q.hue,ar:a.ar?'法术':'物理',spare:o.spare,fragile:o.brk,canBreak:o.breakable9,order:orders.get(o.id9),
      moves:a.moves.map(z=>({name:z.n,t:target[z.t],slots:z.s,desc:makeMove9(o,z,{on:()=>true}).d}))}
    });
    mountArmory12(dlg.querySelector('.arm12'),list);dlg.focus({preventScroll:true});break
   }
   case 'read':{mark(reading);const r=list[list.indexOf(by[reading])+1];r?manual(r[0]):close();break}
   case 'retry':done.clear();last='';off=false;save();close();break;
   case 'switch':off=!off;save();close();break;
   case 'stop':off=true;save();hide();break;
   case 'guide':manual(shown);break;
   case 'ok':mark(shown);hide();queue();break
  }
 };
 const pick=(...keys)=>keys.find(k=>k&&!done.has(k));
 const assoc={meet:'meet',den:'den',denNext:'den',trapPass:'trap',room:'den',purse:'purse',loot:'purse',event:'focus',chest:'focus',altar:'focus',mimicChoice:'den',mourn:'aid',device:'storm',relay:'focus'};
 function context(){
  if(q('#box .lo-b')){
   if(q('.lo-b .wd-g'))return [];
   if(q('.lo-b .lo-cd'))return ['link','.lo-cd'];
   if(q('.lo-md [data-g]'))return ['launch','.lo-md [data-g]'];
   if(q('.lo-md [data-so]'))return !done.has('crew')?['crew','.lo-cls button.me']:['launch','.lo-md [data-so]'];
   return []
  }
  if(!active||!q('#hud.live')||NET&&(active.seat!==NET.seat||NET.fast||NET.stale||!NET.live))return [];
  const {n}=active;
  if(q('#box .gb'))return ['gear','.gb .gt'];
  if(q('#box .bk'))return ['storm','#box .f-tlw'];
  if(n==='town'){
   if(q('#box [aria-label="确认出售装备"]'))return ['gear','.tw .detail7 footer'];
   if(q('.tw .tabs [data-t="dock"].on,.tw [data-w="boat"]'))return ['sail','.tw .bd'];
   return ['town','.tw .tabs,.tw .bd']
  }
  if(n==='combat'){
   if(!q('#bar .cb')||q('#box.on'))return [];
   if(q('.cb .kit8 .rescue8,.cb .kit8 .use7:not([hidden])'))return ['aid','.cb .rescue8,.cb .use7'];
   if(q('.cb .kit8'))return ['skills','.kit8 .gear8,.kit8 .cons7'];
   if(q('.cb .rescue8,.cb .use7:not([hidden])'))return ['aid','.cb .rescue8,.cb .use7'];
   if(!done.has('battle'))return ['battle','.cb [data-go]'];
   if(!done.has('skills')&&q('.cb [data-m="skill"]'))return ['skills','.cb [data-m="skill"]'];
   return ['focus','.cb .dice.can']
  }
  if(n==='plan'||n==='dest'){
   if(q('#box.on'))return [];
   if(n==='dest')return active.fly?[]:['walk','#bar .dl>p'];
   if(q('#bar [data-k="board"]'))return ['sail','#bar [data-k="board"]'];
   if(q('#bar [data-k="den"]'))return ['den','#bar [data-k="den"]'];
   const k=pick('roll','focus',q('#bar [data-k="town"]')&&'town','storm','gear',NET&&'link',!NET&&'save');
   return [k,{roll:'#bar [data-k="roll"]',focus:'#bar .dice.can',town:'#bar [data-k="town"]',storm:'#clock',gear:'#bk',link:'.say7',save:'#rmb'}[k]]
  }
  return [assoc[n],{meet:'.mtc .crew',den:'.dn .crew',denNext:'.dn header',purse:'.decide7 footer',trapPass:'.trap8 .op',loot:'#box .ct'}[n]||'#box .dice,#box .op,#box .card h3']
 }
 function place(elm){
  const W=window.innerWidth,H=window.innerHeight,combat=active?.n==='combat';
  const avoid=q('#box.on .card')?'#box .card,#nbar.on':'#bar .pn,#tb>*,#team,#mqb,#ord,#nbar.on,#panel7:not([hidden]),#talk,.hb,.q-bn,#news>*,#radio7:not([hidden])';
  const occupied=[elm,...document.querySelectorAll(avoid)].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height);
  for(const narrow of [false,true]){
   tip.classList.toggle('compact10',narrow);
   const w=tip.offsetWidth,h=tip.offsetHeight;
   const clash=(x,y)=>occupied.some(r=>x+w+5>r.left&&x-5<r.right&&y+h+5>r.top&&y-5<r.bottom);
   for(const y of [68,10,H-h-12,124,H-h-96,182,H/2-h/2]){
    if(y<4||y+h>H-4||combat&&y+h>H*.32)continue;
    for(const x of combat?[(W-w)/2,10,W-w-10]:[10,W-w-10,(W-w)/2]){
     if(x<4||x+w>W-4||clash(x,y))continue;
     tip.style.left=x+'px';tip.style.top=y+'px';return
    }
   }
  }
  tip.hidden=true
 }
 function paint(){
  const home=q('#box .lo-b .ti');
  if(home&&!home.querySelector('.g10Entry'))entry(home.querySelector('h1')||home);
  const slot=home||document.body;
  if(tip.parentElement!==slot)slot.appendChild(tip);
  if(WorkshopPlay.choosing||G?.wsClient||document.body.classList.contains('drill11')||off||!book.hidden||done.size===list.length){hide();return}
  const [k,sel]=context(),elem=k&&sel&&q(sel);
  if(!elem||done.has(k)){hide();return}
  if(target!==elem){clear();target=elem;target.setAttribute('data-taught10','')}
  if(shown!==k||tip.dataset.num!==count()){
   shown=last=k;tip.dataset.num=count();
   tip.innerHTML=`<div><b>${page10(by[k])[1]}</b><button data-cmd="guide" title="查阅远征手册">手册 ${count()}</button><button data-cmd="ok">知道了</button><button data-cmd="stop" aria-label="跳过全部教学" title="关闭引导，可在手册重新开启">×</button></div><p>${page10(by[k])[2]}</p>`
  }
  tip.hidden=false;
  if(!home)place(elem);else tip.classList.remove('compact10')
 }
 const obs=new MutationObserver(changes=>{
  if(changes.some(c=>!tip.contains(c.target)))queue()
 });
 for(const s of ['#box','#bar'])obs.observe(q(s),{childList:true,subtree:true});
 obs.observe(q('#hud'),{attributes:true,attributeFilter:['class']});
 window.addEventListener('resize',queue);
 document.addEventListener('click',e=>{
  if(WorkshopPlay.choosing||G?.wsClient||document.body.classList.contains('drill11')||off||!book.hidden)return;
  const hit=s=>e.target.closest?.(s);
  if(hit('.lo-cls button:not(.f-lo),[data-so]'))mark('crew');
  if(hit('.lo-md [data-g],.lo-md [data-o]')){mark('crew');mark('launch')}
  if(hit('.lo-cd [data-cp],.say7,.lo-md [data-s],.lo-md [data-rd]'))mark('link');
  if(active&&hit('#box .bk .x'))mark('storm');
  if(active&&hit('#box .gb .x'))mark('gear');
  if(active&&hit('#bar .dice.can button,#box .dice.can button'))mark('focus');
  queue()
 },true);
 queue();
 return {
  manual,
  prompt(n,d){
   const ok=d.m&&(NET?d.m.i===NET.seat:isMe(d.m));
   active=ok?{n,seat:d.m.i,fly:d.fly||d.warp}:null;queue();return active
  },
  end(t,v){
   if(!t||t!==active)return;
   active=null;
   if(!off&&!v?.auto&&(!NET||!NET.fast&&!NET.stale)){
    if(t.n==='plan'){if(v?.act==='roll')mark('roll');if(v?.act==='board')mark('sail')}
    else if(t.n==='dest'&&!t.fly)mark('walk');
    else if(t.n==='combat')mark(v?.act==='use'||v?.act==='revive'?'aid':v?.act==='skill'||v?.act==='swap'?'skills':'battle');
    else if(t.n==='town')mark(v?.act==='boat'?'sail':v?.act==='sell'?'gear':'town');
    else if(t.n==='purse'||t.n==='trapPass'||t.n==='meet'||t.n==='den')mark(assoc[t.n])
   }
   hide();queue()
  }
 }
})();

// 共用图鉴只读取基础资料，不生成局内物品，不读取其他玩家的背包。
function mountArmory12(root,list,withLinks=false){
 const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const option=(label,value='')=>`<option value="${safe(value)}">${safe(label)}</option>`;
 const grades=[...new Map(list.map(v=>[v.rank,v])).values()].sort((a,b)=>a.rank-b.rank);
 const mode=(v)=>v.spare?'应急':v.id==='g_wander12'?'职业初始':v.rank===6?'学识解锁':v.fragile?'易碎':v.canBreak?'易损':'常规';
 const source=v=>v.spare?(v.id==='g12_fist00'?'新式易损武器全失手后自动切换':'对应武器破损时自动切换'):
  v.id==='g_wander12'?'流浪者初始武器':(v.rank===6?'解锁「传奇军械池」后，':'')+'商店或战利品'+
  (v.fragile?' · 须开启易碎武器规则':'')+(v.order?' · 解锁「'+v.order+'」后也可订购':'');
 const count=list.length;
 root.innerHTML=`<div class="ar12f">
  <input type="search" aria-label="搜索武器" placeholder="${withLinks?'武器、招式、效果或 Wiki 英文名':'名称、类型、效果或招式'}" autocomplete="off" spellcheck="false">
  <select aria-label="武器品质">${option('全品质')+grades.map(v=>option(v.hue+' · '+v.grade,v.rank)).join('')}</select>
  <select aria-label="检定属性">${option('全属性')+[...new Set(list.map(v=>v.at))].map(v=>option(v,v)).join('')}</select>
  <select aria-label="获取类别">${option('全类别')+['常规','职业初始','学识解锁','易碎','易损','应急'].map(v=>option(v,v)).join('')}</select>
  <output aria-live="polite"></output>
 </div><div class="ar12list" tabindex="-1"></div>`;
 const [input,rk,stat,type]=root.querySelectorAll('input,select');
 const grid=root.querySelector('.ar12list'),num=root.querySelector('output');
 const rows=list.map(v=>{
  const label=[v.at,v.hands===2?'双手':'单手',v.cat].join(' · '),from=source(v),m=mode(v);
  const search=[v.n,label,v.desc,v.skill,v.ar,v.grade,v.hue+'色',m,v.ref?.name,v.ref?.type,v.id,from,...v.moves.flatMap(x=>[x.name,x.desc,x.t])].join(' ').toLowerCase();
  return {v,label,from,m,search}
 }).sort((a,b)=>Number(!!a.v.spare)-Number(!!b.v.spare)||b.v.rank-a.v.rank);
 const card=({v,label,from})=>`<details style="--ink:${v.col}"><summary>
  <img src="${v.img}" width="58" height="58" alt=""><span><b>${safe(v.n)}</b><small>${safe(label)}</small></span>
  <em>${v.spare?'应急':v.grade}<small>${v.dmg} ${v.ar}</small></em></summary>
  <div class="ar12info"><div>${safe(from)}</div><div>专精 · ${safe(v.skill)}${v.desc?'　'+safe(v.desc):''}</div>
   ${v.moves.map(x=>`<div class="ar12move"><b>${safe(x.name)}</b>${x.slots} 格 · ${x.t}<small>${safe(x.desc)}</small></div>`).join('')}
   ${withLinks?(v.ref?`<a href="${safe(v.ref.url)}" target="_blank" rel="noopener noreferrer">${safe(v.ref.name)} ↗</a>`:'<div>原有泰拉装备 · 无独立对应条目</div>'):''}
  </div></details>`;
 function draw(){
  const terms=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const picked=rows.filter(({v,search,m})=>(!rk.value||rk.value===String(v.rank))&&(!stat.value||stat.value===v.at)&&(!type.value||type.value===m)&&terms.every(s=>search.includes(s)));
  num.textContent=picked.length+' / '+count;
  grid.innerHTML=picked.map(card).join('')||'<div class="ar12empty">没找到匹配的武器。试试清空关键词或放宽筛选。</div>';
  grid.scrollTop=0
 }
 input.oninput=draw;rk.onchange=stat.onchange=type.onchange=draw;draw()
}

// 只读图鉴使用基础数据，不依赖当前局已开启的规则或学识。
function protectionCards13(image){
 const list=Object.values(GEAR_).filter(o=>o.k==='r').map(o=>{
  const q=o.quality12;
  const channel=o.uq?'灾厄讨伐':o.lk==='leg2'?'传奇遗物池':o.curse?'诅咒藏品':'常规获取';
  const how=o.uq?'讨伐对应的灾厄首领后获得':o.lk==='leg2'?'先用学识解锁「传奇遗物池」，再从高阶商店或战利品取得':o.curse?'在夜市或诅咒事件中寻找':'城镇货架、战利品或熔铸';
  const equip=o.sl==='off'?'副手 · 限单手武器，开启装备部位规则后出现':FIXED_SLOT.has(o.sl)?SLOT[o.sl]+' · 同部位限一件':'常规位 · 可借用其他空位';
  return {id:o.id13,n:o.n,ic:o.ic,img:image(o.ic),cat:o.type13,slot:o.sl,channel,how,equip,
   rank:q.rank,grade:q.n,hue:q.hue,col:q.color,desc:o.d,preview:o.d.split(/[。；｜]/)[0],marked:!!o.ref13}
 });
 for(const [i,o] of VESSELS13.entries()){
  const q=o.quality12,p=RULE.pipe;
  list.push({id:o.ic,n:o.n,ic:o.ic,img:image(o.ic),cat:'药用器皿',slot:'vessel',channel:'器皿工坊',how:i?'城镇器皿工坊 · 由「'+PIPES[i-1]+'」升级':'远征初始器皿',
   equip:'个人专属 · 不占装备位',rank:q.rank,grade:q.n,hue:q.hue,col:q.color,
   desc:`外勤急救包回复生命 ${Math.round(p.heal[i]*100)}%。理智合剂恢复 ${p.san[i]} 理智。群体诊疗比例 ${Math.round(p.party[i]*100)}%。`,
   preview:i+' 级',marked:false})
 }
 return list
}
function mountProtection13(root,list,links=false){
 const html=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const opt=(n,v='')=>`<option value="${html(v)}">${html(n)}</option>`;
 const grades=[...new Map(list.filter(v=>v.slot!=='vessel').map(v=>[v.rank,v])).values()].sort((a,b)=>a.rank-b.rank);
 const cats=['头部','躯干','足部','盾牌','项链','饰品','副手','行装','典籍','信物','药用器皿'];
 const filter=['常规获取','传奇遗物池','灾厄讨伐','诅咒藏品','器皿工坊'];
 root.innerHTML=`<div class="ar12f">
  <input type="search" aria-label="检索护具和饰品" placeholder="${links?'装备、效果、部位或 Wiki 名称':'装备、效果、部位'}" autocomplete="off" spellcheck="false">
  <select aria-label="装备部位">${opt('全部位')+cats.map(c=>opt(c,c)).join('')}</select>
  <select aria-label="装备品质">${opt('全品质')+grades.map(v=>opt(v.hue+' · '+v.grade,v.rank)).join('')}</select>
  <select aria-label="来源">${opt('全来源')+opt('一代对照','ref')+filter.map(c=>opt(c,c)).join('')}</select>
  <output aria-live="polite"></output>
 </div><div class="ar12list ar13list"></div>`;
 const [input,cat,rank,origin]=root.querySelectorAll('input,select'),grid=root.querySelector('.ar12list'),num=root.querySelector('output');
 const data=list.map(v=>({v,search:[v.id,v.n,v.cat,v.equip,v.desc,v.grade,v.hue+'色',v.how,v.preview,v.channel,v.ref?.name].join(' ').toLowerCase()}))
  .sort((a,b)=>b.v.rank-a.v.rank||cats.indexOf(a.v.cat)-cats.indexOf(b.v.cat));
 function card(v){
  return `<details style="--ink:${v.col}"><summary><img src="${v.img}" alt="" width="58" height="58" loading="lazy">
  <span><b>${html(v.n)}</b><small>${html(v.cat)} · ${html(v.preview)}</small></span>
  <em>${v.grade}<small>${html(v.channel==='常规获取'?v.hue+'色':v.channel)}</small></em></summary>
  <div class="ar12info"><div class="aff13">${html(v.desc)}</div>
   <div>${html(v.equip)}</div><div>${html(v.how)}</div>
   ${links&&v.ref?`<a href="${html(v.ref.url)}" target="_blank" rel="noopener noreferrer">${html(v.ref.name)} ↗</a>`:''}
  </div></details>`
 }
 function draw(){
  const keys=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const picked=data.filter(({v,search})=>(!cat.value||cat.value===v.cat)&&(!rank.value||rank.value===String(v.rank))&&
   (!origin.value||(origin.value==='ref'?v.marked:v.channel===origin.value))&&keys.every(t=>search.includes(t)));
  num.textContent=picked.length+' / '+data.length;
  grid.innerHTML=picked.map(({v})=>card(v)).join('')||'<div class="ar12empty">没找到匹配的装备。试试清空关键词或放宽筛选。</div>';
  grid.scrollTop=0
 }
 input.oninput=draw;cat.onchange=rank.onchange=origin.onchange=draw;draw()
}

