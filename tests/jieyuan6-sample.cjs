const {fresh,team,flags}=require('./jieyuan5-fixture.cjs');
const paths={};const failures=[];
let clocks=0;
async function run(seed,solo){
 const ui={ev:async(n,d)=>ui.watch(n,d)},g=new Game({seed,team:[...team],un:[...flags],all:!solo,hard:1,me:0,ui}),j=g.sx.jy;
 let steps=0,deep=0,walk=0,start=0,floor=0,exits=0,loss=0;
 ui.ask=async()=>{if(++steps>7000)throw Error('决策没有收敛');return {auto:1}};
 ui.watch=async(n,d)=>{
   if(n==='denIn')start++;
   if(n==='jyWalk')walk++;
   if(n==='jyRest6')floor++;
   if(n==='denOut'&&d.spent6)exits++;
   if(n==='lose')loss++;
   if(n==='jyCross6'&&d.key==='now')deep++
 };
 const out=await g.run();const s=j.finale;
 const row={seed,end:out,id:s.won,aim:s.aim,tries:s.tries,walk,deep,exits,start,floor,c:s.record?.counts,loss,steps,rng:g.R.get(),hash:g.hash(),mq:g.step?.id};
 if(out==='win'&&s.won&&s.aim===s.won&&s.tries<=1){
   (paths[s.won]??=[]).push(row);console.log('W',JSON.stringify(row))
 }else{failures.push(row);console.log('-',JSON.stringify(row))}
}
(async()=>{
 for(let seed=Number(process.argv[2]||1);seed<=Number(process.argv[3]||60);seed++){
   try{await run(seed,process.env.JY_SOLO3)}catch(e){console.log(seed,e);if(!failures.length&&seed<=3)throw e}
 }
 console.log('roll',Object.fromEntries(Object.entries(paths).map(([k,v])=>[k,v.map(z=>z.seed)])),failures.length)
})().catch(e=>{console.error(e);process.exitCode=1});
