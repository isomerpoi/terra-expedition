/* 进入房间才开询问。缩放、查封印、转动镜头与同伴旁观均为本地操作。 */
const FloorUI6=(()=>{
 const image=GateAtlas6.img;
 const pad=i=>String(i).padStart(2,'0');
 const rooms={tomb:['岁陵地底','第六层'],peak:['现实与岁识之间','第六层'],now:['大狩猎残识','第零层'],end:['演化尽头','终'],trial:['无字碑','试炼']};
 const walks=new WeakMap();
 let active=null;
 const paths={
   step:'M5 17 12 3l7 14-7-4zM12 13v8',
   fight:'M3 3l4 1 12 14-1 1L4 7z M5 21l5-6 M4 15l5 5M15 19l5-5M15 8l3-4 3-1-1 4-4 4',
   coin:'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M9 9h6v6H9z',
   clue:'M4 4h15v15H4zM7 8h8M7 12h7M8 16h4M16 2v4M7 2v4',
   camp:'M3 12h18l-4 6H7zM6 21h12M11 9C7 7 13 6 11 3M16 9c-4-2 2-4 0-6',
   mark:'M12 2 22 12 12 22 2 12zM12 7v6m0 3v1',
   final:'M12 2 16 9l6-3-3 12H5L2 6l6 3zM8 21h8M12 10v4',
   lamp:'M9 11q-4-4 3-9 0 4 3 6l-1 3M9 11h6v8H9zM5 19h14v2H5z',
   stall:'M3 17V8l9-5 9 5v9l-9 5zM3 8l9 5 9-5m-9 5v9M7 6l9 5v4',
   back:'M10 5 3 12l7 7M4 12h16',
   exit:'M12 7V3H4v18h8v-4M9 12h12l-5-5M21 12l-5 5',
   go:'M4 12h15m-6-6 6 6-6 6',done:'M4 12l5 5L20 6',
   trade:'M3 8h17l-4-4M21 16H4l4 4',orb:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0m4 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v5m0 12v5',
   book:'M5 3h13v18H5zM8 3v18M11 8h4M11 12h4',save:'M5 3h12l4 4v14H3V3zM7 3v6h9V3M7 21v-8h10v8',
   query:'M6 8a6 6 0 0 1 12 0c0 3-6 4-6 7m0 4v1'
 };
 const ico=k=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.75" aria-hidden="true"><path d="${paths[k]||paths.step}"/></svg>`;
 function style(z,i){
   const n=jyRoom6(z,i);
   if(i===JY_FLOOR6[z.key].goal)return z.key==='now'?'exit':'final';
   if(z.done.includes(i))return 'done';
   if(!z.seen.includes(i))return 'query';
   if(z.foes[i])return 'fight';
   return ({'诡意行商':'trade','易与':'trade','拾遗':'stall','烛堂':'lamp','筹谋':'lamp','古今交汇':'orb','地镇':'camp','最后整备':'mark','大狩维天':'mark','收笔':'clue'})[n]||'clue'
 }
 function fireflies(key){
   const isFire=key==='now';
   return `<div class="rvMotes6" aria-hidden="true">${Array.from({length:isFire?45:31},(_,i)=>{
     const elt=1+i%4,w=(isFire?.89:1.55)*elt;
     return `<i style="--x:${(i*19.7+7.4)%100}%;--z:${(i*33.41+31.3)%100}%;--d:${(i%9)*.291+3.13}s;--delay:-${(i*1.593)%6}s;--w:${w}px"></i>`
   }).join('')}</div>`
 }
 function marker(d,z,i){
   const n=jyRoom6(z,i),here=i===d.id,seen=z.seen.includes(i),s=style(z,i),old=z.done.includes(i),dest=d.options.find(o=>o.to===i&&!o.disabled);
   const name=here?'小队':s==='query'?'未探明':s==='final'?n:seen?n:'归途';
   const hot=!!dest;
   return `<button type="button" class="rvNode6 rvN-${s} ${here?'on':''} ${hot?'travel':''} ${old?'cleared':''} ${d.target===i?'rvAim6':''}"
   aria-label="${name}${hot?' · 走到这里':here?' · '+n:''}" data-node6="${i}" ${!hot?'aria-disabled="true"':''} title="${name}${dest?.desc?' · '+dest.desc:old?' · 已探索':''}">
   <b>${ico(here?'step':s)}</b>${s==='query'&&!here?'':`<span>${name}</span>`}</button>`
 }
 function hero(m){
   const hp=G.maxhp(m);
   return `<div class="rvMate6" title="${esc(m.cn)} · 生命 ${m.hp} / ${hp}">
    <img alt="" src="${url('v/'+m.d.id)}"><div><b>${esc(m.cn)}</b><small>${m.hp} / ${hp}</small>
    <i style="--fill:${Math.round(Math.min(1,m.hp/hp)*100)}%"></i></div></div>`
 }
 function stage6(d,z,b){
   if(!z)return `<section class="rvTrial6"><img class="rvTrialPic6" alt="无字碑后的录忆" src="${image('hall2')}"><div class="rvTrialInk6">${GateAtlas6.stamp('end')}<b>录忆</b>
    <span>试炼　/　无字碑</span><p>通过试炼，由“小磨唧”引路</p></div>${fireflies('end')}</section>`;
   const rows=b.edges.map(([i,j])=>{
     const cls=z.done.includes(i)&&z.done.includes(j)?'old':d.id===i||d.id===j?'live':'sleep';
     return `<path class="rv-${cls}" data-ends6="${i},${j}"/>`
   }).join('');
   return `<section class="rvIsland6" aria-label="${b.name} · 探索">
    <div class="rvFrame6" style="--under6:url('${image(d.key)}')">
     <div class="rvScape6">
      <img class="rvPlate6" draggable="false" alt="${b.name}三维场景" src="${image(d.key)}">
      <div class="rvMist6"></div>${fireflies(d.key)}
      <svg class="rvTrack6" viewBox="0 0 1200 900" aria-hidden="true">${rows}</svg>
      <div class="rvChart6">${b.pos.map((_,i)=>marker(d,z,i)).join('')}</div>
      <div class="rvCrew6"><div>${d.who.slice(0,3).map(m=>`<img alt="" src="${url('v/'+m.d.id)}">`).join('')}</div>
        <canvas width="560" height="336" role="img" aria-label="同行干员"></canvas></div>
     </div>
    </div>
    ${d.key==='now'?Vault5.fireDial6(z):''}
   </section>`
 }
 function doors(d,z,view){
   const marks=({rest:'lamp',coin:'coin',pass:'step',ward:'lamp',lamp:'lamp',cast:'coin',light:'lamp',meal:'camp',bind:'clue',advance:'step',now:'orb',out:'exit',retreat:'exit',back:'back',trade:'trade',loot:'stall',stop:'final',set:'final',face:'fight',wind:'fight',final:'final'});
   return d.options.map((u,j)=>{
      const key=u.key,k=marks[key]||style(z,u.to);
      const danger=key==='stop'||key==='wind',hop=u.to>=0;
      const prime=d.target===u.to&&hop||!hop&&j===0,dim=['pass','retreat','back','out'].includes(key)&&!prime;
      return `<button class="rvAct6 rvN-${k} ${danger?'warn':prime?'prime':dim?'minor':''}" type="button" data-pick6="${key}" ${view||u.disabled?'disabled':''}>
       <i>${ico(k)}</i><span><b>${esc(u.name)}</b>${u.desc?`<small>${esc(u.desc)}</small>`:''}</span>${ico('go')}</button>`
   }).join('')
 }

 function compass(z){
   const title=i=>z.pos===i?'小队':i===14?'归路':i===10?'入口':z.seen.includes(i)?jyRoom6(z,i):'未探明';
   let nodes='';
   for(let i=0;i<25;i++)nodes+=`<i class="rvN-${style(z,i)} ${z.done.includes(i)?'passed':''} ${z.pos===i?'here':''}" title="${title(i)}">${ico(z.pos===i?'step':style(z,i))}</i>`;
   return `<button class="rvMini6" data-scope6 type="button" aria-label="展开今昔境路线"><span>${nodes}</span><b>展开路线 ↗</b></button>`
 }
 function full(p){
   if(!p.inside)return;
   p.h.classList.toggle('rvInside6');
   if(p.h.classList.contains('rvInside6')){
     p.table?.dispose();p.table=null;dirty=true
   }else{
     try{place(p)}catch(e){console.error('展开残识路线',e)}
   }
 }
 function contents(d,z,b,h,view){
   const key=d.key,who=d.walker,ext=d.action==='walk',rec=h.last?.key===key?h.last.text:'';
   const title=d.stage||d.label;
   const role=d.boss?'终局作战':d.action==='fight'?key==='now'?'强化祸乱':'前置作战':d.action==='trial'?'进入前试炼':ext?'选取相邻地点':jyType6(d.label);
   const pic=d.image?image(d.image):['易与','诡意行商'].includes(d.label)?jyImage2('town'):'';
   const batch=(d.enemies||[]).map(k=>{const f=G.foeD16(k);return `<span><img alt="" src="${foeIcon15(f.id)}">${esc(f.cn)}</span>`}).join('');
   const state=ext&&z?.done.includes(b.goal)?'已通过':ext?'可通行':'待处理';
   const hint=view?`<strong class="rvWait6">等待 ${esc(d.m.cn)} 选择</strong>`:'';
   const name=b?.name||'无字碑';
   return `<main class="rvBody6">
    <header class="rvTitle6">
     <div class="rvLead6"><img src="${image('tier'+(b?.badge??5))}" alt="${rooms[key][1]}">
     <div><small>${rooms[key][1]}　/　${rooms[key][0]}</small><h2>${name}</h2></div>
     <div class="rvGauge6"><strong>${GardenGauge4.measure(b?.name||'见字祠')}</strong><span>${b?.quote||'“小磨唧”在无字碑旁停了下来。'}</span></div></div>
     <div class="rvMeasure6">${key==='now'?'<button type="button" class="rvWide6" data-scope6 title="回到房间">回到房间</button>':''}${key==='now'?`<span>${ico('lamp')}烛火 <strong>${z.light}</strong></span>`:''}${z?`<span title="已完成事件或解除阻碍的地点。当前房间处理完毕后计入。">已过 <strong>${pad(z.done.length)}</strong> / ${pad(b.tags.length)}</span>`:''}</div>
    </header>
    <div class="rvSplit6">${stage6(d,z,b)}
     <aside class="rvCase6" data-step6="${d.action}">
      <div class="rvStats6"><b>${esc(who.cn)}</b><span>源石锭 <strong>${who.coin}</strong></span>${h.buff?`<span>屏障 ${h.buff}%</span>`:''}${hint}</div>
      <div class="rvScroll6">
        <div class="rvText6">
        ${key==='now'?compass(z):''}
        ${pic?`<figure class="rvScene6"><img src="${pic}" alt="${title}"><span>${role}</span></figure>`:''}
        <div class="rvFlag6">${pic?name:role}<i></i>${d.id<0?'ISW-DF':pad(d.id+1)+' · '+state}</div>
        <h3>${esc(title)}</h3>${rec&&ext?`<p class="rvRecent6">${esc(rec)}</p>`:''}
        <p>${esc(key==='now'&&d.label==='易与'&&!ext&&G.jyL?('柳儿 · 见钱问柳　'+who.cn+'随身携带 '+who.coin+' 锭。可查看通宝或整备行装。'):d.text)}</p>
        ${batch?' <div class="rvFoes6">'+batch+'</div>':''}
        ${d.note?`<p class="rvNote6">${esc(d.note)}</p>`:''}
        </div>
        <nav aria-label="选择行动">${doors(d,z,view)}</nav>
      </div>
      <div class="rvFixed6"><div class="rvSet6">${d.who.map(hero).join('')}</div>
      <div class="rvTools6">
       <button type="button" data-wallet6>${ico('coin')}藏钱木盒</button>
       ${NET||G.wsClient?'':`<button type="button" data-archive6>${ico('save')}存档退出</button>`}
      </div></div>
     </aside></div>
   </main>`
 }
 function place(p){
   const {d,z,h}=p;
   if(!z)return;
   const stand=$('.rvCrew6',h),nodes=$$('[data-node6]',h),lines=$$('[data-ends6]',h);
   // 今昔境在室内和路线间来回切换时，复用同一组干员骨骼。
   const crew=p.crew&&!p.crew.lost?p.crew:LiuLive.party6($('canvas',stand),d.who);
   const plot=(elem,u,v)=>{elem.style.left=u*100+'%';elem.style.top=v*100+'%'};
   const trace=walks.get(G);walks.delete(G);
   let start=0,anim=null;
   function update(dot,yaw,lift){
     for(const shape of lines){
       const [i,j]=shape.dataset.ends6.split(',').map(Number);
       const [a,b]=dot(i),[c,e]=dot(j);
       const hide=z.seen.includes(i)||z.seen.includes(j);
       if(hide)shape.setAttribute('d','M'+a*1200+','+b*900+' L'+c*1200+','+e*900);
       shape.style.display=hide?'':'none'
     }
     for(const btn of nodes){
       const [x,y]=dot(+btn.dataset.node6);
       plot(btn,x,y);
       btn.style.zIndex=Math.round(10+180*y)
     }
     const [x,y]=dot(d.id);plot(stand,x,y);
     stand.style.opacity='1';
     const move=trace&&trace.key===d.key&&trace.to===d.id&&!Landscape6.quiet();
     if(move&&!start){
       start=1;
       const [a,b]=dot(trace.from),right=x>a;
       if(right)stand.style.setProperty('--step','1');else stand.style.setProperty('--step','-1');
       const v={left:(a*100)+'%',top:(b*100)+'%'},w={left:(x*100)+'%',top:(y*100)+'%'};
       anim=stand.animate([v,{left:(a+x)*50+'%',top:((b+y)*50-1.3)+'%'},w],{duration:Math.max(115,475/Math.max(1,SPEED)),easing:'ease-in-out'});
       const step=on=>{
        for(const actor of crew.family?.children||[]){
          const name=on?actor.moveKey:actor.idleKey;
          if(name&&actor.spineData.findAnimation(name))actor.state.setAnimation(0,name,true)
        }
       };
       crew.ready.then(()=>{if(!crew.lost&&anim?.playState==='running')step(true)});
       anim.onfinish=()=>{if(!crew.lost)step(false);anim=null}
     }else if(anim){anim.finish()}
   }
   p.table=Landscape6.enter(d.key,h,update);p.crew=crew;
   if(z.walk&&d.action==='walk'&&z.last?.length&&z.pos<z.prev)stand.style.setProperty('--step','-1');
 }
 function putAway(root){
   if(!active||root&&root!==active.h)return;
   active.table?.dispose();
   active.watch.disconnect();
   for(const d of $$('#box>dialog[open]'))d.close();
   if(active.game===G)dirty=lblD=true;
   active=null
 }
 function show(d,resolve=null){
   const g=G,hist=g.sx.jy.gates6,z=hist.zones[d.key],b=JY_FLOOR6[d.key],view=!resolve;
   putAway();
   const inside=z&&d.key==='now'&&Underground.memory6(d);
    const h=el(`<div class="rvRoot6${inside?' rvInside6':''}" data-floor6="${d.key}" data-view6="${view?'watch':'play'}">${contents(d,z,b,hist,view)}</div>`);
   const watch=new MutationObserver(()=>{if(!h.isConnected||!box.classList.contains('explore6'))putAway(h)});
   const p=active={game:g,h,d,z,watch,inside};
   open(h);box.classList.add('explore6');
   watch.observe(box,{childList:true,attributes:true,attributeFilter:['class']});
   if(!inside)try{place(p)}catch(e){console.error('禁区显示',e)}
   const report=key=>{
     if(view||active!==p||G!==g||!h.isConnected)return;
     const o=d.options.find(t=>t.key===key&&!t.disabled);
     if(!o)return;
     for(const k of $$('button',h))k.disabled=true;
     sfx('confirm',.72);
     putAway(h);close();resolve(o.key)
   };
   h.addEventListener('click',ev=>{
     const button=ev.target.closest('button');
     if(!button||button.disabled||active!==p||G!==g)return;
     const t=button.dataset;
     if('scope6' in t)return full(p);
     if(t.pick6)return report(t.pick6);
     if(t.node6!==undefined){
       if(view)return;
       const i=+t.node6,o=d.options.find(u=>u.to===i);
       if(o&&!o.disabled)return report(o.key);
       if(d.action!=='walk')return toast('请先处理当前地点。',1210);
       return toast(z.seen.includes(i)?'这里没有直达道路。':'沿相邻道路探明前方。',1370)
     }
     if('wallet6'in t)return Chest5.book(button);
     if('archive6'in t&&!NET&&!g.wsClient&&g.jy6&&hist.waiting){
        const modal=Desk15.liuModal('暂离远征',`<div class="rvAsk6"><p>探索位置、路线选择与已结算的战斗均会保留。下次从「${b?.name||'录忆'} · ${esc(d.label)}」继续。</p><button type="button" data-sure6>存档并回到指挥台</button><button type="button" data-stay6>继续探索</button></div>`,'rvConfirm6',button);
        $('[data-stay6]',modal).onclick=()=>modal.close();
        $('[data-sure6]',modal).onclick=()=>{
          if(G!==g||active!==p)return;
          if(!save()){$('p',modal).textContent='存档失败。请检查浏览器存储空间和原有联机存档，再试一次。';return}
          modal.close();putAway(h);lobby()
        };
     }
   });
   if(window.matchMedia('(max-width:760px) and (orientation:portrait)').matches)$('.rvScroll6',h).scrollTop=0;
   return h
 }
 function away({m,q,key,text,go}){
   putAway();walks.delete(G);refresh();
   if(!G.over&&m&&!m.dead&&map2.act[m.i]){
     const a=map2.act[m.i],[x,y,z]=spot(m);
     Object.assign(a,{x,y,z,hide:false});sync();camTo(homeAt(G.q(m)),370)
   }
   if(text===JY_OUT6)Vault5.returning('今昔境 · 古今交汇可续探');else if(text)toast(esc(text),2700);else if(go)toast('已离开'+(JY_FLOOR6[key]?.name||'试炼')+'，本层进度已保留。',1760)
 }
 function cross({key,back}){
   walks.delete(G);
   if(typeof ScreenJY6!=='undefined')ScreenJY6.inside(key,back)
 }
 function stove({B,ally}){
   if(G?.B!==B||scene!=='arena')return;
   const title=ally?'人间烟火　·　灼伤敌军':'饮露餐风　·　冲击全队';
   const group=ally?B.foes:B.team;
   for(const u of group)if(u.a&&u.hp>0)u.a.flash(ally?0xff884f:0x52e9e0);
   sfx(ally?'deploy':'leak',.42);toast(title,1120)
 }
 return {ask:d=>new Promise(r=>show(d,r)),watch:d=>show(d),away,cross,stove,drop:putAway,
  walk(d){if(d.key==='now')return Underground.memoryWalk6(d);walks.set(G,d)},get current(){return active},
  get coversVault(){return !!(active?.inside&&active.game===G&&active.h.isConnected&&!active.h.classList.contains('rvInside6'))}}
})();
