/* 选人、鼠标和手指、开机 */
hud.root=hud;for(const k of ['team','days','lab','goal','ord','res'])hud[k]=$(k==='goal'?'#mqb':'#'+k);
const HANG='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.2 7.2a2.8 2.8 0 1 1 4.1 2.5c-.9.5-1.3 1-1.3 1.9L3 17.2c-1 .7-.6 2.3.7 2.3h16.600c1.300 0 1.700-1.600.7-2.300l-9-5.600"/></svg>';const KEYS=Object.keys(OPS),CKS=Object.keys(CLS);
/* 学识和远征存档分开写。每局只结算超过历史最高值的部分，读档和联机重放不会重复领奖。 */
const MV='terra-expedition-meta';
function metaRead(){
 let o;try{o=JSON.parse(localStorage.getItem(MV))}catch(e){}
 const keys=l=>Array.isArray(l)?[...new Set(l.filter(k=>META.some(m=>m.k===k)))]:[];
 const counters=a=>Object.fromEntries(Object.entries(a||{}).filter(([,v])=>Number.isSafeInteger(v)&&v>=0));
 return {p:Math.max(0,o?.p|0),un:keys(o?.un),no:keys(o?.no),dev:TEST&&!!o?.dev,al:counters(o?.al),
  counts:counters(o?.counts),runs:o?.runs&&typeof o.runs==='object'&&!Array.isArray(o.runs)?o.runs:{}}
}
let meta=metaRead(),metaFault=false;
function metaRefresh(){if(!metaFault&&(!TEST||window.keep))meta=metaRead()}
function metaSave(){
 if(TEST&&!window.keep)return true;
 try{localStorage.setItem(MV,JSON.stringify(meta));metaFault=false;return true}
 catch(e){if(!metaFault)toast('学识保存失败，请检查设备存储空间。当前进度暂留在本页。',3500);metaFault=true;return false}
}
const metaHas=k=>meta.dev||meta.un.includes(k),metaUn=()=>META.map(m=>m.k).filter(k=>!k.startsWith('o_')&&metaHas(k)&&!meta.no.includes(k)),opOpen=k=>OPEN.includes(k)||metaHas('o_'+k);
function metaGoal(m){
 const need=m.al?RULE.great.need:m.need||1,n=m.al?meta.al[m.al]|0:m.goal?meta.counts[m.goal]|0:1;
 return {ready:n>=need,label:m.al?'同类基础圣所供奉':LORE_GOALS[m.goal],n:Math.min(n,need),need}
}
function metaTrade(m){
 metaRefresh();
 if(metaHas(m.k)){
  if(m.g!=='start')return false;
  const i=meta.no.indexOf(m.k);if(i<0)meta.no.push(m.k);else meta.no.splice(i,1)
 }else{
  if(!metaGoal(m).ready||meta.p<m.c)return false;
  meta.p-=m.c;meta.un.push(m.k)
 }
 metaSave();return true
}
function syncLore(g,how){
 if(g.practice)return 0;
 metaRefresh();
 const id=Archive15.id(g,!!NET);
 if(!meta.runs[id]||typeof meta.runs[id]!=='object'||Array.isArray(meta.runs[id]))meta.runs[id]={};
 const record=meta.runs[id];
 const total=g.loreTotal27(how);
 const counts={...g.sx.lore9,start:1,paid:total};
 // 旧局已完成的挑战按现有凭据补登。天灾逼近跳过主线时不补发章节解锁。
 if(g.kr.dead)counts.kraken=1;if(g.scg)counts.scourge=g.scg;
 if(g.sx.town&&g.mq.s>g.story.findIndex(q=>q.id==='town'))counts.stage2=1;
 if(g.sx.core&&g.mq.s>g.story.findIndex(q=>q.id==='cloud'))counts.stage3=1;
 let changed=false;
 for(const [k,v] of Object.entries(counts)){
  const diff=v-(record[k]|0);if(diff<=0)continue;
  changed=true;record[k]=v;
  if(k==='paid'){meta.p+=diff;continue}
  const al=k.startsWith('al_'),t=al?meta.al:meta.counts,key=al?k.slice(3):k;
  t[key]=(t[key]|0)+diff
 }
 if(Archive15.settle(meta.runs,record,g,how))changed=true;
 if(changed||metaFault)metaSave();
 g._loreDirty=false;g._lorePaid=g.lore;
 return total
}
function metaWin(how){return syncLore(G,how)}
/* 上次选的干员、难度、队友，下次还在 */
const PK_='terra-expedition-pick',PF=(()=>{let o={};try{o=JSON.parse(ls_.get(PK_))||{}}catch(e){}const lk={};for(const k in o.lk||{})if(OPS[k]&&lookOk(k,o.lk[k]))lk[k]=o.lk[k];return {map:o.map==='jieyuan'?'jieyuan':'terra',k:OPS[o.k]&&opOpen(o.k)?o.k:'mlyss',off:Array.isArray(o.off)?o.off.filter(k=>RULE[k]):[],hard:[0,1,2].includes(o.hard)?o.hard:0,all:!!o.all,lk,party27:o.party27}})(),pfSave=()=>{if((!TEST||window.keep)&&!WorkshopPlay.choosing)ls_.set(PK_,JSON.stringify(PF))};
/* 空着的位置补电脑队友：先补队里没有的那一类。战士和游侠都算动手打的，有一个就行 */
const RL_=c=>c==='rng'?'war':c,fillOf=(l,ls=l.map(k=>PF.lk[k]),size=3)=>{const o=[...l];while(o.length<size){const ms=CKS.filter(c=>!o.some(k=>RL_(OPS[k].cls)===RL_(c))),p0=KEYS.filter(k=>opOpen(k)&&!o.includes(k)&&!ls.includes(OPS[k].id)),p1=p0.filter(k=>!ms.length||ms.includes(OPS[k].cls)),p=p1.length?p1:p0.length?p0:KEYS.filter(k=>opOpen(k)&&!o.includes(k));o.push(p[Math.random()*p.length|0])}return o.slice(l.length)};
let mates=fillOf([PF.k]),RQ=(new URLSearchParams(location.search).get('r')||'').toUpperCase();if(!/^[2-9A-Z]{5}$/.test(RQ))RQ='';   /* 朋友发来的链接里带着房间码 */
const segH=(v,dis,rated=true)=>`<div class="lo-sg" role="group" aria-label="难度">${DIFF.map((d,i)=>`<button data-d="${i}" class="${i===v?'on':''}" ${dis?'disabled':''}>${d.n}</button>`).join('')}</div><p class="lo-dd">${DIFF[v].d}${rated?` · <b class="rate27">学识 ×${DIFF[v].lore27}</b>`:''}</p>`;
// 竖屏大厅可直接开课。旋转时移动原按钮，避免一局创建两个入口。
function placeDrill11(root){
 if(!root)return;
 const b=$('[data-drill]',root),title=$('.ti',root),solo=$('[data-so]',root);
 if(!b||!title||!solo)return;
 if(vw<=820&&vh>520){if(b.parentNode!==title)title.appendChild(b)}
 else if(b.parentNode===title)solo.before(b)
}
function lobby(page='home'){
 if(G?.jy6){ScreenJY6.close();FloorUI6.drop();GateAtlas6.clear()}
 if(G?.jyL)LiuLive.leave();
 const crew=page==='crew151',leavingGarden=!!G?.isJY;
 if((page==='solo'||crew)&&!fieldReady151())return;
 Sweep16.go(crew?'crew':page==='solo'&&!RQ?'solo':RQ||['party','coop','hall151'].includes(page)?'hall':page==='mapCoop'?'map':page);
 Desk15.detach();clearInterval(HL.t);
 if(G?.practice)G.detach();resetComms(true);Underground.leave();if(G){G.map.cells.forEach(unpin);map2.act&&map2.act.forEach(a=>a.kill())}for(const e of [...PINS]){PINS.delete(e);e.remove()}if(map2.fight)for(const u of [...map2.fight.team,...map2.fight.foes])u.a&&u.a.kill();talkEnd();map2={};WN=LT=null;scene='map';TP=GB=null;document.body.classList.remove('town','fight');hud.classList.remove('fight');rideHi=rideFx=reachS=pathS=selQ=null;boatAt=null;air=[0,0xffffff];hud.classList.remove('live');setBar();$('#side').className='';$('#feed').innerHTML='';hud.ord.innerHTML='';rmb.style.display='none';Snd.bgm('home');
 hud.inert=true;document.body.classList.add('lob-on');GROW.clear();arena=null;G=null;ME=0;ALL=false;
 // 大厅渲染会暂停场景循环，切图前先退掉全图视野并擦除独立的地名画布。
 if(leavingGarden){switchBoard15();labels();hud.goal.replaceChildren()}
 if(RQ||['party','coop','hall151'].includes(page)){
  if(page!=='hall151')HL.origin=page==='coop'?'mapCoop':'home';
  if(RQ)HL.c=RQ;
  const invite=RQ;RQ='';
  if(!opOpen(PF.k))PF.k='mlyss';
  Desk15.show('hall',invite);return
 }
 if(page!=='solo'&&!crew){Desk15.show(page);return}
 const g=new Game({seed:Math.random()*1e9|0,team:['mlyss','hsguma','heidi'],me:0,un:mapFlags15(['map'],PF.map),ui:{ev:async()=>{},ask:async()=>{}}});G=g;ME=0;ALL=false;prep(g.map);g.map.cells.forEach(q=>{q.seen=true;q.vis=1;if(q.x&&!q.x.ship)q.x=null;if(q.pl&&!q.pl.ship)q.pl={...q.pl,w:1};q.sub=undefined});maskD=dirty=lblD=true;dayTo=1;
 const fitShip22=ward=>{
  const q=g.map.cells[g.map.start],P=port()||ward&&vw<=820&&vw<=vh;
  const k=P?Math.min(vw/3.5,ward?vh*.17:Infinity):Math.min(vw/6.5,vh/3.4);
  const feet=P?(ward?Math.min(258,vh*.35):262):vh*(vh>520?.57:.51);
  Object.assign(cam,{x:cx(q)+(P?.1:vw*.105/k),y:cy(q)-.62+(vh*.5-feet)/.7/k,k,tilt:.80,z:g.isJY?hFull(q):.4});
  dirty=true
 };
 fitShip22(false);
 const old=WorkshopPlay.choosing?null:load();
 const h=el(`<div class="lob lo-b${crew?' crew151':''}"><div class="ti"><h1><button class="back15" data-title15 aria-label="${crew?'返回联机大厅':'返回主界面'}">${Desk15.icon(crew?'back':'home')}</button>${crew?'队员整备':'泰拉远征'}</h1>${g.isJY?'<p>司岁台会同天师府入园，镇抚岁气，护送拓片。循栈道登见字祠，随身信物将引出五种结局。</p><small>炎国 · 百灶城郊　／　邙山镇</small>':'<p>天灾正从极北南下，坍缩在各地蔓延。'+(WorkshopPlay.choosing?.limit===5?'五':'三')+'名干员离开罗德岛本舰，一路平息祸源，<br>赶在天灾抵达之前，穿过“萨米的意志”守着的原初之地。</p><small>疆域参考：森空岛 @terminator7211、@陈谈</small>'}</div><div class="lo-cls">${CKS.map(c=>`<section class="${c}"><h4><b>${CLS[c].n}</b><small>${CLS[c].d}</small></h4><div>${KEYS.filter(k=>OPS[k].cls===c).map(k=>`<button data-k="${k}" aria-label="${OPS[k].cn}，${OPS[k].job}"><img alt="" src="${url('p/'+OPS[k].id)}"><i></i><b${OPS[k].cn.length>4?' class="ln"':''}>${OPS[k].job}<small>${OPS[k].cn}</small></b></button>`).join('')}</div></section>`).join('')}</div><aside class="lo-r"><div class="who"></div><div class="lo-md"></div></aside><div class="mtb f-mb"><button class="wide" data-rb>${ico('swap')}<span>规则模块</span><b></b></button><button class="wide" data-mb>${ico('star')}<span>学识商店</span><b></b></button></div></div>`),MD=$('.lo-md',h);
 // 单人阵容单独记忆。联机选角和电脑补位不能覆盖上次自选的三人。
 let slot27=0;
 const manual27=()=>!crew&&PF.all,team27=()=>[PF.k,...mates];
 const valid27=t=>Array.isArray(t)&&t.length===3&&new Set(t).size===3&&t.every(k=>KEYS.includes(k)&&opOpen(k));
 const remember27=()=>{if(manual27())PF.party27=team27();pfSave()};
 const restore27=()=>{
  slot27=0;
  if(!manual27())return;
  if(valid27(PF.party27))[PF.k,...mates]=PF.party27;
  else{
   if(!opOpen(PF.k))PF.k='mlyss';
   if(!valid27(team27()))mates=fillOf([PF.k]);
   remember27()
  }
 };
 restore27();
 const pick27=k=>{
  if(!manual27()){PF.k=k;pfSave();return}
  const team=team27(),other=team.indexOf(k);
  if(other>=0)team[other]=team[slot27];
  team[slot27]=k;[PF.k,...mates]=team;remember27()
 };
 const positions27=['队长','队员二','队员三'];
 const inR=()=>NET&&NET.room,mineK=()=>inR()&&NET.me?NET.me.k:manual27()?team27()[slot27]:PF.k,mineL=()=>lookOk(mineK(),inR()&&NET.me?NET.me.lk:PF.lk[mineK()]);let WD=false,man=null;
 /* 选中的干员站在船边，换样子当场看得见 */
 const stand=id=>{
  fitShip22(WD);
  const q=g.map.cells[g.map.start],s=1.12*Math.max(1,Math.min(3.8,20/cam.k));
  const pose={x:cx(q)-(cam.k<30?0:.16)+.27*s,y:cy(q)-.5*Math.min(s,1.6)+.05*s,z:hOf(q)+.01+.56*s,k:port()?.6:vh>520?.47:.44};
  if(g.isJY)Object.assign(pose,{x:cx(q),y:cy(q)+.53,z:hOf(q)+.12,k:port()?.64:.57});
  if(man&&!man.dead&&man.id===id){Object.assign(man,pose);return}
  map2.act?.forEach(a=>a.dead||a.kill());
  const actor=man=new Actor(id,pose);actor.shy=()=>0;map2.act=[actor];actor.ready.then(()=>{if(!actor.dead)actor.start()})
 };
 h.fit22=()=>{if(man&&!man.dead&&G===g)stand(man.id)};
 const paint=()=>{$('[data-title15]',h).hidden=WD||!!NET&&!crew;h.classList.toggle('inr',!!inR());const k=mineK(),lk=mineL(),d=dress(k,lk,inR()?.hard??PF.hard),w=GEAR[d.wp],K_=weaponKind9(w),S=SUBS[d.sub],R=inR();if(!crew&&!manual27()&&!R&&mates.some(m=>m===k||OPS[m].id===lk||!opOpen(m)))mates=fillOf([k]);stand(d.id);
  $$('.lo-cls button',h).forEach(b=>{const n=b.dataset.k,by=R?R.seats.findIndex(s=>s&&s.k===n):-1;b.className=n===k?'me':R?by>=0?'mte':'':!crew&&team27().includes(n)?'mte':'';b.disabled=!!(R&&by>=0&&n!==k);b.classList.toggle('f-lo',!opOpen(n));const e=dress(n,n===k?lk:R?null:lookOk(n,PF.lk[n]));if(b.dataset.i!==e.id){b.dataset.i=e.id;$('img',b).src=url('p/'+e.id);const t=$('b',b);t.className=e.job.length>4?'ln':'';t.innerHTML=`${e.job}<small>${e.cn}</small>`;b.title=`${e.job} · ${e.sk} / ${e.ps} · ${e.cn}外观`;b.setAttribute('aria-label',b.title)}$('i',b).textContent=!opOpen(n)?'未解锁':manual27()?positions27[team27().indexOf(n)]||'':n===k?'你':R?by>=0?R.seats[by].nick:'':!crew&&mates.includes(n)?'队友':''});
  h.classList.toggle('wd',WD);if(WD)wardH(k,lk,d);else{const pv={d,plus:d.sub==='wander'?{wander9:1}:{}};$('.who',h).innerHTML=`<h2>${S.n}<small class="q-jt ${d.cls}">${CLS[d.cls].n} · ${d.sub==='wander'?'六维均衡':AT[d.main]}</small></h2><button class="lo-wd" data-w>${HANG}<span><b>幻化 · ${d.cn}　›</b><small>${lk?`推荐 · ${OPS[k].cn}　衣柜内可恢复`:"推荐形象　换肤不改变职业能力"}</small></span></button><div class="at">${stats10.map(a=>{const v=statVal24(d,a,true);return `<div class="${a===K_.at?'mn':''}" title="${ATD[a]}"><small>${statIcon10(a)}${AT[a]}</small><span><u style="width:${v}%"></u></span><b>${v}</b></div>`}).join('')}</div><div class="wpn"><q class="${gearClass12(w)}">${gi(d.wp)}</q><span><b>${gradeTag12(w)} ${w.n}</b><small>${wT(d.wp,pv,true)}</small></span></div>${d.sub==='wander'?`<h5>流浪者的行囊</h5><p><b>理智上限 ${d.sanity12}</b>六项属性均为 ${d.str}，运气 ${d.luk}。没有职业技能、被动或专精加成。</p><p><b>靠武器作战</b>先用行杖防身，再看队伍缺什么。换弓可远攻，换乐器能支援，招式跟着武器走。</p>`:`<h5>职业能力</h5><p><b>${d.sk}</b>${PF.off.includes('operative9')?'已关闭职业主动技能':`技力 ${skillCost24(d,true)} · ${skillText17(d,true,true)}`}</p><p><b>${d.ps}</b>被动 · ${passiveText24(d,true)}</p><h5>战斗与旅途特性</h5><p><b>${S.p[0]}</b>${traitText24(d,true)}</p><p><b>${S.q[0]}</b>${S.q[1]}</p><h5>${CLS[d.cls].n}职阶加成</h5><p>${classText17(d,true,true)}</p>`}<h5>初始武器招式</h5>${weaponList9(d.wp,d,true)}`;$('[data-w]',h).onclick=()=>{Snd.boot();sfx('click');WD=true;paint();$('.who',h).scrollTop=box.scrollTop=0}}
  $('.ti [data-drill]',h)?.remove();MD.className='lo-md ha-2';crew?crewH():soloH()};
 /* 衣柜 */
 const wear=id=>{const k=mineK();sfx('equip');if(id)PF.lk[k]=id;else delete PF.lk[k];pfSave();if(inR()){NET.k.send('set',{k,lk:id||''},1).then(r=>{if(r.err)toast(r.err,1500)});return}paint()};
 const wardH=(k,lk,d)=>{
  const pane=$('.who',h),id=lk||OPS[k].id;
  if(pane.dataset.wd===k&&$('.wd-g',pane)){pane.select22(id);return}
  pane.dataset.wd=k;
  const flat=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[\s’'·._#@/-]+/g,'');
  const list=looksOf(k).map(i=>{
   const a=skins22.get(i),name=LOOKN[i],skin=a?.costume||false;
   const label=skin?a.title||a.group:'默认服装';
   return {i,skin,name,label,text:flat([name,a?.en,label,a?.group,a?.key].join(' '))}
  });
  let page=0,filter='all',chosen=id,rows=list;
  const limit=36;
  pane.innerHTML=`<div class="ward22">
   <div class="wardTop22"><img alt=""><div><small>${OPS[k].job} · 幻化衣柜</small><strong></strong></div><button type="button" data-reset22>职业推荐</button></div>
   <div class="search22"><input type="search" autocomplete="off" maxlength="50" aria-label="搜索干员、时装或系列" placeholder="搜索干员名、英文名或时装系列"><button type="button" aria-label="清空搜索" data-clear22>×</button></div>
   <div class="filters22"><button data-tab22="all">全部</button><button data-tab22="base">默认</button><button data-tab22="skin">时装</button><span aria-live="polite"></span></div>
   <div class="shelf22"><div class="wd-g"></div></div>
   <div class="foot22"><button data-prev22 aria-label="上一页">‹</button><span></span><button data-next22 aria-label="下一页">›</button><button class="go" data-w>确认形象</button></div>
  </div>`;
  const get=s=>$(s,pane),grid=get('.wd-g'),input=get('input'),shelf=get('.shelf22');
  pane.select22=i=>{
   chosen=i;const a=skins22.get(i);
   get('.wardTop22 img').src=url('v/'+i);
   get('.wardTop22 strong').textContent=LOOKN[i]+(a?.costume?' · '+(a.title||a.group):'');
   get('[data-reset22]').disabled=i===OPS[k].id;
   for(const b of $$('[data-l]',grid)){const on=b.dataset.l===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  };
  const draw=()=>{
   const pages=Math.max(1,Math.ceil(rows.length/limit));
   page=Math.min(Math.max(0,page),pages-1);
   get('[data-prev22]').disabled=page===0;get('[data-next22]').disabled=page+1===pages;
   get('.foot22 span').textContent=(page+1)+' / '+pages;
   get('.filters22 span').textContent=rows.length+' 套';
   for(const b of $$('[data-tab22]',pane))b.setAttribute('aria-pressed',b.dataset.tab22===filter);
   grid.innerHTML=rows.slice(page*limit,(page+1)*limit).map(v=>`<button type="button" data-l="${v.i}" title="${esc(v.name+' · '+v.label)}"><img alt="" loading="lazy" src="${url('v/'+v.i)}"><b>${esc(v.name)}</b><small>${esc(v.label)}</small></button>`).join('')||'<p class="empty22">没有找到，试试干员名或时装系列。</p>';
   shelf.scrollTop=0;pane.select22(chosen)
  };
  const search=()=>{
   const words=input.value.trim().split(/\s+/).map(flat).filter(Boolean);page=0;
   rows=list.filter(v=>(filter==='all'||(filter==='skin')===v.skin)&&words.every(w=>v.text.includes(w)));
   get('[data-clear22]').hidden=!input.value;draw()
  };
  grid.onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;Snd.boot();input.blur();wear(b.dataset.l===OPS[k].id?null:b.dataset.l)};
  input.oninput=search;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)input.blur()};
  get('[data-clear22]').onclick=()=>{input.value='';search();input.focus()};
  for(const b of $$('[data-tab22]',pane))b.onclick=()=>{filter=b.dataset.tab22;search()};
  get('[data-reset22]').onclick=()=>{input.value='';filter='all';search();wear(null)};
  get('[data-prev22]').onclick=()=>{page--;draw()};get('[data-next22]').onclick=()=>{page++;draw()};
  get('[data-w]').onclick=()=>{sfx('click');WD=false;delete pane.dataset.wd;delete pane.select22;paint();pane.scrollTop=box.scrollTop=0};
  get('[data-clear22]').hidden=true;page=Math.floor(list.findIndex(v=>v.i===chosen)/limit);
  draw();pane.scrollTop=0;const active=get('.wd-g .on');if(active)shelf.scrollTop=Math.max(0,active.offsetTop-10)
 };
 /* 联机的整备页只修改本人的职业或形象。离开整备不会离队。 */
 const toHall=()=>{if(!HL.busy){sfx('click');lobby('hall151')}};
 $('[data-title15]',h).onclick=WorkshopPlay.choosing?()=>WorkshopPlay.finish(null):crew?toHall:()=>{if(!HL.busy&&!NET){sfx('click');lobby()}};
 const crewH=()=>{
  const k=mineK(),d=dress(k,mineL(),inR()?.hard??PF.hard);
  MD.innerHTML=`<header class="ha-b"><button data-bk aria-label="返回联机大厅">‹</button><b>联机大厅</b></header>
   <div class="crewChoice151">${av({k,d})}<span><b>${d.job} · ${d.cn}</b><small>${NET?'队员变更将同步至房间':'加入小队后仍可更换'}</small></span></div>
   <div class="lo-go"><button class="go" data-crew-ok>返回联机大厅</button></div>`;
  $('[data-bk]',MD).onclick=$('[data-crew-ok]',MD).onclick=toHall
 };
 const soloH=()=>{
  const team=team27(),ls=looksFor(team,team.map(k=>PF.lk[k]));
  const slots=PF.all?`<div class="lo-tm party27" role="group" aria-label="选择要替换的位置">${team.map((k,i)=>{
   const name=dress(k,ls[i]).cn;
   return `<button data-slot27="${i}" aria-pressed="${slot27===i}" aria-label="${positions27[i]} · ${name}，点击换人">${av({k,lk:ls[i]})}<b><u>${positions27[i]}</u><small>${name}</small></b></button>`
  }).join('')}</div>`:`<div class="lo-tm">${mates.map((k,i)=>`<span>${av({k,lk:ls[i+1]})}<b><u${dress(k,ls[i+1]).cn.length>4?' class="ln"':''}>${OPS[k].job}</u><small>${dress(k,ls[i+1]).cn}</small></b></span>`).join('')}<button data-r>随机更换</button></div>`;
  MD.innerHTML=`<header class="ha-b"><button data-bk aria-label="返回选择地图">‹</button><b>${WorkshopPlay.choosing?'工坊编队 · '+esc(WorkshopPlay.choosing.title):'单人远征 · '+(PF.map==='jieyuan'?'闭园镇抚':'北线失联')}</b>${PF.all?'<small class="hint27">先点位置，再选干员</small>':''}</header>${old?`<button class="wide cont" data-o>${av(old.team[0])}<span>${old.battle3?'继续终局战斗':old.sx?.den9?'继续地牢整备':'继续上次远征'}<small>${old.un?.includes('map_jieyuan')?'界园':'泰拉'} · 第 ${old.day} 天 · ${old.team.map(m=>dress(m.k,lookOk(m.k,m.lk)).cn).join('、')}</small></span></button>`:''}${segH(PF.hard)}${slots}<div class="partyTools27"><button class="lo-ck" data-c aria-pressed="${PF.all}"><i></i>单人操控全队三名干员</button>${PF.all?'<button data-r title="保留队长，随机更换另两人">随机队友</button>':''}</div><div class="lo-go"><button class="go" data-g>${old?'开启新远征':'启程'}</button></div>`;
  $$('[data-slot27]',MD).forEach(b=>b.onclick=()=>{
   sfx('pick');slot27=+b.dataset.slot27;paint();$('.who',h).scrollTop=0;
   $('.lo-cls button.me',h)?.scrollIntoView({block:'nearest',inline:'nearest'})
  });
  if(WorkshopPlay.choosing){
   const cfg=WorkshopPlay.choosing;
   $('[data-g]',MD).textContent=cfg.network?'确认席位':'开始远征';
   if(cfg.network){$('[data-c]',MD).hidden=true;if(cfg.limit>3){$('.lo-tm',MD).hidden=true;$('[data-g]',MD).textContent='确认我的席位'}if(!cfg.host){$('.lo-tm',MD).hidden=true;$$('[data-d]',MD).forEach(b=>b.disabled=true)}}
   if(!PF.all)$$('.lo-tm>span',MD).forEach((b,i)=>{b.classList.add('ws-slot');b.setAttribute('title','点选后切换干员或幻化');b.onclick=()=>{[PF.k,mates[i]]=[mates[i],PF.k];paint()}})
  }
  $$('[data-d]',MD).forEach(b=>b.onclick=()=>{sfx('pick');PF.hard=+b.dataset.d;pfSave();paint()});$('[data-r]',MD).onclick=()=>{sfx('pick');const o=mates.join();for(let i=0;i<9&&mates.join()===o;i++)mates=fillOf([PF.k]);remember27();paint()};$('[data-c]',MD).onclick=()=>{sfx('pick');PF.all=!PF.all;restore27();pfSave();paint()};$('[data-g]',MD).onclick=()=>{if(HL.busy||NET)return;Snd.boot();if(WorkshopPlay.choosing){const team=[PF.k,...mates];return WorkshopPlay.finish({team,looks:looksFor(team,team.map(k=>PF.lk[k])),all:PF.all,hard:PF.hard})}const active=load(),start=()=>{sfx('start');drop();begin()};if(active)Desk15.replaceSave(active,start,back);else start()};$('[data-bk]',MD).onclick=()=>{if(WorkshopPlay.choosing)return WorkshopPlay.finish(null);if(NET||HL.busy)return;sfx('click');lobby('map')};
  const o=$('[data-o]',MD);if(o)o.onclick=()=>{const current=load();if(!current){lobby('solo');return}Snd.boot();sfx('start');begin(0,current)}};
 const back=()=>{RQ='';open(h);box.classList.add('lobby');$('[data-mb] b',h).textContent=meta.p+' 点';$('[data-rb] b',h).textContent=PF.off.length?`停用 ${PF.off.length} 项`:'全部启用';if(!opOpen(PF.k))PF.k='mlyss';if(NET)NET.paint=paint;paint()};
 $$('.lo-cls button',h).forEach(b=>b.onclick=()=>{Snd.boot();if(!opOpen(b.dataset.k)){sfx('error',.6);const M=META.find(m=>m.k==='o_'+b.dataset.k);const z=metaGoal(M);toast(`${OPS[b.dataset.k].job} · ${z.ready?'':z.label+' '+z.n+'/'+z.need+' · '}学识商店 ${M.c} 点`,2400);return}sfx('click');pick27(b.dataset.k);if(inR()){NET.k.send('set',{k:PF.k,lk:PF.lk[PF.k]||''},1).then(r=>{if(r.err)toast(r.err,1500)});return}paint();$('.who',h).scrollTop=0});$('[data-mb]',h).onclick=()=>{Snd.boot();sfx('click');metaBox(back)};$('[data-rb]',h).onclick=()=>{Snd.boot();sfx('click');ruleBox(back)};back()}
/* 联机大厅：代号、开房、房间码、公开招募。名单每 5 秒自己刷新，只在看得见大厅的时候刷 */
const HL={r:null,c:'',t:0,busy:false,L:null},noSrv=()=>location.protocol==='file:'?'请运行联机包中的「泰拉远征-开房.bat」，在自动打开的网页建房。加入小队请打开房主分享的地址。':'联机服务无响应，请稍后重试',fillAlt=()=>KEYS.filter(k=>k!==PF.k&&opOpen(k)).sort((a,b)=>(OPS[a].cls===OPS[PF.k].cls?0:1)-(OPS[b].cls===OPS[PF.k].cls?0:1));
const nickH=()=>`<label class="ha-i"><small>代号</small><input maxlength="8" placeholder="博士" value="${esc(ls_.get(NK)||'')}" autocomplete="off" spellcheck="false" aria-label="指挥代号" data-nk></label>`,codeH=c=>`<label class="ha-i"><small>房间码</small><input maxlength="5" placeholder="5 位" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="房间码" data-cd value="${esc(c)}"></label>`;
function hallOn(h,done){
 const nk=$('[data-nk]',h),cd=$('[data-cd]',h),nw=$('[data-new]',h),six=$('[data-six]',h),rf=$('[data-rf]',h),go=async(path,o)=>{if(HL.busy||NET||!h.isConnected)return;HL.busy=true;h.setAttribute('aria-busy','true');Snd.boot();const v=nk.value.trim();ls_.set(NK,v);const L=new Link(o.size===6||isSix29(o.code)?SIX29:SRV),r=await L.api(path,{nick:v||'博士',k:PF.k,lk:PF.lk[PF.k]||'',ver:VER,...o});HL.busy=false;h.removeAttribute('aria-busy');if(r.err){sfx('error',.7);toast(r.net?noSrv():r.err,2600);hallPoll();return}HL.c='';sfx(path==='new'?'confirm':'joinRoom');done(L,r)};
 const jn=()=>{const c=cd.value.trim().toUpperCase();if(!/^[2-9A-Z]{5}$/.test(c)){toast('请输入 5 位字母或数字房间码',1500);return}sfx('click');go('join',{code:c,alt:fillAlt()})};
 nk.oninput=()=>ls_.set(NK,nk.value.trim());cd.oninput=()=>{HL.c=cd.value.trim().toUpperCase();cd.value=HL.c};$('[data-in]',h).onclick=jn;cd.onkeydown=e=>{if(e.key==='Enter')jn()};if(nw)nw.onclick=()=>{sfx('click');go('new',{hard:PF.hard,pub:true})};if(six)six.onclick=()=>{sfx('click');go('new',{hard:PF.hard,pub:true,size:6})};if(rf)rf.onclick=()=>{sfx('click',.5);hallPoll()};
 const D=$('[data-ls]',h);if(D){D.onclick=e=>{const b=e.target.closest('[data-c]');if(!b||b.disabled)return;sfx('click');go('join',{code:b.dataset.c,alt:fillAlt()})};hallDraw()}}
/* 名单没变就不重画，免得正要点的那一行被换掉。上半是能加入的，下半是已经在打的，各画各的 */
function hallDraw(){
 const D=$('[data-ls]',box),C=$('[data-ct]',box),r=HL.r;if(!D)return;
 const ok=r&&!r.err,l=ok?r.rooms.filter(o=>o.ver===VER):[],n=ok?r.rooms.length-l.length:0,run=ok&&Array.isArray(r.live)?r.live:[],more=ok&&Crowd16.n>1?Crowd16.n-1:0;
 const t=!r?'<p class="no_">正在检索联机房间……</p>':r.err?`<p class="no_">${noSrv()}</p>`:(l.map(o=>`<button data-c="${esc(o.code)}">${o.ks.slice(0,3).filter(k=>OPS[k]).map(av).join('')}<span><b>${esc(o.host)}的小队</b><small>${o.n}/${isSix29(o.code)?6:3} 人 · ${DIFF[o.hard]?DIFF[o.hard].n:''}</small></span><em>加入</em></button>`).join('')||`<p class="no_">暂无公开招募的小队。${more?`现在还有 ${more} 人在玩，创建房间后，他们可在此处加入。`:'创建房间后，其他玩家可在此处加入。'}</p>`)+(n?`<p class="no_">另有 ${n} 支小队的客户端版本不一致</p>`:'');
 const gone=m=>m<1?'刚刚启程':m<60?`已出发 ${m} 分钟`:`已出发 ${m/60|0} 小时${m%60?` ${m%60} 分`:''}`;
 const u=run.length?`<h5 class="run16">正在远征<i>${run.length} 支小队</i></h5>`+run.map(o=>`<div class="live16" title="${o.who.map(s=>esc(s.nick)).join('、')}">${o.who.slice(0,3).filter(s=>OPS[s.k]).map(s=>av(s.k)).join('')}<span><b>${o.who.length>3?o.who.length+' 人 · ':''}${o.who.map(s=>esc(s.nick)).join('、')}</b><small>${DIFF[o.hard]?DIFF[o.hard].n+' · ':''}${gone(o.t|0)}</small></span><em>进行中</em></div>`).join(''):'';
 if(!D.firstChild)D.append(document.createElement('div'),document.createElement('div'));
 [t,u].forEach((v,i)=>{const e=D.children[i];if(e._t!==v){e._t=v;e.innerHTML=v}});
 if(C){C.textContent=!r?'':r.err?'未连接':l.length?`${l.length} 支小队招募中`:'可创建房间';C.className=l.length?'on':''}
}
async function hallPoll(){
 HL.L=HL.L||new Link(SRV);HL.six=HL.six||new Link(SIX29);
 const stamp=HL.request29=(HL.request29||0)+1;
 const ok=o=>o&&!o.err&&Array.isArray(o.rooms);
 let a,b;
 const update=()=>{
  if(stamp!==HL.request29||NET)return;
  const sources=[a,b].filter(ok);
  HL.r=sources.length?{rooms:sources.flatMap(r=>r.rooms),live:sources.flatMap(r=>r.live||[])}:a&&b?{err:1}:null;
  hallDraw()
 };
 await Promise.all([HL.L.api('rooms').then(r=>{a=r;if(r.n===undefined)Crowd16.open();else Crowd16.set(r.n);update()}),HL.six.api('rooms').then(r=>{b=r;update()})])
}
function hallGo(h){clearInterval(HL.t);const f=()=>{if(!h.isConnected||NET||!document.body.classList.contains('lob-on')){clearInterval(HL.t);return}if(!document.hidden&&$('[data-ls]',h))hallPoll()};HL.t=setInterval(f,5000);f()}
/* 邀请也走独立大厅，以免出现两套入队处理。 */
function netBox(back,code=''){RQ=code;lobby('party')}
function prep(m){switchBoard15();m.cells.forEach(q=>{q.x0=q.x?.station?'halt':q.x&&q.x.t;if(q.x)q.outland=0;q.vis=0})}
/* 存档：每次轮到你时存一份，关掉网页也能接着玩 */
const SV='terra-expedition-10-focus',MF=['bag','booted','pipe','dead','hid','ntl','boost','k','lk','hp','san','coin','pk','ail','al','cell','prev','eq','stk','tal','plus','dmg','kills','tank','healed','downs','lv','xp','two'],GF=['journey','ca','kr','sch','line','souls','lore','scg','off','day','half','lap','tn','hope','hopeN','rot','had','den','quests','wins','boat','tents','wx','un','ln','mq','sx','hard'];
/* 学识商店只在大厅开放，联机地图采用房主在启程时的解锁列表。 */
function metaBox(back){
 metaRefresh();let tab='op';
 const h=el(`<div class="card mt f-mt lore9"><header><h3>学识商店</h3><b class="mp"></b><button class="x" aria-label="关闭">×</button></header>
 <p class="hint">基础学识：地牢宝箱 +1，海蚀洞和灾厄首领 +2，陆地祸源 +3，结算另有奖励。新局按累计学识乘难度倍率后向下取整（初探 ×1，远征 ×1.25，绝境 ×1.5）。挑战进度独立保存。兑换从下次启程生效，联机地图由房主决定。</p>
 <nav class="tabs" role="tablist"></nav><div class="mts"></div>${TEST?'<button class="lo-ck f-dev" data-dev><i></i>开发 · 全解锁</button>':''}</div>`);
 const paint=()=>{
  const cn=g=>{const l=META.filter(m=>m.g===g),free=g==='op'?OPEN.length:0;return `${l.filter(m=>metaHas(m.k)).length+free}/${l.length+free}`};
  $('.mp',h).textContent=`${meta.p} 学识`;
  $('.tabs',h).innerHTML=Object.keys(METAG).map(g=>`<button role="tab" aria-selected="${g===tab}" class="${g===tab?'on':''}" data-t="${g}">${METAG[g]}<i>${cn(g)}</i></button>`).join('');
  const list=$('.mts',h);
  list.innerHTML=META.filter(m=>m.g===tab).map(m=>{
   const on=metaHas(m.k),st=m.g==='start',no=on&&meta.no.includes(m.k),{ready,label,n,need}=metaGoal(m);
   const pi=m.op?`<img alt="" src="${url('v/'+OPS[m.op].id)}">`:m.al?`<img alt="" src="${m3('al_'+m.al,64,64)}">`:m.wp?gi(m.wp):'';
   const cost=on?no?'已停用':st?'已启用':'已解锁':!ready?`未达成 · ${m.c} 点`:meta.p<m.c?`需 ${m.c} 点`:`兑换 · ${m.c} 点`;
   const pg=!on&&label?`<small class="progress9 ${ready?'done':''}">${label} ${ready?'✓':n+'/'+need}</small>`:'';
   return `<button data-k="${m.k}" class="${on?no?'f-of':'on':''}${pi?' f-pc':''}" ${(on?!st:!ready||meta.p<m.c)?'disabled':''}>${pi}<b>${m.wp?gradeTag12(GEAR[m.wp])+' ':''}${m.n}</b><small>${m.k==='leg1'?'解锁 4 件红色神话武器，加入最高阶掉落池。':m.d}</small>${pg}<em>${cost}</em></button>`
  }).join('');
  $$('[data-t]',h).forEach(b=>b.onclick=()=>{sfx('click',.6);tab=b.dataset.t;paint();list.scrollTop=0});
  const D=$('[data-dev]',h);if(D){D.setAttribute('aria-pressed',meta.dev);D.onclick=()=>{meta.dev=!meta.dev;metaSave();sfx('click');paint()}};
  $$('[data-k]',list).forEach(b=>b.onclick=()=>{
    const m=META.find(m=>m.k===b.dataset.k),had=metaHas(m.k);
    sfx(metaTrade(m)?had?'click':'buy':'error');paint()
  })
 };
 $('.x',h).onclick=()=>{sfx('click');back()};paint();box.classList.remove('lobby');open(h)
}
/* 规则模块：rule.js 里每一块机制一个开关，关掉就退回简化规则，下一局生效 */
function ruleBox(back){const h=el('<div class="card mt f-mt f-ru"><header><h3>规则模块</h3><b class="mp"></b><button class="x" aria-label="关闭">×</button></header><p class="hint">每项机制均可独立启停，停用后退回简化规则。改动于下一次启程时生效，进行中的远征不受影响；联机时以队长的设定为准。</p><div class="f-rg"></div><div class="bs"><button class="lv" data-n>全部停用</button><button class="go" data-y>全部启用</button></div></div>'),ks=Object.keys(RULE).filter(k=>RULE[k].on),gs=[...new Set(ks.map(k=>RULE[k].g))],paint=()=>{$('.mp',h).textContent=`已启用 ${ks.length-PF.off.length}/${ks.length}`;$('.f-rg',h).innerHTML=gs.map(g=>`<section><h4>${g}</h4>${ks.filter(k=>RULE[k].g===g).map(k=>`<button class="lo-ck" data-k="${k}" aria-pressed="${!PF.off.includes(k)}"><i></i><span>${RULE[k].n}<small>${k==='scourge'?scourgeHelp('独立命名首领盘踞一方',false):RULE[k].d}</small></span></button>`).join('')}</section>`).join('');$$('[data-k]',h).forEach(b=>b.onclick=()=>{const i=PF.off.indexOf(b.dataset.k);sfx('pick',.6);if(i<0)PF.off.push(b.dataset.k);else PF.off.splice(i,1);pfSave();paint()})};$('[data-y]',h).onclick=()=>{sfx('click');PF.off=[];pfSave();paint()};$('[data-n]',h).onclick=()=>{sfx('click');PF.off=[...ks];pfSave();paint()};$('.x',h).onclick=()=>{sfx('click');back()};paint();box.classList.remove('lobby');open(h)}
function save(){if(!G||G.wsClient||G.wsEditor||G.mapId==='workshop'||G.practice||G._netRun15&&!Archive15.slotFree(G,load()))return false;if(TEST&&!window.keep)return;try{const g=G,o={s:g.seed,ver:VER,all:ALL,pilot17:g.bots17.filter(m=>m.human).map(m=>m.i),netRun15:g._netRun15||undefined,extra29:g.extra29||undefined,r:g.R.get(),cur:g.cur?g.cur.i:0,...Object.fromEntries(GF.map(k=>[k,g[k]])),team:g.team.map(m=>{const v=Object.fromEntries(MF.map(k=>[k,m[k]]));return g.jy3?Object.assign(v,g.jyMemo3(m)):v}),merc:g.merc&&{n:g.merc.n,den:g.merc.den,m:{...g.merc.m,d:null,_s:null}},haunts:g.map.haunts,seen:g.map.cells.filter(q=>q.seen).map(q=>q.i),x:g.map.cells.filter(q=>q.x).map(q=>[q.i,q.x])};if(g._jyEntry3)o.battle3=g._jyEntry3;if(g.jy6&&typeof ScreenJY6!=='undefined')o.entry6=ScreenJY6.stamp(g);localStorage.setItem(SV,JSON.stringify(o));localStorage.setItem(SV+'-started','1');return true}catch(e){return false}}
// 单人终局存战前检查点及答卷。局内计时、随机数和召唤顺序由同一套规则还原。
function jyEntrySave3(g,{m,q,edge}){
 if(g._netRun15||g.practice||!g.jy3||q.i!==g.map.boss)return;
 g._jyEntry3??={cell:q.i,turn:m.i,edge,steps:[]};
 if(!save()){
  if(!TEST||window.keep)toast('未能写入终局存档，请检查存储空间。',2200);
  return
 }
 try{
  const saved=localStorage.getItem(SV),snapshot=JSON.parse(saved);
  g._jyTape3={snapshot,saved,at:0,muted:!!snapshot.battle3.steps.length}
 }catch(e){toast('未能读取终局存档，请检查存储权限。',2200)}
}
// 只更新本页最后写入的那一份战前快照。已有其他标签页写入时不覆盖。
function jyWrite3(tape){
 try{
  if(localStorage.getItem(SV)!==tape.saved)return '另一页已更新存档，本次没有覆盖。';
  const saved=JSON.stringify(tape.snapshot);
  localStorage.setItem(SV,saved);tape.saved=saved;
  return ''
 }catch(e){return '存储空间不足，终局保留上次已保存的指令。'}
}
async function jyAnswer3(g,n,d,next){
 const tape=g._jyTape3;
 if(!tape||!g.B?.boss)return next();
 const steps=tape.snapshot.battle3.steps,row=steps[tape.at],h=g.hash();
 if(row&&row[0]===d.m.i&&row[1]===n&&row[2]===h){
  tape.at++;
  if(tape.at===steps.length){tape.muted=false;await rebuild(g)}
  return row[3]
 }
 if(tape.muted){
  tape.muted=false;steps.length=tape.at;await rebuild(g);
  toast('终局进度校验不符，已回到最后确认的指令。',2400)
 }
 tape.waiting=n;
 let value;
 try{value=await next()}finally{tape.waiting=null}
 if(G!==g||!g._jyTape3)return value;
 steps.push([d.m.i,n,h,value]);tape.at++;
 const err=jyWrite3(tape);
 if(err&&!tape.warned){tape.warned=true;toast(err,2400)}
 return value
}
/* 旧版只读。遇到新规则下重复的头甲、被占用的副手或超出上限的藏品，按原顺序存入个人背包。 */
function load(){
  try{
    let o=JSON.parse(localStorage.getItem(SV)),migrate=false;
    let prior=false;
    if(!o&&!localStorage.getItem(SV+'-started')){
      let v;
      for(const key of ['terra-expedition-9-armory','terra-expedition-8-market','terra-expedition-7-personal','terra-expedition-6-expedition','terra-expedition-6-stow','terra-expedition-6-field','terra-expedition-5']){
        v=JSON.parse(localStorage.getItem(key));
        if(v||localStorage.getItem(key+'-started'))break;
      }
      // 第九版已采用 15 格日历和独立栏位，不能再次折算。
      prior=v?.ver!=='e579a6016d-6pempf';
      if(v&&['e579a6016d-6pempf','8fff13e370-6pempf','12c296b294-1s45d23'].includes(v.ver)){
        o={...v,ver:VER};
      }else if(v&&v.ver==='b26a8abc66-1s45d23'){
        o={...v,ver:VER};migrate=true;
      }else if(v&&['c26f191aa7','d94d7669b3','ee96e23716','7dac85ac80'].some(h=>v.ver===h+'-1s45d23')){
        o={...v,ver:VER,tents:v.tents||[],lap:0,mq:{ready:0,last:-1,...v.mq}};
        migrate=true;
        const h=(v.day-1)*2+v.half;
        // 不回退已结算的事件。未触发的坍缩节点按剩余时间放宽，已苏醒的灾厄保留。
        if(o.ca)o.ca.nx=h+Math.max(1,o.ca.nx-h)*PRESSURE_DAYS;
        const extra=o.un?.includes('wake')?1:0;
        for(const [,x] of o.x){
          if((x.t==='den'||x.t==='haunt'&&!x.up)&&x.at>o.day)
            x.at=(x.at-extra)*PRESSURE_DAYS+extra;
        }
      }
    }
    if(prior&&o)Object.assign(o,clockAt(((o.day-1)*2+o.half)*2+(o.lap||0)));
    if(['669267f733-6pempf','da153798c8-6pempf','4cbf555a0a-6pempf','99a9e80b3e-6pempf','c462116cab-6pempf','9bf803f028-6pempf','2400947219-6pempf','1ecd5c12c1-6pempf','aa36e365fd-6pempf','32d9967fec-6pempf','e5c85d454f-6pempf','4f160605bf-6pempf','1460b5dd20-6pempf','66ff33018b-6pempf','5cd09f3fe8-6pempf','ebfb42d5b2-6pempf','f643214ce4-6pempf','9042726be6-6pempf','bb516244ca-6pempf','23877ebb67-6pempf','b8b34fe14d-6pempf','d4a5cd37f0-6pempf','4612d1d412-6pempf','ae6ba39465-6pempf','fbb8bc7ace-6pempf','103329d437-6pempf','256a415054-6pempf','0f008fcc66-6pempf','00d4e4d5a6-6pempf','1d59df4062-6pempf','c7457b6bab-6pempf','aed322f12d-6pempf'].includes(o?.ver))o.ver=VER;
    if(!o||o.ver!==VER||!Array.isArray(o.tents)||migrate&&!Array.isArray(o.bag))return null;
    if(!o.team||!(o.team.length===3||o.team.length>3&&o.team.length<7&&o.un?.includes('six29'))||!o.team.every(m=>OPS[m.k]&&GEAR[m.eq.w]&&
      Array.isArray(m.eq.r)&&m.eq.r.every(g=>GEAR[g]?.k==='r')))return null;
    if(migrate){
      // 旧装备没有物主。按座位轮分，不改变已穿戴的装备或队员等级。
      const old=[0,25,70,130,220,350,510,720,1100];
      for(const m of o.team){
        m.bag=[];
        const i=m.lv-1;
        if(i<old.length-1)m.xp=LV[i]+Math.floor((m.xp-old[i])*(LV[i+1]-LV[i])/(old[i+1]-old[i]));
        else m.xp=Math.max(m.xp,LV[i]);
      }
      o.bag.forEach((g,i)=>{if(GEAR[g])o.team[i%3].bag.push(g)});
      delete o.bag;
    }
    if(!o.team.every(m=>Array.isArray(m.bag)&&m.bag.every(g=>GEAR[g])))return null;
    if(o.merc)o.merc.m.bag??=[];
    // 旧药按原基础价退回物主。未结算的委托改为发放同价的理智顶液。
    for(const m of [...o.team,...(o.merc?[o.merc.m]:[])]){
      // 旧档保留实际装备的成长层数，移除旧的目标和两种额外计数。
      delete m.aim;
      delete m._s;
      if(m.stk){delete m.stk.grow2;delete m.stk.grow6}
      delete m.mp;
      if(m.pk?.mp!=null){
        if(Number.isInteger(m.pk.mp)&&m.pk.mp>0)m.coin+=10*m.pk.mp;
        delete m.pk.mp;
      }
    }
    const fixRewards=jobs=>{
      for(const j of jobs||[])if(j.rw?.items)j.rw.items=j.rw.items.map(k=>k==='mp'?'tonic':k);
    };
    fixRewards(o.quests);
    for(const [,x] of o.x){
      if(x.goods)delete x.goods.mp;
      fixRewards(x.jobs);
    }
    // 旧鞋履现在占足部。重复的旧装备原样送回持有者背包，不改日历。
    if(!o.off?.includes('doll')){
      for(const m of [...o.team,...(o.merc?[o.merc.m]:[])]){
        const hard=new Set(),keep=[];
        let normal=0;
        for(const g of m.eq.r){
          const s=GEAR[g].sl;
          if(hard.has(s)||(s==='off'?grip9(GEAR[m.eq.w]):normal>=SLOTS)){
            m.bag.push(g);continue;
          }
          if(FIXED_SLOT.has(s))hard.add(s);
          if(s!=='off')normal++;
          keep.push(g);
        }
        if(keep.length!==m.eq.r.length)m._stowFix=true;
        m.eq.r=keep;
      }
    }
    return o;
  }catch(e){return null}
}
function drop(){
 try{
  localStorage.setItem(SV+'-started','1');
  localStorage.removeItem(SV);
 }catch(e){}
}
function restore(g,o){
 const forecast=g.wx,calendar=g.sch;
 g.R.set(o.r);if(o.un?.includes('six29'))g.extra29=Math.max(0,Math.min(3,o.extra29|0));
 for(const k of GF)g[k]=o[k];
 if(!g.un)g.un=[];
 g.lap=Number.isInteger(o.lap)&&o.lap>=0&&o.lap<ROUNDS_PER_HALF?o.lap:0;
 if(g.wx.length<forecast.length){
   g.wx=g.wx.concat(forecast.slice(g.wx.length));
   // 只补旧档日历之外的节点，不能把已关闭的夜市重新打开。
   const last={night:-1,fair:-1};
   for(const e of g.sch)last[e.k]=Math.max(last[e.k],e.at);
   g.sch=g.sch.concat(calendar.filter(e=>e.at>last[e.k]&&e.at>g.hx()))
     .sort((a,b)=>a.at-b.at||Number(a.k>b.k)-Number(a.k<b.k));
 }
 const usedCells=new Set();
 g.tents=(o.tents||[]).filter(t=>{
  if(!t||!Number.isInteger(t.cell)||!Number.isInteger(t.until)||
     !g.map.cells[t.cell]||g.map.cells[t.cell].sea||usedCells.has(t.cell)||
     t.until<=g.tn||t.until>g.tn+9)return false;
  usedCells.add(t.cell);
  return true;
 });
 g.merc=o.merc?{n:o.merc.n,den:o.sx?.den9?1:0,m:{...o.merc.m,d:OPS[o.merc.m.k].sub==='wander'?dress(o.merc.m.k,null,g.hard):OPS[o.merc.m.k]}}:null;g.from=o.cur;
 o.team.forEach((m,i)=>{
   const t=g.team[i];
   // 外观与名字以开局已检查过的组合为准，保留原存档的职业、装备和数值。
   Object.assign(t,m,{lk:t.lk,d:t.d,cn:t.cn});
   if(g.bot17(t))t.human=Array.isArray(o.pilot17)&&o.pilot17.includes(t.i);
   if(i!==o.cur&&t.two)t.two=0;
   t._s=null;
 });
 const C=g.map.cells;for(const q of C){q.x=null;q.seen=false}for(const i of o.seen)C[i].seen=true;for(const [i,x] of o.x){fitTrapRoom(x);C[i].x=x}g.map.haunts=o.haunts;g.map.balls=C.filter(q=>q.x?.t==='ball').map(q=>q.i);g.watchIds9=C.filter(q=>q.x?.t==='watch9').map(q=>q.i);g.map.caves=C.filter(q=>q.x?.cave).map(q=>q.i);g.map.docks=C.filter(q=>q.x?.wharf).map(q=>q.i);g.map.islands=C.filter(q=>q.x?.island).map(q=>q.i);g.map.supplies=C.filter(q=>q.x?.supply).map(q=>q.i);if(!g.isJY&&g.mq.s===MQ.findIndex(q=>q.id==='north')&&!g.mq.finds11)g.mq.earlyGate11=1;
 if(g.jy3){
  g.jyBind3();
  const p=o.battle3;
  if(p&&p.turn===o.cur&&p.cell===g.map.boss&&C[p.cell].x?.t==='boss'&&g.sx.jy.finale.route&&
     [-1,0,1].includes(p.edge)&&Array.isArray(p.steps))g._jyEntry3=p
 }
 if(g.mq.earlyGate11||g.mq.s===g.story.findIndex(q=>q.id==='boss'))g.gate();for(const i of g.map.dens)if(!C[i].x)C[i].x0=null;
 for(const t of [...g.team,...(g.merc?[g.merc.m]:[])])if(t._stowFix||t.hp>g.maxhp(t)||t.san>g.st(t,'san')){
   delete t._stowFix;
   t._s=null;
   t.hp=Math.min(g.maxhp(t),t.hp);
   t.san=Math.min(g.st(t,'san'),t.san);
 }
 if(!g.isJY)resumeStory11(g);g.rememberGoals();
}
/* 只给新开的远征记号。读取单人存档或重返房间都沿用原局记号。 */
// 新局由开局人选图。继续游戏和房间重放只信存档内的 un。
const mapFlags15=(list,id=PF.map)=>{
 const flags=list.filter(k=>k!=='map_jieyuan'&&k!=='jy_actors2'&&k!=='jy_ends3'&&k!=='jy_maze5'&&k!=='jy_liuer'&&k!=='jy_gates6'&&k!=='jy_tough7'&&k!=='jy_foe8');
 return id==='jieyuan'?[...flags,'map_jieyuan','jy_actors2','jy_ends3','jy_maze5','jy_liuer','jy_gates6','jy_tough7','jy_foe8']:flags
};
const mark16=(l,fresh=true)=>[...l,...(fresh?['aegir28','city29','ftkround']:[]),...['near16','thief16','relief17','crew17','vote17','supply20','support21','pyro22','comfort23','balance24','brew25','tale26','party27'].filter(k=>!l.includes(k))];
async function begin(seed,old,net,practice=false,ws=null){if(!fieldReady151())return;if(G?.jy6){ScreenJY6.close();FloorUI6.drop();GateAtlas6.clear()}if(G?.jyL)LiuLive.leave();Sweep16.go('run');Desk15.detach();hud.inert=false;clearInterval(HL.t);Underground.leave();if(!net&&!old&&mates.includes(PF.k))mates=fillOf([PF.k]);const team=net?net.team:old?old.team.map(m=>m.k):[PF.k,...mates],looks=looksFor(team,net?net.looks:old?old.team.map(m=>m.lk):team.map(k=>PF.lk[k]));if(!net){ME=0;ALL=old?!!old.all:PF.all}else ALL=false;document.body.classList.remove('lob-on');talkEnd();if(map2.act)map2.act.forEach(a=>a.dead||a.kill());if(map2.fight){for(const u of [...map2.fight.team,...map2.fight.foes])u.a&&!u.a.dead&&u.a.kill();for(const e of [...PINS]){PINS.delete(e);e.remove()}hud.classList.remove('fight');document.body.classList.remove('fight');hud.ord.innerHTML=''}setBar();TP=GB=null;document.body.classList.remove('town');box.className='';box.innerHTML='';G?.map.cells.forEach(unpin);jobs=[];if(ws){ME=ws.me<ws.cfg.limit?ws.me:0;ALL=ws.cfg.all}const Scenario=ws?WorkshopRules.Expedition:practice?Practice11:Game;if(practice)ALL=true;const g=new Scenario({workshop:ws,seed:old?old.s:seed||(Math.random()*1e9|0),team,looks,me:ME,all:ALL,hum:net?net.hum:undefined,host:net?.host,hard:net?net.hard:old?old.hard:PF.hard,un:net?net.un:old?old.un||[]:mapFlags15(mark16(metaUn(),!practice),practice?'terra':PF.map),off:net?net.off||[]:old?old.off||[]:PF.off.slice(),ui:{ev:async(n,d)=>{if(NET?.stop17)await NET.stop17.wait;if(G!==g)return new Promise(()=>{});
   if(ws){
    if(ws.fast&&n!=='over'){Underground.observe(n,d,true);return}
    if(n==='denSave9')return;
    if(n==='over')return ws.over(d.how);
    if(n==='wsChapter'){d.old.cells.forEach(unpin);prep(g.map);await rebuild(g);ws.refresh();return}
    if(n==='wsMap'){maskD=dirty=true;sync();return}
    ws.refresh()
   }
   if(g.jy5&&(n==='jyToss5'||n==='jyPurse5'||n==='over'))Chest5.collect(g);
   if(n==='jyEntry3'){if(!NET&&!ws)jyEntrySave3(g,d);return}
   if(n==='jyRest6'){
    if(!NET&&!ws&&(!g._netRun15||Archive15.slotFree(g,load()))&&!save()&&(!TEST||window.keep))toast('未能写入禁区断点，请检查设备存储空间。',2200);
    return
   }
   if(n==='jyLeave6'){delete g._jyEntry3;delete g._jyTape3}
   if(!NET&&g._jyTape3?.muted)return;
   if(!ws&&!g.practice)Report19.observe(g,n);
   // 同步用药由联机层统一刷新，避免升级演出等盖住当前整备窗口。
   if(g.using28&&NET)return;
   if(!ws&&!g.practice&&(g._loreDirty||g._lorePaid!==g.lore||n==='over'))syncLore(g,n==='over'?d.how:null);
   if(n==='denSave9'){if(!NET&&(!g._netRun15||Archive15.slotFree(g,load()))&&!save()&&(!TEST||window.keep))toast('地牢退出存档失败，请检查设备存储空间。',2400);return}
   if(NET){if(n==='over'){if(NET.stale){NET.fast=NET.stale=false;await rebuild(g)}}else if(NET.skip()){if(g.jy6)ScreenJY6.mark(n,d,true);Underground.observe(n,d,true);return}}Underground.observe(n,d);
   if(g.jy6&&(n==='start'||n==='denIn'))ScreenJY6.mark(n,d);
   if(g.isJY&&n==='jySkill')Snd.score15?.fight(map2.fight);
   if(g.isJY&&n==='denIn')Snd.score15?.land(5);
   if(g.jy5)Purse16.paint();
   if(!foldEvent(n,d)&&EV[n])await EV[n](d);
   if(g.jy5)Purse16.paint();
   if(g.jy6&&(n==='step'||n==='ride'))ScreenJY6.mark(n,d);
   if(g.isJY&&['turn','step','ride','denDone','denOut','jyCross6','jyLeave6'].includes(n))Snd.score15?.land();
   if(NET?.stop17)await NET.stop17.wait;if(G!==g)return new Promise(()=>{})},ask:async(n,d)=>{if(NET?.stop17)await NET.stop17.wait;if(G!==g)return new Promise(()=>{});if(NET&&n==='denNext'&&d.next==='reward9')return 'go';Underground.prompt(n,d);if(n==='combat'&&map2.fight===g.B)refresh();if(ws)return ws.ask(n,d);if(g.practice)return g.prompt(n,d);const guideStep=guide10.prompt(n,d);const v=await (NET?NET.ask(n,d):g._jyTape3?jyAnswer3(g,n,d,()=>ASK[n](d)):ASK[n](d));guide10.end(guideStep,v);return G!==g?new Promise(()=>{}):v}}});g._netRun15=!ws&&(!!net||old?.netRun15===true);G=g;if(ws){g.wsClient=ws;g.wsViewer=ws.me===ws.cfg.limit;ws.g=g}ScreenJY6.bind(g,old);pins.classList.toggle('pins16',!practice);REC.length=0;toastE.innerHTML='';WN=LT=null;if(old){if(old.netRun15)g.bots17=[];restore(g,old);syncLore(g)}if(g.jy5)Chest5.collect(g);prep(g.map);map2={act:[]};if(g.jy5&&(net||old))map2.loading5=true;resetComms();rmb.textContent=net?'小队':'退出';rmb.onclick=ws?ws.exit:net?netButton9:soloExit9;rmb.style.display='';hud.classList.toggle('net',!!net);boatAt=null;DY.length=0;day=dayTo=g.half?0:1;scene='map';maskD=dirty=lblD=true;hud.classList.add('live');box.classList.remove('lobby');if(ws){rmb.textContent='工坊';ws.attach()}if(g.practice)g.attach();
 map2.act=g.team.map(m=>{const [x,y,z]=spot(m);return new Actor(m.d.id,{x,y,z})});if(old||g.practice){top();cards();const t=homeAt(g.map.cells[g.team[0].cell]);Object.assign(cam,t);if(g.isJY)GardenLens4.mark(t)}else Object.assign(cam,{x:XM/2,y:YM/2,k:kMin(),tilt:tiltOf(kMin())});sync();await Promise.all(map2.act.map(a=>a.ready));await settle(10);Snd.bgm('map');for(const o of g.team){const id=skins22.get(o.d.id)?.battle||o.d.id;skel(id).catch(()=>{delete SK[id]})}if(G!==g)return;if(map2.loading5)delete map2.loading5;g.run(!!old).catch(e=>{if(G!==g)return;console.error(e);if(g.practice)g.failed();toast('运行异常：'+esc(e.message),6000)})}

const netButton9=rmb.onclick;
function jyPause3(g){
 const tape=g._jyTape3,B=g.B;
 const ready=()=>G===g&&g.B===B&&!NET&&!g.over&&g.asking17&&tape?.waiting==='combat'&&!tape.muted;
 if(!ready()){toast('请等到我方选择招式时再退出。',1900);return}
 const d=JY_DATA3.ends[B.final3.id];
 const h=el(`<div class="card n-bx"><header><h3>暂停终局 · ${d.stage}</h3><button class="x" aria-label="取消">×</button></header>
  <p class="hint">第 ${B.round} 回合　/　${g.asking17.cn} 待命</p>
  <p class="hint">已完成的行动和信物会保留。继续远征时从本次选招开始，尚未确认的招式不会执行。</p>
  <div class="bs"><button type="button" class="lv" data-return>继续战斗</button><button type="button" class="go" data-jy-save3>存档并退出</button></div></div>`);
 $('.x',h).onclick=$('[data-return]',h).onclick=close;
 $('[data-jy-save3]',h).onclick=()=>{
  if(!ready()||box.firstChild!==h)return;
  const err=jyWrite3(tape);
  if(err){toast(err,2600);return}
  syncLore(g);clearTargets();sfx('click');close();lobby()
 };
 sfx('click');open(h,1)
}
function soloExit9(){
 if(NET||box.className||!hud.classList.contains('live'))return;
 if(G?.B?.final3&&G._jyTape3)return jyPause3(G);
 // 仅部署和落点选择拥有可无损恢复的完整状态。不能在战斗或事件中写入半完成的行动。
 if(G.B||G.over||scene!=='map'||!(map2.plan||map2.rg?.dest&&G.journey)){
  toast('请回到行动部署或行军选格后再退出。',1900);return
 }
 const g=G,prev=load(),protectedSlot=g._netRun15&&!Archive15.slotFree(g,prev);
 const h=el(`<div class="card n-bx"><header><h3>${g._netRun15?'退出远征':'退出单人远征'}</h3><button class="x" aria-label="取消">×</button></header>
 <p class="hint">本次远征已获得 ${g.loreTotal27()} 点学识（×${g.loreRate27}）。学识与挑战会单独保存。</p>
 <p class="hint">${protectedSlot?'联机房间已解散，当前续玩进度只保留在本页。直接退出会保留原来的单人存档。':prev&&prev.s===g.seed?'行动部署、行军选格和离开地牢时会自动保存。直接退出将保留上次自动存档，之后的整备变更会丢失。':'未找到当前远征的自动存档。直接退出将丢失本局进度。'}</p>
 <div class="bs"><button class="lv" data-now>直接退出</button><button class="go" data-save>存档并退出</button></div></div>`);
 if(protectedSlot)$('[data-save]',h).hidden=true;
 const finish=write=>finishExit9(g,write);
 $('.x',h).onclick=close;$('[data-now]',h).onclick=()=>finish(false);$('[data-save]',h).onclick=()=>finish(true);
 sfx('click');open(h,1)
}
function finishExit9(g,write){
 if(G!==g||NET||g.B||g.over)return;
 syncLore(g);
 if(write&&g._netRun15&&!Archive15.slotFree(g,load())){toast('已有其他单人存档。可直接退出以保留原存档。',2600);return}
 if(write&&!save()){toast('存档失败，请检查设备存储空间后重试。',2600);return}
 sfx('click');close();lobby()
}
function denExit9(h,m,x,k){
 const g=G,p=g.sx.den9;
 if(g.wsClient||g.mapId==='workshop'||NET||!p||p.by!==m.i||p.k!==k||g.cur?.i!==p.turn||g.map.cells[p.at]?.x!==x||
    !m.human||m.dead||g.over||g.B)return;
 const pane=el(`<details class="den-save9"><summary>暂停远征 · 保存与退出</summary>
  <p class="hint">存档并退出后会回到此处，保留本次地牢进度。直接退出会回到上次存档。学识与挑战单独保存。</p>
  <div class="bs"><button type="button" class="lv" data-now>直接退出</button><button type="button" class="go" data-save>存档并退出</button></div></details>`,h);
 const finish=write=>{if(g.sx.den9===p&&box.firstChild===h&&box.className)finishExit9(g,write)};
 $('[data-now]',pane).onclick=()=>finish(false);$('[data-save]',pane).onclick=()=>finish(true)
}
/* 各种选择第一次出现时，凯尔希先说两句 */
{const f=ASK.combat;ASK.combat=async o=>{if(G.practice)return f.call(ASK,o);await tipOnce('combat');if(G.skc(o.m)>0&&o.t.sp>=G.skc(o.m))await tipOnce('skill');return f.call(ASK,o)}}
{const f=onFrame;let n=0;onFrame=t=>{f(t);if(!(++n%3))arrow_()}}

/* ---------- 操作 ---------- */
// 点到甲板也视作点到船格。只在本人的部署、行军界面启用，不干扰滚轮、标记和选取传送目标。
function boardTarget(px,py){
 if(!G?.boat||!map2.rg?.canBoard||map2.ping||box.className||cam.k<11)return null;
 const i=G.dock(map2.rg.m);if(i==null)return null;
 const q=G.map.cells[i],[x,y,s]=pr(cx(q),cy(q),.37);
 return ((px-x)/(.79*s))**2+((py-y)/(.53*s))**2<=1?q:null
}
/* 双击地块＝标记。会让角色动起来的单击先亮出路线，等一小会儿确认不是双击再执行；其余单击照旧立刻响应。 */
const TAPMS=240;let TAP=null;const near7=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<30;
// 第二下按住时就先叫停第一下。用触摸本身的时间，画面卡顿时也算得准。
function tapHold(p,e){if(!TAP)return;const two=e.button===0&&e.timeStamp-TAP.t<TAPMS&&near7(p,TAP.p);if(two){clearTimeout(TAP.w);TAP.two=true}}
function tapMap(q,p,d,e){
 const L=TAP;TAP=null;if(L)clearTimeout(L.w);
 if(L&&L.two&&near7(p,L.p)&&!box.className){markAt(L.q);return}
 if(G?.practice||!q||e.button!==0||box.className){tapDo(q,p,d);return}
 const T=TAP={q,p,t:e.timeStamp},pick=map2.pick,plan=map2.plan,ok=()=>map2.pick===pick&&map2.plan===plan&&scene==='map'&&!box.className&&!map2.ride;
 const acts=map2.rg?.canBoard&&q.i===G.dock(map2.rg.m)||pick&&cam.k>=11&&reachS?.has(q.i)||(pick||plan)&&G.cur&&q.i===G.cur.cell&&G.tentAt(q.i);
 if(!acts){tapDo(q,p,d);return}
 map2.hov&&map2.hov(q);T.w=setTimeout(()=>{if(TAP===T)TAP=null;if(ok())tapDo(q,p,d)},TAPMS)
}
const PT=new Map();let drag=null,pinch=0;const at=e=>{const b=stage.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
// 地图从双指切回单指时，用留下的手指和当前镜头重设拖动起点，整次手势不触发点选。
function pinchBase21(){
 if(PT.size!==2)return 0;
 const [a,b]=PT.values();
 return Math.hypot(a[0]-b[0],a[1]-b[1])/cam.k
}
function endPointer21(id){
 if(!PT.delete(id)||!drag)return;
 const d=drag;
 if(!PT.size){drag=null;pinch=0}
 else if(d.multi21){
  pinch=pinchBase21();
  if(PT.size===1){d.p=PT.values().next().value;d.c={x:cam.x,y:cam.y}}
 }
 return d
}
stage.addEventListener('pointerdown',e=>{if(G?.isJY&&GardenLift4.flight)GardenLift4.cancel();if(e.button===2&&scene==='arena')return;if(scene==='vault')return;if(e.target.closest('#hud,#bar,#box,#side,.hb,#nbar,#qar,#talk,.q-bn,.field-pin,#aim11'))return;Snd.boot();PT.set(e.pointerId,at(e));drag={p:at(e),orbit:!!G?.map.bands&&(e.button===2||e.altKey),c:{x:cam.x,y:cam.y,yaw:cam.yaw||0},mv:false,touch:e.pointerType!=='mouse'};
 if(PT.size>1&&scene==='map'){
  if(TAP){clearTimeout(TAP.w);TAP=null}
  drag.multi21=drag.mv=true;pinch=pinchBase21()
 }else tapHold(drag.p,e)
});
addEventListener('pointermove',e=>{const p=at(e);const oldPt=PT.get(e.pointerId);if(oldPt)PT.set(e.pointerId,p);if(scene!=='map'||!G||!hud.classList.contains('live'))return;if(G.practice){if(drag&&Math.hypot(p[0]-drag.p[0],p[1]-drag.p[1])>9)drag.mv=true;return}if(PT.size>2)return;
 if(PT.size===2){
  if(!PT.has(e.pointerId))return;
  if(!pinch){pinch=pinchBase21();return}
  const [a,b]=PT.values(),k=Math.max(kMin(),Math.min(110,Math.hypot(a[0]-b[0],a[1]-b[1])/pinch));
  if(G.isJY){
   const x=(a[0]+b[0])*.5,y=(a[1]+b[1])*.5;
   GardenLens4.zoomAt([x,y],k,[x+(oldPt[0]-p[0])*.5,y+(oldPt[1]-p[1])*.5])
  }else{cam.k=k;cam.tilt=tiltOf(cam.k);setZoom()}
  drag&&(drag.mv=true);dirty=true;return}
 if(drag&&PT.has(e.pointerId)){const dx=p[0]-drag.p[0],dy=p[1]-drag.p[1];if(!drag.mv&&Math.hypot(dx,dy)<7)return;if(G.isJY)GardenLens4.forget();drag.mv=true;
  if(drag.orbit)cam.yaw=drag.c.yaw+dx*.009;
  else{const a=drag.c.yaw,cs=Math.cos(a),sn=Math.sin(a),sy=dy/Math.cos(cam.tilt);
   cam.x=Math.max(0,Math.min(XM,drag.c.x-(dx*cs-sy*sn)/cam.k));
   cam.y=Math.max(0,Math.min(YM,drag.c.y-(dy/Math.cos(cam.tilt)*cs+dx*sn)/cam.k))
  }dirty=true;return}
 if(e.pointerType==='mouse'&&!box.className&&!e.target.closest('#hud,#bar,#side,.field-pin')){const q=boardTarget(...p)||pickCell(...p);if(q!==map2.hq){map2.hq=q;map2.hov&&map2.hov(q);tip(q,...p)}else if(tipE.className)tip(q,...p)}else{tipE.className='';if(e.pointerType==='mouse'&&map2.hq){map2.hq=null;dirty=true}}});
/* 战斗里点人：招式不能给队友用时，只在怪里挑 */
const aimList16=p=>{const ally=!!$('.chooseAlly10',bar);return [...map2.fight.foes,...(ally?map2.fight.team:[])].filter(f=>f.a&&(f.j2?(f.foe?jyTarget2(f):jyUp2(f)):f.foe?f.hp>0:!f.down)).map(f=>{if(f.a.sui6)return SuiArt6.hit(f,p);const h=f.a.head();return [f,Math.hypot(h[0]-p[0],(h[1]+h[2]*.8-p[1])*.7),h[2]]})};
/* 手指明明按在怪身上，点击却被浏览器吸到旁边的名牌、按钮，或者被队友的名牌挡住：以按下去的位置为准，锁那只怪（治疗时同理选那位队友） */
let DN16=null;
addEventListener('pointerdown',e=>{DN16=null;if(scene!=='arena'||!map2.tgPick||!map2.fight||e.button>0)return;const t=document.elementFromPoint(e.clientX,e.clientY),own=t?.closest('.hb:not(.e)');if(!(own?!$('.chooseAlly10',bar):!t||t===stage||t.tagName==='CANVAS'))return;const l=aimList16(at(e)).filter(([,q,h])=>q<h*.9).sort((a,b)=>a[1]-b[1])[0];if(l)DN16={f:l[0],t:e.timeStamp}},true);
addEventListener('pointercancel',()=>{DN16=null},true);
addEventListener('click',e=>{const d=DN16;DN16=null;if(!d||!e.detail||e.timeStamp-d.t>900||scene!=='arena'||!map2.tgPick||!e.target.closest('.hb,#bar,#hud'))return;e.preventDefault();e.stopImmediatePropagation();map2.tgPick(d.f)},true);
addEventListener('pointerup',e=>{const p=at(e),d=endPointer21(e.pointerId);if(!d)return;if(d.mv){TAP=null;return}if(scene==='arena'){if(map2.tgPick){let b=null,bd=90;for(const [f,q,h] of aimList16(p))if(q-h*.4<bd){bd=q-h*.4;b=f}b&&map2.tgPick(b)}return}
 if(scene==='vault')return;
 if(G?.isJY&&gardenView15&&!box.className&&!map2.ping&&e.button===0){
   const q=pickCell(...p);
   if(!q){whole();return}
   gardenSurvey15(false);camBack=null;camTo(homeAt(q),530);return
 }
 if(map2.ride){map2.ride(...p);return}const q=(e.button===0&&boardTarget(...p))||pickCell(...p);if(G.practice&&e.button===2)return;if(map2.ping||e.button===2){map2.ping=0;if(q)markAt(q);return}tapMap(q,p,d,e)
});
function tapDo(q,p,d){if(!box.className&&map2.rg?.canBoard&&q&&q.i===G.dock(map2.rg.m)){
  tipE.className='';map2.hq=null;
  if(map2.plan){sfx('click');map2.plan({act:'board'})}else if(map2.pick)map2.pick(q,d.touch);
  return
 }
 if(d.touch){map2.hq=q;dirty=true;map2.hov&&map2.hov(q);tip(q,...p)}if(map2.pick)map2.pick(q,d.touch);
 else if(q&&map2.plan&&!box.className&&G.cur&&q.i===G.cur.cell&&G.tentAt(q.i)){
  tipE.className='';
  map2.plan({act:'enterTent'});
 }else if(q&&map2.plan&&!box.className&&G.cur&&q.i===G.cur.cell&&G.townHere23(G.cur)){
  tipE.className='';map2.plan({act:'town'});
 }
}
addEventListener('pointercancel',e=>endPointer21(e.pointerId));
stage.addEventListener('wheel',e=>{if(G?.practice||scene!=='map'||!hud.classList.contains('live')||e.target.closest('#box,#hud,#side'))return;e.preventDefault();if(G.isJY&&GardenLift4.flight)GardenLift4.cancel();const p=at(e);if(G.isJY)return GardenLens4.zoomAt(p,Math.max(kMin(),Math.min(110,cam.k*Math.exp(-e.deltaY*.0014))));const a=ground(p[0],p[1],.4);cam.k=Math.max(kMin(),Math.min(110,cam.k*Math.exp(-e.deltaY*.0014)));cam.tilt=tiltOf(cam.k);setZoom();basis();const b=ground(p[0],p[1],.4);cam.x=Math.max(0,Math.min(XM,cam.x+a[0]-b[0]));cam.y=Math.max(0,Math.min(YM,cam.y+a[1]-b[1]));dirty=true},{passive:false});
const setZoom=()=>{if(gardenView15){gardenSurvey15(false);camBack=null}zoom=Math.max(.62,Math.min(1.8,cam.k/mapK()/(G?.isJY?GardenLens4.view(cam.z):1)))};$('#all').onclick=whole;$('#bk').onclick=()=>{if(!box.className&&map2.bag11)return map2.bag11();if(hud.classList.contains('live')&&!box.className&&scene==='map')gearBox(meL())};$('#clock').onclick=hud.goal.onclick=book;$('#rcb').onclick=Report19.show;$('#lgd').onclick=()=>{if(hud.classList.contains('live')&&scene==='map'&&!map2.ride)legend();else if(G?.jy2&&scene==='arena'&&map2.fight?.garden2&&!box.className)GardenFightUI.lookup(map2.fight)};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||TK||document.querySelector('#drillMenu11[open],#use12[open],.jyIndex2[open],.gateLeaf6[open],.lFile[open],.rvConfirm6[open]'))return;if((e.key==='m'||e.key==='Escape'&&gardenView15)&&scene==='map'&&!box.className)whole();if(e.key==='Escape'&&$('.bk,.lg_',box))close();if(map2.key&&!box.className&&!(e.key==='Enter'&&e.target.closest('button,summary,select')))map2.key(e.key);if(e.key==='Escape'&&GB)$('.x',GB.h).click();if(e.key.toLowerCase()==='b'&&!box.className&&!map2.bag11)$('#bk').click()});
$('#spd').onclick=e=>{SPEED=SPEED===1?2:SPEED===2?3:SPEED===3?5:1;e.currentTarget.textContent=SPEED+'×'};
const volumeKey23='terra-volume-23';
function soundIcon23(){
 const b=$('#snd');
 b.classList.toggle('off',!Snd.on);b.setAttribute('aria-pressed',String(Snd.on));
 b.title='音量 '+(Snd.on?Math.round(100*Snd.level23):0)+'%'
}
try{
 const v=JSON.parse(ls_.get(volumeKey23));
 if(Number.isInteger(v?.level)&&v.level>=1&&v.level<=100){Snd.level23=v.level/100;Snd.on=!v.muted}
}catch{}
soundIcon23();
function showSound23(refresh=()=>{}){
 if($('.vol23'))return;
 Snd.boot();
 const h=el(`<dialog class="vol23" aria-labelledby="volTitle23">
  <header><label for="volRange23" id="volTitle23">游戏音量</label><output for="volRange23"></output><button type="button" aria-label="关闭音量设置" data-close23>×</button></header>
  <input type="range" min="0" max="100" step="1" id="volRange23">
  <footer><span data-track6>音乐和音效</span><button type="button" data-mute23></button></footer></dialog>`,document.body);
 Snd.score15?.show();
  const slider=$('input',h),mute=$('[data-mute23]',h);
 const paint=()=>{
  const pct=Snd.on?Math.round(Snd.level23*100):0;
  slider.value=pct;slider.setAttribute('aria-valuetext',pct+'%');
  $('output',h).textContent=pct+'%';mute.textContent=Snd.on?'静音':'恢复声音';
  soundIcon23();refresh()
 };
 const apply=n=>{
  Snd.boot();
  if(n>0)Snd.level23=n/100;
  if(Snd.on!==(n>0))Snd.mute(!n);
  if(Snd.m)Snd.m.gain.value=n/100;
  ls_.set(volumeKey23,JSON.stringify({level:Math.round(Snd.level23*100),muted:!n}));paint()
 };
 slider.oninput=()=>apply(slider.valueAsNumber);
 slider.onchange=()=>sfx('pick',.55);
 mute.onclick=()=>{apply(Snd.on?0:Math.round(Snd.level23*100));if(Snd.on)sfx('pick',.55)};
 $('[data-close23]',h).onclick=()=>h.close();
 h.onclick=e=>{
  if(e.target!==h)return;
  const b=h.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)h.close()
 };
 h.onclose=()=>h.remove();
 paint();h.showModal()
}
$('#snd').onclick=()=>showSound23();
new ResizeObserver(()=>{size();refitBattle();if(scene==='map'&&G?.practice)G.frame();if(scene==='map'&&box.classList.contains('lobby')){const h=$('.lo-b',box);h?.fit22?.();placeDrill11(h)}}).observe(stage);

/* ---------- 开机 ---------- */
// 指挥台、统计和选图都用平面素材。两个硬件渲染器到首次进入实景时才创建。
function fieldReady151(){
 if(eng&&PX)return true;
 try{
 vw=stage.clientWidth;vh=stage.clientHeight;eng=terraBoard16();if(!eng)throw Error('当前浏览器未启用硬件 3D 加速（WebGL2），请使用 Chrome 或 Edge 浏览器访问。');
 startActors151();
 if(M3)try{M3.init(cg,eng.gl)}catch(e){console.error(e)}
 Screen16.bind(cg);Screen16.bind(cp);
 size();return true
 }catch(e){
  eng=null;
  const reason='战场初始化失败　'+e.message;
  if(document.querySelector('.desk15'))toast(reason,4800);
  else{window.TerraArrival15.fail();$('#load').innerHTML='<p>'+esc(reason)+'</p>'}
  return false
 }
}
(async()=>{
 Snd.score15=createScore6(Snd,/*TRACKS151*/[],key=>{
  if(window.TERRA_BGM)return window.TERRA_BGM(key);   // 网站版：曲子单独存放，用到才下
  const raw=document.getElementById('bgm15-'+key).textContent;
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(raw);
  const src=atob(raw),out=new Uint8Array(src.length);
  for(let i=0;i<src.length;i++)out[i]=src.charCodeAt(i);
  return out
 });
 // 首次有效交互解锁音乐，保留浏览器的自动播放限制。
 const unlock15=()=>{if(Snd.on)Snd.boot()};
 for(const type of ['pointerdown','touchend','keydown','click'])window.addEventListener(type,unlock15,{capture:true,once:true,passive:true});
 size();requestAnimationFrame(frame);lobby();window.TerraArrival15.ready(unlock15);if(TEST)window.dbg={Pace24,Screen16,ScreenJY6,FloorUI6,GateAtlas6,Landscape6,JY_FLOOR6,jyZone6,jyPrompt6,jyAuto6,scoreBattle6,scoreLand6,LiuLive,Vault5,Chest5,GardenActors,GardenCopper,JY_FOES5,JY_MINT5,JY_EFFECT5,jyWay5,jyNode5,jyCoord5,jyLinks5,GardenGauge4,GardenSky4,GardenLift4,Garden15,GardenAscent4,GardenLens4,gardenOverview15,basis,ground,GardenJournal,GardenFightUI,rollFx,textures22,Emote16,Sweep16,Crowd16,Archive15,Desk15,syncLore,Underground,CombatArt,StrikeArt,Snd,FXK,SKM,ST,kdOf,foot,bod,quickFx,perfectRollChance,FXS,lighting:v=>{day=dayTo=v;dirty=lblD=true},LMScene,TerraSites,get arena(){return arena},get sampleCounts(){return [nI,nC]},castFx,looksFor,SKK,OPS,impact,SKX,KCOL,stFx,beastFx,helpFx,dome,LOOKIDS:Object.keys(LOOKN),LOOKS,looksOf,get NET(){return NET},get TK(){return TK},talk,TUT,banner_,lobby,netBox,goalAt,rebuild,Link,VER,PF,MQ,SUBS,CLS,get ME(){return ME},isMe,get G(){return G},get cam(){return cam},get scene(){return scene},begin,ASK,EV,map2:()=>map2,speed:v=>{SPEED=v},actors,PACK,pickCell,pr,hOf,cx,cy,reach:()=>reachS,homeAt,camTo,whole,book,gearBox,sync,save,load,get TP(){return TP},pq,EVq:q=>pinCell(q),day:v=>{dayTo=v},kMin,tiltOf,mapK,Actor,FOES,GEAR_,GEAR,TAL,EVENTS,KIND,restore,M3,ITEMS,ALTAR,setV:q=>{q.vis=1},DY,VIS,key3,meta,legend,metaBox,tip,WOE,gearTab:t=>{GB.tab=t;drawGear()},m3n:()=>m3n,ruleBox,RULE,SCG,FAIR,RELAY,metaUn,metaHas,opOpen,META,scgOn,OP2,relW,LAND,SLOT,BOATS,AIL}})().catch(e=>{console.error(e);window.TerraArrival15.fail();$('#load').innerHTML='<p>初始化失败：'+esc(e.message)+'</p>'});
