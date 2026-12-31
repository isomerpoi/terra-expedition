/* v15.10 / TE-01 逐步对账。原始 src 备份存在时同时逐条比对，独立分发保留整局摘要。 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const gold=path.join(__dirname,'jieyuan-terra.json'),backup=path.join(__dirname,'../keep/src-bak-20261229-jieyuan');
const sha=v=>crypto.createHash('sha256').update(JSON.stringify(v,(_,x)=>x instanceof Map?[...x]:x)).digest('hex');
require('../src/_load')('Game,LAND,LANDH');
const flags=['near16','thief16','relief17','crew17','vote17','supply20','support21','pyro22','comfort23','balance24','brew25','tale26','operative9'];
const cases=[
 [7,['chen','hsguma','heidi'],flags,0],
 [11,['texas','ifrit','mgllan'],flags,1],
 [29,['chen','ifrit','heidi'],[...flags,'map','coin','tick','wake'],1],
 [19,['texas','hsguma','mgllan'],flags.filter(k=>k!=='tale26'),2],
 [23,['mlyss','hsguma','heidi'],[],1]
];
const original=fs.existsSync(backup)?new Function('TERRA',fs.readFileSync(path.join(backup,'_load.js'),'utf8').match(/SRC_FILES\|\|'([^']+)'/)[1].split(' ').map(k=>fs.readFileSync(path.join(backup,k+'.js'),'utf8').replace(/\nif\(typeof module.*/,'')).join('\n')+';return {Game,LAND,LANDH}')(TERRA):null;
async function run(Engine,[seed,team,un,hard]){
 const acts=[],g=new Engine({seed,team,un:[...un],hard,me:0,hum:[0,1],host:0,ui:{ask:async()=>({auto:true}),ev:async()=>{}}});
 const initial=sha(g.map),ask=g.ask.bind(g);
 g.ask=async(m,w,d)=>{const v=await ask(m,w,d);acts.push([m.i,w,g.hash(),g.R.get(),JSON.stringify(v)]);return v};
 const result=await g.run();
 return {seed,initial,actions:acts.length,digest:sha(acts),hash:g.hash(),result,world:sha(g.map),acts}
}
(async()=>{
 assert.equal(LANDH,'6pempf');
 const data={land:sha(LAND),landh:LANDH,records:[]};
 if(original)assert.equal(data.land,sha(original.LAND));
 for(const row of cases){
  const {acts,...rec}=await run(Game,row);
  if(original){
   const base=await run(original.Game,row);
   assert.equal(acts.length,base.acts.length);
   acts.forEach((a,i)=>assert.deepEqual(a,base.acts[i],'seed '+rec.seed+' ask '+i));
   assert.equal(rec.hash,base.hash);assert.equal(rec.world,base.world)
  }
  data.records.push(rec); console.log('TE-01',rec.seed,rec.result,rec.actions,rec.hash)
 }
 if(process.argv.includes('--capture')&&!fs.existsSync(gold)&&original&&!('mapId' in new Game({seed:1,me:0,team:cases[0][1],ui:{}})))fs.writeFileSync(gold,JSON.stringify(data,null,2)+'\n');
 assert.deepEqual(data,JSON.parse(fs.readFileSync(gold,'utf8')));
 console.log('PASS TE-01',data.landh,'v15.10',original?'逐条比对与摘要':'摘要比对')
})().catch(e=>{console.error(e);process.exitCode=1})
