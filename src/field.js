/* 大地图共享帐篷。地标只读规则状态，存档、读档、联机追帧都能重建，镜头不参与计时。 */
const fieldMarkers=new Map();
const fieldTime=t=>'剩余 '+G.tentRounds(t)+' 轮';
// 操作面板可随道具展开。只在布局变化时读取尺寸，拖动地图时只做坐标投影。
let fieldBounds=null,fieldPanel=null,fieldLayout=0;
if(typeof ResizeObserver==='function'){
 const resize=new ResizeObserver(()=>{fieldLayout++});
 resize.observe(bar);
}
function fieldPins(moved){
 const active=scene==='map'&&G&&G.tents&&hud.classList.contains('live')&&!box.classList.contains('lobby');
 const list=active?G.tents:[];
 if(!list.length&&!fieldMarkers.size)return;
 for(const [t,b] of fieldMarkers){
  if(!list.includes(t)||!G.tentLeft(t)){b.remove();fieldMarkers.delete(t)}
 }
 if(!list.length)return;
 if(fieldPanel!==bar.firstChild||fieldBounds?.layout!==fieldLayout||
    fieldBounds?.w!==vw||fieldBounds?.h!==vh){
  fieldPanel=bar.firstChild;
  const r=bar.getBoundingClientRect();
  fieldBounds={x:r.x,right:r.right,top:vh-r.height-20,layout:fieldLayout,w:vw,h:vh};
 }
 for(const t of list){
  const q=G.map.cells[t.cell];
  if(!q||!q.seen||!G.tentLeft(t))continue;
  let b=fieldMarkers.get(t);
  if(!b){
   // 标牌使用同一模型的缓存缩略图，角色站在帐门前时仍能认出帐篷。
   const image=m3('fieldTent',104,104);
   b=el('<button type="button" class="field-pin"><img alt="" src="'+image+'">'+
    '<span><strong>野战帐篷</strong><b></b></span></button>',pins);
   fieldMarkers.set(t,b);
   b.onclick=()=>{
    if(!G||G.tentAt(q.i)!==t||!G.cur||box.className||map2.ride)return;
    if(map2.ping){map2.ping=0;markAt(q);return}
    tipE.className='';
    if(map2.plan&&q.i===G.cur.cell){
     sfx('click');
     map2.plan({act:'enterTent'});
    }else if(map2.pick&&cam.k>=11&&reachS&&reachS.has(q.i)){
     map2.pick(q,false);
    }else if(map2.pick&&q.i===G.cur.cell&&$('#bar [data-k="enterTent"]')){
     map2.pick(q,false);
    }else{
     const c=homeAt(q);
     camTo(c,360);
     toast('野战帐篷 · '+fieldTime(t)+'，同格可休整或冥想',1600);
    }
   };
  }
  const left=G.tentLeft(t);
  const compact=cam.k<22||cam.k<68&&list.some(other=>
   t!==other&&hexd(q,G.map.cells[other.cell])===1);
  if(b.lastLeft!==left||b.compact!==compact){
   b.lastLeft=left;
   b.compact=compact;
   b.classList.toggle('far',compact);
   b.classList.toggle('last',left<=3);
   $('b',b).textContent=compact?G.tentRounds(t):fieldTime(t);
   b.title='野战帐篷 · 剩余 '+left+' 个角色回合';
   b.setAttribute('aria-label',b.title);
  }
  // 贴在本格下边缘，避开同格的地名。横屏下方有面板时改为上方的紧凑标牌。
  const tight=vh<=520&&vw>vh;
  const name=!!q.pin&&!(q.pin.lo&&cam.k<25);
  if(moved||!b.placed||b.hasName!==name||b.bounds!==fieldBounds||b.size!==compact){
   const [x,y,s]=pr(cx(q),cy(q),hFull(q));
   const bottom=y+(name ? .62*s+25 : .56*s+6);
   const blocked=fieldPanel&&x>fieldBounds.x-60&&x<fieldBounds.right+60&&bottom+46>fieldBounds.top;
   const above=compact||tight||blocked||bottom+48>vh;
   const y1=above?y-(compact?17:Math.max(26,.87*s)):bottom;
   b.style.transform='translate('+x.toFixed(1)+'px,'+y1.toFixed(1)+'px) translate(-50%,'+
    (above?'-100%':'0')+')';
   b.classList.toggle('upper',above);
   b.placed=true;b.hasName=name;b.bounds=fieldBounds;b.size=compact;
   b.hidden=x< -80||x>vw+80||y1< -56||y1>vh+50;
  }
 }
}

/* 单人、联机操作者和旁观者沿用同一个地块窗口。 */
function fieldWindow({m,tent},resolve){
 const left=G.tentLeft(tent),gain=G.restGain(m);
 const w=win_({m,k:'fieldTent',c:RINGC.heal,t:'野战帐篷',
  tag:fieldTime(tent)+' · '+left+' 个角色回合',
  d:'同格队员可反复入帐，抵御严寒与坍缩侵蚀。休整或冥想将结束本人回合。'});
 w.h.classList.add('field-room');
 const sn=G.st(m,'san');
 const stat=(k,n,v,u)=>'<span>'+ico(k)+n+' <b>'+v+'</b> / '+u+'</span>';
 el('<div class="field-vitals">'+stat('heal','生命',m.hp,G.maxhp(m))+stat('tonic','理智',m.san,sn)+'</div>',w.op);
 const actions=el('<div class="field-actions"></div>',w.op);
 const choose=what=>{
  if(!resolve||w.locked)return;
  w.locked=true;
  $$('button',w.h).forEach(b=>b.disabled=true);
  sfx(what==='leave'?'click':'confirm',.6);
  resolve(what);
 };
 const act=(value,name,icon,desc,enabled)=>{
  const row=el('<button type="button" data-field="'+value+'">'+ico(icon)+
   '<b>'+name+'</b><span>'+desc+'</span></button>',actions);
  row.disabled=!resolve||!enabled;
  row.onclick=()=>choose(value);
 };
 const effect=[];
 if(gain.heal)effect.push('生命 +'+gain.heal);
 if(gain.focus)effect.push('理智 +'+gain.focus);
 if(gain.frost)effect.push('解除冻伤');
 act('rest','休整','bed',effect.join('、')||'生命与理智已满',effect.length);
 act('meditate','冥想','rest',gain.full?'理智 +'+gain.full+'，至多 2 点':'理智已满',gain.full);
 if(resolve){
  const leave=el('<button class="lv" type="button" data-field="leave">离开</button>',w.op);
  leave.onclick=()=>choose('leave');
  const p=NET?.prep28,me=G.team[ME];
  if(p&&G.inPrep28(p,me)){
   const bag=el('<button type="button" class="lv" data-fieldbag28>行囊用药</button>');
   leave.before(bag);
   bag.onclick=()=>{if(!w.locked&&NET?.prep28===p)gearBox(me,'pk')};
   w.h.resume23=()=>{if(!w.locked&&NET?.prep28===p)fieldWindow({m,tent},resolve)}
  }
 }
 return w;
}
ASK.tent=d=>{
 if(d.pitched&&!NET)save();
 return new Promise(r=>fieldWindow(d,r));
};
EV.pitchTent=async({m})=>{
 tip.q=null;
 tipE.className='';
 sync();
 if(!G.q(m).x)await settle(170);
 fieldPins(true);
 sfx('bondUp',.6);
 rec(m.cn+'在'+where(m)+'搭建了野战帐篷。');
};
EV.tentRest=async({m,action,hp,san,frost})=>{
 const name=action==='rest'?'休整':'冥想';
 const gains=[hp?'生命 +'+hp:'',san?'理智 +'+san:'',frost?'解除冻伤':''].filter(Boolean);
 sfx(action==='rest'?'heal':'pick',.8);
 popM(m,name,'g');
 refresh();
 toast(m.cn+' · '+name+(gains.length?'　'+gains.join('、'):''));
 await wait(850);
};
