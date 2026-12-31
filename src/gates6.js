/* 封印入口只显示线索。调查不移动角色，进入禁区须由 Game.jySummit3 → jyDive6 核准。 */
const GateAtlas6=(()=>{
 const img=k=>jyImage2('six/'+k);
 const map={
  tomb:{place:'岁陵裂隙',scene:'hall0',hint:'断崖下传来一声落子。青铜门上的司岁台镇仪缓缓转动，石阶没入幽暗。',next:'携「云与漆」登见字祠，将黑子交给引路人。沿东南石阶下到岁陵裂隙。',ok:'镇仪已开。踏入岁陵裂隙，继续沿石梁下行。',sign:'陵',ink:'#77e9d7'},
  peak:{place:'见字祠',scene:'peak',hint:'云海之外有一段断桥。风吹过，桥从中间翻起，露出一页空白。',next:'清过两处是非境深处，将无封长盒中的「无墨长卷」带到见字祠。展卷破开障壁。',ok:'长卷已铺展。从见字祠登桥，向明灭顶前行。',sign:'卷',ink:'#ffe7c2'},
  now:{place:'是非境',scene:'now',hint:'赤金的火舌在石缝间升腾。战鼓从很远的地方传来，隐约有兽影遮住天日。',next:'此处只是一道残影。先在见字祠展卷进入明灭顶，找到「古今交汇」，选择融入残识。',ok:'火光已照入旧日大狩猎。烛火只够行走七步，须沿途接续。',sign:'狩',ink:'#ff9073'},
  end:{place:'见字祠',scene:'end',hint:'无字碑后有一滴悬而不落的浓墨。走近时，瞭望和高度都读不出来了。',next:'以追忆仪点墨唤出“小磨唧”，携云与漆，应望的筹谋接下「忘生珍珑」。在碑前通过「录忆」。',ok:'无字碑已开启。从见字祠随“小磨唧”前往来去处。',sign:'墨',ink:'#ffd282'}
 };
 function status(g,key){
   const s=g.sx.jy.finale,a=g.sx.jy.gates6,t=map[key],f=JY_FLOOR6[key],z=a.zones[key];
   const locked=!!s.route&&f.route!==s.route,opened=jyUnlocked6(s,key,a);
   const data={
     tomb:[['云与漆',s.stone],['交接黑子',s.rift]],
     peak:[['无封长盒',s.trace||s.hunt],['无墨长卷',s.hunt],['展卷',s.hunt&&s.route===4]],
     now:[['明灭顶',a.zones.peak],['古今交汇',a.zones.peak?.done.includes(4)],['残识',!!z]],
     end:[['云与漆',s.stone],['小磨唧',s.mo],['忘生珍珑',s.guide],['录忆',a.trial]]
   }[key];
   const dormant=key==='now'&&opened&&a.active!=='now';
   return {data,opened,dormant,headline:locked?'行仪已定':dormant?(z?'已离境':'未入卷'):opened?'印已解':key==='end'&&s.route===5?'需录忆':'封印中',
     hint:locked?'已行另一仪式。再度远征时，可在见字祠另择去向。':dormant?'古今交汇的抉择已经结束。下次在明灭顶选择融入残识，可踏进往昔的大狩猎。':opened?t.ok:t.next}
 }
 const stamp=(key,open=false)=>`<i class="gateEmber6 g6-${key} ${open?'g6Open':''}" aria-hidden="true"><i></i><i></i><b>${map[key].sign}</b></i>`;
 let root,game,last=0,shown=null;
 function read(key,b){
   if(!G?.jy6||!map[key])return;
   const old=$('.gateLeaf6[open]',box);
   if(old){old.focus();return}
   const g=G,branch=g.sx.jy.finale.route;
   const n=Desk15.liuModal('游园须知　/　禁区',`<div class="gateBody6"></div>`,'gateLeaf6',b);
   shown=n;
   function show(k){
     const {data,opened,headline,hint}=status(g,k),f=JY_FLOOR6[k],t=map[k];
     const page=$('.gateBody6',n);
     page.style.setProperty('--mark6',t.ink);
     page.innerHTML=`<div class="gatePic6" style="--veil6:url('${img(t.scene)}')"><div class="gateFog6"></div>
      <strong>${stamp(k,opened)}<small>${t.place}　·　${headline}</small><em>${f.name}</em><span>${GardenGauge4.measure(f.name)}</span></strong>
      <p>${f.quote}</p></div>
      <section><nav aria-label="禁区线索">${Object.keys(map).map(i=>`<button data-clue6="${i}" aria-pressed="${i===k}">${JY_FLOOR6[i].name}</button>`).join('')}</nav>
       <h3>${opened?'封印图记':'第八条　不要闯入禁区'}</h3>
       <p>${t.hint}</p><div class="gateList6">${data.map(([v,a])=>`<span class="${a?'known':''}">${a?'◆':'◇'} ${v}</span>`).join('')}</div>
       <p>${hint}</p><button class="gateBack6" data-close-gate6>${scene==='vault'?'返回是非境':'收起图记'}</button>
      </section>`;
     for(const a of $$('[data-clue6]',n))a.onclick=()=>{sfx('click',.6);show(a.dataset.clue6)};
     $('[data-close-gate6]',n).onclick=()=>n.close()
   }
   show(key);
   n.addEventListener('close',()=>{if(shown===n)shown=null},{once:true});
   n.showGame6=g;n.branch6=branch;
   sfx('pick',.48);return n
 }
 function clear(){
   if(root)root.remove();root=game=null;
   if(shown?.open)shown.close();shown=null
 }
 function create(){
   clear();game=G;
   root=el(`<div class="gateSky6"></div>`,stage);
   for(const [k,site,dx,dy,dz] of [['peak','见字祠',-3.58,-1.66,.93],['end','见字祠',2.17,-1.52,1.17],['tomb','岁陵裂隙',1.02,.46,.21]]){
     const q=G.map.cells[G.map.sites[site]];
     const a=el(`<button class="gateSpot6 field-pin" data-seal6="${k}" style="--mark6:${map[k].ink}" title="${map[k].hint}　点击调查">${stamp(k)}
     <span>${JY_FLOOR6[k].name}<small></small></span></button>`,root);
     a.anchor6={q,k,dx,dy,dz};a.onclick=e=>{e.preventDefault();e.stopPropagation();read(k,a)};
     for(const ev of ['pointerdown','pointerup','dblclick'])a.addEventListener(ev,e=>e.stopPropagation())
   }
 }
 function draw(now,moved){
   if(!G?.jy6){if(game||shown)clear();return}
   if(game!==G)create();
   const visible=scene==='map'&&!G.over&&!G.practice&&!map2.ride&&!TK&&!GardenLift4.flight&&!document.body.classList.contains('lob-on')&&!box.className&&hud.classList.contains('live');
   if(!visible){root.hidden=true;return}
   const wide=!!gardenView15;
   if(!moved&&last>now-150&&root.hidden===false)return;
   last=now;root.hidden=false;
   const small=vw<760||vh<515;
   const prev=[];
   for(const a of root.children){
     const {q,k,dx,dy,dz}=a.anchor6;
     const [u,v,scale]=pr(cx(q)+dx,cy(q)+dy,hOf(q)+dz);
     const limited=wide||cam.k<24,tiny=limited||small;
     const maxW=tiny?(limited?41:78):120,maxH=tiny?46:72;
     let x=u,y=v;
     if(limited){
       x+=(k==='peak'?-19:k==='tomb'?24:11);
       y+=(k==='tomb'?17:k==='peak'?-12:-32)
     }
     for(const [a,b] of prev)if(Math.abs(a-x)<maxW&&Math.abs(b-y)<maxH)y=b+(y>b?maxH:-maxH);
     const ok=scale>0&&x>maxW*.34&&x<vw-maxW*.34&&y>35&&y<vh-17;
     a.hidden=!ok;if(!ok)continue;
     prev.push([x,y]);
     const s=status(G,k);
     a.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
     a.classList.toggle('tiny',tiny);a.classList.toggle('far',limited);
     const before=a.dataset.state6;
     if(before!==s.headline){
       a.dataset.state6=s.headline;
       $('small',a).textContent=s.headline;$('.gateEmber6',a).classList.toggle('g6Open',s.opened);
       a.setAttribute('aria-label',JY_FLOOR6[k].name+' · '+s.headline+'，查看线索')
     }
   }
 }
 return {read,draw,status,stamp,img,clear,map}
})();
