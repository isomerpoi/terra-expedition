'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(process.env.BASE||'src');
require(path.join(root,'_load'))('Game,RULE');
function init(off=[]){
 const g=new Game({team:['typhon','hsguma','heidi'],all:true,seed:901,off,ui:{ev:async()=>{}}});
 const m=g.cur=g.team[0];m.san=3;
 const history=[];
 g.arrive=async()=> 'free';g.deep=async()=>{};
 const step=d=>[...d.reach.keys()].find(i=>i!==m.cell&&g.path(m,i)?.length===2&&!g.map.cells[i].sea);
 let script=[];
 g.ui.ask=async(n,d)=>{
  assert.equal(n,'dest');history.push([d.steps,d.buy,d.continued,m.san]);
  assert(script.length,'unexpected input');const a=script.shift();if(a==='walk'){const dest=step(d);assert(Number.isInteger(dest));return dest}
  return a==='rest'?m.cell:{[a]:1}
 };
 return {g,m,history,plan:(...a)=>script=a}
}
async function run(){
 const {g,m,history,plan}=init();
 plan('buy','walk','buy','walk','buy','rest');
 await g.march(m,4);
 assert.deepEqual(history,[[4,true,false,3],[5,true,false,2],[4,false,true,2],[4,false,true,2],[3,false,true,2],[3,false,true,2]]);
 assert.equal(m.san,2);
 plan('buy','rest');await g.march(m,3);assert.equal(m.san,1);
 for(const j of [{moved:1},{moved:0,counted:true},{sailing:true,moved:0},{moved:4,bought:2}]){
  const {g,m,history,plan}=init();g.journey={steps:3,i:m.i,...j};
  plan('buy','rest');await g.turn(m,true);
  assert.deepEqual(history,[[3,false,true,3],[3,false,true,3]]);assert.equal(g.journey,null)
 }
 const dock=init();dock.g.dock=()=>dock.m.cell;dock.g.board=async()=>{};
 dock.plan('board','buy','rest');await dock.g.march(dock.m,3);
 assert.deepEqual(dock.history,[[3,true,false,3],[3,false,true,3],[3,false,true,3]]);
 const z=init(['buy']);z.plan('buy','rest');await z.g.march(z.m,3);assert.equal(z.m.san,3);
 const f=init();f.plan('buy','rest');await f.g.march(f.m,RULE.buy.max);assert.equal(f.m.san,3);
 const ask=fs.readFileSync(path.join(root,'ask.js'),'utf8');assert(ask.includes("buy&&!continued?btn('step'"));
 console.log('PASS before move, rejected late orders, two segments, new turn, 4 saved journeys, embark, disabled rule and max steps')
}
run().catch(e=>{console.error(e.stack);process.exitCode=1})

