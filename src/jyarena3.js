/* 决战中的战况与破阵选择。挂在当前行动栏，跟随原战斗询问销毁，不持有局内状态。 */
const GardenFinalUI=(()=>{
 function board(F,t){
  const z=F.final3,j=jyNet3(F),ids=F.team.map((o,i)=>i);
  return `<div class="jyGo3" style="--n:${ids.length}" aria-label="棋盘，晦在上，明在下">
   <b class="jrCol3">列</b>${ids.map(i=>'<b class="jrCol3 '+(F.team[i]===t?'jrNow3':'')+'">'+(i+1)+'</b>').join('')}
   ${[0,1].map(r=>'<b>'+jySide(r)+'</b>'+ids.map(c=>{
    const stone=z.eyes.includes(jyPoint3(c,r)),alarm=stone&&(j.sealed.includes(c)||j.lines.includes(r)),can=stone&&F.team[c]===t&&!t.jyFlipped&&r!==t.polarity;
    return '<i class="'+(alarm?'jrAlarm3 ':'')+(can?'jrFlip3':'')+'" title="第'+(c+1)+'列 · '+jySide(r)+(can?'，转相可提子':'')+'">'+(stone?'●':'·')+'</i>'
   }).join('')).join('')}
  </div>`
 }
 function hint(F,t){
  const z=F.final3,id=z.id;
  if(id===1){
   const v=F.jy,b=v.beam;
   return [b===null?'相合 · '+jySide(v.owner):'承梁 · '+jySide(b),'合击 '+v.pair+' / 6',
    b===null?'转至园主异相可增伤。合击前攻击两侧的梁。':'用'+jySide(b)+'相命中园主，破承梁、清空合击。每次行动可转相一次。',b!=null&&b!==t.polarity]
  }
  if(id===2){
   const lock=t.j3.lock;
   return [z.charge?'撼山河 · 三连震':'不寐 · 封印',lock?'封印 '+lock+' 次':z.phase===2?'强不寐已至':'半血再封',
     z.charge?'全队将承受三次物理震击。戒备减伤，或用屏障护住队友。':'密集站位将被压制。技能封印期间仍可普攻、用药或戒备。',!!z.charge]
  }
  if(id===3){
   const j=jyNet3(F),col=jyColumn3(F,t),can=!t.jyFlipped&&z.eyes.includes(jyPoint3(col,t.polarity^1));
   return [j.all?'征 · 全局':j.danger?'失气 · 第'+j.sealed.map(n=>n+1).join('、')+'列':z.phase===2?(G?.jyT&&!z.again?'再起 · 破局':'再起 · 棋尽'):'落 · 布子',
     '减伤 '+20*Math.min(4,z.eyes.length)+'%',(can?'转相免费提一子。':'命中提本列一子。')+(z.phase===2?(G?.jyT&&!z.again?'清空棋盘可破局，再清一次即胜。':'清空棋盘即胜。'):'破阵眼清除整列。'),j.danger]
  }
  if(id===4){
   const r=F.garden2,angry=F.foes.some(f=>f.hp>0&&f.j3.rage);
   return [r.hp?'古雕伥 · '+r.hp+' / '+r.max:angry?'激怒 · 攻势加剧':z.charge?'自化 · 蓄力':'尚同 · 并济',
     r.hp?'远程 −75%':t.j3.bless?'增伤 '+t.j3.bless+' 次':angry?'攻速 +20%':'庇护已破',
     r.hp?'近战击破古雕伥，破无为。全队获屏障，后两次行动增伤 20%。':angry?'另一只巨兽已激怒，攻击提高 25%。':'注意邻位溅射。两兽中任一倒下，另一方会激怒。',!!r.hp||angry]
  }
  const n=jyBodies3(F),fire=F.foes.filter(f=>f.hp>0&&f.k==='jyFire').length;
  return z.phase===1?[n?'描躯 · 强制护持':'暴武 · 化解','宿傲 ×'+z.chain,
    n?'斩断身形才能攻击朔壳。宿傲会增加敛傲追击的目标。':'正面攻击有一半概率被化解。先戒备再出手可避开暴武。',!!n]:
   ['妄躯 · 身形 ×'+n,fire?'愠怒 ×'+fire:'宿怒 ×'+z.heat,(n?'减伤 '+Math.round((1-.5**n)*100)+'%。':'已无身形。')+(fire?'先熄神火，避免群伤。':'斩断身形可延后妄躯的行动。'),!!fire]
 }
 function draw(row,F,t){
  const z=F.final3,root=row.closest('.command10'),d=JY_DATA3.ends[z.id];
  const [title,tag,desc,warn]=hint(F,t);
  let pane=$('.jyOrder3',root);
  if(!pane)pane=el('<button type="button" class="jyOrder3"></button>',root);
  pane.dataset.route3=z.id;pane.classList.toggle('urgent3',!!warn);
  pane.title=GardenGauge4.finale(z.id)+'　'+desc+'　点此查看界园战况';pane.onclick=()=>{if(!box.className)GardenFightUI.lookup(F)};
  pane.innerHTML=`<span class="jyStatus3"><small>ISW-DF　${d.stage}　/　${(F.jy?.step||z.phase)===2?'Ⅱ':'Ⅰ'}</small><b>${title}</b><strong>${tag}</strong><em>${desc}</em></span>${z.id===3?board(F,t):'<img alt="" src="'+jyImage2('token/'+JY_PATHS3[z.id].icon)+'">'}`
 }
 function moves(row,F,t,mb){
  if(!F.final3)return;
  draw(row,F,t);
  if(F.final3.id!==3)return;
  const z=F.final3,col=jyColumn3(F,t),can=!t.jyFlipped&&z.eyes.includes(jyPoint3(col,t.polarity^1));
  row.insertAdjacentHTML('afterbegin',mb('jyFlip','swap',jySide(t.polarity)+'转'+jySide(t.polarity^1),t.jyFlipped?'本次已转':can?'免费提子':'不耗行动',!!t.jyFlipped)+mb('jyCut3','atk','破阵眼','提走整列',!z.eyes.length));
  const b=$('[data-m="jyFlip"]',row),c=$('[data-m="jyCut3"]',row);
  b.classList.toggle('need15',can);c.classList.toggle('need15',jyNet3(F).danger&&!can);
  b.title='你在第'+(col+1)+'列。每次行动可反转一次，不消耗出手。切换到有瑕的相位即可提子。';
  c.title='消耗行动，移去任选一列全部的瑕。连横三子会引发全场术击，同列双子将使该列失气。'
 }
 function cut(h,draw,fin,F,t){
  const pane=$('.cw',h),z=F.final3,net=jyNet3(F);
  $('.bs .sel',h)?.classList.remove('sel');
  $('[data-m="jyCut3"]',h).classList.add('sel');
  clearTargets();for(const u of [...F.team,...F.foes])if(u.a)u.a.ring.visible=false;
  $('.dw',h).innerHTML='<span class="jyPay2">破阵眼　移去一列全部的瑕　·　消耗本次行动</span>';
  pane.innerHTML=`<div class="jyOffer2 jySelect3"><button type="button" data-cancel2>取消</button>${F.team.map((o,i)=>{
    const n=z.eyes.filter(k=>k>>1===i).length;
    return '<button type="button" class="'+(n?'go':'')+'" data-cut3="'+i+'" title="'+(i+1)+' 列 · '+esc(o.cn)+(net.sealed.includes(i)?' · 失气':'')+'" '+(n?'':'disabled')+'><b>'+(i+1)+' 列 × '+n+'</b><small>'+esc(o.cn)+'</small></button>'
   }).join('')}</div>`;
  $('[data-cancel2]',pane).onclick=draw;
  for(const b of $$('[data-cut3]',pane))b.onclick=()=>{sfx('confirm');fin({act:'jyCut3',target:+b.dataset.cut3})}
 }
 function status(u,label){
  const z=G.B?.final3;
  if(!z||!u.j3)return '';
  const a=u.j3;
  if(!u.foe)return (a.lock?label('不寐 '+a.lock,'本次不能使用职业技能。','#ffac9b'):'')+
    (a.bless?label('增伤 '+a.bless,'击破古雕伥，伤害提高 20%。','#89f4d5'):'')+
    (z.id===3?label('列 '+(jyColumn3(G.B,u)+1)+' · '+jySide(u.polarity),'转相可移去自己所在列、目标相位上的瑕。',u.polarity?'#ffda8d':'#84e7ff'):'');
  const body=u.k==='jyDragon'&&jyBodies3(G.B);
  return (a.hide?label(u.k==='jyQiao'?'护持':'无为','暂时不可选中。','#eed1ff'):'')+
    (a.rage?label('激怒','攻击提高 25%，攻速提高 20%。','#ff987c'):'')+
    (body?label('减伤 '+Math.round((1-.5**body)*100)+'%','每节身形使所受物理与法术伤害再减半。'):'')
 }
 return {moves,cut,status,hint}
})();
