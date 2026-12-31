/* 藏钱木盒。钱名、币制、图和钱文来自 JY_DATA2.cash，下面是远征回合制效果。
 * 钱盒、已投快照分开。换出不会追溯改写当前三席的晦明和战斗效果。 */
const JY_EFFECT5={
 B_01:'空白。可凑衡钱或花衡厉三制。',
 B_02:'精英与领袖生命、攻击 +15%。击破精英队另得 7 锭。',
 B_03:'精英与领袖加速 25%。战斗经验 +38%。',
 B_04:'精英与领袖物防 +5。全队术伤 +45%。',
 B_05:'精英与领袖法抗 +5。全队物伤 +45%。',
 B_06:'立即得 6 锭。投后归为大炎通宝。',
 B_07:'下场战斗全员屏障 +16。投后归为大炎通宝。',
 B_08:'全队理智 +2。投后归为大炎通宝。',
 B_09:'全队回复四成生命，下场屏障 +12。投后归为大炎通宝。',
 B_10:'敌人生命 −25%，按段计数者除外。投后归为大炎通宝。',
 F_01:'右翼攻击 +55%。',F_02:'右翼加速 55%。',F_03:'右翼获得相当于生命上限 65% 的屏障。',F_04:'右翼受到的伤害 −45%。',
 F_05:'左翼受到的伤害 −45%。',F_06:'左翼加速 55%。',F_07:'左翼获得相当于生命上限 65% 的屏障。',F_08:'左翼攻击 +55%。',
 F_09:'两翼攻击、速度各 +19%。',F_10:'全队攻击 +18%。此钱每多投一次再加 8%，至多 +34%。',
 F_11:'全队屏障 +10。每多投一次再加 4，至多 +22。',
 F_12:'全队减伤 28%，重复投出至多 40%。开场受寒冷。',
 F_13:'全队加速 46%，每多投一次少 8%，最低 14%。',
 F_14:'全队屏障 +23，每多投一次少 4，最低 +7。',
 F_15:'敌人生命 −32%，我方易伤 25%。按段计数者除外。',
 F_16:'全队攻击 +46%，敌人攻击 +22%。',F_17:'全队闪避 +32%，敌人加速 23%。',
 F_18:'每轮首次受击推进行动 35。中位干员攻击 −20%。',
 F_19:'敌人生命 +28%。遭近身攻击后流失 12% 当前生命。',
 F_20:'每轮敌人速度随机 +36% 或 −48%。',
 F_21:'每场首次倒下的干员以 35% 生命再起，随机反转晦明。敌人生命 +12%。',
 F_22:'命中时每轮至多回复 2 技力。初始技力 −1。',
 F_23:'每轮全队技力 +1，普通攻击伤害 −20%。',
 F_24:'初始技力 +4，全队速度 −14%。',F_25:'每次击倒敌人全队技力 +2。初始技力 −1。',
 F_26:'身处是非境或终局时全队加速 49%，在大地图作战时减速 15%。',
 F_27:'每轮独立判定各席技力 +3 或 −1。',
 F_28:'首个倒下的干员使其他队员获得 16 屏障、2 技力。',
 F_29:'每轮首次受伤立即加快 26 行动值。',F_30:'打乱各席攻击倍率，分别获得 +70%、+28%、−22%。',
 F_31:'全队减伤 19%，屏障 +10。速度 −12%。',F_32:'全队攻击 +37%，每动结束失去 2 点生命，最低为 1。',
 P_01:'每轮敌人流失 8% 最大生命，按段计数者除外。晦相干员流失 5% 生命。',
 P_02:'全队加速 55%，每轮随机一席受沙暴影响，伤害 −55%。',
 E_01:'先付至多 12 锭。每投出一枚厉钱收回 6 锭。',
 E_02:'未投出的钱变为随机厉钱。此钱归为大炎通宝。',
 E_03:'每枚在盒衡钱为全队提供 7% 攻击，至多 42%。',
 E_04:'投出后将同投的其他钱变为随机花钱。',
 E_05:'末位干员攻击、速度 +35%，屏障 +15，初始技力 +2。',
 E_06:'入盒时投钱人损失一成生命，最低为 1。投出全队屏障 +24。',
 E_07:'敌人攻击 +18%。入盒后每胜一战储一件饰品，换出时领取，最多 2 件。',
 E_08:'投出全队理智 +1。持有时探访非战节点储存饰品，换出时领取，最多 2 件。',
 E_09:'得 8 锭。换出时每支付 12 锭换一件饰品，至多 2 件。',
 E_10:'换出得 2 件饰品，每投出一次减 1。投出后全队攻击 +30%，敌人加速 14%。',
 E_11:'每投出一次储一件饰品，换出时领取，至多 2 件。',
 E_12:'加速 45%，每换钱一次少 5%，最低 10%。',
 E_13:'加速 10%，每换钱一次增加 5%，至多 50%。',
 E_14:'投出全队回复 12 生命，此后每战屏障 +6。',
 E_15:'所有干员初始技力 +2，首动提前 12。',
 E_16:'敌人每受一次伤，法抗 −2。',E_17:'全队攻击 −20%，加速 62%。',
 E_18:'下次拾遗多得一枚随机通宝。下次投钱前限一次。',
 E_19:'左翼加速 50%。',E_20:'右翼加速 50%。',E_21:'明相干员加速 34%。',E_22:'晦相干员加速 34%。',
 E_23:'入盒得 4 锭。压在钱盒底部，无法投出。',
 E_24:'投钱人损失两成生命，最低为 1，换一件饰品。投后归为大炎通宝。',
 E_25:'每次投出损失 8% 生命，攻击 +36%，重复投出至多 +52%。',
 E_26:'所有干员屏障 +39。屏障耗尽后易伤 35%。',
 E_27:'在盒时战斗经验 −50%。投出全队立即获得 28 经验，投后归为大炎通宝。',
 E_28:'无法投出。换出时全队回复 22 点生命、2 理智，换钱人获得一张车票。',
 E_29:'技能命中可击退目标 24 行动值，单敌每轮一次。敌人加速 9%。',
 E_30:'技能牵引目标，令其近身且易伤 35%，同场全队受到伤害 +10%。',
 R_01:'入盒全队回复 12 点生命。安全的角落可改选拾遗。',
 R_02:'每战屏障 +14，胜利后各失去 3 点生命，最低为 1。',
 R_03:'每场首轮全队获得「聚宝斋」屏障 12，胜利另得 3 锭。',
 R_04:'初访非战节点得 2 锭、1 理智，最多 5 次。',
 R_05:'雕伥生命 +55%，击破后另得 12 锭与一张车票。',
 R_06:'入盒得 8 锭。易与减价 3 锭，且必出一枚有品相的通宝。',
 R_07:'入盒得 23 锭。投出扣至多 9 锭，全队攻击 +26%。',
 R_08:'每持有 4 锭得 1 锭，至多 16 锭。',R_09:'在盒时战斗经验 +30%。投出敌人攻击、速度 +20%，投后归为大炎通宝。',
 R_10:'按开战屏障获得额外防护。每有 1 屏障，减伤 2%，至多 28%。',
 R_11:'投钱时全队每有 2 锭加速 2%，至多 32%。',
 R_12:'可将一个相邻普通节点改成引光，进境探明更远一层。',
 R_13:'入盒获得下场屏障 +26。投出后每探一处非战节点，该屏障 −2。',
 R_14:'可将一个相邻普通节点改成易与。',R_15:'可将一个相邻普通节点改成拾遗。下次进境额外探明两层。',
 U_1:'敌人物防 +8，每次命中再减 2。筹谋可升级为移山繁。',
 U_2:'敌人物防 +6，每次命中再减 4，物防最低为零。',
 U_3:'随机一席攻击 +65%，技力 +2，屏障 +18，首动推迟 18。筹谋可升级。',
 U_4:'随机两席攻击 +65%，技力 +2，屏障 +18。',
 U_5:'可重新生成一个相邻普通节点。筹谋可升级。',
 U_6:'可重置两个相邻普通节点。下次进境额外探明两层。',
 U_7:'每战胜利回复全队 5 点生命。筹谋可升级。',
 U_8:'每场屏障 +8。每战胜利回复全队 9 点生命。',
 U_9:'每胜一战全队回复 6 点生命。每个新非战节点使下场屏障 +3，累计至多 30。',
 S_1:'下一场作战敌人生命、攻击 +20%，胜利获得额外饰品。投后归为大炎通宝。',
 S_2:'得一张车票，下次入境多探两层。投后归为大炎通宝。',
 S_3:'本次投钱与非战节点的钱效获得的源石锭额外 +1，屏障额外 +4。投后归为大炎通宝。',
 S_4:'下一场胜利额外获得一件高阶武器。投后归为大炎通宝。',
 S_5:'入盒获得一张车票，投出后每次易与全队理智 +1。投后归为大炎通宝。',
 S_6:'开战向随机敌人降下九段落雷，同时灼伤随机一席。投后归为大炎通宝。',
 S_7:'在盒时，走到的房间额外接通南北路径。投出扣至多 5 锭。',
 S_8:'持有时，每个首次到达的非战节点得 2 锭。投后归为大炎通宝。'
};
const JY_MINT5=Object.keys(JY_DATA2.cash);
if(JY_MINT5.length!==106||JY_MINT5.some(k=>!JY_EFFECT5[k]))throw Error('通宝钱谱缺项');
const JY_PATINA5={
 锈色:'投出后初访非战节点得 1 锭，至多五次。',存护:'入盒时，下场全队屏障 +8。',入幻:'入盒时全队理智 +1。',
 引光:'入盒时，下次入境额外探明两层。',巡游:'投出后首次战胜得一张车票。',相合:'可充当任意币制，取能成立的组合。',
 易变:'投出后变为随机通宝。',易花:'投出后变为随机花钱。',易厉:'投出后变为随机厉钱。',受引:'留在盒中时有 30% 概率额外投出。'
};
const JY_PATINAS5=Object.keys(JY_PATINA5),JY_UP5={U_1:'U_2',U_3:'U_4',U_5:'U_6',U_7:'U_8'};
const jyPlayable5=k=>k!=='E_23'&&k!=='E_28';
const jyCash5=(k,p='')=>({k,p,n:0,v:0});
function jyBox5(){
 const bag=['F_10','B_07','F_09','F_01','F_16','F_17'].map(k=>jyCash5(k));
 return {bag,seen:bag.map(o=>o.k),active:[],last:[],free:0,exchanges:0,light:0,wards:0,
  risk:0,coins:0,changes:{},calm:0,rust:0,ticket:0,repeat:0,fights:0,total:0,streak:0,rare:0,
  lastDay:0,power:0,slots:8,log:[],stats:{gain:0,loss:0,scout:0}}
}
function jyComb5(list){
 const counts=JY_KINDS2.map(t=>list.filter(o=>o.p!=='相合'&&JY_DATA2.cash[o.k].kind===t).length);
 const wild=list.filter(o=>o.p==='相合').length;
 const mono=counts.findIndex(n=>n+wild>=3);
 const mix=counts.filter(n=>!n).length<=wild,pair=counts.findIndex(n=>n+wild>=2);
 if(mono===0)return {id:1,name:'三花',desc:'全队攻击 +17%，每轮回复 3 点生命。'};
 if(mono===1)return {id:2,name:'三衡',desc:'全队速度 +16%，开战屏障 +15。'};
 if(mono===2)return {id:3,name:'三厉',desc:'全队攻击 +36%，敌人攻击 +16%，胜利经验 +45%。'};
 if(mix)return {id:4,name:'花 · 衡 · 厉',desc:'全队攻击、速度各 +12%，初始技力 +1。'};
 if(pair>=0)return [{id:5,name:'双花',desc:'全队攻击 +11%。'},{id:6,name:'双衡',desc:'全队屏障 +10。'},{id:7,name:'双厉',desc:'全队攻击 +21%，受到伤害 +10%。'}][pair];
 return {id:0,name:'通宝',desc:'选三枚钱。'}
}
const jyOracle5=a=>a?.length===3&&a.every(n=>n===a[0])?(a[0]?'三明 · 全队攻击 +10%':'三晦 · 全队屏障 +9'):'明相攻击 +6%　晦相屏障 +5';
// 消耗后留下的大炎通宝也记入钱谱。空白衡钱能凑组合，但不会再加一次收集护持。
const jyStock5=b=>b.seen.length-Number(b.seen.includes('B_01'));
const jyCover5=b=>Math.min(29,4+Math.floor(jyStock5(b)*1.42));
const jyRecovery5=b=>Math.min(6,Math.floor(jyStock5(b)/3));
const jyPicks5=b=>b.bag.flatMap((o,i)=>jyPlayable5(o.k)?[i]:[]);
const jyValue5=k=>({F_10:97,F_09:90,R_11:89,F_11:89,F_13:85,F_21:84,U_4:99,U_3:82,F_14:84,
 F_16:80,F_17:78,B_10:85,F_07:74,F_03:74,B_07:79,E_03:83,E_13:82,E_04:57,F_22:81,F_31:77,U_8:86,S_4:93,S_6:90,
 R_03:86,E_16:75,B_01:4,E_28:32,E_23:15,E_27:25,S_7:40,R_09:59,E_02:15,R_07:50}[k]||({'花钱':69,'衡钱':49,'厉钱':38}[JY_DATA2.cash[k].kind]));
function jyPlan5(b){
 const ids=jyPicks5(b);let value=-Infinity,best=[];
 for(let a=0;a<ids.length-2;a++)for(let i=a+1;i<ids.length-1;i++)for(let j=i+1;j<ids.length;j++){
   const candidate=[ids[a],ids[i],ids[j]],items=candidate.map(v=>b.bag[v]);
   const score=items.reduce((s,o)=>s+jyValue5(o.k),0)+[0,32,29,15,30,8,9,10][jyComb5(items).id];
   if(score>value){best=candidate;value=score}
 }
 return best
}

function jyAllowed5(box,o,index){
 if(!o||!JY_DATA2.cash[o.k]||!Number.isInteger(index)||index<0||index>box.bag.length||index>=box.slots)return false;
 if(box.bag.some((v,i)=>v.k===o.k&&i!==index))return false;
 return jyPicks5(box).length+Number(jyPlayable5(o.k))-Number(!!box.bag[index]&&jyPlayable5(box.bag[index].k))>=3
}
const jyNew5=(b,k)=>{if(!b.seen.includes(k))b.seen.push(k)};
const jyMerge5=(k,p)=>p==='相合'||JY_DATA2.cash[k].kind==='厉钱';
Object.assign(Game.prototype,{
 jyA5(k){return !!this.sx.jy.cash?.includes(k)},
 jyHeld5(k){return this.sx.jy.box5.bag.some(o=>o.k===k)},
 jyReady5(m){
   const j=this.sx.jy;
   return !m.dead&&(!j.coins?m.cell===this.map.sites.听运亭&&this.q(m).x?.t==='town'&&!this.q(m).x.sg:
     j.cast!==this.day||j.box5.free>0)
 },
 jyCredit5(m,n){
   const b=this.sx.jy.box5;
   if(n>0&&this.jyA5('S_3'))n++;
   n=Math.max(-m.coin,n);m.coin+=n;
   if(n>0)b.stats.gain+=n;else b.stats.loss-=n;
   return n
 },
 jyHeal5(n,pct=false){for(const m of this.crewA)this.heal(m,pct?this.maxhp(m)*n:n)},
 jyMind5(n){for(const m of this.crewA)this.san(m,n)},
 jyJewel5(m,n,high=false){
   const items=[];
   for(let i=0;i<n;i++)items.push(this.gear(high?4:2+this.r(2),w=>w.k===(high?'w':'r')));
   return this.share(this.crewA,items.filter(Boolean))
 },
 jyChange5(o,type){
   const b=this.sx.jy.box5;
   const filter=k=>jyPlayable5(k)&&(!type||JY_DATA2.cash[k].kind===type)&&k!==o.k&&k!=='B_01'&&!b.bag.some(t=>t.k===k);
   const k=this.pick(JY_MINT5.filter(filter));
   Object.assign(o,jyCash5(k));jyNew5(b,k)
 },
 async jyCast5(m){
   if(!this.jy5||!this.jyReady5(m))return false;
   const j=this.sx.jy,b=j.box5;
   const d={first:!j.coins,bonus:j.cast===this.day,where:this.q(m).x?.n||'界园'};
   if(this.jyL)d.lend=this.jyLoanL(m);
   const a=await this.ask(m,'jyCast5',d);
   if(!Array.isArray(a?.ids)||a.ids.length!==3||new Set(a.ids).size!==3||!a.ids.every(i=>Number.isInteger(i)&&jyPicks5(b).includes(i)))return false;
   const slots=[...a.ids],spare=jyPicks5(b).filter(i=>!slots.includes(i));
   if(a.risk&&(!spare.length||a.risk!==1))return false;
   const loan=this.jyL&&a.willow!==undefined;
   if(loan&&(!d.lend||!this.jyLoanL(m)||!Number.isInteger(a.willow)||a.willow<0||a.willow>2))return false;
   if(this.jyL&&j.liu.credit){
     if(!d.bonus&&b.free>0)b.free--;
     j.liu.credit=0
   }
   if(d.bonus)b.free--;
   const extra=a.risk?this.pick(spare):spare.find(i=>b.bag[i].p==='受引'&&this.R()<.3);
   if(extra!==undefined)slots.push(extra);
   b.risk=a.risk?1:0;b.last=slots;b.lastDay=this.day;b.streak=0;
   b.active=slots.map(i=>({...b.bag[i]}));
   j.coins=slots.slice(0,3).map(()=>this.r(2));j.by=m.i;j.cast=this.day;j.times++;
   j.cash=b.active.map(o=>o.k);
   for(const k of j.cash)j.draws[k]=(j.draws[k]||0)+1;
   const h=k=>this.jyA5(k),count=p=>b.active.filter(o=>o.p===p).length;
   j.cap=Math.min(32,2*Math.floor(this.team.reduce((n,o)=>n+o.coin,0)/2));
   b.power=Math.min(42,7*b.bag.filter(o=>JY_DATA2.cash[o.k].kind==='衡钱'||o.p==='相合').length);
   b.coins=b.active.filter(o=>jyMerge5(o.k,o.p)).length;
   b.changes={trade5:+h('R_14'),lamp5:+h('R_12'),coin5:+h('R_15'),choose:+h('U_5')+2*h('U_6')};
   b.rust=count('锈色');b.ticket=count('巡游');b.repeat=+h('E_18');b.calm=0;
   b.wards=Math.min(64,b.wards+16*h('B_07')+12*h('B_09'));
   b.light=Math.min(6,b.light+2*(h('U_6')+h('R_15')+h('S_2'))+h('R_12'));
   const before=m.coin;
   if(h('E_01')){this.jyCredit5(m,-12);this.jyCredit5(m,6*b.coins)}
   if(h('R_07'))this.jyCredit5(m,-9);
   if(h('S_7'))this.jyCredit5(m,-5);
   if(h('B_06'))this.jyCredit5(m,6);
   if(h('E_09'))this.jyCredit5(m,8);
   if(h('R_08'))this.jyCredit5(m,Math.min(16,Math.floor(m.coin/4)));
   if(h('B_08'))this.jyMind5(2);
   if(h('E_08'))this.jyMind5(1);
   if(h('E_14'))this.jyHeal5(12);
   if(h('B_09'))this.jyHeal5(.4,true);
   if(h('E_25'))this.lash(m,.08);
   if(h('E_27'))this.exp(this.crewA,28);
   if(h('S_2'))this.add(m,'ticket');
   if(h('E_24'))this.lash(m,.20);
   b.log.push([this.day,m.i,[...j.cash],[...j.coins],b.risk]);if(b.log.length>18)b.log.shift();
   for(const [i,o] of b.bag.entries()){
     if(!slots.includes(i)){if(h('E_02')&&jyPlayable5(o.k))this.jyChange5(o,'厉钱');continue}
     o.n++;
     if(o.k==='E_11')o.v=Math.min(2,o.v+1);
     if(h('E_04')&&o.k!=='E_04')this.jyChange5(o,'花钱');
     else if(['易变','易花','易厉'].includes(o.p))this.jyChange5(o,o.p==='易花'?'花钱':o.p==='易厉'?'厉钱':'');
     else if(/^B_(06|07|08|09|10)$/.test(o.k)||['E_02','E_24','E_27','R_09'].includes(o.k)||/^S_[1234568]$/.test(o.k)){
        Object.assign(o,jyCash5('B_01'));jyNew5(b,'B_01')
      }
   }
   if(loan)await this.jyFutureL(m,a.willow,m.coin-before);
   this.rememberGoals();await this.ev('jyToss5',{m,coins:[...j.coins],delta:m.coin-before,see:1});
   if(h('E_24'))await this.jyJewel5(m,1);
   return true
 },
 async jyRelease5(m,o){
   if(!o)return;
   const k=o.k;
   if(k==='E_28'){this.jyHeal5(22);this.jyMind5(2);this.add(m,'ticket')}
   if(k==='E_09'){
     const n=Math.min(2,Math.floor(m.coin/12));this.jyCredit5(m,-n*12);if(n)await this.jyJewel5(m,n)
   }
   const count=k==='E_10'?2-o.n:o.v;
   if(count>0&&['E_07','E_08','E_10','E_11'].includes(k))await this.jyJewel5(m,count)
 },
 jyAppraise5(m,o,first=true){
   const b=this.sx.jy.box5,k=o.k;
   if(first){
     if(k==='E_23')this.jyCredit5(m,4);
     if(k==='E_06')this.lash(m,.1);
     if(k==='R_01')this.jyHeal5(12);
     if(k==='R_06')this.jyCredit5(m,8);
     if(k==='R_07')this.jyCredit5(m,23);
     if(k==='R_13')b.wards=Math.min(64,b.wards+26);
     if(k==='S_5')this.add(m,'ticket')
   }
   if(o.p==='引光')b.light=Math.min(6,b.light+2);
   if(o.p==='入幻')this.jyMind5(1);
   if(o.p==='存护')b.wards=Math.min(64,b.wards+8);
   jyNew5(b,k)
 },
 async jyFind5(m,kind,rare=false,extra=false){
   const b=this.sx.jy.box5,trade=kind==='易与',size=extra?1:3;
   const pool=JY_MINT5.filter(k=>!this.jyHeld5(k)&&k!=='B_01');
   const offer=[];
   for(let i=0;i<size;i++){
     const k=pool.splice(this.r(pool.length),1)[0];
     const quality=i===0&&(rare||trade&&this.jyA5('R_06'))||this.R()<.28;
     const coin=jyCash5(k,quality?this.pick(JY_PATINAS5):'');
     offer.push({coin,cost:trade?Math.max(1,4+2*quality+2*(JY_DATA2.cash[k].kind==='花钱')-3*this.jyA5('R_06')):0})
   }
   const a=await this.ask(m,'jyTake5',{offer,kind,rare,extra});
   if(!Number.isInteger(a?.pick)||!offer[a.pick])return;
   const {coin,cost}=offer[a.pick],idx=a.put;
   if(!jyAllowed5(b,coin,idx)||m.coin<cost)return;
   const was=b.bag[idx];
   if(was||trade)b.exchanges++;
   if(cost)this.jyCredit5(m,-cost);
   b.bag[idx]={...coin};b.total++;
   if(coin.p)b.rare++;
   await this.jyRelease5(m,was);
   this.jyAppraise5(m,coin);
   if(trade&&this.jyA5('S_5'))this.jyMind5(1);
   await this.ev('jyPurse5',{m,text:'入盒 · '+JY_DATA2.cash[coin.k].name+(coin.p?'〔'+coin.p+'〕':'')+(cost?'　−'+cost+' 锭':''),key:coin.k});
   if(!extra&&!trade&&b.repeat>0){b.repeat--;await this.jyFind5(m,'拾遗',true,true)}
 },
 async jyScheme5(m){
   const j=this.sx.jy,b=j.box5;
   const pats=jyShuffle5(this,JY_PATINAS5).slice(0,3);
   const a=await this.ask(m,'jyImprove5',{pats});
   if(!a||a.act==='skip')return;
   if(a.act==='again'&&j.coins){
     if(j.cast===this.day)b.free=Math.min(2,b.free+1);
     if(this.jyCanCast(m))await this.jyCast5(m);
     return
   }
   const o=b.bag[a.slot];if(!Number.isInteger(a.slot)||!o)return;
   if(a.act==='up'&&JY_UP5[o.k]&&!this.jyHeld5(JY_UP5[o.k])){
     o.k=JY_UP5[o.k];jyNew5(b,o.k)
   }else if(a.act==='mint'&&pats.includes(a.p)&&o.p!==a.p){
     o.p=a.p;this.jyAppraise5(m,o,false)
   }else return;
   await this.ev('jyPurse5',{m,text:'筹谋 · '+JY_DATA2.cash[o.k].name+(o.p?'〔'+o.p+'〕':''),key:o.k})
 },
 async jyStep5(m,x,r){
   const b=this.sx.jy.box5,h=k=>this.jyA5(k);
   if(r==='lamp5')b.stats.scout++;
   for(const o of b.bag)if(o.k==='E_08')o.v=Math.min(2,o.v+1);
   let n=this.jyHeld5('S_8')?2:0;
   if(b.calm<5){
     if(h('R_04')){n+=2;this.san(m,1)}
     n+=b.rust;b.calm++
   }
   if(h('R_13'))b.wards=Math.max(0,b.wards-2);
   if(h('U_9'))b.wards=Math.max(b.wards,Math.min(30,b.wards+3));
   if(n){const value=this.jyCredit5(m,n);await this.ev('jyPurse5',{m,text:'通宝 · +'+value+' 锭'})}
 },
 async jySpoils5(m,B){
   const b=this.sx.jy.box5,h=k=>this.jyA5(k);
   b.fights++;
   for(const o of b.bag)if(o.k==='E_07')o.v=Math.min(2,o.v+1);
   if(h('R_02'))for(const o of this.crewA)o.hp=Math.max(1,o.hp-3);
   const life=(B.j5.combo?jyRecovery5(b):0)+5*h('U_7')+9*h('U_8')+6*h('U_9');
   if(life)this.jyHeal5(life);
   if(b.ticket){this.add(m,'ticket',b.ticket);b.ticket=0}
   if(h('R_05')&&B.garden2.sculpt)this.add(m,'ticket');
   if(B.j5.first&&h('S_1'))await this.jyJewel5(m,1);
   if(B.j5.first&&h('S_4'))await this.jyJewel5(m,1,true);
   if(B.den===3||B.sg||B.j5.chief||b.fights%3===1)await this.jyFind5(m,'战后拾遗',B.elite||!!B.sg||B.den===3)
 }
});
Object.assign(Brain.prototype,{
 jyCast5(m,d){
   const b=this.g.sx.jy.box5,ids=jyPlan5(b);
   // 真人在队时不替玩家花掉三次相遇。全自动小队可自行借盒。
   return this.g.jyL&&d?.lend&&!this.g.crewA.some(o=>o.human)?{ids,risk:0,willow:Math.max(0,ids.findIndex(i=>!b.bag[i].p))}:{ids,risk:0}
 },
 jyTake5(m,{offer}){
   const b=this.g.sx.jy.box5;let best=0,result={pick:-1};
   for(const [i,{coin,cost}] of offer.entries()){
     if(m.coin<cost+(cost?6:0))continue;
     for(let k=0;k<=b.bag.length;k++){
       if(!jyAllowed5(b,coin,k))continue;
       const o=b.bag[k],score=jyValue5(coin.k)+8*!!coin.p-(o?jyValue5(o.k)+6*!!o.p:0)-cost*1.6;
       if(score>best){best=score;result={pick:i,put:k}}
     }
   }
   return result
 },
 jyImprove5(m,{pats}){
   const g=this.g,b=g.sx.jy.box5;
   const up=b.bag.findIndex(o=>JY_UP5[o.k]&&!g.jyHeld5(JY_UP5[o.k]));
   if(up>=0)return {act:'up',slot:up};
   const p=['存护','相合','受引','入幻','巡游','锈色','引光'].find(k=>pats.includes(k));
   const slot=jyPlan5(b).find(i=>!b.bag[i].p);
   return p&&slot!==undefined?{act:'mint',p,slot}:g.sx.jy.coins?{act:'again'}:{act:'skip'}
 }
});
