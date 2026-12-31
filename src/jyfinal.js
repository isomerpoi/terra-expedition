/* ISW-DF · 规则层。时序按 RT 和单位行动推进，动画回调不结算伤害。
   阶段、棋局和召唤只持有格号/槽位。全局倍率仍在 Game.battle / mkFoe 中处理。 */
const JY_BESTIARY3={
 jySui:   [2119,332,19,4,4,71, 9,1,0,'不寐封锁密集站位的技能，半血时全队再受一次封印。蓄力后的撼山河连击三次，提前防御可减伤。'],
 jyWang:  [2120,173,22,5,5,73, 9,1,1,'每枚瑕使望减伤两成，至多八成。纵向合围或横向连三触发征。攻击、转相或破阵眼均可提子，再起后先清空棋盘破局，再清空一次即可令望退场。'],
 jyHou:   [2123,193,18,2,1,78, 8,1,1,'无为期间不可选中。时移推后我方行动，并济以直线术击波及邻位。击破古雕伥可解除无为。矩兽倒下后激怒。'],
 jyJu:    [2124,141,16,5,1,74, 8,1,0,'明力减免伤害，近战阻挡时减弱。尚同震击近旁，半血后非命提高攻击与速度。退场时兼爱震击全队。'],
 jyQiao:  [2126,152,18,5,4,72,10,1,0,'暴武有一半概率化解非阻挡者的正面物理与法术攻击。醉生积宿傲，溯律遣敛傲追击。描躯时先斩断身形。'],
 jyDragon:[2127,191,21,5,4,78, 8,1,1,'知意使每节身形令妄躯所受物理、法术伤害再减半。筑基重生身形。谋炎积宿怒，灸灼与织牢凝聚愠怒，先击破神火可阻止爆裂。'],
 jyBody:  [2128, 31, 1,3,2,50, 4,0,0,'占据作战位置，强制保护朔壳。妄躯现身后每一节独立减伤。斩断身形可推迟黑龙行动。'],
 jyFire:  [2131, 18,16,1,1,80,10,0,1,'随目标而来的神火。轮到它行动便自行爆裂，对全队造成法术伤害与灼烧。可在引爆前击破。']
};
const JY_ROWS3={...JY_DATA2.rows,...JY_DATA3.rows};
const JY_FOES3={...JY_FOES2,...Object.fromEntries(Object.entries(JY_BESTIARY3).map(([k,[n,hp,atk,def,res,hit,spd,boss,a,tip]])=>{
 const d=JY_ROWS3[n];return [k,{id:d.id,cn:d.name,jy3:n,hp,atk,def,res,hit,spd,xp:0,boss,elite:+!boss,a,tip,...(n===2131?{fly:1}:{})}]
}))};
const jyBodies3=B=>B.foes.filter(f=>f.k==='jyBody'&&f.hp>0).length;
const jyActor3=(B,k)=>B.foes.find(f=>f.k===k&&f.hp>0);
const jyGuard3=t=>!!(t.s.taunt||t.guard||t.prot||t.j3?.block);
const jyColumn3=(B,t)=>B.team.indexOf(t);
const jyPoint3=(c,r)=>2*c+r;
function jyNet3(B){
 const eye=B.final3.eyes,cols=B.team.length,lines=[],sealed=[];
 for(let c=0;c<cols;c++)if(eye.includes(c*2)&&eye.includes(c*2+1))sealed.push(c);
 for(let r=0;r<2;r++)for(let c=0;c+2<cols;c++){
  if([c,c+1,c+2].every(i=>eye.includes(jyPoint3(i,r))))lines.push(r)
 }
 const all=!!lines.length;
 return {all,sealed,lines,danger:all||!!sealed.length}
}
Object.assign(Game.prototype,{
 jyBattle3(B){
  const p=this.sx.jy.finale,id=B.q.x?.final3||p.route||1;
  p.tries++;const z=B.final3={id,phase:1,counts:{},eyes:[],turn:0,barrier:0,extra:0,chain:0,charge:0,heat:0,rebuilt:0};
  if(id===1)return;
  for(const t of B.team){
   t.j3={lock:0,bless:0,block:0,take:0};t.polarity=this.sx.jy.coins?.[t.m.i]??(t.m.i&1);t.jyFlipped=0
  }
  for(const f of B.foes)f.j3={rage:0,hide:0,half:0};
  if(id===3)this.jyPlant3(B,Math.min(2,B.team.length),true);
  if(id===4){
   const h=Math.max(12,Math.round(18*this.atL(B.lv)));
   B.garden2.hp=B.garden2.max=h;z.barrier=1;
   for(const f of B.foes){f.j2.aura=true;if(f.k==='jyHou')f.j3.hide=1}
  }
  if(id===5){
   if(B.foes[0].k==='jyDragon'){z.phase=2;z.heat=1}
   this.jyScreen3(B)
  }
 },
 jyScreen3(B){
  const h=jyActor3(B,'jyQiao');
  if(h)h.j3.hide=+!!jyBodies3(B)
 },
 jyCount3(k){
  const c=this.B.final3.counts;c[k]=(c[k]||0)+1
 },
 jyRatio3(f,t,c){
  const B=this.B,v=B.final3;
  let d=t.j3?.bless?1.2:1;
  if(c?.tr)return d;
  if(f.k==='jyWang')d*=(5-Math.min(4,v.eyes.length))/5;
  if(f.k==='jyDragon')d*=Math.pow(.5,jyBodies3(B));
  if(f.k==='jyJu')d*=(this.jyNear2(t)||jyGuard3(t)||!B.garden2.hp) ? .65 : .35;
  return d
 },
 async jyFront3(f,t,c){
  if(f.k!=='jyQiao'||c.tr||c.chase||jyGuard3(t)||this.R()>=.5)return false;
  this.jyCount3('暴武');await this.jyNews2(f,'暴武 · 化解');await this.ev('dodge',{u:f});return true
 },
 jyCluster3(B){
  const count=t=>this.up().filter(o=>Math.abs(B.team.indexOf(t)-B.team.indexOf(o))<=1).length;
  return this.up().sort((a,b)=>count(b)-count(a))[0]
 },
 jyIntent3(f){
  const B=this.B,z=B.final3,it=f.it,k=f.k;
  const set=(title,kind,pow,target=null)=>{
   it.title=title;it.k=kind;it.pow=pow;it.tg=target;f.ch=+(kind==='slam')
  };
  if(k==='jySui'){
   if(z.charge)set('撼山河 ×3','slam',2.25);
   else set('不寐 · 封印','guard',0,this.jyCluster3(B))
  }else if(k==='jyWang'){
   const net=jyNet3(B);
   if(net.danger)set(net.all?'征 · 全局':'征 · 失气','slam',1.35);
   else set('落 · 布子','atk',.85,it.tg||this.up()[0])
  }else if(k==='jyHou'){
   if(z.charge)set('自化 · 蓄势','slam',1.35);
   else if(f.n%3===1)set('时移','guard',0);
   else set('并济 · 溅射','spl',1.07,it.tg||this.up()[0])
  }else if(k==='jyJu')set(f.j3.half?'非命 · 尚同':'尚同','spl',.97,it.tg||this.up()[0]);
  else if(k==='jyQiao'){
   if(f.n&&f.n%3===2&&!jyBodies3(B))set('描躯','guard',0);
   else set(f.n%3===0?'醉生 · 宿傲':'溯律 · 敛傲','atk',.95,it.tg||this.up()[0])
  }else if(k==='jyDragon')set(f.n%3===2?'织牢 · 神火':'灸灼 · 愠怒','guard',0);
  else if(k==='jyBody')set('身形 · 护持','guard',0);
  else if(k==='jyFire')set('愠怒 · 爆裂','slam',1.15)
 },
 async jyBlow3(f,list,pow,title,repeat=1){
  const targets=[...new Set(list)].filter(t=>t&&!t.down);
  if(!targets.length||f.hp<=0)return;
  // 终局技固定首格，余下两格按首领命中与负面状态检定。三连震共用一次蓄力检定。
  const mute=this.badN(f)?Math.min(26,this.sumUp('mute')+(f.s.weak?this.sumUp('mutew'):0)):0;
  const q=this.roll(f.d.hit+(repeat>1?8:0)-mute-(f.s.blind>0?RULE.blind.p:0),3,1,{sk:f.s.shock>0});
  if(f.s.shock>0)f.s.shock--;
  if(f.s.blind>0)f.s.blind--;
  await this.ev('cast',{t:f,sk:true,q,tg:targets,all:targets.length>1,n:title});
  for(let n=0;n<repeat&&f.hp>0;n++){
   if(repeat>1){this.jyCount3(title);await this.ev('jyShock3',{f,n,targets,see:1})}
   for(const t of targets)if(!t.down&&f.hp>0)await this.strike(f,t,q,pow)
  }
 },
 async jySleep3(f,all=false){
  const B=this.B,c=this.jyCluster3(B),col=B.team.indexOf(c);
  if(!c)return;
  const key=all?'强不寐':'不寐';
  this.jyCount3(key);
  for(const t of this.up())if(all||Math.abs(B.team.indexOf(t)-col)<=1){
   t.j3.lock=Math.max(t.j3.lock,(all?2:1)+Number(t===B.cur));
   if(t!==B.cur)t.t+=all?20:10;else t.shift=(t.shift||0)+10
  }
  await this.jyNews2(f,all?'不寐 · 全队封印':'不寐 · '+c.cn+'与邻位','descend',c)
 },
 jyPlant3(B,n,open=false){
  const z=B.final3,free=[];
  for(let i=0;i<B.team.length*2;i++)if(!z.eyes.includes(i))free.push(i);
  for(let j=0;j<n&&free.length;j++){
   const alt=open?free.filter(x=>!z.eyes.includes(x^1)):[];
   const i=this.pick(alt.length?alt:free);
   z.eyes.push(i);free.splice(free.indexOf(i),1)
  }
  z.eyes.sort((a,b)=>a-b);
  const f=jyActor3(B,'jyWang');if(f?.it)this.jyIntent3(f)
 },
 async jyLift3(t,cause,col){
  const B=this.B,z=B.final3,f=jyActor3(B,'jyWang');
  if(!f||!z.eyes.length)return false;
  let a=[];
  if(cause==='转相')a=z.eyes.filter(n=>n===jyPoint3(col,t.polarity));
  else if(cause==='破阵眼')a=z.eyes.filter(n=>(n>>1)===col);
  else{
   const n=z.eyes.find(n=>(n>>1)===col);
   if(n!=null)a=[n]
  }
  if(!a.length)return false;
  z.eyes=z.eyes.filter(n=>!a.includes(n));
  this.jyCount3(cause);await this.jyNews2(t,cause+' · 提'+a.length+'子',cause==='破阵眼'?'attack':'',f);
  if(z.phase===2&&!z.eyes.length&&this.jyT&&!z.again){
   // jy_tough7：再起后的首次清盘只算破局。望折损两成半生命后重新布子，再清一次才退场。
   z.again=1;this.jyCount3('破局');
   f.hp=Math.max(1,f.hp-Math.round(f.max*.25));
   await this.jyNews2(f,'破局 · 重布珍珑','stone');
   this.jyPlant3(B,Math.min(6,2*B.team.length));
  }else if(z.phase===2&&!z.eyes.length){
   this.jyCount3('棋尽');await this.jyNews2(f,'最后一瑕 · 棋尽');
   f.hp=f.sh=0;await this.fallen(f,{by:t,small:1})
  }else if(f.it)this.jyIntent3(f);
  return true
 },
 async jyWang3(f,i){
  const B=this.B,z=B.final3,net=jyNet3(B);
  if(net.danger){
   const lost=net.sealed.map(n=>B.team[n]).filter(jyUp2);
   this.jyCount3('征');
   await this.jyBlow3(f,net.all?this.up():lost,1.33,'征 · 失气');
   for(const t of (lost.length?lost:this.up().slice(0,1)))if(!t.down)await this.put(t,'stun',1,f);
   if(f.hp<=0)return;
   z.eyes=z.eyes.filter(n=>!net.lines.includes(n&1)&&!net.sealed.includes(n>>1))
  }else await this.jyBlow3(f,[i.tg&&!i.tg.down?i.tg:this.low()],.82,'落');
  if(f.hp<=0)return;
  // 图鉴：激活的瑕会攻击近旁单位。每列有瑕时，对应干员受一次术法震击。
  if(this.jyT&&z.eyes.length){
   const near=this.up().filter(t=>z.eyes.some(n=>(n>>1)===jyColumn3(B,t)));
   if(near.length){
    this.jyCount3('瑕击');await this.jyNews2(f,'瑕 · 震击 '+near.length+' 人','stone');
    for(const t of near)if(f.hp>0&&!t.down)await this.strike(f,t,{n:1,k:1},.3)
   }
   if(f.hp<=0)return
  }
  this.jyCount3('落');this.jyPlant3(B,z.phase===1?2:1);
  const ready=jyNet3(B);
  await this.jyNews2(f,ready.all?'黑子连横 · 全场':ready.danger?'失气 · 第'+ready.sealed.map(x=>x+1).join('、')+'列':'落 · '+z.eyes.length+'瑕','stone')
 }
});
Object.assign(Game.prototype,{
 async jyAncient3(t){
  const B=this.B,r=B.garden2,z=B.final3,d=Math.min(r.hp,this.jyStoneDmg2(t));
  r.hp-=d;
  if(!r.hp){
   this.jyCount3('击破古雕伥');z.barrier=0;r.sculpt++;
   for(const f of B.foes){f.j2.aura=false;f.j3.hide=0}
   for(const a of this.up()){a.j3.bless=2+Number(a===t);await this.sh(a,Math.round(this.maxhp(a.m)*.09),t,1)}
  }
  await this.ev('jySculpt',{t,d,left:r.hp,ancient:true,see:1});
  await this.hook(t,'act',{})
 },
 async jyHunt3(f,i){
  const B=this.B,z=B.final3,r=B.garden2,t=i.tg&&!i.tg.down?i.tg:this.low();
  if(f.k==='jyJu'){
   this.jyCount3('尚同');
   const front=this.up().find(o=>jyGuard3(o))||t;
   await this.jyBlow3(f,[front],jyGuard3(front)?1.42:.96,'尚同');
   for(const a of this.beside(front))if(f.hp>0&&!a.down)await this.strike(f,a,{n:1,k:1},.52);
   return
  }
  if(z.charge){
   z.charge=0;f.ch=0;this.jyCount3('自化');
   if(r.hp){
    f.atk*=1.2;r.hp=0;z.barrier=0;
    for(const o of B.foes)o.j2.aura=false;
    await this.jyNews2(f,'自化 · 吸纳古雕伥','inhale')
   }
   f.j3.hide=0;await this.jyBlow3(f,this.up(),1.23,'自化');return
  }
  if(f.n%3===2){
   this.jyCount3('时移');z.charge=1;f.j3.hide=0;
   for(const a of this.up())if(!a.guard)a.t+=16;
   await this.jyNews2(f,'时移 · 自化蓄力','shift');return
  }
  this.jyCount3('并济');
  await this.jyBlow3(f,[t],1.1,'并济');
  for(const a of this.beside(t))if(f.hp>0&&!a.down)await this.strike(f,a,{n:1,k:1},.65);
  if(!r.hp&&!z.rebuilt&&f.hp>0&&jyActor3(B,'jyJu')){
   f.j3.hide=1;
   z.rebuilt=1;z.barrier=1;r.hp=Math.ceil(.65*r.max);
   for(const a of B.foes)a.j2.aura=true;
   this.jyCount3('布设古雕伥');await this.jyNews2(f,'并济 · 古雕伥','barrier')
  }
 },
 jyMake3(B,k,i,delay){
  const f=this.mkFoe(k,i,B.sc,B.sa,B.lv);
  f.j2={stone:0,safe:false,hits:0,spent:0,paper:0,air:k==='jyFire',rush:0,spin:0,ate:-1,hook:0,
   speed:15*(this.jyBuff2('F_17')+this.jyBuff2('R_09')),aura:false,stack:0};
  f.atk*=1+.15*(this.jyBuff2('F_16')+this.jyBuff2('R_09'));
  f.j3={hide:0,half:0,rage:0};if(B.j5)this.jyAdapt5(B,f);if(B.final3?.stop)this.jyChange6(f);f.t=B.now+(delay||this.gap(f));return f
 },
 async jyAdd3(B,k,title){
  const old=[],z=B.final3;
  let i=B.foes.findIndex(f=>f.hp<=0&&f.gone);
  if(i<0)i=B.foes.length;
  if(i>=4)return false;
  if(B.foes[i])old.push(B.foes[i]);
  const f=this.jyMake3(B,k,i,k==='jyFire'?RT*1.28:0);
  f.j3.heat=z.heat;B.foes[i]=f;
  this.jyScreen3(B);this.intent(f);
  await this.ev('summon',{B,old,title,see:1});return true
 },
 async jyRelease3(f){
  const B=this.B,z=B.final3,old=B.foes.slice();
  this.jyCount3('妄躯现世');z.phase=2;z.heat=z.chain;z.charge=0;
  f.gone=1;
  await this.jyNews2(f,'朔壳破碎 · 妄躯现世','die');
  // battle 的行动循环持有 F 引用，保持同一个数组，所有旧目标对象退场。
  for(const a of old){a.hp=0;a.gone=1}
  B.foes.splice(0,B.foes.length,...['jyDragon','jyBody','jyBody','jyFire'].map((k,i)=>this.jyMake3(B,k,i,RT*[1.08,1.24,1.36,1.5][i])));
  for(const a of B.foes){a.j3.heat=z.heat;this.intent(a)}
  this.jyCount3('筑基');this.jyCount3('灸灼');
  await this.ev('summon',{B,old,title:'妄躯 · 筑基',transform:true,see:1})
 },
 async jyQiao3(f,i){
  const B=this.B,z=B.final3;
  if(i.title==='描躯'&&!jyBodies3(B)){
   this.jyCount3('描躯');await this.jyNews2(f,'描躯 · 身形','body');
   await this.jyAdd3(B,'jyBody','描躯 · 护持');return
  }
  const t=i.tg&&!i.tg.down?i.tg:this.low();
  if(f.n%3===1){
   this.jyCount3('醉生');z.chain=Math.min(3,z.chain+1);
   await this.jyBlow3(f,[t],.86+.13*z.chain,'醉生 · 宿傲 ×'+z.chain)
  }else{
   this.jyCount3('溯律');await this.jyBlow3(f,[t],.85,'溯律');
   const list=this.up().sort((a,b)=>Number(b===t)-Number(a===t));
   for(const a of list.slice(0,1+z.chain))if(!a.down&&f.hp>0){
    this.jyCount3('敛傲');await this.ev('jyEdge3',{f,t:a,see:1});await this.strike(f,a,{k:1,n:1},.60)
   }
  }
 },
 async jyFlame3(f){
  const B=this.B,z=B.final3;
  if(f.k==='jyFire'){
   this.jyCount3('愠怒爆裂');
   await this.jyBlow3(f,this.up(),1.04+.08*(f.j3.heat||0),'愠怒 · 爆裂');
   for(const a of this.up())if(f.hp>0)await this.put(a,'burn',3,f);
   if(f.hp>0){f.ran=f.gone=1;f.hp=0;await this.ev('die',{u:f})}
   return
  }
  const weave=f.n%3===0;
  const kind=weave?'织牢':'灸灼';
  this.jyCount3('谋炎');this.jyCount3(kind);z.heat=Math.min(4,z.heat+1);
  await this.jyNews2(f,kind+' · 宿怒 ×'+z.heat,weave?'weave':'flame');
  for(let k=0;k<(weave?2:1);k++){
   if(!await this.jyAdd3(B,'jyFire',kind+' · 愠怒')){
    const fire=jyActor3(B,'jyFire');
    if(fire){fire.j3.heat=Math.min(6,(fire.j3.heat||0)+1);fire.t=Math.max(B.now+1,fire.t-15)}
    break
   }
  }
 },
 async jyFallen3(f,o){
  const B=this.B,z=B.final3;
  if(f.k==='jyWang'&&z.phase===1){
   z.phase=2;this.jyCount3('再起');f.hp=f.max;f.sh=0;f.s=S0();f.it=null;f.t=Math.max(f.t,B.now+RT*.91);
   this.jyPlant3(B,Math.min(6,2*B.team.length));
   await this.jyNews2(f,'再起 · 珍珑','reborn');this.intent(f);return true
  }
  if(this.jy6&&f.k==='jyHou'&&z.phase===1&&await this.jyReturn6(B,f,'无为'))return true;
  if(f.k==='jyHou'||f.k==='jyJu'){
   const other=jyActor3(B,f.k==='jyJu'?'jyHou':'jyJu');
   if(other){
    if(this.jy6&&f.k==='jyJu')await this.jyReturn6(B,other,'矩兽');
    other.j3.hide=0;other.j3.rage=1;other.atk*=1.25;other.j2.speed+=20;
    this.jyCount3('激怒');await this.jyNews2(other,'激怒 · 攻势加剧','rage')
   }
   if(f.k==='jyJu'){
    this.jyCount3('兼爱');await this.jyNews2(f,'兼爱 · 全队震击','attack');
    for(const a of this.up())await this.hurt(a,Math.max(1,this.raw(f,a,.90)),{by:f,small:1})
   }
  }
  if(f.k==='jyQiao'){await this.jyRelease3(f);return true}
  if(f.k==='jyBody'){
   this.jyCount3('斩断身形');this.jyScreen3(B);
   const h=jyActor3(B,'jyDragon');
   if(h){h.t=Math.max(h.t,B.now+18)+18;await this.jyNews2(h,'身形断 · 行动延后','dizz')}
   else await this.jyNews2(f,'身形断 · 暴露朔壳')
  }
  if(f.k==='jyFire')this.jyCount3('击破愠怒');
  if(f.k==='jyDragon'){
   for(const a of B.foes)if(a.hp>0){a.hp=0;a.gone=a.ran=1;await this.ev('die',{u:a})}
  }
  return false
 },
 async jyAfter3(f,d,o){
  if(!f.foe||f.hp<=0||!d)return;
  const B=this.B,z=B.final3;
  if(f.k==='jySui'&&!f.j3.half&&f.hp<=f.max/2){
   f.j3.half=1;z.phase=2;await this.jySleep3(f,true)
  }
  if(f.k==='jyWang'&&o.by?.j3&&!o.by.foe&&o.c?.k&&!o.by.j3.take){
   o.by.j3.take=1;await this.jyLift3(o.by,'攻破',jyColumn3(B,o.by))
  }
  if(f.k==='jyJu'&&!f.j3.half&&f.hp<=f.max/2){
   f.j3.half=1;f.atk*=1.5;f.j2.speed+=25;this.jyCount3('非命');
   await this.jyNews2(f,'非命 · 攻速提升','attack')
  }
  if(f.k==='jyDragon'&&z.extra<2&&f.hp<=f.max*(.7-.3*z.extra)&&jyBodies3(B)<2){
   if(await this.jyAdd3(B,'jyBody','筑基 · 身形')){z.extra++;this.jyCount3('筑基')}
  }
 },
 async jyEnemy3(f,i){
  const z=this.B.final3;
  if(f.k==='jySui'){
   if(z.charge){
    z.charge=0;f.ch=0;await this.jyBlow3(f,this.up(),.88,'撼山河',3)
   }else{z.charge=1;await this.jySleep3(f)}
  }else if(f.k==='jyWang')await this.jyWang3(f,i);
  else if(f.k==='jyJu'||f.k==='jyHou')await this.jyHunt3(f,i);
  else if(f.k==='jyQiao')await this.jyQiao3(f,i);
  else if(f.k==='jyDragon'||f.k==='jyFire')await this.jyFlame3(f);
  else if(f.k!=='jyBody')return false;
  z.turn++;
  return true
 },
 jyScore3(B,win){
  const s=this.sx.jy.finale,z=B.final3;
  s.record={id:z.id,win:+win,round:B.round,counts:{...z.counts},phase:B.jy?.step||z.phase};
  if(z.id===1){
   const j=this.sx.jy;
   s.record.counts={转相:j.turns,承梁:j.beams,破梁:j.breaks}
  }
 }
});
