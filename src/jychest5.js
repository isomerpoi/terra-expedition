/* 藏钱木盒的交互层。候选和面值都来自 Game，返回槽号而非物件。
 * 投钱以后的动效完全读取快照。用同一份快照显示战斗钱效和战略简报。 */
const Chest5=(()=>{
 const table=JY_DATA2.cash;
 // 四枚「捕风」共用钱名，列表与投钱记录补上受益对象，详情页仍保留原钱文。
 const direction5={E_19:'左',E_20:'右',E_21:'明',E_22:'晦'};
 const name=k=>table[k].name+(direction5[k]?'·'+direction5[k]:'');
 const data=()=>G.sx.jy.box5;
 // 选图时的历次收录只作本机图鉴。对局奖励只认本局 box5.seen，三位玩家互不影响。
 const archiveKey='terra-expedition-jieyuan-coins5',stamps=new Set();
 let localOnly=false;
 function collected(){
   try{
     const a=JSON.parse(localStorage.getItem(archiveKey)||'[]');
     if(Array.isArray(a))for(const k of a)if(JY_MINT5.includes(k))stamps.add(k)
   }catch{localOnly=true}
   return stamps
 }
 function collect(g){
   const list=g?.jy5&&g.sx.jy?.box5?.seen;
   if(!list||list.every(k=>stamps.has(k)))return;
   const seen=collected();
   for(const k of list)if(JY_MINT5.includes(k))seen.add(k);
   try{localStorage.setItem(archiveKey,JSON.stringify([...seen]));localOnly=false}catch{localOnly=true}
 }
 const color=k=>['#ffb6c7','#6ee5d5','#ff9978'][JY_KINDS2.indexOf(table[k].kind)]||'#f7d288';
 const pic5=k=>jyImage2('cash/'+k);
 const tag=o=>[table[o.k].kind,o.p].filter(Boolean).join(' · ');
 const label=o=>name(o.k)+(o.p?'〔'+o.p+'〕':'');
 const int5=n=>String(n).padStart(2,'0');
 const metal=o=>`--metal:${o?color(o.k):'#b99a7c'}`;
 const chip=(o,alt=true)=>o?`<img src="${pic5(o.k)}" alt="${alt?esc(name(o.k)):''}" draggable="false">`:'';
 const art=(o,i='',mark='')=>`<i class="die5 ${mark}" style="${metal(o)}">${chip(o)}${i!==''?`<em>${i}</em>`:''}</i>`;
 const glow6=()=>G?.jyF||!G?' 下次进入是非境时烛火 +1，今昔境最多额外 3 点。':' 下次进入是非境或今昔境时，烛火 +1，最多额外 3 点。';
 const wick6=()=>G?!!G.jy6:PF?.map==='jieyuan';
 const patina=p=>JY_PATINA5[p]+(p==='引光'&&wick6()?glow6():'');
 const effect=k=>(JY_EFFECT5[k]||'')+(['R_12','R_15','U_6','S_2'].includes(k)&&wick6()?glow6():'');
 const title=o=>[name(o.k),tag(o),effect(o.k),o.p?patina(o.p):''].filter(Boolean).join('　');
 const face=o=>`<small style="${metal(o)}">${tag(o)}</small>`;
 const note=o=>o.p?`<u>${o.p}　${patina(o.p)}</u>`:'';
 const tact=(b,view=false)=>`每战全队屏障 +${jyCover5(b)}，每少一席另加 7。胜后回复 ${jyRecovery5(b)} 生命。${view?'':'入盒的钱种越多，护持越强。空白钱只计组合。'}`;
 function record(o,active=false){
   const b=data(),j=G.sx.jy,k=o.k,n=j.draws[k]||0;
   const s=active?n:1+n,d=Math.max(0,s-1);
   const rate={
     F_10:'全队攻击 +'+Math.min(34,18+8*d)+'%',F_11:'全队屏障 +'+Math.min(22,10+4*d),
     F_12:'减伤 '+Math.min(40,28+6*d)+'%',F_13:'加速 '+Math.max(14,46-8*d)+'%',
     F_14:'全队屏障 +'+Math.max(7,23-4*d),E_25:'攻击 +'+Math.min(52,36+8*d)+'%',
     E_03:'全队攻击 +'+(active?b.power:Math.min(42,b.bag.filter(v=>v.p==='相合'||table[v.k].kind==='衡钱').length*7))+'%',
     E_12:'加速 '+Math.max(10,45-5*b.exchanges)+'%',E_13:'加速 '+Math.min(50,10+5*b.exchanges)+'%',
     R_11:'加速 '+(active?j.cap:Math.min(32,2*Math.floor(G.team.reduce((n,m)=>n+m.coin,0)/2)))+'%'
   }[k];
   return rate?(active?'生效中　':'本次投出　')+rate:
      (['E_07','E_08','E_10','E_11'].includes(k)?'换出可得饰品 × '+(k==='E_10'?Math.max(0,2-o.n):o.v):'')
 }
 const entry=(o,i,active=false)=>`<li style="${metal(o)}">${chip(o,false)}<div><b>${name(o.k)}</b> ${face(o)}
   <p>${effect(o.k)}${record(o,active)?`<strong>${record(o,active)}</strong>`:''}</p>${note(o)}</div></li>`;
 function strip(brief=false){
   const b=data(),j=G.sx.jy,list=b.active;
   if(!list.length)return `<div class="bar5 empty5">听运亭首投后，每日可在行军或是非境整备时投钱。</div>`;
   const cm=jyComb5(list);
   return `<div class="bar5" title="${esc([cm.desc,jyOracle5(j.coins),tact(b,true),...list.map(title)].join('　'))}">
    ${list.map((o,i)=>`<span style="${metal(o)}">${chip(o,false)}${!brief?name(o.k):''}<b>${i<3?jySide(j.coins[i]):'＋'}</b></span>`).join('')}
    <strong>${cm.name}${b.risk?' · 险投':''}</strong></div>`
 }
 // 战斗时在原行动条下展开已投的实钱，读取快照，不读取换钱后的槽位。
 function lineup(F){
   const b=data(),a=b.active;
   if(!a.length)return '';
   const q=hud.ord;
   if(!q.linked5){
    q.linked5=true;
    q.addEventListener('click',e=>{
      const el=e.target.closest('[data-live5]');
      if(!el||!G?.B?.j5||scene!=='arena'||document.querySelector('.jyIndex2[open]'))return;
      e.stopPropagation();book(el)
    })
   }
   const cm=jyComb5(a),cover=F.j5.collection+F.j5.cover;
   const risk=b.risk?'　险投 · 敌人攻击 +18%，战斗经验 +36%。':'';
   const info=cm.desc+risk+'　'+jyOracle5(G.sx.jy.coins)+'　钱谱与缺员屏障 +'+cover+'　'+a.map(label).join(' / ');
   return `<button class="inPlay5" type="button" title="${esc(info)}" data-live5 aria-label="查看生效中的通宝。${esc(info)}">
      <span>${a.map(o=>chip(o,false)).join('')}</span><span class="comb5">${cm.name}</span>${b.risk?'<strong>险投</strong>':''}<em>屏障 +${cover}</em><u>›</u></button>`
 }
 function report(){
   const j=G.sx.jy,b=j.box5;
   return `<section class="cashRead5"><header><b>藏钱木盒　${b.bag.length} / 8</b><small>累计 ${b.seen.length} 种　·　投钱 ${j.times} 次</small></header>
     ${strip()}
     ${b.active.length?`<p>${jyComb5(b.active).desc}　${jyOracle5(j.coins)}　${b.risk?'险投 · 敌人攻击 +18%，战斗经验 +36%。':''}</p>
       <p>${tact(b,true)}${b.wards?' 下场另加屏障 '+b.wards+'。':''}</p>
       <ul class="paylist5">${b.active.map((o,i)=>entry(o,i,true)).join('')}</ul>`:''}
     <p>已击破雕伥 ${j.sculptures} 尊，累计赏金 ${j.pay} 锭。${j.trials.length?'已通过 '+j.trials.map(esc).join('、')+'。':''}</p></section>`
 }
 function row(coins,compact){return strip(!!compact)}
 const vars=h=>{for(let i=1;i<=3;i++)h.style.setProperty('--lucky'+i,'url("'+jyImage2('box'+i)+'")')};
 function book(b){return Desk15.gardenBook('cash',b)}
 function catalog(modal,b){
   const bag=G?.jy5&&!document.body.classList.contains('lob-on')?data():null,keys=JY_MINT5;
   const archive=collected();
   const filters=bag?['盒中','生效中','曾入盒',...JY_KINDS2,'全部','组合与品相','投钱记录']:['全部',...JY_KINDS2,'可投','持有','组合与品相','历次入盒','待收录'];
   const h=modal('藏钱木盒　/　通宝钱谱',`<div class="lookup15"><input type="search" autocomplete="off" placeholder="检索编号、钱名、钱文或效果" aria-label="查找通宝"><output></output></div>
     <nav class="jyTabs2">${filters.map((n,i)=>`<button data-sort2="${i}">${n}</button>`).join('')}</nav>
     <div class="jyShelf2"><div class="jyCashList2"></div><article class="jyVerse2"></article></div>
     <footer>${bag?.active.length?esc(jyComb5(bag.active).desc)+(bag.risk?'　险投使敌人攻击 +18%，战斗经验 +36%。':'')+'<br>':''}${bag?`已入盒 ${bag.seen.length} 种　·　${tact(bag,true)}`:`${localOnly?'本页':'本机'}历次入盒 ${archive.size} / 106 种　·　仅本局所得增加护持。首投在听运亭，效果持续至下次投钱。`}</footer>`,'jyIndex2 jyLibrary2 ledger5',b);
   vars(h);
   const input=$('input',h),grid=$('.jyCashList2',h),info=$('.jyVerse2',h);
   let filter=bag?.active.length&&scene==='arena'?1:0,current=bag?.active[0]?.k||'F_10';
   const show=(k,slot=-1)=>{
     current=k;
     for(const v of $$('[data-money2]',grid))v.setAttribute('aria-pressed',String(k===v.dataset.money2&&(slot<0||slot===+v.dataset.index5)));
     if(!k){info.innerHTML='<p>请切换分类，或清空检索词。</p>';return}
     const mode=filters[filter],c=table[k],held=mode==='盒中'&&slot>=0?bag.bag[slot]:bag?.bag.find(o=>o.k===k);
     const act=mode==='生效中'&&slot>=0?bag.active[slot]:bag?.active.find(o=>o.k===k),o=(mode==='生效中'?act:held)||act||jyCash5(k);
     const active=!!act&&act===o;
     info.innerHTML=`${art(o)}<h3>${c.name}</h3><small style="color:${color(k)}">${tag(o)}　/　${k.replaceAll('_','·')}${act?'　· 生效中':!bag&&archive.has(k)?'　· 已收录':''}</small>
       <blockquote>${esc(c.verse).split('　').map(v=>'<span>'+v+'</span>').join('')}</blockquote>
       <p><b>${jyPlayable5(k)?'远征钱效':'仅持有 · 不可投'}</b>${effect(k)}${note(o)}${(held||act)&&record(o,active)?`<u>${record(o,active)}</u>`:''}</p>
       ${JY_UP5[k]?`<p><b>筹谋可升为 · ${name(JY_UP5[k])}</b>${effect(JY_UP5[k])}</p>`:''}
       ${k==='B_01'?'<p><b>获得</b>投出水生木护等消耗类通宝后留下。可凑组合，空白钱不增加收集护持。</p>':''}
       <p><b>界园原效</b>${esc(c.effect)}</p>`;
     info.scrollTop=0
   };
   const draw=()=>{
     const norm=v=>v.replace(/[\s·_-]+/g,'').toLowerCase(),s=norm(input.value),t=filters[filter];
     const recipes=t==='组合与品相',history=t==='投钱记录',live=t==='生效中';
     grid.classList.toggle('current5',live);
     grid.classList.toggle('lookup5',recipes||history);
     input.disabled=recipes||history;
     input.placeholder=input.disabled?'切回钱谱可检索钱名与效果':'检索编号、钱名、钱文或效果';
     for(const v of $$('[data-sort2]',h))v.setAttribute('aria-pressed',String(+v.dataset.sort2===filter));
     if(recipes||history){
       const coins=JY_KINDS2.map(a=>jyCash5(keys.find(k=>table[k].kind===a)));
       const combos=[[0,0,0],[1,1,1],[2,2,2],[0,1,2],[0,0,1],[1,1,2],[2,2,0]].map(v=>jyComb5(v.map(n=>coins[n])));
       $('output',h).textContent=history?'最近 '+bag.log.length+' 投':'7 种组合';
       const hot=bag?.active.length?jyComb5(bag.active).id:-1;
       grid.innerHTML=recipes?`<div class="ledgerGuide5"><h4>每投只取一种组合</h4>
        <p>三枚同类优先，其次花衡厉各一枚，再看两枚同类。若多组同时成形，依花、衡、厉次序判定。相合可抵任意一类。</p>
        ${combos.map(c=>`<section class="${hot===c.id?'lit5':''}"><b>${c.name}${hot===c.id?'<small> · 生效中</small>':''}</b><span>${c.desc}</span></section>`).join('')}
        <p>险投从可投的余钱中等概率加投一枚，敌人攻击 +18%，战斗经验 +36%。第四枚也计入组合，但不决定三席晦明。余钱的受引只在常规投钱时判定。</p>
        <p>三明使全队攻击 +10%，三晦使全队屏障 +9。混合时，明相攻击 +6%，晦相屏障 +5。</p></div>`
        :`<div class="ledgerGuide5 history5"><h4>最近十八次投钱</h4>${!bag.log.length?'<p>尚未投钱。到听运亭后可投出第一组通宝。</p>':''}
        ${[...bag.log].reverse().map(([day,i,list,sides,risk],n)=>`<section class="${n?'':'lit5'}"><b>第 ${day} 日<small>${esc(G.team[i].cn)}${risk?' · 险投':''}</small></b>
          <span>${list.map((k,u)=>`<button type="button" data-money2="${k}" style="--metal:${color(k)}">${chip({k},false)}${name(k)}<small>${u<3?jySide(sides[u]):'加投'}</small></button>`).join('')}</span></section>`).join('')}</div>`;
       if(recipes)info.innerHTML=`<div class="ledgerGuide5"><h4>通宝品相</h4>${Object.entries(JY_PATINA5).map(([p,s])=>`<section><b>${p}</b><span>${s}</span></section>`).join('')}</div>`;
       else if(bag.log.length)show(bag.log.at(-1)[2][0]);
       else info.innerHTML='<p>已投出的钱效持续至下次投钱。换出一枚通宝不会中断已经生效的效果。</p>';
       grid.scrollTop=info.scrollTop=0;return
     }
     const base=t==='盒中'?bag.bag.map(v=>v.k):t==='生效中'?bag.active.map(v=>v.k):t==='曾入盒'?bag.seen:t==='历次入盒'?keys.filter(k=>archive.has(k)):t==='待收录'?keys.filter(k=>!archive.has(k)):keys;
     const list=base.map((k,i)=>({k,i})).filter(({k})=>{
       const c=table[k];
       return (JY_KINDS2.includes(t)?c.kind===t:t==='可投'?jyPlayable5(k):t==='持有'?!jyPlayable5(k):true)&&[k,name(k),c.kind,c.verse,c.effect,effect(k)].some(v=>norm(v||'').includes(s))
     });
     $('output',h).textContent=live?'本次 '+list.length+' 枚':list.length+' / '+keys.length+' 枚';
     grid.innerHTML=list.map(({k,i})=>{
       const o=live?bag.active[i]:t==='盒中'?bag.bag[i]:bag?.bag.find(o=>o.k===k);
       if(live){
         const n=i;
         return `<button type="button" data-money2="${k}" data-index5="${i}" style="${metal(o)}">${chip(o,false)}
          <span><b>${name(k)}</b><small>${tag(o)}　·　${n===3?'加投':esc(G.team[n].cn)+' / '+jySide(G.sx.jy.coins[n])}</small>
          <span>${effect(k)}</span>${record(o,true)?`<u>${record(o,true)}</u>`:''}${note(o)}</span></button>`
       }
       return `<button data-money2="${k}" data-index5="${i}" style="--metal:${color(k)}"><img loading="lazy" src="${pic5(k)}" alt=""><small>${table[k].kind}${o?.p?' · '+o.p:!jyPlayable5(k)?' · 持有':''}</small><b>${name(k)}</b></button>`
     }).join('')||'<p>没有符合条件的通宝。</p>';
     if(live&&bag.active.length)grid.insertAdjacentHTML('afterbegin',`<div class="combo5"><b>${jyComb5(bag.active).name}</b><span>${jyOracle5(G.sx.jy.coins)}</span></div>`);
     const first=list.find(v=>v.k===current)||list[0];grid.scrollTop=0;show(first?.k,first?.i)
   };
   grid.onclick=e=>{const v=e.target.closest('[data-money2]');if(v)show(v.dataset.money2,+(v.dataset.index5??-1))};
   $('.jyTabs2',h).onclick=e=>{const v=e.target.closest('[data-sort2]');if(v){filter=+v.dataset.sort2;draw()}};
   input.oninput=draw;draw()
 }
 function modal(m,kind,title,subtitle){
   const b=data(),h=el(`<section role="dialog" aria-modal="true" aria-label="${title}" class="chest5 ${kind}">
     <header><div class="coinseal5"></div><div><small>${subtitle}　/　第 ${G.day} 日</small><h3>${title}</h3></div>
      <span>${av(m)}<b>${esc(m.cn)}</b><small>${m.coin} 源石锭</small></span>
      <button type="button" data-book5>钱谱　${b.seen.length} / 106</button></header>
     <div class="join5"></div><footer></footer></section>`);
   vars(h);$('[data-book5]',h).onclick=e=>book(e.currentTarget);
   open(h);return h
 }
 function finish(h,r,a){
   if(!box.contains(h)||h._closed)return;h._closed=1;sfx(a?.act==='skip'||a?.pick===-1?'click':'confirm');close();r(a)
 }
 function rack(b,ids,put=-1,valid=null){
   return `<div class="rack5">${Array.from({length:8},(_,i)=>{
     const o=b.bag[i],sel=ids.indexOf(i),picked=sel>=0||put===i,ok=valid?valid(i):o&&jyPlayable5(o.k);
     const msg=o?title(o):i===b.bag.length?'收入空位':'未放入通宝';
     return `<button type="button" title="${esc(msg)}" aria-label="${esc(msg)}" aria-pressed="${picked}" data-place5="${i}" style="${metal(o)}" ${ok?'':'disabled'}>
       ${art(o,sel>=0?sel+1:'',picked?'hot5':'')}<span>${o?`${face(o)}<b>${name(o.k)}</b>`:`<small>${int5(i+1)}</small><b>${ok?'收下':'空位'}</b>`}</span></button>`
   }).join('')}</div>`
 }
 function reson(b,items){
   const cm=jyComb5(items);
   return `<div class="combo5"><b>${cm.name}</b><span>${cm.desc}</span></div>`
 }
 function cast({m,first,bonus,where,lend},w){
   return new Promise(r=>{
     const b=data(),h=modal(m,'castPanel5','藏钱木盒',first?'听运亭 · 通宝卜算':bonus?'筹谋 · 再投':where+' · 投钱');
     if(G.jyL&&lend)LiuLive.chip(h,m,lend);
     const plan=jyPlan5(b),spare=jyPicks5(b).length>3;
     let ids=[...plan],risk=0;
     const refresh=(index=-1)=>{
       const list=ids.map(i=>b.bag[i]),full=ids.length===3,prev=jyComb5(list);
       const h4=full&&risk;
       const spares=h4?jyPicks5(b).filter(i=>!ids.includes(i)).map(i=>b.bag[i]):[];
       $('.join5',h).innerHTML=`<main><div class="altar5 ${h4?'risk5':''}">
         ${[0,1,2].map(i=>{const o=list[i];return `<button data-pos5="${i}" style="${metal(o)}" ${o?'':'disabled'} aria-label="${o?'移出 '+label(o):'空位'}">
           ${art(o,'','hot5')}<b>${o?name(o.k):'待选'}</b><small>${o?tag(o):'从木盒选取'}</small></button>`}).join('')}
         ${h4?`<button type="button" data-uncertain5 title="从盒中余钱随机加投一枚">${art(null,'','surprise5')}<b>随机加投</b><small>余钱中抽一枚</small></button>`:''}
         </div>
         <div class="rackcap5"><b>木盒　<small>${b.bag.length} / 8</small></b><span>${full?'点余钱替换首枚，点已选钱可移出':'选中 '+ids.length+' / 3 枚'}</span><button data-plan5>推荐组合</button></div>
         ${rack(b,ids)}</main>
       <aside>
        <div class="pill5">${full?'投出预览':'已选钱效'}　<i>${full?'持续至下次投钱':ids.length+' / 3 枚'}</i></div>
        ${full?reson(b,list):'<div class="combo5">选三枚通宝，可跨币制搭配。</div>'}
        <ul class="paylist5">${list.map((o,i)=>entry(o,i)).join('')}</ul>
        ${h4?`<div class="drawOdds5"><b>加投预判　·　${spares.length} 枚等概率</b>${spares.map(o=>{
           const c=jyComb5([...list,o]);
           return `<span title="${esc(title(o)+'　'+c.desc)}">${name(o.k)} → ${c.name}</span>`
         }).join('')}</div>`:''}
         <p class="body5">${tact(b)}<br>按三席定晦明。明相攻击 +6%，晦相屏障 +5，同相更强。</p>
       </aside>`;
       $('footer',h).innerHTML=`<button data-leave5>稍后再投</button>
        <button data-risk5 aria-pressed="${!!risk}" ${spare?'':'disabled'}><em></em><span><b>险投　/　加投一枚</b><small>${spare?'敌人攻击 +18%，战斗经验 +36%，第四枚也参与组合':'盒中须有四枚可投的钱'}</small></span></button>
        <button data-release5 class="ok5" ${full?'':'disabled'}>${risk?'险投四钱':'投下三钱'}<span>↗</span></button>`;
       if(index>=0)$(`[data-place5="${index}"]`,h)?.focus({preventScroll:true});
       if(!w)Watch16.tell(ids.reduce((n,i)=>n*9+i+1,0)*2+risk)
     };
     w?.bind?.(h,c=>{const l=[];risk=c%2;for(let v=c>>1;v>0;v=Math.floor(v/9))l.unshift(v%9-1);if(l.length<4&&l.every(i=>b.bag[i])){ids=l;refresh()}});
     h.onclick=e=>{
       const a=e.target.closest('button');if(!a||a.disabled||!h.contains(a)||a.hasAttribute('data-book5'))return;
       if(a.hasAttribute('data-willow'))return LiuLive.lend(a,m,ids,risk,willow=>finish(h,r,{ids,risk,willow}));
       if(a.hasAttribute('data-release5'))return finish(h,r,{ids,risk});
       if(a.hasAttribute('data-leave5'))return finish(h,r,{act:'skip'});
       const k=a.dataset;
       sfx('pick',.44);
       if('risk5' in k||'uncertain5' in k)risk=1-risk;
       else if('plan5' in k){ids=[...plan];risk=0}
       else if('pos5' in k)ids.splice(+k.pos5,1);
       else if('place5' in k){
         const i=+k.place5;
         if(ids.includes(i))ids.splice(ids.indexOf(i),1);
         else{if(ids.length===3)ids.shift();ids.push(i)}
       }
       refresh('place5' in k?+k.place5:-1)
     };
     refresh()
   })
 }
 function take({m,offer,kind,rare,extra},w){
   return new Promise(r=>{
     const b=data(),h=modal(m,'exchange5',kind,extra?'再拾一枚':rare?'岁识裂隙 · 品相':'通宝');
     if(kind==='易与'&&G.jyL&&Underground.active)LiuLive.sell(h,true);
     let pick=Math.max(0,offer.findIndex(o=>m.coin>=o.cost)),put=b.bag.length<b.slots?b.bag.length:-1;
     const gain=()=>offer[pick],valid=i=>jyAllowed5(b,gain().coin,i);
     const refresh=()=>{
       const {coin,cost}=gain(),ok=valid(put)&&m.coin>=cost,old=b.bag[put];
       $('.join5',h).innerHTML=`<main>
        <div class="offers5" style="--count:${offer.length}">${offer.map(({coin:o,cost:c},i)=>`<button type="button" data-gain5="${i}" style="${metal(o)}" aria-pressed="${i===pick}" title="${esc(title(o))}">
         ${art(o,'',i===pick?'hot5':'')}<b>${name(o.k)}</b>${face(o)}<span class="${c>m.coin?'debt5':''}">${c?c+' 源石锭':'拾取'}</span></button>`).join('')}</div>
        <div class="rackcap5"><b>木盒　<small>${b.bag.length} / 8</small></b><span>${b.bag.length>=b.slots?'木盒已满，点选一枚钱换出':'可收入空位，也可选旧钱换出'}</span></div>
        ${rack(b,[],put,valid)}
        </main>
        <aside><div class="pill5">即将入盒　<i>${kind==='易与'?'易与':'任选一枚'}</i></div>
         <ul class="paylist5">${entry(coin,pick)}</ul>
         <div class="pill5">${old?'换出通宝':put===-1?'选择换出的钱':'收入空位'}</div>
         ${old?`<ul class="paylist5">${entry(old,put)}</ul>`:'<p class="body5">保留至少三枚可投的钱。换出通宝后，本次投钱的效果仍会保留。</p>'}
         <p class="body5">${b.seen.includes(coin.k)?'已收入过这一枚。':'新入盒　'+(b.seen.length+1)+' / 106 种'}　${cost?'交易后余 '+Math.max(0,m.coin-cost)+' 锭。':'本次不消耗源石锭。'}</p>
        </aside>`;
       $('footer',h).innerHTML=`<button data-leave5>暂不收下</button><span class="say5">${m.coin<cost?'源石锭不足':old?name(old.k)+'　→　'+name(coin.k):!ok?'请选择换出的通宝':'收下后存入第 '+(put+1)+' 格'}</span>
        <button data-release5 class="ok5" ${ok?'':'disabled'}>${old?'确认交换':cost?'买入通宝':'收入木盒'}<span>↗</span></button>`;
       if(!w)Watch16.tell(pick*10+put+1)
     };
     w?.bind?.(h,c=>{const p=Math.floor(c/10);if(offer[p]){pick=p;put=c%10-1;refresh()}});
     h.onclick=e=>{
       const a=e.target.closest('button');if(!a||a.disabled||!h.contains(a)||a.hasAttribute('data-book5'))return;
       const k=a.dataset;
       if('leave5' in k)return finish(h,r,{pick:-1});
       if('release5' in k&&valid(put)&&m.coin>=gain().cost)return finish(h,r,{pick,put});
       if('gain5' in k){pick=+k.gain5;if(!valid(put))put=-1}
       if('place5' in k)put=+k.place5;
       sfx('pick',.4);refresh()
     };
     refresh()
   })
 }
 function improve({m,pats},w){
   return new Promise(r=>{
     const b=data(),h=modal(m,'etch5','筹谋','是非境 · 通宝');
     let slot=Math.max(0,b.bag.findIndex(o=>JY_UP5[o.k]&&!G.jyHeld5(JY_UP5[o.k]))),chosen=null;
     const canUp=()=>JY_UP5[b.bag[slot].k]&&!G.jyHeld5(JY_UP5[b.bag[slot].k]);
     const refresh=()=>{
       const o=b.bag[slot],to=JY_UP5[o.k];
       const buttons=[...pats.map(p=>[p,patina(p),p===o.p]),...canUp()?[['up',effect(to),false]]:[]];
       if(!buttons.some(([p,,off])=>p===chosen&&!off))chosen=canUp()?'up':buttons.find(([p,,off])=>!off)?.[0];
       const keep=chosen==='up';
       $('.join5',h).innerHTML=`<main><div class="engrave5">
          ${art(o,'','hot5')}<div><b>${name(o.k)}</b>　${face(o)}<p>${effect(o.k)}</p>${note(o)}</div></div>
         <div class="rackcap5"><b>木盒　<small>${b.bag.length} / 8</small></b><span>选择一枚通宝</span></div>
         ${rack(b,[],slot,i=>!!b.bag[i])}</main>
        <aside><div class="pill5">品相　<i>选择一项</i></div><div class="pats5">
        ${buttons.map(([p,desc,off],i)=>`<button type="button" data-pat5="${i}" aria-pressed="${p===chosen}" ${off?'disabled':''}><b>${p==='up'?'升为 '+name(to):p}</b>${desc}</button>`).join('')}
        </div>${G.sx.jy.coins?'<button type="button" data-retry5>放弃品相，立即再投一次 ↗</button>':'<p class="body5">在听运亭首投后，可以放弃品相，改选再投。</p>'}</aside>`;
       $('footer',h).innerHTML=`<button data-leave5>离开</button><span class="say5">${label(o)}　→　${keep?name(to):chosen}</span><button class="ok5" data-release5>${keep?'确认升级':'赋予品相'} <span>↗</span></button>`;
       if(!w)Watch16.tell(slot*20+(chosen==='up'?pats.length:pats.indexOf(chosen)))
     };
     w?.bind?.(h,c=>{const s=Math.floor(c/20);if(b.bag[s]){slot=s;chosen=pats[c%20]||'up';refresh()}});
     h.onclick=e=>{
       const a=e.target.closest('button');if(!a||a.disabled||!h.contains(a)||a.hasAttribute('data-book5'))return;
       const k=a.dataset;
       if('leave5' in k)return finish(h,r,{act:'skip'});
       if('retry5' in k)return finish(h,r,{act:'again'});
       if('release5' in k)return finish(h,r,chosen==='up'?{act:'up',slot}:{act:'mint',slot,p:chosen});
       if('place5' in k){slot=+k.place5;chosen=null}
       if('pat5' in k)chosen=pats[k.pat5]||'up';
       sfx('pick',.5);refresh()
     };
     refresh()
   })
 }
 async function toss({m,coins,delta}){
   const b=data(),j=G.sx.jy;
   const h=modal(m,'toss5','通宝落定',b.risk?'险投 · 四钱':'卜算');
   $('[data-book5]',h).remove();
   $('.join5',h).innerHTML=`<div class="flight5 ${b.active.length===4?'four5':''}">${b.active.map((o,i)=>`<article style="${metal(o)};--delay:${i*.116}s">
    <header>${i===3?'加投':av(G.team[i])+esc(G.team[i].cn)}<span class="${i===3?'fourth5':coins[i]?'light5':''}">${i===3?'＋':jySide(coins[i])}</span></header>
    ${art(o,'','hot5')}<b>${name(o.k)}</b>${face(o)}
    <p>${effect(o.k)}</p>${note(o)}</article>`).join('')}</div>
    ${reson(b,b.active)}<p class="body5">${jyOracle5(coins)}　·　${tact(b,true)}${b.risk?'　险投　敌人攻击 +18%，战斗经验 +36%。':''}</p>`;
   $('footer',h).innerHTML=`<span class="say5">${delta?(delta>0?'+':'')+delta+' 源石锭　·　':''}战略简报可查阅本次钱效</span><button type="button" class="ok5" data-done5>继续　→</button>`;
   sfx('pick');rec(m.cn+'投钱 · '+coins.map(jySide).join(' / ')+' · '+jyComb5(b.active).name);rec(b.active.map(label).join('　'));
   await Promise.race([wait(StrikeArt.reduce()?2700:4820),new Promise(done=>{$('[data-done5]',h).onclick=()=>done()})]);
   if(box.firstChild===h)close()
 }
 async function purse({m,text,key}){
   const v=esc(text);sfx('pick',.43);rec(v);toast(v,1520)
 }
 return {coin:o=>chip(o,false),tip:title,lineup,book,catalog,cast,take,improve,toss,purse,strip,report,row,effect,collect}
})();
