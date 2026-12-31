/* 正式构造器开局。检查 31/32/62 位边界、死路、改路、先后次序与每一格的折返路线。 */
const assert=require('node:assert/strict'),crypto=require('node:crypto');
require('../src/_load')('Game,JY_FOES5,JY_GRID5,JY_CROSS5,JY_DISTRICTS5,JY_LABELS5,jyNext,jyAdjacent,jySee5,jyWay5,jyNode5,jyShuffle5,jyCoord5,jyGuards5,jyKey5');
const flags=['map_jieyuan','jy_actors2','jy_ends3','jy_maze5','crew17','near16','tale26'];
const team=['chen','hsguma','heidi'],roster=new Set(),field=new Set(),seen=new Set(),starts=new Set(),seeds=+(process.argv[2]||120);
let minEdge=Infinity,maxEdge=0,minMoves=Infinity,maxMoves=0,checks=0,risk=0;
for(let seed=0;seed<seeds;seed++){
 const o={seed,un:flags,team,ui:{},hard:seed%3},g=new Game(o);
 assert(g.jy5);assert.equal(g.hash(),new Game(o).hash());
 for(const q of g.map.main)if(q.x?.t==='foe'){
   risk+=Number(!!q.cl);
   for(const k of q.x.foes){assert(JY_FOES5[k]);field.add(k);roster.add(k)}
 }
 assert.equal(g.map.dens.length,5);
 for(const id of g.map.dens){
   const q=g.map.cells[id],x=q.x,z=x.maze5,[a,b,c]=z.goals;
   checks++;assert.equal(x.rm.length,63);assert.equal(x.vis,5);assert.equal(x.visited,1);
   assert.equal(z.fog[0],2);assert.deepEqual(jyAdjacent(x),[1,2,3,4]);
   assert.deepEqual(x.rm.slice(1,5).sort(),['coin5','jyTale','scheme5','trade5']);starts.add(x.rm.slice(1,5).join());
   assert.equal(x.rm[a],0);assert.equal(x.rm[b],1);assert.equal(x.rm[c],2);assert.equal(z.links[c].length,1);
   const key=crypto.createHash('sha256').update(JSON.stringify(z.links)).digest('hex');
   assert(!seen.has(key));seen.add(key);
   const room=z.links[c][0];
   for(const line of x.fl)for(const k of line){roster.add(k);assert(g.enemies[k])}
   for(const [i,l] of z.links.entries()){
     assert.equal(new Set(l).size,l.length);assert(l.length&&l.length<=4);
     assert(jyNode5(x,i,true));
     if(i!==0){assert(typeof x.rm[i]==='number'?x.fl[x.rm[i]]:JY_LABELS5[x.rm[i]])}
     for(const n of l)assert(JY_CROSS5[i].includes(n)&&z.links[n].includes(i))
   }
   const explore=()=>{const list=[0];for(const i of list)for(const j of jyAdjacent(x,i))if(!list.includes(j))list.push(j);return list};
   assert.equal(explore().length,62);
   assert(!jyAdjacent(x,room).includes(c));x.rm[a]=null;assert(!jyAdjacent(x,room).includes(c));x.rm[b]=null;assert(jyAdjacent(x,room).includes(c));
   assert.equal(explore().length,63);x.rm[a]=0;x.rm[b]=1;
   const n=z.links.flat().length/2;
   minEdge=Math.min(n,minEdge);maxEdge=Math.max(n,maxEdge);
   const path=[0];let k;
   while((k=jyNext(x))!==null){
     assert(jyAdjacent(x).includes(k));assert(k!==c||!jyGuards5(x));path.push(k);
     assert(path.length<100);x.rm[k]=null;jySee5(x,k)
   }
   assert.equal(path.at(-1),c);assert.equal(jyGuards5(x),0);assert.equal(jyWay5(x,0).at(-1),0);
   minMoves=Math.min(minMoves,path.length-1);maxMoves=Math.max(maxMoves,path.length-1);
   for(let i=0;i<63;i++)jySee5(x,i);
   assert.equal(z.fog.length,63);assert.equal(x.visited,63);assert.equal(x.vis,63);
   if(seed===0){
     for(const n of [0,1,31,32,33,62]){
       const h=g.hash();z.fog[n]=1;assert.notEqual(g.hash(),h);z.fog[n]=2;assert.equal(g.hash(),h)
     }
   }
 }
}
const real=s=>[...s].filter(k=>k.startsWith('jx')).length;
assert.equal(real(roster),84);assert(risk);
console.log(JSON.stringify({pass:true,seeds,mazes:checks,layouts:seen.size,entranceOrders:starts.size,adjacency:'N/E/S/W',nodes:63,edges:[minEdge,maxEdge],guideSteps:[minMoves,maxMoves],overworld:real(field),both:real(roster),risk}))
