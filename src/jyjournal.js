/* 见字图册。印章按本设备的最高通关难度保留，绝不反向读取为对局条件。 */
const GardenJournal=(()=>{
 const key='terra-expedition-jieyuan-ends3',all=[1,2,3,4,5],ids={1:['jyYi','jyLiang'],2:['jySui','jyRem'],3:['jyWang'],4:['jyHou','jyJu'],5:['jyQiao','jyDragon','jyBody','jyFire']};
 const tones=['','#efcb8c','#f5a662','#ced9e7','#a4d9f2','#ff9b85'];
 const captions=['','秉烛','奉碑','棋局','大狩猎','来去处'];
 const num=i=>('0'+i).slice(-2);
 const info=i=>JY_DATA3.ends[i];
 const art=i=>jyImage2('end/'+i);
 const preview=i=>jyImage2(i===1?'final':'arena/'+i);
 const owner=k=>all.find(i=>ids[i].includes(k));
 // 见字祠是交接点。只有交接黑子后，地图的目标才会移到岁陵裂隙。
 const goal=g=>g.jy3&&g.sx.jy.finale.rift?JY_PATHS3[3].site:'见字祠';
 function encounter(g,x,full=false){
  const p=g.jy3&&g.sx.jy.finale,id=x.final3||p?.route;
  if(!id&&p&&jyRoutes3(p).length)return '见字祠 · 交接信物';
  if(!id||id===1)return full?'见字祠 · 园主易与梁':'园主易 · 梁';
  const site=JY_PATHS3[id].site,unit=JY_PATHS3[id].boss.map(k=>JY_FOES3[k].cn);
  return full?site+' · '+info(id).stage+'　'+unit.join('与'):(id===3?site+' · ':'')+unit.join(' · ')
 }
 const stored={};
 function stamps(){
  let save;try{save=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}
  return Object.fromEntries(all.map(i=>[i,Math.max(stored[i]||0,Math.min(3,Math.max(0,save?.[i]|0)))]))
 }
 function unlock(g){
  const id=g.sx.jy.finale.won;
  if(!id||g.over!=='win'||!g.sx.jy.seal||!g.sx.jy.finale.record?.win)return;
  const records=stamps();stored[id]=records[id]=Math.max(records[id],1+g.hard);
  try{localStorage.setItem(key,JSON.stringify(records))}catch(e){toast('设备存储不可用，印章仅在本页保留。',2600)}
 }
 const total=r=>all.filter(i=>r[i]).length;
 const stamp=(i,r)=>`<img class="jySeal3" alt="${info(i).name} · ${r[i]?DIFF[r[i]-1].n+'已通关':'待达成'}" src="${jyImage2('seal/'+i+'-'+(1+r[i]))}">`;
 const bosses=i=>ids[i].map(k=>`<button type="button" data-foe3="${k}" title="查看${esc(JY_FOES3[k].cn)}的动作与能力"><img src="${foeIcon15(k)}" alt=""><b>${esc(JY_FOES3[k].cn)}</b></button>`).join('');
 const relic=n=>JY_DATA3.relics[n],token=n=>jyImage2('token/'+n);
 const picture=n=>`<img class="jyToken4" src="${token(n)}" alt="${esc(relic(n).name)}">`;
 const links=id=>JY_PATHS3[id].chain.map(n=>'<span>'+esc(relic(n).name)+'</span>').join(' › ');
 const earned=(s,n)=>s&&({
   245:s.won===1,213:s.scroll>0,214:s.scroll===2,215:s.stone,216:s.guide,
   217:s.trace||s.hunt||s.log?.some(k=>k[0]==='trace3'&&k[1]===1),218:s.hunt,219:s.mo,220:s.mo
  })[n];
 function chain(id,g){
  const s=g?.sx?.jy?.finale;
  return `<div class="jyChain4" aria-label="行仪信物">${JY_PATHS3[id].chain.map(n=>
   `<button type="button" class="${earned(s,n)?'held4':''}" data-token4="${n}" title="${esc(relic(n).desc)}" aria-pressed="false">${picture(n)}<span>${relic(n).name}</span></button>`
  ).join('<i aria-hidden="true">›</i>')}</div><div class="jyOrigin4" hidden></div>`
 }
 function current(g,id){
  const j=g?.sx.jy,p=j?.finale;
  if(!p)return '';
  const state=[null,[['交接拓片',j.tower],['依律试阵',p.route===1],['未建尺',p.won===1]],
   [['是非境 · 志异',p.tales.length],['隐蝶墨',p.scroll],['墨化残碑',p.scroll===2],['奉碑行仪',p.route===2]],
   [['云与漆',p.stone],['见字祠交接',p.rift],['始末陵',g.map.boss===g.map.sites.岁陵裂隙]],
   [['无封长盒',earned(p,217)],['是非境 '+Math.min(2,jyDepth3(j))+'/2',jyDepth3(j)>=2],['无墨长卷',p.hunt],['展卷破障',p.route===4]],
   [['追忆仪',p.mo],['“小磨唧”',p.mo],['云与漆',p.stone],['忘生珍珑',p.guide]]];
  const steps=state[id],sum=steps.filter(x=>x[1]).length;
  return `<div class="jyProgress3" style="--done4:${100*sum/steps.length}%" aria-label="本局线索 ${sum} / ${steps.length}">${steps.map(([t,v])=>'<span class="'+(v?'found':'')+'">'+(v?'✓ ':'◇ ')+t+'</span>').join('')}</div>`
 }
 function next(g){
  const j=g.sx.jy,p=j.finale;
  if(p.won===1)return '试阵告成。易已将玉尺「未建尺」交给小队。';
  if(p.rift)return '已交接云与漆。循绝顶东南石阶下至岁陵裂隙 · 始末陵。';
  if(p.route)return '此行已定 · '+JY_PATHS3[p.route].site;
  if(p.trace&&jyDepth3(j)<2)return '携无封长盒再探一处是非境深处。';
  if(p.guide&&p.mo)return '已得忘生珍珑。随小磨唧入来去处。';
  const paths=jyRoutes3(p);
  if(paths.length>1)return '到见字祠交接信物，可选'+paths.map(i=>'「'+JY_PATHS3[i].act+'」').join('、')+'。';
  if(p.stone&&p.mo)return '携“小磨唧”和云与漆至见字祠，应望筹谋，收下忘生珍珑。';
  if(p.stone)return '在见字祠交接云与漆，或先借追忆仪唤出小磨唧。';
  if(p.scroll===2)return '携墨化残碑至见字祠，奉碑行仪。';
  if(p.hunt)return '携无墨长卷到见字祠展卷破障，进入明灭顶。';
  if(p.scroll===1)return p.tales.length?'携隐蝶墨至留影祠或录籍塔，点墨显字。':'已得隐蝶墨。入树洞，借是非境志异与拓片相合。';
  if(p.mo)return '在硅基伥棋局或藏宝阁易与时，接下黑子「云与漆」。';
  return '留心是非境的志异、祠中残碑与阁中棋子。'
 }
 function brief(g){
  const j=g.sx.jy,s=j.finale,a=stamps(),v=jyMotifs3(s);
  return `<section class="jyBrief3">
   <button type="button" data-jyinfo2="end"><span><b>见字图册</b>　结局印章 ${total(a)} / 5</span><div>${all.map(i=>stamp(i,a)).join('')}</div><strong>达成线索 ›</strong></button>
   ${g.jyL?LiuLive.summary(g):''}
   <p><small>本局信物</small> ${v.map(([n,t])=>'<span><img alt="" src="'+jyImage2('token/'+n)+'">'+t+'</span>').join('')||'尚未取得'}　·　是非境深处 ${jyDepth3(j)} / 5</p><p>${next(g)}</p>
  </section>`
 }
 function book(modal,b,g,selected){
  const r=stamps();const initial=+selected||g?.sx.jy?.finale?.route||(g?.jy3?jyPossible3(g.sx.jy.finale):all.find(i=>!r[i]))||1;
  const old=$('dialog.jyLeavesDlg3[open]');
  if(old?.openEnd3){
   b?.closest('dialog.jyIndex2[open]:not(.jyLeavesDlg3)')?.close();
   old.openEnd3(initial);return old
  }
  const h=modal('见字图册　/　结局线索',`<div class="jyLeaves3">
   <aside><div><span>炎国 · 界园</span><b>${total(r)} / 05</b></div><nav>${all.map(i=>`<button type="button" data-leaf3="${i}">${stamp(i,r)}<span><small>${num(i)}　/　${info(i).stage}</small><b>${info(i).name}</b><em>${links(i)}</em></span><i>${r[i]?'已录':'未录'}</i></button>`).join('')}</nav></aside>
   <article></article></div>`,'jyIndex2 jyLeavesDlg3',b);
  const wb=el('<button type="button" data-record-l>柳千秋　›</button>',$('header',h));
  wb.onclick=()=>LiuLive.book(modal,wb,g);
  function select(id){
   const d=info(id),p=JY_PATHS3[id];
   for(const u of $$('[data-leaf3]',h))u.setAttribute('aria-pressed',String(+u.dataset.leaf3===id));
   const view=$('article',h);view.style.setProperty('--ink3',tones[id]);
   view.innerHTML=`<section class="jyScene3" style="--scene3:url('${r[id]?art(id):preview(id)}')">
     <div><small>RO5-END-${id}　/　ISW-DF　${d.stage}</small><h2>${d.name}</h2></div>
     ${r[id]?'<button type="button" data-cg3>回看结局 ›</button>':'<small>战场预览</small>'}
    </section>
    <section class="jyTrail3">
     <header><div><small>${p.site}　/　${p.act}</small><p class="jyAlt4 ${GardenGauge4.style(p.site)}">${GardenGauge4.measure(p.site)}</p><p>${p.trace}</p></div></header>
     ${chain(id,g)}
     ${g?.jy3?current(g,id):''}
     <div class="jyNames3">${bosses(id)}</div>
     <p>${d.desc}</p>
     <footer>${r[id]?'已录入印章　·　'+DIFF[r[id]-1].n:'完成此战可收录印章与结局插画。'}</footer>
    </section>`;
   view.scrollTop=0;
   for(const item of $$('[data-token4]',view))item.onclick=()=>{
    const open=item.getAttribute('aria-pressed')==='true';
    for(const c of $$('[data-token4]',view))c.setAttribute('aria-pressed',String(!open&&c===item));
    const n=+item.dataset.token4,t=$('.jyOrigin4',view);
    t.textContent=relic(n).name+'　·　'+relic(n).desc;t.hidden=open;
    if(!open&&t.getBoundingClientRect().bottom>view.getBoundingClientRect().bottom)t.scrollIntoView({block:'nearest'})
   };
   const play=$('[data-cg3]',view);if(play)play.onclick=()=>show(id,null,play);
   for(const u of $$('[data-foe3]',view))u.onclick=()=>GardenActors.book(modal,u,u.dataset.foe3)
  }
  for(const u of $$('[data-leaf3]',h))u.onclick=()=>{sfx('pick',.45);select(+u.dataset.leaf3)};
  h.openEnd3=select;select(initial);return h
 }
 function show(id,g,back){
  const d=info(id),p=JY_PATHS3[id],r=stamps(),state=g?.sx.jy.finale;
  const h=el(`<dialog aria-label="${d.name} · 结局插画" class="jyEnd3 jyIndex2" data-end3="${id}" style="--ink3:${tones[id]}">
   <img class="jyPainting3" src="${art(id)}" alt="${d.name} · 结局插画">
   <div class="jyMat3"></div>
   <header><b>TE-02</b><span>炎国 · 界园</span><i></i><span>${g?'远征完成':'见字图册'}</span>
    <button type="button" data-pure3>查看原画</button></header>
   <div class="jyCaption3">
    <div class="jyEndMark3">${stamp(id,r)}<div><small>RO5-END-${id}　·　${p.site}</small><h1>${d.name}</h1></div></div>
    <p>${d.lore}</p>
    ${id===1&&state?.won===1?'<div class="jyRule4">'+picture(245)+'易授玉尺「未建尺」</div>':''}
   </div>
   <footer>
    <div><small>ISW-DF　${d.stage}</small><strong>${state?'第 '+g.day+' 天　/　'+state.record.round+' 回合　/　'+DIFF[g.hard].n:'结局印章　'+total(r)+' / 05'}</strong></div>
    <nav>${all.map(i=>`<i class="${i===id?'this3':''}">${stamp(i,r)}</i>`).join('')}</nav>
    <button type="button" data-next3>${g?'查看战绩':'返回图册'}　›</button>
   </footer><button type="button" data-return3>返回</button>
  </dialog>`,document.body);
  const pure=on=>{h.classList.toggle('art3',on);$(on?'[data-return3]':'[data-pure3]',h).focus({preventScroll:true})};
  $('[data-pure3]',h).onclick=()=>pure(true);$('[data-return3]',h).onclick=()=>pure(false);
  $('[data-next3]',h).onclick=()=>h.close();
  h.oncancel=e=>{if(h.classList.contains('art3')){e.preventDefault();pure(false)}};
  h.onclose=()=>{h.remove();if(back?.isConnected)back.focus({preventScroll:true})};
  h.showModal();$('[data-next3]',h).focus({preventScroll:true})
 }
 function victory(g){unlock(g);show(g.sx.jy.finale.won,g,$('#again'))}
 function choice(d){
  const {kind,m,title,body,icon3,choices}=d;
  const summit=kind==='summit3',many=summit&&choices.length>2;
  if(summit){top();repin()}
  // 按选项在原数组中的下标答复；卡面所用的信物、地名不会参与判定。
  const render=(c,i)=>{
   const end=all.find(j=>JY_PATHS3[j].act===c),path=JY_PATHS3[end];
   const tokenId=end?path.icon:kind==='tale3'?(c.startsWith('故肆')?219:213):0;
   const back=i===choices.length-1;
   const detail=path?`<small>${relic(path.icon).name}　·　${path.site}　/　${info(end).stage}</small>${many?'':`<small class="routeGauge4">${GardenGauge4.measure(path.site)}</small>`}`:'';
   return `<button type="button" class="${back?'lv':'go'}" data-jy-choice-id="${i}">${tokenId&&!back?picture(tokenId):''}<span>${esc(c)}${detail}</span></button>`
  };
  return new Promise(resolve=>{
   const h=el(`<div class="card dn jyChoice15 jyFork3 ${summit?'jyPledge4':''} ${many?'jyMany4':''}" data-jy-choice="${kind}">
    <header>${many?'':picture(icon3)}<div><small>TE-02　/　${m.cn}　·　小队决策</small><h3>${esc(title)}</h3></div></header>
    <p class="rw">${esc(body)}</p>
    <div class="bs">${choices.map(render).join('')}</div>
   </div>`);
   for(const b of $$('[data-jy-choice-id]',h))b.onclick=()=>{sfx('confirm');close();resolve(+b.dataset.jyChoiceId)};
   open(h);
   if(G.jyL&&kind==='tale3')LiuLive.tale(h)
  })
 }
 return {book,brief,choice,victory,show,owner,preview,bosses,next,stamps,total,goal,encounter}
})();
