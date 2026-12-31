/* 城镇、坐车、目标。规则都在 sim.js，这里只管画和点 */
const TABS={shop:'军械藏品',kit:'战术补给',inn:'旅舍医疗',pipe:'器皿工坊',up:'锻造工坊',dock:'港口船坞',merc:'佣兵公会',job:'悬赏委托'};let TP=null;
const BY=()=>G.team[TP.by],poor=c=>BY().coin<c,prc=c=>`<em class="pr">${ING}${c}</em>`;
const jobPic=j=>j.k==='hunt'||j.k==='chaos'&&j.foes?`<q>${fo(j.foes[0])}</q>`:`<q><img alt="" src="${m3({send:'crate',find:'lost',calm:'gate',chaos:'cultal'}[j.k],56,56)}"></q>`,jobRow=(j,b='')=>`<div class="ro">${jobPic(j)}<span><b><i class="jk ${j.k}">${JN[j.k]}</i>${jT(j)}</b><small>奖励：${rwT(j.rw)}</small></span><small class="due">${b?`限 ${Math.max(1,j.due*G.daySpan()-G.rounds())} 轮`:dueT(j)}</small>${b}</div>`;
function marketLine(x,forge=false){
 const {rank,pct,next}=G.market();
 const {scarcity,chaos,bargain}=G.priceMods(),rate=Math.round(((x?.rate||1)-1)*100);
 const modifiers=[rate?'商户 +'+rate+'%':'',scarcity?'灾厄 +'+scarcity+'%':'',
  chaos?'坍缩 +'+chaos+'%':'',bargain?'议价 −'+bargain+'%':''].filter(Boolean);
 return `<div class="market8"><b>${forge?'精炼':'装备'}价格　${pct?'+'+pct+'%':'基准'}${pct===100?'（封顶）':''}</b><span>${modifiers.join('　')}</span><small>${next?'下一节点 · '+next:'主线调价已结束'}　${rank} / 5</small></div>`
}
const TB={
 /* 器皿师：每人一件，决定药剂倍率 */
 pipe(m,x){const P=RULE.pipe;return `<p class="hint">药用器皿为个人专属，等级同步放大全部草药与药剂的效力，并决定“群体诊疗”的转化比例。</p><div class="gl">${[m].map(o=>{const k=o.pipe||0,c=G.pipec(o),mx=k>=4;return `<button class="ge f-pi ${gearClass12(VESSELS13[k])}" data-w="pipe" data-i="${o.i}" ${mx||o.dead||poor(c)?'disabled':''}><q><img src="${url('g/'+VESSELS13[k].ic)}" alt=""></q><span><b>${o.cn} · ${PIPES[k]} ${gradeTag12(VESSELS13[k])}<em>${[0,1,2,3].map(i=>`<i class="${i<k?'on':''}"></i>`).join('')}</em></b><small>${mx?'已达最高等级':`升级为${PIPES[k+1]}：药剂回复 ${Math.round(P.heal[k]*100)}% → <u>${Math.round(P.heal[k+1]*100)}%</u>，理智 +${P.san[k]} → <u>+${P.san[k+1]}</u>，尚蜀醒神茗 +${P.xp[k]} → <u>+${P.xp[k+1]}</u> 经验${G.fx(o,'party')?`，群体诊疗 ${Math.round(P.party[k]*100)}% → <u>${Math.round(P.party[k+1]*100)}%</u>`:''}`}</small></span>${mx?'':prc(c)}</button>`}).join('')}</div>`},
 /* 船坞：买船、修船 */
 dock(m,x){const b=G.boat,at=b&&(G.dock(m)!=null||x.island&&b.cell===m.cell),fc=b?G.fixc():0,sea=b&&G.crewA.some(o=>G.q(o).sea);return `<p class="hint">航行改用才艺检定。暗礁、漩涡与海嗣巨兽会损耗船体耐久，归零即沉没：船员流失半数生命并漂流至最近陆地。</p><div class="gl">${x.island?'':BOATS.map((o,k)=>{const c=G.boatc(k),own=b&&b.k===k&&b.hp>0;return `<button class="ge f-bo" data-w="boat" data-i="${k}" ${poor(c)||sea||G.berth(m)==null?'disabled':''}><q><img alt="" src="${m3(['boat','boat1','boat2'][k],72,72)}"></q><span><b>${o.n}${own?'<i class="jk send">当前船只</i>':''}</b><small>船体耐久 ${o.hp}${o.sp?`，航行移动力 +${o.sp}`:''}${b?'（购入后替换现有船只）':''}</small></span>${prc(c)}</button>`}).join('')}</div>${b?`<button class="wide" data-a="hullfix" ${!at||fc<=0||poor(fc)?'disabled':''}>${ico('forge')}<span>修缮船体<small>${BOATS[b.k|0].n}当前耐久 ${b.hp}/${b.max}${at?fc>0?'':'，无需修缮':'；船只须停泊于本港'}</small></span>${fc>0?prc(fc):''}</button>`:''}`},
 /* 佣兵：限时第四名协战 */
 merc(m,x){const h=x.hire,c=G.merc;return `${c?`<div class="ro">${av(c.m)}<span><b>${c.m.cn}<i class="jk hunt">随队佣兵</i></b><small>剩余 ${c.n} 场战斗 · Lv ${c.m.lv}</small></span></div>`:''}<p class="hint">佣兵以第四名协战单位参战，由 AI 指挥，合约为 ${RULE.merc.n_} 场战斗（探索一座地牢计 2 场）；倒下或合约期满即离队。同一时间限雇 1 名。</p>${h?(()=>{const d=OPS[h.k],p=G.price(h.c);return `<button class="ge f-me" data-a="merc" ${c||poor(p)?'disabled':''}><q>${av({k:h.k})}</q><span><b>${d.cn}<i class="q-jt ${d.cls}">${d.job}</i></b><small>Lv ${h.lv} · ${d.sk}：${skillText17(d)}</small></span>${prc(p)}</button>`})():'<p class="no_">本城暂无待聘佣兵，数日后将有新人登记。</p>'}`},
 shop(m,x){const rc=G.price(6+4*(x.rd||0));return `${marketLine(x)}<div class="gl g2">${x.stock.map((g,i)=>{if(!g)return '<div class="ge no"><q></q><span><b>已售罄</b></span></div>';const b=G.best(g,G.team),c=G.cost(g,x);return `<button class="ge ${gearClass12(GEAR[g])}" data-b="${i}" data-lack="${poor(c)?'源石锭不足':''}" ><q>${gi(g)}</q><span>${gcard(g)}<small class="fit">${b.v>0?`契合 ${b.m.cn}：${equipHint(b.m,g)}`:'当前小队暂无直接提升'}</small></span>${prc(c)}</button>`}).join('')}</div>${x.t==='night'?'<p class="hint">夜市每晚更换一批货品，天亮后收摊；售价较城市商铺上浮 10%。</p>':x.t==='town'?`<button class="wide" data-a="redo" ${poor(rc)?'disabled':''}>${ico('bag')}<span>刷新商铺库存<small>主线调价或每隔 ${G.ftkround?FTK29.store:8} 轮自动轮换库存。购入的装备将优先配发或存入个人背包</small></span>${prc(rc)}</button>`:x.t==='shop'?'<p class="hint">杜林行商随身携带的武器仅在此处出售。</p>':'<p class="hint">边陲聚落库存较为基础（主线调价或每隔 '+(G.ftkround?FTK29.store:8)+' 轮轮换），高阶装备请前往大城市采购。</p>'}${orderShelf9(m,x)}${m.bag.length?`<h4>出售个人背包闲置装备<i>点选装备后确认出售</i></h4><div class="sel_">${m.bag.map(g=>`<button class="${gearClass12(GEAR[g])}" data-s="${g}">${gi(g)}<span><b>${GEAR[g].n}</b><small class="rr ${gearClass12(GEAR[g])}">${gearGrade12(GEAR[g])}${G.rot[g]?'（已腐蚀）':''}</small></span><em>+${G.resale(g)}</em></button>`).join('')}</div>`:''}`},
 kit(m,x){const b=BY(),full=G.cnt(b)>=G.cap();return `<p class="hint">购入的补给将存入 ${b.cn} 的行囊（当前容量 ${G.cnt(b)}/${G.cap()}${full?'，已满':''}）。药剂与战术工具须随身携带方可使用。</p><div class="gl g2">${Object.keys(ITEMS).filter(k=>x.goods[k]!==undefined).map(k=>{const n=x.goods[k],c=G.icost(k,x);return `<button class="ge it2${n?'':' no'}" data-kit="${k}" data-lack="${!n?'已售罄':full?'行囊已满':poor(c)?'源石锭不足':''}" >${itI(k,'lg')}<span><b>${fieldItem15(k).n}</b><small>${itemDesc(m,k)}</small><small class="fit">${n?`库存 ${n} 件`:'已售罄'}${b.pk[k]?` · 已持有 ${b.pk[k]} 件`:''}</small></span>${n?prc(c):''}</button>`}).join('')}</div>${packL(b).length?`<h4>折价出售 ${b.cn} 行囊物资</h4><div class="sel_">${packL(b).map(k=>`<button data-dp="${k}">${itI(k)}<span><b>${fieldItem15(k).n}</b><small>持有 ${b.pk[k]} 件</small></span><em>+${Math.floor(ITEMS[k].c*.4)}</em></button>`).join('')}</div>`:''}`},
 inn(m,x){const xp=G.soulXP(m),who=[m],gain=G.restGain(m),full=!gain.heal&&!gain.focus&&!gain.frost,c=G.inn(x),cc=G.price(8);return `<div class="crew big">${G.team.map(o=>`<span class="${who.includes(o)?'':'far'}">${av(o)}<i class="hp"><u style="width:${o.hp/G.maxhp(o)*100}%"></u><em>${o.hp}/${G.maxhp(o)}</em></i><i class="sa">${sanH(o)}${ailH(o)}</i></span>`).join('')}</div><button class="wide" data-a="heal" ${poor(c)||full?'disabled':''}>${ico('bed')}<span>${x.ship?'返回舰内舱室休整':'旅舍 · 个人留宿'}<small>${full?'本人状态完好，无需休整':`${m.cn} · 生命 +${gain.heal}，理智 +${gain.focus}${gain.frost?'，解除冻伤':''}。仅本人付费，结束本次行动`}</small></span>${c?prc(c):'<em class="pr">免费</em>'}</button>${G.team.filter(o=>who.includes(o)&&Object.keys(o.ail).length).map(o=>`<button class="wide" data-cu="${o.i}" ${poor(cc)?'disabled':''}>${ico('med')}<span>为 ${o.cn} 进行医疗净化<small>一次性解除全部持续伤病（${Object.keys(o.ail).map(k=>AIL[k].n).join('、')}）</small></span>${prc(cc)}</button>`).join('')}${x.t==='town'&&G.on('mind')?G.team.filter(o=>who.includes(o)&&!o.dead).map(o=>{const n=G.st(o,'san'),mc=G.price(RULE.mind.c);return `<button class="wide" data-w="mind" data-i="${o.i}" ${poor(mc)||o.san>=n?'disabled':''}>${ico('mind')}<span>为 ${o.cn} 安排冥想<small>${o.san>=n?'理智已满':`理智完全恢复（${o.san} → ${n}），结束本次行动`}</small></span>${prc(mc)}</button>`}).join(''):''}${x.t==='town'&&G.on('life')?G.team.filter(o=>o.dead).map(o=>`<button class="wide f-so" data-w="soul" data-i="${o.i}" ${poor(G.soulc())?'disabled':''}>${ico('tomb')}<span>医疗转运：${o.cn}<small>不消耗医疗支援，立即转运至本城归队并恢复 ${Math.round(RULE.life.hp*100)}% 生命；费用逐次递增</small></span>${prc(G.soulc())}</button>`+`<button class="wide f-so" data-w="soulxp" data-i="${o.i}" ${xp.available<xp.cost?'disabled':''}>${ico('tomb')}<span>经验救援 · ${o.cn}<small>仅消耗 ${m.cn} 的本级经验，可用 ${xp.available}。不降级，不消耗医疗支援，恢复 50% 生命并转运至本城</small></span><em class="pr">${xp.cost} 经验</em></button>`).join(''):''}${x.t==='town'&&!G.on('life')?`<button class="wide" data-a="hope" ${poor(G.hopeCost())||G.hope>=9?'disabled':''}>${ico('heal')}<span>重燃希望信标<small>希望 +1（当前 ${G.hope}/9）。重伤复苏耗 1 点，败退撤离耗 2 点，耗尽后团灭即告失败</small></span>${prc(G.hopeCost())}</button>`:''}`},
 up(m){const F=TP.fuse=(TP.fuse||[]).filter(g=>m.bag.includes(g)),L=m.bag.filter(g=>GEAR[g].k==='r').sort((a,b)=>GEAR[a].r-GEAR[b].r),r=F.length===3?Math.min(4,Math.round(F.reduce((s,k)=>s+GEAR[k].r,0)/3)+1):0,rt=m.eq.r.filter(g=>G.rot[g]).concat(m.bag.filter(g=>G.rot[g])),mc=G.mendc(rt.length,m);return `${marketLine(null,true)}${rt.length?`<button class="wide" data-a="mend" ${poor(mc)?'disabled':''}>${ico('forge')}<span>修缮受损腐蚀藏品<small>${rt.map(g=>GEAR[g].n).join('、')}</small></span>${mc?prc(mc):'<em class="pr">免费</em>'}</button>`:''}<h4>精炼主武器<i>每把上限 +3${G.smith(m)?'（铁匠在场，费用减免 30%）':''}</i></h4><div class="gl">${[m].map(o=>{const g=o.eq.w,u=GEAR[g].up||0,n=base(g)+'+'+(u+1),c=u<3?G.upc(u,m):0;return `<button class="ge ${gearClass12(GEAR[g])}" data-u="${o.i}" ${u>=3||poor(c)?'disabled':''}><q>${gi(g)}</q><span><b>${o.cn} · ${GEAR[g].n}</b><small>${gradeTag12(GEAR[g])} ${u>=3?'已达精炼上限':`基础伤害 ${GEAR[g].dmg} → <u>${GEAR[n].dmg}</u>`}</small></span>${u>=3?'':prc(c)}</button>`}).join('')}</div>
 <h4>藏品重铸熔炼<i>免费</i></h4><p class="hint">自个人背包选取 3 件闲置藏品，按材料的平均档位提升一档，随机熔铸为 1 件藏品，最高四档。</p>${L.length?`<div class="bagl">${L.map(g=>`<button class="sl ${gearClass12(GEAR[g])}${F.includes(g)?' sel':''}" data-f="${g}" title="${GEAR[g].n}">${gi(g)}</button>`).join('')}</div>`:'<p class="no_">个人背包内暂无闲置藏品。</p>'}${F.length?`<p class="fz">${F.map(g=>GEAR[g].n).join('、')}</p>`:''}<button class="wide" data-fuse ${F.length<3?'disabled':''}>${ico('forge')}<span>${F.length<3?`还需选取 ${3-F.length} 件藏品`:`熔铸目标 · ${poolLabels13[r]}藏品`}</span></button>`},
 job(m,x){return `<h4>悬赏委托栏<i>当前承接 ${G.quests.length}/3 项</i></h4>${(x.jobs||[]).length?`<div class="rs_">${x.jobs.map((j,i)=>jobRow(j,`<div class="ab"><button data-j="${i}" ${G.quests.length>=3?'disabled':''}>承接</button></div>`)).join('')}</div>`:'<p class="no_">当前暂无新发布的悬赏委托，数日后将刷新。</p>'}<p class="hint">委托逾期仅自动注销，无额外惩罚。</p>${G.quests.length?`<h4>执行中的委托</h4><div class="rs_">${G.quests.map(j=>jobRow(j)).join('')}</div>`:''}`}};
/* 单击只预览。只有当前商店仍在等待同一名干员的决定时，确认按钮才提交出售。 */
function bindGearSales(h,list,m,go){
 const shop=TP,pending=shop.fin;
 for(const b of $$('[data-s]',list)){
  const g=b.dataset.s,o=GEAR[g];
  const current=()=>TP===shop&&pending&&TP.fin===pending&&TP.tab==='shop'&&TP.by===m.i&&
   b.isConnected&&m.bag.includes(g);
  b.setAttribute('aria-haspopup','dialog');
  b.onclick=first=>{
   if(!current()||$('.detail7',h))return;
   const amount=G.resale(g),start=performance.now();
   const cover=el(`<div class="detail7"><section role="dialog" aria-modal="true" aria-label="确认出售装备">
    <header>${gi(g)}<div><b>${o.n}</b><small class="rr ${gearClass12(o)}">${gearGrade12(o)} · ${o.k==='w'?'武器':o.type13||'藏品'}${G.rot[g]?' · 已腐蚀':''}</small></div><button type="button" class="x" aria-label="关闭">×</button></header>
    <div class="desc7">出售后，${m.cn} 将获得 <b>${amount} 枚源石锭</b>。<p>个人余额　${m.coin} → ${m.coin+amount}　·　售出后无法撤销</p></div>
    <footer><button type="button" class="lv">取消</button><button type="button" class="go">确认出售</button></footer>
   </section></div>`,h);
   const cancel=$('.lv',cover),confirm=$('.go',cover),closeBtn=$('.x',cover);
   const back=()=>{cover.remove();if(b.isConnected)b.focus({preventScroll:true})};
   closeBtn.onclick=cancel.onclick=back;
   cover.onclick=e=>{if(e.target===cover)back()};
   cover.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();back()}
    else if(e.key==='Tab'){
     if(!e.shiftKey&&e.target===confirm){e.preventDefault();closeBtn.focus()}
     else if(e.shiftKey&&e.target===closeBtn){e.preventDefault();confirm.focus()}
    }
   };
   confirm.onclick=e=>{
    // 原物品恰好在确认按钮下方时，连点同一位置也不能直接卖出。
    if(e.detail>1||e.detail&&performance.now()-start<500&&Math.hypot(e.clientX-first.clientX,e.clientY-first.clientY)<15)return;
    if(!cover.isConnected||!current()||G.resale(g)!==amount){cover.remove();return}
    cover.remove();go({act:'sell',g})
   };
   cancel.focus({preventScroll:true});sfx('pick',.5)
  }
 }
}
const townTabs=x=>{const T=x.t==='town';return G.practice?['kit','shop','up']:x.station?['dock']:T?[...(G.on('ship')&&x.port?['dock']:[]),'shop','kit','inn',...(G.on('pipe')?['pipe']:[]),...(x.w>=4?['up']:[]),...(G.on('merc')?['merc']:[]),'job']:x.t==='night'?['shop','kit','candy9']:x.t==='shop'?x.stock?['shop','kit']:['kit']:[...(G.on('ship')&&x.port?['dock']:[]),'shop','kit','inn']};
function drawTown(){if(GB)return;const {x,h,m}=TP,l=townTabs(x),b=$('.bd',h),s=b.scrollTop,near=G.team.filter(o=>G.close(o,m)&&G.mayUse(m,o));if(!near.includes(BY()))TP.by=m.i;const by=BY();
 $('.pay',h).innerHTML=`<small>本人账户</small><button class="on" data-by="${by.i}">${av(by)}<b>${by.cn}　${ING}${by.coin}</b></button><small class="shop-help">${['kit','shop','candy9'].includes(TP.tab)?'双击商品查看详情，确认后购买':''}</small>`;
 $('.tabs',h).innerHTML=l.length>1?l.map(k=>`<button role="tab" aria-selected="${k===TP.tab}" class="${k===TP.tab?'on':''}" data-t="${k}">${TABS[k]}${k==='job'&&(x.jobs||[]).length?`<i>${x.jobs.length}</i>`:''}</button>`).join(''):'';{const o=$('.tabs .on',h);if(o){const w=o.parentElement;w.scrollLeft=o.offsetLeft-(w.clientWidth-o.offsetWidth)/2}}
 b.innerHTML=TB[TP.tab](m,x);b.scrollTop=s;const go=v=>{const f=TP&&TP.fin;if(f){TP.fin=null;f({by:TP.by,...v})}};
 if(G.jyL&&G.q(m).x===x&&G.jyInShopL(m)){
   const l=$('.shop-help',h);
   l.innerHTML='<button type="button" class="jyRevisit3" data-shop-l>见钱问柳 · 工坊</button>';
   $('button',l).onclick=()=>go({act:'jyDeskL'})
 }
 if(G.jy3&&G.q(m).x===x&&G.jyTownKey3(m)){
  const b=$('.shop-help',h);
  b.innerHTML='<button type="button" class="jyRevisit3">'+(G.jyTownKey3(m)==='藏宝阁'?'易与 · 接子':G.sx.jy.finale.scroll?'残碑 · 点墨':'再取隐蝶墨')+'</button>';
  $('button',b).onclick=()=>go({act:'jyTown3'})
 }
 $$('[data-t]',h).forEach(e=>e.onclick=()=>{sfx('click',.6);TP.tab=e.dataset.t;b.scrollTop=0;drawTown()});
 const on=(a,f)=>$$(`[data-${a}]`,b).forEach(e=>e.onclick=()=>go(f(e.dataset)));$$('[data-w]',b).forEach(e=>e.onclick=()=>{const w=e.dataset.w,i=+e.dataset.i;go(w==='boat'?{act:'boat',k:i}:{act:w,who:i})});hookDetails(h,b,m,x,go);if(G.practice)G.townUI(h,m);if(TP.tab==='candy9')hookCandy9(h,b,m,x,go);on('a',d=>({act:d.a}));on('dp',d=>({act:'drop',k:d.dp}));if(TP.tab==='shop')bindGearSales(h,b,m,go);on('u',d=>({act:'up',who:+d.u}));on('cu',d=>({act:'cure',who:+d.cu}));on('j',d=>({act:'job',i:+d.j}));$$('[data-f]',b).forEach(e=>e.onclick=()=>{const g=e.dataset.f,F=TP.fuse,i=F.indexOf(g);sfx('pick',.5);if(i>=0)F.splice(i,1);else if(F.length<3)F.push(g);drawTown()});const fz=$('[data-fuse]',b);if(fz)fz.onclick=()=>{const l=TP.fuse;TP.fuse=[];go({act:'fuse',l})}}
ASK.town=({m,x})=>new Promise(r=>{const T=x.t==='town',NT=x.t==='night',sh=x.t==='shop'||NT,nat=sh?null:natOf(x.nat);const fin=v=>{if(v.act==='leave'||v.act==='heal'||v.act==='mind'||v.act==='jyTown3'||v.act==='jyDeskL'){close();TP=null;document.body.classList.remove('town')}r(v)};if(!TP||TP.x!==x){TP={x,m,by:m.i,tab:G.practice?({buy:'kit',arm:'shop',wear:'shop',forge:'up'}[G.part]||'kit'):x.port&&G.on('ship')?'dock':sh&&!NT&&!x.stock?'kit':'shop'};document.body.classList.add('town');TP.h=el(`<div class="card tw"><header>${sh?`<img class="em" alt="" src="${m3(NT?'night':'stall',88,88)}">`:emblem(x.nat)}<div><h3>${Underground.active&&x.t==='shop'?Underground.name('shop'):x.n}</h3><p>${NT?WON.night.d:sh?'流动黑市与行商，售价略高于城市商铺':G.isJY?G.q(m).pl?.full||'界园 · 整备':x.ship?'罗德岛本舰，舱室免费休整':`${nat.cn} · ${T?SIZE(x.w):'边陲聚落'}`}</p></div><button class="see">背包</button><button class="lv">离开</button></header>${townDock15(m)}<div class="pay"></div><nav class="tabs" role="tablist"></nav><div class="bd"></div></div>`);$('.lv',TP.h).onclick=()=>{sfx('click');const f=TP&&TP.fin;f&&f({act:'leave'})};$('.see',TP.h).onclick=()=>gearBox(m);open(TP.h);if(x.t==='shop'&&Underground.active)LiuLive.sell(TP.h,false)}TP.fin=fin;drawTown()});

/* 坐车：拉远看地图，右边列出能到的城 */
// 车票、同乘、里程与可达站点完全交给 Game.rides / railPath。
// 这里仅把每一段的两个站点展开成用来描线的实际栈道坐标。
function gardenRail15(stops){
 const points=[stops[0]];
 for(let j=1;j<stops.length;j++){
   const a=stops[j-1],b=stops[j];
   const edge=LAND_JIEYUAN.paths.find(p=>p.a===a&&p.b===b||p.b===a&&p.a===b);
   if(!edge)points.push(b);
   else points.push(...(a===edge.a?edge.p:[...edge.p].reverse()).slice(1))
 }
 return points
}
const gardenRideName15=path=>path.some((i,k)=>k>0&&jyCable(path[k-1],i))?'高空缆车':'红木栈道捷运';
const jyBoardName15=m=>[G.map.sites.迎客楼,G.map.sites.回望门].includes(m.cell)?'缆车与栈道':'红木栈道捷运';
function gardenLog15(){
 const j=G.sx.jy;
 return [G.jy5?'藏钱木盒 '+j.box5.bag.length+' / 8'+(j.coins?'　'+jyComb5(j.box5.active).name:''):'',j.coins?'通宝卜算 · '+j.coins.map(jySide).join(' / '):'未卜算',
  j.gallery?'观景长廊':'',j.inn?'迎客楼':'',j.cable?'高空缆车':'',G.sx.core?'岁息凝核':'',j.rubbing?'残碑拓片':'',j.trade===1?'易与 · 实':j.trade===2?'易与 · 虚':'',j.tower?'录籍塔交接':''
 ].filter(Boolean).join('　·　')
}
function gardenTerminal15(e){
 if(G.jy3&&jyPossible3(G.sx.jy.finale)>1){
  const p=G.sx.jy.finale,id=jyPossible3(p),def=JY_PATHS3[id];
  if(!p.route&&jyRoutes3(p).length>1)return `<div class="ro big"><q>${fo(def.boss[0])}</q><span><b>见字祠 · 交接信物</b>
   <small>${GardenJournal.next(G)}</small><small>交接前可退回整备。已镇抚 ${G.den} 处是非境，终局削弱 ${Math.round(G.den*HARD.den*100)}%。</small></span></div>`;
  return `<div class="ro big"><q>${fo(def.boss[0])}</q><span><b>${def.site} · ${JY_DATA3.ends[id].stage}</b>
   <small>${GardenJournal.next(G)} 已镇抚 ${G.den} 处是非境，终局削弱 ${Math.round(G.den*HARD.den*100)}%。</small>
   <small>${G.enemies[def.boss[0]].tip}</small></span></div>`
 }
 return `<div class="ro big"><q>${fo('jyYi')}</q><span><b>见字祠 · 园主易与梁</b>
  <small>步行登顶约 ${e} 天，${G.open()?'禁区已开放。':'须先在录籍塔完成交接。'}已镇抚 ${G.den} 处是非境，终局削弱 ${Math.round(G.den*HARD.den*100)}%。</small>
  <small>${G.jy2?'易会依多数人的晦明反相，首次被击倒后再起。两梁相撞前可用连击破坏，十段即毁。':'每轮易与梁的晦明相转。'}与园主同相可得屏障，攻击异相目标增伤。承梁压阵时切至梁上所示的相位，命中即可破阵。</small></span></div>`
}
// 全图仍在同一块可拖动的沙盘上。关闭时还原本次查看前的镜头。
let gardenView15=null;
function gardenSurvey15(show){
  gardenView15=show?{n:camTo.n,w:vw,h:vh}:null;
  stage.classList.toggle('surveyJY15',show);
  const t=$('#all');
  t.textContent=show?'返回':'全图';
  if(show){t.setAttribute('aria-pressed','true');t.title='点选地图放大定位，或返回队伍'}
  else{t.removeAttribute('aria-pressed');t.removeAttribute('title')}
  tipE.className='';lblD=true
}
function gardenFrame15(){
  if(!gardenView15)return;
  if(!G?.isJY||!hud.classList.contains('live')||scene!=='map'||gardenView15.n!==camTo.n){
    gardenSurvey15(false);camBack=null
  }else if(gardenView15.w!==vw||gardenView15.h!==vh){
    gardenView15.w=vw;gardenView15.h=vh;
    Object.assign(cam,gardenOverview15());basis();dirty=lblD=true
  }
}
function gardenOverview15(){return GardenLens4.overview()}
function rideBox(m,rides,fin){sfx('click');const C=G.map.cells,side=$('#side'),P=port(),who=G.near(m.cell,3).filter(o=>!G.q(o).sea),free=G.freeRide(),info_=r=>{const x=C[r.i].x,l=[],db=C[r.i].db;let v=0;for(const q of scgOn()){const d=hexd(q,C[r.i]);if(d<=8){v+=(q.x.up?20:8)-d;l.push(`<i class="r">${q.x.up?G.enemies[G.scourges[q.x.w].f].cn:G.scourges[q.x.w].h} ${d} 格</i>`)}}if(x.port&&G.on('ship'))l.push('<i>港口</i>');for(const q of densOn()){const d=hexd(q,C[r.i]);if(d<=8){v+=20-d;l.push(`<i class="r">${q.x.n} ${d} 格</i>`)}}{const i=goalAt(),d=i==null?99:hexd(C[i],C[r.i]);if(d<=10){v+=60-d;l.push(`<i class="y">${d?`主线目标 ${d} 格`:'主线目标所在地'}</i>`)}}for(const j of G.quests){const d=hexd(C[j.cell],C[r.i]);if(d<=9){v+=(d?12:30)-d;l.push(`<i class="g">${d?`${JN[j.k]}目标 ${d} 格`:'押运交付目的地'}</i>`)}}if(db<=26){v+=30-db;l.push(`<i>距${G.isJY?GardenJournal.goal(G):'原初之地'} ${db} 格</i>`)}if(x.jobs&&x.jobs.length)l.push('<i class="g">有新委托</i>');return {r,x,l,v}},L=rides.map(info_).sort((a,b)=>b.v-a.v||a.r.l-b.r.l);let to=null;
 const h=el(`<div class="side"><header><h3>${G.isJY?jyBoardName15(m):'城际专列调度'}</h3><button class="x" aria-label="取消搭乘">×</button></header><p class="hint">${free?'角斗士的「巡回角斗」生效，本次免票。':G.isJY?'消耗 1 张游园车票。仅迎客楼与回望门之间通行高空缆车。':'本次调度消耗 1 张城际专列票。'}${who.length>1?`${who.map(o=>o.cn).join('、')}协同登车`:'支援范围内无其余友方'}${G.team.length>who.length?`；${G.team.filter(o=>!who.includes(o)).map(o=>o.cn).join('、')}超出范围，需自行行军`:''}</p><div class="rl">${L.map(o=>`<button data-i="${o.r.i}">${emblem(o.x.nat)}<span><b>${o.x.n}</b><small>${G.isJY?gardenRideName15(G.railPath(m.cell,o.r.i))+' · '+o.r.l+' 格':`${natOf(o.x.nat).cn} · ${SIZE(o.x.w)}`}</small>${o.l.length?`<u>${o.l.join('')}</u>`:''}</span></button>`).join('')}</div><button class="go" disabled>请选择终点站</button></div>`);
 setBar();side.innerHTML='';side.appendChild(h);side.className='on';rideHi={from:m.cell,set:new Set(rides.map(r=>r.i)),to:null};const pts=[m.cell,...rides.map(r=>r.i)].map(i=>C[i]),xs=pts.map(cx),ys=pts.map(cy),x0=Math.min(...xs)-3,x1=Math.max(...xs)+3,y0=Math.min(...ys)-3,y1=Math.max(...ys)+3,Lp=P?0:vw>1100?350:20,Rp=P?0:350,Tp=P?100:60,Bp=P?vh*.47:20,k=Math.max(kMin(),Math.min(NEAR-1,(vw-Lp-Rp)/(x1-x0),(vh-Tp-Bp)/(y1-y0)/Math.cos(.42)));camTo({x:(x0+x1)/2+(Rp-Lp)/2/k,y:(y0+y1)/2+(Bp-Tp)/2/k/Math.cos(tiltOf(k)),k,tilt:tiltOf(k)},620);
 const end=()=>{side.className='';rideHi=null;map2.ride=null;lblD=true;setTimeout(()=>{if(!side.className)side.innerHTML=''},200)},sel=i=>{const o=L.find(o=>o.r.i===i);if(!o)return;sfx('pick',.6);to=i;rideHi.to=i;lblD=true;$$('.rl button',h).forEach(b=>{const v=+b.dataset.i===i;b.classList.toggle('sel',v);if(v)b.scrollIntoView({block:'nearest',behavior:'smooth'})});const g=$('.go',h);g.disabled=false;g.innerHTML=`前往 ${o.x.n}`};
 $$('.rl button',h).forEach(b=>b.onclick=()=>sel(+b.dataset.i));map2.ride=(x,y)=>{let b=null,bd=30;for(const r of rides){const p=pq(C[r.i]),d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;b=r.i}}if(b!=null)sel(b)};$('.x',h).onclick=()=>{sfx('click');end();fin(null)};$('.go',h).onclick=()=>{sfx('confirm');end();fin({act:'ride',to})}}

/* 目标：主线一步步列出来，下面是首领、祸源、天灾云、委托 */
function book(){if(G?.practice)return G.review();if(!G||!hud.classList.contains('live')||TP||scene!=='map'||map2.ride||box.className)return;sfx('click');const C=G.map.cells,L=G.map.dens.map(i=>C[i]),m=meL(),e=journeyDays(G.brain.eta(m)),s=G.mq.s,left=daysToStorm();
 const stp=(q,i)=>i<s?`<li class="ok"><i>✓</i><b>${q.n}</b></li>`:i===s?`<li class="on"><i>${i+1}</i><span><b>${q.n}${mqN(q)?`<em>${mqN(q)}</em>`:''}</b><small>${mqT(q)}</small><small class="q-kal">${q.say.map((t,j)=>(G.isJY?q.speaker:j?OPS[q.contact].cn:'凯尔希')+'：'+t.replace('{D}',left)).join('<br>')}</small></span>${goalAt()!=null?`<button data-go="${goalAt()}">定位</button>`:''}</li>`:`<li><i>${i+1}</i><b>${q.n}</b></li>`;
 const h=el(`<div class="card bk"><header><h3>战略简报</h3><button class="q-rd" aria-pressed="${!TUT.off}">${ico('radio')}<span>${G.isJY?'游园通讯':'凯尔希通讯'}：${TUT.off?'关':'开'}</span></button><button class="x" aria-label="关闭">×</button></header><div class="bd">${balloonReport15(m)}<div class="records11"><b>小队任务记录</b><small>全队共享 · 不占行囊</small><p>${G.map.bands?[...G.flags].map(esc).join(' · ')||'待收集线索':G.isJY?gardenLog15():Object.entries(papers11).filter(([k])=>proof11(G,k)).map(([,n])=>n).concat(G.sx.core?['风眼晶核']:[]).join('　·　')||'等待第一次回收'}</p></div>${G.jy3?GardenJournal.brief(G):''}${G.isJY?GardenCopper.report():''}${G.isJY?`<details class="field9"><summary>界园游览须知 · 八个“不要”</summary><p class="rulesJY15">${esc(JY_NOTICE)}</p></details>`:''}<div class="q-ch">${G.chapters.map((n,c)=>`<section class="${G.story[s].ch===c?'on':G.story[s].ch>c?'ok':''}"><h4>${c+1}. ${n}</h4><ol>${G.story.map((q,i)=>q.ch===c?stp(G.map.bands?i===s?G.step:q:step11(G,q),i):'').join('')}</ol></section>`).join('')}</div>
   <details class="field9"><summary>配队手册　·　潮湿、减速与重置</summary><p>先看敌人血条下的免疫。如果敌人免疫潮湿，就改用穿透或强化队友。群体招式要全中才会附加控制。</p><ol><li><b>智慧 · 深蓝之心</b>　用「倾盆潮雨」让敌方全体潮湿，暂时压制其他免疫。「万籁归宁」三格全中，全队各回 2 点理智。不能锁格，每名干员每场只有一次理智支援机会。</li><li><b>感知 · 御2</b>　「箭幕压制」让全体敌人减速，争取下一次出手。</li><li><b>才艺 · 《神魂坚韧之歌》</b>　「强制休止」打断蓄力，让敌方全体跳过下一次行动。优先留理智给这次五格检定。</li></ol><p>在商店双击武器查看各招式的检定和效果。学识武器解锁后，下次开局到城市装备页「学识定购」选购。</p></details>
<h4>行动时间轴<i>全员各行动一次推进 1 格 · 白昼 10 格 / 夜晚 5 格</i></h4><div class="f-tlw"><div class="f-tl big">${tlH(30)}</div></div><p class="f-lg">${[['chaos','坍缩节点'],['scg','灾厄苏醒'],['night','夜市'],['fair','猩红剧团'],['storm',G.isJY?'岁气淤积':'天灾降临']].filter(([k])=>k==='chaos'?G.on('chaos'):k==='night'||k==='fair'?G.feat(k):1).map(([k,n])=>`<span><svg viewBox="0 0 24 24" style="color:${TLK[k][1]}" aria-hidden="true">${IC[TLK[k][0]]}</svg>${n}</span>`).join('')}</p>${G.on('chaos')?`<div class="ro f-cb"><q>${ico('chaos')}</q><span><b>坍缩 ${G.ca.n}/${RULE.chaos.full}</b><small>${chT(G.ca.n)}</small><small>平息祸源、${G.ftkround?'在圣所祈祷、':''}取下密文板、完成“降低坍缩”委托或推进主线均可降低坍缩；坍缩为 0 时将推迟下一节点。</small></span></div>`:''}${G.on('life')?`<div class="ro f-cb"><q>${ico('heal')}</q><span><b>医疗支援 ${G.hope}</b><small>倒下的干员会在原地留下求救信标，队友抵达后消耗 1 次医疗支援可将其救起；可在城镇用本人经验或源石锭转运。全队倒下时消耗 1 次支援转运 1 人，支援用尽后再团灭才会失败。</small></span></div>`:''}
 ${G.isJY?gardenTerminal15(e):` <div class="ro big"><q>${fo('deer')}</q><span><b>北境守望者 · “萨米的意志”</b><small>矗立于原初之地，自当前位置北上预计耗时 ${e} 天。天灾${left>0?`将于 ${G.stormIn()} 轮后抵达`:'已然降临'}。${G.den?`已平息 ${G.den} 处祸源，其属性已削弱 ${Math.round(G.den*HARD.den*100)}%`:'每平息 1 处祸源，其属性削弱 10%'}${G.open()?'':'。外围暴风雪尚未减弱，点亮察帕特信标后开放通路'}</small></span></div>`}
 ${G.on('scourge')?`<h4>灾厄首领<i>已讨伐 ${G.scg||0}</i></h4><p class="hint">灾厄${scourgePaceText()}，苏醒后坍缩范式将影响全境。击败必定掉落唯一传说装备，亦可用密文板驱散。</p><div class="rs_">${scgOn().sort((a,b)=>a.x.at-b.x.at).map(q=>{const x=q.x,S=G.scourges[x.w];return `<button class="ro${x.up?' aw':''}" data-go="${q.i}"><q>${fo(S.f)}</q><span><b>${G.enemies[S.f].cn}<em class="f-lv">Lv ${G.slv(x)}</em></b><small>${x.tw!==undefined?`正围困${C[x.tw].x.n}`:x.out?'正在大地图游荡':`潜伏于${S.h}`} · 距离 ${hexd(q,C[m.cell])} 格</small><small class="${x.up?'b':''}">${x.up?'已苏醒':`${wakeText(x.at)} ${SMODE[G.on('wander')?S.m:'stay']}`}，“${WOE[x.w].n}”：${woeDetail29(x.w)}</small><small>掉落：${GEAR_[S.uq].n}</small></span><em>定位</em></button>`}).join('')||'<p class="no_">全部灾厄均已平息。</p>'}</div>`:''}
 <h4>${G.isJY?'是非境 · 树洞':'祸源据点'}<i>${G.den}/${L.length}</i></h4><p class="hint">${G.isJY?G.jyF?'每个树洞只能进一次，入境点亮 3 点烛火。镇抚两处守卫后深入，打穿深处才算镇抚。没打穿就离开，洞口会合拢。':'从中心沿回廊向四周探索。两处守卫镇抚后可进深处，回中央月洞门可离境。已踏过的路径与开过的宝箱都会保留。':G.on('scourge')?'据点深处埋有密文板，肃清后可择一：坍缩 -1、医疗支援 +1 或驱散一名灾厄。'+(G.on('lock')?'封锁中主动撤离须用信标。联动台失手扣血后原地重试。闸门失败退回入口，已过房间保留。':''):'祸源抵达苏醒日后，坍缩范式将持续影响全境，唯有肃清该据点方可解除。'}</p><div class="rs_">${L.map(q=>q.x&&q.x.t==='den'?`<button class="ro${q.x.w&&G.pace()>=q.x.at?' aw':''}" data-go="${q.i}">${emblem(q.x.nat)}<span><b>${q.x.n} ${stars(q.x.lv)}</b><small>${nearTown(q.i)?nearTown(q.i).n+'周边 · ':''}距离 ${hexd(q,C[m.cell])} 格</small>${G.on('scourge')||!q.x.w?'':`<small class="${G.pace()>=q.x.at?'b':''}">${G.pace()>=q.x.at?'已苏醒':`${wakeText(q.x.at)} 苏醒`}，“${WOE[q.x.w].n}”：${woeDetail29(q.x.w)}</small>`}</span><em>定位</em></button>`:`<div class="ro done">${emblem(q.of)}<span><b>${G.isJY?'是非境 · '+natOf(q.of).cn:DENN[q.of]}</b><small>${G.isJY&&G.jyF&&!G.sx.jy.vaults.includes(q.i)?'洞口已合拢':'已肃清'}</small></span></div>`).join('')}</div>
 ${(()=>{const l=C.filter(q=>q.x&&q.seen&&(q.x.atlas9||['cult','hero','ball','night','fair'].includes(q.x.t)||q.x.cave)).sort((a,b)=>hexd(a,C[m.cell])-hexd(b,C[m.cell])).slice(0,8);return l.length?`<h4>${G.isJY?'园中奇观':'奇观与海域'}<i>${l.length}</i></h4><div class="rs_">${l.map(q=>`<button class="ro" data-go="${q.i}"><q><img alt="" src="${m3(key3(q)||'cultal',56,56)}"></q><span><b>${q.x.cave||q.x.atlas9?q.x.n:WON[q.x.t].n}</b><small>${q.x.cave?'仅能乘船抵达的海上地牢':WON[q.x.t].d}</small><small>距离 ${hexd(q,C[m.cell])} 格${q.x.to?` · 停留至 ${roundText(q.x.to*G.tickSpan()-1)}`:''}</small></span><em>定位</em></button>`).join('')}</div>`:''})()}
 <h4>${G.isJY?'岁气祸乱区':'天灾云域'}</h4><p class="hint">${G.isJY?'花色浓艳，香火味混在花香里。驻留期间每回合流失 10% 生命，离开后残留的岁气仍会侵蚀干员。':'富集高阶遗物与强敌。驻留期间每回合流失 10% 生命，脱离后残留源石尘仍将持续侵蚀。'}</p><div class="rs_">${G.map.clouds.map(c=>{const q=C[c.c],on=q.x&&q.x.e==='core';return `<button class="ro" data-go="${c.c}"><q><img alt="" src="${m3(G.isJY?'jy_incense':'core',56,56)}"></q><span><b>${G.isJY?`${natOf(q.of).cn} · 岁气祸乱区`:where({cell:c.c})==='天灾云域'?`${nearTown(c.c)?nearTown(c.c).n+'周边的':''}天灾云域`:'天灾云域'}</b><small>${G.isJY?on?'尚待镇压':'岁息凝核已镇压':on?'晶核尚未回收':'晶核已回收'} · 距离 ${hexd(q,C[m.cell])} 格</small></span><em>定位</em></button>`}).join('')}</div>
 <h4>执行中的委托<i>${G.quests.length}/3</i></h4><div class="rs_">${G.quests.map(j=>`<button class="ro" data-go="${j.cell}">${jobPic(j)}<span><b><i class="jk ${j.k}">${JN[j.k]}</i>${jT(j)}</b><small>${dueT(j)} · 报酬：${rwT(j.rw)}</small></span><em>定位</em></button>`).join('')||'<p class="no_">暂未承接委托，可于各城市悬赏栏承接。</p>'}</div></div></div>`);
 open(h,1);if(G.jy3)GardenFightUI.bind(h);$('.x',h).onclick=close;$('.q-rd',h).onclick=ev=>{sfx('click');TUT.set(!TUT.off);const b=ev.currentTarget;b.setAttribute('aria-pressed',!TUT.off);$('span',b).textContent=(G.isJY?'游园通讯：':'凯尔希通讯：')+(TUT.off?'关':'开')};$$('[data-go]',h).forEach(b=>b.onclick=()=>{close();camTo(homeAt(C[b.dataset.go],mapK()),800)})}
let camBack=null;function whole(){if(G?.practice)return G.review();if(!hud.classList.contains('live')||scene!=='map'||map2.ride)return;sfx('click',.7);if(gardenView15){const b=camBack;gardenSurvey15(false);camBack=null;camTo(b||homeAt(G.q(meL())),570);return}if(!G?.isJY&&camBack&&cam.k<NEAR){const b=camBack;camBack=null;camTo(b,700);return}camBack={x:cam.x,y:cam.y,k:cam.k,tilt:cam.tilt};if(G?.isJY){camBack.z=cam.z;GardenLens4.bookmark(camBack);camTo(gardenOverview15(),700);gardenSurvey15(true);return}const k=kMin();camTo({x:XM/2-(port()?0:4),y:YM/2,k,tilt:tiltOf(k)},700)}
function feed(m,l){for(const t of l)rec(m.cn+t);const f=$('#feed'),e=el(`<div>${dot(m.i)}<span><b>${m.cn}</b><small>${where(m)}</small>${l.map(t=>`<u>${t}</u>`).join('')}</span></div>`,f);while(f.children.length>3)f.firstChild.remove();setTimeout(()=>{e.classList.add('bye');setTimeout(()=>e.remove(),260)},10000)}
