/* 轮到人来决定的时候：赶路、宝箱、奇遇、圣所、遇敌、祸源里的房间、战斗 */
const planTip=m=>{if(G.practice)return G.step.d;const l=daysToStorm(),e=G.brain.eta(m),q=G.q(m);const D=G.team.filter(o=>o.dead);if(D.length&&G.on('life'))return `${D.map(o=>o.cn).join('、')}已倒下：${G.hope>0?`抵达求救信标所在地块，消耗 1 次医疗支援即可救起（剩余 ${G.hope} 次）`:'医疗支援已用尽，可在城市诊所用本级经验或源石锭安排转运'}。`;if(q.sea)return G.on('ship')?`航行采用才艺检定，移动力额外 +${3+(G.boat?BOATS[G.boat.k|0].sp:0)}；船体耐久 ${G.boat?G.boat.hp+'/'+G.boat.max:'—'}，归零即沉没。深水区滞留过久可能引来海嗣巨兽。`:'海域航行每回合移动力额外 +3；停靠海岸后向陆地移动 1 步即可登陆。';if(q.cl)return G.isJY?'岁气祸乱区内每回合损失生命，叠加侵蚀。镇压凝核后请尽快离开。':'当前身处天灾云域，每回合持续流失生命并叠加源石尘，夺取目标后请尽快撤离。';const ail=Object.keys(m.ail)[0];if(ail)return `已染上${AIL[ail].n}${ail==='dust'?`（剩余 ${m.ail.dust} 层）`:''}：${AIL[ail].d}。请使用${AIL[ail].cure}或前往城镇旅舍治疗。`;if(roundsAfterThis()<=e+3)return G.isJY?`岁气已近淤积。距${GardenJournal.goal(G)}约 ${journeyDays(e)} 天，${mqT(G.step)}。`:`距原初之地预计还需 ${journeyDays(e)} 天路程，天灾${l>0?`将于 ${G.stormIn()} 轮后降临`:'已然降临'}，请尽快北上！`;if(G.mq.s<1)return '点击检定格可消耗理智锁定命中。每命中 1 格加 1 步，主动结束时每余 1 步回复 1 生命。';return `当前战略目标：${mqT(G.step)}。`};
/* 带 3D 小景的卡片 */
const pic=(k,c)=>`<div class="pic" style="--c:${c||RINGC.event}"><img alt="" src="${m3(k,300,240)}"></div>`,ROADP={slide:'r_slide',thief:'r_thief',acid:'r_acid',bog:'bog',chill:'icehole',whisper:'r_whisper',patrol:'r_patrol',messenger:'r_patrol',stampede:'herd',dust_gust:'r_acid',toll:'r_patrol',mirage:'r_whisper',mudslide:'r_slide',peddler:'stall'};
/* 一行选项：左边是名字和说明，中间是判定格子，右边是按钮 */
function optRow(to,{n,s,go='确认',at,m,c=3,need=2,ex=0,off,fn,b,stay,nf}){nf=nf==='forced'||nf&&G.on('nofoc');const e=el(`<div class="oo${b?' '+b:''}"><div><b>${n}</b><small></small></div><div class="dw"></div><button type="button" class="go" ${off?'disabled':''}>${go}</button></div>`,to),S=$('small',e);let d=null;if(at){const N=c+ex,up=f=>S.textContent=`${s||''}${nf?'不可专注的':''}${AT[at]}检定${need?`（需命中 ${need} 格，当前成功率 ${pct(G.st(m,at),N,need,f)}%）`:''}${need!==N?`　完美 ${pct(G.st(m,at),N,N,f)}%`:''}`;d=dice(N,G.st(m,at),off||nf||m.human&&!isMe(m)?0:Math.min(N,m.san),0,up,{nf});up(0);$('.dw',e).insertAdjacentHTML('afterbegin',statIcon10(at));$('.dw',e).appendChild(d)}else S.textContent=s||'';$('.go',e).onclick=()=>{sfx('confirm');if(!stay)close();fn(d?d.focusN():0)};return e}
const crewH=(who,f)=>who.map(o=>`<span>${av(o)}<i class="hp"><u style="width:${o.hp/G.maxhp(o)*100}%"></u><em>${o.hp}/${G.maxhp(o)}</em></i><i class="sa">${sanH(o)}${ailH(o)}</i>${f?f(o):''}</span>`).join('');
/* 站在奇观上：按种类给一个按钮 */
const VIS_={haunt:['skull','挑战灾厄','dg'],cult:['chaos','夺取密文板','dg'],hero:['mind','献上心神','tn'],ball:['ball','搭乘热气球','tn'],night:['lamp','进入夜市','tn'],fair:['fair','进入剧团','tn']},visB=x=>{const v=VIS_[x.t];return btn('visit',v[1],x.atlas9?x.n:x.t==='haunt'?G.scourges[x.w].h:x.t==='cult'?AT[x.at]+'检定':x.t==='hero'?'理智上限 -1':x.t==='ball'?'运气检定':x.t==='night'?'仅夜间营业':'凭请柬入场',v[2]).replace(ico('visit'),ico(v[0]))};
/* 开打之前还能换一下站位 */
const posB=(h,m)=>{if(!G.on('line'))return;const c=$('.crew',h);if(!c)return;const b=el(`<button type="button" class="f-pb">${ico('swap')}调整战位</button>`);b.onclick=()=>gearBox(m,'ps');c.after(b)};
// 是非境沿用 den 集结和 denNext 整备。场景内房间点击也交给这一组原生选项。
function gardenCrew15(m,x,who){
 return new Promise(resolve=>{
   const h=el(`<div class="card dn jyCrew15">
   <header>${pic('jy_hollow','#fb8a94')}<div><h3>${x.n}</h3><p>${x.trial2?'深处 · '+x.trial2:'树洞入口'}　${stars(x.lv)} ${lvT(G.elv(G.q(m)))}</p></div></header>
   <p class="rw">${x.maze5?'九列七行 · '+jyCount5(x)+' / 63 已探。沿四向岔路寻找守卫，镇抚两处守卫后深入岁识裂隙。'+(x.maze5.once?'<br>入境点亮 <b>'+jyWax6(G)+' 点烛火</b>，每过一门消耗 1 点，最后一点照到的房间照常结算。引光处可续 2 点。<br><b>每个树洞只能进一次。</b>火尽、败退或主动离开，洞口都会合拢。':G.jy6?'入境点亮 <b>'+jyWax6(G)+' 点烛火</b>，每过一门消耗 1 点。火尽立即离境，落脚点和进度保留。引光处可续 3 点。'+(x.walk?'<br>续探　'+jyCoord5(x.pos)+' · '+jyNode5(x,x.pos,true)[0]:''):'回月洞门可保留进度离境。')+'<br>裂隙　'+JY_FAULTS5[x.maze5.n].title:'从中心向东南西北探索。外圈的回廊彼此相通，先镇抚两处守卫，再进深处。随时可以走回中央月洞门，回到大地图。'}</p>
   <div class="fl sm">${foeRow((x.maze5?x.fl.slice(0,3):x.fl).flat(),1)}</div>
   <p>同区或在支援范围内的干员会到此集结。已走过的房间可以折返，宝箱和志异只结算一次。通关后可获战利品，削弱${G.jy3?'终局首领':'园主试阵'}并延缓岁气淤积 ${G.daySpan()} 轮。</p>
   <div class="crew">${crewH(who)}</div>
   <div class="bs"><button type="button" class="lv">暂不进入</button><button type="button" class="go">${who.length} 人${x.walk?'续探':'入境'}</button></div></div>`);
   posB(h,m);
   $('.lv',h).onclick=()=>{sfx('click');close();resolve(false)};
   $('.go',h).onclick=()=>{sfx('confirm');close();resolve(true)};
   open(h)
 })
}
function gardenPaths15(x,k){
 if(x.maze5)return Vault5.paths(x,k);
 const near=jyAdjacent(x,k),guards=Number(x.rm.includes(0))+Number(x.rm.includes(1));
 const tip=guards?'余 '+guards+' 处守卫，镇抚后才能进入深处。':'深处已开放。可继续探索，也可前往镇抚。';
 return `<h3>是非境 · ${k?jyRoomLabel2(x,k):'中心'}</h3>
 <p>${tip}${k?' 回到中心可离境。':''}</p>
 <div class="jyRoutes15">${JY_LINKS[k].map(i=>{
  const v=x.rm[i],dir=jyDir(k,i),pass=near.includes(i);
  const title=i===0?'返回中心':v===null?'折返 · '+jyRoomLabel2(x,i):jyRoomLabel2(x,i);
  const desc=!pass?'尚未解封':i===0?'月洞门 · 出口':v===null?'已探明':typeof v==='number'?foeN(x.fl[v]):
   v==='trap'?'逐人通过':v==='pool'?'恢复生命，清除侵蚀':v==='chest'?'侦查或开启':'调查异象';
  return `<button type="button" data-jy-room="${i}" ${pass?'':'disabled'}><i>${dir}</i><span><b>${title}</b><small>${desc}</small></span></button>`
 }).join('')}</div>`
}
function gardenCoinRow15(coins){
 return GardenCopper.row(coins)
}
function gardenChoice15(data){
 if(data.icon3)return GardenJournal.choice(data);
 const {m,kind,title,body,choices,stock}=data;
 return new Promise(resolve=>{
   const model={coin:'ting',rubbing:'ci',trade:'ge',tower:'ta'}[kind];
   const h=el(`<div class="card dn jyChoice15" data-jy-choice="${kind}">
    <header>${pic('jy_'+model,'#f28a87')}<div><h3>${title}</h3><p>${m.cn}　/　${kind==='coin'?G.jy2?'三类各一枚 · 钱面为示例':'依次定三席晦明':kind==='trade'?'易与 · 经与纬':'闭园镇抚'}</p></div></header>
    <p class="rw">${body}</p>${kind==='coin'?gardenCoinRow15(null):''}
    ${stock?`<div class="jyStock15">${stock.map(g=>`<span>${gi(g)}${GEAR[g].n}</span>`).join('')}</div>`:''}
    <div class="bs">${choices.map((a,i)=>`<button type="button" data-jy-choice-id="${i}" class="${i?'lv':'go'}">${a}</button>`).join('')}</div></div>`);
   $$('[data-jy-choice-id]',h).forEach(b=>b.onclick=()=>{sfx('confirm');close();resolve(+b.dataset.jyChoiceId)});
   open(h)
 })
}
Object.assign(ASK,{
 jyFloor6:FloorUI6.ask,
 jyChoice:gardenChoice15,
 jyFutureL:LiuLive.future,jyDeskL:LiuLive.desk,jyEchoL:LiuLive.echo,
 jyCast5:Chest5.cast,jyTake5:Chest5.take,jyImprove5:Chest5.improve,
 plan({m,place,rides}){if(!NET)save();rides=rides.filter(o=>!(G.map.cells[o.i].x||{}).sg);return new Promise(r=>{const {sea,at:rk,base,rough,night,weather}=G.marchSpec(m),free=G.freeRide(),tk=free||G.holder(m,'ticket'),dk=G.dock(m),n=m.pk.ticket||0,h=el(`<div class="pn pl"><header>${av(m)}<p><b>${m.cn} · 行动部署</b><small>${planTip(m)}</small></p></header><div class="gr"><div class="dw"></div>${btn('roll',sea?'航行':'行军',m.ntl?'赤脉棘藤生效：检定必定完美':`${AT[rk]} · 预计 ${Math.max(1,base)}–${Math.max(1,base+5)} 步${rough?' 地形−1':''}${night?' 夜−1':''}${weather?' 天气'+(weather>0?'+':'')+weather:''}`,'pri')}</div><div class="bs"></div></div>`),d=dice(5,m.ntl?100:G.st(m,rk),Math.min(5,m.san)),B=$('.bs',h);
  B.innerHTML=(place?VIS_[place.t]?visB(place):place.t==='den'?btn('den',place.retry12?'重新突入':place.jy?'进入是非境':place.cave?'潜入海蚀洞':'突入祸源',place.n,'dg'):place.sg?btn('town','城市受困',`${G.enemies[G.scourges[place.sg].f].cn}封锁了城门`,'tn" disabled title="击退或驱散围城的灾厄后方可进入'):btn('town',place.wharf||place.station?'进入码头':place.island?'靠岛补给':place.ship?'返回本舰':G.isJY?'入内整备':place.t==='town'?'进入城市':'进入聚落',place.n,'tn'):'')+(rides.length?btn('ride',G.isJY?jyBoardName15(m):'搭乘专列',free?'特权免票':tk?`持有${G.isJY?'游园车票':'专列票'} ${n} 张`:G.isJY?'需在补给处购票':'需在城市购置专列票','tn'+(tk?'':'" disabled title="未携带城际专列票')):'')+(dk!=null?btn('board','登船出海',G.on('ship')?`${BOATS[G.boat.k|0].n} · 支援内 ${G.boardingParty(m).length} 人`:'船只停泊于邻格','tn'):'');const tent=G.tentAt(m.cell),ev=G.fieldEvent(m);
  if(tent)B.insertAdjacentHTML('afterbegin',btn('enterTent','进入帐篷',fieldTime(tent),'tn'));
  if(G.canSkip(ev))B.insertAdjacentHTML('beforeend',btn('revisit','再次调查',ev.t,'tn'));
  if(G.jyCanCast(m))B.insertAdjacentHTML('afterbegin',btn('coin',G.jy5?'藏钱木盒':'投下通宝',G.jy5&&G.sx.jy.coins?'投下通宝':'听运亭 · 卜算','tn'));
  if(!B.innerHTML)B.remove();
  const fin=v=>{if(!v){setBar(h);camTo(homeAt(G.map.cells[m.cell]),500);return}map2.plan=map2.redraw=map2.rg=null;setBar();r(v)};map2.plan=fin;map2.rg={m,canBoard:dk!=null};$('.dw',h).insertAdjacentHTML('afterbegin',statIcon10(rk));$('.dw',h).appendChild(d);const pack=el(`<button type="button" class="bag11" data-bag11 aria-label="打开背包，查看装备和行囊">${ico('pack')}背包</button>`,$('.gr',h));pack.onclick=()=>gearBox(m,'pk');map2.redraw=()=>{if(map2.plan!==fin)return;map2.plan=map2.redraw=null;ASK.plan({m,place,rides}).then(r)};
  $$('[data-k]',h).forEach(b=>b.onclick=()=>{sfx('click');const k=b.dataset.k;if(k==='ride')return rideBox(m,rides,fin);fin(k==='roll'?{act:'roll',focus:d.focusN()}:{act:k})});setBar(h);camTo(homeAt(G.map.cells[m.cell]),500);if(G.practice)G.planUI(h,m)})},
 dest({m,steps,reach,buy,fly,warp,continued,canWarp27}){if(!NET&&!fly&&G.journey)save();return new Promise(r=>{reachS=new Set([...reach.keys()].filter(i=>i!==m.cell));if(!G.practice)fitReach(m);dirty=true;const canBoard=!fly&&!warp&&G.dock(m)!=null,town23=!fly&&!warp&&G.townHere23(m);map2.rg={m,dest:1,canBoard};const mx=G.maxhp(m),hl=G.idleGain(m,steps),fin=v=>{reachS=pathS=selQ=null;map2.pick=map2.hov=map2.rg=null;dirty=true;tipE.className='';setBar();r(v)};setBar(el(`<div class="pn dl"><p><b>${warp?'高塔折跃盘 · 选择已探索的安全陆地（7 格）':fly?`选择热气球降落地块（${steps} 格以内）`:`${G.q(m).sea?'点击海面航行':continued?'继续行军':'选择落点'} · 剩余 ${steps} 步${canBoard?' · 可点船登船':''}`}</b><small class="rkl_"><span><i class="rk_ w"></i>敌方警戒区（概率伏击）</span><span><i class="rk_ s"></i>协同支援范围</span><span><i class="rk_ f"></i>悬停敌军预览参战编制</span></small></p><div class="bs">${town23?btn('town','重新进入',town23.n,'tn'):''}${!fly&&G.tentAt(m.cell)?btn('enterTent','进入帐篷',fieldTime(G.tentAt(m.cell)),'tn'):''}${canWarp27?btn('warp27','高塔折跃盘',`保留 ${steps} 步`,'tn'):''}${buy&&!continued?btn('step','追加移动力',`出发前消耗 1 点理智，步数 +1（理智 ${m.san}）`,'tn'):''}${fly?btn('rest',warp?'取消折跃':'放弃起飞','留在原地'):btn('rest','结束回合',hl>0?`余步休整，回复 ${hl} 生命`:'放弃剩余移动力')}</div></div>`));$$('[data-k]',bar).forEach(b=>b.onclick=()=>{sfx(b.dataset.k==='step'?'pick':'click');fin(b.dataset.k==='town'?{town23:1}:b.dataset.k==='warp27'?{warp27:1}:b.dataset.k==='step'?{buy:1}:b.dataset.k==='enterTent'?{enterTent:1}:m.cell)});
  map2.hov=q=>{const ok=q&&reachS.has(q.i);pathS=ok?new Set(fly?[q.i]:G.path(m,q.i).slice(1)):null;selQ=ok?q:null;dirty=true};map2.pick=(q,touch)=>{
   if(canBoard&&q&&q.i===G.dock(m)){sfx('click');fin({board:1});return}
   if(!fly&&q&&q.i===m.cell&&G.tentAt(q.i)){fin({enterTent:1});return}
   if(town23&&q?.i===m.cell){sfx('click');fin({town23:1});return}
   if(cam.k<11||!q||!reachS.has(q.i))return;if(touch&&selQ!==q&&(q.x||G.tentAt(q.i))){map2.hov(q);return}sfx('confirm',.6);fin(q.i)}})},
 /* 遇上敌人 */
 meet({m,x,q,who,more=[]}){
  if(G.jy3&&x.final3){sync();repin();top()}
  return new Promise(r=>{const L=G.elv(q),J=G.joins(q),AF=[...x.foes,...J.flatMap(o=>o.foes)],xpn=G.xpOf(AF,L),s=safe({...x,foes:AF},who,L),s1=J.length?safe(x,who,L):null,ex=G.team.reduce((a,o)=>a+(who.includes(o)?G.fx(o,'sneak'):0),0),boss=x.t==='boss',C=G.map.cells,h=el(`<div class="card mtc"><h3>${x.trial2?'险路恶敌 · '+x.trial2:boss&&G.map.bands?'首领战 · '+esc(x.n):boss?G.isJY?GardenJournal.encounter(G,x,true):'决战：“萨米的意志”':x.beast?'遭遇坍缩体':x.aco?'遭遇枯朽萃聚使徒':x.job?'遭遇悬赏讨伐目标':'遭遇敌方集群'}</h3><div class="fl">${foeRow(x.foes,0,L)}</div>${G.jy2&&x.sculpt2?'<p class="xw_">雕伥庇护相邻敌人。近战可绕过减伤，击破雕伥另得 4 锭。</p>':''}${boss?'':J.length?`<div class="join16"><p><b>邻格敌军一同参战</b><small>战术伏击成功则不会惊动它们</small></p><div class="fl">${foeRow(J.flatMap(o=>o.foes),0,L)}</div></div>`:more.length?G.near16?'':`<p class="wn">邻格盘踞着${more.map(i=>foeN(C[i].x.foes)).join('；')}，正面交战可能引来增援；若战术伏击成功则不会惊动邻格敌军。</p>`:''}${G.extra29?`<p class="xw_">${G.extra29+3} 人联机 · 敌人生命 +${G.extra29*20}%　攻击伤害 +${G.extra29*5}%</p>`:''}<div class="crew${G.team.length>3?' crew29':''}">${G.team.map(o=>who.includes(o)?`<span>${av(o)}<b>${o.cn}</b><lv-b>Lv ${o.lv}</lv-b></span>`:`<span class="far">${av(o)}<b>超出范围</b></span>`).join('')}<em class="${s[0]}">${s[1]}</em></div>${s1&&s1[1]!==s[1]?`<p class="xw_">伏击成功、只打这一队时：<b class="${s1[0]}">${s1[1]}</b></p>`:''}${boss?'':`<p class="xw_">胜利后参战干员各获 +${xpn} 经验${who.length<G.team.length?'（超出支援范围者无法获取）':''}</p>`}<div class="op"></div></div>`),O=$('.op',h);posB(h,m);
  optRow(O,{n:'正面交锋',s:'双方按常规速度行动条结算',go:'迎战',b:'mn',fn:()=>r({act:'fight'})});const nd=G.fx(m,'sneak1')?1:2;optRow(O,{n:'战术伏击',s:boss?'检定成功使首领陷入虚弱，失败则遭敌方先手压制。':'检定成功大幅推迟敌方首轮行动，失败则遭敌方先手压制。',go:'伏击',at:'awr',m,ex,need:nd,fn:f=>r({act:'sneak',focus:f})});if(m.prev!==undefined)optRow(O,{n:'潜行规避',s:'检定成功退回上一地块脱离接触，失败则遭敌方先手压制。',go:'规避',at:'spd',m,ex,need:nd,fn:f=>r({act:'leave',focus:f})});open(h)})},
 den({m,x,who}){if(x.jy)return gardenCrew15(m,x,who);return new Promise(r=>{const s=who.length,k_=Math.min(...x.fl.map(f=>G.brain.power(who)/G.brain.threat({foes:f},s,G.elv(G.q(m)))))*.82,sf=k_>1.45?['g','优势']:k_>1.05?['m','均势']:['b','高危'],fN=v=>v===x.fl.length-1?'核心深处':['第一层','第二层','第三层'][v],aw=G.pace()>=x.at,SG=G.on('scourge')||x.cave,LK=G.on('lock'),TN=m.pk.tent||0,BC=!!m.pk.beacon,h=el(`<div class="card dn"><header>${pic(x.cave?'cave':'gate',x.cave?RINGC.quest:RINGC.danger)}<div><h3>${x.n}</h3><p>${natOf(x.nat).cn} · ${x.cave?'海蚀洞':'祸源据点'} ${stars(x.lv)}${lvT(G.elv(G.q(m)))}</p>${SG?`<p class="ww${LK?' on':''}">${LK?`通路封锁，主动撤离须用信标，随后据点重置。${BC?'本人已携带紧急撤离信标':'本人未携带紧急撤离信标'}`:'探索途中可随时撤离'}</p>`:`<p class="ww${aw?' on':''}">${aw?'已苏醒':`${wakeText(x.at)} 苏醒`}，“${WOE[x.w].n}”：${woeDetail29(x.w)}</p>`}</div></header><div class="way">${x.rm.map(v=>v===null?'<i class="pt_ ok">已肃清</i>':v==='trap'?'<i class="pt_ hazard8">机关</i>':v==='door'||v==='relay'?`<i class="pt_ gate12">${v==='door'?'闸门':'联动台'}${G.strict12(x)?' · 大成功':''}</i>`:v==='camp'?'<i class="pt_ ok">休整点</i>':typeof v==='number'?`<div><b>${fN(v)}</b><div class="fl sm">${foeRow(x.fl[v],1)}</div></div>`:'<i class="pt_">？</i>').join('')}</div><p class="rw">${x.cave?'仅同船成员参与。':'同地区或支援范围内的陆上队友会在入口会合。'}${x.retry12?`<b class="gate12">上次未通过${Underground.name(x.retry12)}，从该房间重试。</b>`:''}机关廊道失误扣血后通过。联动台失手全队扣血，原地重试。闸门失败退回入口，已过房间保留。${G.strict12(x)&&x.rm.some(r=>['door','relay'].includes(r))?'加固关卡仅限大成功，检定格须全中。闸门还可用特种破锁器。':''}${LK?'':'探索中途可随时撤离（已肃清守军不会再生，已触发房间不可重复使用）。'}${G.on('tinder')?`房间间隙可消耗 1 个野战宿营袋扎营，限 1 次（当前携带 ${TN} 个）。`:''}通关后全队轮分 1 件${[0,"普通","精良","稀有","传说"][Math.min(4,x.lv+1)]}或以上装备${x.cave?'，并获得阿戈尔净水珠':`，${G.on('chaos')||G.on('scourge')?'取回芙尔妲密文板（坍缩 -1、医疗支援 +1 或驱散灾厄，三择其一）':hopeT()+' +1'}，最终首领削弱 10%，天灾降临延后 ${G.daySpan()} 轮`}。</p>${s<3?`<p class="b">${G.team.filter(o=>!who.includes(o)).map(o=>o.cn+(o.dead?'（已倒下）':'')).join('、')}无法在此处会合。</p>`:''}<div class="crew">${who.map(o=>`<span>${av(o)}<b>${o.hp}/${G.maxhp(o)}</b></span>`).join('')}<em class="${sf[0]}">${sf[1]}</em></div><div class="bs"><button class="lv">暂缓突入</button><button class="go">${x.retry12?'重新突入':s+' 名干员协同突入'}</button></div></div>`);posB(h,m);$('.lv',h).onclick=()=>{sfx('click');close();r(false)};$('.go',h).onclick=()=>{sfx('confirm');close();r(true)};open(h)})},
 /* 两个房间之间：可以吃药，可以撤 */
 denNext({m,x,k,next,who,dead=[],camp}){return new Promise(r=>{
  // 整备时只打开现有背包，返回后重读药品、装备和宿营条件，不提交下一步选择。
  const ready23=h=>{
   if(G.practice)return;
   const bag=el(`<button type="button" class="denbag23" data-denbag23>${ico('pack')}背包 · 换装与转交</button>`);
   $('h3',h).after(bag);
   if(NET?.prep28)bag.textContent='背包 · 用药与转交';
   bag.onclick=()=>gearBox(m);
   h.resume23=()=>ASK.denNext({m,x,k,next,who,dead,camp:next!=='reward9'&&G.canCamp(x,[m])}).then(r);
   if(x.maze5)Vault5.bind(h,m,x,r,Underground.expand);
   denExit9(h,m,x,k)
  };
  if(next==='reward9'){
   const h=el(`<div class="card dn nx_"><header>${pic('chest3',RINGC.loot)}<div><h3>首领宝箱</h3><p>${x.n} · 守军已清除</p></div></header>
   <p>${G.practice?'领取演练战利品后离开据点。本次演练不结算学识。':`开启后结算通关战利品，获得 ${G.loreGain27(x.cave?2:3,true)} 点学识并离开据点。`}</p>
   <div class="crew big">${crewH(who)}</div><div class="bs"><button type="button" class="go" data-claim>开启宝箱</button></div></div>`);
   $('[data-claim]',h).onclick=()=>{sfx('confirm');close();r('go')};
   ready23(h);open(h);return
  }
  const LK=G.on('lock'),bh=m.pk.beacon&&m,TN=m.pk.tent||0,T=RULE.tinder,h=el(`<div class="card dn nx_">${x.jy?gardenPaths15(x,k):`<h3>作战区整备</h3><p>${typeof next==='number'?`前方侦测到守军：<b>${foeN(x.fl[next])}</b>`:next==='trap'?'<b class="hazard8">前方是机关廊道</b>，失误只伤本人，受伤后通过。':next==='door'||next==='relay'?`前方是<b class="gate12">${Underground.name(next)}${G.strict12(x)?' · 仅限大成功':''}</b>。${next==='relay'?'失手时全队扣血，原地重试。':'失败退回入口。'}`: '前方为未探明的据点区域。'}</p>`}<div class="crew big">${crewH(who,o=>`<span class="itl sm">${packL(o).filter(k=>o===m&&DENUSE.includes(k)).map(k=>itB(k,o.pk[k],(G.cant(o,k)?'no':'')+`" data-by="${o.i}`)).join('')||(o===m?'<small>无可用药剂</small>':'<small>个人行囊</small>')}</span>`)}</div><p class="hint">仅可使用自己携带的药剂。</p>${G.on('tinder')&&!camp&&!x.cp?`<p class="hint">${TN?'':'未携带野战宿营袋，无法在此扎营。'}</p>`:x.cp?'<p class="hint">本据点的扎营次数已用尽。</p>':''}<div class="bs">${dead.map(o=>`<button type="button" class="bt tn" data-r="${o.i}" ${G.hope>0?'':'disabled'}>${ico('tomb')}<span><b>救起${o.cn}</b><small>消耗 1 次医疗支援（剩余 ${G.hope}）</small></span></button>`).join('')}${camp?btn('camp','宿营袋扎营',`全员回复 ${Math.round(T.hp*100)}% 生命、${T.san} 点理智（限 1 次）`,'tn'):''}${x.jy?k===0||G.jy6&&x.maze5?btn('backMap','离开是非境',x.maze5?.once?'洞口随即合拢，不能再进':'保留探索进度'):(bh?btn('force15','强行撤离','消耗信标，重置进度','dg'):''):`${LK?bh?btn('out','强行撤离',`消耗${bh.cn}的紧急撤离信标，据点重置`,'dg'):'':btn('out','战术撤离','已肃清的守军不会再生')}${btn('go','继续深入',LK&&!bh?'通路封锁，无法撤出':'','pri')}`}</div></div>`);$$('[data-jy-room]',h).forEach(b=>b.onclick=()=>{sfx('click');close();r({to:+b.dataset.jyRoom})});$$('[data-r]',h).forEach(b=>b.onclick=()=>{sfx('confirm');close();r({rise:+b.dataset.r})});$$('[data-it]',h).forEach(b=>b.onclick=()=>{const by=+b.dataset.by,k=b.dataset.it,y=G.cant(G.team[by],k);if(y){toast(y,1200);return}sfx('confirm',.6);close();r({use:k,by})});$$('[data-k]',h).forEach(b=>b.onclick=()=>{sfx('click');const k=b.dataset.k;if(k==='backMap'&&x.maze5?.once&&!b.dataset.sure8){b.dataset.sure8=1;b.classList.add('dg');$('b',b).textContent='确认离开';$('small',b).textContent='还剩 '+x.maze5.fire6.left+' 点烛火，离开后洞口合拢';return}close();r(k==='backMap'?'out':k==='force15'?{use:'beacon',by:bh.i}:k==='camp'?{camp:1}:k==='out'&&LK?{use:'beacon',by:bh.i}:k)});ready23(h);open(h)})},
 /* 房间：先选谁来动手，再选办法 */
 room({m,r:rm,x,who}){return new Promise(res=>{const pc={door:'door',chest:'chest2'}[rm],need={door:['tal','str'],chest:['awr']}[rm];let by=rm==='door'&&who.find(o=>G.fx(o,'unlock'))||[...who].sort((a,b)=>Math.max(...need.map(k=>G.st(b,k)))-Math.max(...need.map(k=>G.st(a,k))))[0];const h=el(`<div class="card ev buried-choice${rm==='door'?' gateChoice12':''}">${pic(pc,RINGC.loot)}<div class="eb"><h3>${Underground.name(rm)}</h3><p>${ROOM[rm].d}${rm==='door'&&G.strict12(x)?'<b class="gate12">加固闸门 · 仅限大成功，所有格须全中。</b>':''}</p><div class="wh_"><small>指派执行干员</small>${who.map(o=>`<button data-m="${o.i}">${av(o)}<span><b>${o.cn}</b><small>${need.map(k=>`<u>${AT[k]} ${G.st(o,k)}</u>`).join(' ')}</small></span></button>`).join('')}</div><div class="op"></div></div></div>`),O=$('.op',h),paint=()=>{$$('[data-m]',h).forEach(b=>b.classList.toggle('on',+b.dataset.m===by.i));O.innerHTML='';const f=(act,at)=>focus=>res({act,at,by:by.i,focus});
   if(rm==='door'){
    const {need,slots}=G.gate12(x,by),key=G.fx(by,'unlock'),tool=G.lockpick12(m,by);
    const a={m:by,c:slots,need,nf:by!==m&&!G.all?'forced':false};
    if(key)optRow(O,{n:'万能钥匙',s:by.cn+' 装备中，免检定且不消耗道具。',go:'开门',fn:f('try','tal')});
    else{
     optRow(O,{...a,n:'才艺解锁',at:'tal',go:'解锁',fn:f('try','tal')});
     optRow(O,{...a,n:'力量破门 · 失败受反震',at:'str',go:'破门',fn:f('try','str')});
     const row=optRow(O,{n:'特种破锁器',s:tool?`消耗${tool.cn}的 1 把破锁器，免检定通过`:G.all?'选中持有破锁器的干员后可直接通过。':'发起突入的干员未携带破锁器。',go:'使用',off:!tool,fn:f('tool')});
     row.dataset.pick12='1'
    }
   }
   else{const expert=who.some(o=>!o.dead&&G.fx(o,'detectMimic'));optRow(O,{n:expert?'寻宝者 · 识别拟态':'预先检视机关痕迹',s:expert?'队伍内有寻宝者，免检定、无需理智。识破拟态后可先手迎战或离开。':'侦查后可以迎战或离开，识破拟态可获得先手。',at:expert?null:'awr',m:by,go:'侦查',nf:by!==m,fn:f('look','awr')});optRow(O,{n:expert?'寻宝者 · 安全开启':'直接开启宝箱',s:expert?'安全领取箱内物资，不触发拟态战斗。':'约 36% 概率触发拟态陷阱并遭遇敌袭',go:'开启',fn:f('open')});optRow(O,{n:'保持警惕放弃开启',s:'确保安全，但放弃箱内战利品',go:'略过',fn:f('skip')})}};

   $$('[data-m]',h).forEach(b=>b.onclick=()=>{sfx('pick',.5);by=G.team[b.dataset.m];paint()});paint();open(h)})},
 /* 战斗：选招式、选目标、花理智；还能用随身物品、逃跑 */
 combat({m,B:F,t}){return new Promise(r=>{const live=()=>F.garden2?G.live():F.foes.filter(f=>f.hp>0),K=G.kind(m),w=GEAR[m.eq.w],mvs=G.moves(m),S=G.skillMove(m);let tg=live().includes(map2.tg)?map2.tg:live().sort((a,b)=>a.hp-b.hp)[0],al=G.low(),f=0,ins=0,si=map2.sti||0,mode=map2.mode&&map2.mode[m.i]<mvs.length?map2.mode[m.i]:0;const all=[...F.team,...F.foes],fx3=3+Math.min(1,G.fx(m,'sneak')),nf=G.fx(m,'flee1')?1:2,ST_=G.stances(),stk=G.stuck(F,t),SK=t.s.shock>0,skc=G.skc(m);
  let ended=false;const fin=v=>{if(ended)return;ended=true;clearTargets();map2.tgPick=map2.key=map2.bag11=map2.use12=null;all.forEach(x=>x.a&&(x.a.ring.visible=false));setBar();r(v)},sk=t.sp>=skc&&!G.castBlock(m,{act:'skill'}),h=el(`<div class="pn cb command10"><div class="dw"></div><div class="bs" aria-label="可选招式"></div><div class="cw"></div></div>`);let als=0;if(G.castBlock(m,{act:'mv',i:mode}))mode=0;
  const draw=()=>{const g=mode==='guard',s=mode==='skill',fl=mode==='flee',sc=mode==='stance'?ST_[si]||ST_[0]:null,mv=s?S:g||fl||sc?null:mvs[mode],T=mv?mv.t:'self',at=sc?sc.at:s?m.d.main:fl?'spd':K.at,atk_=!!mv&&!['self','ally','team','sup','heal'].includes(T),natural=G.natural(m,mv),p=G.moveChance(t,at,mv),n=sc?sc.s:fl?fx3:mv?mv.s:0,single=['one','two','multi','spl'].includes(T),sp_=T==='spl'?G.beside(tg):[];f=natural?0:Math.min(f,m.san,n);if(ins&&(natural||!SK||m.san-f<1||f>=n))ins=0;const sk_=SK&&!ins&&f<n,av_=G.acc(p,f);if(mv?.fx?.rush&&T==='ally'&&!als&&al===t)al=F.team.find(x=>x!==t&&!x.down&&!x.j2?.held)||al;if(mv&&mv.foc&&T==='ally'&&!als)al=[...F.team].filter(x=>!x.down&&!x.m.merc&&!x.j2?.held).sort((a,b)=>a.m.san-b.m.san)[0]||al;all.forEach(x=>{if(!x.a)return;const v=!mv?x===t:x.foe?x.hp>0&&(!F.garden2||jyTarget2(x))&&(single?x===tg||sp_.includes(x):['all','rnd'].includes(T)):T==='ally'?x===al:['team','heal','sup'].includes(T)?jyUp2(x):x===t;x.a.ring.visible=!!v;x.a.ring.tint=x.foe?sp_.includes(x)?0xff9d1f:0xffe100:0x8fe08a});
   markTargets(F,T,mv,tg,al,t,sp_);h.classList.toggle('chooseAlly10',T==='ally');
   const D=(o,k,factor=1)=>{
    const raw=G.forecast14(t,o,mv,k,f,s,factor);
    if(!F.jy||F.garden2||!o?.foe)return raw;
    return Math.round(raw*(F.jy.beam!==null&&t.polarity!==F.jy.beam?.65:t.polarity===o.polarity?.86:1.22))
   };
   const e=mv&&n?G.rollOdds14(t,mv,p,f,sk_).mean:f+Math.max(0,n-f-(sk_?1:0))*av_/100,ek=Math.max(1,Math.round(e));
   const herbal=s&&herbalPreview1511(m),skillInfo=s?(herbal?.text||skillText17(m.d)):'';
   const ds=sc?`${sc.n}：${sc.d}`:g?'获得屏障，直至下次行动前所受伤害减半，理智不变':fl?`需命中 ${nf} 格使全队脱离战斗（当前成功率 ${pct(p,n,nf,f,sk_)}%）`:mv.load9?mv.d:mv.book9&&!mv.p?(T==='ally'?al.cn+' · ':single?tg.cn+' · ':T==='team'?'己方全体 · ':T==='all'?'敌方全体 · ':'自身 · ')+mv.d:mv.foc?mv.d+(T==='ally'?`（目标：${al.cn}，理智 ${al.m.san}/${G.st(al.m,'san')}）`:''):T==='heal'||T==='sup'?skillInfo:T==='ally'?`为${al.cn}回复约 ${G.aidPreview(t,al,mv,e/n)} 点生命`:T==='team'||T==='self'?mv.d:single?`目标 ${F.foes.indexOf(tg)+1} · ${tg.cn}：${T==='multi'?`单段约 ${D(tg,ek)}，`:''}命中 ${ek} 格约 ${T==='multi'?D(tg,ek)*ek:D(tg,ek)}${T==='multi'?'':`，完美检定约 ${D(tg,n)}`}${tg.s.bleed?'（含流血触发）':''}${T==='spl'?sp_.length?`；全中波及${sp_.map(x=>x.cn+' '+D(x,n,(mv.fx?.splash||0)/100)).join('、')}`:'；无相邻目标':''}`:T==='rnd'?`单段约 ${D(tg,1)}，预计命中 ${ek} 段`:`群体全中　${live().map(o=>o.cn+' '+D(o,n)).join(' / ')}`;
   const ext=sc?'姿态持续至自身下次行动；检定全空则失衡':g||mv&&(mv.foc||mv.load9||mv.book9&&!mv.p)?'':fl?'撤退无战利品且敌方将恢复部分生命；检定失败则消耗本次行动':s?(T==='heal'||T==='sup'?'':skillInfo):T==='ally'||T==='team'||T==='self'?(mv.a?'完美检定：'+effT(mv.a)+(mv.a.san?(t.songUsed?'（本场理智已返还）':'（理智每场仅返还一次）'):''):''):mvT(mv,w);
   const perfect=mv?perfectRollChance(t,mv,w.kd,p,f,sk_):pct(p,n,n,f,sk_);
   const odds=n?[`${AT[at]} ${G.st(m,at)}${mv?.penalty?(mv.penalty>0?' −':' +')+Math.abs(mv.penalty):''}`,f<n?`单格 ${av_}%`:'',`完美 ${perfect}%`].filter(Boolean).join('　'):'';
   const healing=mv&&(mv.hlt||mv.t==='heal')?'预计基础回复　'+G.up().map(o=>o.cn+' +'+G.aidPreview(t,o,mv,e/n)).join(' / '):mv?.hme?'附带治疗约 '+G.aidPreview(t,G.low(),mv,e/n)+' 生命':'';
   const nt=[healing,odds,atk_&&G.on('crit')?`完美后暴击率 ${G.critChance(m,f)}%`:'',natural?mv.foc?'':mv.glass?`<u>不可专注 · 碎裂率 ${100-perfect}%</u>`:'<u>易碎武器 · 攻击技能不可专注</u>':'',atk_&&t.s.blind>0?`<u>致盲：命中率 -${RULE.blind.p}%</u>`:''].filter(Boolean).join('　'); 
   const name=g?'戒备':fl?'撤退':sc?sc.n:s?m.d.sk:mv.n;
   const aim=single?`${F.foes.indexOf(tg)+1} · ${tg.cn}`:T==='ally'?al.cn:fl?'全队':TGT[T]||'我方全体';
   const hurt=mv?.p&&atk_&&n?(T==='multi'?D(tg,n)*n:T==='rnd'?D(tg,1):D(tg,n)):0;
   const attack=mv?.p&&atk_&&n;
   const fullHits=attack&&T==='all'?live().map(o=>D(o,n)):null;
   const amount=fullHits&&Math.min(...fullHits)!==Math.max(...fullHits)?Math.min(...fullHits)+'–'+Math.max(...fullHits):hurt;
   const caption=mv?.load9?'装填':g?'减伤':fl?'需命中':attack?T==='rnd'?'单段伤害':(mv.ar??K.ar)?'满格法伤':'满格物伤':'作用范围';
   const number=mv?.load9?'1 回合':g?'50%':fl?nf+' 格':attack?amount:TGT[T]||'我方全体';
   const effect=natural&&mv.glass?'不可专注 · 碎裂率 '+(100-perfect)+'%':sc?sc.d:g?'下次行动前获得屏障与减伤':fl?'失败将结束本次行动':mv.load9?'装填后，下次行动可再射击':s?skillInfo:mv.book9?(mv.d.includes('完美 · ')?'全中 · '+mv.d.split('完美 · ').pop():mv.p?'命中 '+ek+' 格预计 '+(T==='multi'||T==='rnd'?D(tg,1)*ek:D(tg,ek))+' · 点此看详情':mv.d):ext||ds;
   const armorNote=attack&&single?`${(s?mv.ar:mv.ar??K.ar)?'法抗':'物防'} ${G.defense14(tg,s?mv.ar:mv.ar??K.ar)} · 每段单独扣减，数值未扣屏障与闪避`:'';
   const forecast=Order17.show(t,mv,s,al);
   const partial=G.canPartial21(m,mv);
   const phase=F.jy?F.jy.beam!==null?'承梁属'+jySide(F.jy.beam)+'。以同相命中破阵。':'同相护身，异相增伤。':'';
   const summary=[phase,F.garden2?GardenFightUI.summary(F,t):'',forecast?.full,attack?nextHitText1511(t):'',ds,partial&&!mv.book9?G.partialText21(mv):'',ext,armorNote,nt].filter(Boolean).join('　');
   const verb=g?'戒备':fl?'撤退':sc?'架势':mv?.load9?'装填':'行动';
   const special=mv?.d?.split('完美 · ')[1];
   const hint=partial&&(G.partialType21(mv)==='shield'?'没全中每格+2盾':mv.fx.heal?'按格回血':'按格生效');
   const line=herbal?`3格起 +${herbal.up}% · 完美 ${perfect}%`:forecast?`全中 ${perfect}% · 下一位 ${forecast.next}`:mv?.fx?.rush&&T==='ally'&&al===t?'无法让自己提前，请选其他队员':partial?`${hint} · 全中 ${perfect}%`:mv?.foc?`全中 ${perfect}% · 理智+${mv.foc} · 不可锁格 · 每场1次`:natural&&mv?.glass?effect:n?`完美 ${perfect}%${special?' · '+special:natural?' · 不可专注':fl?' · 成功率 '+pct(p,n,nf,f,sk_)+'%':s?' · 职业技能':mv?.t==='ally'?' · 治疗':mv?.t==='team'?' · 全队增益':''}`:effect;
   $('.cw',h).innerHTML=`<details class="details10">
    <summary aria-label="${name}，查看检定与效果详情" title="${name} · 点击展开详情">
     <span class="head10"><b>${name}</b>${F.jy?`<small class="jyThreat15">${F.jy.beam===null?'晦明已转':'承梁 · '+jySide(F.jy.beam)}</small>`:''}</span>
     <span class="effect10${forecast?' rushHint17':''}">${line}</span>
     <span class="number10"><b>${number}</b><small>${caption}</small></span>
     ${n?`<span class="number10"><b>${f>=n?'100':av_}%</b><small>每格成功率</small></span>`:''}
    </summary><div class="more10">${summary}</div>
    </details><button type="button" class="go cast10" data-go="1" aria-label="确认${name}，${aim}"><em>${aim}</em><b>${verb}</b></button>`;
   const W_=$('.dw',h);W_.innerHTML='';if(n){W_.appendChild(el(`<i class="an">${statIcon10(at)}${AT[at]}</i>`));const slots=dice(n,p,natural?0:Math.min(n,m.san-(ins?1:0)),f,v=>{f=v;draw()},{sk:sk_,nf:natural});slots.title=slots.ariaLabel=mv?.foc?odds+'　自然检定，不能锁格':odds;inlay11(slots,at);W_.appendChild(slots);if(SK&&!natural){const b=el(`<button type="button" class="f-ins${ins?' on':''}" ${f<n&&m.san-f>0?'':'disabled'} aria-pressed="${!!ins}">${ico('skill')}<span>${ins?'已抵消感电':'抵消感电'}<small>理智 -1</small></span></button>`);b.onclick=()=>{sfx('pick',.5);ins=ins?0:1;draw()};W_.appendChild(b)}}if(ST_.length&&sc){const e_=el(`<div class="f-st">${ST_.map((x,i)=>`<button type="button" data-si="${i}" class="${x===sc?'on':''}">${ico({prot:'guard',taunt:'taunt',evs:'feint'}[x.k])}${x.n}</button>`).join('')}</div>`);$$('[data-si]',e_).forEach(b=>b.onclick=()=>{sfx('pick',.5);si=map2.sti=+b.dataset.si;f=0;draw()});W_.prepend(e_)}
   const mb=(i,ic,a,b,dis,c='')=>`<button class="bt ${c}${mode===i?' sel':''}" data-m="${i}" ${dis?'disabled':''}>${glyph11(ic,i,mvs[i],m)}<span><b>${a}</b><small>${b}</small></span></button>`;
   $('.bs',h).innerHTML=mvs.map((v,i)=>mb(i,v.foc?'mind':v.load9?'swap':v.fx?.wet?'rain':v.fx?.reset?'clock':v.fx?.slow?'sand':v.fx?.heal?'heal':v.fx?.pierce?'atk':{all:'all',spl:'all',rnd:'all',two:'all',ally:'heal',team:'cheer',self:'guard'}[v.t]||'atk',v.foc&&!G.on('calm')?'已关闭':v.foc&&t.focusUsed?'本场已用':v.n,v.foc?G.castBlock(m,{act:'mv',i},v)||'不能锁格 · 每场一次':v.load9?'消耗本次行动':(TGT[v.t]||''),!!G.castBlock(m,{act:'mv',i},v))).join('')+(G.on('operative9')&&!m.plus?.wander9?mb('skill','skill',m.d.sk,t.j3?.lock?'不寐封印':t.j2?.paper?'受符封印':`技力 ${t.sp}/${skc}`,!sk,'sk'):'')+mb('guard','guard','戒备','减伤 50%')+(ST_.length?mb('stance','taunt','姿态','战术架势'):'')+mb('kit','pack',G.rescuable(F).length?'背包 · 救援':'背包','用药、换装与复活（B）',false,'it_'+(G.rescuable(F).length?' aid11':''))+(F.boss?'':mb('flee','run','撤退',F.den&&G.on('lock')?'通路封锁':t.s.ent>0?'缠绕中，无法撤退':'速度检定',stk));

   const row=$('.bs',h),peel=F.garden2?GardenFightUI.options(row,F,t):[];
   if(F.final3)GardenFinalUI.moves(row,F,t,mb);
   if(F.jy){
     const needed=F.jy.beam??(1-F.jy.owner),ready=t.polarity===needed;
     const action=mb('jyFlip','swap',jySide(t.polarity)+'转'+jySide(t.polarity^1),t.jyFlipped?'本次已转':ready?'相合':'反转晦明',!!t.jyFlipped);
     row.insertAdjacentHTML('afterbegin',action);
     const flip=$('[data-m="jyFlip"]',row);
     flip.classList.toggle('need15',!ready&&!t.jyFlipped);
     flip.title='当前属'+jySide(t.polarity)+'。'+phase+'每次行动可反转一次，不消耗出手。'
   }
   for(const b of $$('[data-m]',row)){
    b.type='button';b.setAttribute('aria-pressed',String(b.classList.contains('sel')));
    if(!b.title)b.title=b.textContent;
   }
   const active=$('.sel',row);if(active&&active.offsetWidth)row.scrollLeft=active.offsetLeft-(row.clientWidth-active.offsetWidth)/2;
   $$('[data-m]',h).forEach(b=>{const v=mvs[b.dataset.m];if(v){const a=G.moveChance(t,K.at,v);b.title=b.ariaLabel=v.n+'　'+(G.castBlock(m,{act:'mv',i:+b.dataset.m},v)||'')+(v.s?v.s+' 格 '+AT[K.at]+' · 单格 '+a+'% · '+v.d:v.d)}});
   $$('[data-m]',h).forEach(b=>b.onclick=()=>{sfx('click',.7);const v=b.dataset.m;if(v==='jyCut3'){GardenFinalUI.cut(h,draw,fin,F,t);return}if(v==='jySmash'||v==='jyPeel'){GardenFightUI.confirm(h,v,draw,fin,F,t,peel);return}if(v==='jyFlip'){map2.tg=tg;fin({act:'jyFlip'});return}if(v==='kit'){openKit();return}mode=/^\d$/.test(v)?+v:v;draw()});const go=$('[data-go]',h);if(go)go.onclick=()=>{sfx('confirm',.6);map2.tg=tg;if(typeof mode==='number')(map2.mode=map2.mode||{})[m.i]=mode;const X=ins?{ins:1}:{};fin(g?{act:'guard'}:sc?{act:'stance',i:ST_.indexOf(sc),focus:f,...X}:fl?{act:'flee',focus:f,...X}:{act:s?'skill':'mv',i:mode,target:T==='ally'?F.team.indexOf(al):F.foes.indexOf(tg),focus:f,...X})}};
  function closeKit(){const pane=$('.sheet10',h);if(!pane)return false;pane.remove();h.classList.remove('changing10');$('[data-m=kit]',h)?.focus?.({preventScroll:true});return true}
  function openKit(){
   if(ended||box.className)return;
   if(closeKit())return;
   const pane=el('<div class="sheet10"></div>',h),menu=battlePack11(m,t,fin);
   pane.appendChild(menu);h.classList.add('changing10');
   const x=el('<button type="button" data-close10 aria-label="返回战斗">返回战斗 ×</button>',$('header',menu));
   x.onclick=closeKit;pane.onclick=e=>{if(e.target===pane)closeKit()};
   x.focus?.({preventScroll:true})
  }
  map2.bag11=openKit;map2.use12=fin;
  // 回合开始后技力已增加，操作卡和战斗背包需要同步显示最新值。
  cards();
  map2.tgPick=x=>{if($('.sheet10',h))return;if(x.foe?x.hp<=0:x.down)return;if(F.garden2&&(x.foe?!jyTarget2(x):!jyUp2(x))){toast(x.j2.held?'击倒似兽可救出队员':x.j2.stone?'雕像尚未苏醒':'无法选中，先击倒其余敌人');return}if(x.foe)tg=x;else{al=x;als=1}sfx('pick',.5);draw()};draw();setBar(h);map2.key=e=>{if(e==='Escape'){if(closeKit())return;$('.details10',h)?.removeAttribute('open');const a=$('.use7',h);if(a)a.hidden=true;return}if(e==='b'||e==='B'){openKit();return}if($('.sheet10',h))return;if(e==='Enter')$('[data-go]',h)?.click();const i=+e;if(i>=1&&i<=9)$$('[data-m]',h)[i-1]?.click()}})}});
