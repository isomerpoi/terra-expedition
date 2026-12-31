/* 顶栏、队员卡、背包、整备、地块铭牌、图例 */
// 规则面板、图例和简报共用实际的灾厄成长周期。苏醒后不再按日提升等级。
const scourgePaceText = (current=true)=>`潜伏期间每 ${current&&G&&!G.ftkround?PRESSURE_DAYS*4:ROUNDS_PER_DAY} 轮等级 +1`;
const woeDetail29=k=>G.ftkround?WOE[k].d.replace('每 4 轮','每 15 轮'):WOE[k].d;
function scourgeHelp(subject,current=true){
  return `${subject}，${scourgePaceText(current)}，击败必掉唯一传说装备`;
}
Object.assign(IC,{flag:'<path d="M6 21V4M6 5h11l-2.500 3.500L17 12H6"/>',radio:'<path d="M5 9h14v11H5zM8 9 17 3M8.500 14.500a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15.500 13v4"/>',route:'<path d="M5 19a2 2 0 1 0 .1 0M19 5a2 2 0 1 0 .1 0M7 18h6a3.500 3.500 0 0 0 0-7h-3a3 3 0 0 1 0-6h7"/>',cloud:'<path d="M7 16a4 4 0 0 1 .5-8 5 5 0 0 1 9.300 1.500A3.300 3.300 0 0 1 17 16zM10 19l1-2M14 21l1.500-3"/>',pack:'<path d="M8 8V7a4 4 0 0 1 8 0v1M6 9.500A2.500 2.500 0 0 1 8.500 7h7A2.500 2.500 0 0 1 18 9.500V20H6zM9 13h6v4H9z"/>',run:'<path d="M14.500 5.100v.1M7 20l4-4-2-3 4.500-4 3 3H20M11.500 16l3.500 1.500V21M9.500 10.500 6 10l-2 2"/>',boat:'<path d="M3 15h18l-3 5H6zM11 3v12M11 4l7 9h-7M8.500 7 5 13h3.500"/>',info:'<path d="M12 7.500v.1M12 11v6M3.500 12a8.500 8.500 0 1 0 17 0 8.500 8.500 0 1 0-17 0"/>',
 sun:'<path d="M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',rain:'<path d="M7 14a4 4 0 0 1 .5-8 5 5 0 0 1 9.300 1.500A3.300 3.300 0 0 1 17 14M9 16l-1.500 4M13 16l-1.500 4M17 16l-1.500 4"/>',snow:'<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M12 7 9.500 4.800M12 7l2.500-2.200M12 17l-2.500 2.200M12 17l2.500 2.200"/>',sand:'<path d="M3 8h11a2.500 2.500 0 1 0-2.500-2.500M3 12h15a2.500 2.500 0 1 1-2.500 2.500M3 16h8a2.500 2.500 0 1 1-2.500 2.500"/>',fog:'<path d="M4 8h11M18 8h2M4 12h3M10 12h10M4 16h9M16 16h4"/>',black:'<path d="M7 14a4 4 0 0 1 .5-8 5 5 0 0 1 9.300 1.500A3.300 3.300 0 0 1 17 14M12 13l-2.500 4h4L11 21"/>',
 warn:'<path d="M12 4 3 19h18zM12 10v4M12 16.500v.1"/>',give:'<path d="M4 12h12M12 7l5 5-5 5M20 5v14"/>',door:'<path d="M7 20V4h10v16M4 20h16M14 12v.1"/>'});
const AK=Object.keys(AT),WXC={sun:'#ffc23c',rain:'#6fb8ff',snow:'#8fdcff',sand:'#f0bd62',fog:'#c5d0d5',black:'#c58be8'},JN={hunt:'讨伐',send:'送货',find:'寻物',calm:'平息',chaos:'净化'};
const jT=j=>{const q=G.map.cells[j.cell],t=nearTown(j.cell);return j.k==='chaos'?`降低坍缩：清剿${t?t.n+'周边的':''}枯朽萃聚使徒`:j.k==='hunt'?`讨伐${t?t.n+'周边的':''}${foeN(j.foes)}`:j.k==='send'?`押运物资前往${q.x?q.x.n:''}`:j.k==='find'?`寻回${t?t.n+'周边':'荒野'}遗失物资`:`肃清${q.x?q.x.n:'祸源据点'}`},dueT=j=>{const n=j.due*G.daySpan()-G.rounds();return n>1?`剩余 ${n} 轮`:'本轮截止'};
const rwT=rw=>[rw.coin?rw.coin+' 源石锭':'',rw.relic?`${poolLabels13[rw.relic]}藏品 ×1（轮分）`:'',rw.hope?hopeT()+' +'+rw.hope:'',rw.calm&&G.on('chaos')?'坍缩 -'+rw.calm:'',...(rw.items||[]).map(k=>fieldItem15(k).n)].filter(Boolean).join('，');
const densOn=()=>G.map.dens.map(i=>G.map.cells[i]).filter(q=>q.x&&q.x.t==='den');
const scgOn=()=>G.map.haunts.map(i=>G.map.cells[i]).filter(q=>q.x&&q.x.t==='haunt'),wonOn=()=>G.map.cells.filter(q=>q.x&&(q.x.t==='night'||q.x.t==='fair'));
/* 混沌每一格带来的全局惩罚 */
const chT=n=>{const R=G.chaosRule,l=[];if(!n)return '当前无坍缩惩罚';l.push(`敌方生命 +${R.hp[G.hard]*n}%`);if(R.atk[G.hard])l.push(`攻击 +${R.atk[G.hard]*n}%`);l.push(`伏击概率 +${R.amb*n}%`);if(n>1)l.push(`物价 +${R.price}%`);if(n>=R.full)l.push(G.ftkround?'重度坍缩：侵蚀地块、出现巨兽，野怪等级 +1（最高 10 级）':`重度坍缩：每两轮全员流失 ${Math.round(R.lash*100)}% 最大生命，孽罪奇美拉现世`);return l.join('，')};
/* 每一格对应所有存活干员各行动一次。日历与日程统一换算到完整轮数。 */
const roundText=r=>{const {day,half,lap}=clockAt(r);return `第 ${day} 天 · ${half?'夜晚':'白昼'} ${lap+1}/${half?NIGHT_ROUNDS:DAY_ROUNDS}`};
const wakeText=at=>roundText((at-1)*G.daySpan());
const TLK={chaos:['chaos','#c58bff'],scg:['skull','#ff6b74'],woe:['den','#ff6b74'],night:['lamp','#ffb35a'],fair:['fair','#ff9fe8'],storm:['cloud','#ff6b74']};
const tlT=e=>roundText(e.h*G.tickSpan())+' · '+(e.k==='chaos'?'坍缩 +1':e.k==='scg'?`${G.enemies[G.scourges[e.x.w].f].cn}自${G.scourges[e.x.w].h}苏醒，触发“${WOE[e.x.w].n}”`:e.k==='woe'?`${e.x.n}苏醒，触发“${WOE[e.x.w].n}”`:e.k==='night'?'夜市出现于小队周边（仅夜间营业）':e.k==='fair'?'猩红剧团抵达小队周边':G.ftkround?(G.isJY?'岁气达到极限':'天灾降临')+'，每 5 轮损失生命，15 轮后远征结束':G.isJY?'岁气达到极限，每两轮全员流失生命':'天灾降临，每两轮全员流失生命');
const tlH=n=>{
 const r=G.rounds(),by={};
 for(const e of G.tline(n-1))(by[e.r]||=[]).push(e);
 let html='';
 for(let i=0;i<n;i++){
  const point=r+i,{half,lap}=clockAt(point),events=by[point]||[];
  const label=events.length?events.map(tlT).join('\n'):roundText(point);
  const marks=events.slice(0,2).map(e=>`<svg viewBox="0 0 24 24" style="color:${TLK[e.k][1]}" aria-hidden="true">${IC[TLK[e.k][0]]}</svg>`).join('');
  html+=`<i class="${half?'n':'d'}${i?'':' c'}${events.length?' e':''}" title="${label}"><s>${marks}</s><u></u><b>${lap+1+(half?DAY_ROUNDS:0)}</b></i>`
 }
 return html
};
function tlPaint(e,n){const h=tlH(n);if(e.tl===h&&e.g===G)return;const mv=e.g===G&&e.h===G.rounds()-1;e.tl=h;e.g=G;e.h=G.rounds();e.innerHTML=`<div class="f-tl${mv?' mv':''}">${h}</div>`}
/* 生命池、混沌槽、船体 */
const resH=()=>{const L=G.on('life'),b=G.boat&&G.on('ship')?G.boat:null,n=G.ca.n,F=RULE.chaos.full;return `<span class="hope${L&&G.hope<1?' f-z':''}" title="${L?'医疗支援：在倒下干员的求救信标处消耗 1 次即可救起。全员倒下时消耗 1 次转运一人。支援用尽后团灭才会失败':'干员重伤复苏消耗 1 点希望，小队败退消耗 2 点；耗尽后再次团灭则远征失败'}">${ico('heal')}<small>${hopeT()}</small><b>${G.hope}</b></span>${G.on('chaos')?`<span class="f-ch${n>=F?' max':''}" title="坍缩 ${n}/${F}：${chT(n)}\n下一节点：${tlT({h:G.ca.nx,k:'chaos'})}">${ico('chaos')}<small>${n>=F?'重度坍缩':'坍缩'}</small><em>${[...Array(F)].map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</em></span>`:''}${b?`<span class="f-bt" title="${BOATS[b.k|0].n}：船体耐久 ${b.hp}/${b.max}，归零即沉没">${ico('ship')}<b>${b.hp}/${b.max}</b></span>`:''}`};
const SLD=['off',...SLK.filter(s=>s!=='off')];
const pipeT=m=>{const P=RULE.pipe,k=G.pt(m),pr=Math.max(.25,P.party[k]);return `药剂回复 ${Math.round(P.heal[k]*100)}% 最大生命，理智合剂 +${P.san[k]}，尚蜀醒神茗 +${P.xp[k]} 经验，赤脉棘藤移动力 +${P.step[k]}，黑森翳影苔闪避 +${P.eva[k]}%${G.fx(m,'party')?pr?`；群体诊疗：自用外勤急救包时邻近友方同步回复 ${Math.round(pr*100)}% 药效${G.aid17(m)?" + 5 点生命":""}`:'；器皿达到 1 级后启用群体诊疗':''}`};
function mercCard(T){const c=G.merc;if(!c)return;const u=G.B&&G.B.team.find(t=>t.m===c.m),mx=G.maxhp(c.m),hp=u?u.hp:c.m.hp;el(`<div class="f-mer">${av(c.m)}<span><b>${c.m.cn}<i>佣兵</i></b><small>${c.den?'随队探索据点':`剩余 ${c.n} 场战斗`} · Lv ${c.m.lv}</small></span><em>${hp}/${mx}</em></div>`,T)}
const hauntH=x=>`${ico('skull')}${x.up?G.enemies[G.scourges[x.w].f].cn:G.scourges[x.w].h}<em class="f-lv">Lv ${G.slv(x)}</em>`;
/* 陷阱、混沌地块、暗礁统一从这里取图和字 */
const trp=x=>x.k==='chaos'?['ch_'+x.a,'坍缩地块 · '+CHT[x.a].n,CHT[x.a].d]:x.k==='boom'?['ch_fire','魔术箱爆裂','支援范围内全员承受 25% 最大生命伤害']:x.k==='reef'?['reef','暗礁','才艺检定命中 2 格以上方可绕过，失败时船体耐久 -2']:x.k==='whirl'&&G.on('ship')?['whirl','深海漩涡','才艺检定命中 2 格以上方可脱离，失败时船体耐久 -1，船员流失 8% 最大生命']:TRAP[x.k];
function wonInfo(q,x,m,t,k){if(t==='haunt'){const S=G.scourges[x.w],L=G.slv(x),w=G.crew(q),s=safe({t:'haunt',foes:[S.f,...S.mn]},w.length?w:[m],L);return [lvT(L)+G.enemies[S.f].cn,[`灾厄首领${S.mn.length?`，携${foeN(S.mn)}`:''}。${G.enemies[S.f].tip}`,x.up?`<em class="b">已苏醒：${WOE[x.w].n}</em>（${woeDetail29(x.w)}）`:`潜伏于${S.h}，${scourgePaceText()}，${wakeText(x.at)}${SMODE[S.m]}，触发“${WOE[x.w].n}”：${woeDetail29(x.w)}`,`必定掉落唯一${gearGrade12(GEAR_[S.uq])}：<b>${GEAR_[S.uq].n}</b>（${GEAR_[S.uq].d}）`,`${w.length?'协同':'单兵'}战力评估：<em class="${s[0]}">${s[1]}</em>`],k||undefined]}
 return [WON[t].n,[{cult:`${AT[x.at]||''}检定命中 3 格以上可取下芙尔妲密文板：坍缩 -1、医疗支援 +1 或驱散灾厄，三择其一${x.td===G.day?'。今日已尝试，明日可再次检定':''}`,hero:`永久献祭 1 点理智上限，立即获得大量经验（每名干员限 1 次）${(x.by||[]).includes(m.i)?'。该干员已献上心神':''}`,ball:'运气检定决定飞行距离，可飞越山脉与水域。落点有设施时停靠最近空地。'+(x.landing15!=null?'距'+m.cn+' '+balloonLocation15(G.q(m),q):''),night:`仅夜间营业，出售稀有装备、永久属性秘丸和战术补给。停留至 ${roundText(x.to*G.tickSpan()-1)}`,fair:`消耗请柬参与命运轮盘等游戏，全部禁止锁格。停留至 ${roundText(x.to*G.tickSpan()-1)}`}[t]],k||undefined]}
/* 战位：左中右三个位置，邻格溅射和护卫都看它 */
function gearPs(D){const ed=!G.B&&(scene==='map'||scene==='vault')&&!G.over,L=G.line,N=L.length>3?({4:['左翼','左中','右中','右翼'],5:['左翼','左卫','中央','右卫','右翼']}[L.length]||['左翼','左卫','左中','右中','右卫','右翼']):['左翼','中央','右翼'];D.innerHTML=`<p class="r-hd"><b>战斗站位</b><span>溅射攻击命中目标的同时波及相邻战位（${Math.round(RULE.line.spl*100)}% 伤害）${L.length>3?'。两端各有一名邻位，中间各有两名。':'：中央受击将波及两翼，两翼受击仅波及中央。'}护卫姿态可代替相邻友方承受攻击。</span></p><div class="f-ps">${L.map((i,p)=>{const m=G.team[i];return `<section class="${m===GB.m?'on':''}${m.dead?' dd':''}" data-m="${i}"><small>${N[p]}</small>${av(m)}<b>${m.cn}</b><i>${m.d.job} · ${m.hp}/${G.maxhp(m)}</i><div><button data-p="${p-1}" data-i="${i}" ${!ed||p<1?'disabled':''} aria-label="左移">‹</button>${ico('swap')}<button data-p="${p+1}" data-i="${i}" ${!ed||p>=L.length-1?'disabled':''} aria-label="右移">›</button></div></section>`}).join('')}</div><p class="hint">${G.B?'交战期间无法调整战位。':'敌方同样按左右次序列阵，溅射招式对其规则一致。佣兵固定位于队列末位。'}</p>`;$$('[data-p]',D).forEach(b=>b.onclick=()=>doOp({t:'pos',m:+b.dataset.i,to:+b.dataset.p},()=>{sfx('equip',.7);GB&&drawGear()}))}
/* ---------- 顶栏 ---------- */
// 以整轮倒计，路程的天数向上取整。
const daysToStorm=()=>Math.max(0,Math.ceil(G.stormIn()/ROUNDS_PER_DAY));
const journeyDays=rounds=>Math.max(1,Math.ceil(rounds/ROUNDS_PER_DAY));
const roundsAfterThis=()=>G.stormIn()-1;
function top(){if(G.practice){G.paint();return}const left=G.stormIn(),m=G.cur||G.team[ME],w=G.wxAt(G.map.cells[m.cell]);tlPaint(hud.days,ROUNDS_PER_DAY);clockCrew11(m);
 html24(hud.lab,`<b class="lg">${roundText(G.rounds())}</b><b class="sm_">第${G.day}天 ${G.night()?'夜':'昼'}${G.lap+1}/${G.night()?NIGHT_ROUNDS:DAY_ROUNDS}</b><span class="lg">${G.isJY?(left>0?'岁气淤积 · '+left+' 轮':'岁气祸乱，余 '+Math.max(0,(G.ftkround?FTK29.grace:12)+left)+' 轮'):left>0?'距天灾 '+left+' 轮':'天灾肆虐，余 '+Math.max(0,(G.ftkround?FTK29.grace:12)+left)+' 轮'}</span>`);
 hud.lab.title=G.ftkround?hud.lab.querySelector('span').textContent:'';
 html24(hud.res,resH());const W_=$('#wxb');W_.style.setProperty('--c',WXC[w]);html24(W_,`${ico(w)}<b>${WX[w].n}</b><small>${WX[w].d}</small>`);W_.title=WX[w].d;
 quest_();news()}
/* 主线：现在这一步要做什么、离目标多远。点一下镜头过去看 */
const goalAt=()=>{const s=G&&G.step;return s?s.at(G):null},mqT=s=>(s.d0&&!G?.jyF?s.d0:s.d).replace('{D}',daysToStorm()),mqN=s=>G?.isJY?'':s.id==='den3'?`${chips11(G)}/3 片`:'';
function quest_(){const s=G.step,i=goalAt(),m=meL(),d=i==null?0:hexd(G.map.cells[i],G.map.cells[m.cell]);const done=s.has(G),pin=done?null:G.map.cells[i]?.pin;
 if(pin!==map2.storyPin11){
  map2.storyPin11?.classList.remove('target11');pin?.classList.add('target11');map2.storyPin11=pin
 }
 html24(hud.goal,`<i>${ico('flag')}</i><span><small>主线 ${G.mq.s+1}/${G.story.length} · ${G.chapters[s.ch]}</small><b>${s.n}${mqN(s)?`<em>${mqN(s)}</em>`:''}</b><u>${done?'已完成，本次行动结束后结算':mqT(s)}</u></span>${done?'<q class="q-in">已完成</q>':d>0?`<q><b>${d}</b>格</q>`:'<q class="q-in">已抵达</q>'}`)}
/* 正在影响大陆的事、接下的委托 */
function news(){const S=G.on('scourge'),L=S?scgOn():G.isJY?densOn().filter(q=>q.x.w):densOn(),up=q=>S?!!q.x.up:G.pace()>=q.x.at,on=L.filter(up),nx=L.filter(q=>!up(q)).sort((a,b)=>a.x.at-b.x.at)[0],e=$('#news');html24(e,(G.on('chaos')&&G.ca.n?`<button class="wo f-wc" data-bk><b>坍缩 ${G.ca.n}/${RULE.chaos.full}</b><span>${chT(G.ca.n)}</span></button>`:'')+on.map(q=>`<button class="wo" data-go="${q.i}"><b>${WOE[q.x.w].n}</b><span>${S?G.enemies[G.scourges[q.x.w].f].cn+'（Lv '+G.slv(q.x)+'）'+(q.x.tw!==undefined?`围困${G.map.cells[q.x.tw].x.n}`:q.x.out?'正在大地图游荡':'')+'：':''}${woeDetail29(q.x.w)}</span></button>`).join('')+(nx?`<button class="wo nx" data-go="${nx.i}"><b>${Math.max(0,(nx.x.at-1)*G.daySpan()-G.rounds())} 轮后</b><span>${S?G.enemies[G.scourges[nx.x.w].f].cn:nx.x.n}即将苏醒，触发“${WOE[nx.x.w].n}”：${WOE[nx.x.w].d}</span></button>`:'')+wonOn().map(q=>`<button class="wo f-ww" data-go="${q.i}"><b>${WON[q.x.t].n}</b><span>${q.x.t==='night'?G.night()?'营业中':'入夜后营业':'凭请柬入场'}，剩余 ${Math.max(1,q.x.to*G.tickSpan()-G.rounds())} 轮</span></button>`).join('')+G.quests.map(j=>`<button class="wo qs" data-go="${j.cell}"><b>${JN[j.k]}</b><span>${jT(j)}</span><em>${dueT(j)}</em></button>`).join(''));$$('[data-go]',e).forEach(b=>b.onclick=()=>look(+b.dataset.go));$$('[data-bk]',e).forEach(b=>b.onclick=book);$('#clock').classList.toggle('al',on.length>0)}
const look=i=>{if(scene!=='map'||box.className||map2.ride)return;sfx('click',.6);camTo(homeAt(G.map.cells[i],mapK()),700)};
/* ---------- 左下角：每个人的数值 ---------- */
const atH=m=>{const w=G.kind(m).at;return stats10.map(k=>{
 const v=G.st(m,k),base=G.baseStat24(m,k)+(m.plus[k]||0);
 return `<i class="${k===w?'match10 ':''}${v>base?'up10':v<base?'loss10':''}" title="${AT[k]} ${v} · ${ATD[k]}${w===k?' · 当前武器检定属性':''}">${statIcon10(k)}<b>${v}</b></i>`
}).join('')};
/* 经验条：离下一级还差多少 */
const xpN=m=>{const LV=G.xpFloors,a=LV[m.lv-1],b=LV[m.lv];return b?[m.xp-a,b-a]:null},xpH=m=>{const n=xpN(m);return `<span class="xp_" title="${n?`距 Lv ${m.lv+1} 还需 ${n[1]-n[0]} 点经验`:'已达等级上限'}"><lv-b>Lv ${m.lv}</lv-b><i><u style="width:${n?n[0]/n[1]*100:100}%"></u></i><small>${n?`${n[0]}/${n[1]}`:'满级'}</small></span>`},upT=u=>`最大生命 +${u.hp}，常规攻击 +1，生命回满，理智保持`;
const ailH=m=>Object.keys(m.ail).map(k=>`<i class="ail" style="--c:${AIL[k].c}" title="${AIL[k].d}（使用${AIL[k].cure}或于城镇旅舍治疗）">${AIL[k].n}</i>`).join('')+(m.al?`<i class="ail al" style="--c:${ALTAR[m.al].c}" title="${ALTAR[m.al].n}：${ALTAR[m.al].d}">${ALTAR[m.al].n.slice(0,2)}</i>`:'');
const gq=(g,c='')=>`<q class="${gearClass12(GEAR[g])}${G.rot[g]?' rot':''} ${c}" title="${gearLabel12(GEAR[g])}${G.rot[g]?'（已腐蚀，效果暂时失效）':''}">${gi(g)}</q>`;
function cards(){
 const T=hud.team,B=G.B,cu=B?B.cur?.m:G.cur;
 // 卡片页码只属于本地视图。更新血量、切进战斗、查看背包均不改变队伍和行动顺序。
 const paged=G.team.length>3,owner=G,page=paged?(G.cardPage29??G.wsClient?.cardPage??Math.floor(ME/3)):0,first=page*3;
 // 联机轮询时保留同一个按钮，避免手指按下与松开之间按钮被刷新掉。
 const pager=paged&&T.querySelector('.six-turnpage');
 T.classList.toggle('six-paged',!!paged);
 // 只改动了的地方。演练会往卡上贴提示记号，仍旧整排重做
 const show24=paged?G.team.slice(first,first+3):G.team;
 let kept=G.practice||T.game24!==G?[]:[...T.children].filter(e=>e.matches('.hero10'));
 if(kept.length!==show24.length)kept=[];
 if(pager||kept.length){for(const child of [...T.children])if(child!==pager&&!kept.includes(child))child.remove()}
 else T.innerHTML='';
 T.game24=G;
 for(const m of show24){
  const u=B?.team.find(t=>t.m===m);
  const now=hero11(m,u,B,cu),old=kept.shift(),e=old||now;
  if(old)morph24(old,now);else if(pager)T.insertBefore(now,pager);else T.appendChild(now);
  e.onclick=ev=>{
   const slot=ev.target.closest('[data-pocket12]');if(slot){ev.stopPropagation();pocketUse12(m,slot);return}
   if(B&&u&&!u.down&&!ev.target.closest('.fund10')&&map2.tgPick&&bar.querySelector('.chooseAlly10')){map2.tgPick(u);return}
   if(B&&cu===m&&map2.bag11&&!box.className){map2.bag11();return}
   if(!box.className)gearBox(m,ev.target.closest('.fund10,.pockets12')||G.practice&&G.part==='heal'?'pk':'eq')
  };
  e.onkeydown=ev=>{if(ev.target===e&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();ev.stopPropagation();e.click()}}
 }
 if(paged){
  const last=Math.ceil(G.team.length/3),next=(page+1)%last;
  const prompt=G.team.slice(next*3,next*3+3).map(m=>m.cn).join('、');
  const playing=cu&&G.team.includes(cu)&&Math.floor(cu.i/3)!==page;
  const btn=pager||el('<button type="button" class="six-turnpage"><span>队友</span><svg aria-hidden="true" viewBox="0 0 24 19"><path d="M3 2l8 7.5L3 17M13 2l8 7.5-8 7.5"/></svg><b></b></button>',T);
  btn.classList.toggle('active-other',!!playing);
  btn.dataset.page=page+1;
  btn.title='查看'+prompt;
  btn.setAttribute('aria-label','队友第 '+(page+1)+' 页，共 '+last+' 页。'+btn.title);
  const label=(page+1)+'/'+last;
  if(btn.lastElementChild.textContent!==label)btn.lastElementChild.textContent=label;
  btn.onpointerdown=e=>e.stopPropagation();
  btn.onclick=e=>{e.stopPropagation();if(G!==owner)return;owner.cardPage29=next;sfx('pick',.55);cards()};
 }
 mercCard(T);$('#ats').replaceChildren();top()
}
/* ---------- 物品 ---------- */
const packL=m=>Object.keys(ITEMS).filter(k=>m.pk[k]>0);
const itB=(k,n,o='')=>`<button type="button" class="itb ${fieldItem15(k).n.length>5?'long11 ':''}${o}" data-it="${k}" title="${fieldItem15(k).n} · ${fieldItem15(k).d}" aria-label="${fieldItem15(k).n}，${n} 个">${itI(k)}<b>${fieldItem15(k).n}</b>${n>1?`<em>${n}</em>`:''}</button>`;
/* ---------- 整备：装备 / 背包和钱 ---------- */
let GB=null;const canEdit=o=>!(o&&o.dead)&&!G.B&&(scene==='map'||scene==='vault')&&!G.over&&(!o||isMe(o)||G.manages17(o,ME)),doOp=(o,f)=>{if(NET)NET.op(o,f);else f(act_(o))};
// 手动接管按干员分别设置，单独整理人机的装备、行囊不改变其行动方式。
function pilotRow17(h){
 h.querySelector('.pilot17')?.remove();
 if(G.practice||!G.bots17.length||G.B||G.over||!['map','vault'].includes(scene))return;
 const mine=G.captain17===ME;
 const row=el(`<div class="pilot17"><strong>人机指挥</strong>${G.bots17.map(o=>{
  const busy=o===G.asking17;
  const action=o.dead?'已倒下':!mine?o.human?'房主指挥':'自动':busy?'行动中':o.human?'交还':'接手';
  const label=o.cn+' · '+(busy?'行动结束后可交还':action);
  return `<button type="button" data-pilot17="${o.i}" aria-label="${label}" title="${label}" aria-pressed="${o.human}" ${!mine||busy||o.dead?'disabled':''}>${av(o)}<span>${o.cn}</span><b>${action}</b></button>`
 }).join('')}<small>${!mine?'只有房主能指挥人机':G.bot17(G.asking17)?'轮到其他队员时可交还控制':'不用接手也能换装、转钱和交物品'}</small></div>`);
 h.querySelector('header').after(row);
 $$('[data-pilot17]',row).forEach(b=>b.onclick=()=>{
  const m=G.team[+b.dataset.pilot17],on=!m.human;
  if(!G.manages17(m,ME)||b.disabled)return;
  b.disabled=true;
  doOp({t:'pilot17',m:m.i,on},ok=>{
   if(!G)return;
   toast(ok?(on?'已接手'+m.cn+'，走位和战斗由你决定':m.cn+'已交还电脑操作'):'现在不能切换，请在其他队员行动时再试',2000);
   cards();if(GB)drawGear()
  })
 })
}
function gearBox(m,tab='eq'){if(G.practice&&G.part==='heal'){m=G.team[0];tab='pk'}sfx('click',.7);GB={m,tab,sel:null,prep28:NET?.prep28,h:el('<div class="card gb"><header><nav></nav><div class="gt"></div><button class="x" aria-label="关闭">×</button></header><div class="gbd"></div></div>'),back:TP?1:0,old:!TP&&box.className==='on'&&box.firstChild||null};$('.x',GB.h).onclick=()=>{sfx('click',.6);const b=GB.back,o=GB.old;GB=null;if(o){if(o.resume23)o.resume23();else open(o);cards();return}close();cards();if(b&&TP){open(TP.h);drawTown()}else if(!G.B&&map2.redraw)map2.redraw()};open(GB.h);drawGear()}
function drawGear(){const {m,h,tab}=GB,sc=$('.gbd',h).scrollTop;h.classList.toggle('six-bag6',G.team.length>3);h.style.setProperty('--bag6',G.team.length);pilotRow17(h);$('nav',h).innerHTML=G.team.map(o=>`<button class="${o===m?'on':''}" data-m="${o.i}">${av(o)}<span>${o.cn}</span></button>`).join('');$('.gt',h).innerHTML=[['eq','装备'],['pk','行囊'],...(G.on('line')?[['ps','战位']]:[])].map(([k,n])=>`<button class="${tab===k?'on':''}" data-tab="${k}">${n}</button>`).join('');
 const B=$('.gbd',h);B.className='gbd t_'+tab;tab==='eq'?gearEq(B):tab==='ps'?gearPs(B):gearPk(B);B.scrollTop=sc;if(G.practice)G.bagUI(GB);$$('[data-m]',h).forEach(b=>b.onclick=()=>{sfx('click',.5);GB.m=G.team[b.dataset.m];GB.put=0;GB.flt=null;GB.sel=null;drawGear()});$$('[data-tab]',h).forEach(b=>b.onclick=()=>{sfx('click',.5);GB.tab=b.dataset.tab;GB.sel=null;GB.put=0;B.scrollTop=0;drawGear()})}
function gearEq(D){const {m,h,sel}=GB,ed=canEdit(m),mx=G.maxhp(m),w=G.kind(m).at;
 const DL=G.on('doll'),two=G.two(m),rack=DL?G.rack(m):null,ss=sel&&!sel.on&&GEAR[sel.g].k==='r'?GEAR[sel.g].sl:null,st_=sel&&!sel.on&&GEAR[sel.g].k==='r'?G.seat(m,sel.g):null,
    putAt=DL&&ss&&st_?.ok?(st_.i>=0?ss:Object.entries(G.rack(m,[...m.eq.r,sel.g])).find(([,i])=>i===m.eq.r.length)?.[0]):null,
    slot=(g,i,s)=>`<button class="sl ${g?gearClass12(GEAR[g]):'r0'}${s&&!GB.put&&(GB.flt===s||putAt===s)?' put':''}${s==='off'&&two?' f-no':''}${g&&G.rot[g]?' rot':''}${sel&&sel.g===g&&g&&sel.on?' sel':''}${GB.put&&i>=0&&s!=='off'?' put':''}" ${GB.put&&(i<0||s==='off')?'disabled':''} data-s="${i}" ${g?`aria-label="${gearLabel12(GEAR[g])}"`:''} data-g="${g||''}"${s?` data-sl="${s}"`:''}>${g?gi(g):s==='off'&&two?gi(m.eq.w):'<i></i>'}${g&&(m.stk[base(g)]||0)?`<em>${m.stk[base(g)]}</em>`:''}</button>`,B=[...m.bag].filter(g=>!GB.flt||GEAR[g].sl===GB.flt||GB.flt==='kit'&&['token','book'].includes(GEAR[g].sl)).sort((a,b)=>(GEAR[a].k<GEAR[b].k?1:-1)*(GEAR[a].k!==GEAR[b].k)||(GEAR[b].quality12?.rank||GEAR[b].r)-(GEAR[a].quality12?.rank||GEAR[a].r));
 D.innerHTML=`<section class="l">${xpH(m)}<div class="at">${stats10.map(k=>`<div class="${k===w?'mn':''}" title="${ATD[k]}"><small>${statIcon10(k)}${AT[k]}</small><span><u style="width:${G.st(m,k)}%"></u></span><b>${G.st(m,k)}</b></div>`).join('')}</div><div class="st">${[['生命',m.hp+'/'+mx],['攻击',Math.round(G.atk(m))],['物防',G.heroArmor14(m,G.B?.team.find(t=>t.m===m),false)],['法抗',G.heroArmor14(m,G.B?.team.find(t=>t.m===m),true)]].map(a=>`<span>${a[0]}<b>${a[1]}</b></span>`).join('')}</div>
 ${resistLine9(m)}${m.al||Object.keys(m.ail).length?`<div class="tl">${m.al?`<p><b style="color:${ALTAR[m.al].c}">${ALTAR[m.al].n}</b>${ALTAR[m.al].d}${G.on('great')&&G.un.includes('g_'+m.al)?`；高级圣所：${GALT[m.al].d}`:''}。致命一击下可抵御一次重伤并碎裂${G.woe('crumble')?'（当前受“圣所失能”压制暂时失效）':''}</p>`:''}${Object.keys(m.ail).map(k=>`<p><b style="color:${AIL[k].c}">${AIL[k].n}</b>${AIL[k].d}。可使用${AIL[k].cure}净化，或于城镇旅舍治疗</p>`).join('')}</div>`:''}
 ${G.on('pipe')?`<div class="tl"><p><b><img class="vessel13" src="${url('g/'+VESSELS13[m.pipe||0].ic)}" alt="">${PIPES[m.pipe||0]} ${gradeTag12(VESSELS13[m.pipe||0])} · ${m.pipe||0} 级</b>${pipeT(m)}</p></div>`:''}<div class="tl">${m.plus.wander9?`<p><b>流浪者</b>基础六维 ${rawStat12(m,'str')}，运气 ${rawStat12(m,'luk')}。没有职业技能与武器专精。换装可改变招式。</p>`:`${G.on('operative9')?'<p><b>'+m.d.sk+'</b>职业主动 · 技力 '+G.skc(m)+' · '+(herbalPreview1511(m)?.text||skillText17(m.d))+'</p>':''}<p><b>${m.d.ps}</b>职业被动 · ${passiveText24(m.d)}</p>${subH(m.d)}`}${m.tal.map(([a,b])=>`<p class="ta"><b>${SUBS[m.d.sub].talents[a][b].n}</b>${SUBS[m.d.sub].talents[a][b].d}</p>`).join('')}</div></section>
 <section class="rt"><div class="slots${DL?' f-doll':''}"><div>${slot(m.eq.w,-1)}<small>${DL?two?'双手武器':'单手武器':'武器'}</small></div><div class="r6">${DL?SLD.map(s=>{const i=rack[s]??-1,g=m.eq.r[i];return `<div>${slot(g,i,s)}<small>${s==='off'&&two?'已占用':SLOT[g?GEAR[g].sl:s]}</small></div>`}).join(''):[...Array(SLOTS)].map((_,i)=>slot(m.eq.r[i],i)).join('')}</div></div>
 <h4>${m.cn}的背包${GB.flt?` · ${SLOT[GB.flt]}`:''}<i>${B.length?B.length+' 件':'空置'}</i>${GB.flt?'<button data-nf>显示全部</button>':''}${ed&&B.length?'<button data-auto>智能配装</button>':''}</h4><div class="bagl">${B.map(g=>`<button class="sl ${gearClass12(GEAR[g])}${G.rot[g]?' rot':''}${sel&&sel.g===g&&!sel.on?' sel':''}" data-b="${g}" aria-label="${gearLabel12(GEAR[g])}">${gi(g)}${(m.stk[base(g)]||0)?`<em>${m.stk[base(g)]}</em>`:''}</button>`).join('')}</div>
 <div class="det">${sel?`<q class="${gearClass12(GEAR[sel.g])}">${gi(sel.g)}</q><div>${gcard(sel.g,m)}${GEAR[sel.g].k==='w'?weaponList9(sel.g,m):''}${G.rot[sel.g]?'<span class="b">已遭受腐蚀，效果暂时失效。需以防蚀修缮包或工坊修缮，再次腐蚀将永久损毁</span>':''}</div>${ed?sel.on?GEAR[sel.g].k==='r'?'<button class="go" data-off>卸下</button>':'':GB.put?'<p>点击目标槽位进行替换</p>':st_&&st_.why?`<p>${st_.why}，更换单手武器后方可装备</p>`:`<button class="go" data-on>${GEAR[sel.g].k==='w'?'装备武器':DL?st_.choose?'替换藏品':st_.i>=0?`替换${SLOT[ss]}`:`装备至${SLOT[ss]}`:m.eq.r.length<SLOTS?'装备藏品':'替换藏品'}</button>`:`<p>${m.dead?'该干员已倒下，救起后方可调整' :G.B?'轮到本人时打开战斗背包换装':'由物主主动转交'}</p>`}`:`<p class="no_">点选装备查阅详情。${ed?(G.manages17(m,ME)?'可以替人机换装，也能把背包里的装备交给附近队员':'可穿戴、出售或转交自己的装备')+(DL?'；点选空置部位可筛选对应装备。':'。'):m.dead?'倒下干员的装备暂时锁定，救起后可继续使用。':G.B?'轮到本人时可从战斗背包换装。':'其他玩家的干员装备需由本人调整。'}</p>`}</div></section>`;
 if(sel&&!sel.on&&ed&&!GB.put&&m.bag.includes(sel.g)){
  const row=el('<div class="bag-send"><small>转交装备</small></div>',$('.rt',D));
  for(const other of G.team.filter(o=>o!==m)){
   const b=el(`<button type="button" ${G.close(m,other)?'':'disabled'}>${av(other)}${other.cn}${G.close(m,other)?'':' · 太远'}</button>`,row);
   b.onclick=()=>{if(b.dataset.sure!=='1'){b.dataset.sure=1;b.textContent='确认交给'+other.cn;return}
    b.disabled=true;doOp({t:'gift',m:m.i,to:other.i,g:sel.g},ok=>{
     toast(ok?'已转交给'+other.cn:'无法转交，请检查距离和背包',1450);
     if(GB){GB.sel=null;drawGear()}
    })}
  }
 }
 const re=()=>{sfx('equip',.65);if(sel?.g)Snd.detail13(GEAR[sel.g].type13==='盾牌'?'metal':'clasp',SPEED,.8);cards();if(!GB)return;GB.put=0;GB.sel=null;drawGear()};$$('[data-s]',h).forEach(b=>b.onclick=()=>{const g=b.dataset.g,i=+b.dataset.s;if(GB.put&&i>=0&&sel){doOp({t:'equip',m:m.i,g:sel.g,slot:i},re);return}if(!g){const s=b.dataset.sl;if(!s)return;sfx('pick',.5);GB.flt=GB.flt===s?null:s;GB.sel=null;drawGear();return}sfx('pick',.5);GB.put=0;GB.sel={g,on:1};drawGear()});$$('[data-b]',h).forEach(b=>b.onclick=()=>{sfx('pick',.5);GB.put=0;GB.sel={g:b.dataset.b};drawGear()});
 const on=$('[data-on]',h);const nf=$('[data-nf]',h);if(nf)nf.onclick=()=>{sfx('click',.5);GB.flt=null;drawGear()};if(on)on.onclick=()=>{if(st_?.choose){GB.put=1;drawGear()}else doOp({t:'equip',m:m.i,g:sel.g},re)};const off=$('[data-off]',h);if(off)off.onclick=()=>doOp({t:'off',m:m.i,g:sel.g},re);const au=$('[data-auto]',h);if(au)au.onclick=()=>{const b=JSON.stringify(m.bag);doOp({t:'auto',m:m.i},()=>{re();if(JSON.stringify(m.bag)===b)toast('背包里没有更合适的装备',1300)})}}
/* 三个人的背包和钱并排：点一样东西，下面选给谁 */
function gearPk(D){const {m,sel}=GB,o=sel&&G.team[sel.o],ed=canEdit(o||null),far=(a,b)=>!G.close(a,b),mine=isMe(o)&&map2.plan&&G.cur===o;
 const p=NET?.live&&NET.prep28,own=p&&G.inPrep28(p,G.team[ME]),drug=own&&sel?.k&&o===G.team[ME];
 const why=drug?G.prepReason28(p,o,sel.k):'',use=sel?.k&&(p?drug&&!why:mine&&!G.cant(o,sel.k));
 D.innerHTML=`<div class="pk3">${G.team.map(a=>`<section class="${a===m?'on':''}"><header>${av(a)}<p><b>${a.cn}</b><small>${a===m?where(a):far(a,m)?'超出支援范围，无法划转':where(a)}</small></p></header><button class="cn${sel&&sel.o===a.i&&sel.coin?' sel':''}" data-c="${a.i}">${ING}<b>${a.coin}</b><small>源石锭</small></button><div class="bh"><b>行囊</b><small>${G.cnt(a)}/${G.cap()}</small></div><div class="itl">${packL(a).map(k=>itB(k,a.pk[k],(sel&&sel.o===a.i&&sel.k===k?'sel ':'')+`" data-o="${a.i}`)).join('')}${'<i class="s0"></i>'.repeat(Math.max(0,G.cap()-G.cnt(a)))}</div></section>`).join('')}</div>
 <div class="det gv">${!sel?`<p class="no_">${own?'点自己行囊里的整备药品即可使用。':'点源石锭或补给，再选接收的队员。'}${G.bots17.length?G.captain17===ME?'可以从人机行囊转出。':'人机的物品由房主转交。':''}${G.B?'交战期间无法划转物资。':'相距 3 格支援范围内方可自由划转。'}</p>`:sel.coin?`<span class="big">${ING}</span><div><b>${o.cn}的资金</b><small>${o.dead?'倒下后不能转交':G.B?'交战期间无法转交':!ed?G.bot17(o)?'仅房主可转出':'仅本人可转出':`持有 ${o.coin} 枚源石锭`}</small></div>`:`${itI(sel.k,'lg')}<div><b>${fieldItem15(sel.k).n}</b><span>${itemDesc(o,sel.k)}</span>${why?`<small>${why}</small>`:""}</div>`}${sel?`<div class="gvb">${use?`<button class="go sm" data-use ${p?.pending?'disabled':''}>${sel.k==='tent'?'扎营':'使用'}</button>`:''}${G.team.filter(b=>b!==o).map(b=>{const no=!ed||far(o,b);return sel.coin?`<p class="${no?'no':''}">划转予${b.cn}${[5,10].map(n=>`<button data-t="${b.i}" data-n="${n}" ${no||o.coin<n?'disabled':''}>${n}</button>`).join('')}<button data-t="${b.i}" data-n="9999" ${no||!o.coin?'disabled':''}>全部</button>${no&&ed?'<small>超出范围</small>':''}</p>`:`<button class="tg" data-t="${b.i}" ${no||G.cnt(b)>=G.cap()?'disabled':''}>${av(b)}转交${b.cn}${ed&&far(o,b)?'<small>超出范围</small>':G.cnt(b)>=G.cap()?'<small>行囊已满</small>':''}</button>`}).join('')}</div>`:''}</div>`;
 const again=()=>{cards();GB&&drawGear();if(TP)drawTown()};$$('[data-c]',D).forEach(b=>b.onclick=()=>{sfx('pick',.5);GB.sel={o:+b.dataset.c,coin:1};drawGear()});$$('[data-it]',D).forEach(b=>b.onclick=()=>{sfx('pick',.5);GB.sel={o:+b.dataset.o,k:b.dataset.it};drawGear()});
 $$('[data-t]',D).forEach(b=>b.onclick=()=>{const t=+b.dataset.t;if(b.disabled)return;b.disabled=true;if(sel.coin)doOp({t:'pay',m:o.i,to:t,n:+b.dataset.n},v=>{if(v){sfx('sell',.8);toast(`${o.cn} 向 ${G.team[t].cn} 转了 ${v} 枚源石锭`,1550)}else toast('划转失败，请核对余额和距离',1500);again()});else doOp({t:'hand',m:o.i,to:t,k:sel.k},v=>{if(v){sfx('equip',.7);if(GB&&!o.pk[sel.k])GB.sel=null}again()})});const u=$('[data-use]',D);if(u)u.onclick=()=>{
  const k=sel.k;
  if(p){
   if(!NET?.live||NET.prep28!==p||p.pending||o!==G.team[ME]||G.prepReason28(p,o,k))return;
   if(NET.room?.hold||NET.stop17||!NET.k.up){toast('请在联机恢复后使用',1300);return}
   p.pending=true;u.disabled=true;
   doOp({t:'med28',m:o.i,k,n:p.n,seq:p.seq[o.i]},ok=>{
    p.pending=false;
    if(NET?.prep28!==p)return;
    if(!ok)toast('未使用，请核对整备状态和剩余药品',1400);
    if(GB?.prep28===p){if(GB.sel===sel&&!o.pk[k])GB.sel=null;again()}
   });
   return
  }
  const f=map2.plan;if(!f)return;
  GB=null;close();f({act:'use',k})
 }}

/* 大职业和子职业各自带的被动 */
const subH=d=>{const S=SUBS[d.sub],C=CLS[d.cls];return `<p><b>${C.n}</b>${classText17(d)}</p><p><b>${S.p[0]}</b>${traitText24(d)}</p><p><b>${S.q[0]}</b>${S.q[1]}</p>`};
/* ---------- 地块下面的铭牌 ---------- */
const masked=q=>q.x&&q.x.t==='foe'&&G.woe('mask')&&!G.team.some(m=>hexd(G.map.cells[m.cell],q)<=2);
const NAME={chest:x=>x.tut?'测绘空投箱':x.sea?'海上漂流箱':['','企鹅物流配送箱','莱茵生命冷藏箱','黑钢国际押运箱'][Math.min(3,x.r||1)],event:x=>(G.events.find(e=>e.id===x.e)||{t:'未知异动'}).t,village:x=>x.n,camp:x=>x.supply?'海上补给浮台':'野战营地',lost:x=>x?.signal11?'求救信号 · 记录仪':'遗失委托物资',sight:x=>x.n,trap:x=>trp(x)[1],altar:x=>ALTAR[x.k].n,haunt:x=>G.scourges[x.w].h,cult:()=>WON.cult.n,hero:()=>WON.hero.n,ball:x=>x?.landing15!=null?'热气球 · 停靠':WON.ball.n,night:()=>WON.night.n+(G.night()?'':'（未营业）'),fair:()=>WON.fair.n};
const nm16=t=>`<span class="nm16">${t}</span>`;
function plate(q){const x=q.x,t=x.t;if(t==='foe'||t==='boss'){const h=masked(q),n=x.foes.length,same=x.foes.every(f=>f===x.foes[0]),L=G.elv(q),s=t==='foe'&&!h&&!G.wsEditor&&safe(x,G.team,L);return [x.job?RINGC.quest:x.beast?RINGC.cloud:RINGC.danger,(h?'？？？':lvT(L,G.wsEditor?{lv:L}:G.team[ME])+(t==='boss'&&!x.wsSpawn&&G.mapId!=='workshop'?G.isJY?GardenJournal.encounter(G,x):'“萨米的意志”':nm16(G.enemies[x.foes[0]].cn+(n>1?same?` ×${n}`:` 等 ${n} 名`:''))))+(x.job?`<u class="q">${x.aco?'净化目标':'讨伐目标'}</u>`:x.beast?'<u>坍缩体</u>':x.elite?'<u>精英</u>':s&&s[0]==='b'?'<u>高危</u>':'')]}if(t==='haunt')return [RINGC.danger,`${lvT(G.slv(x),G.team[ME])}${G.enemies[G.scourges[x.w].f].cn}<u>灾厄首领</u>`];return [t==='altar'?ALTAR[x.k].c:RINGC[cat3(x)],nm16(NAME[t]?NAME[t](x):'未知异动')]}
const jyCloud15='<em class="b">岁气祸乱区 · 每回合流失 10% 生命，并附加侵蚀</em>';
const CLD='<em class="b">天灾云域：每回合流失 10% 生命，并附加源石尘侵蚀</em>';
function pinCell(q){if(q.x?.station&&!q.x.port&&!rideHi)return;if(q.pin||q.actor||!q.seen&&!G.wsSight||!q.x||q.x.t==='village'&&!q.x.wharf&&!q.x.island||q.x.by)return;const x=q.x,t=x.t;let dy=.60;
 const rov=t==='haunt'&&x.out;if(t==='foe'||t==='boss'||rov){const k=rov?G.scourges[x.w].f:x.foes[0],big=(G.isJY&&t==='boss'?1.04:t==='boss'?.52:rov?.9:x.elite?.86:.82)*(G.enemies[k].big?.6:1);q.actorKind=k;q.actor=new Actor(G.enemies[k].id,{x:cx(q),y:cy(q),z:hOf(q)+.02,face:-1,k:big,fly:G.enemies[k].fly});q.actor.al=0;q.actor.ready.then(()=>{const a=q.actor;if(a){shade(q);tween(420,v=>{a.al=v},'out',1)}});dy=.52}
 if(t==='town'||x.wharf||x.island)q.pin=el(`<div class="pin town w${x.w>=7?3:x.w>=5?2:1}"><b>${x.port||G.land.port.has(q.i)?ico('ship'):emblem(x.nat,'dk')}${x.n}${x.mobile?'<u class="city-depart">D'+clockAt((x.depart-1)*G.daySpan()).day+' 迁</u>':''}${x.sg?'<u class="f-sg">围困中</u>':''}</b></div>`,pins);else if(t==='den')q.pin=el(`<div class="pin den${G.pace()>=x.at?' aw':''}"><b>${ico(x.cave?'ship':'den')}${x.n}${stars(x.lv)}</b></div>`,pins);else if(t==='haunt'&&!rov)q.pin=el(`<div class="pin den f-hp${x.up?' aw':''}"><b>${hauntH(x)}</b></div>`,pins);
 else{const [c,h]=plate(q);q.pin=el(`<div class="pin pt ${t}" style="--c:${c}"><b><i></i>${h}</b></div>`,pins)}q.pin.q=q;const hv=t==='town'||t==='den'||t==='haunt'&&!rov;q.pin.dy=hv?.62:dy;if(!hv)q.pin.lo=1;if(!G.practice&&q.i===goalAt()&&!G.step.has(G)){map2.storyPin11?.classList.remove("target11");map2.storyPin11=q.pin;q.pin.classList.add("target11")}PINS.add(q.pin);posPin(q.pin)}
/* 伪装：远处的敌人只剩一个黑影 */
function shade(q){const a=q.actor;if(!a||!a.sp)return;const c=masked(q)?0x20262b:0;if(a.tint!==c||!a.shd){a.shd=1;a.tint=c;a.sp.tint=c||0xffffff}}
function repin(){for(const q of G.map.cells)if(q.actor&&q.x){shade(q);const b=q.pin&&$('b',q.pin);if(b){const h='<i></i>'+plate(q)[1];if(b.pt!==h){b.innerHTML=h;b.pt=h}}}else if(q.pin&&q.x&&q.x.t==='den')q.pin.classList.toggle('aw',G.pace()>=q.x.at);else if(q.pin&&q.x&&q.x.t==='haunt'){const b=$('b',q.pin),h=hauntH(q.x);q.pin.classList.toggle('aw',!!q.x.up);if(b.pt!==h){b.innerHTML=h;b.pt=h}}else if(q.pin&&q.x&&q.x.t==='night'){const b=$('b',q.pin),h='<i></i>'+plate(q)[1];if(b.pt!==h){b.innerHTML=h;b.pt=h}}else if(q.pin&&q.x&&q.x.t==='town'){const u=$('.f-sg',q.pin);if(!!u!==!!q.x.sg)unpin(q)}}
/* ---------- 鼠标停在格子上的说明 ---------- */
const tipE=$('#tip');function info(q){if(q.jy&&!q.x){if(q.k===3)return ['寒潭',['深不见底，无法通行。']];if(q.k===2)return ['绝壁',['沿栈道绕行。']];if(q.cl)return ['岁气祸乱区',[jyCloud15,'花色异常鲜明，淡淡的香火味混着陈旧气息。'],'jy_floret']}const x=q.x,m=G.cur||G.team[ME];if(!x)return q.b==='mt'?['险峻山脉',['不可通行地形']]:q.cl?['天灾云域',[CLD,'脱离云域后残留源石尘仍将持续侵蚀，需使用抑尘解毒剂净化'],'shard']:null;const t=x.t,k=key3(q),I=info1(q,x,m,t,k);if(I&&q.cl)I[1]=[...I[1],G.isJY?jyCloud15:CLD];return I}
function info1(q,x,m,t,k){
 if(q.jy){
   if(t==='boss'&&!x.wsSpawn&&!G.open())return ['见字祠 · 闭园禁区',[G.jy3?'在录籍塔交接拓片，循山路步行登顶。随队信物决定可选的终局。':'录籍塔交接拓片后，循山路步行登顶，与易、梁试阵。'],'jy_jianzi'];
   if(t==='boss'&&G.jy3&&!x.final3&&jyRoutes3(G.sx.jy.finale).length)
    return [GardenJournal.encounter(G,x),[GardenJournal.next(G),'交接前可退回整备。'],'jy_jianzi'];
   if(t==='den')return [x.n,['从月洞门入境。四向岔道相接，回到中心即可离境。','先镇抚两处守卫，再进深处。通关可取战利品、削弱'+(G.jy3?'终局首领':'园主试阵')+'并延缓岁气淤积 '+G.daySpan()+' 轮。'],k];
   if(t==='town'||t==='village')return [x.n,[q.pl.full,x.sg?'正受围困，击退或驱散后可入内。':t==='town'?'旅舍、补给和悬赏照常开放。'+jyBoardName15({cell:q.i}):'可在此停留歇脚、整备行囊。'],'jy_'+TerraSites.gardenLandmark(q)[0]];
   if(t==='event')return [NAME.event(x),[x.e==='core'?'镇压岁息凝核，随后到留影祠拓碑。':G.events.find(e=>e.id===x.e)?.d||'抵达此处调查。'],k];
   if(t==='sight'&&q.pl)return [x.n,[q.pl.full,x.by?'已勘察完毕':'首名抵达可获经验并随机提升一项基础属性 +1'],'jy_'+TerraSites.gardenLandmark(q)[0]]
 }
 if(x.atlas9)return atlasInfo9(q,x,m,k);switch(t){case 'haunt':case 'cult':case 'hero':case 'ball':case 'night':case 'fair':return wonInfo(q,x,m,t,k);case 'foe':case 'boss':{if(masked(q))return ['敌情不明',['受“去量化”干扰，接近至 2 格内方可侦知敌方编制']];if(t==='boss'&&!x.wsSpawn&&!G.open())return ['“萨米的意志”',['暴风雪封锁了通路。推进主线至“北上萨米”或临近天灾期限时方可进入']];const L=G.elv(q),w=G.crew(q),o=G.team.filter(a=>!w.includes(a)),J=t==='foe'?G.joins(q):[],AF=[...x.foes,...J.flatMap(o=>o.foes)],s=safe({...x,foes:AF},w.length?w:[m],L),p=t==='foe'&&!G.near16?G.pull(q):[];return [lvT(L)+foeN(x.foes),[...x.foes.map(f=>G.enemies[f].tip).filter((t,i,a)=>t&&a.indexOf(t)===i),...(x.job?['悬赏讨伐目标']:[]),`<span class="jn_">${w.length?`<b>${w.map(a=>av(a)+a.cn).join(' ')} 协同参战</b>`:''}${o.length?`<i>${o.map(a=>av(a)+a.cn).join(' ')} 超出支援范围</i>`:''}</span>`,`${w.length?'协同战力评估':'单兵战力评估'}：<em class="${s[0]}">${s[1]}</em>，胜利每人 +${G.xpOf(AF,L)} 经验`,...(J.length?[`<em class="m">邻格的${J.map(o=>foeN(o.foes)).join('、')}会一同参战</em>`]:[]),...(p.length?[`<em class="m">邻格的${p.map(i=>foeN(G.map.cells[i].x.foes)).join('、')}可能同步增援</em>`]:[])]]}
  case 'den':if(G.on('scourge')||x.cave)return [x.n,[x.cave?'海蚀洞：仅能乘船抵达的海上地牢，肃清后获得高阶藏品与阿戈尔净水珠':'祸源据点，需连续突破多层守军。肃清后全队轮分 1 件装备，削弱最终首领并延缓天灾 '+G.daySpan()+' 轮；取回芙尔妲密文板可择一：坍缩 -1、医疗支援 +1 或驱散灾厄',G.on('lock')?'封锁期间主动撤离须用信标，闸门失败退回入口，联动台失手扣血后原地重试':'探索中途可随时撤离'],k];return [x.n,[`祸源据点，需连续突破多层守军。肃清后全队轮分 1 件装备，${hopeT()} +1，削弱最终首领并延缓天灾 ${G.daySpan()} 轮`,G.pace()>=x.at?`<em class="b">已苏醒：${WOE[x.w].n}</em>（${woeDetail29(x.w)}）`:`${wakeText(x.at)}苏醒，触发“${WOE[x.w].n}”：${woeDetail29(x.w)}`],k];
  case 'chest':return [NAME.chest(x),['进行运气检定，命中格数越多战利品品质越高；持有特种破锁器可直接完美开启'],k];case 'camp':if(x.supply)return [x.n,['靠近浮台修复 1 点船体，全船恢复 20% 生命与 1 理智，补充一件物资。'],k];return ['野战营地',['邻近友方回复 50% 最大生命与 1 点理智，并搜获 1 件随机补给'],k];case 'event':return [NAME.event(x),[{core:'悬浮于风暴眼中心的天灾晶核，主线关键目标',crys:'高纯度活性源石晶簇，可尝试采集',wrecks:'翻覆于灾区的重型运输车，可搜寻遗落物资'}[x.e]||'踏入地块触发调查'],k];case 'lost':return [NAME.lost(x),[x.signal11?'抵达此处，回收北线测绘队的记录仪':'踏入该地块即可回收并交付委托'],k];
  case 'sight':return [x.n,[x.by?'已勘察完毕':'首名抵达可获经验并随机提升一项基础属性 +1'],k];case 'altar':return [ALTAR[x.k].n,[x.by?'已被缔结庇护':ALTAR[x.k].d+'。完全恢复，庇护持续至抵御一次致命一击'],k];case 'trap':return [trp(x)[1],[trp(x)[2]+'，建议绕行规避'],k];case 'town':if(x.station)return [x.n,['移动城市已迁出，铁路仍可使用。'+(x.port?'沿岸船坞继续营业。':'')]];if(x.ship)return [x.n,['远征起航点。舰内舱室免费休整，配备补给商铺与锻造工坊']];return [x.n,[...(x.mobile?[`移动城市 · 预计 ${wakeText(x.depart)} 迁往 ${G.map.cells[x.to].pl.n} 站，驻员、围城或天灾会令迁移顺延。`]:[]),...(x.sg?[`<em class="b">${G.enemies[G.scourges[x.sg].f].cn}正在围困该城，击退或驱散后方可进入</em>`]:[]),`${natOf(x.nat).cn}辖下${SIZE(x.w)}。提供军械补给、旅舍医疗、${x.w>=4?'锻造工坊、':''}悬赏委托与城际专列`,...(G.on('ship')&&G.land.port.has(q.i)?['沿海港口：设有船坞，可购置与修缮船只']:[])]];case 'village':if(x.island||x.wharf)return [x.n,[x.island?'靠岛补给、修船或个人休整':'船坞营业中，可购船、修船和补充航海物资'],k];return [x.n,['边陲聚落。可采购基础军械、藏品与补给，并提供旅舍休整']]}return null}
function tip(q,px,py){if(!q||!(q.seen||q.seen0||q.sea&&(reachS?.has(q.i)||G.boat?.cell===q.i))||cam.k<NEAR||scene!=='map'){tipE.className='';return}let I=info(q);
 if(G.boat?.cell===q.i&&map2.rg?.canBoard)I=[BOATS[G.boat.k|0].n,['点击登船，附近 2 格内的陆上队员一同出海。',map2.rg.dest?'保留本次剩余步数。':'上船后可进行航行检定。'],'boat'];
 else if(q.sea&&reachS?.has(q.i)&&!I&&map2.rg?.m&&G.q(map2.rg.m).sea)I=[q.sea>4?'远洋航道':'近海航道',['点击这里航行'+(pathS?.size?' · '+pathS.size+' 步':'')]];
 
 if(q.sea&&I&&q.x?.t!=='watch9'&&G.guardedSea9(q))I[1].push('静潮守望塔覆盖 · 免受海嗣巨兽伏击');
 const t=G.tentAt(q.i);
 if(t){
  const tail=I?[I[0],...I[1]]:[];
  I=['野战帐篷 · '+fieldTime(t),['队员到达同格，可休整或冥想。',...tail],'fieldTent'];
 }
 const D_=G.team.filter(o=>o.dead&&o.cell===q.i);if(D_.length)I=[D_.map(o=>o.cn).join('、')+'的求救信标',[G.hope>0?'存活队友抵达此地块后，可消耗 1 次医疗支援将其救起':'医疗支援已用尽，需在城市诊所支付源石锭安排转运',...(I?I[1]:[])],'tomb'];if(!I){tipE.className='';return}if(tip.q!==q||tip.d!==G.tn||tip.rg!==map2.rg){tip.rg=map2.rg;tip.q=q;tip.d=G.tn;tipE.innerHTML=`${I[2]?`<img alt="" src="${m3(I[2],84,72)}">`:''}<div><b>${I[0]}</b>${I[1].map(t=>`<p>${t}</p>`).join('')}</div>`}tipE.className='on';const r=tipE.getBoundingClientRect();tipE.style.left=Math.max(8,Math.min(vw-r.width-8,px+18))+'px';tipE.style.top=Math.max(64,Math.min(vh-r.height-8,py+16))+'px'}
/* ---------- 图例 ---------- */
/* 记录：漏看了可以翻回去 */
// 战绩只读取结算页的四个计数。开战时留一份快照，结束后固定差值，不写回对局或存档。
const Report19=(()=>{
 const rounds=new WeakMap(),fields=['dmg','healed','tank','kills'];
 function totals(g,base){
  return g.team.map(m=>Object.fromEntries(fields.map(k=>[k,Math.max(0,(m[k]||0)-(base?.[m.i]?.[k]||0))])))
 }
 function observe(g,event){
  if(event==='battle')rounds.set(g,{start:totals(g)});
  const r=rounds.get(g);
  if(r&&!r.last&&!g.B)r.last=totals(g,r.start);
  if(box.className)box.firstElementChild?.paint19?.()
 }
 // 用最大余数法分配最后几个百分点，三人占比相加始终等于 100%（还没输出时都为 0）。
 function shares(rows,total){
  if(!total)return rows.map(()=>0);
  const points=rows.map(r=>r.dmg*100/total),p=points.map(Math.floor);
  const left=100-p.reduce((a,b)=>a+b,0);
  points.map((v,i)=>({i,part:v-p[i]})).sort((a,b)=>b.part-a.part).slice(0,left).forEach(v=>p[v.i]++);
  return p
 }
 function show(){
  if(!G||box.className||!hud.classList.contains('live'))return;
  sfx('click');
  const g=G,h=el(`<div class="card report19" role="dialog" aria-label="小队战绩">
   <header><h3>小队战绩</h3><button type="button" class="swap19">行动日志</button><button class="x" aria-label="关闭">×</button></header>
   <div class="scope19"><div><button data-all19>本局累计</button><button data-one19>本场战斗</button></div><span>总伤害 <strong data-total19></strong></span></div>
   <div class="lines19">${g.team.map(m=>`<section style="--color19:${TC[m.i]}">
    ${av(m)}<div class="data19">
     <div class="who19"><b>${esc(m.cn)}</b><small></small><strong data-dmg19></strong><em></em></div>
     <div class="track19"><i></i></div>
     <div class="other19"><span>治疗 <b data-healed19></b></span><span>承伤 <b data-tank19></b></span><span>击倒 <b data-kills19></b></span></div>
    </div></section>`).join('')}</div>
   <footer>按实际造成的伤害统计，查看时游戏继续。</footer>
  </div>`);
  const all=$('[data-all19]',h),one=$('[data-one19]',h),lines=$$('.lines19 section',h);
  let single=!!g.B&&rounds.has(g),previous='';
  function paint(){
   const r=rounds.get(g),rows=single&&r?r.last||totals(g,r.start):totals(g);
   const owners=g.team.map(m=>ALL?'':nickOf(m)||'电脑');
   const key=JSON.stringify([rows,owners,single,!!r,!!g.B]);
   if(key===previous)return;
   previous=key;
   one.hidden=!r;one.textContent=g.B?'本场战斗':'上场战斗';
   all.setAttribute('aria-pressed',String(!single));one.setAttribute('aria-pressed',String(single));
   const total=rows.reduce((n,v)=>n+v.dmg,0),pct=shares(rows,total);
   $('[data-total19]',h).textContent=total;
   rows.forEach((v,i)=>{
    const line=lines[i];
    $('small',line).textContent=owners[i];
    for(const k of fields)$('[data-'+k+'19]',line).textContent=v[k];
    $('em',line).textContent=pct[i]+'%';
    $('.track19 i',line).style.width=(total?v.dmg*100/total:0)+'%'
   })
  }
  h.paint19=paint;
  all.onclick=()=>{single=false;paint()};one.onclick=()=>{single=true;paint()};
  $('.swap19',h).onclick=()=>{close();recBox()};
  $('.x',h).onclick=()=>{sfx('click',.6);close()};
  paint();open(h,1)
 }
 return {show,observe}
})();
function recBox(){if(!G||box.className||!hud.classList.contains('live'))return;sfx('click');let d='';const l=[...REC].reverse().map(o=>{const k=`第 ${o.d} 天 · ${o.h?'夜晚':'白昼'}`,H=k===d?'':`<h4>${k}</h4>`;d=k;return H+`<p>${o.t}</p>`}).join(''),h=el(`<div class="card lg_ rec_"><header><h3>远征行动日志</h3><button type="button" class="swap19">小队战绩</button><button class="x" aria-label="关闭">×</button></header>${l||'<p>暂无行动记录。</p>'}</div>`);$('.swap19',h).onclick=()=>{close();Report19.show()};$('.x',h).onclick=()=>{sfx('click',.6);close()};open(h,1)}
function gardenLegend15(base){
 return [
  ['炎国 · 五峰六筑',[
   ['jy_mang','邙山镇','百姓与化形器伥共居。入园前可整备补给。'],
   ['jy_ting','听运亭',G.jy5?'到亭中首投。之后每日可从木盒选三枚，或险投第四枚。钱效持续至下次投钱。':G.jy2?'每天一次，花钱、衡钱、厉钱各一。钱效当天生效，晦明留至见字祠。':'投三枚通宝。依三席定初始晦明，每天可卜算一次。'],
   ['jy_gallery','观景长廊','行至听运亭与迎客楼之间的红木栈道中段，入内歇脚。'],
   ['jy_lou','迎客楼','第一峰。整备后凭游园车票乘高空缆车。'],
   ['jy_men','回望门','第二峰。三孔暗红牌楼，可乘缆车往返迎客楼。'],
   ['jy_ci','留影祠','镇压岁息凝核后到祠中拓印残碑。'],
   ['jy_ge','藏宝阁','与绩相逢，选择保留眼前的藏品或换过这一批货。'],
   ['jy_ta','录籍塔','园心藏书之处。交接拓片后步行登顶。'],
   ['jy_jianzi','见字祠',G.jy3?'在此交接信物。未改线时与易、梁试阵，交接云与漆后沿山路前往岁陵裂隙。':G.jy2?'易会依多数人晦明反相，再起时反转全场。单梁受十段打击即毁。':'易每轮反转晦明。同相护身，异相增伤。承梁出现时以同梁相合的一击破阵。']
  ],'event'],
  ['岁气祸乱区',[
   ['jy_incense','岁息凝核','进入花色异常鲜明的区域，镇抚岁气。驻留会流失生命并叠加侵蚀。'],
   ['jy_hollow','是非境','从树洞中心向四周探索，沿外环绕行。回到月洞门可离境。'],
   ['jy_jing','器伥与字伥','先镇抚两处守卫，再进入是非境深处。'],
   ['jy_cable','高空缆车','仅迎客楼与回望门之间通行，其他游园捷运沿红木栈道。'],
   ...(G.jy2?[
    ['jy_carving2','雕伥','庇护四邻并催快敌人的行动。近战可绕过 75% 远程减伤，击破后获胜另得 4 锭。'],
    ['jy_board2','硅基伥的棋局','留意棋局旁的双月共主。夕娥的传说传到这里，便符也随之而来。']
   ]:[])
  ],'cloud'],
  base[0],['战略要地',base[1][1].filter(a=>a[0]!=='gate'),'boon'],base[4],
  ['环境危害',base[6][1].filter(a=>a[0]!=='whirl'),'danger']
 ]
}
function legend(){if(!G||box.className)return;sfx('click');const S=[['探索交互',[['chest','企鹅物流配送箱','普通物资。黄黑双箭头封签，运气检定命中越多奖励越好'],['chest2','莱茵生命冷藏箱','精良物资。青白箱盖带冷却管，封存更高阶装备与补给'],['chest3','黑钢国际押运箱','稀有物资。三道金色警示条和加固锁芯，远处可见金色光柱'],['camp','野战营地','邻近友方集体回复生命与理智'],['fieldTent','野战帐篷','野战宿营袋搭建，维持 9 个角色回合。同格可休整或冥想'],['lamp','荒野奇遇','普通遭遇可跳过，地图地标可再次调查'],['sight','石碑与古迹','首次勘察获经验，并永久提升一项基础属性 +1']],'event'],['战略要地',[['al_wind','古老圣所','完全恢复，获常驻庇护并抵御一次重伤'],['gate','祸源据点','封闭式多层攻坚战，肃清后可取回芙尔妲密文板并获高阶藏品'],['haunt','灾厄领域',scourgeHelp('灾厄首领盘踞之地')],['cultal','密文祭坛','检定成功可择一：坍缩 -1、医疗支援 +1 或驱散灾厄'],['mark','委托目标','青色光标指引的悬赏任务地点'],['lost','遗失物资','寻物委托指定回收目标']],'boon'],['海域航行',[['boat','战术舟艇','在港口购船后点船登船，也可用便携冲锋舟下水。选落点时点海面航行，点可达海岸登陆'],['drift','漂流物资箱','散布于海面的补给货箱'],['bottle','海域奇遇','漂流瓶、大静谧遗船等海上事件'],['cave','海蚀洞','仅能乘船抵达的海上地牢'],['reef','暗礁','才艺检定失败时船体耐久 -2']],'quest'],['远征地点',Object.values(ATLAS9).map(w=>[w.model,w.n,w.d]),'event'],['奇观与游商',[['night','夜市','仅夜间营业，出售稀有装备、永久属性黑市秘丸与补给'],['fair','猩红剧团','凭请柬参与命运轮盘等游戏，禁止锁格'],['hero','英雄雕像','永久献祭 1 点理智上限换取海量经验'],['balloon','热气球','以运气检定飞越不可通行的山脉'],['tomb','求救信标','队友抵达后消耗 1 次医疗支援即可救起倒下的干员']],'trade'],['天灾云域',[['shard','云域险地','驻留每回合流失 10% 生命并叠加源石尘'],['core','天灾晶核','风暴眼核心目标，主线必取之物'],['crys','活性源石晶簇','检定成功可采集源石或精炼兵刃'],['wrecks','翻覆的重型运输车','可搜寻高阶医疗补给与遗物']],'cloud'],['环境危害',[['lava','熔岩裂隙','踏入流失 18% 最大生命'],['bog','剧毒泥沼','踏入附加持续中毒状态'],['icehole','脆弱薄冰','踏入附加减速冻伤状态'],['whirl','深海漩涡','海上险境，损毁船体并使船员流失生命'],['ch_poi','坍缩地块 · 毒蚀',CHT.poi.d],['ch_cur','坍缩地块 · 咒蚀',CHT.cur.d],['ch_fire','坍缩地块 · 炽蚀',CHT.fire.d]],'danger']];
 const h=el(`<div class="card lg_"><header><h3>沙盘图鉴与机制说明</h3><button class="x" aria-label="关闭">×</button></header>${G.jy2?GardenFightUI.links():''}<p class="hint">地块底座光环代表交互类型：黄色为战利品，绿色为休整点，蓝色为奇遇事件，紫色为古老圣所，青色为悬赏委托，红色为敌军与险境，${G.isJY?'鲜红花丛标出岁气祸乱区':'深紫为天灾云域'}。悬浮金色箭头代表当前主线目标。</p><div class="rgl_"><p><i class="rk_ w"></i><b>红色斜纹</b><span>敌军警戒区，在此结束移动将面临伏击检定</span></p><p><i class="rk_ f"></i><b>红色框线</b><span>交战牵连范围：指向敌军时显示参战友方与一同参战的邻格敌军</span></p><p><i class="rk_ s"></i><b>橙色框线</b><span>协同支援范围（常规 3 格）：范围内友方可协同参战、划转物资与同乘${G.isJY?'游园捷运':'专列'}</span></p></div><div class="lgw">${(G.isJY?gardenLegend15(S):S).map(([n,l,c])=>`<section><h4>${n}</h4><div class="lgs">${l.map(([k,a,b])=>`<div><img alt="" src="${m3(k,120,96)}"><b>${a}</b><small>${b}</small></div>`).join('')}</div></section>`).join('')}</div></div>`);$('.x',h).onclick=()=>{sfx('click');close()};if(G.jy2)GardenFightUI.bind(h);open(h,1)}

