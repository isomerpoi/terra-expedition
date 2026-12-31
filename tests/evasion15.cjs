/* 逐个百分位核对角色标签、整备面板和实际受击。使用固定命中，单独隔离普通闪避。 */
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(process.env.BASE||'src');
require(path.join(root,'_load'))('Game,IMN,RULE,GEAR');
const src=fs.readFileSync(path.join(root,'expedition.js'),'utf8');
const g=new Game({team:['typhon','texas','hsguma'],all:true,seed:2026,ui:{ev:async()=>{}}});
const ui=Function('G','ico',src.slice(src.indexOf('function dodgeView15('),src.indexOf('function defenseLine9('))+'\nreturn {dodgeView15,dodgeTag15,resistLine9}')(g,()=>'<svg></svg>');
const [hunter,rover,defender]=g.team;
const equip=(m,key)=>{assert(GEAR[key]);m.eq.r.push(key);m._s=null};
let n=0,attacks=0;
const check=(m,t,want)=>{
 const seed=g.R.get(),v=ui.dodgeView15(m,t),panel=ui.resistLine9(m);
 assert.equal(v.rate,want);
 assert.equal(g.heroDodge15(m,t).rate,want);
 assert.equal(g.R.get(),seed,'显示不得消耗随机数');
 assert(ui.dodgeTag15(m,t).includes('闪避 '+want+'%'));
 assert(panel.includes('闪避率')&&panel.includes('<b>'+want+'%</b>'));
 assert(!/NaN|undefined/.test(panel));
 n++;
 return v
};
async function run(){
 check(hunter,null,15);check(rover,null,g.fx(rover,'dodge'));check(defender,null,0);
 equip(hunter,'g1_a34');check(hunter,null,20);
 g.rot.g1_a34=1;hunter._s=null;check(hunter,null,15);
 delete g.rot.g1_a34;hunter._s=null;
 const team=g.team.map(m=>g.unit(m)),[a,b,c]=team,f=g.mkFoe('slime',0,1,1,1);
 const F=g.B={round:1,team,foes:[f],q:g.q(hunter),cur:a,now:0};
 const basic=g.fx(rover,'dodge');
 assert.equal(check(rover,b,basic+25).opening,25);
 F.round=2;check(rover,b,basic);
 check(hunter,a,20);
 const rng=g.R,events=[];
 g.ui.ev=async(k,d)=>events.push(k);
 // 用规则层的实际姿态、药剂与行动倒计时，不手写药剂数值。
 const oldTest=g.testB;
 g.testB=()=>({k:2,n:2,all:true,l:[1,1]});
 await g.stanceAct(a,g.stances().find(s=>s.k==='evs'),{focus:0});
 g.testB=oldTest;
 assert.equal(a.evs,44);check(hunter,a,64);
 await g.use2(hunter,'nightw',a,0);assert.equal(a.evx.v,RULE.pipe.eva[0]);
 assert(check(hunter,a,80).total>80);
 assert.equal(ui.resistLine9(hunter).includes('已达 80% 上限'),true);
 await g.tick(a);check(hunter,a,20+RULE.pipe.eva[0]);
 await g.tick(a);check(hunter,a,20+RULE.pipe.eva[0]);
 await g.tick(a);check(hunter,a,20);
 await g.use2(hunter,'steel11',a,0);
 assert.equal(check(hunter,a,0).blocked,'steel11');
 assert(ui.resistLine9(hunter).includes('铁卫'));
 await g.tick(a);check(hunter,a,0);
 await g.tick(a);check(hunter,a,20);
 // 以实际 strike 走遍每一档百分位。0% 仍消耗一次随机数，被禁止时不抽取。
 g.raw=()=>0;g.hurt=async()=>{events.push('hit')};g.hook=async()=>{};g.infect=async()=>{};
 const q={k:1,n:1,all:true};
 const test=async(t,expected,block=false)=>{
  let avoided=0,draws=0;
  check(t.m,t,expected);
  for(let i=0;i<100;i++){
   events.length=0;g.R=()=>{draws++;return (i+.5)/100};
   await g.strike(f,t,q,1);
   assert.equal(events.includes('dodge'),i<expected);
   assert.equal(events.includes('hit'),i>=expected);
   avoided+=Number(events.includes('dodge'));attacks++
  }
  g.R=rng;
  assert.equal(avoided,expected);
  assert.equal(draws,block?0:100,'普通闪避的随机数位置');
 };
 F.round=1;await test(b,basic+25);F.round=2;await test(b,basic);
 // 年的盾牌另做格挡，不能把这 32% 算入闪避。
 check(defender,c,0);let parried=0;
 for(let i=0;i<100;i++){
  events.length=0;g.R=()=>(i+.5)/100;await g.strike(f,c,q,1);
  assert(!events.includes('dodge'));parried+=Number(events.includes('parry'));attacks++
 }
 assert.equal(parried,32);g.R=rng;
 await test(a,20);
 a.evs=22;await test(a,42);
 a.evx={n:2,v:15};await test(a,57);
 a.eva=1;await test(a,80);
 a.s.ent=1;assert(ui.resistLine9(hunter).includes('缠绕'));await test(a,0,true);
 a.s.ent=0;a.s.steel11=1;await test(a,0,true);
 // 必闪单独消耗，即使普通闪避受限也不得折算为新的基础概率。
 equip(hunter,'g1_m20');assert.equal(check(hunter,a,0).sure,2);
 for(let i=2;i>0;i--){
  events.length=0;await g.strike(f,a,q,1);
  assert(events.includes('dodge')&&!events.includes('hit'));
  assert.equal(check(hunter,a,0).sure,i-1)
 }
 a.s.steel11=0;await test(a,80);
 assert(!ui.resistLine9(hunter).includes('次必闪'));
 const enemy=g.mkFoe('slime',0,1,1,6);
 assert.equal(g.evasion9(enemy),5);enemy.s.expose9=2;enemy.exposeP9=15;
 assert.equal(g.evasion9(enemy),0);
 console.log('PASS dodge UI, stance, consumables, countdown, first round, cap, entangle, steel and independent forced dodges',JSON.stringify({checks:n,percentileAttacks:attacks}));
}
run().catch(e=>{console.error(e);process.exitCode=1});
