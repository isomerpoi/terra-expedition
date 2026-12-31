/* 联机：每台电脑各自跑同一局，只交换“谁选了什么”。连接在 link.js，规则在 sim.js，这里管等人、掉线回来、房间里说话 */
const VER=BUILD+'-'+LANDH,RK='terra-expedition-room-armory9',NK='terra-expedition-nick',ls_={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const SRV=(()=>{const q=new URLSearchParams(location.search).get('party');if(q&&/^https?:\/\/[\w.:-]+(\/[\w./-]*)?$/.test(q))return q;if(/^https?:$/.test(location.protocol))return new URL(PARTY,location.href).href;return 'http://127.0.0.1:47630/'})();
/* 六人服务使用原房间协议。I 是原两台房间服务均不生成的前缀。 */
const SIX29=new URL('../api6/',SRV).href;
const isSix29=code=>/^I[2-9A-Z]{4}$/.test(code||'');

const WAITT={jyFloor6:'正在选择禁区行动',jyFutureL:'正在听柳儿解说通宝',jyDeskL:'正在伥物房试用仪具',jyEchoL:'正在请榆蝶寻路',jyCast5:'正在挑选通宝投钱',jyTake5:'正在换取通宝',jyImprove5:'正在筹谋钱盒',jyChoice:'正在选择界园行动',trapPass:'正在穿越机关',purse:'正在分配源石锭',mimicChoice:'正在决定是否迎战宝箱怪',plan:'正在部署行动',dest:'正在选定行军路线',meet:'正在评估接战策略',den:'正在侦察祸源据点',denNext:'正在整备据点推进',room:'正在抉择房间策略',combat:'正在下达战斗指令',chest:'正在开启宝箱',event:'正在抉择事件选项',tent:'正在野战帐篷内整备',altar:'正在检视圣所',loot:'正在分配战利品',pick3:'正在择取装备',talent:'正在选择进阶天赋',town:'正在城镇内整备',mourn:'正在决定是否救起队友',haunt:'正在评估灾厄首领',cult:'正在尝试取下密文板',device:'正在处置密文板',hero:'正在瞻仰英雄雕像',ball:'正在检视热气球',fair:'正在观看猩红剧团的演出',trial:'正在考虑是否继续返场',relay:'正在进行接力检定'},LIMT={jyFloor6:145,jyCast5:150,jyTake5:120,jyImprove5:120,trapPass:40,plan:150,town:180,combat:80,dest:75,loot:75,fair:90},OWNW=['chest','event','altar','haunt','cult','hero','ball','fair'];
const PHR=['向我靠拢','原地待命','集火此目标','优先前往补给','注意警戒区伏击','生命垂危，请求支援','请求医疗补给','物资划转给你','速撤离天灾云域','集结讨伐首领','收到，致谢','操作失误，抱歉'];
class Party{
 constructor(k){this.k=k;this.fast=false;this.cbs=[];k.on={room:d=>this.onRoom(d),log:()=>{
   const a=this.k.log;
   for(let i=this.readChat||0;i<a.length;i++){
    const e=a[i];
    if(e.op?.t==='chat'&&this.play)receiveLine(e.by,e.op.text,this.fast||a.length-i>5)
   }
   this.readChat=a.length
  },say:d=>this.onSay(d),wait:d=>this.onWait(d),down:()=>{Pause17.down(this);this.bar()},gone:d=>this.gone(d.why),bad:()=>this.replay()}}
 /* 开场会清空聊天栏：重连、对账重算之后把已经读过的聊天补回来，不提醒 */
 chatBack(){for(const e of this.k.log.slice(0,this.readChat||0))if(e.op?.t==='chat')receiveLine(e.by,e.op.text,true)}
 get room(){return this.k.room} get seat(){return this.k.seat} get me(){return this.room&&this.room.seats[this.seat]} get host(){return this.room&&this.room.host===this.seat} get play(){return !!this.cfg}
 nick(i){const s=this.room&&this.room.seats[i];return s?s.nick:'电脑'}
 enter(o){this.origin27=o.origin27??VER;this.k.enter(o);ls_.set(RK,JSON.stringify({code:o.code,token:o.token,seat:o.seat,srv:this.k.base,ver:this.origin27,t:Date.now()}))}
 /* 这个房间是不是用现在这一版页面开的（加入时版本必须一致）。不是的话，队友可能还停在旧页面上，不能启用新规矩 */
 get fresh16(){try{const o=JSON.parse(ls_.get(RK));return !!o&&o.code===this.room?.code&&o.ver===VER}catch(e){return false}}
 onRoom(d){const old=this.old;this.old=d;if(d.state==='play'&&!this.cfg&&d.cfg){this.cfg=d.cfg;drop_();begin_net(this,d.cfg);Save16.hold(this);return}if(this.play)Save16.hold(this,old);if(!this.play){if(this.paint)this.paint();return}if(old&&old.seats)d.seats.forEach((s,i)=>{const o=old.seats[i];if(!s||!o||i===this.seat)return;if(o.left!==s.left)toast(s.left?`${esc(s.nick)} 已离队，由 AI 接管行动`:`${esc(s.nick)} 已重返小队`,1700);else if(o.on!==s.on&&!s.left)toast(s.on?`${esc(s.nick)} 已重新连接`:`${esc(s.nick)} 连接中断`,1500);if(o.on&&!s.on)sfx('disconnect',.7);if(!o.on&&s.on)sfx('joinRoom',.7)});this.bar();if(G)cards();if(this.panel)this.panel()}
 gone(why){Save16.drop(this.k.code);Save16.gone();ls_.set(RK,null);const was=this.play;this.k.close();NET=null;netBar('');toast(why||'联机小队已解散',2600);if(!was||!G||G.over)lobby();else{/* 房间解散后仍可继续或退出。 */hud.classList.remove('net');rmb.textContent='退出';rmb.onclick=soloExit9;G.team.forEach(m=>{if(m.i!==ME)m.human=false});G.bots17=[];const a=this.cur;if(a)a()}}
 leave(){this.k.send('leave',{},1);Save16.drop(this.k.code);Save16.gone();ls_.set(RK,null);this.k.close();NET=null;netBar('')}
 over(){if(this.seat>=0)this.k.send('over',{},1);Save16.drop(this.k.code);Save16.gone();ls_.set(RK,null);this.k.close();NET=null;netBar('')}
 /* 随手的操作：发给服务器排队，轮到了大家一起执行 */
 op(o,f){const id=++this.oid||(this.oid=1);this.cbs.push([id,f]);if(this.cbs.length>30)this.cbs.shift();this.k.send('op',{o:{...o,id}}).then(r=>{if(r?.err){const j=this.cbs.findIndex(c=>c[0]===id);if(j>=0)this.cbs.splice(j,1)[0][1]?.(false);toast(esc(r.err),1400)}});if(!this.live&&!this.fast)toast('指令已就绪，待当前演出结束后执行',900)}
 async apply(e,prep){
  if(e.op?.t==='chat')return;
  const g=G,med=e.op?.t==='med28',v=med?await g.usePrep28(prep,e.op,e.by):g.op(e.op,e.by);
  if(this.fast||G!==g||NET!==this)return;
  if(med&&v){
   const m=g.team[e.by],msg=m.cn+' 使用了'+ITEMS[e.op.k].n;
   sfx('heal',.7);rec(msg);toast(msg,1350);refresh();
   if(GB)drawGear();
   else if(this.live&&this.prep28===prep&&box.className==='on')box.firstChild?.resume23?.()
  }
  if(e.by===this.seat){const i=this.cbs.findIndex(c=>c[0]===e.op.id);if(i>=0){const f=this.cbs.splice(i,1)[0][1];f&&f(v)}}else{if(v&&['pay','hand','gift'].includes(e.op.t)&&e.op.to===ME)toast(e.op.t==='pay'?`${esc(g.bot17(g.team[e.op.m])?g.team[e.op.m].cn:this.nick(e.by))} 向你划转了源石锭`:`${esc(g.bot17(g.team[e.op.m])?g.team[e.op.m].cn:this.nick(e.by))} 向你转交了 ${GEAR[e.op.g]?.n||ITEMS[e.op.k]?.n||'物资'}`,1500);cards();if(GB)drawGear();else if(TP)drawTown()}if(map2.redraw&&!box.className&&['hand','pay'].includes(e.op.t))map2.redraw()}
 /* 规则引擎要人拿主意：自己的弹界面，别人的等着 */
 async ask(what,d){const m=d.m,g=G,driver=g.driver17(m),mine_=driver===this.seat,k=this.k,A_={live:null,got:0,observer:null};
  const prep=g.prepWindow28(what,d,k.n);
  this.fast=k.back()>2||this.fast&&k.has(k.n);
  const e=await Promise.race([k.ask({seat:driver,h:g.hash(),t:LIMT[what]||60,op:e=>this.apply(e,prep),live:async(send,n)=>{if(this.stale||this.fast){this.fast=false;const p=this.reb=rebuild(g).catch(e=>console.error(e)).then(()=>{this.stale=false;if(this.reb===p)this.reb=null});await p}if(G!==g||A_.got)return;this.live=n+1;A_.live=1;this.prep28=prep;this.bar({m,what,n,driver});
   if(prep&&GB&&g.inPrep28(prep,g.team[this.seat])){GB.prep28=prep;drawGear()}
   if(!mine_){if(g.jy6&&what==='jyFloor6')A_.observer=FloorUI6.watch(d);else if(g.jyL)A_.observer=LiuLive.watch(what,d);if(what==='relay')relW(d);else if(!A_.observer)Watch16.start(what,d,n,driver);return}Watch16.left();const v=await ASK[what](d);if(this.stop17)await this.stop17.wait;if(G!==g||NET!==this||A_.got)return;this.live=0;this.bar(null);send(v)}}),new Promise(r=>this.cur=()=>r({by:-2,v:{auto:1}}))]);
  /* 重连后重新摆场面要一两秒，队友可能在这当口已经出手：等摆好再往下演，不然人还没站好就报错卡住 */
  A_.got=1;if(!mine_)Watch16.end(e.v);if(A_.observer&&box.contains(A_.observer))close();if(this.reb)await this.reb;if(G!==g)return new Promise(()=>{});this.live=0;this.bar(null);
  if(prep&&this.prep28===prep){
   this.prep28=null;
   if(GB?.prep28===prep){const h=GB.h;GB=null;if(box.firstChild===h)close()}
  }
  if(e.by<0&&mine_&&A_.live){wipe(what);if(e.by===-1)toast('决策超时，本回合已由 AI 代为执行',1800)}return e.v}
 /* 演出要不要跳过：落后太多，或者正在补课 */
 skip(){if(!this.fast&&this.k.back()>3)this.fast=true;if(this.fast)this.stale=true;return this.fast}
 /* 和别人对不上：从头按流水账重新算一遍 */
 replay(){if(this.redo>1){if(this.redo===2)toast('本地状态与主机存在偏差，请尝试刷新页面同步',3000);this.redo=3;return}this.redo=(this.redo||0)+1;this.k.ptr=0;this.k.n=0;this.fast=true;this.stale=true;begin_net(this,this.cfg)}
 onWait(d){this.wt={n:d.n,seat:d.seat,end:performance.now()+d.left*1000};this.bar()}
 onSay({by,i,c}){if(Pause17.hear(this,by,i,c))return;const s=this.room&&this.room.seats[by];if(!s)return;if(i===Emote16.SAYI){Emote16.hear(by,c);return}if(i===Watch16.SAYI){Watch16.hear(by,c);return}if(c!=null){receivePing(by,c,i);return}const t=G?.isJY&&i===8?'速撤离岁气祸乱区':PHR[i];if(!t)return;sfx('emote',.7);if(!this.play||!G)return;receiveLine(by,t,'cue');const m=G.team[by],a=map2.act&&map2.act[by];rec(`${s.nick}：${t}`);if(scene==='map'&&a&&a.c.visible)say(m,esc(t));toast(`<b>${esc(s.nick)}</b>：${t}${c!=null&&G.map.cells[c]?'':''}`,1500)}
 bar(o){if(o!==undefined)this.w=o;const w=this.w,off=!this.k.up;if(off&&this.play){netBar(`<i class="n-dt"></i><b>通讯链路断开，正在尝试重连……</b>`,'bad');return}if(!w){netBar('');return}const mine_=w.driver===this.seat,s=this.room&&this.room.seats[w.driver];netBar(mine_?'':`${av(w.m)}<b>${esc(this.nick(w.driver))}${w.driver!==w.m.i?' · '+esc(w.m.cn):''}</b><span>${s&&!s.on&&!s.left?'连接中断，等待重连':G?.isJY&&w.what==='den'?'正在集结进入是非境':G?.isJY&&w.what==='denNext'?'正在选择是非境路线':WAITT[w.what]||'正在决策'}</span><em></em>`,mine_?'':'on',w);
  const p=this.prep28,m=G?.team[this.seat];
  if(!mine_&&this.live&&p&&G.inPrep28(p,m)){
   const b=el('<button type="button" data-prep28>行囊用药</button>',nbar);
   b.onclick=()=>{if(this.prep28!==p||!this.live||box.className||!G.inPrep28(p,m))return;gearBox(m,'pk')}
  }
  if(!mine_&&this.live)Watch16.button();
 }
}
/* 底下那一条：在等谁、还剩多久 */
const nbar=$('#nbar');let nbT=0;function netBar(h,c='on'){nbar.className=h?c:'';nbar.innerHTML=h;}
setInterval(()=>{if(!NET||!NET.play)return;const t=NET.wt,w=NET.w,l=t&&w&&t.n===w.n&&!NET.room?.hold?Math.max(0,Math.ceil((t.end-performance.now())/1000)):null;const e=$('em',nbar);if(w&&w.driver===NET.seat){if(l!=null&&l<=25)netBar(`<b>请下达行动指令</b><em>${l}</em>`,'on me');else if(nbar.classList.contains('me'))netBar('')}else if(e)e.textContent=l==null?'':l>59?`${l/60|0}:${String(l%60).padStart(2,'0')}`:l+' 秒'},500);
/* 把还开着的界面都收掉（电脑替自己选了，或者要重新摆场面） */
function wipe(what){if(G?.jy6)FloorUI6.drop();talkEnd();const loot=what==='loot';if(map2.ride){const x=$('.x',$('#side'));if(x)x.onclick()}map2.plan=map2.redraw=map2.rg=map2.pick=map2.hov=map2.tgPick=map2.key=map2.bag11=map2.use12=map2.ride=null;rideHi=null;$('#side').className='';reachS=pathS=selQ=null;GB=null;if(TP){TP=null;document.body.classList.remove('town')}clearTargets();if(loot){if(LT)$$('button',LT.h).forEach(b=>b.disabled=true)}else if(!OWNW.includes(what)&&what!=='relay'){WN=LT=null;close()}else if(WN)$$('.op button,[data-skip-event]',WN.h).forEach(b=>b.disabled=true);setBar();tipE.className='';dirty=lblD=true}
/* 照着引擎里现在的局面把画面重新摆好 */
async function rebuild(g){jobs=[];wipe('all');box.className='';box.innerHTML='';for(const e of [...PINS])if(!e.q){PINS.delete(e);e.remove()}if(map2.fight)for(const u of [...map2.fight.team,...map2.fight.foes])if(u.a){u.a.kill();u.a=null}map2.bars=[];map2.hp=null;map2.fight=map2.formation15=null;map2.ordL=[];map2.cam0=null;camTo.n=(camTo.n||0)+1;hud.classList.remove('fight');document.body.classList.remove('fight');hud.ord.innerHTML='';scene='map';boatAt=null;rideFx=null;const C=g.map.cells;C.forEach(unpin);for(const i of g.map.dens)if(!C[i].x){C[i].x0=null;C[i].dec=null}for(const q of C)if(q.seen)q.vis=1;GROW.clear();maskD=dirty=lblD=true;day=dayTo=g.half?0:1;for(const a of map2.act)a.hide=0;await settle(10);const q=C[(g.cur||g.team[ME]).cell];Object.assign(cam,homeAt(q));basis();sync();repin();cards();airOf(q);Snd.bgm('map');map2.act.forEach((a,i)=>a.ring.visible=g.cur&&g.cur.i===i);Underground.recover();if(g.B){await EV.battle({B:g.B,re:1});for(const f of g.B.foes)if(f.hp<=0)f.a.al=0;for(const t of g.B.team)if(t.down)t.a.al=.38;RLW=null;if(g.B.reward10)map2.ordL=[];else await EV.order({L:g.soon(9)})}onCam(true)}
/* 开一局联机 */
function begin_net(P,c){NET=P;ME=P.seat;P.stale=P.fast=P.k.back()>2;if(!P.stale)sfx('start');begin(c.seed,null,{team:c.team,looks:c.looks,hum:c.hum,host:P.room.host,hard:c.hard,un:c.un,off:c.off});$('#rmb').style.display=''}
const drop_=()=>{};
/* 房间按钮：谁在、说句话、在地图上指个地方、离开 */
const rmb=$('#rmb');rmb.onclick=()=>{if(!NET||!NET.play||box.className&&!$('.n-rm',box))return;sfx('click');if($('.n-rm',box)){close();return}const P=NET,h=el(`<div class="card n-rm"><header><h3>战术小队 · ${P.room.code}</h3><button class="x" aria-label="关闭">×</button></header><div class="n-ls"></div>${Pause17.enabled(P)?'<button type="button" class="rest16" data-vote17><span>投票暂停</span><small></small></button>':''}${Save16.can(P)?`<button type="button" class="rest16" data-rest><span></span><small></small></button>`:''}<h4>快捷战术通讯</h4><div class="n-ph">${PHR.map((t,i)=>G?.isJY&&i===8?`<button data-p="8">速撤离岁气祸乱区</button>`:`<button data-p="${i}">${t}</button>`).join('')}</div><div class="bs"><button class="lv" data-q>退出小队</button><button class="go" data-m>${ico('eye')}标记沙盘坐标</button></div></div>`);
 P.panel=()=>{if(!h.isConnected){P.panel=null;return}const w16=$('[data-rest]',h);Pause17.menu(P,h);if(w16){w16.disabled=Pause17.active(P);const [a,b]=Save16.label(P);$('span',w16).textContent=a;$('small',w16).innerHTML=b}$('.n-ls',h).innerHTML=G.team.map(m=>{const s=P.room.seats[m.i];return `<div>${av(m)}<span><b>${s?esc(s.nick):'电脑'}${m.i===ME?'（你）':''}</b><small>${m.cn} · ${m.d.job}</small></span><em class="${!s?'':s.left?'off':s.on?'on':'off'}">${!s?m.human?'房主指挥':'AI 协战':s.left?'已离队（AI 托管）':s.on?'在线':'离线'}</em></div>`}).join('')};$('.x',h).onclick=()=>{sfx('click');close()};$$('[data-p]',h).forEach(b=>b.onclick=()=>{P.k.send('say',{i:+b.dataset.p},0);close()});$('[data-m]',h).onclick=()=>{close();map2.ping=1;toast('请点选要标记的地块',1500)};const rs=$('[data-rest]',h);if(rs)rs.onclick=async()=>{sfx('click');rs.disabled=true;if(await Save16.save(P))close();else rs.disabled=false};let sure=0;$('[data-q]',h).onclick=e=>{if(!sure){sure=1;e.currentTarget.textContent='再点一次：放弃这一局，不能再回来';return}close();P.leave();lobby()};open(h,1);P.panel()};

// 联机保留小队面板，另外提供常驻的退出入口。离队必须在说明后另点确认。
const exit17=el('<button type="button" id="exit17" title="退出小队">退出</button>',$('#tools'));
exit17.onclick=()=>{
 const P=NET;
 if(!P?.play||!hud.classList.contains('live')||box.className||P.room?.hold)return;
 sfx('click');Emote16.close();
 if(panel7.className==='full')chatView(home7());
 const rest=Save16.can(P),h=el(`<div class="card n-bx exit17" role="dialog" aria-label="退出小队">
  <header><h3>要离开这次远征吗？</h3><button class="x" aria-label="取消">×</button></header>
  <p class="hint">退出小队后，电脑会接替你。你将无法再回到这一局。</p>
  ${rest?'<p class="hint">想下次接着玩，请选「存档休息」。小队同意后会一起暂停，进度保留 14 天。</p>':''}
  <div class="bs"><button type="button" class="lv" data-leave17>确认退出小队</button>${rest?'<button type="button" class="go" data-pause17></button>':'<button class="go" data-stay17>继续远征</button>'}</div>
 </div>`);
 const active=()=>NET===P&&h.isConnected&&box.classList.contains('on')&&!P.room?.hold;
 $('.x',h).onclick=close;
 $('[data-leave17]',h).onclick=()=>{if(!active())return;close();P.leave();lobby()};
 if(rest){
  const button=$('[data-pause17]',h),paint=()=>{if(!h.isConnected){P.panel=null;return}button.textContent=Save16.label(P)[0];button.disabled=Pause17.active(P)};
  button.onclick=async()=>{if(!active())return;button.disabled=true;const ok=await Save16.save(P);if(ok&&h.isConnected)close();else button.disabled=false};
  P.panel=paint
 }else $('[data-stay17]',h).onclick=close;
 open(h,1);if(rest)P.panel();$('.x',h).focus({preventScroll:true})
};
