/* 《为了吾王》那一套新机制的窗口和演出：灾厄、混沌、奇观、嘉年华、接力检定、生命池、战斗里的新异常。
   窗口沿用 tile.js 的那一套（win_ / res_ / done_），这里只补内容 */
let RLW=null;
const backB=(O,t,r,go)=>{const b=el(`<div class="bs"><button class="lv">${t}</button>${go?`<button class="go">${go}</button>`:''}</div>`,O);return b},wshut=()=>{const w=WN;WN=null;if(w&&box.firstChild===w.h)close()},scN=x=>G.enemies[G.scourges[x.w].f].cn;
const glance=async(cell,ms=700,k=.8)=>{const b={x:cam.x,y:cam.y,k:cam.k,tilt:cam.tilt};await camTo(homeAt(G.map.cells[cell],mapK()*k),620);repin();await wait(ms);return ()=>camTo(b,560)};
// 奇数行向右错半格。方向按地图投影，距离按六角格计算，行列从 1 开始。
function balloonLocation15(origin,park){
 const dx=park.c-origin.c+((park.r&1)-(origin.r&1))*.5;
 const sector=Math.round(Math.atan2((park.r-origin.r)*1.5,dx*Math.sqrt(3))*4/Math.PI);
 const way=['正东','东南','正南','西南','正西','西北','正北','东北'][(sector+8)%8];
 return (origin.i===park.i?'本格':way+' '+hexd(origin,park)+' 格')+'（第 '+(park.r+1)+' 行，第 '+(park.c+1)+' 列）'
}
// 交易窗口打开后仍展示本次停靠点，避免降落提示在进城时消失。
function townDock15(m){
 const origin=G.q(m),C=G.map.cells;
 const p=(G.map.balls||[]).map(i=>C[i]).find(q=>q?.x?.t==='ball'&&q.x.landing15===origin.i&&q.x.nw===G.tn);
 if(!p)return '';
 return '<div class="townDock15" role="status">'+ico('ball')+'<span>热气球停在 <b>'+balloonLocation15(origin,p)+'</b></span><small>离开后可在战略简报定位</small></div>'
}
function balloonReport15(m){
 const C=G.map.cells,latest=(G.map.balls||[]).map(i=>C[i]).filter(p=>p?.seen&&p.x?.t==='ball'&&p.x.landing15!=null)
  .sort((a,b)=>b.x.nw-a.x.nw||a.i-b.i)[0];
 if(!latest)return '';
 return '<button type="button" class="dock15" data-go="'+latest.i+'">'+ico('ball')+'<span><b>热气球停靠点</b><small>距'+m.cn+' '+balloonLocation15(C[m.cell],latest)+'</small></span><em>定位</em></button>'
}
Object.assign(TILE,{
 haunt:({m,x})=>{const S=G.scourges[x.w],q=G.map.cells[G.scgAt(x)??m.cell];return {k:'haunt',c:RINGC.danger,tag:x.up?'灾厄首领':'盘踞之地',t:`${G.enemies[S.f].cn} · Lv ${G.slv(x)}`,d:`${x.up?`该灾厄已苏醒，“${WOE[x.w].n}”正持续影响整片大陆。`:`灾厄仍潜伏于${S.h}，${scourgePaceText()}，将于 ${wakeText(x.at)} 苏醒。`}${G.enemies[S.f].tip}。<br><small>必定掉落唯一传说：<b>${GEAR_[S.uq].n}</b>（${GEAR_[S.uq].d}）</small>`}},
 cult:({x})=>({k:'cultal',c:RINGC.cloud,t:WON.cult.n,d:WON.cult.d+'<br><small>取下后可择一：坍缩 -1、医疗支援 +1 或驱散一名灾厄。命中不足 2 格会使坍缩 +1；其余失败将遭受反噬，次日方可再次尝试。</small>'}),
 hero:({m,x})=>({k:'hero',c:RINGC.boon,t:WON.hero.n,d:WON.hero.d}),
 ball:()=>({k:'balloon',c:RINGC.event,t:WON.ball.n,d:WON.ball.d+'<br><small>支援范围内的陆上友方一同升空。落点有设施时，热气球停到最近空地，可从战略简报定位。</small>'}),
 fair:({m,x})=>{const h=G.holder(m,'ftic');return {k:'fair',c:RINGC.cloud,t:WON.fair.n,d:`${WON.fair.d}<br><small>每项游戏每次驻留限参与 1 回，均不可消耗理智锁格。${h?`${h.cn}持有 ${h.pk.ftic} 张请柬。`:`小队未持有请柬，现场购票需 ${G.fairc()} 源石锭（当前 ${m.coin}）。`}</small>`}}});
Object.assign(OP2,{
 haunt(w,{x,who,m,me,r,O}){const l=who||G.crew(G.q(m)),s=safe({t:'haunt',foes:[G.scourges[x.w].f,...G.scourges[x.w].mn]},l,G.slv(x));O.insertAdjacentHTML('beforeend',`<div class="fl">${foeRow([G.scourges[x.w].f,...G.scourges[x.w].mn],0,G.slv(x))}</div><div class="crew">${G.team.map(o=>l.includes(o)?`<span>${av(o)}<b>${o.cn}</b><lv-b>Lv ${o.lv}</lv-b></span>`:`<span class="far">${av(o)}<b>${o.dead?'已倒下':'超出范围'}</b></span>`).join('')}<em class="${s[0]}">${s[1]}</em></div>`);if(!me||!r)return;const b=backB(O,x.out?'暂避锋芒':'撤离',r,'发起讨伐');$('.lv',b).onclick=()=>{sfx('click');wshut();r(false)};$('.go',b).onclick=()=>{sfx('confirm');wshut();r(true)}},
 cult(w,{x,row,me,r,O}){row(0,{n:'取下密文板',s:'',go:'尝试',off:!me,at:x.at,c:4,need:3},f=>({act:'try',focus:f}));if(me&&r)$('.lv',backB(O,'离开祭坛')).onclick=()=>{sfx('click');r({act:'leave'})}},
 hero(w,{m,me,r,O}){O.insertAdjacentHTML('beforeend',`<div class="cps">${chip('理智上限 -1（永久）','bad',ico('mind'))}${chip(`经验约 +${G.heroXp(m)}`,'xp')}</div>`);if(!me||!r)return;const b=backB(O,'保留心神',r,`${m.cn} 献上心神`);$('.lv',b).onclick=()=>{sfx('click');r(false)};$('.go',b).onclick=()=>{sfx('confirm');b.remove();r(true)}},
 ball(w,{row,me,r,O}){row(0,{n:'点火升空',s:'基础飞行 2 格，每命中 1 格再 +1 格。',go:'升空',off:!me,at:'luk',c:6,need:0},f=>{wshut();return {act:'fly',focus:f}});if(me&&r)$('.lv',backB(O,'暂不搭乘')).onclick=()=>{sfx('click');r({act:'leave'})}},
 fair(w,{m,x,row,me,r,O}){const D=x.done||{},pay=!!G.holder(m,'ftic')||m.coin>=G.fairc();Object.keys(FAIR).forEach((k,i)=>{const F=FAIR[k],dn=!!D[k];row(i,{n:F.n+(dn?'（已参与）':''),s:k==='trial'?'连续遭遇战，敌军逐场增强并伴随丰厚报酬，每场结束后可随时终止。':F.t.map((t,n)=>`${n} 格 ${t}`).join('，')+'。',go:dn?'已参与':'参与',off:!me||dn||!pay,at:dn||!F.s?null:'luk',c:F.s,need:0,nf:1},()=>{if(k==='trial')wshut();return {act:'play',k}})});w.h.classList.add('f-fa');if(me&&r)$('.lv',backB(O,'离开剧团')).onclick=()=>{sfx('click');r({act:'leave'})}}});
Object.assign(ASK,{haunt:askW,cult:askW,hero:askW,ball:askW,fair:askW,
 /* 混沌装置：三选一 */
 device({m,opts,from}){return new Promise(r=>{const X=[...G.scgs()],s=X.filter(x=>x.up)[0]||X.sort((p,q)=>p.at-q.at)[0],N={chaos:['chaos','抑制坍缩',G.ca.n>0?`坍缩 -1（当前 ${G.ca.n}/${RULE.chaos.full}）`:'当前没有坍缩，将下一坍缩节点向后推迟','#c58bff'],life:['heal','联络医疗部',`${hopeT()} +1（当前 ${G.hope}）`,'#ff8b95'],scg:['skull','驱散灾厄',s?`${scN(s)}（Lv ${G.slv(s)}${s.up?'，已苏醒':`，${wakeText(s.at)} 苏醒`}）将直接消散，不掉落传说装备`:'','#ff6b74']},h=el(`<div class="card f-dv"><header>${pic('cultal',RINGC.cloud)}<div><h3>处置密文板</h3><p>${{item:'密文板已激活',altar:'祭坛上的密文板已取下',den:'埋在据点深处的密文板重见天日'}[from]||'密文板已就绪'}，仅可择其一项执行。</p></div></header><div class="f-d3">${opts.map(k=>`<button data-k="${k}" style="--c:${N[k][3]}">${ico(N[k][0])}<b>${N[k][1]}</b><small>${N[k][2]}</small></button>`).join('')}</div></div>`);$$('[data-k]',h).forEach(b=>b.onclick=()=>{sfx('confirm');close();r(b.dataset.k)});wshut();open(h)})},
 mourn({m,o}){return new Promise(r=>{const h=el(`<div class="card f-mo"><header>${pic('tomb','#8fa0a8')}<div><h3>${o.cn} 的求救信标</h3><p>消耗 1 次医疗支援可将其就地救起，恢复 ${Math.round(RULE.life.hp*100)}% 最大生命与 ${RULE.life.san} 点理智。</p><p class="f-lp">${ico('heal')}医疗支援 <b>${G.hope}</b> → <b>${G.hope-1}</b></p></div></header><div class="bs"><button class="lv">暂不救起</button><button class="go">救起 ${o.cn}</button></div></div>`);$('.lv',h).onclick=()=>{sfx('click');close();r(false)};$('.go',h).onclick=()=>{sfx('confirm');close();r(true)};open(h)})},
 trial({m,n}){return new Promise(r=>{const h=el(`<div class="card f-mo"><header>${pic('fair',RINGC.cloud)}<div><h3>无尽返场 · 已通过 ${n} 场</h3><p>下一场敌军强度提升${n%2?'，胜利后额外掉落装备':''}。倒下同样按医疗支援规则结算，可就此谢幕并保留全部收获。</p></div></header><div class="crew big">${G.near(m.cell,3).filter(o=>!o.dead).map(o=>`<span>${av(o)}<i class="hp"><u style="width:${o.hp/G.maxhp(o)*100}%"></u><em>${o.hp}/${G.maxhp(o)}</em></i><i class="sa">${sanH(o)}</i></span>`).join('')}</div><div class="bs"><button class="lv">就此谢幕</button><button class="go">挑战第 ${n+1} 场</button></div></div>`);$('.lv',h).onclick=()=>{sfx('click');close();r(false)};$('.go',h).onclick=()=>{sfx('confirm');close();r(true)};open(h)})},
 relay(d){return new Promise(r=>{const w=relW(d),c=$('.f-rn',w.h);c.innerHTML='';optRow(c,{n:RELAY[d.r].n,s:'',go:'投掷',m:d.m,at:d.at,c:d.spec.slots,need:d.spec.perfect?d.spec.slots:0,stay:1,fn:f=>{$$('button',c).forEach(b=>b.disabled=true);r({focus:f})}})})}});
/* ---------- 接力检定：一个窗口从头用到尾 ---------- */
function relW({r,x,who,l=[],at,m,attempt=1}){if(!RLW||!RLW.h.isConnected){WN=null;const h=el(`<div class="card f-re"><header>${pic(r==='vault'?'vault':'relay',r==='vault'?RINGC.loot:RINGC.danger)}<div><h3>${Underground.name(r)}${attempt>1?' · 第 '+attempt+' 次':''}</h3><p>${ROOM[r].d}</p><p class="f-rt"></p></div></header><div class="f-rl"></div><div class="f-rn"></div><div class="rz"></div></div>`);open(h);RLW={h,r,who,rz:$('.rz',h)}}
 const {n,slots,perfect,need:nd,best:bs}=G.relaySpec12(x,r,who.length),k=l.reduce((s,e)=>s+e.q.k,0);$('.f-rt',RLW.h).innerHTML=`全队累计命中 <b>${k}</b>/${n}　${perfect?'仅限大成功 · 全队每格须命中':`达到 ${nd} 格通过，${bs} 格为完美协同`}`;$('.f-rl',RLW.h).innerHTML=who.map((o,i)=>{const e=l.find(e=>e.m===o);return `<div class="${e?'ok':m===o?'on':''}">${av(o)}<span><b>${o.cn}</b><small>${e?AT[e.at]+'检定':m===o?AT[at]+'检定进行中':'等待接力'}</small></span><em>${e?e.q.l.map(v=>`<i class="${v?'on':''}"></i>`).join(''):'<i></i>'.repeat(slots)}</em></div>`}).join('');return RLW}
Object.assign(EV,{
 /* ---------- 大地图：时间轴、混沌、灾厄 ---------- */
 async buyStep({m,steps}){sfx('pick',.6);popM(m,'理智 -1 · 移动力 +1','c');refresh();await wait(isMe(m)?160:320)},
 async shut({m,x}){sfx('error',.7);toast(x.t==='night'?'夜市尚未开张，仅于入夜后营业':x.sg?`${G.enemies[G.scourges[x.sg].f].cn}封锁了${x.n}的城门，须先行击退或驱散`:'当前无法进入',1800);await wait(700)},
 async chaos({d,cut,why}){top();refresh();const n=G.ca.n,F=RULE.chaos.full,src={den:'祸源已平息',sanctuary:'圣所祈祷',item:'密文板已沉寂',dev:'密文板已沉寂',fair:'剧团的命运裁定',altar:'祭坛反噬',job:'委托达成',mq:'主线推进'}[why]||'';if(d>0){shake(12);sfx('leak');await note_({k:'ch_cur',c:RINGC.cloud,bad:1,tag:n>=F?'重度坍缩':'坍缩节点',t:n>=F?'坍缩已满，进入重度坍缩':`坍缩攀升至 ${n}/${F}`,d:(why==='time'?'时间轴抵达坍缩节点，异常读数再度攀升，周边地块出现坍缩侵蚀。':`${src}，坍缩值随之攀升，周边地块出现坍缩侵蚀。`),hd:chT(n),s:'平息祸源、取下密文板、完成“降低坍缩”委托或推进主线均可降低坍缩。'});sync();return}
  if(!d&&!cut)return;sfx('bondUp',.8);toast(`${src?src+'：':''}${d<0?`坍缩 ${d}（当前 ${n}/${F}）`:''}${d<0&&cut?'，':''}${cut?'下一坍缩节点已推迟':''}`,1800);await wait(1100)},
 async doom({l}){sfx('danger',.8);shake(9);for(const [m,n] of l)popM(m,'重度坍缩 -'+n,'e');refresh();toast(l.length===G.crewA.length?'重度坍缩：全员流失生命，尽快消除坍缩':'重度坍缩：帐篷外干员流失生命，尽快消除坍缩',1500);await wait(1000)},
 async beastUp({cell}){sync();sfx('leak');shake(12);const b=await glance(cell,500);toast('孽罪奇美拉现世，正盘踞于小队附近',1800);await wait(1100);await b()},
 async wonder({k,cell,to}){sync();sfx('bondUp',.8);const b=await glance(cell,400);toast(`<b>${WON[k].n}</b>已出现于小队周边，停留至第 ${((to-1)>>1)+1} 天${k==='night'?'，仅入夜后营业':''}`,2200);await wait(1300);await b()},
 async roam({x,from,to}){unpin(G.map.cells[from]);unpin(G.map.cells[to]);sync();repin();const n=Math.min(...G.crewA.map(m=>hexd(G.q(m),G.map.cells[to])));rec(`${scN(x)}在大地图游荡，距小队 ${n} 格`);if(n<=9){sfx('drop',.6);toast(`${scN(x)}正在逼近，距小队 ${n} 格`,1300);await wait(620)}},
 async siege({x,cell}){top();sync();sfx('leak');shake(10);const b=await glance(cell,300);const t=G.map.cells[cell];unpin(t);repin();await note_({k:'haunt',c:RINGC.danger,bad:1,tag:'城市受困',t:`${scN(x)}围困了${t.x.n}`,d:'城门已被封锁，城内全部服务与专列停运。',hd:'击败或驱散该灾厄方可解围'});await b()},
 async hunted({x,m,cell}){sync();sfx('leak');shake(14);await camTo(homeAt(G.map.cells[cell]),500);toast(`${scN(x)}追上了${m.cn}，强制交战！`,1700);await wait(1100)},
 async scgDown({x,m,who,g,c}){const q=G.q(m);unpin(q);q.x0=null;sync();repin();top();refresh();sfx('settlementTeam',.8);shake(12);await note_({k:'haunt',c:RINGC.loot,tag:'灾厄平息',t:`已击败${scN(x)}`,d:x.up?`坍缩范式“${WOE[x.w].n}”已彻底消散。`:`灾厄在苏醒之前便已平息，“${WOE[x.w].n}”不会出现。`,hd:'唯一'+gearGrade12(GEAR[g])+'装备已入手',cp:[chip(GEAR[g].n,'',`<q class="f-gi ${gearClass12(GEAR[g])}">${gi(g)}</q>`),chip('+'+sumC(c),'mo_',ING),chip(hopeT()+' +1'),chip(`学识 +${G.loreGain27(2)}`)]})},
 async banish({x,cell}){const q=G.map.cells[cell];unpin(q);const b=await glance(cell,300);sfx('itemMerge');shake(9);sync();repin();top();refresh();toast(`${scN(x)}已被密文板驱散${x.up?`，“${WOE[x.w].n}”随之消散`:''}`,1900);await wait(1200);await b()},
 async lifeUp({m,n}){sfx('bondUp');top();popM(m,`${hopeT()} +${n}`,'g');toast(n?`${hopeT()} +${n}（当前 ${G.hope}）`:hopeT()+'已达上限',1400);await wait(900)},
 async fell({m,why}){sfx('charDie');refresh();sync();await settle(10);wshut();await note_({k:'tomb',c:'#8fa0a8',bad:1,tag:'干员倒下',t:`${m.cn}已倒下`,d:why==='fair'?'命运给出了最残酷的裁定，台下的掌声没有停。':'生命体征微弱，求救信标留在原地。',hd:G.hope>0?`队友抵达求救信标后，可消耗 1 次医疗支援将其救起（剩余 ${G.hope} 次）`:'医疗支援已用尽，可在城市诊所用本级经验或源石锭转运'})},
 async rise({m,o,how}){sync();const a=cellA(o);a.hide=0;await settle(10);refresh();sfx('bondUp');if(scene==='map'&&a){a.flash(0xfff0b0);burst(a,0xfff0b0,18,1.5);POP(a,'救起','g big')}if(how==='evac')toast(`医疗队已将 ${o.cn} 转运至安全城镇，支援剩余 ${G.hope} 次`,1900);else if(how!=='soul')toast(`${m.cn}救回了${o.cn}（医疗支援剩余 ${G.hope}）`,1700);await wait(1000)},
 async study({m,k,xp}){popM(m,`经验 +${xp}`,'g');sfx('pick');refresh();toast(`${m.cn} 服用了 ${fieldItem15(k).n}，获得 ${xp} 点经验`,1300);await wait(700)},
 /* ---------- 航海 ---------- */
 async hull({n}){top();refresh();const b=G.boat;if(!b)return;if(n<0){shake(8);sfx('enemyHit')}else sfx('equip');toast(`船体耐久 ${n>0?'+':''}${n}（${b.hp}/${b.max}）${b.hp<=0?'，船只正在沉没！':''}`,1400);await wait(700)},
 async wreck({m,who,l,to}){wshut();shake(18);sfx('leak');toast(`船只沉没！${who.map(o=>o.cn).join('、')}被海浪卷回陆地，各流失 50% 最大生命`,2600);await wait(900);boatAt=null;for(const o of who)cellA(o).hide=1;await camTo(homeAt(G.map.cells[to]),900);await settle(10);for(const o of who)cellA(o).hide=0;for(const [o,n] of l)popM(o,'-'+n,'e');sync();refresh();airOf(G.map.cells[to]);await wait(700)},
 async drift({m,from,to}){const q=G.map.cells[to];sfx('leak',.6);boatAt={x:cx(q),y:cy(q),r:boatAt?boatAt.r:.3,c:to};camTo(homeAt(q),420);await settle(420);sync();dirty=true;toast('洋流紊乱：船只被冲离航线',1400);await wait(700)},
 async krakUp({m}){wshut();sfx('leak');shake(20);toast('海面骤然翻涌，海嗣巨兽的触肢缠住了船舷！',1800);await wait(1300)},
 /* ---------- 奇观 ---------- */
 async cult({m,x,q,ok}){const w=curW({m,x});if(!mine(m)){picked_(w,0);await wait(700)}await rollIn(w,q);sfx(ok?'bondUp':'error');if(ok)unpin(G.map.cells[m.cell]);refresh();res_(w,{ok,hd:ok?'成功取下密文板':'检定失败',t:ok?'祭坛的共鸣戛然而止，密文板落入手中。':q.k<=1&&G.on('chaos')?'密文骤然扭曲，坍缩从裂纹里涌了出来。':'祭坛的反噬席卷而来，明日方可再次尝试。'});await done_(w)},
 async hero({m,x,xp}){const w=curW({m,x});sfx('bondUp');refresh();res_(w,{hd:`${m.cn} 听完了英雄的一生`,cp:[chip(`经验 +${xp}`,'xp'),chip('理智上限 -1','bad')]});await done_(w)},
 async fly({m,who,from,to,park=to}){wshut();sfx('ready');unpin(G.map.cells[from]);const q=G.map.cells[to],L=who.map(o=>{const a=cellA(o),[x,y,z]=spot(o);return {a,x,y,z,o:[a.x,a.y,a.z]}});camTo(homeAt(q),1300);await tween(1300,t=>{for(const e of L){e.a.x=e.o[0]+(e.x-e.o[0])*t;e.a.y=e.o[1]+(e.y-e.o[1])*t;e.a.z=e.o[2]+(e.z-e.o[2])*t;e.a.hop=Math.sin(t*Math.PI)*2.6}},'io');for(const e of L)e.a.hop=0;sfx('drop');sync();airOf(q);await settle();const dock=G.map.cells[park];
  toast(`小队已在${esc(q.x?.n||q.pl?.n||'目标地块')}降落<br><b>热气球停在${balloonLocation15(q,dock)}</b><br>打开战略简报可定位停靠点`,4200);
  await wait(park===to?500:950)},
 async fair({m,x,k,q,w:o,t}){const w=curW({m,x});if(!mine(m)){picked_(w,Object.keys(FAIR).indexOf(k));await wait(700)}await rollIn(w,q);const bad=['dead','drain','curse','chmax','ch2','ch1','noxp','nocoin','nosan','boom','half'].includes(o);sfx(bad?'error':'bondUp');if(bad)shake(8);refresh();res_(w,{ok:!bad,hd:`${FAIR[k].n}：命中 ${q.k} 格`,t:t+'。'});await done_(w)},
 async trialWin({m,n,c}){sfx('win',.7);refresh();toast(`无尽返场第 ${n} 场通过，共获 ${sumC(c)} 枚源石锭`,1500);await wait(900)},
 /* ---------- 接力检定 ---------- */
 async relay0(d){RLW=null;relW(d);sfx('leak',.5);await wait(400)},
 async relay({r,x,o,at,q,l,who}){const w=relW({r,x,who,l:l.slice(0,-1),at,m:o}),c=$('.f-rn',w.h);c.innerHTML=`<p class="wt">${av(o)}<span><b>${o.cn}</b> 正在进行${AT[at]}检定</span></p>`;await rollFx(q,'',null,c);await wait(mine(o)?320:620);relW({r,x,who,l});c.innerHTML='';refresh()},
 async relayEnd({r,k,n,ok,best,c,xp,it,l}){const w=RLW;if(!w)return;RLW=null;w.h.classList.add(ok?'release13':'recoil13');Snd.detail13(ok?'relay':'recoil',SPEED,.93);sfx(ok?'bondUp':'error',.64);if(!ok)shake(6);refresh();res_({m:null,t:Underground.name(r),rz:w.rz,h:w.h},{ok,hd:ok?best?`完美协同：命中 ${k}/${n} 格`:`协同成功：命中 ${k}/${n} 格`:`协同失败：仅命中 ${k}/${n} 格`,t:ok?'':r==='vault'?'锁芯反转触发警报，守卫正涌入库房。':'控制台已复位。留在本间，从第一人开始重新接力。',cp:[c?chip('+'+sumC(c),'mo_',ING):'',xp?chip(`经验 +${xp}`,'xp'):'',it?chip(fieldItem15(it).n,'',itI(it)):'',...(l||[]).map(([o,n])=>chip(n?`${o.cn} −${n} 生命`:`${o.cn} 保留 1 生命`,'bad',av(o)))].filter(Boolean)});await done_({h:w.h,label:!ok&&r==='relay'?'原地重试':null})},
 /* ---------- 战斗里的新东西 ---------- */
 async drain2({t,n}){if(A(t))POP(A(t),'诅咒反噬 -'+n,'e sm');refresh();await wait(260)},
 async back2({u,l}){let s=0;const K=[];for(const [m,n,k] of l){const t=G.B&&G.B.team.find(t=>t.m===m);s+=n;if(k)K.push(fieldItem15(k).n);if(t&&A(t))POP(A(t),'追回'+(k?fieldItem15(k).n:' +'+n),'g',-10)}sfx('pick');refresh();toast(`已击倒${u.cn}，追回${[s?' '+s+' 枚源石锭':'',...K].filter(Boolean).join('与')}`,1300);await wait(420)},
 async imm({u,k}){if(A(u))POP(A(u),k==='reset'?'抵抗打断':k==='steal'?'防扒窃':'免疫'+(ST[k]?ST[k].cn:''),'s',-10);await wait(240)},
 async mark({u,n}){const a=A(u);if(!a)return;POP(a,n?`死亡印记 ${n}`:'死亡印记发作','e'+(n?' sm':' big'),-16);if(!n){shake(12);a.flash(0x7a2bff)}if(map2.hp)map2.hp(1);await wait(n?300:460)},
 async stance({t,S,q}){mark(t);const a=A(t),r=el('<div class="rh"></div>',pins);r.a=a;r.arena=1;PINS.add(r);posPin(r);await rollFx(q,S.n,q.k?q.all?'姿态稳固':'姿态展开':'姿态失守',r);await wait(320);PINS.delete(r);r.remove();if(q.k){CombatArt.aid(S.k==='taunt'?'taunt':'guard',a);POP(a,S.n,'s');a.flash(0xbfe6ff);Snd.effectCue(S.k==='taunt'?'taunt':S.k==='evs'?'dodge':'guard',SPEED);if(FXV())dome(a,S.k==='evs'?0x9fe4ff:S.k==='taunt'?0xffb45a:0xbfe6ff,600)}refresh();if(map2.hp)map2.hp(1);await wait(280)},
 async fumble({u}){if(A(u))POP(A(u),'大失败 · 行动推迟','e sm',-14);Snd.effectCue('fumble',SPEED);refresh();await wait(360)},
 async broke({t,g,to}){const a=A(t);CombatArt.result('break',a);Snd.effectCue('broke',SPEED);shake(9);if(a){a.flash(0xffffff);burst(a,0xcfefff,18,1.4);POP(a,'武器碎裂','e')}refresh();toast(`${t.m.cn}的 ${GEAR[g].n} 已碎裂，改持 ${GEAR[to].n}`,1900);await wait(800)},
 async conf({t,u,q}){mark(t);const a=A(t);if(!a)return;POP(a,'混乱','c',-14);if(FXV()){stFx(a,'conf');Snd.effectCue('conf',SPEED)}
  await wait(260);
  const md=a.act('attack',1.3),k=kdOf(t,false),b=A(u);
  map2.fk=map2.fk2=null;map2.wn=0;map2.wide=false;map2.hitS=null;
  if(FXV()&&b){
    // 混乱中的误击与普通攻击使用相同的武器和目标材质，仍按原出手帧结算。
    map2.fk=map2.fk2={k,style:k,a,c:KCOL[k],at:KAT(k),b:1,targets:new Set([b])};
    Snd.swing(k,SPEED,false,t);
    CombatArt.release(k,a,[b],false,true);
  }
  await wait(Math.min(420,md.hit));toast(`${t.foe?t.cn:t.m.cn} 陷入混乱，攻击了 ${u.foe?u.cn:u.m.cn}`,1100)},
 async reset({u}){if(G.B)await EV.order({L:G.soon(9)});const a=A(u);if(!a)return;POP(a,'打断重置','c big',-16);sfx('itemMerge',.6);shake(6);if(FXV()){const q=bod(a);for(let i=-1;i<2;i++)tracer(q[0]-q[2]*.3,q[1]+i*q[2]*.24,q[0]+q[2]*1.1,q[1]+i*q[2]*.24,0x9fc4d8,5,300,(i+1)*40)}a.tint=0;if(a.sp)a.sp.tint=0xffffff;if(map2.hp)map2.hp(1);await wait(360)},
 async caught({u}){if(A(u))POP(A(u),'受缠绕，无法脱身','c');await wait(420)},
 async ranoff({u,l}){const a=A(u);if(a){POP(a,'携赃逃离','e');a.face=1;a.move&&a.move(1);await tween(620,v=>{a.dx=v*v*5;a.al=1-v*v},'lin')}const s=l.reduce((n,e)=>n+e[1],0),K=l.filter(e=>e[2]).map(e=>ITEMS[e[2]].n);sfx('drop');refresh();toast(`${u.cn}携赃逃离战场，损失${[s?' '+s+' 枚源石锭':'',...K].filter(Boolean).join('与')||'少许物资'}`,1900);await wait(700)},
 async mercBye({m,down}){refresh();toast(down?`佣兵${m.cn}伤重离队，合约终止`:`佣兵${m.cn}的合约已期满，就此离队`,1700);await wait(700)}});
/* 进战斗之前把还开着的地块窗口收掉 */
{const f=EV.battle;EV.battle=d=>{if(WN&&!d.re)wshut();return f(d)}}

