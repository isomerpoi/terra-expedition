/* 听运亭与机关榆蝶。画布只播放 Spine，动画事件不提交答案也不改变随机数。
   战役驻场使用 Actor；查看器共享一个离屏渲染器，避免每次开木盒多占一个 WebGL 上下文。 */
const LiuLive=(()=>{
 const id='npc_liuer',elm='npc_yudie',asset=k=>jyImage2('liu/'+k),coin=k=>jyImage2('cash/'+k);
 const clips={Idle:'待机',Move:'移动',Interact:'掷通宝',Skill:'放榆蝶',Craft:'雕刻',Welcome:'招呼',Land:'停落'};
 const titles=['柳千秋','见钱问柳','榆蝶'];
 const colors=['#ffb6cc','#82e8d0','#ff9277'];
 const story=[
  '烛影摇动，花影探指，点在将落未落的通宝上。你正要告诉柳儿身后有谁，那道影子先做了个噤声的手势，又轻轻摸了摸她的头。',
  '柳儿察觉身后还有一个自己。司岁台的人知道，若亲眼见到往后的模样，未来便就此写定。她忍住没回头。衡影替她理正衣领，轻拍腰牌。',
  '柳儿忽然转身，只见一片空处。厉影已绕到你背后，托你照应眼前的她。等柳儿回过头，门边只剩下一线灯火。'
 ];
 const items=[
  [177,'伥物房账簿','她把试用一事记进账簿。','在听运亭第一次试用木疙瘩免付，往后每次 4 锭。厉影可另结 4 锭。'],
  [184,'木疙瘩','东海收研的木伥物，隐约有一缕提神的清香。','下次初入是非境多探明两层。踏查入境时的全部拾遗、志异位置，可结算 10 锭。'],
  [213,'隐蝶墨','岁形已逸，柳儿便以榆蝶替之。','在志异处取墨，至留影祠或录籍塔合拓片。请榆蝶寻路不会代领信物。'],
  [278,'醒时塔','柳儿借助诸位代理人的力量，造出能改换岁时的塔。','今日已投且再投次数用尽时，可在听运亭用 6 锭多投一次。衡影也能唤醒它。每天至多一次。']
 ];
 const little=(k,alt='')=>`<img draggable="false" src="${asset(k)}" alt="${alt}">`;
 const art=(n,alt='')=>`<img draggable="false" src="${coin(n)}" alt="${alt}">`;
 const facing=(v,i)=>v?.visits.find(o=>o.shade===i);
 const currentBook=()=>G?.jyL&&!document.body.classList.contains('lob-on')?G.sx.jy.liu:null;
 const workNames=['通宝点化','仪具试用','榆蝶传讯'];
 const slotInfo=v=>v?`<div class="lLog">${JY_SHADOW_L.map((o,i)=>{
   const a=facing(v,i);
   return `<span style="--mark:${colors[i]}" class="${a?'recorded':''}">${a?'◆':'◇'} ${o.name}${a?' · '+a.day+' 日':''}</span>`
 }).join('')}</div>`:'';
 const canvas=(alt='柳儿')=>`<canvas class="lRig" role="img" aria-label="${alt}的骨骼动画"></canvas>`;
 let renderer=null,frame=0,idleTimer=0,holding=false;
 const insets=new Set();
 const less=()=>typeof StrikeArt!=='undefined'&&StrikeArt.reduce();
 function clear(p){
   if(p.lost)return;
   p.lost=true;insets.delete(p);
   if(p.family){p.family.destroy({children:true});p.family=p.sp=null}
   else if(p.sp){p.sp.destroy({children:true});p.sp=null}
   if(!insets.size){
     cancelAnimationFrame(frame);frame=0;
     clearTimeout(idleTimer);
     idleTimer=setTimeout(()=>{if(!insets.size&&renderer){renderer.destroy(true);renderer=null}},12000)
   }
 }
 function motion(p,n,fixed=false){
   if(p.id===id)n='Idle';
   p.clip=n;p.user=fixed;p.draw=1;
   if(!p.sp)return;
   const loop=n==='Idle'||n==='Move';
   const state=p.sp.state,entry=state.setAnimation(0,n,loop);
   if(!loop)state.addAnimation(0,'Idle',true,0);
   entry.timeScale=1;p.t=performance.now();p.first=1
 }
 function render(p,now){
   if(!p.sp)return;
   if(!renderer)renderer=new PIXI.Renderer({width:760,height:690,backgroundAlpha:0,antialias:true,autoDensity:false,resolution:1});
   const cv=p.cv,small=p.small,N=p.crew6?560:p.family?1760:small?306:760,H=p.crew6?336:p.family?590:small?278:690;
   if(renderer.width!==N)renderer.resize(N,H);
   const sp=p.sp,k=small?N/760:1;
   if(!p.family){
   sp.scale.set((p.id===id?1.002:p.clip==='Skill'?2.11:3.21)*k);
   sp.position.set((p.id===id?344:377)*k,(p.id===id?642:385)*k);
   }
   const dt=p.first?0:Math.min(.072,(now-p.t)/1000);
   p.t=now;p.first=0;p.draw=0;
   if(p.family)for(const unit of p.family.children)unit.update(dt);else sp.update(dt);
   renderer.render(p.family||sp);
   p.ctx.clearRect(0,0,N,H);p.ctx.drawImage(renderer.view,0,0,N,H);
   cv.dataset.active=sp.state.getCurrent(0)?.animation.name||'Idle';
   if(cv.dataset.ready!=='1'){cv.dataset.ready='1';cv.parentElement?.classList.add('lLit')}
 }
 function tick(now){
   frame=0;
   if(!insets.size)return;
   for(const p of [...insets]){
     if(!p.cv.isConnected){clear(p);continue}
     if(document.hidden||!p.sp||!p.cv.getClientRects().length)continue;
     const outer=p.cv.closest('dialog');
     if(!outer&&box.querySelector('dialog[open]'))continue;
     if(outer&&Array.from(box.querySelectorAll('dialog[open]')).at(-1)!==outer)continue;
     if(!p.draw&&(now-p.t<(p.crew6?54:p.small?51:31)||less()&&!p.user))continue;
     try{render(p,now)}catch(e){fail(p,e)}
   }
   if(insets.size)frame=requestAnimationFrame(tick)
 }
 function fail(p,e){
   if(p.lost)return;
   console.warn('机关演示加载失败',p.id,e);p.cv.dataset.error='1';
   p.cv.parentElement?.classList.add('lFlat');clear(p)
 }
 function animate(cv,n='Idle',who=id,small=false){
   if(!cv)return;
   if(cv.liveL)clear(cv.liveL);
   const p=cv.liveL={cv,t:0,id:who,clip:who===id||less()?'Idle':n,draw:1,small};
   cv.width=small?306:760;cv.height=small?278:690;
   delete cv.dataset.ready;
   p.ctx=cv.getContext('2d',{alpha:true});insets.add(p);
   if(!frame)frame=requestAnimationFrame(tick);
   p.ready=skel(who).then(({data})=>{
     if(p.lost||!cv.isConnected)return clear(p);
     const sp=p.sp=new PIXI.spine.Spine(data);sp.autoUpdate=false;sp.state.data.defaultMix=.09;
     sp.state.addListener({event:(ent,e)=>{
       if(p.lost)return;
       const key=e.data.name;
       cv.dataset.cue=key;
       if(key==='glint'||key==='relay'){
         const f=cv.closest('.lRoom');
         if(f)f.classList.add('lShown')
       }
     }});
     motion(p,p.clip,p.user);
   }).catch(e=>fail(p,e));
   return p
 }
 function setScenery(h,who,kind=0){
   h.style.setProperty('--lScene','url("'+asset('cg'+(who===elm?3:kind?2:1))+'")');
   h.style.setProperty('--lFlat','url("'+asset('cg'+(who===elm?3:1))+'")')
 }
 const setColor=(h,i)=>h.style.setProperty('--lGold',colors[i]||'#f3d292');
 function stageCard(who,sub){
   const human=who===id;
   return `<div class="lStage">
    <div class="lPainting"></div><div class="lInlay" aria-hidden="true"></div>
    <div class="lStamp"><span>${human?'司岁台':'是非境'}</span><b>${sub}</b></div>
    <div class="lModel">${canvas(human?'柳儿':'机关榆蝶')}</div>
    <div class="lName">${human?'柳儿':'机关榆蝶'}<small>${human?'伥物房　/　吏员':'榆木机关　/　传声'}</small></div>
   </div>`
 }
 function title(s,meta){return `<div class="lHead"><small>${meta}</small><h2>${s}</h2></div>`}
 const btn=(k,s,cl='',disabled=false)=>`<button type="button" class="lBtn ${cl}" data-l-answer="${k}" ${disabled?'disabled':''}>${s}</button>`;
 const toRelic=(item,ctrl,tail='')=>`<div class="lNote">${little(item[0],item[1])}<div><strong>${item[1]}</strong> ${tail}<p>${item[3]}</p></div>${ctrl}</div>`;
 function showPhoto(b,n){
   const d=Desk15.liuModal('见字图册　/　'+titles[n-1],`<img alt="${titles[n-1]}原画" src="${asset('cg'+n)}" draggable="false">`,'lPhotoView',b);
   d.querySelector('img').onclick=()=>d.close()
 }


 function book(modal,b,g=null){
   const old=box.querySelector('dialog.lFile[open]');if(old)return old;
   const v=g?.jyL?g.sx.jy.liu:null;
   const h=modal('见字图册　/　柳千秋',`<div class="lRoom lGallery"></div>`,'lFile',b);
   const room=$('.lRoom',h);
   let tab=0,who=id,record=v?.visits[0]?.shade??0;
   const about=()=>`<p class="lProse">${who===id?'大炎司岁台伥物房吏员。旁人把忘了的事记在纸上，柳儿偏要琢磨怎样把它留在墨里。榆蝶能衔墨传声，醒时塔则藏着她改换岁时的心思。':'柳儿无法亲自进入岁兽残识，便把想说的话交给了这只小小的榆木机关。它衔着墨条，越过是非境的雾，将亲眼所见的岔路捎回来。'}</p>
     <div class="lPrints">${titles.map((t,i)=>`<button type="button" data-picture-l="${i+1}">${little('cg'+(i+1),t)}<b>${t}　↗</b></button>`).join('')}</div>
     <div class="lPlay"><b>远征中相遇</b><p>${who===id?'在听运亭首投，选好三枚通宝后点「见钱问柳」。也可进城后打开工坊，试用木疙瘩和醒时塔。':'在是非境整备时选「榆蝶寻路」。每处限一次，可寻志异、拾遗或守卫。沿金色虚线亲自抵达。'}</p></div>
     <small class="lBy">原画收录于《岁的界园志异》　·　Q 版骨骼为本作适配</small>`;
   function inner(){
     const j=$('.lTabBody',room);
     let s='';
     if(tab===0)s=about();
     if(tab===1)s=items.map(a=>toRelic(a,'')).join('');
     if(tab===2){
       const t=JY_SHADOW_L[record],n=facing(v,record);
       s=`<div class="lLog">${JY_SHADOW_L.map((o,i)=>`<button type="button" data-l-shade="${i}" style="--mark:${colors[i]}" aria-pressed="${i===record}">${facing(v,i)?'◆':'◇'} ${o.name}</button>`).join('')}</div>
       <p class="lProse">${n?story[record]:'借盒掷钱后，三道影子中会有一道回应。所选三枚通宝和托付的那枚都会改变机会。每道影子每局只来一次。'}</p>
       <div class="lPlay"><b>${t.name}　/　${n?'第 '+n.day+' 日 · '+esc(g.team[n.by].cn):'未遇见'}</b>
       <p>${n?JY_DATA2.cash[n.coin].name+'　'+n.msg:'可为归盒通宝点出「'+t.pat+'」，或选「'+t.gift+'」。'}</p></div>
       ${v?`<div class="lLedger"><span>仪具试用　${v.ledger.length} 次</span><span>传讯　${v.report.length} 处</span><span>木疙瘩　${v.wood?'随行':'未携带'}</span></div>`:''}`
     }
     j.innerHTML=s;j.scrollTop=0;
     for(const a of $$('[data-l-tab]',room))a.setAttribute('aria-pressed',+a.dataset.lTab===tab?'true':'false')
   }
   function page(k){
     who=k;
     room.innerHTML=stageCard(who,who===id?'柳千秋':'榆蝶')+`<main class="lCopy">
      <div class="lSwap">${[id,elm].map((u,i)=>`<button type="button" data-l-id="${u}" aria-pressed="${who===u}">${i?'机关榆蝶':'柳儿'}</button>`).join('')}</div>
      ${title(who===id?'柳千秋':'机关榆蝶',who===id?'大炎　·　司岁台伥物房':'岁兽残识　·　柳儿所制')}
      <div class="lTabs">${['相遇','伥物研究','三道残影'].map((t,i)=>`<button type="button" data-l-tab="${i}">${t}</button>`).join('')}</div>
      <div class="lTabBody"></div></main>`;
     setScenery(room,who);inner();animate($('.lRig',room),'Idle',who)
   }
   room.onclick=e=>{
     const b=e.target.closest('button');if(!b)return;
     const k=b.dataset;sfx('click',.5);
     if(k.lId&&who!==k.lId){tab=0;page(k.lId)}
     if('lTab'in k){tab=+k.lTab;inner()}
     if(k.pictureL)showPhoto(b,+k.pictureL);
     if('lShade'in k){record=+k.lShade;inner()}
   };
   h.addEventListener('close',()=>{const p=room.querySelector('canvas')?.liveL;if(p)clear(p)},{once:true});
   page(id);return h
 }

 function chip(h,m,lend){
   const den=!G.jyInShopL(m);
   const v=G.sx.jy.liu,label=lend?'见钱问柳':den?'榆蝶':'柳千秋';
   const trigger=el(`<button type="button" class="lMini" data-willow title="${lend?'选好三枚通宝后，请柳儿借盒掷钱':'打开柳千秋图册'}">
     <span>${canvas(den?'榆蝶':'柳儿')}</span><span><b>${label}</b>
     <small>${lend?'借盒掷钱　›':den?'传声':'三影 '+v.visits.length+' / 3'}</small></span></button>`);
   const head=$('header',h);head.classList.add('lCastTop');head.insertBefore(trigger,$('header>span',h));
   setScenery(trigger,den?elm:id);animate($('canvas',trigger),'Idle',den?elm:id,true)
 }
 function lend(b,m,ids,risk,done){
   const {box5:bag,liu:v}=G.sx.jy;
   if(!G.jyLoanL(m))return book(Desk15.liuModal,b,G);
   if(ids.length!==3)return toast('先选好三枚通宝，再把木盒交给柳儿。',1650);
   const list=ids.map(i=>bag.bag[i]);
   const h=Desk15.liuModal('见钱问柳　/　藏钱木盒',`<div class="lRoom lBorrow">${stageCard(id,'见钱问柳')}
    <main class="lCopy">
     ${title('借盒一掷','听运亭　/　隐藏工坊')}
     <p class="lProse">柳儿没翻账簿。她刚把玩过一枚大炎通宝，目光就落到了你手里的木盒上。</p>
     <b class="lCap">选一枚托付给柳儿　<small>${risk?'仍将险投四钱':'仍投三钱'} · 不另收费</small></b>
     <div class="lCoins">${list.map((o,i)=>`<button type="button" data-focus-l="${i}">${art(o.k)}<span>${JY_DATA2.cash[o.k].name}</span><small>${JY_DATA2.cash[o.k].kind}${o.p?' · '+o.p:''}</small></button>`).join('')}</div>
     <div class="lOdds" aria-live="polite"></div>
     <p class="lSmall">三枚主钱各为同类添一次机会，托付的那枚再添两次。三影每日只来一位，见过的影子不再出现。加投不影响机会。</p>
     <div class="lAnswers">${btn('back','重选通宝')}${btn('agree','交给柳儿　↗','lPrimary')}</div>
    </main></div>`,'lFile',b);
   const room=$('.lRoom',h);setScenery(room,id,1);
   animate($('.lRig',room),'Idle');
   let focus=0,closed=false;
   function refresh(){
     const w=jyWeightsL(v,list,focus),z=w.reduce((a,b)=>a+b);
     for(const a of $$('[data-focus-l]',room))a.setAttribute('aria-pressed',+a.dataset.focusL===focus?'true':'false');
     $('.lOdds',room).innerHTML=w.map((n,i)=>`<div style="--mark:${colors[i]};--chance:${100*n/z}%"><i></i><b>${JY_SHADOW_L[i].name}</b><span>${n?Math.round(n/z*1000)/10+'%':'已见'}</span></div>`).join('');
   }
   room.onclick=e=>{
     const a=e.target.closest('button');if(!a||closed)return;
     const k=a.dataset;
     if('focusL'in k){focus=+k.focusL;sfx('pick',.45);refresh();return}
     if(k.lAnswer==='back'){h.close();return}
     if(k.lAnswer==='agree'){closed=true;h.close();done(focus)}
   };
   refresh()
 }
 const giftHint=['下一处初入的是非境多探明两层，踏查全部拾遗与志异还可得 10 锭。','今日额外投一次。进入木盒可重新选钱，仍遵守每日借盒次数。','由试用账目结算 4 锭。'];
 function askCard(spec,watch=false){
   const {sub,headline,meta,body,answers,clip='Idle',butterfly=false,shade,kind}=spec,who=butterfly?elm:id;
   const h=el(`<section role="dialog" aria-label="${headline}" class="lPanel" data-ask-l="${kind}">
    <div class="lRoom lStory ${kind==='shadow'?'lFuture':''}">${stageCard(who,sub)}<main class="lCopy">
    ${title(headline,meta)}${body}
    <div class="lAnswers">${watch?'<span class="lSmall">等待同行队员决定…</span>':answers}</div></main></div>
   </section>`);
   const room=$('.lRoom',h);
   if(shade!==undefined)setColor(room,shade);
   setScenery(room,who,1);open(h);
   const p=animate($('.lRig',room),clip,who);
   if(!butterfly||less())room.classList.add('lShown');
   if(watch)return h;
   return new Promise(resolve=>{
     let finished=false;
     h.onclick=e=>{
       const b=e.target.closest('button');if(!b||b.disabled||finished||!box.contains(h))return;
       const s=b.dataset.lAnswer;
       if(s===undefined)return;
       finished=true;clear(p);sfx(s==='back'?'click':'confirm');close();
       resolve(/^[0-9]+$/.test(s)?Number(s):s)
     }
   })
 }
 function future(d,watch=false){
   const {m,shade,coin:k,back,prev,blocked,same}=d,o=JY_SHADOW_L[shade];
   const badge=JY_DATA2.cash[back].name,loss=prev?'　替换「'+prev+'」':'';
   const next=same?'已有该品相':(shade===2?'下次投出后，首场胜利得一张车票。':JY_PATINA5[o.pat])+loss;
   const other=blocked||giftHint[shade];
   return askCard({kind:'shadow',headline:o.name,meta:'见钱问柳　/　第 '+G.day+' 日',sub:'借盒掷钱',clip:'Idle',shade,
    body:`<div class="lUnveil"><p class="lProse">${story[shade]}</p>
     <div class="lPicked">${art(k)}<span>${esc(m.cn)}托付　<b>${JY_DATA2.cash[k].name}</b>
     ${k===back?'':' → 归盒为 <b>'+badge+'</b>'}</span></div></div>
     <b class="lCap">选择一项带走</b>`,
    answers:`<button class="lChoice" type="button" data-l-answer="0" ${same?'disabled':''}>${art(back)}
     <span><b>点化 · ${badge}〔${o.pat}〕</b><small>${next}</small></span><em>›</em></button>
     <button class="lChoice" type="button" data-l-answer="1" ${blocked?'disabled':''}>${little(o.relic)}
     <span><b>${o.gift}</b><small>${other}</small></span><em>›</em></button>
     ${same&&blocked?btn(2,'收好木盒','lPrimary'):''}`},watch)
 }
 function desk(d,watch=false){
   const {m,offers,cast}=d,v=G.sx.jy.liu;
   return askCard({kind:'desk',headline:'伥物房账簿',meta:'听运亭　/　'+esc(m.cn)+'　·　'+m.coin+' 锭',sub:'见钱问柳',clip:'Idle',
    body:`<p class="lProse">柳儿把一页账翻到你面前。${v.tested?'木屑间簌簌一响，榆蝶正衔着墨条往她手心里钻。':'你还没摸钱袋，她已经把头一笔木疙瘩的试用费划掉了。'}</p>
     ${slotInfo(v)}
     <div class="lTools">${offers.map(({i,cost,reason})=>toRelic(items[i?3:1],btn(i,reason?'暂不可用':cost?cost+' 锭':'试用','',!!reason),reason?`<small>${reason}</small>`:'')).join('')}</div>`,
    answers:btn('back','回到听运亭')+btn('cast',cast?'打开木盒　↗':'今日已投','lPrimary',!cast)},watch)
 }
 function echo(d,watch=false){
   return askCard({kind:'echo',headline:'榆蝶传声',meta:'是非境　/　'+jyCoord5(d.x.pos),sub:'榆蝶寻路',clip:'Skill',butterfly:true,
    body:`<p class="lProse">榆木翅片轻轻一合，墨条上传来柳儿的声音。选一处去向，榆蝶会沿着回廊把岔路记在图上。</p>
    <div class="lTrails">${Object.entries(JY_RELAY_L).map(([k,t])=>{
      const path=d.paths[k],i=path?.at(-1);
      return `<button type="button" data-l-answer="${k}" class="lRoute" ${!path||watch?'disabled':''}><span><b>${t}</b><small>${!path?'这里已踏查过了':k==='ink'?'榆蝶与故肆的线索':k==='cash'?'从三枚通宝中选择':'找到尚未镇抚的守卫'}</small></span><em>${path?path.length+' 步　›':'—'}</em></button>`
    }).join('')}</div><p class="lSmall">每处是非境可传讯一次。只探路，不结算节点，也不能越过封锁。</p>`,answers:btn('back','留待稍后')},watch)
 }
 function witness(what,d){
   if(!G?.jyL)return;
   if(what==='jyFutureL')return future(d,true);
   if(what==='jyEchoL')return echo(d,true);
   if(what==='jyDeskL')return desk(d,true)
 }
 function receipt({m,text,action,cost}){
   const v=esc(text)+(cost?'　−'+cost+' 锭':'');
   sfx('pick',.48);rec(esc(m.cn)+'　'+v);
   toast(v,action==='cast'?3200:2250);
   if(action==='relay'&&messenger?.sp&&!messenger.dead)cue(messenger,'Skill')
 }
 function tale(h){
   const a=el(`<div class="lTale"><span>${canvas('榆蝶')}</span><p><b>机关榆蝶　/　柳儿传声</b>她将声音和刻墨的机关藏在榆木翅片下，留给循声探路的游人。</p></div>`);
   h.insertBefore(a,$('p.rw',h));setScenery(a,elm);animate($('.lRig',a),'Skill',elm,true)
 }
 function summary(g){
   const v=g.sx.jy.liu;
   return v.visits.length||v.report.length||v.wood?`<p><small>柳千秋</small> 残影 ${v.visits.length} / 3　·　榆蝶传讯 ${v.report.length} 处</p>
    <p>${v.visits.length?esc(v.visits.at(-1).msg):''}${v.wood?'　·　木疙瘩随行':''}</p>`:''
 }

  // 屏幕内的柳儿只在行商与易与之处待机。交易完全由商店控件负责。
 let messenger=null,counter=null;
 function cue(a,n,request=false){
   if(!a?.sp||a.dead||!a.has(n)||less()&&!request)return;
   a.sp.state.setAnimation(0,n,false);a.sp.state.addAnimation(0,'Idle',true,0)
 }
 function leave(){
   if(counter&&!counter.dead)counter.kill();
   counter=messenger=null
 }
 function stall(d,actors,keep,coord=null){
   if(scene!=='vault')return;
   const tree=d.x.maze5;
   let u=1.517,v=.387,z=.07,k=1.045,cell=d.k;
   if(tree){
     if(d.x.rm0[cell]!=='trade5')return;
     u=1.537;v=.283;z=.057;k=1.16
   }else if(d.room!=='shop')return;
   const code='vendor-L';
   keep.add(code);
   let a=actors.get(code);
   if(!a||a.dead){
     a=new Actor(id,{x:u,y:v,z,k});
     a.denSprite=true;actors.set(code,a);
    }
   counter=a;a.storeIndex=cell;
   a.x=u;a.y=v;a.z=z;a.k=k
 }

 function sell(h,tree){
   if(!h||!Underground.active||scene!=='vault'||h.querySelector('.lVendor'))return;
   const hd=$('header',h),first=hd?.querySelector(tree?'.coinseal5':'img.em');
   if(!first)return;
   const next=el(`<span data-vendor6 class="lVendor" aria-label="柳儿 · 行商">${canvas()}</span>`);
   first.replaceWith(next);hd.classList.add('lTrade');
   if(tree){
    $('h3',hd).textContent='柳儿 · 易与';
    $('small',hd).textContent='是非境　/　藏钱木盒'
   }
   animate($('canvas',next),'Idle',id,true)
 }

 const nest=x=>{
   if(!G?.jyL)return;
   const key=G.map.dens.find(i=>G.map.cells[i].x===x);
   return G.sx.jy.liu.nests[key]
 };
 function vault(d,actors,keep,coord){
   const x=d.x,t=nest(x);
   if(!t)return;
   if(!t.echo&&!t.wood&&d.k!==0)return;
   const u=d.k?-1.912:-.391,v=-.474,z=1.303,pos=d.k,key='elm';
   keep.add(key);
   let a=actors.get(key);
   if(!a){
     a=new Actor(elm,{x:u,y:v,z,k:.84,fly:true});
     a.denSprite=true;actors.set(key,a);messenger=a;
     a.ready.then(()=>cue(a,'Skill')).catch(e=>console.warn('榆蝶驻场',e))
   }
   a.x=u+(pos===d.k?.73:.48);a.y=v-.1;a.z=z+(pos===d.k?.47:.54);
   a.k=pos===d.k?.88:1.03
 }
 function relay(x){
   const t=nest(x);if(!t)return '';
   const e=t.echo,remaining=jyNextWoodL(x,t);
   const label=e?x.rm[e.to]===null?'传讯已达':jyCoord5(e.to)+' · '+jyNode5(x,e.to)[0]:'榆蝶寻路';
   const memo=!t.wood?'':t.paid?' · 已结账':' · 木 '+(t.sites.length-remaining.length)+'/'+t.sites.length;
   const action=!e&&Object.keys(jySearchL(x)).length;
   return `<button type="button" class="lPath" data-elm-l ${action?'':'disabled'} title="${t.wood?'木疙瘩还须踏查 '+remaining.map(jyCoord5).join('、'):'每处可寻路一次'}">${label+memo}</button>`
 }
 function route(x,dot){
   const e=nest(x)?.echo;
   if(!e||x.rm[e.to]===null)return '';
   const points=e.line.map(i=>dot(i).join(',')).join(' '),[a,b]=dot(e.to);
   return `<polyline stroke="#ffdf75" fill="none" stroke-width="2.6" stroke-dasharray="3 1" points="${points}"/><circle cx="${a}" cy="${b}" r="9" fill="none" stroke="#fff0a9" stroke-width="1.8"/>`
 }
 
 // 禁区连廊只使用队列里实际在场的干员，不借用图册中的试装。
 function party6(cv,list){
   const p=cv.liveL={cv,ctx:cv.getContext('2d',{alpha:true}),t:0,crew6:true,draw:1,id,clip:'Idle'};
   cv.width=560;cv.height=336;
   const ids=list.slice(0,3).map(m=>m.d.id);
   p.ready=Promise.all(ids.map(key=>skel(skins22.get(key)?.battle||key).catch(()=>skel(key)))).then(team=>{
     if(p.lost||!cv.isConnected||!team.length)return clear(p);
     p.family=new PIXI.Container();
     for(let i=0;i<team.length;i++){
       const {m,data}=team[i],unit=new PIXI.spine.Spine(data),n=i-(team.length-1)*.5,k=.561*(m.ratio22||1);
       unit.autoUpdate=false;unit.state.data.defaultMix=.087;
       unit.position.set(280+n*133,298-Math.abs(n)*23);unit.scale.set(k,k);
       unit.state.setAnimation(0,m.a.idle,true);unit.update(.35*i);unit.zIndex=-Math.abs(n);
       unit.moveKey=m.a.move?.loop;unit.idleKey=m.a.idle;
       p.family.addChild(unit)
     }
     p.family.sortChildren();p.sp=p.family.children[0];insets.add(p);p.t=performance.now();
     const load=cv.closest('.rvCrew6');if(load)load.dataset.rig='1';
     if(!frame)frame=requestAnimationFrame(tick)
   }).catch(e=>fail(p,e));
   return p
 }

 return {book,party6,chip,lend,summary,tale,watch:witness,future,desk,echo,receipt,stall,sell,leave,vault,nest,relay,route}
})();
