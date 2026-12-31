/* 所有预览只读，投钱、战斗行动与钱效均在 Game 中结算。 */
const GardenCopper=(()=>{
 const table=JY_DATA2.cash,keys=Object.keys(table),hint=['助战、破防或加速','护身或强化阵列','利弊并存，敌我同变'];
 const color=k=>['#fbadb9','#a0dfdc','#ffbd7a'][JY_KINDS2.indexOf(table[k].kind)];
 const art=(k,em=true)=>`<span class="jyDisk2" style="--metal:${color(k)};--rim:url('${jyImage2(em?'box3':'box2')}');--halo:url('${jyImage2('box1')}')"><img src="${jyImage2('cash/'+k)}" alt="${table[k].name}"></span>`;
 const effect=(k,j)=>{
   if(j?.box5)return Chest5.effect(k,j);
   if(!j)return JY_CASH2[k];
   if(k==='R_11')return '依投钱时持锭量，全队行动加速 '+j.cap+'%';
   if(k==='F_13')return '全队行动加速 '+jyMoneyPct2(j,k)+'%';
   if(k==='F_10')return '全队攻击 +'+jyMoneyPct2(j,k)+'%';
   return JY_CASH2[k]
 };
 const row=(coins,compact=false)=>{
   if(G?.jy5)return Chest5.row(coins,compact);
  const j=G.sx.jy,res=coins&&j.cash,keys=res||JY_CHEST2.map(a=>a[0]);
  return `<div class="jyBox2${compact?' compact2':''}${coins?' opened2':''}">${keys.map((k,i)=>{
   const c=table[k],m=G.team[i];
   const text=res?effect(k,j):G.jy2?hint[i]:'随席位定晦明';
   return `<div style="--metal:${color(k)}" title="${res?esc(c.verse):G.jy2?'本类随机投出一枚':'只定初相'}">
     ${art(k,!!res)}<b>${res?c.name:G.jy2?c.kind:'第'+(i+1)+'席'}${res?'<small>'+c.kind+'</small>':''}</b>
     <div class="jyPair2">${m?av(m)+esc(m.cn):''}${coins?'<strong class="'+(coins[i]?'light':'')+'">'+jySide(coins[i])+'</strong>':''}</div>
     <p>${text}</p></div>`
  }).join('')}</div>`
 };
 const report=()=>{
   if(G?.jy5)return Chest5.report();
  const j=G.sx.jy;if(!G.jy2||!j.cash)return '';
  const live=j.cast===G.day;
  return `<section class="jyReport2${live?'':' faded2'}"><b>听运亭　/　${live?'今日钱效':'钱效已过期，晦明保留'}</b><small>第 ${j.cast} 日　·　累计卜算 ${j.times} 次</small>${row(j.coins,true)}
  <p>已击破雕伥 ${j.sculptures} 尊，累计赏金 ${j.pay} 锭。${j.trials.length?'已通过 '+j.trials.map(esc).join('、')+'。':''}</p></section>`
 };
 function book(modal,b){
   if(!G?.isJY||G.jy5||document.body.classList.contains('lob-on'))return Chest5.catalog(modal,b);
  const h=modal('藏钱木盒',`<div class="lookup15"><input type="search" placeholder="搜索名称、钱文或效果" aria-label="查找通宝"><output></output></div>
   <nav class="jyTabs2">${['本局可投',...JY_KINDS2,'全部'].map((n,i)=>`<button data-sort2="${i}">${n}</button>`).join('')}</nav>
   <div class="jyShelf2"><div class="jyCashList2"></div><article class="jyVerse2"></article></div>
   <footer>听运亭每天投一次。各取一枚花钱、衡钱、厉钱，钱效全队共享，次日失效。</footer>`,'jyIndex2 jyLibrary2',b);
  const input=$('input',h),grid=$('.jyCashList2',h),info=$('.jyVerse2',h);
  let filter=0,current='F_10';
  const show=k=>{
   current=k;
   for(const v of $$('[data-money2]',grid))v.setAttribute('aria-pressed',String(k===v.dataset.money2));
   const c=table[k];
   info.innerHTML=c?`${art(k)}<h3>${c.name}</h3><small style="color:${color(k)}">${c.kind}　/　${k.replaceAll('_','·')}</small><blockquote>${esc(c.verse).split('　').map(v=>'<span>'+v+'</span>').join('')}</blockquote>
    <p><b>${JY_CASH2[k]?'听运亭 · 可投':'钱谱收录'}</b>${effect(k)||'仅供查阅，本局不会投出。'}</p><p><b>界园原效</b>${esc(c.effect)}</p>`:'';
   info.scrollTop=0
  };
  const draw=()=>{
   const s=input.value.trim();
   const list=keys.filter(k=>{
    const c=table[k];
    return (!filter?JY_CASH2[k]:filter===4||c.kind===JY_KINDS2[filter-1])&&[c.name,c.kind,c.verse,c.effect,effect(k)].join(' ').includes(s)
   }).sort((a,b)=>JY_KINDS2.indexOf(table[a].kind)-JY_KINDS2.indexOf(table[b].kind));
   for(const v of $$('[data-sort2]',h))v.setAttribute('aria-pressed',String(+v.dataset.sort2===filter));
   grid.classList.toggle('jyTwelve2',!filter);
   $('output',h).textContent=list.length+' / '+keys.length+' 枚';
   grid.innerHTML=list.map(k=>`<button data-money2="${k}" style="--metal:${color(k)}"><img src="${jyImage2('cash/'+k)}" alt=""><small>${table[k].kind}${JY_CASH2[k]?' · 可投':''}</small><b>${table[k].name}</b></button>`).join('')||'<p>无匹配结果</p>';
   grid.scrollTop=0;show(list.includes(current)?current:list[0])
  };
  grid.onclick=e=>{const v=e.target.closest('[data-money2]');if(v)show(v.dataset.money2)};
  $('.jyTabs2',h).onclick=e=>{const v=e.target.closest('[data-sort2]');if(v){filter=+v.dataset.sort2;draw()}};
  input.oninput=draw;draw()
 }
 return {row,report,book,effect}
})();

const GardenFightUI=(()=>{
 function pose(u,clip){
  const a=u.a;if(!a?.sp||a.dead)return;
  const active=clip&&!StrikeArt.reduce()?clip:'';
  if(jyBrother2(u.k)){
   GardenActors.form(a,u.j2.stone?'A_Idle':'B_Idle',active);return
  }
  const swap=(idle,changes)=>{
   if(!a.has(idle))return;
   a.m={...a.m,a:{...a.m.a,...changes}};GardenActors.form(a,idle,active)
  };
  if(u.d?.jx!=null&&u.j5){
    const i=u.d.jx,second=u.j5.phase===2;
    if(i===40&&!u.j2.air)return swap('Idle_02',{attack:{loop:'Attack_02'},move:{loop:'Move_02'},die:'Die_02'});
    if(second){
      if(i===0)return swap('Idle',{attack:{loop:'Attack_02'},skill:{loop:'Skill_01_02'}});
      if(i===49)return swap('Idle',{move:{loop:'Move_2'}});
      if(i===69)return swap('C2_Idle',{move:{loop:'C2_Move'},attack:{loop:'C2_Attack'},skill:{loop:'C2_Skill_1'},die:'C2_Die'});
      if(i===79)return swap('Idle2',{attack:{loop:'Attack2'},move:{loop:'Move2'}});
      if(i===82)return swap('B_Idle',{attack:{loop:'B_Attack'},move:{loop:'B_Move'},skill:{loop:'B_Skill'},die:'B_Die'})
    }
   }
   if(u.k==='jyWang'&&G.B?.final3?.phase===2){
   swap('C_Idle',{move:{loop:'C_Move'},attack:{loop:'C_Attack'},skill:{loop:'C_Skill_1'},die:'C_Die'});return
  }
  if(u.k==='jyHou'&&u.j3?.rage){
   swap('Idle_B',{attack:{loop:'Skill_B'},skill:{loop:'Skill_2_B'},die:'Die_B'});return
  }
  if(u.k==='jyBa'){
   const p=u.j2.air?'1':'2';
   swap('Idle_'+p,{die:'Die_'+p,move:{loop:'Move_'+p}});return
  }
  if(jyMoon2(u.k)){
   const p=u.j2.air?'A':'B';
   swap('Idle_'+p,{die:'Die_'+p,move:{loop:'Move_'+p},attack:{loop:'Attack_'+p},skill:{loop:'Skill_'+p}});return
  }
  if(u.k==='jyBeast'&&u.j2.spent){
   swap('B_Idle',{die:'B_Die',move:{loop:'B_Move'}});return
  }
  if(u.k==='jyYi'&&G.B?.jy.step===2)a.m={...a.m,a:{...a.m.a,attack:{loop:'Attack_2'}}};
  if(active)GardenActors.preview(a,active)
 }
 function status(u){
  const a=u.j2;if(!a)return '';
  const label=(txt,tip,color='#ffdea1',img='')=>`<i class="jyStat2" style="--c:${color}" title="${tip}">${img?' <img src="'+img+'" alt="">':''}${txt}</i>`;
  let extra=GardenFinalUI.status(u,label);
   const st=u.j5;
   if(st){
     if(u.foe){
       if(st.pieces||u.d.jx===12)extra+=label('余 '+u.hp+' 段',st.prop8?'每命中一格打碎一段，多出的命中接着打下一件。':'需逐段击破，单次伤害只扣一段。','#9feaed');
       if(st.phase===2)extra+=label('二阶段',u.d.tip,'#ffb489');
       if(st.charge)extra+=label('蓄力',u.d.tip,'#ff9b88');
       if(st.ammo>0)extra+=label('余 '+st.ammo,u.d.tip,'#bce4fb');
       if(jyGuard5(u))extra+=label('掩护',u.d.tip,'#9feaed')
     }else{
       if(st.erosion)extra+=label('侵蚀 '+st.erosion,'每层额外承受 10% 伤害','#ffac9e');
       if(st.neural)extra+=label('神经 '+st.neural,'神经损伤积累后将眩晕','#a7cdfe');
       if(st.necrosis)extra+=label('凋亡 '+st.necrosis,'凋亡损伤积累后会受到持续伤害','#f9b7ef')
     }
   }
  if(!u.foe){
   if(a.held)return label('吞噬中','击倒似兽后脱身','#fab5ab');
   return extra+(a.paper?G.jyF?label('受符 · 封行动','下一次行动会被封住，并流失少量生命。队友可以花一次行动揭符，两人各回复 1 点技力。','#ffb698',foeIcon15('jySlip')):label('受符 '+a.paper,'技能封印。出手时流失生命，普攻每命中一格清除 3 点。亦可花一次行动揭符。','#ffb698',foeIcon15('jySlip')):a.free8?label('免符 '+a.free8,'接下来 '+a.free8+' 次行动不会再受符。','#bfe8c9'):'')+
    (a.hook?label('近身','天师牵引，暂按近战结算'):'')+(a.duel?label('对峙','炭长矛或桓君拦路，所受伤害提高'):'')
  }
  if(a.stone||a.safe)return '';
  return extra+(a.aura?label(G.B?.final3?.id===4?'古雕伥':'雕伥','行动加速 25%，来自远处的物理与法术伤害减少 75%','#ffdda0',jyImage2('seal')):'')+
   (a.air?label('悬浮',u.k==='jyXi'?'闪避 50%。晕眩或冻结可使其落地。':'悬浮状态','#aae3f8'):'')+
   (a.rush||a.hastened?label('加速','行动加速 50%'):'')+(a.grown?label('强身','攻击与最大生命提高 50%'):'')+
   (a.ate>=0?label('吞噬',G.B.team[a.ate].cn+'无法行动','#ffcea0',url('v/'+lkI(G.B.team[a.ate].m))):'')
 }
 function intent(u,i,e,t){
  const a=u.j2;
  const title=u.j5?.sleep?'假死':u.j5?.passenger?'车中':a.stone?'雕像 · 待醒':a.safe?'药剂喷洒':u.k==='jyBa'?'震荡 '+a.hits+'/15':u.k==='jyLiang'?'合击 '+(G.B.jy?.pair||0)+'/6':i.title;
  if(!title)return '';
  const image=x=>x&&jyUp2(x)?av(x.m):'';
  return `<span class="it jyIntent2 ${a.stone?'z':a.safe?'n':e?'a':'w'}" title="${esc(u.d.tip)}">${title}${e?' '+e:''}${image(t)}${image(i.other)}</span>`
 }
 function summary(F,t){
  const r=F.garden2;
  const z=F.final3,extra=z?GardenFinalUI.hint(F,t)[2]:'';
  return [extra,z?.id===3?'同列两子失气，横排三子引发全场术击。每次行动可转相一次。':'',r.hp&&z?.id!==4?'雕伥使敌人加速 25% 并抵消 75% 远程伤害，击破后胜利多得 4 锭。':'',
   G.jyF?G.up().some(o=>o.j2.paper)?'受符的队员下一次行动会被封住。花一次行动揭符，两人各回复 1 点技力。':'':t.j2.paper?'受符封印职业技能，每次普攻命中一格消去 3 点。':'',
   r.cash.map(k=>JY_DATA2.cash[k].name+' · '+GardenCopper.effect(k,G.sx.jy)).join('。')].filter(Boolean).join('　')
 }
 function options(row,F,t){
  const r=F.garden2;
  const peel=G.up().filter(o=>o.j2.paper);
  if(peel.includes(t))peel.unshift(...peel.splice(peel.indexOf(t),1));
  const card=(key,img,title,sub,desc)=>`<button type="button" class="bt jyOp2" data-m="${key}" title="${desc}"><img src="${img}" alt=""><span><b>${title}</b><small>${sub}</small></span></button>`;
  const d=G.jyStoneDmg2(t);
  const ancient=F.final3?.id===4;
  row.insertAdjacentHTML('afterbegin',(r.hp&&ancient?card('jySmash',jyImage2('seal'),'破古雕伥',Math.min(d,r.hp)+' / '+r.hp,'消耗一次行动。击破后解除保护，全队获得屏障与增伤。'):r.hp?card('jySmash',jyImage2('seal'),'击破雕伥',Math.min(d,r.hp)+' / '+r.hp+' · 4 锭','消耗一次行动。'+(G.jyNear2(t)?'近战全额伤害':'远程伤害降低 75%')+'，击破解除光环，战胜后额外分配 4 锭。'):'')+
   (peel.length?card('jyPeel',foeIcon15('jySlip'),'揭符',peel.length>1?peel.length+' 人受符':peel[0].cn+(G.jyF?' · 下次行动被封':' · '+peel[0].j2.paper),G.jyF?'消耗本次行动替队友揭符。两人各回复 1 点技力。':'消耗一次行动，解除一名队员的受符封印。'):''));
  return peel
 }
 function confirm(h,key,draw,fin,F,t,peel){
  const smash=key==='jySmash',r=F.garden2,ancient=F.final3?.id===4;
  const pane=$('.cw',h),pick=smash?[null]:peel;
  $('.bs .sel',h)?.classList.remove('sel');
  $('[data-m="'+key+'"]',h)?.classList.add('sel');
  clearTargets();for(const u of [...F.team,...F.foes])if(u.a)u.a.ring.visible=false;
  const tip=ancient?'古雕伥 '+r.hp+' / '+r.max+'　全队屏障与增伤':smash?'雕伥 '+r.hp+' / '+r.max+'　'+(G.jyNear2(t)?'近战全额':'远程减伤 75%')+'　胜利 +4 锭':G.jyF?'揭符后队友照常行动，两人各回 1 技力':'揭符可解除封印和持续术伤';
  $('.dw',h).innerHTML=`<span class="jyPay2"><i>${tip}　</i>消耗本次行动</span>`;
  pane.innerHTML=`<div class="jyOffer2"><span>${ancient?(G.jyNear2(t)?'近战全额。':'远程减伤 75%。')+'击破后全队获屏障，后两次行动增伤 20%。':smash?'雕伥 · 剩余 '+r.hp+'。'+(G.jyNear2(t)?'近身全额伤害':'远程伤害降低 75%')+'，击破后解除光环并在战胜时额外分配 4 锭。':G.jyF?'揭下便符，队友下一次行动不再被封，两人各回复 1 点技力。':'揭下便符，解除封印与持续术伤。也可普攻，每命中一格消去 3 点。'}</span>
   <button type="button" data-cancel2>取消</button>${pick.map((u,i)=>`<button type="button" class="go" data-confirm2="${i}">${smash?'攻击 · '+Math.min(G.jyStoneDmg2(t),r.hp):u.cn+' · 揭符'}</button>`).join('')}</div>`;
  $('[data-cancel2]',pane).onclick=draw;
  for(const b of $$('[data-confirm2]',pane))b.onclick=()=>{sfx('confirm');fin(smash?{act:key}:{act:key,target:F.team.indexOf(peel[+b.dataset.confirm2])})}
 }
 function links(){
  return `<nav class="jyLinks2"><button type="button" data-jyinfo2="enemy">界园敌人情报</button><button type="button" data-jyinfo2="cash">藏钱木盒</button>${G.jy3?'<button type="button" data-jyinfo2="end">见字图册</button>':''}</nav>`
 }
 function bind(h){
  for(const button of $$('[data-jyinfo2]',h))button.onclick=()=>Desk15.gardenBook(button.dataset.jyinfo2,button,button.dataset.actor2)
 }
 function lookup(F){
  const text=F.final3?'ISW-DF　'+JY_DATA3.ends[F.final3.id].stage:F.garden2.trial||'敌方编队';
  const seen8=new Set(),units=F.foes.filter(f=>{const n=f.j5?.prop8?f.cn:f.k;return G.enemies[f.k]&&!seen8.has(n)&&seen8.add(n)}).map(f=>{const d=f.j5?.prop8?f.d:G.enemies[f.k];return `<button type="button" data-jyinfo2="enemy" data-actor2="${f.j5?.prop8?F.foes[f.j5.from8]?.k||f.k:f.k}">${f.j5?.prop8?`<img class="av" alt="" src="${foeIcon15(d.id)}">`:fo(f.k)}<span><b>${d.cn}</b><small>${esc(d.tip)}</small></span></button>`}).join('');
  const region=F.final3?GardenGauge4.finale(F.final3.id):F.den?'是非境':GardenGauge4.here(F.q);
  const h=el(`<div class="card lg_"><header><h3>界园战况　/　${text}</h3><button class="x" aria-label="关闭">×</button></header><div class="chartHeight4 ${GardenGauge4.style(region)}">${region}　${GardenGauge4.measure(region)}</div>${links()}<div class="jyLine2">${units}</div>${GardenCopper.report()}</div>`);
  $('.x',h).onclick=()=>{sfx('click');close()};bind(h);open(h,1)
 }
 return {pose,status,intent,options,summary,confirm,bind,links,lookup}
})();
