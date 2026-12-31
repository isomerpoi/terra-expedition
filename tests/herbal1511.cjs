// 检查四格群体疗愈、随身装备、下击与真实出手。可指定已校验的站点 JS 直接回放。
const fs=require('node:fs'),assert=require('node:assert/strict');
let display;
if(process.argv[2]){
 const app=display=fs.readFileSync(process.argv[2],'utf8'),stop=app.indexOf('/* 泰拉远征：整张泰拉地图');
 assert.ok(app.startsWith('(()=>{const BUILD=')&&stop>20000);
 (0,eval)(app.slice(0,stop)+';Object.assign(globalThis,{Game,GEAR,BUILD})})();');
 console.log('BUILD',BUILD);
}else{
 require('../src/_load')('Game,GEAR');
 display=fs.readFileSync(require('node:path').join(__dirname,'../src/ui.js'),'utf8')
}
const part=(prefix,end)=>{
 const start=display.indexOf(prefix),stop=display.indexOf(end,start);
 assert(start>=0&&stop>start,'需要 v15.11 及以后的预览函数 '+prefix);return display.slice(start,stop)
};
const preview=new Function('G',part('function gearEffect1511(', 'const gcard=')+part('function herbalPreview1511(', 'function skillText17(')+'return [herbalPreview1511,nextHitText1511,gearEffect1511]');

const oil='g2_grace_75',mask='g1_m03';
const marks='near16 thief16 relief17 crew17 vote17 supply20 support21 pyro22 comfort23 balance24 brew25 tale26 operative9'.split(' ');
async function run(gear,k,wound,old=false){
 const events=[],un=old?marks.slice(0,9).concat('operative9'):marks.slice();
 const g=new Game({seed:7,hard:1,team:['cgbird','typhon','mlyss'],me:0,un,ui:{ask:async()=>{},ev:async(n,d)=>{if(n==='cheer')events.push(d.v)}}});
 for(const m of g.team){m.lv=7;m._s=null;m.hp=g.maxhp(m)}
 const m=g.team[0];
 assert.equal(m.d.sub,'herbal');assert.equal(m.d.cn,'赫默');
 for(const id of gear){m.bag.push(id);assert.equal(g.equip(m,id),true)}
 const [view,hitText,equipText]=preview(g);
 const detail=view(m);
 assert.match(equipText(GEAR[mask],m),/15% 提至 22%/);
 assert.match(equipText(GEAR[oil],m),/其他队友.*下次攻击伤害 \+25%/);
 assert.equal(view(g.team[1]),null);
 const team=g.team.map(m=>g.unit(m)),[t,a,b]=team,f=g.mkFoe('slime',0,1,1,1);
 const B=g.B={team,foes:[f],round:1,cur:t,now:100,lv:1};
 team.forEach((o,i)=>{o.sp=6;o.t=100+i});f.hp=f.max=1000;f.t=180;
 if(wound)a.hp-=20;
 const locked=(k,n)=>({l:Array.from({length:n},(_,i)=>+(i<k)),n,k,all:k===n,p:100});
 g.critChance=()=>0;g.rollAids=()=>({guaranteed:false,call:0,lucky:0,gold:0,flip:0,enc:0});
 g.roll=(_,n)=>locked(k,n);g.ask=async()=>({act:'skill',target:0,focus:0});
 const base=g.pctOf(a,f,{ar:0});
 await g.opAct(B,t);
 const buff=o=>o.bf.reduce((s,x)=>s+x.v,0),teamUp=buff(a),once=a.nx||0;
 const total=g.pctOf(a,f,{ar:0,nx:once})-base;
 const mv=g.skillMove(a.m);B.cur=a;
 await g.tick(a);
 const note=hitText(a);
 if(!once)assert.equal(note,'');
 else if(teamUp)assert.ok(note.includes('合计 +'+total+'%'),note);
 else assert.ok(note.includes('下击 +25%'));
 const pred=g.forecast14(a,f,mv,mv.s,0,true),hp=f.hp;
 g.roll=(_,n)=>locked(n,n);
 await g.opAct(B,a);
 const loss=hp-f.hp;
 if(k===3&&!wound&&!old)console.log(gear.map(id=>GEAR[id].n).join('+')||'无', {teamUp,once,total,pred,loss,after:a.nx||0});
 assert.equal(teamUp,k>=3?Math.round(15*(1+gear.reduce((s,id)=>s+(GEAR[id].st.cheerp||0),0)/100)):0);
 assert.equal(buff(t),teamUp);assert.equal(buff(b),teamUp);assert.equal(t.nx||0,0);
 assert.equal(once,k&&gear.includes(oil)&&(wound||!old)?25:0);
 assert.equal(b.nx||0,k&&gear.includes(oil)&&!old?25:0);
 if(k>=3){
  assert.equal(detail?.up??15,teamUp);
  assert.ok((detail?.text||m.d.skd).includes('全队伤害 +'+teamUp+'%'))
 }
 assert.equal(!!detail?.text.includes('含满血'),gear.includes(oil)&&!old);
 assert.equal(total,teamUp+once);assert.equal(loss,pred);
 assert.equal(a.nx||0,0);assert.deepEqual(events,teamUp?[teamUp]:[]);
 assert.equal(hitText(a),'');
 if(gear.length===2&&gear.includes(mask)&&gear.includes(oil)){
  g.rot[mask]=1;m._s=null;
  assert.equal(view(m).up,15);
  delete g.rot[mask];m._s=null;
  assert.equal(view(m).up,22);
  assert.ok(g.unequip(m,mask));assert.equal(view(m).up,15);
  assert.ok(g.unequip(m,oil));assert.equal(view(m),null)
 }
 return [teamUp,once,total,loss]
}
(async()=>{
 for(const gear of [[],[oil],[mask],[mask,oil],['g1_c06'],['g4_final_2'],['g5_explore_13'],['g1_c06','g4_final_2']]){
  for(const k of [3,0,1,2,4])for(const wound of [false,true])await run(gear,k,wound)
 }
 for(const wound of [false,true])await run([mask,oil],3,wound,true);
 console.log('PASS 82 cases');
})().catch(e=>{console.error(e);process.exitCode=1});
