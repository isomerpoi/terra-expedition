/* 队员卡只投影本人的行囊。两排各五格，顺序不随战斗或可用性改变。 */
function pockets12(m,u,battle){
 const keys=packL(m);
 const cells=Array.from({length:10},(_,i)=>{
  const k=keys[i];
  if(!k)return '<i aria-hidden="true"></i>';
  const I=ITEMS[k],n=m.pk[k],label=I.n+' × '+n;
  const dim=m.dead||!I.u.includes(battle?'f':'m')||battle&&(!u||u.down||u.used);
  return `<button type="button" data-pocket12="${k}" class="${dim?'rest12':''}" title="${esc(label+'　'+I.d)}" aria-label="${m.cn}，${label}，查看用法">${itI(k)}${n>1?'<sup>'+n+'</sup>':''}</button>`
 });
 return `<div class="pockets12" role="group" aria-label="${m.cn}的随身物品">${cells.join('')}</div>`
}
// 与背包共用当前行动的决策回调。仅预览时不锁定目标、不消耗物品。
function pocketUse12(m,slot){
 if(box.className||TK||map2.ride||$('.sheet10',bar)||$('#use12'))return;
 const g=G,B=g.B,t=B?.team.find(o=>o.m===m),k=slot.dataset.pocket12;
 if(!g.has(m,k))return;
 const action=()=>B?map2.use12:map2.plan,fin=action();
 const blocked=()=>{
  if(G!==g||B!==g.B||fin!==action()||box.className||TK||map2.ride)return '行动已变化';
  if(m.dead||t?.down)return '倒地时无法使用物品';
  if(B&&!t)return '未参与本场战斗';
  if(!isMe(m))return '由物品持有者使用';
  if(B?B.cur!==t:g.cur!==m)return '等待'+m.cn+'的回合';
  if(!fin)return B?'请在出手前使用':'请在行军前使用';
  return g.cant(m,k,t)
 };
 const reason=blocked(),targets=!reason&&k==='rev'?g.rescuable(B):[];
 const pane=el(`<dialog id="use12" aria-labelledby="useTitle12" aria-describedby="useDesc12">
  <header>${itI(k)}<div><small>${m.cn}　·　持有 ${m.pk[k]}</small><b id="useTitle12">${ITEMS[k].n}</b></div><button type="button" data-x12 aria-label="关闭">×</button></header>
  <p id="useDesc12">${esc(itemDesc(m,k,t))}</p>
  ${reason?'<output>'+esc(reason)+'</output>':`<footer>${targets.length?targets.map(u=>`<button type="button" data-apply12="${B.team.indexOf(u)}">救起 ${u.m.cn}</button>`).join(''):'<button type="button" data-apply12>使用</button>'}</footer>`}
 </dialog>`,document.body);
 const dismiss=()=>{pane.close();pane.remove()};
 $('[data-x12]',pane).onclick=dismiss;
 pane.oncancel=e=>{e.preventDefault();dismiss()};
 pane.onclick=e=>{if(e.target===pane){const r=pane.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}};
 for(const b of $$('[data-apply12]',pane))b.onclick=()=>{
  if(!pane.isConnected)return;
  const v={act:'use',k};
  if(k==='rev')v.target=Number(b.dataset.apply12);
  const stop=blocked()||k==='rev'&&!g.rescuable(B).includes(B.team[v.target]);
  dismiss();
  if(stop)return;
  sfx('confirm',.7);fin(v)
 };
 const r=slot.closest('.pockets12').getBoundingClientRect();
 pane.showModal();
 const left=Math.min(innerWidth-pane.offsetWidth-8,r.left+(r.width-pane.offsetWidth)/2);
 pane.style.setProperty('--slot-x',Math.max(8,left)+'px');
 pane.style.setProperty('--slot-y',Math.max(8,r.top-pane.offsetHeight-8)+'px');
 ($('[data-apply12]',pane)||$('[data-x12]',pane)).focus({preventScroll:true})
}
function hero11(m,u,battle,cu,parent){
 const hp=u?u.hp:m.hp,mx=G.maxhp(m),s=G.st(m,'san'),dead=m.dead||u?.down;
 const n=G.bot17(m)?m.human?isMe(m)?'你指挥':'房主指挥':'人机':NET?esc(nickOf(m)):isMe(m)&&!ALL?'你':G.wsClient&&G.team.length>3?esc(G.wsClient.room?.members[m.i]?.nick||''):'';
 const state=dead?u?'倒地 · 可复活':'已阵亡':battle&&!u?'未参战':[m.plus.wander9?'流浪者':m.d.job,n].filter(Boolean).join(' · ');
 const xp=xpN(m),sp=G.on('operative9')&&u&&!m.plus.wander9;
 const badge=(key,name)=>{
  const n=G.heroArmor14(m,u,key==='res');
  return `<i class="stat11 ${key}" title="${name} ${n} · 每点抵消 1 点对应伤害">${n}</i>`
 };
 const sym=ailH(m),context=sp?`技力 ${u.sp}/${G.skc(m)}`:battle?'':where(m);
 return el(`<div class="hero10${cu===m?' active10':''}${dead?' fallen10':''}${battle&&!u?' away10':''}" data-i="${m.i}" role="button" tabindex="0" aria-label="${m.cn}的背包，生命 ${hp}/${mx}，理智 ${m.san}/${s}，${state}">
   <div class="portrait10">${av(m)}<b title="等级 ${m.lv}">${m.lv}</b>${badge('def','物理防御')}${badge('res','法术抗性')}</div>
   <div class="herohead10"><b>${m.cn}</b><span>${state}</span>${battle||dead?'':dodgeTag15(m,null)}<i>${ico('pack')}</i></div>
   <div class="heroaux10"><span title="理智 ${m.san}/${s}">${sanH(m)}</span><b class="${hp>=100?'big12':''}">${hp}</b>${pockets12(m,u,battle)}<div class="extra12"><small title="${context}">${context}</small>${sym?`<em>${sym}</em>`:''}<button type="button" class="fund10" title="查看行囊" aria-label="${m.coin} 源石锭，查看行囊">${m.coin} ${ING}</button></div></div>
   <div class="vitals10"><div class="meters10">
    <i title="生命 ${hp}/${mx}"><u style="width:${Math.max(0,hp/mx*100)}%"></u><b>${hp}/${mx}</b></i>
    <i class="xp11" title="${xp?'距升级还需 '+(xp[1]-xp[0])+' 点经验':'已达等级上限'}"><u style="width:${xp?xp[0]/xp[1]*100:100}%"></u><b>${xp?xp.join('/'):'满级'}</b></i>
   </div></div>
   <div class="heroattr10">${atH(m)}</div>
 </div>`,parent)
}
function clockCrew11(m){
 const clock=$('#clock');
 let crew=$('.crew11',clock);
 if(!crew)crew=el('<div class="crew11"></div>',clock);
 const key=G.team.map(o=>o.d.id+':'+!!o.dead).join()+'/'+m.i;
 if(crew.dataset.crew===key)return;
 crew.dataset.crew=key;
 crew.innerHTML=G.team.map(o=>`<i class="${o===m?'here11':''} ${o.dead?'out11':''}" title="${o.cn}">${av(o)}</i>`).join('')
}
/* 用目标、动作、检定类型区分招式，避免仅靠按钮次序识别。 */
const glyphs11={
 blade:'M8.2 14.6 18.9 2.7l3.2-.9-.7 3.4L10 16.6M5.8 12.3l6 6-1.6 1.6-2.1-2.1-3.6 3.5-2-2 3.6-3.6L4 13.9Z',
 bolt:'M2 22 18 6M12 4l10-2-2 10-3-5ZM5 15l-.6 4.5 4.7-.5M3 11C8 3 17 6 14 15c-.5 2.6-1.9 4-4 5.5',
 pierce:'m3 5 8-3 8 3v6q0 7-8 11-5-3-7-7M2 19 22 6m-7 0h7v6',
 arc:'M5 20 19 6M16 3l5 5M4 12l1-4 4-1-4-1-1-4-1 4-2 1 2 1Zm12 9 1-3 4-1-4-1-1-3-1 3-3 1 3 1Z',
 sweep:'M2 18Q6 6 21 4 10 9 7 19Zm10-1q3-5 9-6l-4 6Z',
 run:'M3 4h15l-2 3H2m0 3h9m-8 3h5M22 5l-9 9 6 7h-6l-7-7L16 5Z',
 pack:'M5 8q0-4 7-4t7 4v13H5ZM9 4V2h6v2M5 9h14M8 14h8v4H8ZM2 11v8h3m14-8h3v8h-3',
 taunt:'M2 6h5l5-3 5 3h5l-3 6v4l-7 6-7-6v-4ZM6 10l4 3-4-1m12-2-4 3 4-1m-9 5 3-2 3 2',
 skill:'M13 1 4 14h7l-1 9 10-14h-8Z'
};
function glyph11(key,index,mv,m){
 if(key==='atk')key=mv?.fx?.pierce||index===1?'pierce':G.kind(m).at==='awr'?'bolt':G.kind(m).ar?'arc':'blade';
 if(key==='all')key='sweep';
 const d=glyphs11[key];
 return d?`<svg class="ic mark11 ${key}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`:ico(key)
}
function inlay11(slots,at){
 for(const b of $$('button',slots)){
  if(!b.classList.contains('f')&&!b.classList.contains('f-sk')){
   const pct=$('b',b);
   b.setAttribute('aria-label',b.getAttribute('aria-label')+' '+AT[at]+' '+pct.textContent);
   b.classList.add('regular11');b.insertAdjacentHTML('beforeend',statIcon10(at))
  }
 }
}
/* 单个战斗弹层使用原来的 use、swap、revive 指令。换过装备仍能用药，反之亦然。 */
function battlePack11(m,t,fin){
 const h=battleKit8(m,t,fin),head=$('header',h);
 h.setAttribute('aria-label','战斗背包');
 $('b',head).textContent=m.cn+' · 背包';
 $('span',head).textContent='每回合可用药、换装各一次';
 const items=el('<div class="pocket11"></div>');
 head.after(items);combatStrip(items,m,t,fin);
 const worn=el(`<div class="worn11"><b>已装备</b>${[m.eq.w,...m.eq.r].map(g=>`<span>${gq(g)}${gradeTag12(GEAR[g])} ${GEAR[g].n}</span>`).join('')}</div>`);
 items.after(worn);
 const label=el(`<h4>${t.swapped?'本回合已换装':m.bag.length?'选择备用装备':'暂无备用装备'}</h4>`);
 worn.after(label);
 if(t.swapped||!m.bag.length){$('.rack8',h).remove();$('.gear8',h).remove()}
 return h
}

