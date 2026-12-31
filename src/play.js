/* 全中后的行动顺序只在本机预览。复制战斗单位和状态，不掷骰、不触发天赋、不写入真实行动条。 */
const Order17=(()=>{
 function forecast(game,t,mv,skill,ally){
  const F=game?.B,x=mv?.fx||{},song=skill&&t?.m?.d?.sub==='minst';
  if(!F||F.cur!==t||!mv||t.down||(!song&&!x.rush&&!x.speed&&!mv.a?.rush&&!mv.rsh))return null;
  if(mv.t==='ally'&&(!ally||ally.down||!F.team.includes(ally)||x.rush&&ally===t))return null;
  const mock=Object.create(game),real=new Map();
  function copy(u){
   const v={...u,s:{...u.s},m:u.m?{...u.m}:undefined};
   real.set(v,u);return v
  }
  const B=mock.B={...F,team:F.team.map(copy),foes:F.foes.map(copy)};
  mock.ev=()=>{}; // push 在副本上与实战共用时间下限，不播动画。
  const caster=B.cur=B.team[F.team.indexOf(t)];
  if(!caster)return null;
  const living=B.team.filter(o=>!o.down);
  const targets=mv.t==='ally'?living.filter(o=>real.get(o)===ally):living;
  const before=mock.soon(9).slice(1).map(o=>real.get(o));
  const buff=new Set();
  function advance(o,n){
   if(o===caster||n<=0)return;
   const prev=o.t;mock.push(o,-n);if(o.t<prev)buff.add(real.get(o))
  }
  for(const o of targets){
   if(x.speed){
    const old=mock.gap(o);
    o.s.haste9=o===caster?3:2;o.haste9p=x.speed;
    if(o!==caster&&o.t>B.now)mock.push(o,(o.t-B.now)*(mock.gap(o)/old-1));
    if(mock.gap(o)<old)buff.add(real.get(o))
   }
   if(x.rush)advance(o,o.t-B.now);
   else advance(o,song?26:(mv.a?.rush||0)+(mv.rsh||0)*mv.s)
  }
  // 只计入已知必触发的额外推进。「返场安可」等随机效果不预判。
  const src=mock.src(caster.m),best=living.filter(o=>o!==caster).sort((a,b)=>mock.atk(b.m)-mock.atk(a.m))[0];
  if(best&&song&&mv.s>=4&&src.some(p=>p.key==='t20'&&p.on?.skill))advance(best,200);
  if(best&&caster.lgt!==B.round&&src.some(p=>p.key==='g4_final_4'&&p.on?.act))advance(best,40);
  mock.end(caster);
  caster.t=Math.max(B.now,B.now+mock.gap(caster)+(caster.shift||0));caster.shift=0;B.cur=null;
  const list=mock.soon(8).map(o=>real.get(o));
  if(!list.length)return null;
  const moved=new Set([...buff].filter(u=>{
   const from=before.indexOf(u),to=list.indexOf(u);return to>=0&&(from<0||to<from)
  }));
  return {list,moved,buff,before}
 }
 const label=(u,F)=>u.cn+(Formation15.label(u,F)?' #'+Formation15.label(u,F):'');
 function html(list,F,preview=null){
  const first=preview?'<span class="next17" aria-label="全中后行动顺序预览">全中<br>预览</span>':'';
  return first+list.map((u,i)=>{
   const n=Formation15.label(u,F),hot=preview?.moved.has(u)&&list.indexOf(u)===i;
   const title=(preview?`全中后第${i+1} 位 · `:'')+label(u,F)+(hot?' · 提前':'');
   return `<i class="${u.foe?'e':''}${i?'':preview?' first17':' on'}${hot?' ahead17':''}" title="${esc(title)}"><img alt="${preview?esc(title):''}" src="${u.foe?foeIcon15(u.d.id):url('v/'+u.m.d.id)}">${n?'<em class="serial15">'+n+'</em>':''}${preview||i?'':'<b>当前</b>'}</i>`
  }).join('')+(preview?'':'<small>速度越高，行动间隔越短</small>')+(F?.j5?Chest5.lineup(F):'')
 }
 function clear(){
  const q=hud.ord;
  if(!q?.firstElementChild?.classList.contains('next17'))return;
  q.innerHTML=G?.B&&map2.ordL?.length?html(map2.ordL,G.B):''
 }
 function show(t,mv,skill,ally){
  const p=forecast(G,t,mv,skill,ally);
  if(!p){clear();return null}
  hud.ord.innerHTML=html(p.list,G.B,p);
  const names=p.list.map(o=>label(o,G.B));
  return {next:names[0],full:'全中后预计顺序　'+names.join(' → ')+'。不计随机追击、额外行动和后续招式。'}
 }
 return {forecast,html,clear,show}
})();
/* /Order17 */
/* 演出：地图上和进出战斗时发生的事。打斗里一下一下的在 ui.js */
const TAU=6.2832;
const sumC=c=>c?Object.values(c).reduce((a,b)=>a+b,0):0,cellA=m=>map2.act[m.i],popM=(m,t,c)=>{const a=scene==='vault'?Underground.act(m):cellA(m);if(a&&(scene==='map'||scene==='vault'))POP(a,t,c)};
let boatMv=0;const sail1=(from,to)=>{const p=G.map.cells[from],q=G.map.cells[to],r0=boatAt?boatAt.r:.3,r1=-Math.atan2(cy(q)-cy(p),cx(q)-cx(p)),dr=((r1-r0+Math.PI)%TAU+TAU)%TAU-Math.PI;return t=>{boatAt={x:cx(p)+(cx(q)-cx(p))*t,y:cy(p)+(cy(q)-cy(p))*t,r:r0+dr*Math.min(1,t*1.8),c:to}}};
// 以纸片人的站位与头顶高度给战斗镜头取景。给行动条、指令栏预留画面，
// 同方向缩放只调取景。切换横竖屏时重建阵型和投影。
function arenaLens(F){
  const portrait=!!map2.portraitView,slim=vh<520;
  const tilt=portrait?.889:1,z=portrait?.5:.7;
  const ct=Math.cos(tilt),st=Math.sin(tilt),f=vh/2/FOV;
  // 镜头留白只由视口决定，打开背包、药品或复活提示不会改变镜头。
  const phone=portrait&&vw<=480&&!G?.practice;
  const top=phone?45:slim?42:port()?92:70;
  const margin=phone?Math.min(vh*.5,vh<=735?278:349):
    slim?F.garden2&&!portrait?Math.min(151,vh*.433):Math.min(165,vh*.47):port()?Math.min(345,vh*.405):Math.min(314,vh*.394);
  const sab=parseFloat(document.documentElement?.style.getPropertyValue('--sab'))||0;   // 底部横条占掉的高度
  const base=vh-margin-7-sab;
  const zero=portrait?8.63:8.25;
  const usable=vw/2-Math.min(vw*.112,slim?46:76);
  const limit=portrait?Math.min(vw/(F.team.length>3||F.foes.length>3?8.05:7.56),vh/11.4):Math.min(vw/13.2,vh/7);
  const actors=[...F.team,...F.foes].filter(u=>u.a&&u.home);
  // 半个身子有多宽。武器、尾巴、翅膀都算；特别大的首领封顶，免得把所有人都缩得很小。
  const half=u=>Math.min(1.75,(u.a.m?.w||0)*U*.5*(u.a.k||1));
  // 横屏时把两边的人摆在正中，单侧靠外就不会被屏幕边缘切掉。
  const xs=portrait?[]:actors.flatMap(u=>[u.home[0]-half(u),u.home[0]+half(u)]);
  const centerX=portrait?13.7:xs.length?Math.max(13.3,Math.min(14.4,(Math.min(...xs)+Math.max(...xs))/2)):13.9;
  function bounds(k){
    let low=-100,high=100;
    const center=(ay,az,sy)=>{
      const r=(sy-vh/2)/f;
      return ay-((f/k-ct*(az-z))*r+st*(az-z))/(ct+r*st);
    };
    for(const u of actors){
      const a=u.a,h=(a.hU||1.7)*a.k*.94+a.fly;
      const hp=u.foe&&u.j3?(portrait?79:slim?77:98):u.foe?(port()?75:slim?u.j2?67:52:69):(port()?47:slim?34:45);
      high=Math.min(high,center(u.home[1],a.z+h,top+hp));
      // 透视下，近侧和高处向两侧展开。给角色和名字一起预留屏幕宽度。
      const widthBound=u.home[1]+(Math.abs(u.home[0]-centerX)*f/usable-f/k+ct*(a.z+h-z))/st;
      const bodyBound=portrait?-100:u.home[1]+((Math.abs(u.home[0]-centerX)+half(u))*f/(vw/2-6)-f/k+ct*(a.z+h*.4-z))/st;
      low=Math.max(low,center(u.home[1],a.z,base),widthBound,bodyBound);
    }
    return [low,high];
  }
  let k=limit,lo=limit*(phone||slim?.28:.45),hi=limit;
  for(let j=0;j<10;j++){
    const [l,h]=bounds(k);
    if(l<=h){
      if(k===limit)break;
      lo=k;
    }else hi=k;
    k=(lo+hi)*.5;
  }
  const [l,h]=bounds(k);
  return {x:centerX,y:l>h?(l+h)*.5:Math.max(l,Math.min(h,zero)),k,tilt,z};
}
// 场景镜头和 DOM 可滚动容器是两套坐标。浏览器聚焦背包按钮时可能滚动外层。
function restoreBattleView15(F,force=false){
  if(scene!=='arena'||F!==map2.fight||!F?.team[0]?.a?.hU)return;
  for(const el of [document.scrollingElement,stage])if(el&&(el.scrollTop||el.scrollLeft)){
    el.scrollTop=el.scrollLeft=0
  }
  const lens=arenaLens(F);
  if(force||map2.portraitView!==port()||Object.keys(lens).some(k=>!Number.isFinite(cam[k])||Math.abs(lens[k]-cam[k])>.0001))refitBattle()
}
function refitBattle(){
  const F=map2.fight;
  if(scene!=='arena'||!F||map2.portraitView===undefined||!F.team[0]?.a?.hU)return;
  if(map2.portraitView!==port())Formation15.place(F,true);
  camTo.n=(camTo.n||0)+1;Object.assign(cam,arenaLens(F));basis();dirty=true;onCam(true)
}
Object.assign(EV,{
 async start(){top();cards();sync();const k=kMin();Object.assign(cam,{x:XM/2-(port()?0:4),y:YM/2,k,tilt:tiltOf(k),z:.4});await wait(700);toast(G.map.bands?esc(G.doc.title)+' · '+esc(G.c.name):G.isJY?`邙山镇 · 今日闭园镇抚。距岁气淤积尚有 ${G.stormIn()} 轮`:`远征小队离开罗德岛本舰。天灾将在 ${G.stormIn()} 轮后抵达`,2600);await camTo(homeAt(G.map.cells[G.map.start]),2300);await wait(300)},
 async round({half,lap}){if(lap){
   top();if(G.ftkround||G.rounds()%2===0){lblD=true;repin()}
   if(G.ftkround&&G.wx[G.rounds()]!==G.wx[G.rounds()-1]){
    const w=G.wxAt(G.map.cells[(G.cur||G.team[ME]).cell]);toast(`${WX[w].n} · ${WX[w].d}`,1800)
   }
   return
  }for(const q of G.map.cells)if(q.actor&&q.x?.t==='foe'&&q.actorKind!==q.x.foes[0]){unpin(q);pinCell(q)}dayTo=half?0:1;gust=half?.8:.35;lblD=true;top();repin();if(G.day>1||half){const w=G.wxAt(G.map.cells[(G.cur||G.team[ME]).cell]);toast((half?(G.ftkround?'夜幕降临 · 野怪等级 +1（最高 10 级），攻击提升 10%，移动力 −1':'夜幕降临 · 野外巡敌换班，攻击提升 10%，移动力 −1'):`第 ${G.day} 天黎明 · 仅有冥想或圣所加成时理智 +1`)+(w==='sun'?'':`<br><b>${WX[w].n}：${WX[w].d}</b>`),w==='sun'?1500:2100);await wait(560)}},
 async turn({m}){cards();sync();repin();const q=G.map.cells[m.cell];airOf(q);map2.act.forEach((a,i)=>{a.ring.visible=i===m.i;a.ring.tint=isMe(m)?0xffe100:0xffffff});camBack=null;await settle(10);const far=hexd(q,cellNear(cam.x,cam.y)||q);await camTo(homeAt(q),cam.k<NEAR||far>14?900:isMe(m)?420:far<4?200:340);if(NET&&isMe(m))sfx('yourTurn',.8);if(!isMe(m))await wait(80)},
 /* 祸源醒了：镜头过去看一眼 */
 async woe({x,cell}){const HT=x.t==='haunt',S=HT&&G.scourges[x.w],q=G.map.cells[cell],b={x:cam.x,y:cam.y,k:cam.k,tilt:cam.tilt};top();cards();await camTo(homeAt(q,mapK()*.8),900);sfx('leak');shake(12);repin();await wait(500);await note_({k:HT?'haunt':'gate',c:RINGC.danger,tag:HT?`灾厄苏醒 · Lv ${G.slv(x)}`:'祸源苏醒',t:HT?`${G.enemies[S.f].cn}已自${S.h}苏醒`:`${x.n}已苏醒`,d:HT?{stay:'它盘踞不出，坍缩范式已笼罩整片大陆。只有将其击败，或以密文板驱散，才能解除。',siege:'它正向最近的城市进发，抵达后将封锁城门。只有将其击败，或以密文板驱散，才能解除。',hunt:'它正循着足迹追来。只有将其击败，或以密文板驱散，才能解除。'}[G.on('wander')?S.m:'stay']:`坍缩范式已笼罩整片大陆，只有彻底肃清该处祸源才能解除。`,bad:1,hd:WOE[x.w].n,s:woeDetail29(x.w)});await camTo(b,700)},
 async stolen({l}){sfx('error');for(const [m,n] of l)popM(m,'-'+n,'e');toast(`趋同性消耗：本轮小队共损失 ${l.reduce((a,b)=>a+b[1],0)} 枚源石锭`,1800);refresh();await wait(1300)},
 async late({j}){refresh();sync();toast(`悬赏委托已逾期失效：${JN[j.k]}`,1500);await wait(900)},
 async ache({m,k,n,left}){const c=k==='cloud',d=c||k==='dust';popM(m,`${c?G.isJY?'岁气祸乱区':'天灾云域':k==='cult'?'祭坛反噬':AIL[k].n} -${n}`,'e'+(c?'':' sm'));sfx(c?'danger':'enemyHit',c?.7:.5);if(c){shake(7);const a=cellA(m);if(a)a.flash(0xc07bff)}refresh();if(d)rec(`${m.cn}${c?G.isJY?'驻留岁气祸乱区':'驻留天灾云域':'源石尘侵蚀发作'}，流失 ${n} 点生命${left?`（剩余 ${left} 层）`:''}`);await wait(c?900:700)},
 async heal({m,h,t}){const a=t?A(t):scene==='map'?cellA(m):null;if(!a)return;if(t)Snd.effectCue('heal',SPEED);else sfx('heal',.8);POP(a,'+'+h,'g');if(t&&FXV()){CombatArt.aid('heal',a);const p=foot(a);petals(p[0],p[1]-p[2]*.05,p[2]*.85,0x9df08a,'plus',620,5);}refresh();await wait(t?380:500)},
 async tonic({m,t}){const a=t?A(t):cellA(m);sfx('heal',.8);POP(a,'理智 +'+(G.on('pipe')?RULE.pipe.san[G.pt(m)]:2),'c');refresh();await wait(500)},
 async cured({m,l,t}){const a=t?A(t):cellA(m);sfx('heal',.8);if(a)POP(a,'解除'+l.map(k=>AIL[k].n).join('、'),'g');refresh();await wait(650)},
 async sick({m,k}){const t=G.B&&G.B.team.find(t=>t.m===m),a=t?A(t):scene==='map'&&cellA(m);if(a)POP(a,AIL[k].n,'e',-20);sfx('error',.7);refresh();toast(`${m.cn} 染上 <b>${AIL[k].n}</b>：${AIL[k].d}`,1700);await wait(1000)},
 async rot({m,g,gone}){sfx('error');refresh();const t=G.B&&G.B.team.find(t=>t.m===m),a=t?A(t):scene==='map'&&cellA(m);if(a)POP(a,gone?'藏品损毁':'藏品腐蚀','e sm',-20);toast(gone?`${m.cn} 的 ${GEAR[g].n} 因二次腐蚀彻底损毁`:`${m.cn} 的 ${GEAR[g].n} 遭受腐蚀，修复前效果失效`,2000);await wait(1000)},
 async used({m,k,t}){sfx(k==='bomb'||k==='ice'?'enemyHit':'equip',.9);const a=t?A(t):cellA(m);if(a)POP(a,fieldItem15(k).n,'c');if(k==='flare'){sync();await camTo({k:mapK()*.62,tilt:tiltOf(mapK()*.62)},420);await wait(500);await camTo(homeAt(G.map.cells[m.cell]),360)}if(k==='bomb'){shake(9);if(FXV())for(const f of G.live()){const p=foot(A(f));boomF(p[0],p[1]-p[2]*.4,p[2]*.8);flames(p[0],p[1],p[2]*.9,620,7,80)}}else if(t&&FXV()){const p=foot(a);if(k==='smoke')for(let i=0;i<3;i++)Fx(900,t=>{for(let j=0;j<6;j++){const r=j+i*2;dot_(FxT,p[0]+Math.cos(r)*p[2]*(.4+t),p[1]-p[2]*.4+Math.sin(r)*p[2]*.5-t*30,p[2]*.35*(1-t*.5),j&1?0xdfe6ea:0xb9c4cb,.8*(1-t))}},i*90);else petals(p[0],p[1],p[2],k==='stim'?0xffb43c:0x9fdcff,'up',640,6)}refresh();toast(`${m.cn} 使用了 ${fieldItem15(k).n}：${fieldItem15(k).d}`,1400);await wait(t?800:600)},
 async warp({m,who,to,scroll,pool}){sfx('ready');for(const o of who)cellA(o).hide=1;toast(pool?m.cn+' 已折跃抵达'+G.map.cells[to].x.n:scroll?m.cn+' 激发高塔折跃盘，已抵达目标格':'紧急撤离信标启动，小队已转运至'+G.map.cells[to].x.n,1600);await camTo(homeAt(G.map.cells[to]),1000);await settle(10);for(const o of who)cellA(o).hide=0;sync();refresh();airOf(G.map.cells[to])},
 async board({m,who,to}){const q=G.map.cells[to];boatAt={x:cx(q),y:cy(q),r:.3,c:to};sync();sfx('drop');dirty=true;await wait(260);const L=who.map(o=>{const a=cellA(o),[x,y,z]=spot(o);return {a,x,y,z,o:[a.x,a.y,a.z]}});camTo(homeAt(q),400);await tween(420,t=>L.forEach(e=>{e.a.x=e.o[0]+(e.x-e.o[0])*t;e.a.y=e.o[1]+(e.y-e.o[1])*t;e.a.z=e.o[2]+(e.z-e.o[2])*t;e.a.hop=Math.sin(t*Math.PI)*.6}),'lin');await settle();sfx('confirm',.6);toast(G.on('ship')?`已登船出海（${BOATS[G.boat.k|0].n}，耐久 ${G.boat.hp}/${G.boat.max}）。航行改用才艺检定，注意规避暗礁与漩涡`:'已登船出海。航行期间每回合移动力 +3，可探索海域物资箱与海上奇遇',2000);refresh();await wait(260)},
 async move({m,q,steps,sea,fly}){await rollFx(q,m.cn+(fly?' 热气球升空':sea?' 航行检定':' 行军检定'),fly?`飞行距离 ${steps} 格`:`移动力 ${steps} 步`,null,isMe(m)?750:850)},
 async step({m,crew=[m],from,to,more,last}){const C=G.map.cells,q=C[to],p=C[from],sl=q.sea&&p.sea,L=crew.map(o=>{const a=cellA(o),[x,y,z]=spot(o);return {a,x,y,z:last||q.jy?z:hFull(q)+(q.sea?.17:.01),o:[a.x,a.y,a.z]}}),bt=sl?sail1(from,to):null;for(const e of L)e.a.face=e.x<e.o[0]-.05?-1:1;if(more)sync();lblD=true;if(!last||isMe(m))camTo(homeAt(q),240);airOf(q);boatMv=1;await tween(sl?230:q.jy&&Math.abs(hFull(p)-hFull(q))>.12?245:190,t=>{for(const e of L){e.a.x=e.o[0]+(e.x-e.o[0])*t;e.a.y=e.o[1]+(e.y-e.o[1])*t;if(q.jy)[e.a.z,e.a.hop]=GardenLift4.step(p,q,t,e.o[2],e.z);else{e.a.z=e.o[2]+(e.z-e.o[2])*t;e.a.hop=sl?0:Math.sin(t*Math.PI)*.34}}if(bt)bt(t)},'lin');boatMv=0;for(const e of L)e.a.hop=0;TrailEffects13.land(q,p,more,last);if(last){for(const e of L)e.a.face=1;await settle()}},
 async idle({m,h}){popM(m,'原地休整 +'+h,'g');sfx('heal',.5);refresh();await wait(700)},
 async camp({m,who,tent,den,it}){if(!den&&!tent)unpin(G.map.cells[m.cell]);sfx('heal');for(const o of who)popM(o,'休整','g');refresh();toast(den?tent?`野战宿营袋层间扎营：全员回复 ${Math.round(RULE.tinder.hp*100)}% 生命，理智 +${RULE.tinder.san} 并解除冻伤`:'临时补给点休整：全员回复 35% 生命，理智 +1':`野战营地休整：范围内友方回复 50% 生命，理智 +1${it?`，搜获${fieldItem15(it).n}`:''}`);await wait(1300)},
 async shatter({u,k}){const a=A(u);sfx('itemMerge');shake(10);if(a){a.flash(0xffffff);burst(a,parseInt(ALTAR[k].c.slice(1),16),20,1.6);POP(a,'圣所庇护抵挡致命伤','g')}refresh();await wait(620)},
 async ambush({m,q,ok,foes}){sfx('leak',.6);await rollFx(q,`${foeN(foes)} 发动伏击`,ok?'提前识破伏击':'遭遇敌方伏击');if(!ok)sfx('error');await wait(300)},
 async rob({f,t,n,k}){POP(A(t),k?`失窃 ${fieldItem15(k).n}`:`失窃 -${n}`,'e sm',-16);sfx('drop',.7);refresh();if(G.on('thief')&&f.esc)toast(`${f.cn}窃得${k?fieldItem15(k).n:n+' 枚源石锭'}，下次行动将携赃逃离；击倒可全额追回`,1700);await wait(560)},
 async drop({m,k}){toast(`${m.cn} 搜获了 <b>${fieldItem15(k).n}</b>`,1200);sfx('pick');refresh();await wait(900)},
 async tail({cell}){sync();sfx('error',.7);toast('“残党尾随”触发：邻近区域刷新了敌方追兵',1400);await wait(1000)},
 async push({u,v,from,to,cross}){
  if(G.B){const before=map2.ordL,now=G.soon(9),who=u.cn+(Formation15.label(u,G.B)?' #'+Formation15.label(u,G.B):'');
   const old=Formation15.position(before,u,G.B.cur),next=Formation15.position(now,u,G.B.cur);
   await EV.order({L:now});const i=map2.ordL.findIndex((x,j)=>j&&x===u);if(i>0)hud.ord.children[i]?.classList.add('shifted');
   rec(who+(v>0?' 行动推迟 ':' 行动提前 ')+Math.round(Math.abs(v))+'，预测行动条 '+old+' → '+next+(cross?'（跨轮）':''))}
  const a=A(u);if(a){POP(a,(v>0?'推迟 ':'提前 ')+Math.round(Math.abs(v))+(cross?' · 跨轮':''),v>0?'c':'g',-18);if(FXV()){const q=bod(a),d=(u.foe?1:-1)*(v>0?1:-1);for(let i=-1;i<2;i++)tracer(q[0]-d*q[2]*.2,q[1]+i*q[2]*.22,q[0]+d*q[2]*(.75-Math.abs(i)*.15),q[1]+i*q[2]*.22,v>0?0x9fc4d8:0xffe100,4,240,(i+1)*30)}}await wait(220)},
 async flee({t,q,ok}){await rollFx(q,t.m.cn+' 掩护撤退',ok?'战术撤退成功':'撤退失败');if(!ok)sfx('error');await wait(120)},
 async fled({B:F,rv,fell=[],sunk}){await flush();toast(`${sunk?'船体损毁，小队被迫弃船':'已脱离战斗'}${fell.length?`（${fell.map(m=>m.cn).join('、')}倒下）`:''}${rv.length?`（救援重伤的${rv.map(m=>m.cn).join('、')}消耗 ${rv.length} 点希望）`:''}`,1700);await wait(500);await leave(F);sync();if(!sunk)boatAt=null;await settle(10);refresh()},
 async pool({who}){sfx('heal');refresh();await note_({k:'pool',c:'#35c4ff',tag:'地下作战区',t:'净化泵站',d:'岩缝里涌出一汪清水。你们洗了洗伤口，喝了几口，坐了一会儿。',hd:'全队状态恢复',cp:[chip('全员回复 35% 最大生命'),chip('净化中毒、侵蚀与冻伤')]})},
 async room({r,b,a,ok,q,g,c,it,l,look,bad,rush,lore}){const w=win_({m:b,k:{trap:'trapr',door:'door',chest:'chest2'}[r],c:r==='trap'?RINGC.danger:RINGC.loot,t:Underground.name(r),d:ROOM[r].d,tag:'地下作战区'});if(q)await rollIn(w,q);if(r==='trap'&&!ok&&!l){res_(w,{ok:0,hd:'拆解失败，机关启动'});await wait(560);if(WN===w)WN=null;if(box.firstChild===w.h)close();return}const h=(l||[]).filter(e=>e[1]);if(r==='door'){
   Snd.detail13(ok?'latch':'jam',SPEED);w.h.classList.add(ok?'release13':'recoil13')
  }
  sfx(ok?'bondUp':h.length?'enemyHit':'pick',r==='door'?.63:1);if(h.length)shake(7);refresh();
  const hd=look?ok?bad?'侦测到箱内异动':'确认安全无虞':'未能看穿虚实':r==='trap'?ok?'成功解除机关，安全通行':h.length?'触发机关受创':'全员闪避通过':r==='door'?ok?a.act==='tool'?'特种破锁器已消耗，闸门开启':q?a.at==='str'?'成功破门':'锁芯已解开':'万能钥匙开启闸门':'闸门未开 · 退回入口':'成功开启宝箱',cp=[c?chip('+'+sumC(c),'mo_',ING):'',it?chip(fieldItem15(it).n,'',itI(it)):'',g?chip(GEAR[g].n+'（待分配）'):'',lore?chip(`学识 +${G.loreGain27(1)}`):'',...h.map(([o,n])=>chip(`${o.cn} -${n} 生命`,'bad',av(o)))].filter(Boolean);res_(w,{ok:look?ok&&!bad:r==='door'?ok:ok||!h.length,hd,t:r==='door'&&!ok?'已通过的房间保留。下次突入可换人、锁定检定格或使用特种破锁器。':look?ok?bad?'此箱确系陷阱，切勿轻动。':'确认无机关伏击，可安全开启。':'未能判明内部状况，需谨慎抉择。':'',cp});await done_(w)},
 async mimic(){sfx('enemyDieHeavy');shake(14);await note_({k:'chest2',c:RINGC.danger,tag:'地下作战区',t:'拟态陷阱触发',d:'箱盖猛然弹开，里面的东西比你们更早做好了准备！',bad:1,hd:'遭遇埋伏，准备迎战'})},
 async denOut({x,force,retry12,spent6}){
   if(spent6){
    sync();refresh();
    Vault5.returning(jyCoord5(x.pos)+' · '+jyNode5(x,x.pos,true)[0],x.maze5.once);return
   }
  if(retry12){
   const msg=x.maze5?.once?'未能镇抚，小队退出是非境。':retry12==='fight'?'守军仍在，整备后可从这一间重新挑战。':'小队已退回入口，下次从'+Underground.name(retry12)+'重试。';
   rec(msg);toast(msg,2500);sync();await wait(700);return
  }
  toast(force?`紧急撤离信标启动，小队已强行撤出${x.n}，据点内部已重置`:'小队已自'+x.n+'战术撤离',1700);if(force){await camTo(homeAt(G.map.cells[(G.cur||G.lead()).cell]),700);await settle(10);sync()}await wait(900)},
 async jyShut8({x,cell,quest}){
  const q=G.map.cells[cell];unpin(q);q.x0=null;q.dec=null;dirty=lblD=true;repin();refresh();
  const msg=x.n+' · 洞口已合拢'+(quest?'，相关平息委托一并撤销':'');rec(msg);toast(msg,1900);await wait(900)
 },
 async denDone({m,x,c}){Underground.leave();const q=G.map.cells[m.cell];unpin(q);q.x0=null;q.dec=null;dirty=lblD=true;sfx('settlementTeam',.7);shake(10);refresh();repin();if(G.practice){await note_({k:'chest3',c:RINGC.heal,tag:'地牢加练',t:'已肃清 '+x.n,d:'演练宝箱已开启。正式远征中，清除陆地祸源可以延后天灾、削弱最终首领。',hd:'分配战利品',cp:[chip('+'+sumC(c),'mo_',ING)]});return}await note_({k:'chest3',c:RINGC.heal,tag:x.jy?'是非境 · 镇抚完成':x.cave?'海蚀洞肃清':'祸源肃清',t:(x.jy?'已镇抚 ':'已肃清 ')+x.n,d:x.jy?'月洞门重新敞开。树洞里的低语渐渐平息，众人沿红木栈道回到园中。':x.cave?'守在洞里的东西都散了。潮水退去，露出被封存的遗物。':G.on('scourge')?'守军已经溃散，埋在深处的密文板重见天日。':G.pace()>=x.at?`坍缩范式“${WOE[x.w].n}”已彻底消散。`:`祸源在苏醒之前便已平息，“${WOE[x.w].n}”不会出现。`,hd:'小队轮分通关战利品',cp:[chip(`学识 +${G.loreGain27(x.cave?2:3)}`),x.cave?'':G.on('chaos')||G.on('scourge')?chip('密文板待处置'):chip(hopeT()+' +1'),chip('+'+sumC(c),'mo_',ING),x.cave?'':chip('最终首领削弱'),x.cave?'':chip((G.isJY?'岁气淤积延后 ':'天灾降临延后 ')+G.daySpan()+' 轮')].filter(Boolean)})},
 async buy({m,x,g,heal,cure,kit,by,hope,sell,sold,up,to,fuse,redo,mend,pipe,mind,boat,hullfix,merc,soul,xpCost}){sfx(sell||sold?'sell':heal||hope||cure||mind||soul?'heal':up||fuse||mend||pipe||hullfix?'equip':'buy');refresh();Watch16.fresh();if(boat!==undefined){boatAt=null;sync();dirty=true}const t=pipe?`${to.cn}的药用器皿已升级为${PIPES[pipe]}（${pipe} 级）`:mind?`${to.cn}完成冥想，理智完全恢复`:boat!==undefined?`${BOATS[boat].n}已停泊于港口，可随时登船出海`:hullfix?'船体修缮完毕，耐久已回满':merc?`${merc.cn}已受雇随队，协战 ${RULE.merc.n_} 场战斗`:soul?`${to.cn}已转运归队${xpCost?` · ${m.cn} 经验 −${xpCost}`:''}`:up?`精炼完成：${GEAR[up].n}（${to.cn}）`:fuse?`熔铸获得 <b>${GEAR[fuse].n}</b>，已存入个人背包`:mend?`已修复 ${mend} 件腐蚀藏品`:redo?'商铺库存已刷新':kit?`${fieldItem15(kit).n}已存入${by.cn}的行囊`:g?`${GEAR[g].n}${to?'已由'+to.cn+'装备':'已存入个人背包'}`:hope?`重燃信标：${hopeT()} +1`:heal?'已完成个人休整，本次行动结束':'';
  // 队友买卖了什么，大家都看得到，也记进记录里
  const deal=sell?'售出 '+GEAR[sell].n:sold?'售出 '+fieldItem15(sold).n:cure?'接受医疗净化':kit?'购入 '+fieldItem15(kit).n+(by&&by!==m?'，交给 '+by.cn:''):g?'购入 '+GEAR[g].n+(to&&to!==m?'，由 '+to.cn+' 装备':''):redo?'刷新了商铺库存':fuse?'熔铸获得 '+GEAR[fuse].n:heal?'在此休整':t;
  if(!m||mine(m)){if(t)toast(t,1300);return}
  if(deal){const s=`${m.cn} ${deal}`;rec(s);toast(`<b>${m.cn}</b>　${deal}`,1900)}},
 async took({m,j}){sfx('pick');sync();refresh();toast(`${mine(m)?'':m.cn+' '}已承接委托：${jT(j)}（坐标已标记于沙盘）`,1900)},
 async ride({m,who,from,to,path}){const L=who.map(cellA),C=G.map.cells;sfx('ready');refresh();if(!who.some(o=>o.human)){toast(`${m.cn} ${G.isJY?gardenRideName15(path):'搭乘专列'}前往 ${C[to].x.n}`,1500);for(const a of L)a.hide=1;await wait(600);await settle(10);for(const a of L)a.hide=0;sync();return}
  const direction=G.isJY&&GardenLift4.route(path);
  if(direction&&!StrikeArt.reduce())return GardenLift4.play(direction,to,who,L,path);
  for(const a of L)a.hide=1;const line=G.isJY?gardenRail15(path):path,p=line.map(i=>C[i]),xs=p.map(cx),ys=p.map(cy),k=Math.max(kMin(),Math.min(NEAR-1,(vw*.6)/Math.max(8,Math.max(...xs)-Math.min(...xs)),(vh*.55)/Math.max(8,Math.max(...ys)-Math.min(...ys))));rideFx={p:line,t:0,c:'#ffe100'};await camTo({x:(Math.min(...xs)+Math.max(...xs))/2,y:(Math.min(...ys)+Math.max(...ys))/2,k,tilt:tiltOf(k)},480);await tween(700+path.length*150,t=>{rideFx.t=t},'io');rideFx=null;lblD=true;airOf(C[to]);sync();await settle(10);for(const a of L)a.hide=0;await camTo(homeAt(C[to]),760)},
 async battle({B:F,re}){map2.fight=F;if(G?.jy6)Underground.forFight6(F);
  Snd.prime(F.team.flatMap(t=>[GEAR[t.m.eq.w].kd,SKK[t.m.k],t.m.k==='hsguma'?'shield':'',t.m.k==='snhunt'?'beast':'']),F.foes,F.team);
  if(GB){GB=null;close()}await wait(200);sfx('deploy');setBar();tipE.className='';const cv=$('#cut');cv.className='on';await wait(300);scene='arena';if(F.den||F.j5?.gate?.region==='now')Underground.enterBattle();Formation15.place(F,true);airOf(F.den?null:F.q);
  // 器伥倒下会碎落小物件，先把它们的小人取来
  for(const f of F.foes)if(G.jyF&&JY_PROPS8[f.d.jx]?.[0])skel('enemy_'+JY_PROPS8[f.d.jx][0]+'_jy8').catch(()=>{});
  F.team.forEach((t,i)=>{const q=Formation15.cell(arena,map2.SA[i]);t.a=new Actor(t.m.d.id,{x:cx(q),y:cy(q),z:hFull(q),arena:1});t.home=[cx(q),cy(q)]});F.foes.forEach((f,i)=>mkFoe(f,i));await Promise.all([...F.team,...F.foes].map(u=>u.a.ready));
  if(F.garden2)for(const f of F.foes)GardenFightUI.pose(f);
  if(!map2.cam0)map2.cam0={...cam};
  if(map2.portraitView!==port())Formation15.place(F,true);
  const P=map2.portraitView,lens=arenaLens(F);
  Object.assign(cam,lens,{k:lens.k*(StrikeArt.reduce()?1:P?.964:.86)});
  basis();hpBars(F);hud.classList.add('fight');Snd.bgm(F.boss||F.sg||F.kr?'boss':'fight');document.body.classList.add('fight');cv.className='';camTo({k:lens.k},760);if(re)return;F.team.forEach(t=>t.a.start());
  for(const u of F.foes){CombatArt.boss(u,'in');if(u.a?.sui6)SuiArt6.deploy(u.a)}
  if(F.foes.some(u=>u.d.boss||u.d.sg||u.d.big))Snd.effectCue('boss',SPEED);
  toast([(F.sg?'灾厄首领：':F.kr?'海嗣巨兽来袭：':F.den?`${F.q.x?.maze5?[F.q.x.n,jyCoord5(F.q.x.in),F.den===3?'深处':F.den<3?'守卫':F.j5.chief?'险路恶敌':'祸乱'].join(' · '):['第一层','第二层','核心深处'][F.den-1]||'无尽返场'}：`:'')+`Lv ${F.lv} `+F.foes.map(f=>f.cn).filter((n,i,a)=>a.indexOf(n)===i).join('、'),F.side?'邻格敌军已增援合流':'',F.edge>0?'<b>战术伏击成功：敌方首轮行动大幅推迟</b>':F.edge<0?'<b>遭受先手压制：敌方抢先行动</b>':'',F.slow?`<b>“非线性移动”生效：${F.slow.cn}首轮推迟</b>`:''].filter(Boolean).join('<br>'),F.edge||F.slow||F.side?2000:1300);await wait(860)},
 async order({B:F,L}){
  // 推条只刷新预告，真正交棒时再等上个单位的突进和援护完成。
  if(F&&jobs.length)await flush();
  if(F)restoreBattleView15(F);
  html24(hud.ord,Order17.html(L,F||G.B));
  map2.ordL=L;refresh()
 },
 async win({B:F,rv,xp,fell=[]}){await flush();setBar();hud.ord.innerHTML='';map2.ordL=[];sfx('win');toast(F.boss?F.final3?.id>1?JY_DATA3.ends[F.final3.id].stage+'　·　作战完成':G.isJY?'承梁已解，易授玉尺「未建尺」。':'“萨米的意志”认可了你们！':`战斗胜利！参战全员 +${xp} 经验${rv.length?`<br>${rv.map(m=>m.cn).join('、')}重伤复苏（希望 -${rv.length}）`:''}${fell.length?`<br><b>${fell.map(m=>m.cn).join('、')}倒下，求救信标已留在原地</b>`:''}`,fell.length?2400:1600);await wait(700)},
 async battleClose10({B:F}){if(!F.boss){await leave(F);if(!F.den)unpin(F.q)}},
 async lose({B:F,home,end,evac,fell=[]}){await flush();sfx('lose');await wait(500);const LF=G.on('life');await note_({k:LF?'tomb':'gate',c:RINGC.danger,tag:'作战失利',t:end?LF?'小队全员倒下，远征失败':'希望耗尽，远征失败':LF?fell.map(m=>m.cn).join('、')+'倒下':'小队重创撤退',d:evac?'全员倒下，医疗队消耗 1 次支援，将一名干员转运至最近的安全城镇。':end?LF?'参战干员已全数倒下，通讯信号中断。':'小队已无力继续远征，立即执行紧急撤离。':LF?`求救信标已留在原地，存活的队友抵达后可消耗 1 次医疗支援将其救起（剩余 ${G.hope} 次）；城市诊所亦可消耗本级经验或源石锭转运。`:`小队互相掩护撤回了${G.map.cells[home].x?G.map.cells[home].x.n:'最近的城市'}重整防线。`,bad:1,hd:end||LF?'':'希望 -2'});await leave(F);sync();boatAt=null;await settle(10);await camTo(homeAt(G.map.cells[F.team[0].m.cell]),700);refresh()}
,
 /* 被动起作用了：赶路时冒个泡，打架时飘个字 */
 async perk({m,t,n,d,cell}){if(t){if(A(t))POP(A(t),n+' '+d,'c',-14);refresh();await wait(160);return}if(cell!=null)sync();popM(m,n+'：'+d,'g');rec(`${m.cn}的“${n}”：${d}`);sfx('pick',.6);refresh();if(cell!=null&&isMe(m)){const b={x:cam.x,y:cam.y,k:cam.k,tilt:cam.tilt};await camTo(homeAt(G.map.cells[cell]),600);await wait(700);await camTo(b,500)}else await wait(620)},
 /* 主线做完一步：横幅报喜，给了什么都列出来 */
 async mqDone({st,s,rw,got}){refresh();sync();sfx('bondUp');const cp=[rw.coin?chip(`全员 +${rw.coin}`,'mo_',ING):'',...got.map(([o,k])=>chip(`${fieldItem15(k).n}（${o.cn}）`,'',itI(k))),rw.hope?chip(hopeT()+' +'+rw.hope):'',rw.calm&&G.on('chaos')?chip('坍缩 -'+rw.calm):'',rw.up?chip('全员主武器精炼 +1'):'',rw.heal?chip('全员生命与理智完全恢复'):'',rw.relic?chip(`全队轮分 1 件${poolLabels13[rw.relic]}藏品`):''].filter(Boolean);rec(`阶段目标完成：${st.n}。${cp.map(plain).join('，')}`);await banner_({tag:`主线 ${s+1}/${G.story.length} 完成`,t:st.n,cp,ok:1})},
 /* 小队共用的回收凭证。推进后由凯尔希和任务联系人接续通讯。 */
 async found11({n,k,cell}){
  if(k==='log')unpin(G.map.cells[cell]);
  rec('主线 · 收到'+n);top();if(!fastT()){sfx('pick',.65);toast('任务物品　<b>'+n+'</b>　·　小队共用',1500);await wait(650)}
 },
 async mq({s,late}){const st=G.step;top();repin();lblD=true;if(!late&&st.has(G))return;   /* 已经顺手做完的，就不用再交代一遍 */
  if(late)await banner_({tag:'计划变更',t:st.n,d:'暴风雪正在减弱。可以先到察帕特恢复全队状态，或直接前往原初之地！'});
  else if(G.isJY)await talk(st.say,{speaker:st.speaker});
  else await talk(st.say.map(t=>t.replace('{D}',daysToStorm())),{speakers:[null,st.contact]});
  if(!fastT()&&!late&&!G.B){toast('下一阶段目标：'+st.n);sfx('pick',.7)}hud.goal.classList.remove('new');void hud.goal.offsetWidth;hud.goal.classList.add('new');top()}
});
