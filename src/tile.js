/* 踩到特殊地块的窗口：本人操作，队友默认收起。打开、选、判定、结果都在同一个窗口里。
   都要点一下才关（回车、空格也行），不会自己消失；看过的都记在“记录”里 */
let WN=null,LT=null;const OP2={};   /* 新奇观的选项在 ftkui.js 里补 */
const mine=isMe,far_=m=>!mine(m)&&!m.human,fastT=()=>SPEED>4,chip=(t,c='',ic='')=>`<span class="cp ${c}">${ic}${t}</span>`,sgn=t=>/^-|丢了|损失|装不下|已满|未能/.test(t)?'bad':'';
function win_({m,k,c,t,d,tag}){GB=null;const h=el(`<div class="card ev wn_${!m||mine(m)?'':' mate'}"><div class="wl">${pic(k,c)}</div><div class="eb"><div class="whs">${m?`<span class="av_" style="--t:${TC[m.i]}">${av(m)}</span><span><b>${m.cn}</b><small>${where(m)}</small></span>`:''}<i>${tag||(mine(m)?ALL?'小队事件':'当前遭遇':'友方遭遇')}</i></div><h3>${t}</h3><p>${d}</p><div class="op"></div><div class="rz"></div></div></div>`);open(h);return WN={h,m,t,op:$('.op',h),rz:$('.rz',h)}}
/* 选了哪一行：别的收起来 */
const picked_=(w,i)=>{
 const exit=$('[data-skip-event]',w.h);
 if(exit){exit.remove();$('.whs i',w.h).hidden=false}
 w.op.classList.add('set');const r=w.op.children[i];if(r)r.classList.add('on')};
const rollIn=(w,q)=>rollFx(q,'',null,w.rz);
function res_(w,{ok=1,hd='',t='',cp=[]}){rec(`${w.m?w.m.cn+'，':''}${w.t}：${[hd,plain(t),cp.map(c=>plain(c)).join('，')].filter(Boolean).join('。')}`);w.rz.appendChild(el(`<div class="rt_ ${ok?'good':'fail'}">${hd?`<b>${hd}</b>`:''}${t?`<p>${t}</p>`:''}${cp.length?`<div class="cps">${cp.join('')}</div>`:''}</div>`));const b=$('.eb',w.h);if(b)b.scrollTop=b.scrollHeight;w.h.scrollTop=w.h.scrollHeight}
function done_(w){
 if((NET||G?.wsClient?.room)&&!mine(w.m||G.cur)){
  if(WN===w)WN=null;if(box.firstChild===w.h){if(NET&&!NET.fast&&!fastT())Watch16.linger(w.h);else close()}return Promise.resolve()
 }
 return new Promise(r=>{const tx=w.label||(!w.m||mine(w.m)?'继续':'确认'),b=el(`<button type="button" class="go fin">${tx}</button>`),t0=performance.now();let end=false,iv=0;const fin=()=>{if(end)return;end=true;clearInterval(iv);if(WN===w)WN=null;if(box.firstChild===w.h)close();r()};b.onclick=()=>{if(performance.now()-t0<350)return;sfx('click',.6);fin()};($('.eb',w.h)||w.h).appendChild(b);w.h.scrollTop=w.h.scrollHeight;/* 三倍速以上只有自动测试会用 */if(fastT())setTimeout(fin,260/SPEED);else(NET&&(()=>{let n=!w.m?12:mine(w.m)?25:8;iv=setInterval(()=>{if(--n<=0)fin();else if(n<10)b.textContent=`${tx} ${n}`},1000)})(),function f(){if(end)return;w.h.isConnected?setTimeout(f,200):fin()})()})}
addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' '||!box.className)return;const b=$('.fin',box);if(b){e.preventDefault();b.click()}});
/* 不是哪个人踩到的大事：祸源醒了、清泉、打输了 */
async function note_({k,c,t,d,tag,hd,s,cp=[],bad}){const w=win_({k,c,t,d,tag});res_(w,{ok:!bad,hd,t:s,cp});await done_(w)}
const TILE={
 chest:({m,x})=>({k:x.sea?'drift':x.r>=3?'chest3':x.r===2?'chest2':'chest',c:RINGC.loot,t:'上锁的'+NAME.chest(x),d:`进行运气检定撬开锁扣，命中格数越多战利品品质越高；所得装备归属 ${m.cn}。`}),
 altar:({m,x})=>({k:'al_'+x.k,c:ALTAR[x.k].c,t:ALTAR[x.k].n,d:`<span class="big_" style="color:${ALTAR[x.k].c}">${ALTAR[x.k].d}</span>每名干员全程限缔结一座圣所（不可更换，亦不可与队友重复）。缔结后清除伤病并回满生命和理智。战斗中遭受致命一击时将自动抵御一次重伤并碎裂。${G.woe('crumble')?'<br><em class="b">当前受“圣所失能”压制，需肃清对应祸源后恢复生效。</em>':''}`}),
 camp:()=>({k:'camp',c:RINGC.heal,t:'荒野遗留营地',d:'篝火余烬尚温，邻近友方可在营地休整恢复。'}),
 sight:({x})=>({k:'sight',c:RINGC.event,t:x.n,d:'首名抵达的干员可获经验，随机一项基础属性永久 +1。'}),
 trap:({x})=>({k:trp(x)[0],c:x.k==='chaos'?RINGC.cloud:RINGC.danger,t:trp(x)[1],d:trp(x)[2]+'。'}),
 event:({e,road})=>({k:e.custom?'wsCards':road?ROADP[e.id]||'lamp':typeof EVM[e.id]==='string'?EVM[e.id]:EVM[e.id]?e.id:'lamp',c:road?RINGC.danger:e.cl?RINGC.cloud:RINGC.event,t:e.t,d:e.d+(e.custom?'':road?'<br><small>行军途中突发的遭遇事件，跳过后消失。</small>':G.canSkip(e)?'<br><small>跳过后地标保留，可再次调查。</small>':'')})};
const tileW=o=>{const w=win_({m:o.m,...TILE[o.e?'event':o.x.t](o)});opts_(w,o);return w},curW=o=>WN&&WN.m===o.m&&WN.h.isConnected?WN:tileW(o);
/* 选项：自己的能点；队友的只给看 */
function opts_(w,d,r){const {m,x,e}=d,O=w.op,me=d.wsBy!=null?d.wsBy===G.wsClient?.me:mine(m);O.innerHTML='';
 if(e&&me&&G.canSkip(e)){
  const head=$('.whs',w.h);
  $('i',head).hidden=true;
  const skip=$('[data-skip-event]',head)||el('<button type="button" data-skip-event>跳过遭遇</button>',head);
  skip.title=d.road?'本次遭遇将消失':'保留地标，可再次调查';
  skip.disabled=!r;
  skip.onclick=()=>{
   if(!r||skip.disabled)return;
   skip.disabled=true;
   $$('button',O).forEach(b=>b.disabled=true);
   sfx('click');
   r({skip:1});
  };
 }
 const row=(i,o,f)=>optRow(O,{...o,m,stay:1,fn:v=>{if(!r)return;picked_(w,i);$$('button',O).forEach(b=>b.disabled=true);r(f(v))}});
 if(e)e.o.forEach((o,i)=>{const hd=o.cost&&G.holder(m,o.cost),lack=o.cost&&!hd||o.pay&&m.coin<o.pay,s=o.cost?hd?`消耗${hd.cn}携带的 1 个${ITEMS[o.cost].n}。`:`小队未携带${ITEMS[o.cost].n}`:o.pay?m.coin<o.pay?`需支付 ${o.pay} 源石锭（当前仅持有 ${m.coin}）`:o.c?'':`当前持有 ${m.coin} 源石锭`:o.c?'':'免检定直接执行';const best=o.c&&G.canSkip(e)&&!d.road?G.crewA.slice().sort((a,b)=>G.st(b,o.s)-G.st(a,o.s))[0]:null;const hint=best&&G.st(best,o.s)>G.st(m,o.s)?'可留给'+best.cn+'（'+AT[o.s]+G.st(best,o.s)+'） · ':'';row(i,{n:o.n,s:hint+s,off:lack||!me,at:lack?null:o.c&&o.s,c:o.c,need:o.need,nf:o.nf},f=>({i,focus:f}))});
 else if(OP2[x.t])OP2[x.t](w,{...d,O,me,r,row});
 else if(x.t==='chest'){const h=G.holder(m,'pick');row(0,{n:'徒手撬锁',s:'必定开启，命中格数决定战利品品质。',go:'撬锁',off:!me,at:'luk',c:3,need:0},f=>({f}));if(h)row(1,{n:'使用特种破锁器',s:`消耗${h.cn}携带的特种破锁器，免检定达成完美开启`,go:'使用',off:!me},()=>({pick:1}))}
 else if(x.t==='altar'&&me&&r){const b=el(`<div class="bs"><button class="lv">暂不缔结</button><button class="go">${m.cn} 缔结此圣所</button></div>`,O);$('.lv',b).onclick=()=>{sfx('click');WN=null;close();r(false)};$('.go',b).onclick=()=>{sfx('confirm');b.remove();r(true)}}}
const askW=o=>new Promise(r=>opts_(curW(o),o,r));
delete ASK.share;Object.assign(ASK,{chest:askW,event:askW,altar:askW,
 loot(d){return new Promise(r=>lootDraw(d,r))}});

/* ---------- 分东西 ---------- */
/* 一件东西和轮到的人：收下、让给下一位、放箱子；格子满了先点一件换下来 */
function pane(d,cb){const {m,g,nx,solo}=d,o=GEAR[g],DL=G.on('doll'),se=o.k==='r'?G.seat(m,g):null,no=DL&&se&&!se.ok?se.why:'',sw=DL&&se&&se.ok&&se.i>=0?m.eq.r[se.i]:null,full=!!se?.choose;let s=-1;const e=el(`<div class="pa"><div class="gi_ ${gearClass12(o)}"><figure class="preview10"><div data-gear10="${g}">${gi(g)}</div>${o.relicArt13?'':`<figcaption>${o.quality12?gradeTag12(o)+' · ':''}拖动旋转</figcaption>`}</figure><div>${gcard(g,m)}</div></div><div class="ct"></div></div>`),C=$('.ct',e);if(!cb){C.innerHTML=`<p class="wt">${av(m)}<span><b>${m.cn}</b> 正在评估战利品</span></p>`;return e}
 const paint=()=>{const w=o.k==='w'&&GEAR[m.eq.w];C.innerHTML=`<p class="wt">${av(m)}<span><b>${solo?`归属 ${m.cn}`:`轮值分配：${m.cn}`}</b><small>${equipHint(m,g,s)}</small></span></p>${full?`<div class="swp"><small>藏品槽位已满，请点选一件卸入个人背包</small><div>${m.eq.r.map((k,i)=>DL&&GEAR[k].sl==='off'?'':`<button class="sl ${gearClass12(GEAR[k])}${G.rot[k]?' rot':''}${i===s?' sel':''}" data-s="${i}" title="${GEAR[k].n}">${gi(k)}</button>`).join('')}</div>${s>=0?`<p>${GEAR[m.eq.r[s]].n}<span>${GEAR[m.eq.r[s]].d}</span></p>`:''}</div>`:''}${sw?`<div class="swp f-sw"><small>${SLOT[o.sl]}已装备，替换后存入个人背包</small><p><q class="${gearClass12(GEAR[sw])}">${gi(sw)}</q><span><b>${GEAR[sw].n}</b>${GEAR[sw].d}</span></p></div>`:no?`<p class="hint">${no}，当前仅可存入个人背包或顺延</p>`:''}<div class="bs"><button class="go tk_" ${full&&s<0||no?'disabled':''}>${no?'无法装备':w?'替换当前武器':sw?`替换${SLOT[o.sl]}`:full?s<0?'请先选择替换槽位':'确认替换':'立即装备'}</button>${nx?`<button class="bt2" data-a="pass">顺延予${nx.cn}</button>`:''}<button class="bt2" data-a="bag">存入个人背包</button></div>`;
  $$('[data-s]',C).forEach(b=>b.onclick=()=>{sfx('pick',.5);s=+b.dataset.s;paint()});const F=v=>{$$('button',C).forEach(b=>b.disabled=true);cb(v)};$('.tk_',C).onclick=()=>{sfx('equip');F({act:'take',slot:full?s:undefined})};$$('[data-a]',C).forEach(b=>b.onclick=()=>{sfx('click');F({act:b.dataset.a})})};paint();return e}
// 旁观、接手、顺延是同一物品的连续操作。保留预览和视角，只替换分配按钮。
function drawPane10(parent,d,cb,inline){
 const prev=$('.pa',parent),next=pane(d,cb);
 const holder=$('[data-gear10]',next),old=prev&&$('[data-gear10]',prev);
 const reuse=old&&old.dataset.gear10===d.g;
 if(reuse)holder.replaceWith(old);
 if(inline){if(prev)prev.replaceWith(next);else parent.appendChild(next)}
 else parent.replaceChildren(next);
 if(!reuse&&typeof mountTreasure10==='function')mountTreasure10(holder,d.g)
}
function lootDraw(d,cb){if(!LT||!LT.h.isConnected)lootOpen({items:d.items||[d.g],who:d.who||[d.m],own:d.own||(d.items||[d.g]).map((_,i)=>(d.who||[d.m])[i%(d.who||[d.m]).length]),solo:d.solo});const L=LT;L.cur=d;
 if(L.w){drawPane10(L.w.rz,d,cb,true);L.w.h.scrollTop=L.w.h.scrollHeight;return}
 $('.lms',L.h).innerHTML=L.who.map((m,i)=>`${i?'<i>›</i>':''}<span class="${m===d.m?'on':''}">${av(m)}<b>${m.cn}</b><small>${m.eq.r.length}/${SLOTS} 件</small></span>`).join('');
 $('.lts',L.h).innerHTML=L.items.map((g,i)=>{const R=L.res[i],o=GEAR[g];return `<div class="li ${gearClass12(o)}${i===d.i?' on':''}${R?' ok':''}"><em>${R?R.m?av(R.m):ico('bag'):av((i===d.i?d.m:L.own[i]))}${R?R.m?`<s-n>${R.m.cn}</s-n>`+(R.on?'已装备':'已收纳'):'<s-n>存入</s-n>个人背包':i===d.i?'当前分配':`<s-n>顺位：${L.own[i].cn}</s-n>`}</em><q>${gi(g)}</q><b>${o.n}</b></div>`}).join('');
 const D=$('.ltd',L.h);if(!L.res[d.i])drawPane10(D,d,cb,false);else D.replaceChildren()}
function lootOpen({items,who,own,solo}){if(solo&&WN&&WN.m===solo&&WN.h.isConnected){LT={w:WN,h:WN.h,items,who,own,res:[]};return}const h=el(`<div class="card lt"><h3>${solo||who.length<2?'战利品结算':'战利品轮值分配'}</h3><p>${who.length<2?`由 ${who[0].cn} 处置该战利品。`:'战利品按小队轮值顺位依次分配：轮值干员可选择直接装备、顺延队友或存入个人背包。'}</p><div class="lms"></div><div class="lts"></div><div class="ltd"></div></div>`);GB=null;WN=null;open(h);LT={h,items,who,own,res:[]};sfx('itemMerge',.8)}

/* ---------- 演出 ---------- */
Object.assign(EV,{
 async tile(o){if(G.quiet){sync();await settle(10)}const w=tileW(o);sfx(o.x&&['trap','haunt','cult'].includes(o.x.t)?'leak':o.x&&['camp','sight','altar','hero','ball','fair'].includes(o.x.t)?'bondUp':'pick',.7);if(far_(o.m))await wait(o.e||o.x.t==='chest'||o.x.t==='altar'?1500:700);else if(o.x&&['trap','camp','sight'].includes(o.x.t))await wait(260)},
 async tileEnd({m}){const w=WN;WN=null;if(w&&box.firstChild===w.h)close()},
 async chest({m,q,g,coin,it,to}){const w=curW({m,x:{t:'chest',r:1}});if(!mine(m)){picked_(w,q.p===100?1:0);await wait(700)}unpin(G.map.cells[m.cell]);await rollIn(w,q);sfx('itemMerge');res_(w,{hd:q.p===100?'特种破锁器完美开启':['检定未命中，仅获基础物资','顺利撬开锁扣','手法娴熟，收获颇丰','完美检定开启'][q.k],cp:[chip('+'+coin,'mo_',ING),it?to?chip(ITEMS[it].n+(to!==m?`（交由${to.cn}）`:''),'',itI(it)):chip(ITEMS[it].n+'（行囊已满）','bad'):''].filter(Boolean)});refresh();await wait(g?mine(m)?250:900:0);if(!g)await done_(w)},
 async event({m,e,o,q,ok,got,g,road}){const w=curW({m,e,road});if(!mine(m)){picked_(w,e.o.indexOf(o));await wait(1000)}unpin(G.map.cells[m.cell]);if(q)await rollIn(w,q);sfx(ok?'bondUp':'error');const l=got.filter(t=>!g||t!==GEAR[g].n);res_(w,{ok,hd:q?ok?'检定成功':'检定失败':'',t:ok?o.okt:o.not,cp:l.map(t=>chip(/源石锭/.test(t)&&/^\+/.test(t)?t.replace(' 源石锭',''):t,sgn(t),/^\+.*源石锭/.test(t)?ING:''))});sync();refresh();await wait(g?mine(m)?300:1300:0);if(!g)await done_(w)},
 async altar({m,x,k,xp}){const w=curW({m,x}),q=G.map.cells[m.cell];unpin(q);sfx('bondUp');shake(6);const a=cellA(m);if(a){a.flash(0xfff2b0);burst(a,parseInt(ALTAR[k].c.slice(1),16),16,1.4)}refresh();dirty=true;res_(w,{hd:`${m.cn} 缔结了 ${ALTAR[k].n}`,cp:[chip('生命与理智回满，伤病已清除'),chip(`经验 +${xp}`,'xp')]});await done_(w)},
 async sight({m,x,k,xp}){const w=curW({m,x});sfx('bondUp',.8);refresh();unpin(G.map.cells[m.cell]);res_(w,{hd:`${m.cn} 完成古迹勘察`,cp:[chip(AT[k]+' 永久 +1'),chip(`经验 +${xp}`,'xp')]});await done_(w)},
 async trap({m,x,l,q,ok,im}){const w=curW({m,x});if(!mine(m)&&q)await wait(400);if(q)await rollIn(w,q);sfx(ok||im?'bondUp':'leak',.8);if(!ok&&!im)shake(9);if(x.k==='chaos')unpin(G.map.cells[m.cell]);for(const [o,d] of l){const a=cellA(o);if(a&&!G.quiet){a.flash();popM(o,'-'+d,'e')}}refresh();res_(w,{ok:ok||im?1:0,hd:im?'免疫词条生效，未受影响':ok?'检定成功，船只安然脱险':x.k==='boom'?'全员承受爆裂冲击':x.k==='reef'?'船体触礁受损':l.length>1?'船上全员遭受创伤':`${m.cn} 触发环境险境受创`,cp:l.map(([o,d])=>chip(`${o.cn} -${d} 生命`,'bad',av(o)))});await done_(w)},
 async prize({j,rw,c,m,xp,who}){const q=G.map.cells[j.cell];if(q.pin&&!q.x)unpin(q);sync();refresh();const w=win_({m,k:j.k==='send'||j.k==='find'?'lost':'mark',c:RINGC.quest,t:JN[j.k]+'委托达成',d:jT(j),tag:'委托结算'});sfx('bondUp');res_(w,{hd:'悬赏报酬',cp:[c?chip('+'+sumC(c),'mo_',ING):'',chip(`${who.length>1?'参战全员':''}经验 +${xp}`,'xp'),rw.hope?chip(hopeT()+' +'+rw.hope):'',rw.calm&&G.on('chaos')?chip('坍缩 -'+rw.calm):'',...(rw.items||[]).map(k=>chip(ITEMS[k].n,'',itI(k))),rw.relic?chip(`${m.cn} 择取 1 件藏品`):''].filter(Boolean)});await done_(w)},
 async loot(d){lootOpen(d)},
 async look(d){lootDraw(d);if(far_(d.m))await wait(d.solo?900:1100)},
 async pass(d){sfx('pick',.6);if(!LT)return;const p=$('.ct',LT.h);if(p)p.innerHTML=`<p class="wt">${av(d.m)}<span><b>${d.m.cn}</b> 顺延予 <b>${d.nx.cn}</b></span></p>`;await wait(mine(d.m)?450:1100)},
 async got({m,g,i,on,old,solo}){refresh();const L=LT;if(!L)return;L.res[i]={m,on,by:L.cur.m};rec(`${m?m.cn+(on?'装备了':'收纳了'):'存入个人背包：'}${GEAR[g].n}`);const T=m?on?`<b>${m.cn}</b>${old?` 已替换装备（${GEAR[old].n}存入个人背包）`:' 已直接装备'}`:`<b>${m.cn}</b> 已收纳至个人背包`:'已存入个人背包';sfx(m&&on?'equip':'pick',.7);if(m&&on)Snd.detail13(GEAR[g].type13==='盾牌'?'metal':'clasp',SPEED,.78);else if(GEAR[g].quality12?.rank>=5)Snd.detail13('glass',SPEED,.85);if(L.w){const p=$('.ct',L.w.rz);if(p)p.innerHTML=`<p class="wt">${m?av(m):ico('bag')}<span>${T}</span></p>`}else{lootDraw({...L.cur,i});$('.ltd',L.h).innerHTML=`<p class="wt">${m?av(m):ico('bag')}<span>${T}</span></p>`}await wait((m||L.cur.m)&&mine(m||L.cur.m)?600:solo?300:1100)},
 async lootEnd({solo,who}){refresh();const L=LT;LT=null;if(!L)return;if(NET){WN=null;if(box.firstChild===L.h)close();return}if(L.w){if(!mine(solo))return done_(L.w);WN=null}else if(!L.res.every(r=>r&&mine(r.by)))return done_({h:L.h});if(box.firstChild===L.h)close()}
});
{const c0=EV.camp;EV.camp=async d=>{if(d.tent||d.den)return c0(d);const {m,l,it,to}=d,w=curW({m,x:{t:'camp'}});unpin(G.map.cells[m.cell]);sfx('heal');if(!G.quiet)for(const o of d.who)popM(o,'休整','g');refresh();res_(w,{hd:'营地休整完毕，范围内全员理智 +1',cp:[...l.map(([o,h])=>chip(h?`${o.cn} +${h} 生命`:`${o.cn} 生命已满`,'',av(o))),to?chip(`搜获${ITEMS[it].n}${to!==m?`（交由${to.cn}）`:''}`,'',itI(it)):chip(ITEMS[it].n+'（行囊已满）','bad')]});await done_(w)}}
