/* 远征奇观使用同一套地点卡、检定动画和队友频道。 */
WON.fair.n='猩红剧团 · 黑暗嘉年华';
WON.fair.d='金钱、经验和性命都是赌注。揭幕前先看清每项演出的奖惩。';
WON.night.d='夜间出售高阶装备与永久提升属性的黑市秘丸，天亮收摊。';
for(const [t,a] of Object.entries(ATLAS9)){
 WON[t]=a;
 NAME[t]=x=>x.n+(x.lit?' · 已点亮':'');
 if(!a.act)continue;
 VIS_[t]=[a.icon,a.act,'tn'];
 TILE[t]=({x})=>({k:a.model,c:RINGC[a.cat],t:x.n,d:a.d});
 OP2[t]=(w,{m,x,opts,O,me,r,row})=>{
  const list=opts||G.atlasChoices9(m,x);
  w.h.classList.add('f-fa');
  if(!list.length)O.insertAdjacentHTML('beforeend','<p class="hint">'+(t==='pool9'?'尚未探明其他远古折跃台，找到第二座后即可互传。':'此地已无可选操作。')+'</p>');
  list.forEach((o,i)=>row(i,{...o,s:o.s+(o.at?' · ':''),go:t==='pool9'?'折跃':'确认',off:!me||o.off,nf:o.nf?'forced':0},()=>o.key));
  if(t==='table9'&&m.hp<=G.atlasCost9(m))O.insertAdjacentHTML('beforeend','<p class="hint">生命不足，无法献祭。</p>');
  if(me&&r)$('.lv',backB(O,'离开')).onclick=()=>{sfx('click');r(null)}
 }
}
ASK.atlas9=askW;
WAITT.atlas9='正在探索地点';
OWNW.push('atlas9');
function atlasInfo9(q,x,m,k){
 const d=[ATLAS9[x.t].d];
 if(x.lit)d.push('灯塔已点亮。');
 if(x.t==='trainer9')d.push(x.trained?.includes(m.i)?m.cn+' 已完成特训。':'特训需 '+G.price(22)+' 枚源石锭。');
 if(x.t==='pool9')d.push('已探明的远古折跃台共 '+G.map.cells.filter(o=>o.seen&&o.x?.t==='pool9').length+' 座。');
 if(x.t==='casino9'&&x.played?.[m.i]===G.day)d.push(m.cn+' 今日已参与。');
 if(x.t==='table9')d.push(m.cn+' 需献出 '+G.atlasCost9(m)+' 点生命。');
 return [x.n,d,k]
}
function atlasSync9(m){
 unpin(G.q(m));sync();repin();refresh();tip.q=null
}
EV.atlasSpent9=async({m})=>atlasSync9(m);
function atlasLog9(m,text){
 const line=m.cn+' · '+text;
 if(NET?.play&&!mine(m))brief7(line);
 else{rec(line);toast(line,1700)}
}
EV.atlasResult9=async({m,x,text,q,ok=true})=>{
 atlasSync9(m);
 if(!mine(m)||!WN||WN.m!==m)return atlasLog9(m,x.n+' · '+text);
 const w=WN;if(q)await rollIn(w,q);
 sfx(ok?'bondUp':'error',.7);res_(w,{ok,hd:text});await done_(w)
};
EV.candy9=async({m,at,cost})=>{
 refresh();if(mine(m))sfx('buy');Watch16.fresh();
 atlasLog9(m,AT[at]+' 永久 +1 · 源石锭 −'+cost)
};
/* 秘丸在夜市单独陈列，和武器、药品一样双击查看，确认购买后立即生效。 */
TABS.candy9='黑市秘丸';
const candyName9=at=>'特调'+AT[at]+'丸';
TB.candy9=(m,x)=>{
 const cost=G.price(15);
 return '<p class="hint">坎诺特渠道流出的浓缩食补丸，当场服下永久提升本次远征的基础属性，不占行囊。每类每晚限售 1 枚。</p>'+G.candyStock9(x).map(at=>{
  const v=G.st(m,at),sold=x.candy9?.[at]===G.day;
  const lack=sold?'已售罄':v>=95?'属性已满':m.coin<cost?'源石锭不足':'';
  return `<button class="wide" type="button" data-candy9="${at}" data-lack="${lack}">${ico('sight')}<span>${candyName9(at)}<small>${m.cn} · ${AT[at]} ${v} → ${Math.min(95,v+1)} · ${lack||'剩余 1 枚'}</small></span>${prc(cost)}</button>`
 }).join('')
};
function hookCandy9(h,list,m,x,go){
 for(const b of $$('[data-candy9]',list)){
  const at=b.dataset.candy9;
  const show=()=>{
   if(!TP||TP.h!==h||!b.isConnected||$('.detail7',h))return;
   const cost=G.price(15),v=G.st(m,at),lack=b.dataset.lack;
   const cover=el(`<div class="detail7"><section role="dialog" aria-label="秘丸详情"><header>${ico('sight')}<div><b>${candyName9(at)}</b><small>仅在流动夜市出售</small></div></header>
    <div class="desc7">${m.cn} 当场服食，${AT[at]}从 ${v} 提高至 ${Math.min(95,v+1)}。药力持续至本次远征结束。</div>
    <small>持有 ${m.coin} 枚源石锭${lack?'':' · 购后剩余 '+(m.coin-cost)+' 枚'}</small>
    <footer><button class="lv">返回</button><button type="button" class="go" ${lack?'disabled':''}>${lack||'购买并服食'}　${ING} ${cost}</button></footer></section></div>`,h);
   const back=()=>{cover.remove();b.focus()};
   $('.lv',cover).onclick=back;cover.onclick=e=>{if(e.target===cover)back()};
   cover.onkeydown=e=>{if(e.key==='Escape')back()};
   $('.go',cover).onclick=()=>{cover.remove();go({act:'candy9',at})};
   $('.lv',cover).focus();sfx('pick',.5)
  };
  let last=-1000;b.title='双击查看 '+candyName9(at);b.ondblclick=show;
  b.onclick=e=>{
   const now=performance.now();
   for(const el of $$('.selected7',list))el.classList.remove('selected7');
   b.classList.add('selected7');if(!e.detail||now-last<500)show();last=now
  }
 }
}
