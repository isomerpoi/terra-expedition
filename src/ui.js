/* 面板和演出：把规则引擎发来的事演给人看，把人的选择交回去 */
const hud=$('#hud'),pins=$('#pins'),bar=$('#bar'),box=$('#box'),toastE=$('#toast');let ME=0,ALL=false,NET=null,map2={};
/* 哪个座位是我：一个人玩三个的时候全都是；联机时只有自己那一个。别的真人显示昵称 */
const isMe=m=>!!m&&!G?.wsViewer&&(ALL||m.i===ME||m.human&&G?.manages17(m,ME)),meL=()=>ALL?G.cur||G.team[0]:isMe(G.cur)?G.cur:G.team[ME],nickOf=m=>NET?NET.nick(m.i):isMe(m)?'你':m.human?'':'电脑',act_=o=>G?.wsClient?G.wsClient.op(o):NET?NET.op(o):G.op(o,ALL?undefined:ME);
const hexS='<svg viewBox="0 0 20 22"><path d="M10 .8 19 6v10l-9 5.200L1 16V6z"/></svg>',IC={
 chest:'<path d="M4 9h16v10H4zM4 9l1.500-4h13L20 9M10 9v4h4V9"/>',event:'<path d="M9 9a3 3 0 1 1 4.200 2.800c-.9.400-1.200 1-1.200 2.200M12 17.500v.5"/>',camp:'<path d="M12 4c1 3 4 4.500 4 8a4 4 0 0 1-8 0c0-1.500.800-2.500 1.700-3.300M6 20h12"/>',town:'<path d="M4 11l8-6 8 6v9H4zM10 20v-5h4v5"/>',boss:'<path d="M5 10a7 7 0 1 1 14 0c0 3-1 4-2 5v3H7v-3c-1-1-2-2-2-5zM9.500 11v.5M14.500 11v.5M10 18v2M14 18v2"/>',
 ride:'<path d="M7 4h10a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2zM5 11h14M9 14.500v.1M15 14.500v.1M8 18l-2 3M16 18l2 3"/>',bed:'<path d="M4 19V6M4 16h16v3M20 16v-2a3 3 0 0 0-3-3h-6v5M7.500 11.500v.1"/>',sight:'<path d="M12 4l2.300 5 5.200.600-3.900 3.600 1.100 5.300L12 15.900l-4.700 2.600 1.100-5.300L4.500 9.600 9.700 9z"/>',den:'<path d="M12 3 5 20h14zM12 10v4M12 16.500v.1"/>',
 atk:'<path d="M5 19 18 6M14 5h5v5M5 15l4 4"/>',skill:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',guard:'<path d="M12 3l8 3v6c0 5-4 7.500-8 9-4-1.500-8-4-8-9V6z"/>',med:'<path d="M12 6v12M6 12h12"/>',tonic:'<path d="M10 3h4M11 3v6l-5 9a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-5-9V3M8.500 15h7"/>',tent:'<path d="M12 5 3 19h18zM12 5v0M12 11l-4 8M12 11l4 8"/>',walk:'<path d="M5 12h13M13 7l5 5-5 5"/>',rest:'<path d="M18 14A7 7 0 1 1 10 6a6 6 0 0 0 8 8z"/>',
 all:'<path d="M4 17 9 7M10 18 15 6M16 18l4-9"/>',heal:'<path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>',cheer:'<path d="M5 10v4l9 4V6zM17 9a4 4 0 0 1 0 6M14 6v12"/>',up:'<path d="M12 19V6M6 11l6-6 6 6"/>',eye:'<path d="M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>',bag:'<path d="M6 8h12l1 12H5zM9 8a3 3 0 0 1 6 0"/>',forge:'<path d="M5 9h9a5 5 0 0 0 5-4h1v5l-5 3v3h3v3H7v-3h3v-3a5 5 0 0 1-5-4z"/>',note:'<path d="M6 4h12v16H6zM9 8h6M9 12h6M9 16h3"/>',star:'<path d="M12 4l2.300 5 5.200.600-3.900 3.600 1.100 5.300L12 15.900l-4.700 2.600 1.100-5.300L4.500 9.600 9.700 9z"/>'};
const ico=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]||IC.atk}</svg>`;
const ING='<svg class="ig" viewBox="0 0 40 35" role="img" aria-label="源石锭"><path fill-rule="evenodd" d="M20 0 40 35H0zM20 6.600 5.600 31.700h28.800z"/><path fill-rule="evenodd" d="M20 10 32 30.200H8zM20 17.800l-3.600 3.800 3.600 3.800 3.600-3.800zM20 20l1.500 1.600L20 23.200l-1.500-1.600z"/></svg>',money=(n,c='')=>`<span class="mo ${c}">${ING}${n}</span>`;
const base=g=>g.replace(/\+\d$/,''),lkI=o=>typeof o==='string'?OPS[o].id:o.d?o.d.id:lookOk(o.k,o.lk)||OPS[o.k].id,av=o=>`<img class="av" alt="" src="${url('v/'+lkI(o))}">`,gi=g=>`<img alt="" title="${esc(gearLabel12(GEAR[g]))}" src="${url('g/'+GEAR[g].ic)}">`,fo=k=>`<img alt="" src="${foeIcon15(G.enemies[k].id)}">`,dot=i=>`<i class="own" style="background:${TC[i]}">${av(G.team[i])}</i>`;
// 普通检定显示门槛概率，进攻额外考虑命中后补格的天赋，展示时不消耗随机数。
// 例如 0.85 的平方会存成 0.7224999999999999，百分数的最后一位应按 72.25% 进到 72.3%。
const rollPct=v=>v>=1-1e-12?100:v<=0?0:Math.min(99.9,Math.max(.1,Math.round(1000*v+1e-10)/10));
function perfectRollChance(t,mv,kd,p,f,shock){
 return rollPct(G.rollOdds14(t,mv,p,f,shock).all)
}
/* n 格里至少亮 k 格的成功率：f 格锁定，其余按专注补正后的命中率算；sk 是感电，要扣掉一格 */
const pct=(p,n,k,f=0,sk=0)=>{const N=Math.max(0,n-f-(sk&&f<n?1:0)),K_=Math.max(0,k-f);return !K_?100:K_>N?0:rollPct(G.brain.p(Math.max(0,Math.min(100,G.acc(p,f)))/100,N,K_))},hopeT=()=>G.on('life')?'医疗支援':'希望';
/* 状态的一句话 */
const effT=(e,pre='')=>Object.keys(e||{}).map(k=>k==='chase'?'发动追击':k==='reset'?'打断并重置目标行动':k==='greset'?'打断并重置敌方全体行动':k==='tr'?'真伤穿透':k==='wet'&&!G.on('wet')||NEWST.includes(k)&&!G.on(k)?'':k==='sh'?'获得屏障':k==='san'?'全队理智 +1（每场一次）':k==='weakAll'?'敌方全体虚弱':k==='push'?'推迟目标行动':k==='rush'?'推进友方行动':ST[k]?ST[k].cn+(k==='burn'||k==='bleed'?' '+e[k]:''):'').filter(Boolean).map(t=>pre+t).join('、');
const TGT={spl:'邻格溅射',one:'单体目标',two:'双目标',all:'敌方全体',multi:'单目标连击',rnd:'随机多段',ally:'单体友方',team:'我方全体',self:'自身'};
const mvT=(mv,w)=>mv.book9||mv.foc?mv.d:[TGT[mv.t]+(mv.t==='spl'?`（相邻目标承受 ${Math.round(RULE.line.spl*100)}%）`:''),mv.tr&&G.on('pierce')?'真伤穿透，无视防御与法抗':'',mv.pi?`无视 ${mv.pi}% 防御`:'',effT({...mv.e,...(['ally','team','self'].includes(mv.t)?{}:w&&w.e)}),mv.a&&effT(mv.a)?'完美检定：'+effT(mv.a):''].filter(Boolean).join('，');
const gearClass12=o=>o.quality12?'wq12 q12-'+o.quality12.rank:'r'+o.r;
const gearGrade12=o=>o.quality12?.n||RAR[o.r];
const gearLabel12=o=>o.quality12?o.n+' · '+o.quality12.hue+'色'+o.quality12.n+(o.k==='w'?'武器':o.type13||'藏品'):o.n;
const gradeTag12=o=>o.quality12?`<i class="grade12 ${gearClass12(o)}">${gearGrade12(o)}</i>`:'';
const wT=(g,m,fresh)=>{const o=GEAR[g],K=o.kind9||KIND[o.kd],dmg=G?.weaponDmg24?G.weaponDmg24(o,m,fresh):o.dmg;return `${K.cn}${G.on('doll')?o.profile9?.hands===2?'（双手）':'（单手）':''} · 伤害 ${dmg}${K.ar?'（法术）':''} · ${AT[K.at]}检定${G.glassPenalty(o)?' −'+G.glassPenalty(o):''}`};
/* 部位、唯一、诅咒、易碎这些小标签 */
const tagT=o=>[o.k==='r'&&o.sl&&G.on('doll')?`<i class="f-tg">${SLOT[o.sl]}</i>`:'',o.uq?'<i class="f-tg u">灾厄唯一</i>':'',o.curse?'<i class="f-tg c">诅咒</i>':'',o.brk?'<i class="f-tg b">易碎</i>':'',o.imt&&!/免疫/.test(o.d)?`<i class="f-tg i">${o.imt}</i>`:''].join('');
/* 一件东西的卡面 */
const stkT=(m,g)=>{const o=GEAR[g],n=m&&m.stk[base(g)]||0;return o.gr&&n?`<small class="gn">已叠加 ${n} 层${o.max?'／'+o.max:''}</small>`:''};
// 只改展示。装备的全队增伤倍率和队友的单次增伤走不同的结算路径。
function gearEffect1511(o,m){
 const p=o.st?.cheerp;
 if(p){
  const hint=m?.d?.sub==='herbal'?'（单件可将 15% 提至 '+Math.round(15*(1+p/100))+'%）':'';
  return o.d.replace(/(?:施加的)?全队增伤效果 \+\d+%/,'自身施加的全队增伤提高 '+p+'%'+hint)
 }
 if(o.st?.oil)return '治疗其他队友后，其下次攻击伤害 +'+o.st.oil+'%，可与全队增伤相加';
 return o.d||''
}
const gcard=(g,m)=>{const o=GEAR[g];return `<b>${o.n}</b><small class="rr ${gearClass12(o)}">${gearGrade12(o)}${o.k==='w'?'武器':o.type13==='盾牌'?'盾牌':'藏品'}${tagT(o)}</small>${o.k==='w'?`<small>${wT(g,m)}</small>`:''}${o.d?`<span>${gearEffect1511(o,m)}</span>`:''}${stkT(m,g)}`};
const equipHint=(m,g,slot=-1)=>{const o=GEAR[g];if(o.k==='w'){const a=GEAR[m.eq.w],p=x=>Math.max(0,Math.round(G.st(m,weaponKind9(x).at))-(G.weaponMoves(x,m)[0]?.penalty||0));return `${AT[weaponKind9(o).at]} ${p(o)}%${G.wk(m,o.kd)?'，专精武器伤害 +12%':''}${G.two(m,g)?`，双手武器自身伤害 +${RULE.doll.two}%${G.si(m,'off')>=0?'，将卸下副手装备':''}`:''}（当前装备伤害 ${G.weaponDmg24(a,m)}）`}
  const DL=G.on('doll'),r=m.eq.r,se=G.seat(m,g,slot<0?undefined:slot);
  if(!se.ok)return se.why||'槽位已满';
  const ps=se.i>=0?(DL?SLOT[o.sl]+'：':'')+'替换 '+GEAR[r[se.i]].n:
    DL?(r.some(k=>GEAR[k].sl===o.sl)?'装备至'+SLOT[o.sl]:SLOT[o.sl]+'部位空缺'):'';
  return ps||`已装备 ${r.length}/${SLOTS}`;
};

/* ---------- 顶上和左边 ---------- */
const sanH=m=>[...Array(G.st(m,'san'))].map((_,i)=>`<s class="${i<m.san?'f':''}"></s>`).join('');
const nearTown=i=>{const C=G.map.cells;let b=null,d=9;for(const t of G.map.towns){const h=hexd(C[t],C[i]);if(h<d){d=h;b=C[t]}}return b&&{n:b.x.n,d}},natOf=id=>(G?.regions||NAT).find(n=>n.id===id)||{id,cn:'罗德岛',en:'RHODES ISLAND',logo:'rhodes'};
const where=m=>(m.dead?'求救信标 · ':'')+where0(m),where0=m=>{const q=G.map.cells[m.cell],t=nearTown(m.cell);return q.x&&(q.x.wharf||q.x.supply||q.x.island||q.x.t==='village')?q.x.n:q.x&&q.x.t==='haunt'?G.scourges[q.x.w].h:q.x?.atlas9?q.x.n:q.x&&WON[q.x.t]?WON[q.x.t].n:q.i===G.map.boss?G.map.bands?'本幕终点':G.isJY?GardenJournal.goal(G):'原初之地':q.x&&q.x.t==='den'?q.x.n:t&&t.d===0?t.n:q.cl?G.isJY?'岁气祸乱区':'天灾云域':q.pl?q.pl.n:t&&t.d<=4?t.n+'周边':q.k===1?natOf(q.of).cn+'境内':'荒野'};
function open(h,onBg){box.innerHTML='';box.appendChild(h);box.className='on';box.onclick=e=>{if(e.target===box&&onBg)close()}}
function close(){box.className='';box.onclick=null;setTimeout(()=>{if(!box.className)box.innerHTML=''},180)}
const REC=[],rec=t=>{if(!G||!G.team)return;REC.push({d:G.day,h:G.half,t});if(REC.length>90)REC.shift()},plain=t=>t.replace(/<br>/g,'，').replace(/<[^>]+>/g,'');
/* 小提示一条条叠着，不会互相顶掉；字越多停得越久 */
const toast=(t,ms=1500)=>{rec(plain(t));const L=[...toastE.children],s=L.find(e=>e.innerHTML===t);if(s)s.remove();while(toastE.children.length>2)toastE.firstChild.remove();const e=el(`<div class="tt">${t}</div>`,toastE);setTimeout(()=>{e.classList.add('bye');setTimeout(()=>e.remove(),260)},Math.max(ms*1.5,1500+plain(t).length*95)/Math.sqrt(SPEED))};

/* ---------- 判定格子：点一下就花理智保证点亮 ---------- */
function dice(n,p,max,cur=0,cb,o={}){const e=el(`<div class="dice${max?' can':''}${n>5?' many':''}${o.nf?' f-nf':''}" role="group" aria-label="检定 ${n} 格"></div>`);let f=cur;const paint=()=>{const v=Math.max(0,Math.round(G.acc(p,f))),up=f>0&&v>p;e.title=e.ariaLabel=`${n} 格检定　${f<n?`单格 ${v}%　`:''}完美 ${pct(p,n,n,f,o.sk)}%`;e.innerHTML=[...Array(n)].map((_,i)=>{const sk=o.sk&&i===f;return `<button type="button" class="${i<f?'f':sk?'f-sk':up?'f-up':''}" ${max?'':'disabled'} aria-label="第 ${i+1} 格">${hexS}<b>${i<f?'锁定':sk?'必空':v+'%'}</b></button>`}).join('')+(o.nf?`<i class="f-lk" title="该检定不可消耗理智锁格">${ico('lock')}</i>`:'');$$('button',e).forEach((b,i)=>b.onclick=ev=>{ev.stopPropagation();if(!max)return;f=i<f?i:Math.min(max,i+1);sfx('pick',.5);paint();cb&&cb(f)})};paint();e.focusN=()=>f;return e}
// 用同一条时间线翻完所有骰子，掉帧时补上已到时的格子，不为每一格另等一帧。
async function revealDice23(count,interval,show){
 if(!count)return;
 let i=0;show(i++);
 await tween(count*interval,p=>{while(i<count&&i<=p*count)show(i++)},'lin')
}
async function rollFx(q,title,res,host,ms){const e=el(`<div class="roll${host?' small':''}"><p>${title||''}</p><div>${q.l.map(()=>`<i>${hexS}</i>`).join('')}</div><strong></strong></div>`,host||$('#mid'));const l=$$('i',e);
 e.style.setProperty('--rollSpeed23',String(SPEED));
 if(!host)await wait(110);
 await revealDice23(l.length,host?90:120,i=>{l[i].className=q.l[i]?q.l[i]===2?'on f':q.l[i]===3?'on lk':q.l[i]===4?'on f-cr':'on':q.sk===i?'off f-sk':'off';sfx(q.l[i]?'pick':'drop',.45,q.l[i]?1+i*.06:.9);});if(q.all&&q.n>1){
  e.classList.add('all');
  Snd.detail13('seal',SPEED,.82)
 }if(res)$('strong',e).textContent=res;if(!host){await wait(ms||(res?1050:560));e.classList.add('bye');setTimeout(()=>e.remove(),260/SPEED)}return e}
const say=(m,t)=>{const a=map2.act&&map2.act[m.i];if(!a||scene!=='map'||!a.c.visible)return;const e=el(`<div class="say">${t}</div>`,pins);e.a=a;PINS.add(e);posPin(e);setTimeout(()=>{e.classList.add('bye');setTimeout(()=>{PINS.delete(e);e.remove()},240)},1700)};

/* ---------- 贴在格子上的牌子 ---------- */
const PINS=new Set();
// 名牌待在自己的怪头顶上。撞上了先往上抬、再稍微让开，绝不挪到别的怪头上；挪开的由一条细线连回去。
// t：anchor/foot 是头顶的位置，w/h 是名牌大小；结果写在 t.x/t.y。
function fitEnemyTags10(tags,width,top){
 const edge=5,gap=5,DX=[0,.12,-.12,.24,-.24,.36,-.36,.5,-.5,.66,-.66,.85,-.85],DY=[0,-9,-18,-28,-38,-50,-62,-76,-92,-110,12,26,42];
 for(const t of tags){
  const lo=edge+t.w/2,hi=width-edge-t.w/2,up=top+t.h;t.opt=[];
  for(const a of DX)for(const b of DY){
   const x=Math.max(lo,Math.min(hi,t.anchor+a*t.w)),y=Math.max(up,t.foot+b),dx=Math.abs(x-t.anchor),dy=y-t.foot;
   let c=dx*1.1+(dy<0?-dy*.85:dy*1.5);
   // 离别的怪的头比离自己的还近，就认不出是谁的了
   const own=Math.hypot(dx,dy);
   for(const o of tags)if(o!==t){const d=Math.hypot(x-o.anchor,y-o.foot);if(d<own+14)c+=260;
    // 尽量不盖住别的怪的脸
    const ox=t.w/2+14-Math.abs(x-o.anchor),oy=Math.min(y,o.foot+34)-Math.max(y-t.h,o.foot);if(ox>0&&oy>0)c+=Math.min(28,ox)*Math.min(34,oy)*.028;
    if(o.face3){
     const r=o.face3,w=t.w/2+r-Math.abs(x-o.anchor),h=Math.min(y,o.foot+r*2.7)-Math.max(y-t.h,o.foot+r*.24);
     if(w>0&&h>0)c+=Math.min(r,w)*Math.min(r*1.85,h)*.17
    }
   }
   t.opt.push([x,y,c])
  }
 }
 const hit=(a,x,y,b)=>{const ox=(a.w+b.w)/2+gap-Math.abs(x-b.x),oy=Math.min(y,b.y)+gap-Math.max(y-a.h,b.y-b.h);return ox>0&&oy>0?90+ox*oy*.3:0};
 let best=null;
 // 从几种先后次序出发各调几轮，取总代价最小的
 for(const cmp of [(a,b)=>b.foot-a.foot,(a,b)=>a.foot-b.foot,(a,b)=>a.anchor-b.anchor,(a,b)=>b.anchor-a.anchor]){
  const L=[...tags].sort(cmp),put=[];
  for(let n=0;n<5;n++)for(const t of L){
   let m=null;
   for(const o of t.opt){let c=o[2];if(m&&c>=m[2])continue;for(const b of n?L:put)if(b!==t)c+=hit(t,o[0],o[1],b);if(!m||c<m[2])m=[o[0],o[1],c]}
   t.x=m[0];t.y=m[1];t.c=m[2];if(!n)put.push(t)
  }
  let sum=0;for(const t of L)sum+=t.c;
  if(!best||sum<best.sum-.5)best={sum,at:tags.map(t=>[t.x,t.y])}
 }
 tags.forEach((t,i)=>{[t.x,t.y]=best.at[i];t.opt=null});
 return best?best.sum:0
}
// 位置按各自的站位算一次记下来，冲锋时名牌跟着本人走，别人的不动。
let tagK16='',tagL16=[];
// 界园骨骼按像素高度绘制。按实际缩放给角色眉眼让位，独立于相机俯角。
function gardenHead2(a,x=a.x+a.dx,y=a.y){
 const q=pr(x,y,a.z);
 if(a.sui6)return SuiArt6.tag(a,q);
 q[1]-=q[2]*((a.hU||1.7)*a.k*.99+(a.fly||0)*Math.sin(cam.tilt));
 return q
}
function alignEnemyTags10(){
 if(scene!=='arena'||!map2.bars?.length)return;
 const tags=[];
 for(const e of map2.bars)if(e.u.hp>0&&e.tag10?.show&&(e.u.foe||e.u.j3||e.u.j2&&vh<520&&vw>vh))tags.push(e.tag10);
 // 给完整的右上工具栏和本回合意图留出间隔。
 const top=vh<=520&&vw>vh?49:vw<=480&&port()&&!G?.practice?53:vw<=745?82:64;
 const L=tags.map(t=>{const u=t.el.u,a=u.a,p=u.home?u.j2?gardenHead2(a,...u.home):pr(u.home[0],u.home[1],a.z+a.fly+(a.hU||1.7)*a.k*.94):[t.anchor,t.foot+6];return {anchor:p[0],foot:p[1]-6,w:t.w,h:t.h}});
 // 终局同屏至多四敌，后排的意图和干员状态名牌需要给前景人物留出头部空间。
 if(G?.B?.final3)for(const [i,o] of L.entries()){
  const u=tags[i].el.u;
  if(!u.foe||u.j3)o.face3=Math.max(12,Math.min(37,vw/44,o.w*.31))
 }
 const key=vw+'x'+vh+top+L.map((o,i)=>'|'+tags[i].el.u.i+','+[o.anchor,o.foot,o.w,o.h].map(v=>Math.round(v/2))).join('');
 if(key!==tagK16){fitEnemyTags10(L,vw,top);tagK16=key;tagL16=L}
 tags.forEach((t,i)=>{
  const o=tagL16[i],ox=o.x-o.anchor,oy=o.y-o.foot,f=t.ox===undefined?1:.34;
  t.ox=(t.ox||0)+(ox-(t.ox||0))*f;t.oy=(t.oy||0)+(oy-(t.oy||0))*f;
  t.x=Math.max(5+t.w/2,Math.min(vw-5-t.w/2,t.anchor+t.ox));t.y=Math.max(top+t.h,t.foot+t.oy);
  t.el.style.transform=`translate(${t.x.toFixed(1)}px,${t.y.toFixed(1)}px)`;
  // 让开了的名牌，用细线指回自己的怪
  const dx=t.anchor-t.x,dy=t.foot+8-t.y,far=dy>4&&(dy>20||Math.abs(dx)>t.w*.2),tie=far?Math.round(Math.hypot(dx,dy))+'px '+(-Math.atan2(dx,dy)).toFixed(2)+'rad':'';
  if(tie!==t.tie){t.tie=tie;const [len,ang]=tie.split(' ');t.el.classList.toggle('tie16',far);if(far){t.el.style.setProperty('--len16',len);t.el.style.setProperty('--ang16',ang)}}
 })
}

function posPin(e){let x,y;if(e.lo&&cam.k<25){e.style.transform='translate(-999px,-999px)';return}if(e.a){const h=e.u?.j2&&(e.u.foe||e.u.j3||vh<520&&vw>vh)?gardenHead2(e.a):e.a.head();x=h[0];y=h[1]-6}else{const q=e.q,p=pr(cx(q),cy(q),hOf(q));x=p[0];y=p[1]+(e.dy||0)*p[2]}const v=x>-80&&x<vw+80&&y>-60&&y<vh+80&&(e.arena?scene==='arena':(scene==='map'&&cam.k>=NEAR&&(!e.a||e.a.c.visible))||e.any&&scene==='map');if(e.tag10&&(e.u.foe||e.u.j3||vh<520&&vw>vh)){
  const t=e.tag10;
  t.anchor=x;t.foot=y;t.show=v;
  if(v&&e.u.hp>0)return;
 }e.style.transform=v?`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`:'translate(-999px,-999px)'}
/* 只移动名牌，地格、拾取坐标和战场血条不参与。读完一帧所有实际字宽再批量写位移。 */
let pinFrame3=0;
function spacePins3(){
 if(pinFrame3||scene!=='map')return;
 pinFrame3=requestAnimationFrame(()=>{
  pinFrame3=0;if(scene!=='map')return;
  const list=[],placed=[];
  for(const e of PINS){
   if(!e.q||!e.classList.contains('pin')||!e.firstElementChild)continue;
   const r=e.firstElementChild.getBoundingClientRect(),y=r.top-(e.rise3||0);
   if(!r.width||r.right<0||r.left>vw||y+r.height<0||y>vh)continue;
   const order=e.classList.contains('on16')?0:e.classList.contains('target11')?1:e.classList.contains('town')?2:e.classList.contains('den')?3:r.width>24?4:5;
   list.push({e,y,order,l:r.left-3,r:r.right+3,h:r.height+4})
  }
  list.sort((a,b)=>a.order-b.order||a.e.q.i-b.e.q.i);
  for(const v of list){
   const limit=v.order<4?4:2,inc=Math.ceil(Math.max(17,v.h));let shift=0,fit=false;
   for(let j=0;j<=limit*2;j++){
    const d=j?(j%2?1:-1)*Math.ceil(j/2)*inc:0,y=v.y+d;
    if(y<0||y+v.h>vh||placed.some(p=>v.l<p.r&&v.r>p.l&&y<p.b&&y+v.h>p.y))continue;
    placed.push({l:v.l,r:v.r,y,b:y+v.h});shift=d;fit=true;break
   }
   if(shift!==(v.e.rise3||0)){v.e.rise3=shift;v.e.style.translate=shift?'0 '+shift+'px':''}
   v.e.style.visibility=fit||v.order<2?'':'hidden'
  }
 })
}
new MutationObserver(spacePins3).observe(pins,{childList:true,attributes:true,attributeFilter:['class'],subtree:true});
document.fonts?.ready.then(spacePins3);
onCam=f=>{spacePins3();const ps=Math.max(.6,Math.min(1,cam.k/40)).toFixed(2);if(ps!==onCam.p)pins.style.setProperty('--ps',onCam.p=ps);for(const e of PINS)posPin(e);alignEnemyTags10();if(f){LC.width=cg.width;LC.height=cg.height;TX.clear();SHT.clear();lblD=true}};
let pinT=0;function pinsNear(force){const now=performance.now();if(!G||scene!=='map'||!force&&now-pinT<180)return;pinT=now;const r=Math.max(vw,vh)/cam.k*.62+3;for(const q of G.map.cells){
 if((q.pin||q.actor)&&G.jy3&&q.x?.t==='boss'&&(!q.actor||q.actorKind!==q.x.foes[0]))unpin(q);
 if(q.pin||q.actor){if(!q.x||q.x.by||(cx(q)-cam.x)**2+(cy(q)-cam.y)**2>(r+9)**2)unpin(q)}else if(q.x&&(q.seen||G.wsSight)&&cam.k>=NEAR-1&&(cx(q)-cam.x)**2+(cy(q)-cam.y)**2<r*r)pinCell(q)}}
onDraw=(now,moved)=>{fieldPins(moved);if(moved||lblD)spacePins3();if(moved)pinsNear();if(moved||lblD||rideFx||day!==dayTo){lblD=false;labels()}};
function sync(){for(const q of G.map.cells)if(q.seen&&!(q.vis>=1))GROW.add(q);dirty=lblD=true;pinsNear(1)}
/* 地图上的名牌平时只留一个色块（敌人留等级），鼠标指着、手指点了那一格才显示名字；点别处就收起 */
let nameQ16=null;function names16(){const q=scene==='map'&&!box.className&&map2.hq||null,p=q?.pin||null;if(p===nameQ16)return;nameQ16?.classList.remove('on16');nameQ16=p;p?.classList.add('on16')}
let fr=0;onFrame=()=>{names16();if(++fr%2)return;for(const e of PINS)if(e.a)posPin(e);alignEnemyTags10();if(map2.hp)map2.hp()};
const fieldTicket15={...ITEMS.ticket,n:'游园车票',d:'凭一张车票乘红木栈道捷运，或在迎客楼与回望门间乘高空缆车。3 格内队友可同行。'};
const fieldItem15=k=>k==='ticket'&&G?.isJY?fieldTicket15:ITEMS[k];
const emblem=(id,c='')=>{if(G?.isJY){const n=natOf(id);return `<i class="em jySeal15 ${c}">${n.abbr||'炎'}</i>`}const L=LOGOS[natOf(id).logo];return L?`<img class="em ${c}" alt="" src="data:image/webp;base64,${L[2]}">`:''},stars=n=>'<i class="sr">'+'◆'.repeat(n)+'<s>'+'◆'.repeat(3-n)+'</s></i>';
function unpin(q){if(q.pin){PINS.delete(q.pin);q.pin.remove();q.pin=null}if(q.actor){q.actor.kill();q.actor=null}}
const foeN=l=>{const n={};l.forEach(f=>n[f]=(n[f]||0)+1);return Object.keys(n).map(f=>G.enemies[f].cn+(n[f]>1?' ×'+n[f]:'')).join('、')},lvT=(L,o=meL())=>`<lv-b class="${L>o.lv+1?'r':L>o.lv?'y':''}">Lv ${L}</lv-b>`,safe=(x,w,L)=>{const k=G.brain.power(w)/G.brain.threat(x,Math.max(1,w.length),L);return k>1.45?['g','优势']:k>1.05?['m','均势']:['b','高危']};
const SIZE=w=>w>=8?'核心都会':w>=6?'重镇':w>=4?'城市':'边镇';

/* 站位：同一格里的人错开 */
function spot(m){const l=G.team.filter(o=>o.cell===m.cell&&(!o.dead||o===m)),q=G.map.cells[m.cell],k=l.indexOf(m),n=l.length;
 // 六人房的同格小队在甲板和陆地分排站立。让出格子中央的建筑位置。
 if(n>3){
  const row=n===6?(q.sea?[[-.44,-.12],[0,-.17],[.4,-.10],[-.45,.16],[0,.21],[.41,.17]]:
    [[-.36,-.43],[.36,-.43],[-.61,0],[.61,0],[-.34,.45],[.34,.45]]):q.sea?[[-.34,-.10],[.12,-.13],[-.5,.15],[-.07,.22],[.37,.13]]:
   n===4?[[-.44,-.27],[.44,-.27],[-.42,.35],[.42,.35]]:
   [[-.39,-.37],[.39,-.37],[-.59,.17],[0,.49],[.59,.17]];
  const [x,y]=row[k];return [cx(q)+x,cy(q)+y,q.sea?.17:hOf(q)+.01]
 }
 if(q.sea){const o=n===1?[-.05,.02]:n===2?[[-.24,0],[.12,.08]][k]:[[-.32,0],[-.06,.12],[.2,.02]][k];return [cx(q)+o[0],cy(q)+o[1],.17]}
 // 帐前留出一条通道。仅调整模型在同格的站位，地标、寻路和角色格号不变。
 if(!q.x&&G.tentAt(q.i)){
  const v=n===1?[.425,.05]:
   n===2?[[.45,.165],[.1,-.325]][k]:
   [[.475,.245],[-.27,-.44],[.235,-.37]][k];
  return [cx(q)+v[0],cy(q)+v[1],hOf(q)+.01];
 }
 const o=n===1?[0,.10]:n===2?[[-.36,.10],[.36,.14]][k]:[[-.46,.12],[0,.36],[.46,.14]][k];return [cx(q)+o[0],cy(q)+o[1],hOf(q)+(q.jy?GardenLift4.lift(q):.01)]}
const fieldFigureK=.645;
const settle=(ms=200)=>Promise.all(G.team.map(m=>{
 const a=map2.act[m.i];
 if(m.dead)a.hide=1;
 else if(a.fd)a.hide=0;
 a.fd=m.dead;
 const [x,y,z]=spot(m),q=G.map.cells[m.cell],o=[a.x,a.y,a.z];
 const dist=Math.abs(o[0]-x)+Math.abs(o[1]-y);
 // 复用本舰的让位思路。野外帐篷和队员并排，出入时跟随站位缓动。
 const camp=!q.sea&&!q.x&&G.tentAt(q.i);
 const k=q.sea ? .8 : camp ? fieldFigureK : 1;
 const k0=(camp||a.k===fieldFigureK) ? a.k : k;
 a.k=k0;
 if(ms<20||dist>4||dist<.01&&k0===k){
  a.x=x;a.y=y;a.z=z;a.k=k;
  return;
 }
 return tween(ms,t=>{
  a.x=o[0]+(x-o[0])*t;
  a.y=o[1]+(y-o[1])*t;
  a.z=o[2]+(z-o[2])*t;
  a.k=k0+(k-k0)*t;
 },'out');
}));

/* ---------- 底部操作条 ---------- */
function setBar(h){$('#use12')?.remove();bar.innerHTML='';if(h){bar.appendChild(h);bar.className='on'}else bar.className=''}
const btn=(k,t,s,c='')=>`<button type="button" class="bt ${c}" data-k="${k}">${ico({roll:'walk',go:'walk',out:'run',enterTent:'tent',revisit:'event'}[k]||k)}<span><b>${t}</b>${s?`<small>${s}</small>`:''}</span></button>`;
function fitReach(m){const P=port(),C=G.map.cells,l=[...reachS,m.cell].map(i=>C[i]),L=8,R=vw-8,T=vh<520?50:P?111:76,Bt=Math.min(vh-55,$('#team').getBoundingClientRect().top-(P?124:vh<520?62:92)),out=l.some(q=>{const p=pr(cx(q),cy(q),hOf(q));return p[0]<L+p[2]*.5||p[0]>R-p[2]*.5||p[1]<T+p[2]*.4||p[1]>Bt-p[2]*.4});if(!out)return;
 const xs=l.map(cx),ys=l.map(cy),x0=Math.min(...xs)-.95,x1=Math.max(...xs)+.95,y0=Math.min(...ys)-1.3,y1=Math.max(...ys)+1.1,c=Math.cos(cam.tilt),k=Math.max(P?22:vh<520?19.5:26,Math.min(cam.k,(R-L)/(x1-x0),(Bt-T)/((y1-y0)*c)));
 return camTo({x:(x0+x1)/2-((L+R)/2-vw/2)/k,y:(y0+y1)/2-((T+Bt)/2-vh/2)/k/c,k},420)}
const denNear=m=>{const C=G.map.cells;let b=null;for(const i of G.map.dens)if(C[i].x&&C[i].x.t==='den'){const d=hexd(C[i],C[m.cell]);if(!b||d<b.d)b={d,x:C[i].x}}return b};
const ASK={
 /* 遇上敌人 */
 pick3({m,items}){return new Promise(r=>{let p=-1;const h=el(`<div class="card pk"><h3>${m.cn} · 战利品择一</h3><p>择取一件编入装备或个人背包，其余装备无法带走。</p><div class="its">${items.map((g,i)=>`<button class="it ${gearClass12(GEAR[g])}" data-i="${i}"><q>${gi(g)}</q>${gcard(g)}<em>${equipHint(m,g)}</em></button>`).join('')}</div><button class="go" disabled>请选择一件</button></div>`);$$('.it',h).forEach(b=>b.onclick=()=>{sfx('pick');p=+b.dataset.i;$$('.it',h).forEach(x=>x.classList.toggle('sel',x===b));const g=$('.go',h);g.disabled=false;g.textContent='选定：'+GEAR[items[p]].n});$('.go',h).onclick=()=>{sfx('equip');close();r(p)};open(h)})},
 /* 战斗：选招式、选目标、花理智 */
};
const foeRow=(l,s,L)=>{const n={};l.forEach(f=>n[f]=(n[f]||0)+1);return Object.keys(n).map(k=>{const d=G.foeD16(k),arm=G.enemyArmor14(d,L||1),t=[d.boss?'首领':Object.values(G.scourges).some(s=>s.f===k)&&G.on('scourge')?'灾厄首领':d.elite?'精英':'',d.a?'法术':'','物防 '+arm.def,'法抗 '+arm.res,d.wide?'群体攻击':'',(d.spl||d.spl0)&&G.on('line')?'溅射':'',d.pier&&G.on('pierce')?'真伤':'',d.steal?'窃取':'',d.wetx&&G.on('wet')?'潮湿':'',d.ail&&G.on(d.ail[0])?ST[d.ail[0]].cn:'',d.charge?'蓄力强袭':'',d.heal?'治疗':'',d.buff?'群体增益':'',d.guard?'群体屏障':'',d.burn?'灼燃':'',d.bleed?'流血':'',d.chill?'寒冷':'',d.hunt?'收割残血':'',d.boom?'亡语自爆':''].filter(Boolean);return `<div class="fo${d.elite||d.boss?' el':''}"><q>${fo(k)}</q><span><b>${L?lvT(L):''}${d.cn}${n[k]>1?' ×'+n[k]:''}</b>${s?'':`<small>${t.map(x=>`<i>${x}</i>`).join('')}</small>`}</span></div>`}).join('')};

/* ---------- 演出 ---------- */
const POP=(a,t,c='',dy=0)=>{const e=el(`<div class="pop ${c}"><s aria-hidden="true">${t}</s>${t}</div>`,pins),h=a.head(),ox=(Math.random()-.5)*40;e.style.left=h[0]+ox+'px';e.style.top=h[1]+h[2]*.42+dy+'px';setTimeout(()=>e.remove(),1400)};
const A=u=>u.a,melee=new Set(['blade','heavy','lance','rapier','shield']),rangedF={has:k=>!!G.enemies[k].far||!!G.enemies[k].a||['deer'].includes(k)};let jobs=[];
const refresh=()=>{cards();Purse16.paint();if(map2.hp)map2.hp(1)};
const DARK={shock:0xffe95a,wet:0x6fc0ff,ent:0x9fd47a,mark:0xff4b6b,conf:0xff9fe0,blind:0x8a94a6,burn:0xff9a4a,bleed:0xff5a6c,chill:0x8fd8ff,frz:0xb7ecff,stun:0xffe28a};
const EV={
 jyCross6:FloorUI6.cross,jyWalk6:FloorUI6.walk,jyStove6:FloorUI6.stove,jyLeave6:FloorUI6.away,
 jyReceiptL:LiuLive.receipt,
 jyToss5:Chest5.toss,jyPurse5:Chest5.purse,
 async storm(){shake(14);sfx('leak');gust=3;toast(G.ftkround?(G.isJY?'岁气淤积已至极限':'天灾锋面已至')+'，每 5 轮损失生命，剩余 '+(FTK29.grace+G.stormIn())+' 轮':G.isJY?'岁气淤积已至极限，每两轮全员都将流失生命。':'天灾锋面已至！每经过两轮全员都将流失生命');refresh();await wait(1500)},
 async gear(){refresh()},
 async sneak({m,q,ok}){await rollFx(q,m.cn+' 潜行接近',ok?'战术伏击成功':'行踪暴露，伏击失败');if(!ok)sfx('error')},
 async slip({m,q,ok}){await rollFx(q,m.cn+' 尝试规避',ok?'成功脱离接触':'脱离失败，遭受拦截');if(ok)await settle(260);else sfx('error')},
 async picked({m,g}){refresh();if(!isMe(m)){toast(`${m.cn} 择取了 <b>${GEAR[g].n}</b>`,1200);await wait(900)}},
 async enter(){sfx('click',.6)},async exit(){Watch16.left();if(TP){TP=null;close();document.body.classList.remove('town')}lblD=true;refresh()},
 async jyWalk(v){return Underground.walk(v)},
 async jyRift3({q,dest}){
  // 两个地块都换了身份。撤下旧的园主和勘察铭牌，再按当前内容创建。
  unpin(q);unpin(dest);
  rec('云与漆已交接 · 岁陵裂隙通往始末陵');sync();repin();top();cards();camTo(homeAt(dest,mapK()),680);
  toast('岁陵裂隙 · 始末陵　高度 负玖玖玖丈　沿石阶下行迎战望',3100);await wait(780)
 },
 async jyRetreat3({m}){sync();repin();top();cards();await wait(180)},
 async jySkill({u,text,clip,to}){
  if(!map2.fight?.garden2)return;
  if(u?.foe&&clip)GardenFightUI.pose(u,clip);
  else if(clip&&u?.a&&!StrikeArt.reduce())u.a.act('attack',1.4);
  if(A(to||u)){POP(A(to||u),text,'g');if(clip||to)(to||u).a.flash(0xffd189)}
  map2.hp?.(1);dirty=true;rec(u.cn+'　'+text+(to&&to!==u?' · '+to.cn:''));
  if(['revive','wake','reborn'].includes(clip)){sfx('bondUp',.72);shake(4)}
  if(clip==='shock'||clip==='eat')shake(5);
  await wait(StrikeArt.reduce()?180:clip==='revive'?1650:clip?870:460)
 },
 async jyShock3({f,n,targets}){
  if(!map2.fight?.final3||!A(f))return;
  const fx=!StrikeArt.reduce()&&!fastT();
  if(fx&&f.a.sui6)await SuiArt6.slam(f.a,n);
  else if(fx){
   if(n)GardenActors.preview(f.a,'pounce');
   shake(4+n*2);
   for(const u of targets)if(!u.down&&A(u))burst(A(u),0xffdc9d,9+n*3,.9)
  }
  sfx('e_imp_general_w',.8,.82+.1*n);POP(A(f),'撼山河 · '+['壹','贰','叁'][n],'g');
  rec('撼山河 · 第'+(n+1)+'击');await wait(200)
 },
 async jyEdge3({f,t}){
  if(!map2.fight?.final3||!A(t)||!A(f))return;
  rec('溯律 · 敛傲追击　'+t.cn);
  if(!StrikeArt.reduce()&&!fastT()){
   const sig=el('<img class="jySword3" alt="敛傲" src="'+jyImage2('edge')+'">',pins),p=f.a.head(),v=t.a.head();
   try{
    await tween(310,k=>{
     sig.style.transform=`translate(${p[0]+(v[0]-p[0])*k}px,${p[1]+(v[1]-p[1])*k-56*Math.sin(Math.PI*k)+32}px) translate(-50%,-50%) rotate(-52deg)`
    })
   }finally{sig.remove()}
   burst(t.a,0xffcb83,9,.75)
  }
  POP(A(t),'剑傲追击 · 敛傲','g');sfx('e_imp_sword_h',.62);await wait(140)
 },
 async jySculpt({t,d,left,ancient}){
  if(!map2.fight?.garden2)return;
  if(t.a&&!StrikeArt.reduce())t.a.act('attack',1.55);
  await wait(225);sfx(left?'pick':'bondUp',.7);
  map2.hp?.(1);dirty=true;
  const name=ancient?'古雕伥':'雕伥';
  POP(A(t),left?name+' −'+d:ancient?'古雕伥击破 · 屏障与增伤':'雕伥击破 · 赏金 +4','g');
  rec(t.cn+'攻击'+name+' · '+(left?'剩余 '+left:ancient?'解除庇护，全队获得屏障与增伤':'庇护解除，战胜时分配 4 锭'));
  if(!StrikeArt.reduce())shake(left?3:7);
  await wait(550)
 },
 async jyPhase({B:F,turn}){
  map2.hp?.(1);dirty=true;
  if(F.jy.beam!==null){
    toast('承梁 · '+jySide(F.jy.beam)+'　以同相命中破阵',1800);
    if(!turn&&(!F.garden2||F.round===1))rec(F.garden2?'易会依多数人晦明相合。异相梁相撞前，用连击拆梁或反转晦明、命中破阵。':'园主易与梁每轮反转晦明。承梁压阵时，以同相命中破阵。行动时可免费反转一次。');
    await wait(560)
  }else if(turn)toast('晦明反转 · 园主属'+jySide(F.jy.owner),1260)
 },
 async jyTurn({t}){
  map2.hp?.(1);POP(A(t),'转'+jySide(t.polarity),'g');
  t.a?.flash(t.polarity?0xffd478:0x83deef);sfx('pick',.7);await wait(340)
 },
 async jyBreak({t}){
  dirty=true;rec(t.cn+'顺晦明，破承梁。');
  sfx('bondUp',.82);POP(A(t),'破承梁','g');shake(6);
  if(A(t)&&!StrikeArt.reduce())burst(A(t),0xffcb74,14,1.2);
  await wait(385)
 },
 async jyCoin({m,coins}){
  const h=el(`<div class="card dn jyChoice15 cast15"><h3>听运亭 · 通宝落定</h3>${gardenCoinRow15(coins)}<p>${G.jy2?'钱效当日生效。可在「战略简报」随时查看，晦明保留至见字祠。':'随小队席位记下晦明，进入见字祠时生效。'}</p></div>`);
  open(h);sfx('pick');rec(m.cn+'投下通宝 · '+coins.map(jySide).join(' / '));
  if(G.jy2)rec(G.sx.jy.cash.map(k=>JY_DATA2.cash[k].name+' · '+GardenCopper.effect(k,G.sx.jy)).join('　'));
  await wait(G.jy2?4800:StrikeArt.reduce()?1200:2250);
  if(box.firstChild===h)close()
 },
 async denIn({m,x}){Underground.openRoom();await settle(300);sfx('leak',.7);toast(x.jy?'进入'+x.n:(x.cave?'驶入海蚀洞：':'突入祸源据点：')+x.n+(G.on('lock')?'。主动撤离需要信标':''),1500);shake(5);await wait(520)},
 async level({l}){sfx('bondUp');top();refresh();for(const u of l)popM(u.m,'等级提升 Lv '+u.l,'g big');for(const u of l)rec(`${u.m.cn}升至 ${u.l} 级`);await wait(700)},
 /* 队友升级：选了什么也要让你看见 */
 async grew({l}){refresh();const L=l.filter(u=>!isMe(u.m));if(!L.length)return;const h=el(`<div class="card gw_"><h3>${ico('star')}${L.length>1&&L.every(u=>u.m===L[0].m)||L.length<2?L[0].m.cn+' 等级提升':'友方干员等级提升'}</h3><p>已完成进阶强化，生命回满，理智保持不变。</p>${L.map(u=>`<div class="gr_">${av(u.m)}<span><b>${u.m.cn}<i>Lv ${u.l-1} → ${u.l}</i></b><small>最大生命 +${u.hp}</small></span><em>${u.t||''}</em></div>`).join('')}</div>`);open(h);sfx('bondUp',.7);for(const u of L)if(u.t)rec(`${u.m.cn}习得${u.t}`);await done_({h})},
 async away({m,log,soft}){sync();await settle(10);refresh();if(log.length||!soft)feed(m,log.map(l=>l.t));await wait(log.length?380:120)},
 async skip({u,k}){mark(u);POP(A(u),k==='hush'?'神智恍惚，跳过回合':k==='frz'?'冻结控制，无法行动':'晕眩控制，无法行动','c');refresh();await wait(420)},
 async reloaded9({t}){if(A(t))POP(A(t),'装填完成','c');sfx('pick',.6);refresh();await wait(310)},async st({u,k,n}){const a=A(u);if(!a)return;POP(a,ST[k].cn+(k==='burn'||k==='bleed'?' '+n:''),'q',-14);if(DARK[k])a.flash(DARK[k]);Snd.effectCue(k,SPEED);if(FXV())stFx(a,k);if(k==='frz'){a.tint=0x9fd8ff;if(a.sp)a.sp.tint=a.tint}if(map2.hp)map2.hp(1);await wait(map2.wide&&map2.wn>0?90:k==='frz'||k==='stun'?320:180)},
 async cast({t,sk,q,tg,all,self,n,mv}){map2.hp?.(1);mark(t);const a=A(t),r=el('<div class="rh"></div>',pins);r.a=a;r.arena=1;PINS.add(r);posPin(r);if(sk){const e=el(`<div class="skn">${n}</div>`,$('#mid'));setTimeout(()=>e.remove(),1100/SPEED+200);if(!t.foe){if(!StrikeArt.style(t,sk,''))sfx(sndOf(t).skill||'skill',.8);a.flash(0xfff2b0)}}
  await rollFx(q,'',q.k===0?'未命中':q.crt?'暴击':q.all?'完美检定':G.canPartial21(t.m,mv)?'部分生效':'',r);await wait(260);if(a.sui6&&n==='撼山河'){
    map2.hitS=null;map2.col=0xff9952;map2.wide=!!all;map2.wn=tg?.length||1;map2.fk=map2.fk2=null;
    return SuiArt6.start(a,r)
  }const md=a.act(sk?'skill':'attack',1.2);map2.hitS=sndOf(t).hit;map2.col=t.foe?0xff6a5c:0xffe27a;const fk=kdOf(t,sk,all),near=NEARK.has(fk)&&!(t.foe&&all)&&!(sk&&['hsguma','texas'].includes(t.m&&t.m.k)),many=all||mv&&mv.t==='rnd',sp_=!all&&!!tg&&tg.length>1&&!(mv&&mv.t==='rnd');map2.wide=!!all||sp_;map2.wn=map2.wide&&tg?tg.length:0;map2.fk=map2.fk2=null;
  let charge15=null;const style=StrikeArt.style(t,sk,fk);
  if(style){
    map2.hitS=null;
    if(!fastT()){
      const pre=tg?.length&&q.k
        ? near&&!a.back ? Math.min(md.hit,180)+Math.max(20,md.hit-230) : Math.max(30,md.hit-90)
        : md.hit*(self?.8:.7);
      StrikeArt.gather(style,a,tg,pre,sk);
      if(!q.k||self)Snd.swing(style,SPEED,false,t);
    }
  }else sfx(sndOf(t).attack,.8);
  if(tg&&tg.length&&q.k){const T=A(tg[0]);if(near&&!a.back&&T&&t.home&&!!t.foe!==!!tg[0].foe){const M=many&&tg.length>1?mid(tg.map(A)):T;charge15=Formation15.approach(t,M,many&&tg.length>1,Math.min(md.hit,180));await charge15.forward;await wait(Math.max(20,md.hit-230))}else await wait(Math.max(30,md.hit-90));if(fastT()||!T)await wait(60);else await castFx(t,{sk,mv,tg,all,q,n})}else{await wait(self?md.hit*.8:md.hit*.7);if(self&&(q.k||mv&&mv.t==='self')&&!fastT())await castFx(t,{sk,mv,self,q,n})}
  jobs.push(wait(Math.max(110,md.end-md.hit)).then(()=>{PINS.delete(r);r.remove();if(charge15)return charge15.returnIn(190)}))},
 async miss({u}){Snd.effectCue('miss',SPEED);CombatArt.result('miss',A(u),u.foe?1:-1);POP(A(u),'未命中','m');await wait(330);await flush()},
 async hurt({u,d,abs,bl,crit,burn,boom,quick,small,doom,c,by}){
  const a=A(u);
  if(!a)return;
  const K=small?map2.fk2||map2.fk:map2.fk,V=FXV();
  if(V&&quick&&K&&!K.a.dead)await quickFx(K.k,K.a,a,K.c);
  const from=by?.a;
  const direct=K?.style&&(K.targets.has(a)||from===K.a)&&(!from||K.a===from)&&!small;
  const follow=small&&K&&K===map2.fk2&&CombatArt.pal[K.k]&&(!from||from===K.a);
  const layered=V&&!burn&&!boom&&!doom&&(direct||follow);
  a.flash();
  if(!d&&!abs)POP(a,u.s.lotus11?'保命':'抵消','s');
  if(d>0)POP(a,(doom?'死亡印记 ':c&&c.crt&&!quick?'<i class="f-ct">暴击</i>':'')+d,(u.foe?'':'e ')+(burn?'brn ':'')+(crit&&!small?'big':small||burn?'sm':''));
  if(abs){
    POP(a,'屏障 '+abs,'s');
    if(!small&&!quick){
     TrailEffects13.shield(a,u.foe?1:-1,u.sh===0?'break':'block');
     Snd.detail13(u.sh===0?'shatter':'catch',SPEED,map2.wide?.58:.83)
    }
   }
  if(bl)POP(a,'流血','q',16);
  if(layered){
    StrikeArt.hit(K,u,{quick,small,crit,abs,c});
  }else{
    if(!V)burst(a,burn?0xff9a4a:small?0x7fd6ff:u.foe?0xffe27a:0xff6a5c,crit&&!small?13:6,crit&&!small?1.3:.9);
    else if(burn){const p=foot(a);flames(p[0],p[1],p[2]*.75,440,5)}
    else if(boom){const p=bod(a);boomF(p[0],p[1],p[2]*.7)}
    else if(small)impact(a,K?K.at:'int',K?K.c:0x7fd6ff,.5);
    else impact(a,K?K.at:'str',K?K.c:0xffe27a,(K?K.b:1)*(quick?.6:map2.wide?.85:1),crit&&!quick);
    if(burn)Snd.effectCue('burn',SPEED,.83);
    else if(boom)Snd.effectCue('break',SPEED);
    else if(V){
      const kind=by?.foe?kdOf(by,false):by?.m?GEAR[by.m.eq.w].kd:K?.style||'orb';
      Snd.hit(kind,Snd.material(u),c?.crt?2:crit?1:0,SPEED,!!(quick||small),map2.wide,0,u);
      if(abs)Snd.effectCue(u.sh===0?'break':'block',SPEED);
    }
    if(!quick&&!small||crit&&!small)shake(crit?8:3);
    const s=u.foe?1:-1;
    tween(140,v=>{a.sx=s*10*Math.sin(v*Math.PI)},'lin').then(()=>a.sx=0);
  }
  if(V&&bl){stFx(a,'bleed');Snd.effectCue('bleed',SPEED,.65)}
  refresh();
  await wait(quick?95:small||burn?230:map2.wn>1?(map2.wn--,130):300);
  if(!quick&&!small)await flush(1)
 },
 async shield({t,n}){if(!A(t))return;if(n)POP(A(t),'屏障 +'+n,'s');Snd.effectCue('guard',SPEED);A(t).flash(0xbfe6ff);if(n&&FXV()){CombatArt.aid('guard',A(t));dome(A(t),0x9fdcff,560)}refresh();await wait(130)},
 async sp({t,n}){if(A(t))POP(A(t),'技力 '+(n>0?'+':'')+n,'c',-12);if(map2.hp)map2.hp(1);await wait(140)},
 async proc({t,g}){if(!A(t)||!GEAR_[g])return;const c=$('.hero10[data-i="'+t.m.i+'"]');c?.classList.add('hot');setTimeout(()=>c?.classList.remove('hot'),650);await wait(150)},
 async chase({t,f}){POP(A(t),'追击','c');const a=A(t),b=A(f);if(!a||!b)return;const k=GEAR[t.m.eq.w].kd,c=KCOL[k];map2.fk2={k,c,a,at:KAT(k),b:1};if(FXV())await quickFx(k,a,b,c);else await bolt(a,b,0xffe27a,120,4)},
 async echo({t}){POP(A(t),'魔像 ×'+t.echo,'c');sfx('bondUp');A(t).flash(0x9fe4ff);refresh();if(FXV()){const p=foot(A(t));splash(p[0],p[1],p[2]*.9)}await wait(420);await flush()},async echoHit({t}){const a=A(t);POP(a,'魔像','c');a.flash(0x9fe4ff);map2.fk2={k:'tide',c:KCOL.tide,a,at:'int',b:1};const f=map2.fight&&map2.fight.foes.find(f=>f.hp>0),x=t.lf&&t.lf.hp>0?t.lf:f;if(FXV()&&x){const d=Math.sign(A(x).x-a.x)||1;clone(a,{x:a.x+a.dx+d*.95,y:a.y+.25,ms:300});await wait(170);await quickFx('tide',a,A(x),KCOL.tide)}else await wait(130)},
 async beast({t,f}){const a=A(t),b=A(f);if(!a||!b)return;POP(a,'猎兽','c');map2.fk2={k:'beast',c:KCOL.beast,a,at:'str',b:1};if(FXV()){Snd.swing('beast',SPEED,true);await beastFx(a,b)}else await wait(120)},
 async cheer({t,v,small}){for(const o of G.up()){CombatArt.aid('cheer',A(o));POP(A(o),'伤害 +'+v+'%',small?'g sm':'g',small?14:0);if(FXV()){const p=foot(A(o));petals(p[0],p[1]-p[2]*.1,p[2]*.9,0xffb43c,'up',small?420:640,small?3:6)}}if(small){if(map2.hp)map2.hp(1);await wait(150);return}Snd.effectCue('cheer',SPEED);await wait(420);await flush()},
 async calm({n=1,u}){for(const o of u?[u]:G.up()){CombatArt.aid('calm',A(o));POP(A(o),'理智 +'+n,'c',12);if(FXV()){const p=foot(A(o));wave(p[0],p[1],p[2]*.9,0x7fe0ff,420,.09)}}Snd.effectCue('calm',SPEED);refresh();await wait(240)},
 async guard({t}){mark(t);POP(A(t),'戒备','s');refresh();await wait(200)},
 async dodge({u,by,echo}){map2.hp?.(1);const a=A(u);if(FXV()){CombatArt.result('dodge',a,u.foe?-1:1);if(echo){const p=foot(a);splash(p[0],p[1],p[2]*1.1)}else{const q=bod(a);for(const i of [-1,0,1])tracer(q[0]-q[2]*.6,q[1]+i*q[2]*.25,q[0]+q[2]*.6,q[1]+i*q[2]*.25,0xffffff,3,200)}}POP(a,echo?'魔像替身抵挡':by?by.cn+' 幻象偏转':'闪避','c');Snd.effectCue('dodge',SPEED);await tween(130,v=>{a.sx=-16*Math.sin(v*Math.PI)},'lin');a.sx=0;await wait(120)},async parry({u,full}){TrailEffects13.shield(A(u),u.foe?1:-1,full?'guard':'block');Snd.detail13(full?'metal':'catch',SPEED,full?.89:.72);CombatArt.result('block',A(u),u.foe?1:-1);POP(A(u),full?'完全格挡':'格挡','s');Snd.effectCue('block',SPEED,full?1:.82);await wait(full?240:90)},
 async cover({t,o,st}){const a=A(t),b=A(o);POP(a,st?'护卫抵挡':'援护抵挡','s');const cover15=Formation15.move(t,b.x+.55,b.y,150);await cover15.forward;jobs.push(wait(700).then(()=>cover15.returnIn(200)))},
 async back({t,f}){const a=A(t),b=A(f);a.flash(0xbfe6ff);if(b){map2.fk2={k:'shield',c:KCOL.shield,a,at:'vit',b:1};if(FXV()){Snd.swing('shield',SPEED,true);const p=bod(a),q=bod(b);dome(a,0xa9dcff,300);tracer(p[0],p[1],q[0],q[1],0xa9dcff,8,170);await wait(80)}else await bolt(a,b,0xa9dcff,110,4)}},async exec({u,hole}){POP(A(u),hole?'冰封放逐':'处决','e big');if(FXV()){const q=bod(A(u));if(hole)Fx(560,t=>{const R=q[2]*.75*(t<.5?E3(t*2):1-(t-.5)*2);dot_(FxT,q[0],q[1],R+4,0x9d7bff,.9);dot_(FxT,q[0],q[1],R,0x0b0a16);for(let i=0;i<6;i++){const r=i*1.047-t*9;streak(FxT,q[0]+Math.cos(r)*R*2,q[1]+Math.sin(r)*R*2,q[0]+Math.cos(r)*R*1.1,q[1]+Math.sin(r)*R*1.1,7,0xc9b8ff,.9)}});else{slash(q[0],q[1],q[2]*1.25,.7,0xff2a3a);slash(q[0],q[1],q[2]*1.25,-.7,0xff2a3a,{d:-1,at:70})}}Snd.effectCue('exec',SPEED);await wait(140)},
 async revive({u,by,pool,item}){
  const F=map2.fight,a=A(u);
  if(a){
   if(pool||item)Formation15.reset(u);
   a.al=1;a.hide=0;a.idle();a.flash(0xa3ffde)
  }
  // 复苏针不会结束本次出手，不能等到下一回合才校正取景或刷新行动条。
  if((pool||item)&&F&&F===G.B&&F.team.includes(u)&&scene==='arena'){
   restoreBattleView15(F,true);await EV.order({L:G.soon(9)})
  }
  if(pool||item){rec(`${by.cn}用${pool?'医疗支援':'强心复苏针'}救起${u.cn}，生命 ${u.hp}${pool?'，剩余支援 '+G.hope+' 次':''}`);map2.hp?.(1)}
  CombatArt.aid('revive',A(u));POP(A(u),by?by.cn+' 紧急复苏':'免死复苏','g');if(FXV()){const p=foot(A(u));pillar(p[0],p[1],p[2]*3,p[2]*.6,0xfff0b0,640);petals(p[0],p[1],p[2],0xffffff,'feather',760,6)}Snd.effectCue('revive',SPEED);refresh();await wait(460);
  if(F&&F===map2.fight&&F.team.includes(u))restoreBattleView15(F)
 },
 async die({u}){const a=A(u);if(!a)return;
  CombatArt.result('die',a,u.foe?1:-1,Snd.material(u));CombatArt.boss(u,'die');
  Snd.down(u,SPEED);const ms=a.die();if(u.foe&&(u.d.boss||u.d.elite)){shake(16);await wait(420)}refresh();jobs.push(wait(Math.min(ms,800)).then(()=>tween(300,v=>{if(u.foe||u.down)a.al=1-v*(u.foe?1:.62)},'lin')));await wait(200)},
 async drain({u}){POP(A(u),'技力 -1','c');if(map2.hp)map2.hp(1);await wait(160)},
 async charge({u}){CombatArt.boss(u,'charge');mark(u);POP(A(u),'蓄力','e big');Snd.effectCue('charge',SPEED);toast(`${u.cn} 正在蓄力！下回合将发动全体强袭，建议开启“戒备”或施加控制`,1900);A(u).flash(0xff7a7a);if(FXV()){const p=foot(A(u));for(let i=0;i<3;i++)Fx(520,t=>{const R=p[2]*(1.9-1.5*t);ring(FxL,p[0],p[1],R,R*sq(),6*t+1,0xff5a4a,t)},i*130)}A(u).tint=0xffb0a8;if(A(u).sp)A(u).sp.tint=0xffb0a8;await wait(760)},
 async foeHeal({f,u,h}){CombatArt.aid('heal',A(u));mark(f);A(f).act('attack',1.3);POP(A(u),'+'+h,'g');if(FXV()){const p=foot(A(u));petals(p[0],p[1],p[2],0x9df08a,'plus',700,6)}Snd.effectCue('heal',SPEED);refresh();await wait(420)},async foeBuff({f}){mark(f);A(f).act('attack',1.3);for(const o of G.live()){POP(A(o),'攻击 +25%','e sm');if(FXV()){const p=foot(A(o));petals(p[0],p[1],p[2]*.9,0xff5a4a,'up',640,5)}}Snd.effectCue('cheer',SPEED);refresh();await wait(420)},async foeGuard({f,added}){mark(f);for(const [o,n] of added){POP(A(o),'屏障 +'+n,'s');if(FXV())dome(A(o),0xffb09a,560)}Snd.effectCue('guard',SPEED);refresh();await wait(400)},
 async rage({u}){CombatArt.boss(u,'rage');if(FXV()){const p=foot(A(u));for(let i=0;i<3;i++)wave(p[0],p[1],p[2]*4,i===1?0xffffff:0xff4a5a,640,.07,i*110);flames(p[0],p[1],p[2]*1.6,760,9)}shake(18);Snd.effectCue('rage',SPEED);toast(u.d.boss?G.isJY?'园主重新布阵，晦明相转。':'“萨米的意志”被激怒，雪原的眷属赶来助战！':`${u.cn} 进入狂暴阶段，攻击力提升`,2000);await wait(500)},
 async summon({B:F,old,title,transform}){
  if(old){for(const f of old)f.a?.kill();rec(title||'承梁 · '+(old.length===2?'两侧':'一侧')+'再起')}
  Formation15.place(F,!!transform);
  const added=[];
  F.foes.forEach((f,i)=>{if(!f.a){mkFoe(f,i);added.push(f)}});
  await Promise.all(F.foes.map(f=>f.a.ready));hpBars(F);
  const props=added.filter(f=>f.j5?.prop8);
  if(props.length){
   // 原主还在淡出，碎件从同一个位置落下来
   props.forEach((f,i)=>scatter16(f.a,i));POP(props[0].a,title.replace(/^.*?· /,''),'g');
   Snd.effectCue('fall',SPEED);dirty=true
  }
  if(title&&F.final3){
   for(const f of added)if(!StrikeArt.reduce())f.a.start();
   if(transform){Snd.effectCue('boss',SPEED);if(!StrikeArt.reduce())shake(8)}
   if(added.length)POP(added[0].a,title,'g');
   dirty=true
  }
  camTo(arenaLens(F),StrikeArt.reduce()?1:300);await wait(transform?930:400)
 },
 async over({how}){if(scene==='arena')await wait(700);await wait(400);if(G.jy3&&how==='win'&&G.sx.jy.finale.won){result(how);GardenJournal.victory(G);return}if(G.isJY)await talk(ENDS_JIEYUAN[how]||ENDS_JIEYUAN.storm,{end:1,speaker:how==='win'?['见字祠','见字祠','易']:'梁'});else await talk(ENDS[how]||ENDS.storm,{end:1});result(how)}
};
// 碎件落地弹一下，一件接一件
function scatter16(a,i=0){
 if(!a?.sp||StrikeArt.reduce()||fastT())return;
 const hop=(ms,f)=>tween(ms,v=>{if(!a.dead)a.hop=f(v)},'lin');
 a.al=0;a.hop=1.4;
 tween(90*i+1,()=>{},'lin').then(()=>{if(a.dead)return;a.al=1;a.start();return hop(250,v=>1.4*(1-v*v))}).then(()=>hop(200,v=>.24*Math.sin(v*Math.PI))).then(()=>{a.hop=0})
}
function mkFoe(f,i){const q=Formation15.cell(arena,map2.SF[i]);f.a=new Actor(f.d.id,{x:cx(q),y:cy(q),z:hFull(q),face:['jyDragon','jyBody','jySui'].includes(f.k)?1:-1,arena:1,k:f.j5?.prop8?1.12:f.j2?(f.d.boss?1.075:jyPriest2(f.k)||f.k==='jyLiang'?.925:1):f.d.boss&&G.isJY?1.13:f.d.boss?.6:f.d.big?.62:f.d.elite?1.06:1,fly:f.d.fly});if(f.k==='jySui')f.a.sui6=1;f.home=[cx(q),cy(q)]}
const FXV=()=>scene==='arena'&&!fastT(),sndOf=t=>PACK.snd[t.foe?t.d.id:t.m.d.id]||(t.m&&(PACK.snd[OPS[t.m.k].id]||PACK.snd[CAST10[t.m.k].id]))||{};
const flush=async k=>{if(k)return;const j=jobs;jobs=[];await Promise.all(j)};
const mark=u=>{const F=map2.fight;if(!F)return;[...F.team,...F.foes].forEach(x=>{if(x.a&&!x.foe){x.a.ring.visible=x===u;x.a.ring.tint=0xffffff}});if(u.a&&u.a.tint&&!u.s.frz&&!u.ch){u.a.tint=0;if(u.a.sp)u.a.sp.tint=0xffffff}};
/* 敌人头上的打算 */
const itH=u=>{const i=u.it;if(u.hp<=0||!G.B)return '';if(u.s.frz||u.s.stun)return `<span class="it z">无法行动</span>`;if(u.s.conf>0)return `<span class="it z">失去控制</span>`;if(!i)return '';const e=G.est(u),t=i.tg&&!i.tg.down?i.tg:null;if(u.j2){const h=GardenFightUI.intent(u,i,e,t);if(h)return h}return {atk:`<span class="it a">${ico('atk')}${e}${t?av(t.m):''}</span>`,heavy:`<span class="it a h">${ico('atk')}${e}${t?av(t.m):''}</span>`,wide:`<span class="it a">${ico('all')}${e} 全体</span>`,spl:`<span class="it a" title="命中目标及其相邻单位">${ico('all')}${e}${t?av(t.m):''} 溅射</span>`,flee:`<span class="it w">${ico('run')}携赃逃离</span>`,slam:`<span class="it a h">${ico('all')}${e} 强袭</span>`,charge:`<span class="it w">蓄力</span>`,heal:`<span class="it n">治疗</span>`,buff:`<span class="it n">增益</span>`,guard:`<span class="it n">屏障</span>`}[i.k]||''};
function hpBars(F){map2.bars&&map2.bars.forEach(e=>{PINS.delete(e);e.observerJ2?.disconnect();e.remove()});map2.bars=[...F.team,...F.foes].map(u=>{const e=el(`<div class="hb ${u.foe?'e':''}${u.j2?' inGarden2':''}${F.final3?' inFinal3':''}"><div class="ih"></div><b>${u.foe?lvT(u.lv):''}${F.jy?'<strong class="jyPhase15"></strong>':''}<strong class="name15">${u.cn}</strong>${u.foe?'':'<small class="dodgeSlot15"></small>'}${Formation15.label(u,F)?'<i class="index15">'+Formation15.label(u,F)+'</i>':''}</b><span><u></u><s></s><em></em></span><p></p>${u.foe?'<div class="defense9"></div>':''}<div class="sts"></div></div>`,pins);if(!u.foe&&u.m.merc)e.classList.add('f-mc');if(u.a?.sui6)e.classList.add('giant6');e.u=u;e.a=u.a;e.arena=1;
 if(u.foe||u.j2){
   e.tag10={el:e,w:vw<=745||vh<520?92:126,h:88,show:false};
   e.title=u.cn+(Formation15.label(u,F)?' #'+Formation15.label(u,F):'')+(F.garden2&&u.foe?'　'+u.d.tip:'');
   const observer=new ResizeObserver(([entry])=>{
     e.tag10.w=entry.contentRect.width;e.tag10.h=entry.contentRect.height;
     alignEnemyTags10();
   });
   observer.observe(e);e.observerJ2=observer;
 }
 PINS.add(e);e.style.pointerEvents='auto';e.onclick=()=>map2.tgPick&&map2.tgPick(u);return e});
 map2.hp=f=>{if(!f)return;for(const e of map2.bars){const u=e.u,mx=u.foe?u.max:G.maxhp(u.m);if(F.jy){const p=$('.jyPhase15',e);p.textContent=jySide(u.polarity);p.classList.toggle('bright',!!u.polarity)}$('u',e).style.width=Math.max(0,u.hp/mx*100)+'%';$('s',e).style.width=Math.min(100,u.sh/mx*100)+'%';$('span>em',e).textContent=u.hp+(u.sh?' +'+u.sh:'');if(!u.foe){
   if(u.j2&&u.a?.sp)u.a.sp.alpha=u.j2.held?.18:1;
   const tag=dodgeTag15(u.m,u,!!F.jy);
   if(e.dodge15!==tag){e.dodge15=tag;$('.dodgeSlot15',e).innerHTML=tag}
   html24($('p',e),[...Array(Math.max(G.skc(u.m),Math.min(8,u.sp)))].map((_,i)=>`<i class="${i<u.sp?'f':''}"></i>`).join(''));
  }else{const armor=defenseLine9(u);if(e.def9!==armor){e.def9=armor;$('.defense9',e).innerHTML=armor}const h=itH(u);if(e.ih!==h){e.ih=h;$('.ih',e).innerHTML=h}}const guaranteed=u.foe?0:Math.max(0,G.fx(u.m,'understudy')-(u.und||0));const s=(u.j2?GardenFightUI.status(u):'')+Object.keys(ST).filter(k=>u.s[k]>0).map(k=>`<i style="--c:${ST[k].c}"${k==='mark'?' class="f-mk"':''} title="${ST[k].cn}：${ST[k].d}">${k==='mark'?'印 '+u.s[k]:ST[k].cn[0]+(k==='burn'||k==='bleed'?u.s[k]:'')}</i>`).join('')+(guaranteed?`<i style="--c:#ffea75" title="替补演员的必闪独立判定">必闪 ×${guaranteed}</i>`:'')+(u.prot?`<i style="--c:#ffd98a" title="护卫姿态：代替相邻友方承受攻击">护</i>`:'')+(u.evs>0?`<i style="--c:#9fe4ff" title="闪避姿态，已计入闪避率">姿态 +${u.evs}%</i>`:'')+(u.evx?`<i style="--c:#b9c4ff" title="药剂或招式，已计入闪避率">闪避 +${u.evx.v}%</i>`:'')+(u.tnk?`<i style="--c:#bfe6ff" title="受到的伤害 -${u.tnk}%">减 ${u.tnk}%</i>`:'')+(u.up?`<i style="--c:#ff8a7a">攻+</i>`:'')+(u.guard?`<i style="--c:#bfe6ff">戒</i>`:'')+(u.echo?`<i style="--c:#9fe4ff">形${u.echo}</i>`:'')+(!u.foe&&u.bf.length?`<i style="--c:#96e58e">+${u.bf.reduce((a,b)=>a+b.v,0)}%</i>`:'')+(!u.foe&&u.nx>0?`<i style="--c:#ffe27a" title="下一次攻击伤害 +${u.nx}%（单次生效，可与常规增伤叠加）">下击+${u.nx}%</i>`:'');if(e.ss!==s){e.ss=s;$('.sts',e).innerHTML=s}e.classList.toggle('dead',u.foe?u.hp<=0:u.down)}};map2.hp(1)}
async function leave(F){const cv=$('#cut');cv.className='on';await wait(280);map2.bars.forEach(e=>{PINS.delete(e);e.observerJ2?.disconnect();e.remove()});map2.bars=[];map2.hp=null;map2.fight=map2.formation15=null;map2.ordL=[];map2.tg=null;camTo.n=(camTo.n||0)+1;[...F.team,...F.foes].forEach(u=>u.a&&u.a.kill());scene='map';lblD=true;airOf(F.q);Object.assign(cam,map2.cam0);map2.cam0=null;basis();maskD=dirty=true;hud.classList.remove('fight');document.body.classList.remove('fight');hud.ord.innerHTML='';Snd.bgm('map');if(Underground.active&&(F.den||F.j5?.gate?.region==='now'))Underground.openRoom();onCam();cv.className='';refresh();await wait(220)}
/* 结算：看这一路各自出了多少力 */
function result(how){if(!NET&&Archive15.slotFree(G,load()))drop();const got=metaWin(how);Snd.bgm('map');sfx(how==='win'?'settlementTeam':'settlementFail');const T=G.team,best=k=>{const b=[...T].sort((a,b)=>b[k]-a[k])[0];return b[k]>0?b:null},tt=[['dmg','输出核心'],['tank','承伤中坚'],['healed','战地医护'],['kills','破敌先锋']];
 open(el(`<div class="card rs"><h2>${how==='win'?G.jy3&&G.sx.jy.finale.won?'闭园镇抚 · '+JY_DATA3.ends[G.sx.jy.finale.won].name:G.isJY?'闭园镇抚 · 未建尺':'远征完成 · 群山已被越过':how==='lost'?G.on('life')?'远征中止 · 小队全员倒下':'远征中止 · 希望耗尽':G.isJY?'远征中止 · 岁气淤积':'远征中止 · 天灾抵达本舰'}</h2><p>${how==='win'?`第 ${G.day} 天，远征小队全员归来。`:G.isJY?'梁护送小队回到邙山镇。':'无尽的冰原留下了你们的足迹。整顿装备，规划好路线，再出发吧。'}主线推进至第 ${Math.min(G.mq.s+1,G.story.length)}/${G.story.length} 阶段，战斗胜利 ${G.wins} 场，${G.isJY?'镇抚是非境':'肃清祸源'} ${G.den} 处${G.on('scourge')?`，讨伐灾厄 ${G.scg||0} 名`:''}，小队均等 Lv ${G.lv}，剩余${hopeT()} ${G.hope}。</p><p class="mt_">本次远征累计获得 <b>${got} 点学识</b>，难度倍率 ×${G.loreRate27}，包括途中已入账的 ${G.loreTotal27()} 点。回到主界面即可在学识商店兑换。</p><ol>${T.map(m=>`<li class="${isMe(m)&&!ALL?'me':''}">${av(m)}<div><strong>${m.cn}${ALL?'':`（${esc(nickOf(m)||'电脑')}）`}<lv-b>Lv ${m.lv}</lv-b></strong><span>${tt.filter(t=>best(t[0])===m).map(t=>`<i>${t[1]}</i>`).join('')}</span></div><div class="gs"><q class="${gearClass12(GEAR[m.eq.w])}">${gi(m.eq.w)}</q>${m.eq.r.map(g=>`<q class="${gearClass12(GEAR[g])}" title="${GEAR[g].n}">${gi(g)}</q>`).join('')}</div><dl><div><dt>伤害</dt><dd>${m.dmg}</dd></div><div><dt>承伤</dt><dd>${m.tank}</dd></div><div><dt>治疗</dt><dd>${m.healed}</dd></div><div><dt>击倒</dt><dd>${m.kills}</dd></div></dl></li>`).join('')}</ol><div class="bs">${G.jy3&&G.sx.jy.finale.won?'<button class="lv" data-review3>回看结局</button>':''}<button class="go" id="again">返回主界面</button></div></div>`));if($('[data-review3]'))$('[data-review3]').onclick=e=>GardenJournal.show(G.sx.jy.finale.won,G,e.currentTarget);$('#again').onclick=()=>{close();if(NET)NET.over();lobby()}}

function statVal24(d,a,b24=G?.balance24){
 if(b24&&a==='vit'){if(d.sub==='slash')return 74;if(d.sub==='astro')return 72}
 return d[a]
}
function skillCost24(d,b24=G?.balance24){
 return b24&&d.sub==='slash'?3:d.cost
}
// 只在已配装的队员身上预览，选人页仍展示原始技能。取整顺序与 Game.inspire 一致。
function herbalPreview1511(m){
 if(m.d.sub!=='herbal')return null;
 const p=G.fx(m,'cheerp'),flat=G.fx(m,'cheerf'),oil=G.fx(m,'oil');
 if(!p&&!flat&&!oil)return null;
 const up=Math.round(15*(1+p/100)+flat);
 const calc=p||flat?'（基础 15%'+(p?' × '+(1+p/100).toFixed(2):'')+(flat?' + '+flat+'%':'')+'，四舍五入）':'';
 const extra=oil?'。崇圣灯油使'+(G.balance24?'接受治疗的其他队友（含满血）':'实际回复生命的其他队友')+'下次攻击伤害另加 '+oil+'%':'';
 return {up,text:m.d.skd.replace('全队伤害 +15%','全队伤害 +'+up+'%'+calc)+extra}
}
function nextHitText1511(t){
 if(!(t.nx>0))return '';
 const regular=t.bf.reduce((sum,b)=>sum+b.v,0);
 return (regular?'常规增伤 +'+regular+'% 与':'')+'下击 +'+t.nx+'%'+(regular?' 合计 +'+(regular+t.nx)+'%':'')+'，已计入伤害预估'
}
function skillText17(d,fresh=G?.relief17,b24=G?.balance24){
 if(b24){
  if(d.sub==='slash')return '4 格检定。命中至少 1 格时重劈主目标（100% 物理伤害 + 2 层流血），随后每命中 1 格追加 1 刀精准连斩（38% 伤害，主目标倒下自动切至下一敌方）';
  if(d.sub==='rover')return '对敌方全体造成 115% 物理伤害；命中 3 格以上时推迟敌方全体行动，完美检定时使全体晕眩 1 回合';
  if(d.sub==='pyro')return '对敌方全体造成 125% 法术伤害并附加 2 层灼燃，命中至少 3 格时改为 3 层。助燃额外附加 1 层';
  if(d.sub==='astro')return '对敌方全体造成 110% 法术伤害并附加寒冷；命中 3 格以上时冻结攻击最高的敌方（若无法冻结，改为附加脆弱 2 回合并追加 65% 法术冰锥）';
  if(d.sub==='mourn')return '对敌方全体造成 100% 法术伤害并附加虚弱；命中 3 格以上时额外附加脆弱';
 }
 return fresh&&d.cls==='bar'&&d.sub==='cantor'?d.skd+'。每名队员首次回复额外 +5 点生命':d.skd
}
function passiveText24(d,b24=G?.balance24){
 if(b24){
  if(d.sub==='slash')return '物理攻击无视目标 30% 防御；触发完美检定时，本次伤害额外 +20%';
  if(d.sub==='pyro')return '每次施加灼燃时额外附加 1 层；灼燃伤害随自身攻击力成长（每 10 点攻击 +40%）；对灼燃敌方法术伤害 +20%，且灼燃敌方攻击力 -15%';
  if(d.sub==='mourn')return '目标每携带 1 种负面状态，对其造成的伤害 +15%（上限 +45%）';
 }
 return d.psd
}
function traitText24(d,b24=G?.balance24){
 const S=SUBS[d.sub];
 if(b24){
  if(d.sub==='slash')return '单体攻击触发完美检定时，必定对其余敌方造成 35% 顺劈伤害';
  if(d.sub==='rover')return '全队免疫敌方先手突袭惩罚；常驻闪避率 +10%，战斗首回合闪避率额外 +25% 且伤害 +25%；成功闪避攻击时立即反击（55% 伤害）';
  if(d.sub==='astro')return '对寒冷、霜冻、冻结或迟缓目标法术伤害 +25%；主动攻击命中寒冷或冻结的普通敌方时，有 10% 概率直接放逐秒杀';
  if(S.p22)return S.p22;
 }
 return G?.pyro22&&S.p22||S.p[1]
}
function classText17(d,fresh=G?.relief17,b24=G?.balance24){
 if(b24&&d.cls==='war')return '最大生命 +18%，防御 +3；每场战斗首次生命低于 50% 时获得 15% 最大生命屏障与 1 点技力；任意敌方倒下时回复 5% 最大生命，亲手击倒时改为回复 10%';
 return CLS[d.cls].t+(fresh&&d.cls==='bar'?'。直接治疗招式和群体诊疗对每名目标额外回复 5 点生命':'')
}

