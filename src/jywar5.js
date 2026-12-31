/* JY5 · 远征战斗，沿用原行动条、护甲、格挡、伤害、阵亡、战利品与胜负。
 * j5 只记槽号、计数和数值。无 DOM 时间，无随机动画状态。 */
const jyPin5=o=>!!(o.s.stun||o.s.frz||o.s.ent||o.s.shock);
const jyPiece5=o=>o.d?.jx===12||!!o.j5?.pieces;
const jyGuard5=o=>[3,7,15,23,29].includes(o.d.jx);
const JY_TOUGH7={foe:[1.9,1.12],elite:[1.9,1.05],den:[2.2,1.08],scourge:[1.75,1.05],boss:[1.5,1]};
// 结局首领按原作图鉴的体量另加 [生命, 攻击]。后兽一百万最厚，朔壳与妄躯各五十万，望靠再起打两条命。
const JY_ENDS7={jySui:[1.15,.9],jyWang:[1.9,1.2],jyHou:[2.1,.72],jyJu:[1.35,.74],jyQiao:[1.6,1],jyDragon:[1.65,1],jyBody:[1.2,1]};
const jyEnds7=(g,B,f)=>{
 const v=g.jyT&&B.final3&&JY_ENDS7[f.k];if(!v)return [1,1];
 const k=[.7,1,.85][g.hard];return v.map(x=>1+(x-1)*k)
};
const jyTough7=(g,B,l,start,group)=>{
 const v=JY_TOUGH7[B.boss?'boss':B.sg?'scourge':B.den?'den':group?'elite':'foe'],k=(start?g.jyF?Math.min(.6,.3+.06*l):.15:Math.min(1,.15+.14*Math.max(0,l-(g.hard===2?1.5:0))))*[.8,1,.85][g.hard];
 return v.map(x=>1+(x-1)*k)
};
// 器伥编号对应 [原版小人, 名称, 件数, 每件段数]。留空沿用诗画卷轴。
const JY_PROPS8={6:['1202_msfzhi','木制镇纸',3,2],7:['1200_msfjin','青铜镜',1,4],8:['1206_msfpin_2','彩瓷花瓶',1,2],9:['1204_msfhu','青瓷茶器',2,2],10:['','诗画卷轴',3,1],
 11:['1196_msfyin','木制瑞印',2,1],13:['1202_msfzhi_2','红木镇纸',3,3],14:['1208_msfji_2','铁矛头',3,1],20:['10059_cjgfod','饮啄',1,1]};
const jyDanger5=(g,B)=>{
 const l=Math.min(7,Math.max(0,B.lv-1)),group=B.boss||B.sg||B.elite;
 const den=B.den&&B.q.x?.maze5,rift=den&&B.den>3;
 const start=B.q.hd<=NEW1&&!den&&!group&&!B.q.cl;
 // 困难已有原版额外成长，按基础难度差异补足压力，避免终局连乘。
 const scale=g.hard===2?.93:1;
 const d=(start?.6:1)*scale;
 // jy_tough7：通宝成组后伤害涨得比敌人快，新局按遭遇分档补足生命与攻击。旧局没有这个记号，数值不变。
 const t=g.jyT?jyTough7(g,B,l,start,group):[1,1];
 return {
   hp:t[0]*(1+d*(.26+.022*l+(group?.08:0)+(rift?.07:0)+(B.q.cl?.05:0))),
   atk:t[1]*(1+d*(.18+.015*l+(group?.08:0)+(rift?.065:0)+(B.q.cl?.055:0))),
   speed:Math.round(d*(7+l+(group?5:0))),
   guard:(group&&B.lv>2?1:0)+(g.jyF?Math.round([.5,.7,.75][g.hard]*Math.min(9,B.lv-1)*(start?.6:1)):0)
 }
};
Object.assign(Game.prototype,{
 jyInit5(B,saved){
   const j=this.sx.jy,b=j.box5,h=k=>this.jyA5(k),more=(k,n)=>Math.min(n,(j.draws[k]||1)-1);
   const cm=jyComb5(b.active).id,party=B.team,units=party.filter(t=>!t.m.merc);
   const p=B.j5={round:0,storm:-1,poison:0,age:0,revive:0,fall:0,chief:B.foes.some(f=>f.d.leader5)?1:0,
     first:!b.streak,combo:cm,light:0,echo:0,relay:0,level:jyDanger5(this,B),boss:0,fallen:0,
     casts:0,ambush:0,turns:0,fast:0,guard:0};
   b.streak++;
   const special=B.boss||B.q.x?.maze5,base=[0,17,0,36,12,11,0,21][cm];
   const same=j.coins&&j.coins.every(v=>v===j.coins[0]);
   const iU=h('U_3')||h('U_4')?jyShuffle5(this,units).slice(0,h('U_4')?2:1):[];
   const mix=h('F_30')?jyShuffle5(this,[70,28,-22]):[];
   // 通宝收集的长线回报：三钱成组时，将已入盒的钱谱转为每战屏障。见同一枚钱不会叠加。
   p.collection=cm?jyCover5(b):0;
   p.cover=cm?Math.max(0,3-units.length)*7:0;
   const gr=B.garden2;gr.cash=j.cash?.slice()||[];
   gr.xp=(b.risk?36:0)+45*(cm===3)+30*this.jyHeld5('R_09')+38*h('B_03')-50*this.jyHeld5('E_27');
   if(gr.hp>0){gr.hp=gr.max=Math.round(gr.max*(1.18+.55*h('R_05')))}
   for(const [idx,t] of party.entries()){
     const i=units.indexOf(t),left=i===0,right=i===units.length-1,wing=left||right;
     const v=t.j5={advance:0,erosion:0,neural:0,necrosis:0,ward:0,meter:0,slip:0,first:0,steps:0,extra:0};
     const o=t.j2;
     t.polarity??=j.coins?.[t.m.i]??(idx%2);
     const lit=t.polarity===1,face=j.coins?(same?lit?10:0:lit?6:0):0;
     const bonus=iU.includes(t);
     o.atk+=base+face+(mix[i]||0)+65*bonus+19*(wing&&h('F_09'))+55*(left&&h('F_08'))+
       55*(right&&h('F_01'))+(18+more('F_10',2)*8)*h('F_10')+46*h('F_16')-
       20*(i===1&&h('F_18'))+37*h('F_32')+b.power*h('E_03')+35*(right&&h('E_05'))+
       30*h('E_10')-20*h('E_17')+(36+8*more('E_25',2))*h('E_25')+26*h('R_07');
     o.atk=Math.max(35,Math.min(265,o.atk));
     o.speed+=(cm===2?16:cm===4?12:0)+55*(right&&h('F_02'))+55*(left&&h('F_06'))+19*(wing&&h('F_09'))+
       Math.max(14,46-8*more('F_13',4))*h('F_13')-14*h('F_24')+(special?49:-15)*h('F_26')-12*h('F_31')+
       55*h('P_02')+35*(right&&h('E_05'))+Math.max(10,45-5*b.exchanges)*h('E_12')+
       Math.min(50,10+5*b.exchanges)*h('E_13')+62*h('E_17')+
       50*(left&&h('E_19'))+50*(right&&h('E_20'))+34*h(lit?'E_21':'E_22')+j.cap*h('R_11');
     o.speed=Math.max(-55,Math.min(155,o.speed));o.dodge+=32*h('F_17');
     if(!t.m.plus?.wander9)t.sp=Math.min(6+this.fx(t.m,'spm'),Math.max(0,t.sp+2*bonus+(cm===4?1:0)+
       2*(right&&h('E_05'))-h('F_22')-h('F_25')+4*h('F_24')+2*h('E_15')));
     const faceWard=j.coins&&!lit?(same?9:5):0;
     t.sh+=p.collection+p.cover+b.wards+faceWard+(cm===2?15:cm===6?10:0)+4*h('S_3')+18*bonus+
       Math.round(.65*this.maxhp(t.m))*((right&&h('F_03'))||(left&&h('F_07')))+
       (10+4*more('F_11',3))*h('F_11')+(23-4*more('F_14',4))*h('F_14')+10*h('F_31')+
       15*(right&&h('E_05'))+24*h('E_06')+6*h('E_14')+39*h('E_26')+14*h('R_02')+12*h('R_03')+8*h('U_8');
     if(h('F_12'))t.s.chill=2;
     v.ward=Math.min(28,2*t.sh)*h('R_10')+45*((left&&h('F_05'))||(right&&h('F_04')))+
       (28+6*more('F_12',2))*h('F_12')+19*h('F_31');
     v.first=18*(bonus&&h('U_3'))-12*h('E_15')
   }
   b.wards=0;
   for(const f of B.foes)this.jyAdapt5(B,f,saved?.[f.i]);
   const van=B.foes.find(f=>f.d.jx===27);
   if(van)for(const f of B.foes)if(f!==van&&!f.d.leader5&&f.d.jx!==27){
     f.j2.safe=true;f.j5.passenger=van.i+1
   }
 },
 jyAdapt5(B,f,saved){
   const h=k=>this.jyA5(k),b=this.sx.jy.box5,p=B.j5,level=p.level,d=f.d,i=d.jx,
     elite=!!(d.elite||d.boss||d.leader5||B.boss||B.sg),risk=!!b.risk,stars=p.first&&h('S_1');
   const u=f.j5={hits:0,strikes:0,used:0,cast:0,phase:1,aim:-1,ward:0,rush:0,anger:0,pieces:0,
     charge:0,sleep:0,passenger:0,ammo:i===14||i===77?3:i===78?2:i===79?5:i===18?1:0,
     blind:0,tide:0,spawn:0,wind:0,scorch:0,pull:0,pushed:0,lastHit:0};
   f.polarity??=i===1?1:(i===2?f.i%2:(i??f.i)%2);
   // 载入撤退时保存的实际残血时不能反复乘成长率。按段数消散的物体也不受最大生命倍率影响。
   const ends=jyEnds7(this,B,f);
   if(!jySpecial2(f)){
     const hp=ends[0]*level.hp*(1+.15*(elite&&h('B_02'))+.28*h('F_19')+.12*h('F_21')+.20*stars)*
       (1-.25*h('B_10'))*(1-.32*h('F_15'));
     f.max=Math.max(1,Math.round(f.max*hp))
   }else f.max=d.hp;
   f.hp=saved?Math.min(f.max,saved):f.max;
   f.atk*=ends[1]*level.atk*(1+.18*risk+.16*(p.combo===3)+.15*!!(elite&&h('B_02'))+.22*h('F_16')+.18*h('E_07')+.20*h('R_09')+.20*stars);
   if(['jyTai','jyShi','jyJin'].includes(f.k)&&B.foes.filter(v=>jyPriest2(v.k)).length>1){
     f.atk*=.93;f.j2.speed-=Math.round(level.speed*.5)
   }
   f.j2.speed+=level.speed+14*h('E_10')+25*!!(elite&&h('B_03'))+23*h('F_17')+9*h('E_29')+20*h('R_09')+(i===52?55:0);
   f.hit5=Math.min(94,d.hit+3+Math.min(4,B.lv-1)+(B.boss?3:0));
   f.def+=level.guard+5*!!(elite&&h('B_04'))+8*h('U_1')+6*h('U_2')+(i===43?6:0);
   f.res+=level.guard+5*!!(elite&&h('B_05'));
   if(i===40||i===50)f.j2.air=true;
   if(i===44)f.imm=4
 },
 jyRatio5(u,by,c){
   const B=this.B,p=B.j5,h=k=>this.jyA5(k);let v=1;
   if(u.foe){
     const i=u.d.jx,t=by,a=t.j5;
     if(!a)return 1;
     const near=this.jyNear2(t);
     if(!c?.tr){
       if(!near&&B.foes.some(f=>f!==u&&jyTarget2(f)&&jyGuard5(f)))v*=.6;
       if(!near&&(i===69||i===82))v*=.57;
       if(i===43&&B.round<=2)v*=.84
     }
     if(a.slip)v*=1.18;
     if(u.j5?.pull)v*=1.35;
     if(h('P_02')&&p.storm===B.team.indexOf(t))v*=.45;
     if(h('F_23')&&c&&!c.sk)v*=.8;
     if(c&&h(c.ar?'B_04':'B_05'))v*=1.45;
     if(i===0&&t.polarity!==u.polarity)v*=1.2
   }else{
     const t=u.j5;if(!t)return 1;
     const i=by.d?.jx,near=this.jyNear2(u);
     v*=Math.max(.3,1-t.ward/100);
     v*=1+.25*h('F_15')+.10*(p.combo===7)+.10*h('E_30')+.35*(h('E_26')&&u.sh<=0)+.10*t.erosion+.16*t.slip;
     if((i===1||i===5)&&u.polarity!==by.polarity)v*=i===1?1.25:1.6;
     if((i===45||i===77)&&near)v*=1.35;
     if((i===49||i===58)&&(u.s.frz||u.s.chill))v*=1.58;
     if(i===56&&by.s.chill)v*=1.4;
     if(i===81&&!u.prot&&!u.guard)v*=1.25
   }
   return v
 },
 async jyOpening5(B){
   if(this.jyA5('S_6')){
     const u=this.pick(this.up()),t=this.pick(this.live());
     if(!t||!u)return;
     await this.jyNews2(t,'诛邪雷法 · 九击','shock');
     for(let k=0;k<9&&t.hp>0&&jyTarget2(t);k++)
       await this.hurt(t,Math.max(2,this.atL(B.lv)*2.5),{small:1,noBleed:1});
     await this.put(u,'burn',4,t)
   }
 },
 async jyClock5(B,u){
   const p=B.j5,h=k=>this.jyA5(k);
   if(p.round!==B.round){
     p.round=B.round;
     if(this.jy6){await this.jyPulse6(B);if(this.done(B))return false}
     if(h('P_02'))p.storm=B.team.indexOf(this.pick(this.up()));
     const wind=h('F_20')?(this.R()<.5?36:-48):0;
     for(const t of this.up()){
       t.j5.meter=0;t.j5.advance=0;
       if(p.combo===1&&t.hp<this.maxhp(t.m))await this.hl(t,3,t,1);
       if(h('F_23'))await this.gsp(t,1);
       if(h('F_27'))await this.gsp(t,this.R()<.5?3:-1);
       if(h('P_01')&&t.polarity===0)await this.hurt(t,this.maxhp(t.m)*.05,{small:1,noBleed:1})
     }
     for(const f of [...B.foes]){
       if(!f.j5||f.hp<=0)continue;
       const i=f.d.jx,a=f.j5;
       f.j2.speed+=wind-a.wind;a.wind=wind;
       if(a.sleep&&B.round>=a.sleep){a.sleep=0;f.hp=f.max;f.j2.safe=false;await this.jyNews2(f,'接潮 · 复苏','skill')}
       if(a.pull>0)a.pull--;
       if(i===43&&B.round===3)f.def=Math.max(0,f.def-6);
       if(i===36&&B.round>1&&f.sh===0){const amt=Math.min(f.max-f.hp,Math.round(f.max*.055));f.hp+=amt;if(amt)await this.ev('foeHeal',{f,u:f,h:amt})}
       if(i===32&&B.round>1&&a.lastHit!==B.round-1)await this.jyWave5(f,.43,true,'漂泊颂偶');
       if(i===45&&jyPin5(f)&&a.anger){f.atk/=1+.14*a.anger;a.anger=0}
       if(h('P_01')&&!jySpecial2(f)&&jyTarget2(f))await this.hurt(f,f.max*.08,{small:1,noBleed:1});
       if((B.boss||B.elite||f.d.elite)&&!f.j2.grown&&!f.j2.hastened&&B.round>=4&&B.round<=7&&f.hp>0&&!jySpecial2(f)){
         f.atk*=1.065;f.j2.speed+=3;
         if(B.round===4&&!p.ambush){p.ambush=1;await this.jyNews2(f,'久战 · 攻势增强')}
       }
     }
   }
   if(u.foe&&u.j5){
     const a=u.j5;
     if(a.prop8){if(++a.wait8>1)await this.jyBurst8(u);else this.intent(u);return false}
     if(a.sleep||a.passenger||a.pieces||u.d.jx===12||u.d.jx===62)return false;
     if((u.s.stun||u.s.frz)&&a.charge){
       a.charge=0;u.it=null;await this.jyNews2(u,'蓄力中断')
     }
     if(jyPin5(u)&&u.j2.air&&(u.d.jx===40||u.d.jx===50)){u.j2.air=false;await this.jyNews2(u,'落地','fall')}
     if(u.d.jx===59)u.s.chill=0
   }
   return u.foe?u.hp>0:!u.down
 },
 async jyEnd5(u){
   if(!u.foe&&!u.down&&this.jyA5('F_32')&&u.hp>1){
     const n=Math.min(2,u.hp-1);u.hp-=n;await this.ev('drain2',{t:u,n})
   }
 },
 async jyReward5(B){
   const r=B.garden2;
   if(r.sculpt&&B.j5.gate?.name==='越山海'){r.sculpt++;r.bounty+=4}
   if(this.jyA5('B_02')&&(B.elite||B.foes.some(o=>o.d.elite)))r.bounty+=7;
   if(this.jyA5('R_03'))r.bounty+=3;
   if(this.jyA5('R_05')&&r.sculpt)r.bounty+=12
 }
});

// 行动预告在出手前生成。蓄力、嘲讽、目标、弹药与首领形态均来自该局战斗状态。
Object.assign(Game.prototype,{
 jyIntent5(f){
   const id=f.d.jx,a=f.j5,it=f.it,n=f.n;
   if(!a||id==null)return;
   const team=this.up(),first=team[0],last=team.at(-1);it.title=f.d.art5;
   const aim=t=>{it.tg=t||it.tg||first};
   const area=(pow,title)=>{it.k='wide';it.tg=null;it.pow=pow;if(title)it.title=title};
   const dual=()=>{aim(it.tg);it.other=team.find(t=>t!==it.tg);it.pow=.8};
   const wait=(tag,title)=>{it.k='guard';it.tg=null;it.pow=0;it.title=title;it.tag5=tag};
   if(a.passenger||a.sleep||a.pieces||id===12||id===62){
     wait('hold',a.prop8?a.wait8?'即将逸散':'两动后逸散':a.passenger?'车中':a.sleep?'假死':id===62?'自缚':'剩 '+f.hp+' 段');return
   }
   if([4,28,67,83].includes(id)){
     if(!a.charge){it.tag5='charge';it.k='guard';it.title='蓄力 · '+f.d.art5;it.pow=0;aim(it.tg)}
     else if(id===83)area(1.52,'微光之触');
     else{it.pow=id===67?2.16:1.84;aim(this.B.team[a.aim]);it.title='锁定 · '+f.d.art5}
     return
   }
   switch(id){
   case 0:
     if(a.charge){area(1.58,'破桎而出');it.tag5='break'}
     else if(n%3===1)wait('barrier','蓄力 · 破桎而出');
     else{it.k='spl';it.title='纬地经天';it.pow=1.14;aim(first)}
     break;
   case 5:aim(team.find(t=>t.polarity!==f.polarity));break;
   case 13:it.k='spl';it.pow=.94;break;
   case 14:it.title='断刃 ×'+a.ammo;break;
   case 16:if(n%2===0&&a.spawn<2)it.title='召唤 · 饔';break;
   case 17:area(.64,'飘香 · 灼燃');break;
   case 18:if(a.ammo){aim(last);it.title='铜币';it.pow=1.58}break;
   case 19:aim(last);break;
   case 22:if(a.rush){it.pow=1.47;it.title='冲击'}break;
   case 24:it.k='spl';aim(team.find(t=>this.jyNear2(t)));break;
   case 26:aim([...team].sort((a,b)=>b.sh-a.sh)[0]);it.pow=1.24;break;
   case 32:aim(first);break;
   case 33:it.k='spl';it.pow=1.13;break;
   case 35:case 38:if(n%2===1)area(.8,'横扫');else it.pow=1.28;break;
   case 36:if(n%3===1)wait('lock','屏障');else dual();break;
   case 37:if(n%3===2)area(.96,'剧作家 · 迟滞');else{it.k='spl';it.pow=1.15}break;
   case 47:area(.76,'喷溅');break;
   case 49:case 58:aim(team.find(t=>t.s.frz||t.s.chill));if(a.phase===2)it.pow=1.4;break;
   case 53:if(n%2===1&&this.live().length>1)wait('gift','反自然馈赠');else area(.62,'寒流');break;
   case 54:if(a.cast===1)wait('snow','自我泯灭');else it.pow=1.18;break;
   case 55:if(!n)it.pow=1.45;break;
   case 60:if(!n)area(.65);break;
   case 61:case 75:dual();break;
   case 63:if(n%2===0)wait('trace','年代印痕');else area(.6+.16*this.B.j5.age,'印痕 · 引爆');break;
   case 65:if(n>=2)area(1.65,'自爆');else wait('race','疾行');break;
   case 66:if(n>=2)wait('run','携赃逃脱');break;
   case 69:if(a.phase>1)area(1,'扫射仪礼');else{it.title='劝谕仪礼';it.pow=1.23}break;
   case 73:it.title='冲撞';it.pow=1+(jyPin5(f)?0:Math.max(0,Math.min(.65,f.j2.speed/100)));break;
   case 76:area(.78,'束流传导');break;
   case 78:if(a.ammo){it.k='spl';it.title='溅射 · '+a.ammo+' 发';it.pow=1.19}break;
   case 79:if(a.ammo)area(.88,'弹射 · '+a.ammo+' 发');break;
   case 80:if(this.live().some(o=>o.d.jx===82&&o.hp<o.max))wait('blade','血归');break;
   case 81:if(n%2===1)area(.77);break;
   case 82:if(n%2===1)it.title='血归';break
   }
 },
 async jyWave5(f,power,magic,title,state){
   if(title)await this.jyNews2(f,title,'skill');
   for(const t of this.up()){
     await this.hurt(t,Math.max(1,f.atk*power-this.defense14(t,magic)),{by:f,small:1});
     if(!t.down&&state)await this.put(t,state,2,f)
   }
 },
 async jySpawn5(source,n,title,scale=.75){
   const B=this.B;
   // 保留原队列和原始格位，撤退不能将新召唤的生命记到已击倒者身上。
   if(B.foes.length>=4||B.j5.echo>=3)return false;
   const i=B.foes.length,f=this.mkFoe(jyKey5(n),i,B.sc*scale,B.sa*.87,B.lv);
   f.j2={stone:0,safe:false,hits:0,spent:0,paper:0,air:false,rush:0,spin:0,ate:-1,hook:0,speed:0,aura:false,stack:0};
   this.jyAdapt5(B,f);f.t=B.now+RT*.83;
   f.j5.summoned=1;B.j5.echo++;source.j5.spawn++;
   B.foes.push(f);this.intent(f);await this.ev('summon',{B,old:[],title,see:1});return true
 },
 // jy_foe8：器伥击破后碎成独立小件，逐段打碎，两动内没打完就逸散成一次全场术击。
 async jyDrop8(u){
   const B=this.B,s=u.j5&&u.d.jx!=null&&JY_PROPS8[u.d.jx];
   if(!s||u.ran||u.j5.prop8||!this.up().length)return;
   let [art,cn,n,hp]=s;if(u.d.jx===14)n=Math.max(1,u.j5.ammo);
   const all=n*hp,room=Math.max(1,5-this.live().length),count=Math.min(n,room);
   for(let i=0;i<count;i++){
     const f=this.mkFoe(jyKey5(12),B.foes.length,B.sc,B.sa,B.lv);
     f.cn=cn;if(art)f.d={...f.d,id:'enemy_'+art+'_jy8',cn};
     f.d={...f.d,art5:'逸散',tip:'不会攻击。每命中一格打碎一段，多出的命中接着打下一件。两动内没打碎就逸散，全队承受术击。'};
     f.j2={stone:0,safe:false,hits:0,spent:0,paper:0,air:false,rush:0,spin:0,ate:-1,hook:0,speed:0,aura:false,stack:0};
     f.polarity=u.polarity;this.jyAdapt5(B,f);
     f.hp=f.max=Math.floor(all/count)+Number(i<all%count);
     f.def=f.res=0;f.atk=u.atk*Math.min(.45,.95/count);f.j5.prop8=1;f.j5.from8=u.i;f.j5.wait8=0;
     f.t=B.now+this.gap(f)+i*2;B.foes.push(f);this.intent(f)
   }
   await this.ev('summon',{B,old:[],title:u.cn+' · 碎落 '+cn+(count>1?' ×'+count:''),see:1})
 },
 async jyBurst8(f){
   await this.jyWave5(f,1,true,'逸散 · '+f.cn);
   if(f.hp>0)await this.jyLeave5(f)
 },
 async jyTravel5(f){
   for(const u of this.B.foes)if(u.j5?.passenger===f.i+1&&u.hp>0){
     u.j5.passenger=0;u.j2.safe=false;u.t=this.B.now+12+u.i*3;this.intent(u);await this.jyNews2(u,'乘客下车','attack')
   }
 },
 async jyLeave5(f){
   f.gone=1;f.hp=0;f.ran=1;await this.ev('die',{u:f});await this.jyBanner2()
 },
 async jyEnemy5(f,it){
   const id=f.d.jx,a=f.j5,B=this.B,p=B.j5;
   if(!a||id==null)return false;
   p.casts++;
   switch(it.tag5){
   case 'hold':return true;
   case 'charge':
     a.charge=1;a.aim=B.team.indexOf(it.tg);
     await this.jyNews2(f,'蓄力 · '+f.d.art5,'skill',it.tg);return true;
   case 'barrier':
     f.sh+=Math.round(.18*f.max);a.charge=1;await this.jyNews2(f,'破桎而出 · 击破屏障可中断','skill');return true;
   case 'break':
     a.charge=0;
     if(!f.sh){await this.jyNews2(f,'破桎而出 · 已中断');return true}
     f.sh=0;return false;
   case 'lock':
     f.sh+=Math.round(.095*f.max);await this.jyNews2(f,'伤心的大锁 · 屏障','skill');
     if(!a.spawn)await this.jySpawn5(f,34,'骇笑看客');
     return true;
   case 'gift':
     for(const member of this.live())if(member!==f){member.up=30;member.upN=2;member.j2.rush=2}
     await this.jyNews2(f,'反自然馈赠','skill');return true;
   case 'snow':
     a.cast=2;f.j2.speed+=44;await this.jyNews2(f,'自我泯灭 · 寒潮','skill');
     for(const t of this.up())await this.put(t,'chill',2,f);
     return true;
   case 'trace':
     p.age=Math.min(5,p.age+2);await this.jyNews2(f,'年代印痕 ×'+p.age,'skill');return true;
   case 'race':
     f.j2.speed+=42;await this.jyNews2(f,'疾行 · '+(3-f.n)+' 动后自爆','move');return true;
   case 'run':
     await this.jyNews2(f,'携赃逃脱','move');await this.jyLeave5(f);return true;
   case 'blade':{
     const u=this.live().find(t=>t.d.jx===82);
     if(u){u.hp=Math.min(u.max,u.hp+Math.round(u.max*.18));await this.jyNews2(f,'凝血之刃 · 血归','move',u);await this.jyLeave5(f);return true}
   }}
   if(a.charge){a.charge=0;if(id===28)f.j2.rush=2}
   if(id===0&&a.phase>1){
     const t=this.up().at(-1);
     if(t)await this.hurt(t,Math.max(1,this.raw(f,t,.66)),{by:f,small:1})
   }
   if(id===16&&f.n%2===1&&a.spawn<2)await this.jySpawn5(f,20,'废食 · 饔');
   if(id===18){
     if(a.ammo)a.ammo--;
     else{const u=this.live().find(o=>o.d.jx===20);if(u){a.ammo++;await this.jyNews2(f,'捕食 · 铜币','skill',u);await this.jyLeave5(u)}}
   }
   if(id===22)a.rush=0;
   if(id===52&&f.n===1)f.j2.speed-=55;
   if(id===60&&f.n===1)p.age=Math.min(5,p.age+1);
   if(id===63){it.pow=.6+.16*p.age;p.age=0}
   if(id===65){
     await this.jyWave5(f,1.4,false,'自动机 · 自爆');
     await this.jyLeave5(f);return true
   }
   if(id===69&&!a.spawn)await this.jySpawn5(f,65,'自动自卫仪礼');
   if(id===73&&!jyPin5(f))f.j2.speed=Math.min(78,f.j2.speed+18);
   if(id===75||id===76)for(const u of this.live())if(u.d.jx===74&&!u.j5.used){
     u.j5.used=1;u.def=Math.max(0,u.def-5);u.res=Math.max(0,u.res-4);await this.jyNews2(u,'重整束流 · 双抗下降')
   }
   if((id===78||id===79)&&a.ammo>0)a.ammo--;
   return this.done(B)
 },
 async jyStrike5(f,t,q){
   const id=f.d.jx,a=f.j5,v=t.j5,p=this.B.j5;
   if(!v||t.down||f.hp<=0||id==null||!a)return;
   a.strikes++;
   if(id===0||id===4){t.polarity^=1;await this.jyNews2(t,'反相 · '+jySide(t.polarity))}
   if(id===8||id===17)await this.put(t,'burn',id===8?Math.min(8,1+2*a.strikes):2,f);
   if((id===14||id===77)&&a.ammo>0){
     a.ammo--;await this.hurt(t,Math.max(1,this.raw(f,t,.48)),{by:f,small:1})
   }
   if(id===24&&p.poison)await this.hurt(t,Math.max(1,f.atk*.35-this.defense14(t,true)),{by:f,small:1});
   if(id===26&&t.sh)t.sh=Math.max(0,t.sh-Math.round(f.atk*.6));
   if([31,34,35,38].includes(id)){
     if(++v.neural>=2){v.neural=0;await this.gsp(t,-2);await this.put(t,'stun',1,f)}
     else await this.jyNews2(t,'神经损伤 · 1/2')
   }
   if(id===37&&f.n%3===0)await this.push(t,31);
   if(id===39&&!a.spawn)await this.jySpawn5(f,48,'投嗣 · 骨海漂流体');
   if([40,42,48,56].includes(id)){v.erosion=Math.min(4,v.erosion+1);await this.jyNews2(t,'侵蚀 ×'+v.erosion)}
   if(id===45&&a.anger<5){f.atk*=1+.14/(1+.14*a.anger);a.anger++}
   if(id===53||id===54)await this.put(t,'chill',2,f);
   if(id===61||id===67){
     if(++v.necrosis>=2){v.necrosis=0;await this.gsp(t,-2);await this.put(t,'weak',2,f)}
     else await this.jyNews2(t,'凋亡损伤 · 1/2')
   }
   if(id===64)p.age=Math.min(5,p.age+1);
   if(id===66&&!t.m.merc&&t.m.coin){
     const n=Math.min(t.m.coin,4);t.m.coin-=n;(f.loot??=[]).push([t.m,n]);await this.jyNews2(f,'窃取 '+n+' 锭','attack',t)
   }
   if(id===69)v.slip=1;
   if(id===82&&f.n%2===0){await this.put(t,'stun',1,f);await this.put(t,'burn',3,f)}
 }
});

Object.assign(Game.prototype,{
 async jyDodge5(f,t,c){
   const a=f.j5,i=f.d.jx;
   if(!a||c.tr||jyPin5(f)||a.pieces)return false;
   let p=0;
   if(i===46)p=.34;
   if(i===25&&this.B.j5.poison)p=.38;
   if(i===83&&!a.charge)p=.46;
   if([35,38].includes(i)&&!this.jyNear2(t))p=.36;
   if(f.j2.air&&(i===40||i===50)&&this.jyNear2(t))p=.38;
   if(i===79&&a.phase>1)p=.22;
   if(p&&this.R()<p){await this.ev('dodge',{u:f});return true}
   return false
 },
 async jyAfter5(u,d,o,abs){
   const a=u.j5,B=this.B,p=B.j5,h=k=>this.jyA5(k),t=o.by;
   if(!a||d+abs<=0)return;
   if(!u.foe){
     if(u.hp>0&&t?.foe&&!a.advance&&(h('F_18')||h('F_29'))){
       a.advance=1;await this.push(u,-35*h('F_18')-26*h('F_29'))
     }
     return
   }
   const i=u.d.jx,hero=t&&!t.foe&&t.j5;
   a.hits++;
   if(hero){
     if(this.jyNear2(t))a.lastHit=B.round;
     if(h('F_22')&&t.j5.meter<2&&o.c){t.j5.meter++;await this.gsp(t,1)}
     if(i===49&&u.hp>0){await this.put(t,'chill',this.hpr(u)<.5?3:2,u)}
   }
   if(u.hp<=0||jySpecial2(u))return;
   if(h('U_1')||h('U_2'))u.def=Math.max(0,u.def-2*h('U_1')-4*h('U_2'));
   if(i===71||i===72){u.def=Math.max(0,u.def-2);u.res=Math.max(0,u.res-2)}
   if((i===21&&!a.used)||i===22&&!a.rush){
     a.rush=1;a.used=1;u.j2.rush=2;await this.push(u,-19);await this.jyNews2(u,'奔跑','move')
   }
   if(i===31&&a.hits===3){
     for(const f of this.live())f.j2.rush=2;
     await this.jyNews2(u,'绯红歌伶 · 加速','skill')
   }
   if(i===38&&hero&&this.jyNear2(t)&&!a.spawn)await this.jySpawn5(u,35,'卢西恩 · 不祥幻影',.54);
   if(u.hp<=u.max*.5&&!a.used){
     a.used=1;
     if(i===27)await this.jyTravel5(u);
     if(i===30)u.j2.speed+=38;
     if(i===51){u.atk*=1.32;await this.jyNews2(u,'木裂 · 重斩','attack')}
     if(i===54){a.cast=1;this.intent(u)}
     if(i===68){
       const mate=this.live().find(f=>f!==u);
       if(mate){const next=u.t;u.t=mate.t;mate.t=next}
       await this.jyWave5(u,.46,false,'预见末日 · 换位');const x=this.up()[0];if(x)await this.put(x,'stun',1,u)
     }
   }
   if(hero&&o.c?.sk&&h('E_29')&&a.pushed!==B.round){a.pushed=B.round;await this.push(u,24)}
   if(hero&&o.c?.sk&&h('E_30')){a.pull=2;t.j2.hook=2}
   if(hero&&o.c&&h('F_19')&&this.jyNear2(t)&&u.hp>1){
     const loss=Math.min(u.hp-1,Math.ceil(u.hp*.12));u.hp-=loss;t.m.dmg+=loss
   }
 },
 async jyDefeat5(u,o){
   const B=this.B,p=B.j5,a=u.j5,h=k=>this.jyA5(k);
   if(!a)return false;
   if(!u.foe){
     if(h('F_21')&&!p.revive&&!u.m.merc){
       p.revive=1;u.hp=Math.max(1,Math.round(this.maxhp(u.m)*.35));u.fell=1;u.polarity=this.r(2);
       await this.jyNews2(u,'人间长存 · '+jySide(u.polarity));await this.ev('revive',{u});return true
     }
     if(h('F_28')&&!p.fall){
       p.fall=1;
       for(const t of this.up())if(t!==u){await this.sh(t,16,t,1);await this.gsp(t,2)}
     }
     if(o.by?.d?.jx===67)o.by.j5.charge=1;
     return false
   }
   if(a.prop8){
     u.gone=u.ran=1;await this.ev('die',{u});
     // 多出来的命中段数接着打同一堆里的下一件。
     const next=a.over>0&&o.by&&!o.by.foe&&!o.by.down?this.live().find(f=>f.j5?.prop8&&f.j5.from8===a.from8):null;
     if(next)await this.hurt(next,a.over,{by:o.by,c:{...o.c,multi:0,chase:0,k:a.over,sk:0},small:1,noBleed:1});
     else await this.jyBanner2();
     return true
   }
   const id=u.d.jx,hero=o.by&&!o.by.foe?o.by:null;
   if(!a.pieces){
     if(id===27)await this.jyTravel5(u);
     if(id===23||id===25){p.poison++;await this.jyNews2(u,'田地 · 病害')}
     if(id===9||id===57)await this.jyWave5(u,.65,true,'爆散 · 寒冷','chill');
     if(id===2){
       const combo=this.live().some(f=>f.d.jx===2&&f.polarity!==u.polarity);
       await this.jyWave5(u,combo?1.12:.58,true,combo?'异相 · 爆散':'得意 · 爆散')
     }
     if(id===72)await this.jyWave5(u,.93,false,'弹射 · 自爆');
     const pieces=!this.jyF&&({6:3,7:1,8:1,9:2,10:2,11:1,13:4,14:Math.max(1,a.ammo),20:1})[id];
     if(pieces){
       a.pieces=pieces;u.hp=u.max=pieces;u.it=null;u.atk=0;u.def=u.res=0;u.s=S0();u.sh=0;
       this.intent(u);await this.jyNews2(u,'本体 · '+pieces+' 段');return true
     }
   }
   if(id===41||id===42){
     const mate=B.foes.find(v=>v!==u&&v.hp>0&&v.d.jx===(id===41?42:41));
     if(mate&&!mate.j5.sleep){
       u.hp=1;u.sh=0;u.s=S0();u.j2.safe=true;a.sleep=B.round+2;this.intent(u);
       await this.jyNews2(u,'假死 · 两轮内击破另一半','die');return true
     }
     if(mate?.j5.sleep){
       mate.gone=1;mate.j2.safe=false;mate.hp=0;mate.j5.sleep=0;
       await this.ev('die',{u:mate})
     }
   }
   if([0,49,69,79,82].includes(id)&&a.phase===1){
     a.phase=2;a.charge=0;u.s=S0();u.sh=0;u.it=null;u.t=Math.max(u.t,B.now+.52*RT);
     u.hp=Math.max(1,Math.ceil(u.max*(id===69?.62:.55)));u.atk*=1.13;u.j2.speed+=9;
     if(id===0)u.polarity^=1;
     if(id===79)a.ammo=5;
     if(id===82){
       for(const v of this.live())if(v.d.jx===80){
         u.hp=Math.min(u.max,u.hp+Math.round(u.max*.18));await this.jyLeave5(v)
       }
     }
     p.turns++;this.intent(u);
     await this.jyNews2(u,u.d.art5+' · 再起','change5');return true
   }
   if(id===61)await this.jySpawn5(u,62,'饮泣之刺');
   if(id===44||id===21||id===62)B.garden2.bounty+=id===44?10:id===21?7:5;
   if(h('F_25'))for(const t of this.up())await this.gsp(t,2);
   return false
 }
});
