const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../src/_load')('Game,GEAR,ITEMS,ST,SUBS,OPS');

const prev=['near16','thief16','relief17','crew17','vote17','supply20','support21','pyro22','comfort23','balance24','operative9'];
const fresh=[...prev,'brew25'];

function make(team,un=fresh,level=2){
 const g=new Game({seed:19,hard:1,team,me:0,un:[...un],ui:{ask:async()=>{},ev:async()=>{}}});
 for(const m of g.team){m.lv=level;m._s=null;m.hp=g.maxhp(m)}
 return g
}
function fight(g,foeKeys=['slime','slime']){
 const team=g.team.map(m=>g.unit(m));
 const foes=foeKeys.map((k,i)=>g.mkFoe(k,i,1,1,2));
 team.forEach((t,i)=>{t.t=100+i;t.sp=4});
 foes.forEach((f,i)=>{f.t=150+i*10;f.hp=f.max=200});
 g.B={team,foes,round:1,cur:team[0],now:100,lv:2};
 return {team,foes,B:g.B}
}

async function testBrewMechanics(){
 // 1. 未佩戴免疫混乱时：喝 rum25 加 +12 物防/+12 法抗（不扣闪避），但当场陷入混乱自动乱打并结束本回合
 const g=make(['texas','hsguma','heidi'],fresh);
 const {team,foes}=fight(g);
 const t=team[0];
 t.m.pk.rum25=1;
 const def0=g.heroArmor14(t.m,t,false),res0=g.heroArmor14(t.m,t,true),dodge0=g.heroDodge15(t.m,t).rate;
 assert.ok(dodge0>0,'角斗士应有闪避率');
 let askCount=0,confFired=false;
 g.ev=async(k)=>{if(k==='conf')confFired=true};
 g.ask=async()=>{askCount++;return askCount===1?{act:'use',k:'rum25'}:{act:'guard'}};
 await g.opAct(g.B,t);
 assert.equal(askCount,1,'饮酒触发混乱后应当回合直接发酒疯出手，不再二次询问招式');
 assert.equal(confFired,true,'必须触发混乱随机攻击事件');
 assert.equal(t.s.conf,0,'当回合混乱已结算消耗');
 assert.equal(g.heroArmor14(t.m,t,false),def0+12,'朗姆酒物防 +12');
 assert.equal(g.heroArmor14(t.m,t,true),res0+12,'朗姆酒法抗 +12');
 assert.equal(g.heroDodge15(t.m,t).rate,dodge0,'朗姆酒不应像铁卫酊那样禁用闪避');

 // 2. 佩戴免疫混乱装备（如近卫军帽 g1_sp02）时：喝 wine25 弹出免疫混乱，不发酒疯，当回合直接清醒享受 +40% 伤害！
 const g2=make(['chen','hsguma','heidi'],fresh);
 g2.team[0].eq.r.push('g1_sp02');g2.team[0]._s=null;
 const b2=fight(g2);
 const t2=b2.team[0];
 t2.m.pk.wine25=1;
 let immConf=false,asks2=0;
 g2.ev=async(k,d)=>{if(k==='imm'&&d.k==='conf')immConf=true};
 const dmgBefore=g2.dmg(t2,b2.foes[0],1,{k:2,n:2,all:0,ar:0});
 g2.ask=async()=>{asks2++;return asks2===1?{act:'use',k:'wine25'}:{act:'mv',i:0,target:0,focus:0}};
 await g2.opAct(g2.B,t2);
 assert.equal(immConf,true,'佩戴免混乱装备喝酒应触发免疫混乱提示');
 assert.equal(asks2,2,'免疫混乱后本回合应继续正常选择攻击招式');
 assert.equal(t2.bf.reduce((a,b)=>a+b.v,0),40,'皇家私酿提供 +40% 伤害');
 const dmgAfter=g2.dmg(t2,b2.foes[0],1,{k:2,n:2,all:0,ar:0});
 assert.ok(dmgAfter>dmgBefore*1.25,'+40% 增伤实际生效');

 // 3. 旧局（无 brew25）隔离：不可使用且商店/掉落不混入
 const old=make(['chen','hsguma','heidi'],prev);
 old.team[0].pk.rum25=1;
 const ob=fight(old);
 assert.equal(old.cant(old.team[0],'rum25',ob.team[0]),'本局未启用该补给');

 // 4. 人机安全：未免疫混乱时人机绝不瞎喝整活酒误伤队友；免疫混乱时人机在首领战主动喝 wine25
 const g3=make(['chen','hsguma','heidi'],fresh);
 const b3=fight(g3);b3.B.boss=true;
 b3.team[0].m.pk.wine25=1;
 const actUnsafe=await g3.brain.combat(b3.team[0].m,{B:b3.B,t:b3.team[0]});
 assert.notEqual(actUnsafe?.k,'wine25','无免混乱时人机不应乱喝整活酒');
 g3.team[0].eq.r.push('g1_sp02');g3.team[0]._s=null;
 const actSafe=await g3.brain.combat(b3.team[0].m,{B:b3.B,t:b3.team[0]});
 assert.deepEqual(actSafe,{act:'use',k:'wine25'},'佩戴免混乱时人机在首领战会主动饮用皇家私酿');
}

function previousEngine(){
 const root=path.join(__dirname,'../keep/src-bak-20261229-brew25');
 const list=['rule','data','more','cls','ftk','looks','story','world','sim','sim2','brain','weapons9','armor13','atlas9','tactics14'].filter(n=>fs.existsSync(path.join(root,n+'.js')));
 return new Function('TERRA',list.map(n=>fs.readFileSync(path.join(root,n+'.js'),'utf8').replace(/\nif\(typeof module.*/,'')).join('\n')+';return Game;')(global.TERRA)
}
function runGame(Engine,team,un,seed,me){
 const g=new Engine({seed,hard:1,team,me,hum:[0,1],host:0,un:[...un],ui:{ask:async()=>({auto:true}),ev:async()=>{}}});
 const acts=[],orig=g.ask.bind(g);
 g.ask=async(m,w,d)=>{const out=await orig(m,w,d);acts.push([m.i,w,g.hash(),g.R.get(),JSON.stringify(out)]);return out};
 return g.run().then(res=>({res,acts,hash:g.hash(),end:g.team.map(m=>[m.eq.w,m.coin,m.hp,m.dmg,m.kills,m.bag.join(',')])}))
}

(async()=>{
 await testBrewMechanics();
 const main=fs.readFileSync(path.join(__dirname,'../src/main.js'),'utf8');
 assert.ok(main.includes("'f643214ce4-6pempf'"),'load() 必须兼容 v15.8 旧存档');
 assert.ok(main.includes("'brew25'"),'mark16 必须启用 brew25');
 const Old=previousEngine();
 for(const [team,seed] of [[['chen','ifrit','cgbird'],15838],[['texas','mgllan','cello'],31676]]){
  const curOld=await runGame(Game,team,prev,seed,1);
  const bakOld=await runGame(Old,team,prev,seed,0);
  assert.deepEqual(curOld,bakOld,'v15.8 旧局确定性或 hash 漂移 '+seed);
  const a=await runGame(Game,team,fresh,seed,0);
  const b=await runGame(Game,team,fresh,seed,1);
  assert.deepEqual(a,b,'v15.9 新局多端不同步 '+seed);
 }
 console.log('PASS BREW25 整活烈酒发酒疯、免混乱白嫖、人机防误伤、v15.8 逐比特 hash 兼容与新局双端同步');
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
