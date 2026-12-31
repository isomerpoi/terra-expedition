/* 随身物品的小模型（当图标用），还有把地图上的特殊地块摆成 3D 模型 */
if(M3)Object.assign(M3.lib,{
 it_med:K=>{K.b(.8,.56,.36,0,0,0,'#ffffff');K.b(.82,.1,.38,0,.24,0,'#e23f3f');K.b(.12,.34,.03,0,.12,.19,'#e23f3f');K.b(.34,.12,.03,0,.23,.19,'#e23f3f');K.t(.15,.035,0,.58,0,'#8f9aa0',{arc:Math.PI,k:8})},
 it_medx:K=>{K.b(1,.66,.42,0,0,0,'#e23f3f');K.b(1.02,.12,.44,0,.3,0,'#b32a2f');K.b(.15,.42,.03,0,.13,.22,'#ffffff');K.b(.42,.15,.03,0,.265,.22,'#ffffff');K.t(.18,.045,0,.68,0,'#ffcf3d',{arc:Math.PI,k:8});K.spark('#fff2a0',.5,.5)},
 it_ticket:K=>{for(const [z,r,c] of [[-.06,.2,'#c98a2a'],[.06,-.08,'#ffd23c']])K.g(()=>{K.b(.95,.5,.03,0,0,0,c);K.b(.02,.5,.034,.2,0,0,'#8a5a30');for(const y of [.12,.25,.38])K.b(.42,.045,.034,-.17,y-.02,.003,'#8a5a30');K.t(.09,.025,.34,.25,.02,'#8a5a30',{k:9})},0,.1,z,{rz:r})},
 it_raft:K=>{K.b(1,.16,.6,0,0,0,'#ff7a1a');for(const s of [-1,1])K.c(.12,.12,1.05,8,.525,.18,s*.3,'#ffffff',{rz:1.571});K.c(.12,.12,.6,8,-.52,.18,-.3,'#ffffff',{rx:1.571});K.c(.12,.12,.6,8,.52,.18,-.3,'#ffffff',{rx:1.571});K.b(.9,.03,.1,.05,.32,.05,'#8a5a30',{ry:.5})},
 it_boots:K=>{K.c(.11,.11,.62,9,0,.06,0,'#38e0c8',{g:.5});K.c(.13,.13,.12,9,0,0,0,'#dfe7ea');K.c(.13,.13,.1,9,0,.64,0,'#dfe7ea');K.c(.012,.012,.26,5,0,.74,0,'#aab6ba');for(const y of [.2,.38])K.c(0,.13,.14,3,.3,y,.02,'#ffd23c',{rz:-1.571,g:.6})},
 it_flare:K=>{K.b(.5,.17,.15,.05,.34,0,'#ff5a2a',{rz:.28});K.c(.09,.09,.2,8,.42,.49,0,'#ffcf3d',{rz:-1.29});K.b(.14,.36,.13,-.18,.0,0,'#2c3236',{rz:.12});K.s(.08,.62,.62,0,'#ff2f3f',{g:1});K.spark('#ffb35a',.62,.6)},
 it_beacon:K=>{K.c(.3,.36,.14,8,0,0,0,'#4a545a');K.c(.13,.17,.32,8,0,.14,0,'#dfe5e8');K.s(.13,0,.56,0,'#35c4ff',{g:1});for(const r of [.27,.42])K.t(r,.022,0,.56,0,'#35c4ff',{rx:1.571,g:1,k:18})},
 it_anti:K=>{K.c(.18,.18,.5,10,0,0,0,'#5fc93a',{g:.35});K.c(.08,.18,.12,10,0,.5,0,'#5fc93a',{g:.35});K.c(.08,.08,.12,8,0,.62,0,'#e6fbe0');K.c(.11,.1,.08,8,0,.73,0,'#2f7a1c');K.b(.24,.22,.02,0,.14,.17,'#ffffff')},
 it_warm:K=>{K.b(.66,.72,.1,0,0,0,'#ff7a4a',{rx:-.12});K.b(.52,.58,.03,0,.07,.06,'#ffd9b0',{rx:-.12});K.c(.13,.13,.03,10,0,.36,.09,'#ff3b2f',{rx:1.45,g:.7});for(let i=0;i<6;i++)K.b(.03,.09,.02,Math.sin(i*1.047)*.2,.32+Math.cos(i*1.047)*.2,.1,'#ff3b2f',{rz:-i*1.047,g:.7})},
 it_fix:K=>{K.b(.8,.34,.36,0,0,0,'#3f7fd0');K.b(.82,.08,.38,0,.28,0,'#2a5a9a');K.g(()=>{K.b(.08,.58,.05,0,0,0,'#c9d2d5');K.t(.12,.045,0,.66,0,'#c9d2d5',{arc:4.4,rz:2.45,k:9})},.12,.32,.05,{rz:-.45});K.g(()=>{K.c(.03,.03,.4,6,0,0,0,'#c58c4e');K.b(.24,.12,.12,0,.38,0,'#5f6b72')},-.16,.32,0,{rz:.4})},
 it_pick:K=>{K.t(.26,.045,-.15,.5,0,'#ffcf3d',{k:14});for(const [r,l] of [[-.5,.62],[-.1,.7],[.3,.6]])K.g(()=>{K.b(.05,l,.03,0,0,0,'#c9d2d5');K.b(.13,.04,.03,.045,0,0,'#c9d2d5')},-.05,.02,0,{rz:r-.4})},
 it_pliers:K=>{K.g(()=>{K.b(.09,.5,.07,-.09,0,0,'#e23f3f',{rz:-.24});K.b(.09,.5,.07,.09,0,0,'#e23f3f',{rz:.24});K.c(.09,.09,.09,9,0,.52,-.045,'#8f9aa0',{rx:1.571});K.b(.08,.34,.06,-.07,.54,0,'#c9d2d5',{rz:.18});K.b(.08,.34,.06,.07,.54,0,'#c9d2d5',{rz:-.18})},0,0,0,{rz:-.35})},
 it_smoke:K=>{K.c(.22,.22,.56,10,0,0,0,'#5f7680');K.c(.225,.225,.1,10,0,.2,0,'#ffcf3d');K.c(.13,.2,.1,10,0,.56,0,'#4a545a');K.b(.06,.3,.05,.15,.42,0,'#c9d2d5',{rz:-.25});for(const [x,y,r] of [[-.14,.86,.17],[.1,.98,.21],[.3,.8,.13],[-.32,.78,.11]])K.s(r,x,y,0,'#e6ecee')},
 it_stim:K=>{K.g(()=>{K.c(.12,.12,.5,9,0,0,0,'#ff3b5f',{g:.45});K.c(.15,.15,.05,9,0,.5,0,'#dfe7ea');K.c(.03,.03,.18,6,0,.52,0,'#aab6ba');K.c(.12,.12,.04,9,0,.7,0,'#dfe7ea');K.c(.05,.09,.08,8,0,-.08,0,'#dfe7ea');K.c(.01,.012,.24,5,0,-.3,0,'#c9d2d5')},.02,.38,0,{rz:-.6})},
 it_ward:K=>{K.c(.4,.4,.08,6,0,.06,0,'#5fc7ff',{rx:1.571,g:.35});K.c(.29,.29,.1,6,0,.05,.01,'#dff5ff',{rx:1.571,g:.4});K.b(.06,.34,.03,0,.28,.1,'#2f7dff',{g:.5});K.b(.26,.06,.03,0,.42,.1,'#2f7dff',{g:.5});},
 it_rev:K=>{K.g(()=>{K.c(.13,.13,.56,9,0,0,0,'#ffcf3d',{g:.55});K.c(.16,.16,.06,9,0,.56,0,'#ffffff');K.c(.03,.03,.16,6,0,.6,0,'#c9d2d5');K.c(.13,.13,.04,9,0,.76,0,'#ffffff');K.c(.05,.1,.09,8,0,-.09,0,'#ffffff');K.c(.01,.012,.26,5,0,-.34,0,'#c9d2d5')},-.06,.4,0,{rz:.6});K.s(.13,.36,.72,0,'#ff5c7a',{g:.6});K.s(.13,.2,.72,0,'#ff5c7a',{g:.6});K.c(0,.2,.26,4,.28,.42,0,'#ff5c7a',{rx:3.14,g:.6})}});
const m3=(k,w=150,h=w,o)=>M3&&M3.on?M3.thumb(k,w,h,o):'';
const itI=(k,c='')=>`<img class="iti ${c}" alt="" src="${url('i/'+k)||m3('it_'+k,56,56)}">`;
/* 地块对应哪个模型、哪一类颜色 */
const EVM={lamp:1,herd:1,cart:1,stone:1,ice:1,fire:1,spar:1,band:1,wreck:1,refugee:1,well:1,idol:1,caravan:1,dice:1,crate:1,cage:1,lab:1,mine:1,grave:1,tower:1,tree:1,forge:1,drone:1,mirror:1,camel:1,bottle:1,ghost:1,core:1,crys:1,wrecks:1,
 dispatch9:'cart',echo9:'tower',salute9:'camp',catch9:'drift',
 penguin:'cart',laterano:'stall',rhine:'lab',kazimierz:'spar',sami_tree:'tree',durin:'well',sarkaz:'forge',kjerag:'stone',columbia:'mine',siracusa:'caravan',
 beacon_sea:'buoy7',abyss_net:'drift',choir_sea:'bottle',wreck_ship:'ghost',salt_isle:'isle7',whale:'drift',
 bob_brew:'stall',stone_sword:'grave',leith_mage:'dice',sami_seer:'lamp',giant_fowl:'cage',sargon_gold:'idol',kaz_target:'fair',stray_pet:'tree',fang_pool:'mirror',ceobe_shroom:'bog',lost_scout:'wreck',kjerag_bath:'well',mine_cellar:'crate',columbia_fair:'caravan',
 sea_pearl:'reef',sea_overboard:'whirl',sea_predator:'drift',sea_iceberg:'icehole'};RINGC.cloud='#a04bff';
const TRAP={lava:['lava','熔岩裂隙','踏入流失 18% 最大生命'],bog:['bog','剧毒泥沼','踏入将附加中毒状态'],ice:['icehole','脆弱薄冰','踏入将附加冻伤状态'],whirl:['whirl','深海漩涡','驶入使船上全员流失 12% 最大生命']};
function key3(q){const x=q.x;if(!x||!(q.seen||q.seen0||G?.wsSight))return null;if(q.wsProp==='tower'&&x.t==='sight')return 'wsBeacon';if(x.t==='event'&&x.e?.startsWith('ws_'))return q.art?(typeof EVM[q.art]==='string'?EVM[q.art]:EVM[q.art]?q.art:'lamp'):'wsCards';if(q.jy){if(x.t==='den')return 'jy_hollow';if(q.pl||x.t==='boss'||x.t==='town')return null;if(x.t==='event')return Garden15.eventKey(x.e);if(x.t==='haunt')return 'jy_jing'}if(x.atlas9)return ATLAS9[x.t].model;if(x.wharf)return 'jetty7';if(x.island)return 'isle7';if(x.supply)return 'buoy7';switch(x.t){case 'chest':return x.sea?'drift':x.r>=3?'chest3':x.r===2?'chest2':'chest';case 'event':return typeof EVM[x.e]==='string'?EVM[x.e]:EVM[x.e]?x.e:'lamp';case 'camp':return 'camp';case 'lost':return 'lost';case 'sight':return x.by?'sight0':'sight';case 'trap':return trp(x)[0];case 'den':return x.cave?'cave':'gate';case 'haunt':return x.out?null:'haunt';case 'cult':return 'cultal';case 'hero':return 'hero';case 'ball':return 'balloon';case 'night':return 'night';case 'fair':return 'fair';case 'altar':return x.by&&!G.team.some(m=>m.al===x.k)?'rubble':'al_'+x.k}return null}
const cat3=x=>x.atlas9?x.lit?'done':ATLAS9[x.t].cat:x.wharf||x.island?'trade':x.t==='chest'?'loot':x.t==='event'?(x.cl||['core','crys','wrecks'].includes(x.e)?'cloud':['caravan','laterano','durin','bob_brew','columbia_fair'].includes(x.e)?'trade':'event'):x.t==='camp'?'heal':x.t==='lost'?'quest':x.t==='sight'?(x.by?'done':'event'):x.t==='altar'?(x.by?'done':'boon'):x.t==='cult'||x.t==='fair'||x.t==='trap'&&x.k==='chaos'?'cloud':x.t==='hero'?'boon':x.t==='ball'?'event':x.t==='night'?'trade':x.cave?'quest':'danger';
const DY=[];let boatAt=null,m3n=0;const BACK=t=>1+2.2*(t-1)**3+1.2*(t-1)**2,HMOD={gate:1.12,chest:.98,chest2:1,chest3:1.06,haunt:1.16,balloon:1.14,fair:1.12,night:1.08,cave:1.1,ch_poi:.9,ch_cur:.9,ch_fire:.9,reef:1};
/* 范围。红斜纹：敌人的警戒格，停在里面可能挨埋伏。红框：对着这个敌人开打时会卷进来的格子。橙框：支援范围，圈里的队友能一起打、互相递东西 */
const RG_={red:'#ff3440',sup:'#ff9d1f',ok:'#6fe3a0'},ND=[0,3,2,1,4,5],dsk_=(o,n)=>{const l=[],M=G.map;for(let r=o.r-n;r<=o.r+n;r++)for(let c=o.c-n-1;c<=o.c+n+1;c++){if(hexd({r,c},o)>n)continue;const i=M.at.get(r+','+c);if(i!==undefined)l.push(M.cells[i])}return l},rim=(q,o,n)=>nbr(q.r,q.c).reduce((a,[r,c],k)=>a|(hexd({r,c},o)>n||!G.map.at.has(r+','+c)?1<<ND[k]:0),0);
const foeAt=q=>q&&q.x&&(q.x.t==='foe'||q.x.t==='boss'||q.x.t==='haunt')&&(q.seen||q.seen0)?q:null;
function ranges(RG,al){const R_=map2.rg,C=G.map.cells,f=foeAt(selQ)||foeAt(map2.hq),put=(q,c,m,a=al)=>RG.push({x:cx(q),y:cy(q),z:q.sea?.024:hOf(q)+.014,c,al:a,m}),near=(q,o)=>hexd(q,o)<=9;
 if(R_){const o=C[R_.m.cell],S=new Set();for(const q of VIS){const x=q.x;if(x&&x.t==='foe'&&!x.job&&q.seen&&near(q,o))for(const j of q.nb){const n=C[j];if(n.seen&&!n.x&&!G.tentAt(n.i)&&(n.go||n.sea))S.add(j)}}for(const j of S)put(C[j],RG_.red,64,al*(reachS&&!reachS.has(j)?.45:.9));
  if(!f){const p=R_.dest&&selQ||o;for(const q of dsk_(p,FSUP)){const e=rim(q,p,FSUP);if(e)put(q,RG_.sup,e)}}}
 const tower=selQ?.x?.t==='watch9'?selQ:map2.hq?.x?.t==='watch9'?map2.hq:null;
 if(tower&&(tower.seen||tower.seen0))for(const q of dsk_(tower,7))if(q.sea){const e=rim(q,tower,7);if(e)put(q,RINGC.quest,e,al*.9)}
 if(f){const L=f.x.t==='foe'?(G.near16?G.joins(f).map(o=>o.j):G.pull(f)):[];for(const q of dsk_(f,FSUP))put(q,RG_.red,rim(q,f,FSUP)|(L.includes(q.i)?192:128));for(const m of G.near(f.i,FSUP)){const q=C[m.cell];RG.push({x:cx(q),y:cy(q),z:hOf(q)+.02,c:RG_.ok,al,sel:.7})}}}
function place3(now){if(!M3||!M3.on)return;const L=[],RG=[],BM=[];if(scene==='arena'){
  const shadows=[];
  LMScene.arena(L,shadows,arena);
  m3n=L.length;
  M3.set(L,RG,BM,shadows);
  return;
 }
 if(!G||!G.wsEditor&&!hud.classList.contains('live')&&!box.classList.contains('lobby')){M3.set(L,RG,BM);m3n=0;return}
 const k=cam.k,near=Math.max(0,Math.min(1,(k-9.5)/3.5)),far=k<30?1+(30-k)/30*.62:1,C=G.map.cells,big=near>.01;
 /* 罗德岛本舰停在出发的那一格，拉远了也看得见 */
 if(!G.isJY&&!G.map.bands){const q=C[G.map.start],s=1.12*Math.max(1,Math.min(3.8,20/k));L.push({k:'ship',x:cx(q)-(k<30?0:.16),y:cy(q)-.5*Math.min(s,1.6),z:hOf(q)+.01,s,ph:0,sel:map2.hq===q&&big?1:0})}
 if(big&&!G.isJY){let n=0;for(const q of VIS){if(!q.cl)continue;const X=cx(q),Y=cy(q),Z=hOf(q)+.012,v=h2(q.i,91);RG.push({x:X,y:Y,z:Z,c:'#a04bff',al:near*.75,m:64});if(v<.62&&!(G.tents?.length&&G.tentAt(q.i))&&!(q.x&&['town','den','altar','haunt','fair'].includes(q.x.t))&&n++<38)L.push({k:'shard',x:X,y:Y,z:Z,s:.9*near*far*(.75+v*.5),r:0,ph:v});if(v>.45&&q.nb.some(j=>C[j].cl!==q.cl))L.push({k:'puff',x:X+(v-.7)*.6,y:Y-.35,z:Z+1.15+v*.5,s:(.7+v*.5)*near*far,r:v*6,ph:v})}
  for(const c of G.map.clouds){const q=C[c.c],X=cx(q),Y=cy(q);if((X-cam.x)**2+(Y-cam.y)**2<900)L.push({k:'storm',x:X,y:Y-.5,z:hOf(q)+2.5*far,s:(c.r>2?1.5:1.15)*near*far,ph:c.r/7})}}
 /* 队友在地图上指的地方 */
 if(map2.pings)for(const p of map2.pings){if(now-p.t>PINGMS)continue;const q=C[p.c],X=cx(q),Y=cy(q);BM.push({x:X,y:Y,z:hOf(q)+.02,c:TC[p.by],h:5*far,al:near});RG.push({x:X,y:Y,z:hOf(q)+.02,c:TC[p.by],al:near,s:1.12,sel:1,ph:0})}
 /* 主线目标：上下跳的黄箭头和一道光 */
 if(big&&!G.wsEditor&&!box.classList.contains('lobby')){const i=goalAt();if(i!=null){const q=C[i],X=cx(q),Y=cy(q),t=q.x&&q.x.t,h=(t==='town'?1.75:t==='den'||t==='altar'||t==='haunt'?1.95:t==='boss'?2.5:t==='foe'?1.75:t==='event'?1.7:1.05)*far;L.push({k:'goal',x:X,y:Y,z:hOf(q)+h,s:1.05*near*far,ph:0});BM.push({x:X,y:Y,z:hOf(q)+.02,c:'#ffe100',h:3.8*far,al:near*.9});RG.push({x:X,y:Y,z:hOf(q)+.02,c:'#ffe100',al:near,s:1.06,sel:.5,ph:.2})}}
 if(big)for(const q of VIS){const key=key3(q);if(q.mk!==key){if(q.mk&&q.m0)DY.push({k:q.mk,q,t:now,z:hOf(q)});q.mk=key;q.m0=now}const x=q.x;if(!x)continue;const X=cx(q),Y=cy(q),Z=hOf(q)+.012,see=q.vis||0;
  if(key){const g=Math.min(1,(now-q.m0)/460),s=Math.max(.01,BACK(g))*near*far*(HMOD[key]||.98),c=cat3(x),hot=selQ===q||map2.hq===q?1:0,col=G.isJY&&c==='cloud'?'#ff7c83':x.t==='altar'&&!x.by?ALTAR[x.k].c:RINGC[c];L.push({k:key,x:X,y:Y+(key==='gate'?.12:0),z:Z,s,ph:h2(q.i,77),sel:hot});if(key!=='sight0'&&key!=='rubble')RG.push({x:X,y:Y,z:Z+.006,c:col,al:near,sel:hot,ph:h2(q.i,78),s:x.t==='trap'?.94:1});
   if(x.t==='altar'&&!x.by||x.t==='lost')BM.push({x:X,y:Y,z:Z,c:col,h:3.4*far,al:near});else if(x.t==='den')BM.push({x:X,y:Y,z:Z,c:x.cave?RINGC.quest:RINGC.danger,h:4.2*far,al:near*(x.w&&G.pace()>=x.at?1:.5)});else if(x.t==='haunt')BM.push({x:X,y:Y,z:Z,c:RINGC.danger,h:4.8*far,al:near*(x.up?1:.55)});else if(x.t==='night'||x.t==='fair'||x.t==='cult')BM.push({x:X,y:Y,z:Z,c:col,h:3*far,al:near*(x.t==='night'&&!G.night()?.3:.8)});else if(x.t==='chest'&&x.r>=3)BM.push({x:X,y:Y,z:Z,c:RINGC.loot,h:2,al:near*.7})}
  else if((x.t==='foe'||x.t==='boss'||x.t==='haunt')&&q.seen)RG.push({x:X,y:Y,z:Z+.006,c:x.job?RINGC.quest:x.beast||x.aco?G.isJY?'#f26761':RINGC.cloud:RINGC.danger,al:near*(q.sea?.9:1),sel:selQ===q||map2.hq===q?1:0,ph:h2(q.i,78),s:x.t==='boss'||x.t==='haunt'?1:.9});if(x.t==='haunt'&&x.out&&q.seen)BM.push({x:X,y:Y,z:Z,c:RINGC.danger,h:4.8*far,al:near})}
 /* 阵亡的人在原地留墓碑 */
 if(big&&G.on('life'))for(const m of G.team)if(m.dead){const q=C[m.cell],n=G.team.filter(o=>o.dead&&o.cell===m.cell).indexOf(m),X=cx(q)+n*.34-.1,Y=cy(q)+.16+n*.1,Z=hFull(q)+.012;L.push({k:'tomb',x:X,y:Y,z:Z,s:.86*near*far,ph:0});BM.push({x:X,y:Y,z:Z,c:TC[m.i],h:2.6*far,al:near*.75})}
 for(let i=DY.length-1;i>=0;i--){const d=DY[i],t=(now-d.t)/380;if(t>=1){DY.splice(i,1);continue}if(big)L.push({k:d.k,x:cx(d.q),y:cy(d.q),z:d.z+t*.5,s:Math.max(.01,(1-t*t)*near*far),r:t*2.4,ph:0,sel:1-t})}
 // 待命时的警戒格和支援范围原本也计入远景总数。选路线或查看敌人时始终完整绘制。
 const idleRange=big&&k<26&&!box.className&&!reachS&&!map2.rg?.dest&&!foeAt(selQ)&&!foeAt(map2.hq);
 if(idleRange)ranges(RG,near);
 // 远景保留原来的环境光圈和光柱数量。额外的随近景一起淡入。
 // 后面绘制的委托、路线、交战范围和野战帐篷不占用环境标记的配额。
 if(k<26&&(RG.length>520||BM.length>40)){
  const fade=LMScene.fade(k);
  const filterMarkers=(list,limit)=>{
   let n=limit;
   if(list.length<=n)return;
   for(let i=n;i<list.length;i++){
    const mark=list[i];
    if(!mark.sel){
     if(!fade)continue;
     mark.al=(mark.al??1)*fade;
    }
    list[n++]=mark;
   }
   list.length=n;
  };
  filterMarkers(RG,520);
  filterMarkers(BM,40);
 }
 /* 委托要去的地方、船、海上能走到的格子 */
 if(big)for(const j of G.quests){const q=C[j.cell];if(j.k==='find')continue;const X=cx(q),Y=cy(q),h=hOf(q)+(j.k==='hunt'||j.k==='chaos'?2.1:j.k==='calm'?2.3:2.5)*far;L.push({k:'mark',x:X,y:Y,z:h,s:1.25*near*far,ph:j.cell%7/7});if(j.k==='send'){RG.push({x:X,y:Y,z:hOf(q)+.12,c:RINGC.quest,al:near,s:1.08});BM.push({x:X,y:Y,z:hOf(q)+.1,c:RINGC.quest,h:3.6*far,al:near})}}
 if(G.boat&&big){const bc=G.boat.cell;if(!boatMv&&(!boatAt||boatAt.c!==bc))boatAt={x:cx(C[bc]),y:cy(C[bc]),r:boatAt?boatAt.r:.3,c:bc};const b=boatAt;
  if(map2.rg?.canBoard)RG.push({x:b.x,y:b.y,z:.027,c:'#50e8ff',al:near,ph:.2,s:1.05,sel:map2.hq?.i===bc?1:.48});
  L.push({k:['boat','boat1','boat2'][G.boat.k|0]||'boat',x:b.x,y:b.y,z:.02+Math.sin(now/700)*.02,s:1.12*near*far,r:b.r,ph:0})}
 if(reachS)for(const i of reachS){const q=C[i];if(q.sea)RG.push({x:cx(q),y:cy(q),z:.02,c:pathS&&pathS.has(i)?'#ffe100':'#ffffff',al:pathS&&pathS.has(i)?1:.62,s:.93,ph:.3,sel:selQ===q?1:pathS&&pathS.has(i)?.6:0})}
 if(big&&!box.className&&!idleRange)ranges(RG,near);
 // 既有地标保留原位置。野外给同格小队留出空间，帐篷单独画标牌和选中圈。
 if(big&&G.tents&&G.tents.length&&!box.classList.contains('lobby')){
  for(const t of G.tents){
   const q=C[t.cell];
   if(!q||!q.seen||!G.tentLeft(t))continue;
   const x=cx(q),y=cy(q),z=hFull(q)+.018;
   const busy=!!q.x,n=G.team.filter(m=>!m.dead&&m.cell===q.i).length;
   const hot=selQ===q||map2.hq===q?1:0;
   const s=(busy ? .64 : n>1 ? .77 : n ? .88 : 1.06)*near*Math.min(far,1.19);
   L.push({k:'fieldTent',x:x+(busy ? .48 : n ? -.285 : 0),
    y:y+(busy ? .43 : n>1 ? .32 : n ? .165 : 0),z,s,r:-.36,ph:h2(q.i,77),sel:hot});
   RG.push({x,y,z:z+.011,c:'#1ce49a',al:near,sel:hot,s:busy?.91:1,ph:.52});
  }
 }
 const shadows=[];
 const basisBefore=B;
 // 旋转制图时先用真实视锥筛格。旧模型的第二次剔除假设镜头朝北，改用可见格外包盒。
 if(G.map.bands&&cam.yaw)B={C:[cam.x,cam.y,1000],F:1,U:[0,-1,0],V:[0,0,-1]};
 try{
 LMScene.append(L,shadows,k,C);
 if(G.map.bands)WorkshopTable.marks(L,RG,BM,C,k);
 m3n=L.length;M3.set(L,RG,BM,shadows)
 }finally{B=basisBefore}
}
/* 路上撞见的事，卡片里用的小景 */
if(M3)Object.assign(M3.lib,{
 r_slide:K=>{K.c(.1,.62,.9,6,-.42,0,-.3,'#8f8a80');K.c(.0,.3,.36,5,-.42,.8,-.3,'#f3f7f8');for(const [x,y,z,r,c] of [[.05,.42,.02,.2,'#a39c90'],[.42,.18,.2,.24,'#8a8378'],[.16,.1,.42,.13,'#b1aa9e'],[.62,.12,-.15,.13,'#a39c90'],[-.05,.75,-.1,.12,'#8a8378']])K.s(r,x,y,z,c,{d:0});K.smoke(.3,.05,.3,'#d8d2c6')},
 r_thief:K=>{K.g(()=>{K.c(.09,.2,.5,8,0,.1,0,'#3a4148');K.s(.14,0,.72,0,'#ffe0c4');K.h(.16,0,.72,-.01,'#22282d',{k:8});K.b(.28,.07,.04,0,.68,.12,'#22282d');K.b(.09,.24,.1,-.13,0,.1,'#22282d',{rx:-.6});K.b(.09,.24,.1,.13,0,-.1,'#22282d',{rx:.6})},-.12,0,0,{rz:-.18});K.s(.2,.36,.42,.02,'#c98b4a');K.c(.05,.1,.12,6,.36,.6,.02,'#8a5a30');K.o(.07,.36,.44,.2,'#ffcf3d',{g:.8});for(const [x,z] of [[.62,.2],[.74,-.02],[.5,.36]])K.c(.05,.05,.02,8,x,.01,z,'#ffcf3d',{g:.6})},
 r_acid:K=>{for(const [x,y,r] of [[-.24,.86,.2],[0,.95,.26],[.26,.86,.2]])K.s(r,x,y,0,'#7d8a55');for(let i=0;i<7;i++)K.c(0,.03,.16,5,-.36+i*.12,.28+(i*37%5)*.07,(i%3-1)*.12,'#b8e04f',{g:.8,a:3,ph:i});K.c(.52,.54,.02,11,0,0,0,'#8fbf35',{g:.4,a:4});for(const [x,z,r] of [[-.2,.12,.08],[.22,-.05,.1],[.05,.25,.06]])K.h(r,x,.02,z,'#cdf06a',{g:.5,a:3,ph:x*9})},
 r_whisper:K=>{for(const [x,z,k,p] of [[0,.05,1,0],[-.42,-.2,.7,1.4],[.42,-.22,.72,2.6]])K.g(()=>{K.c(.17,.24,.56,8,0,.1,0,'#6a5a9a',{g:.25,a:3,ph:p});K.s(.18,0,.72,0,'#8470bd',{g:.25,a:3,ph:p});for(const s of [-1,1])K.s(.035,s*.065,.74,.16,'#fff2a0',{d:0,g:1,a:3,ph:p})},x,0,z,{k});K.spark('#c6a6ff',.5,.4)},
 r_patrol:K=>{K.b(1.1,.1,.1,0,.36,.12,'#c0392f');for(let i=0;i<4;i++)K.b(.12,.104,.104,-.42+i*.28,.358,.12,'#ffffff');for(const s of [-1,1]){K.b(.08,.42,.08,s*.46,0,.12,'#5b4636')}K.man(-.26,-.22,'#3f5f8a',1.7);K.man(.24,-.24,'#7a3a3a',1.7);K.c(.018,.018,.95,5,.46,0,-.2,'#6b4a30');K.c(0,.05,.16,4,.46,.95,-.2,'#c9d2d5');K.flag(-.6,-.1,1.05,'#c0392f')}});
