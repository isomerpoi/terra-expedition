/* 不再创建额外的敌人精灵。旧存档保留规则键，实际模型和头像共用正式图集。 */
const JY_OLD_ART={jyMirror:'jyJin',jyPaper:'jyPupil',jyGlyph:'jySlip',jyArmor:'jyFencer',jyStone:'jySpear'};
const jyImageId=id=>JY_FOES5[JY_OLD_ART[id]||id]?.id||id;
const foeIcon15=id=>url('e/'+jyImageId(id));
const jyImage2=k=>url('jy/'+k);
const jyInfo5=d=>d.jx!=null?JY_DATA5.extra[d.jx]:JY_ROWS3[d.jy3||d.jy2];
const GardenActors=(()=>{
 // 当前播放器在非 Tangent 的 PathConstraint 分支丢失了路径方向，龙身会露成一条直线。
 // 只在三份有这种约束的终局实例上复用官方曲线点、间距和伸缩结果，重算完整权重链的朝向。
 // 不改运行库原型或共享骨架数据。运行库的链方向恢复后，解算出的矩阵保持不变。
 function fitPaths(sp,id){
  if(![2123,2127,2128].includes(id))return;
  for(const c of sp.skeleton.pathConstraints||[]){
   const mode=c.data.rotateMode;
   if(!(mode===1||mode===2)||c.data.offsetRotation!==0||c.jyFixed3)continue;
   c.jyFixed3=true;
   const solve=c.update.bind(c);
   c.update=()=>{
    solve();
    const p=c.positions;
    if(!c.active||c.rotateMix!==1||c.translateMix!==1||!p||p.length<3*c.bones.length+2||c.target.getAttachment()?.type!==4)return;
    let x=p[0],y=p[1];
    for(let i=0;i<c.bones.length;i++){
     const link=c.bones[i],m=link.matrix;
     const nx=p[i*3+3],ny=p[i*3+4],dx=nx-x,dy=ny-y;
     if(!Number.isFinite(dx+dy)||dx*dx+dy*dy<1e-10){x=nx;y=ny;continue}
     const r=Math.atan2(dy,dx)-Math.atan2(m.b,m.a),u=Math.cos(r),v=Math.sin(r);
     const {a,b,c:cx,d}=m;
     m.tx=x;m.ty=y;m.a=u*a-v*b;m.b=v*a+u*b;m.c=u*cx-v*d;m.d=v*cx+u*d;
     x=mode===1?x+m.a*link.data.length:nx;
     y=mode===1?y+m.b*link.data.length:ny;
     link.appliedValid=false
    }
   }
  }
 }
 const parts=v=>v?[v.begin,v.loop,v.end].filter(Boolean):[];
 const preview=(a,kind)=>{
  if(!a?.sp||a.dead)return;
  const k=a.m.jy2,m=a.m.a;
  const list={
   idle:[],move:parts(m.move),attack:parts(m.attack||m.skill),skill:parts(m.skill||m.attack),
   wake:['A_Start'],revive:['Revive_Begin','Revive_Loop','Revive_End'],
   descend:['Skill_Begin_A'],pounce:['Skill_Loop_A'],reborn:['B_Revive_Begin','B_Revive_Loop','B_Revive_End'],
   stone:[m.idle==='C_Idle'?'C_Skill_1_B':'B_Skill_1_B'],scheme:['A_Skill_1'],rage:[k===2123?'Skill_B':'Attack'],
   barrier:['Skill_2_A'],inhale:['Skill_2_B'],shift:['Move_Begin','Move_End'],body:['Skill_2'],flame:['Skill_1'],
   weave:['Skill_2_Begin','Skill_2_Loop','Skill_2_End'],dizz:['Dizz_Begin','Dizz_Loop','Dizz_End'],birth:['Start'],end3:['Skill_3'],
   phase:['Skill_1'],shock:['Down'],bait:['Skill_1_Bait'],eat:['Skill_Begin','Skill_Loop','Skill_End'],
   change5:({1:['Revive_01'],41:['Change'],50:['Move_2'],70:['C1_Die','C1_Die_End','C2_Skill_1'],80:['Revive_1','Revive_2','Revive_3'],83:['A_Die_Start','A_Die_End','B_Skill']})[a.m.jy5]||parts(m.skill),
   second5:({1:['Attack_02','Skill_01_02'],41:['Change','Idle_02','Attack_02','Change'],50:['Move_2'],70:['C2_Idle','C2_Attack','C2_Skill_1'],80:['Revive_1','Revive_2','Revive_3','Attack2'],83:['B_Idle','B_Attack','B_Skill_2']})[a.m.jy5]||[],
   alt:k===2118?['Attack_2']:k===2102?['Attack_2']:k===2107?['Skill3']:['Change'],
   fall:['Change'],die:[m.die]
  }[kind]||[];
  const st=a.sp.state,names=list.filter(n=>a.has(n));
  const rate=Math.max(1,names.reduce((s,n)=>s+a.dur(n),0)/2000);
  for(const [i,n] of names.entries()){
   const e=i?st.addAnimation(0,n,false,0):st.setAnimation(0,n,false);
   e.timeScale=rate
  }
  if(names.length)st.addAnimation(0,m.idle,true,0);else a.idle()
 };
 const form=(a,idle,transition)=>{
  if(!a?.sp||!a.has(idle))return;
  a.m={...a.m,a:{...a.m.a,idle}};
  if(transition)preview(a,transition);else a.idle()
 };
 const sites=k=>{
  if(JY_FOES5[k]?.jx!=null)return jySites5(JY_FOES5[k].jx);
  const places=new Set();
  for(const [id,rows] of Object.entries(JY2_PATHS))if(rows.some(r=>jyKeys2(r).includes(k)))places.add(NAT_JIEYUAN.find(a=>a.id===id).cn);
  for(const [n,...rows] of JY2_VAULTS)if(rows.some(r=>jyKeys2(r).includes(k)))places.add('是非境 · '+n);
  const route=GardenJournal.owner(k);
  if(route)places.add(JY_PATHS3[route].site+' · '+JY_DATA3.ends[route].stage);
  if(k==='jyKan')places.add('迎客楼 · 正经生意');
  if(k==='jyMoon')places.add('硅基伥的棋局旁');
  return [...places].join('　/　')
 };
 function intel(h,focus,modalRef){
  const input=$('input',h),cards=$('.jyRoster2',h),view=$('canvas',h),stats=$('.jySpecs2',h),buttons=$('.jyMotions2',h),scene=$('.jyStage2',h);
  let model=null,renderer,loading=0,closed=false,selected=JY_FOES5[focus]?focus:'jyYi',last=0,anim=0;
  const clean=()=>{if(model){model.sp.destroy({children:true});model=null}};
  const stop=()=>{closed=true;cancelAnimationFrame(anim);clean();renderer?.destroy(false);renderer=null};
  h.addEventListener('close',stop,{once:true});
  const frame=now=>{
   if(closed||!h.isConnected){if(!closed)stop();return}
   if(model&&renderer&&now-last>32&&!document.hidden&&!h.journal3?.open){
    model.sp.update(Math.min(.085,(now-last)/1000));renderer.render(model.sp);last=now
   }
   anim=requestAnimationFrame(frame)
  };
  function draw(){
   const search=input.value.trim().toLowerCase();
   const topic=$('[data-event5]',h).value;
   const filtered=Object.entries(JY_FOES5).sort(([,a],[,b])=>Number(b.boss||b.jy2===2122)-Number(a.boss||a.jy2===2122)).filter(([k,d])=>{
    const v=jyInfo5(d);
    if(topic&&!(topic==='base'?d.jx==null:topic==='extra'?d.jx!=null:topic==='chief'?d.leader5||d.boss:topic===v.event))return false;
    return [d.cn,d.tip,sites(k),v.rank,v.code,v.race,v.skill,v.type,v.event,d.art5,v.origin].join(' ').toLowerCase().includes(search)
   });
   $('output',h).textContent=filtered.length+' / '+Object.keys(JY_FOES5).length+' 种';
   cards.innerHTML=filtered.map(([k,v])=>`<button type="button" data-unit2="${k}" aria-pressed="${k===selected}"><img src="${foeIcon15(v.id)}" alt=""><span><small>${jyInfo5(v).code}　/　${jyInfo5(v).rank}${v.jx!=null?'　·　'+esc(jyInfo5(v).event):''}</small><b>${esc(v.cn)}</b></span></button>`).join('')||'<p>无匹配结果</p>';
   h.classList.toggle('noData5',!filtered.length);
   if(filtered.length&&!filtered.some(([k])=>k===selected))select(filtered[0][0])
  }
  async function select(k){
   selected=k;const ticket=++loading,v=JY_FOES5[k],d=jyInfo5(v);
   for(const el of $$('[data-unit2]',cards))el.setAttribute('aria-pressed',String(el.dataset.unit2===k));
   const route=GardenJournal.owner(k),back=v.jx!=null?['tao','town','moon','trial','summit'][JY_FAULTS5.findIndex(p=>p.groups.flat().includes(v.jx))]||'park':v.jy3?'arena/'+route:k==='jyYi'?'summit':k==='jyLiang'?'final':jyBrother2(k)?'trial':jyPriest2(k)||k==='jyJin'?'tao':jyMoon2(k)?'moon':k==='jyPupil'||k==='jyFencer'?'town':'park';
   scene.style.setProperty('--jy-scene','url("'+jyImage2(back)+'")');
   $('.jyTitle2',h).innerHTML=`<img alt="" src="${foeIcon15(v.id)}"><span><small>${d.code}　/　${d.rank}　/　${d.damage||'特殊'}${v.jx!=null?'　·　'+esc(d.race||d.event):''}</small><b>${esc(v.cn)}</b></span>`;
   stats.innerHTML=`<div class="jyStats2">${[['生命',v.hp],['攻击',v.atk],['物防',v.def],['法抗',v.res],['速度',v.spd]].map(([t,n])=>'<span>'+t+'<b>'+n+'</b></span>').join('')}</div>
    <p>${v.jx!=null?'<b>'+esc(v.art5)+'</b>　':''}${esc(v.tip)}${jyPriest2(k)?' 两名天师同队时，布符占用一次行动。':''}</p><small>${esc(sites(k))}</small><blockquote>${esc(d.text||'')}</blockquote>${v.jx!=null&&d.skill?'<details class="origin5"><summary>原型招式　/　'+esc(d.event)+'</summary><p>'+esc(d.skill)+'</p></details>':''}`;
   stats.scrollTop=0;buttons.innerHTML='';clean();view.style.visibility='hidden';delete view.dataset.unit2;
   try{
    const s=await skel(v.id);
    if(closed||ticket!==loading)return;
    if(!renderer)renderer=new PIXI.Renderer({view,width:760,height:494,backgroundAlpha:0,antialias:true,autoDensity:false,resolution:1});
    const sp=new PIXI.spine.Spine(s.data);fitPaths(sp,s.m.jy3);
    model=Object.assign(Object.create(Actor.prototype),{m:s.m,sp,id:v.id});
    sp.autoUpdate=false;sp.state.data.defaultMix=.12;
    const giant=k==='jySui';
    const scale=(giant?Math.min(557/s.m.h,677/s.m.w):s.m.anchor3?Math.min(340/s.m.h,602/s.m.w):Math.min(322/s.m.h,470/s.m.w))*s.m.ratio22;
    const [x,y]=s.m.anchor3||[0,0];
    sp.position.set((giant?373:389)-x*scale,(giant?486:418)-y*scale);sp.scale.set(scale);model.idle();sp.update(.1);
    view.style.visibility='visible';view.dataset.unit2=k;view.setAttribute('aria-label',v.cn+' 动作演示');
    const a=s.m.a;
    const specials={jySui:[['descend','不寐'],['pounce','撼山河']],jyWang:[['scheme','落'],['stone','征'],['reborn','再起']],
     jyHou:[['shift','时移'],['barrier','并济'],['inhale','自化']],jyJu:[['attack','尚同']],jyQiao:[['skill','溯律'],['body','描躯']],
     jyDragon:[['flame','灸灼'],['weave','织牢'],['dizz','受制'],['end3','止戈']],jyBody:[['birth','现身']],jyFire:[['birth','凝聚'],['attack','爆裂']]};
    const controls=v.jy3?[['idle','待机'],...(['jyQiao','jyDragon','jyWang'].includes(k)?[['attack','攻击']]:[]),...specials[k],['die','退场']]:[['idle','待机'],a.move&&['move','移动'],a.attack&&['attack','攻击'],a.skill&&['skill',k==='jyYi'?'承梁':k==='jyBa'?'震荡':'技能'],
      [0,40,49,69,79,82].includes(v.jx)&&['second5',v.jx===40?'落地':'第二形态'],jyBrother2(k)&&['wake','苏醒'],k==='jyYi'&&['phase','相合'],k==='jyYi'&&['revive','再起'],jyPriest2(k)&&['bait','垂钓'],a.die&&['die','退场']].filter(Boolean);
    buttons.innerHTML=controls.map(([id,name])=>`<button type="button" data-clip2="${id}">${name}</button>`).join('');
    if(!anim)anim=requestAnimationFrame(frame);
    if(!StrikeArt.reduce()&&jyBrother2(k))preview(model,'wake')
   }catch(e){console.error(e);buttons.textContent='动画载入失败，请重新选择'}
  }
  cards.onclick=e=>{const b=e.target.closest('[data-unit2]');if(b)select(b.dataset.unit2)};
  buttons.onclick=e=>{const b=e.target.closest('[data-clip2]');if(b)preview(model,b.dataset.clip2)};
  h.openUnit3=k=>{
   if(!JY_FOES5[k])return;
   selected=k;input.value='';$('[data-event5]',h).value='';draw();select(k);
   $('[aria-pressed=true]',cards)?.scrollIntoView({block:'nearest',inline:'nearest'})
  };
  input.oninput=draw;$('[data-event5]',h).onchange=()=>{cards.scrollTop=cards.scrollLeft=0;draw()};h.openUnit3(selected);
  $('[data-jyleafs3]',h).onclick=e=>{
   const p=GardenJournal.book(modalRef,e.currentTarget,G?.jy3?G:null,GardenJournal.owner(selected));
   if(h.open)h.journal3=p
  }
 }
 function book(modal,b,focus){
  // 图册与敌人卡可以往返查看，始终只保留一个预览画布和一个图册。
  const old=$('dialog.jyIndex2[open] .jyBook2')?.closest('dialog');
  if(old?.openUnit3){
   b?.closest('dialog.jyLeavesDlg3[open]')?.close();
   old.openUnit3(focus);return old
  }
  const h=modal('界园敌人情报',`<div class="lookup15 query5"><select data-event5 aria-label="按系列查找"><option value="">全部敌人</option><option value="extra">岁识裂隙 · 84 种</option><option value="base">界园本篇</option><option value="chief">领袖</option>${[...new Set(JY_DATA5.extra.map(e=>e.event))].map(a=>`<option>${esc(a)}</option>`).join('')}</select><input type="search" placeholder="搜索名称、地点或能力" aria-label="搜索界园敌人" autocomplete="off"><output></output></div>
   <div class="jyBook2"><div class="jyRoster2"></div><section class="jyCard2">
    <div class="jyStage2"><canvas role="img" width="760" height="494"></canvas><div class="jyTitle2"></div></div>
    <nav class="jyMotions2"></nav><div class="jySpecs2"></div>
   </section></div><footer class="jyJump3"><span>图中为远征基础值，战场数值随等级与难度变化。</span><button type="button" data-jyleafs3>见字图册　›</button></footer>`,'jyIndex2',b);
  intel(h,focus,modal);return h
 }
 return {book,preview,form,fitPaths};
})();
