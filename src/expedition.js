// 七项检定符号。卡片、选人、整备和战斗共用同一套线稿。
const stats10=['str','vit','int','awr','tal','spd','luk'];
const signs10={
 str:'<path d="M2 18 5 9l4-2 3 3-1 2 3 1 2-6-2-1-1-3 5-1 3 3 1 10-4 4-8 1-5-1-3 2Z"/><path class="cut10" d="M6 14q4-3 8 1m1-9 4-1"/>',
 vit:'<path d="M11.2 21.8 3.1 13C-3 5 6-.6 11.2 5.2L9.8 11l3.2.8ZM13.3 21l2-10.8-3-.8 1-4.4C20-1 27 6 21 13Z"/>',
 int:'<path d="M11 2Q6 1 5 6 1 7 2 12 0 16 5 18q0 4 6 3ZM13 2q5-1 6 4 4 1 3 6 2 4-3 6 0 4-6 3Z"/><path class="cut10" d="M5 6q5 1 3 5M4 14q4-2 4 3m3-3-3-1m11-7q-5 1-3 5m4 3q-4-2-4 3m-3-3 3-1"/>',
 awr:'<path fill-rule="evenodd" d="M.5 12Q12-3 23.5 12 12 27 .5 12Zm3 0Q12 2 20.5 12 12 22 3.5 12Z"/><circle cx="12" cy="12" r="4.4"/><path class="cut10" d="M13.6 10.3v.2"/><path d="M6 3.3Q12 0 18 3.3 12 2 6 3.3ZM6 20.7Q12 24 18 20.7 12 22 6 20.7Z"/>',
 tal:'<circle cx="12" cy="3.5" r="2.1"/><circle cx="5" cy="6" r="1.9"/><circle cx="2.6" cy="12.3" r="1.7"/><circle cx="19" cy="6" r="1.9"/><circle cx="21.4" cy="12.3" r="1.7"/><circle cx="12" cy="10" r="2.6"/><path d="M3 15l6-2h6l6 2-1 3-5-2v5l-3 2-3-2v-5l-5 2Z"/>',
 spd:'<circle cx="18.8" cy="4.5" r="2.8"/><path d="m2 4 13 2 3 4-4 3 5 1-11 9 4-7-6 1 5-7L1 8l10-.5Z"/>',
 luk:'<path d="M12 11C2 5 10-1 12 3c3-4 10 2 0 8Zm1 1c6-10 12-3 8 0 4 2-2 10-8 0Zm-2 0C5 2-1 9 3 12c-4 2 2 10 8 0Zm1 1c-10 6-2 12 0 8 3 4 10-2 0-8Zm1 1q3 6 8 7l-1 2q-5-2-7-9Z"/>'
};
function statIcon10(k){
 return signs10[k]?`<svg class="sig10" viewBox="0 0 24 24" data-stat="${k}" role="img" aria-label="${AT[k]}"><title>${AT[k]}</title>${signs10[k]}</svg>`:''
}
/* 个人行囊、补给详情和回合内操作都读取同一套数值。 */
function itemDesc(m,k,t){
 if(k==='ticket'&&G?.isJY)return fieldItem15(k).d;
 const P=RULE.pipe,p=G.pt(m),pipe=G.on('pipe'),rate=pipe?P.heal[p]:.45;
 const hp=f=>Math.round(f*(100+G.fx(m,'kitp'))*10)/10+'%';
 const d={
  med:`本人回复 ${hp(rate)} 最大生命${G.fx(m,'party')?'，附近队友回复 '+hp(pipe?rate*Math.max(.25,P.party[p]):.25)+(G.aid17(m)?' + 5 点生命':''):''}`,
  medx:`${t?'参战':'3 格内'}友方各回复 ${hp(pipe?rate*.85:.4)} 最大生命`,
  tonic:'本人回复 '+(pipe?P.san[p]:2)+' 点理智',
  wort:'获得 '+P.xp[p]+' 点基础经验',
  panax:'净化最多 '+(2+p)+' 种伤病及对应数量的战斗异常',
  nettle:`战斗中立即追加一次行动。行军完美检定并额外 +${P.step[p]} 步`,
  nightw:`战斗闪避 +${P.eva[p]}%，持续 2 回合。行军当日免疫伏击`,
  ward:`参战友方各获得 ${6+2*m.lv} 点基础屏障`,
  bomb:`敌方全体受到 ${G.bombPower(m)} 点火焰伤害并附加 3 层基础灼燃`,
  gel11:`本局生命上限 ${G.maxhp(m)} → ${G.maxhp(m)-3}，随后回满生命。不能净化，已用 ${m.plus.gel11||0}/3 次`,
  stim:'本场自身伤害 +18%，不可叠加',
  rum25:ITEMS.rum25.d+(G.on('immune')&&G.fx(m,'im_conf')&&!(t?.s.wet>0)?'（当前免疫混乱，可免除副作用）':''),
  wine25:ITEMS.wine25.d+(G.on('immune')&&G.fx(m,'im_conf')&&!(t?.s.wet>0)?'（当前免疫混乱，可免除副作用）':'')
 };
 return (d[k]||fieldItem15(k).d)+' · '+({mf:'行军 / 战斗',m:'行军',f:'战斗',a:'交互'}[ITEMS[k].u]||'')
}
function markTargets(F,T,mv,target,ally,t,side){
 const second=T==='two'&&F.foes.find(o=>o!==target&&o.hp>0&&(!F.garden2||jyTarget2(o)));
 for(const e of map2.bars||[]){
  const x=e.u;let text='';
  if(mv&&x.foe&&x.hp>0&&(!F.garden2||jyTarget2(x))){
   const n=F.foes.indexOf(x)+1;
   if(T==='all')text='群攻';
   else if(T==='rnd')text='随机';
   else if(x===target&&['one','spl','two','multi'].includes(T))text='目标 '+n;
   else if(x===second||side.includes(x))text='波及 '+n;
  }else if(mv&&!x.foe&&!x.down&&!x.j2?.held){
   if(T==='ally'&&x===ally)text='支援';
   if(['team','heal','sup'].includes(T)||T==='self'&&x===t)text='增益'
  }
  if(text)e.dataset.aim=text;else delete e.dataset.aim;
  e.classList.toggle('main-aim',text.startsWith('目标'));
 }
}
function clearTargets(){Order17.clear();for(const e of map2.bars||[]){delete e.dataset.aim;e.classList.remove('main-aim')}}
// 战斗换装只能在自己的行动中提交，跟换上前一样使用角色自己的装备槽。
function battleKit8(m,t,fin){
 const list=[...m.bag].sort((a,b)=>Number(GEAR[b].k==='w')-Number(GEAR[a].k==='w')||(GEAR[b].quality12?.rank||0)-(GEAR[a].quality12?.rank||0));
 const h=el(`<section class="kit8" role="dialog" aria-modal="true" aria-label="战斗换装"><header>
  <b>${m.cn}　·　换装</b><span>每回合一次，保留出手和用药机会</span></header>
  <div class="rack8">${list.map((g,i)=>`<button type="button" data-kit8="${i}" aria-pressed="false">
  ${gq(g)}<span>${GEAR[g].n}<small>${gradeTag12(GEAR[g])} ${GEAR[g].k==='w'?weaponKind9(GEAR[g]).cn+' · '+GEAR[g].dmg: (GEAR[g].type13||SLOT[GEAR[g].sl]||'藏品')}</small></span></button>`).join('')}</div>
  <div class="gear8"></div></section>`);
 const info=$('.gear8',h),buttons=$$('button[data-kit8]',h);
 function pick(i){
  const g=list[i],o=GEAR[g],weapon=o.k==='w',seat=weapon?null:G.seat(m,g);
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i?'true':'false'));
  const swap=weapon?m.eq.w:seat.ok&&seat.i>=0?m.eq.r[seat.i]:null;
  const select=seat?.choose?`<select aria-label="选择换下的装备"><option value="">选择换下的装备</option>${m.eq.r.map((r,j)=>G.on('doll')&&GEAR[r].sl==='off'?'':`<option value="${j}">${GEAR[r].n}</option>`).join('')}</select>`:'';
  const block=seat&&!seat.ok&&!seat.choose?seat.why||'没有可用装备位':'';
  const changes=(swap?'换下 '+GEAR[swap].n:'')+(weapon&&G.two(m,g)&&G.si(m,'off')>=0?' · 副手将放回背包':'');
  const move=weapon?' · '+G.weaponMoves(o).map(v=>v.n+' '+v.s+'格').join(' / '):'';
  info.innerHTML=`<div>${gradeTag12(o)} <b>${o.n}</b> ${tagT(o)}<small>${weapon?wT(g)+move+'　':''}${gearEffect1511(o,m)}${G.rot[g]?' · 腐蚀中，效果暂时失效':''}</small>
    <em>${block||changes||select||'装备到空位'}</em></div>
    <button type="button" class="go sm" ${block||select?'disabled':''}>确认换装</button>`;
  const go=$('.go',info),sel=$('select',info);
  if(sel)sel.onchange=()=>{go.disabled=sel.value===''};
  go.onclick=()=>{
   if(go.disabled||t.swapped||!m.bag.includes(g))return;
   go.disabled=true;sfx('click');
   fin({act:'swap',g,...(sel?{slot:Number(sel.value)}:{})})
  }
 }
 buttons.forEach((b,i)=>b.onclick=()=>{sfx('pick',.5);pick(i)});
 if(list.length)pick(0);
 return h
}
EV.swapped=async({m,t,g})=>{
 if(map2.mode)map2.mode[m.i]=0;
 sfx('equip');refresh();toast(m.cn+' 已换装，仍可行动',1200);await wait(320)
};
function rescueStrip8(row,m,t,fin){
 const B=G.B,down=G.rescuable(B);
 if(!down.length)return;
 const enabled=G.canRescue(B,t),drug=!G.cant(m,'rev',t);
 const h=el(`<div class="rescue8"><div><b>${ico('heal')}战斗复活</b>
  <small>${enabled?'消耗本次出手和 1 次医疗支援，余 '+G.hope+' 次':G.on('life')?'医疗支援已用尽':'未开启医疗支援'}${drug?' · 可用复苏剂':''}</small></div>
  ${down.map(u=>`<button type="button" data-rescue="${B.team.indexOf(u)}" ${enabled||drug?'':'disabled'}>${av(u.m)}${u.m.cn}</button>`).join('')}</div>`,row);
 const info=$('.use7',row);
 h.after(info);
 function pick(u,viaItem){
  const index=B.team.indexOf(u);
  for(const b of $$('[data-rescue]',h))b.setAttribute('aria-pressed',+b.dataset.rescue===index?'true':'false');
  info.hidden=false;info.dataset.k='rescue';
  info.innerHTML=`<span>救起 ${u.cn}　·　${viaItem?'使用一支强心复苏针，仍可出手':'恢复半血，首次行动等待缩短 35%'}</span><div class="rescueButtons8">
    ${enabled&&!viaItem?`<button class="go sm" data-pool>支援复活　+${Math.round(G.maxhp(u.m)*RULE.life.hp)}</button>`:''}
    ${drug?`<button class="go sm" data-stim>复苏针　+${Math.round(G.maxhp(u.m)*.4)}</button>`:''}</div>`;
  const commit=v=>{if(!h.isConnected)return;sfx('confirm');fin({...v,target:index})};
  const a=$('[data-pool]',info),b=$('[data-stim]',info);
  if(a)a.onclick=()=>commit({act:'revive'});
  if(b)b.onclick=()=>commit({act:'use',k:'rev'})
 }
 for(const b of $$('[data-rescue]',h))b.onclick=()=>pick(B.team[+b.dataset.rescue],!enabled);
 if(drug){
  const fast=$('[data-fast="rev"]',row);
  if(fast)fast.onclick=()=>{
   if(down.length===1){pick(down[0],true);return}
   info.hidden=false;info.dataset.k='rescue';
   info.innerHTML='<span>选择强心复苏针的使用对象</span>';
   down.forEach(u=>{
     const b=el(`<button class="go sm">${u.cn}</button>`,info);
     b.onclick=()=>pick(u,true)
   })
  }
 }
}
function combatStrip(h,m,t,fin){
 $('.quick7',h)?.remove();

 const ks=packL(m).filter(k=>ITEMS[k].u.includes('f'));
 const row=el(`<div class="quick7"><div class="cons7"><strong>${t.used?'本回合已使用':ks.length?'随身道具 · 不占出手':'未携带战斗道具'}</strong>${ks.map(k=>`<button type="button" data-fast="${k}" title="${itemDesc(m,k,t)}" class="${G.cant(m,k,t)?'off':''}">${itI(k)}<span>${fieldItem15(k).n}</span> ×${m.pk[k]}</button>`).join('')}</div><div class="use7" hidden></div></div>`);
 h.appendChild(row);
 const info=$('.use7',row);
 $$('[data-fast]',row).forEach(b=>b.onclick=()=>{
  const k=b.dataset.fast,reason=G.cant(m,k,t);
  info.hidden=info.dataset.k===k&&!info.hidden;info.dataset.k=k;
  for(const o of $$('[data-fast]',row))o.classList.toggle('picked',!info.hidden&&o===b);
  info.innerHTML=`<span>${itemDesc(m,k,t)}</span>${reason?`<strong>${reason}</strong>`:`<button class="go sm">使用${fieldItem15(k).n}</button>`}`;
  const use=$('button',info);if(use)use.onclick=()=>{use.disabled=true;fin({act:'use',k})}
 });
 rescueStrip8(row,m,t,fin)
}
// 单击仅选中，双击、两次轻触或键盘进入详情。支付始终单独确认。
function priceDetail(g,x,total){
 const {story,days,pct}=G.market(),{scarcity,chaos,bargain}=G.priceMods();
 const rate=Math.round(((x.rate||1)-1)*100);
 const terms=['基价 '+PR[GEAR[g].r],'主线 +'+story+'%',G.ftkround?'难度通胀系数 '+G.market().rate+'%':'日程 +'+days+'%',
  story+days>=100?'主线与日程封顶 +100%':'',rate?'商户 +'+rate+'%':'',
  scarcity?'灾厄 +'+scarcity+'%':'',chaos?'坍缩 +'+chaos+'%':'',bargain?'议价 −'+bargain+'%':''];
 return `<div class="quote8"><b>成交价　${ING} ${total}</b><small>${terms.filter(Boolean).join(' · ')}</small></div>`
}
function hookDetails(h,list,m,x,go){
 $('.detail7',h)?.remove();
 for(const b of $$('[data-b],[data-kit]',list)){
  const kit=b.dataset.kit,order=b.dataset.order9,i=+b.dataset.b,g=kit?null:order||x.stock[i],o=kit?ITEMS[kit]:GEAR[g];
  const show=()=>{
   if(!TP||TP.h!==h||!b.isConnected||$('.detail7',h))return;
   const c=kit?G.icost(kit,x):G.cost(g,x),lack=b.dataset.lack;
   const actions=!kit&&o.k==='w'?G.weaponMoves(o,m).map(v=>
    `<p><b>${v.n}</b>　${v.s} 格 · ${TGT[v.t]||'支援'} ${v.d?' · '+v.d:''}</p>`).join(''):'';
   const cover=el(`<div class="detail7"><section role="dialog" aria-label="商品详情"><header>${kit?itI(kit,'lg'):gi(g)}<div>${kit?`<b>${o.n}</b><small>剩余 ${x.goods[kit]} 件 · 已携带 ${m.pk[kit]||0} 件</small>`:gcard(g,m)}</div></header>
    <div class="desc7">${kit?itemDesc(m,kit):equipHint(m,g)}${actions}</div>
    ${kit?'':priceDetail(g,x,c)}<small>${m.cn} · 持有 ${m.coin} 枚源石锭${lack?'':' · 购后剩余 '+(m.coin-c)+' 枚'}</small>
    <footer><button class="lv">返回</button><button type="button" class="go" ${lack?'disabled':''}>${lack||'确认购买'}　${ING} ${c}</button></footer></section></div>`,h);
   const back=()=>{cover.remove();b.focus()};
   $('.lv',cover).onclick=back;cover.onclick=e=>{if(e.target===cover)back()};
   cover.onkeydown=e=>{if(e.key==='Escape')back()};
   $('.go',cover).onclick=()=>{cover.remove();go(kit?{act:'kit',k:kit}:order?{act:'order9',g:order}:{act:'buy',i})};
   $('.lv',cover).focus();sfx('pick',.5)
  };
  let last=-1000;
  b.title='双击查看 '+o.n;b.ondblclick=show;
  b.onclick=e=>{
   const now=performance.now();
   for(const el of $$('.selected7',list))el.classList.remove('selected7');
   b.classList.add('selected7');
   if(!e.detail||now-last<500)show();
   last=now
  }
 }
}
function decide7(title,icon,body,options){
 return new Promise(resolve=>{
  const h=el(`<div class="card decide7"><header>${icon}<h3>${title}</h3></header>${body}<footer>${options.map(([k,n,c])=>`<button type="button" data-pick="${k}" class="${c}">${n}</button>`).join('')}</footer></div>`);
  $$('[data-pick]',h).forEach(b=>b.onclick=()=>{sfx('confirm');close();resolve(b.dataset.pick)});
  open(h);
  const holder=$('[data-purse10]',h);
  if(holder&&typeof mountTreasure10==='function')mountTreasure10(holder,'purse')
 })
}
ASK.purse=({m,who,coin,kills,plan=G.pursePlan(m,who,coin)})=>{
 const remainder=coin%plan.length;
 return decide7('一袋源石锭　×'+coin,`<figure class="preview10"><div data-purse10><img src="${m3('purse7',100,100)}" alt=""></div><figcaption>拖动旋转</figcaption></figure>`,
  `<div class="split8"><b>${kills?'击败 '+kills+' 名敌人　·　':''}${m.cn} 分配${G.bountyRate()>100?(G.ftkround?' · 章节奖励 +':' · 轮次奖励 +')+(G.bountyRate()-100)+'%':''}</b><span>平分后到账</span></div>
   <div class="parts7">${plan.map(r=>{
    const o=G.team[r.i];
    return `<div>${av(o)}<span>${o.cn}${r.bonus?`<small>份额 ${r.base}　收益 +${r.bonus}%</small>`:''}</span><strong>+${r.split}</strong></div>`
   }).join('')}</div>
   <p>${remainder?'余下 '+remainder+' 枚从分配者起依次发放。':''}金额已含个人加成。选择独吞，只有你能领到这袋钱。</p>`,
  [['keep','独吞　+'+plan[0].keep,'lv'],...plan.slice(1).map(r=>['to'+r.i,'给'+G.team[r.i].cn+'　+'+G.income(coin,r.bonus),'lv']),['split','平分给参战队友','go']])
};
ASK.mimicChoice=({known})=>decide7(known?'发现宝箱怪':'未能看穿伪装',pic('chest2',RINGC.danger),
 `<p>${known?'你们已识破拟态。主动攻击可抢占先手，获胜后再开箱。':'箱内可能藏有敌人。继续开箱若触发拟态，敌人将抢先行动。'}离开会放弃本房间战利品。</p>`,
 [['leave','绕开离去','lv'],['fight',known?'主动迎战':'继续开箱','go']]);
// 结算回执独立于弹窗和短提示，旁观端无需确认。完整流水只写一次。
EV.paid=async({m,paid,solo,coin,who,recipient})=>{
 const only=who?.length===1;
 const mode=only?'单人领取':solo?(recipient!=null&&recipient!==m.i?'交给'+G.team[recipient].cn:m.cn+'独吞'):'平分';
 const lines=Object.entries(paid).map(([i,n])=>G.team[i].cn+' +'+n);
 rec('一袋源石锭 ×'+coin+' · '+mode+'　'+lines.join('　'));
 refresh();sfx('buy',.65);
 const me=NET?NET.seat:ME,amount=paid[me];
 const detail=!NET&&ALL?lines.join('　'):amount?'你获得 +'+amount+'　·　余额 '+G.team[me].coin:
  who?.some(o=>o.i===me)?'本次未分得源石锭':'本次未参与分配';
 $('#receipt8')?.remove();
 const card=el(`<div id="receipt8" role="status"><div class="badge10" aria-hidden="true"><img src="${m3('purse7',84,84)}" alt=""></div><div>
  <span>源石锭 ×${coin}　·　${mode}</span><b>${detail}</b></div></div>`,document.body);
 if(only&&typeof mountTreasure10==='function'){
  const badge=$('.badge10',card);
  mountTreasure10(badge,'purse');
  const view=$('canvas',badge);if(view)view.tabIndex=-1
 }
 setTimeout(()=>card.remove(),Math.max(1800,3800/Math.sqrt(SPEED)));
 await wait(480)
};
EV.dryMarket=async({m})=>{if(!NET||isMe(m))toast('暂时没有新装备，已保留库存，本次未扣款',1800)};
// 部署与战报共用通行队列。联机旁观仅显示进度，轮到自己时才打开操作面板。
const trapBadge8=v=>v.hit?(v.n?'−'+v.n+' 生命':'负伤 · 1 生命'):v.act==='safe'?'安全通过':v.cleared?'已拆除':'闪避成功';
function trapPanel8({m,i,who,past,n=0},live=false){
 return `<header><div><small>警戒机关廊道</small><h3>${m.cn} <span>${live?'正在通过':'选择行动'}</span></h3></div>
  <b>${i+1} <span>/ ${who.length}</span></b></header><div class="queue8">${who.map((o,j)=>{
    const prev=past[j],active=i===j;
    return `<div class="${active?'current':prev?.hit?'hurt':prev?'done':''}">${av(o)}
     <div><b>${o.cn}</b><small>${prev?trapBadge8(prev):active?'生命 '+(o.hp+n)+' / '+G.maxhp(o):'才艺 '+G.st(o,'tal')+' · 感知 '+G.st(o,'awr')}</small></div></div>`
   }).join('')}</div>`
}
ASK.trapPass=d=>new Promise(resolve=>{
 const {m,i,who,canPass,disarm,hurt}=d;
 const h=el(`<div class="card trap8">${trapPanel8(d)}
  <p>${d.slip===3?'绝境 · 单独穿过须全中才能免伤。':'这道机关仍在运作。'}失误只伤本人，受伤后也能通过。</p>
  <div class="op"></div><div class="tools8"></div>
  <p>理智 ${m.san}　·　点击检定格可锁定命中。${canPass?'每人可让位一次。':''}</p></div>`);
 const op=$('.op',h),act=k=>focus=>resolve({act:k,focus});
 const cost=p=>Math.max(0,Math.min(m.hp-1,Math.max(1,Math.round(G.maxhp(m)*p/100))));
 optRow(op,{n:'单独穿过　·　失败 −'+cost(hurt)+' 生命',at:'awr',m,c:3,need:d.slip||2,fn:act('slip'),go:'通过'});
 optRow(op,{n:'为全队拆除　·　失败 −'+cost(hurt+8)+' 生命',at:'tal',m,c:disarm,need:disarm,fn:act('disarm'),go:'拆除'});
 const alt=(k,label)=>{
  const b=el(`<button type="button" data-choice="${k}">${label}</button>`,$('.tools8',h));
  b.onclick=()=>{sfx('click');close();act(k)(0)}
 };
 if(G.holder(m,'pliers'))alt('tool','消耗 1 把工程拆解钳，直接拆除');
 if(canPass)alt('pass','让'+who[i+1].cn+'先上');
 open(h)
});
EV.trapYield=async({m,next})=>{
 rec(m.cn+'让位，改由'+next.cn+'先过机关');
 popM(next,'先行','c');await wait(460)
};
EV.trapStep=async d=>{
 const {m,q,n,act,hit,cleared,who,i}=d;
 const what={slip:'单独穿过',disarm:'拆除机关',tool:'使用工程拆解钳',safe:'机关已解除'}[act];
 const h=el(`<div class="trap8 result8" role="status">${trapPanel8(d,true)}
   <div class="check8"><b>${what}</b>${q?q.l.map(()=>' <i>◇</i>').join(''):''}</div>
   <strong>${q?'正在检定…':'安全通道已开启'}</strong></div>`,stage);
 const out=$('strong',h);
 if(q){
  const tiles=$$('.check8 i',h);
  await revealDice23(tiles.length,102,j=>{
   const tile=tiles[j],v=q.l[j];tile.className=v===2?'locked':v?'ok':'miss';
   tile.textContent=v?'◆':'×';sfx(v?'pick':'drop',.45)
  })
 }
 const ms=(act==='safe'?850:1450)/SPEED;
 Underground.cross({...d,ms});
 await wait(ms*SPEED*.48);
 const text=(act==='disarm'&&hit?'拆除失败　':'')+trapBadge8(d);
 h.classList.add(hit?'hurt':'done');out.textContent=text+'　·　生命 '+m.hp+' / '+G.maxhp(m);
 rec('机关廊道　'+m.cn+' · '+what+' · '+text);
 if(hit){if(!StrikeArt.reduce())shake(5);Snd.detail13('snap',SPEED);sfx('enemyHit',.58)}
 else{if(cleared&&act!=='safe')Snd.detail13('clasp',SPEED);sfx(cleared&&act!=='safe'?'bondUp':'pick',.65)}
 popM(m,n?'−'+n:hit?'险过':cleared?'安全':'闪避',hit?'b':'g');
 refresh();await wait(ms*SPEED*.52+(i===who.length-1?530:170));h.remove()
};
EV.migrate=async({changes})=>{
 for(const {from,to} of changes){unpin(G.map.cells[from]);unpin(G.map.cells[to])}
 maskD=lblD=dirty=true;sync();refresh();
 const t='移动城市迁徙 · '+changes.map(v=>v.n+' → '+G.map.cells[v.to].pl.n+'站').join('，');
 rec(t);toast(t,2900)
};
EV.supply=async({m,who,to,k})=>{
 unpin(G.q(m));refresh();const s='海上补给 · 船体 +1，全船生命 +20%、理智 +1'+(to?'，'+to.cn+'获得'+fieldItem15(k).n:'，行囊已满');
 rec(s);toast(s,2300);sfx('heal')
};


function weaponList9(g,m,fresh){
 const o=GEAR[g],a=weaponKind9(o).at;
 const owner=m&&m.d?m:m?{d:m,plus:m.sub==='wander'?{wander9:1}:{}}:null;
 return '<div class="moves9">'+G.weaponMoves(o,owner,fresh).map(v=>{
  const p=m&&m.d?Math.min(100,Math.max(0,v.fx?.sure?100:G.st(m,a)-(v.penalty||0))):0;
  return `<div><b>${v.n}</b><strong>${v.s} 格${m&&m.d?' · '+p+'%':''}</strong><small>${TGT[v.t]}　${v.d}</small></div>`
 }).join('')+'</div>'
}
function dodgeView15(m,t){
 const v=G.heroDodge15(m,t);
 const sure=Math.max(0,G.fx(m,'understudy')-(t?.und||0));
 const d=['常驻 '+v.base+'%'];
 for(const [name,n] of [['姿态',v.stance],['药剂或招式',v.skill],['临时强化',v.stealth],['首轮',v.opening]])if(n)d.push(name+' +'+n+'%');
 if(v.blocked)d.push((v.blocked==='steel11'?'铁卫':'缠绕')+'使普通闪避归零');
 else if(v.total>=80)d.push('已达 80% 上限');
 if(sure)d.push('替补演员另有 '+sure+' 次必闪');
 const note=d.join(' · '),label='闪避率 '+v.rate+'%';
 return {...v,sure,note,label,title:label+'（'+note+'）。普通闪避上限 80%，队友干扰、魔像和格挡另计。'}
}
function dodgeTag15(m,t,short=false){
 const v=dodgeView15(m,t);
 const kind=v.blocked?'off':v.rate>v.base?'up':'';
 return `<em class="evadeTag15 ${kind}" title="${v.title}" aria-label="${v.title}">${short?'闪':'闪避 '}${v.rate}%</em>`
}
function resistLine9(m){
 const l=Object.entries(IMN).filter(([k])=>G.on('immune')&&(G.fx(m,'im_'+k)||['burn','frz','shock'].includes(k)&&(G.B?G.sumUp('all'+k):G.fx(m,'all'+k)))).map(a=>a[1]);
 const v=dodgeView15(m,G.B?.team.find(t=>t.m===m));
 return `<div class="evadeInfo15${v.blocked?' off':''}" title="${v.title}">
  <div>${ico('feint')}<strong>闪避率</strong><b>${v.rate}%</b><small>上限 80%</small></div>
  ${v.sure||v.blocked||v.total!==v.base||v.total>80?'<p>'+v.note+'</p>':''}
 </div><div class="tl"><p>${l.length?'免疫 '+l.join('、'):'无装备免疫'}</p></div>`
}
function defenseLine9(u){
 const wet=u.s.wet>0,l=G.on('immune')?G.defenses9(u).map(k=>IMN[k]||ST[k]?.cn||k):[];
 const text=l.length?(wet?'压制 ':'免 ')+l.join('·'):'',armor=G.defense14(u,false),res=G.defense14(u,true);
 return `<div class="values9" title="物理防御 ${armor}，法术抗性 ${res}，每点抵消 1 点对应伤害，闪避 ${G.evasion9(u)}%">物防${armor} 法抗${res}${G.evasion9(u)?' 闪'+G.evasion9(u)+'%':''}</div>${text?`<small title="${text}" class="${wet?'wet':''}">${text}</small>`:''}`
}

function orderShelf9(m,x){
 const list=G.catalog9(x);
 if(!list.length)return '';
 return `<h4>学识定购</h4><p class="hint">每件武器全队限购一把。双击查看，按本店现价结算。</p><div class="gl g2">${list.map(({wp:g,n})=>{
  const c=G.cost(g,x),o=GEAR[g];
  return `<button type="button" class="ge ${gearClass12(o)}" data-b="-1" data-order9="${g}" data-lack="${m.coin<c?'源石锭不足':''}"><q>${gi(g)}</q><span>${gcard(g)}<small class="fit">${o.n!==n?n+' · ':''}${G.weaponMoves(o).map(v=>v.n).join(' / ')}</small></span>${prc(c)}</button>`
 }).join('')}</div>`
}
