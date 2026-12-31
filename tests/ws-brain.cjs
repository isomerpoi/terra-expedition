/* 借电脑的判断来扮演真人：问完把它顺手改动的状态放回去，磁带里只留答案。 */
const copy=v=>v instanceof Set?new Set(v):Array.isArray(v)?v.map(copy):v&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,copy(x)])):v;
const memo=new WeakMap;
const KEEP=new Set(['d','human','i','k']);
exports.answer=run=>{
 const g=run.g,p=run.prompt,{m,...d}=run.detail,s=g.R.get(),old=g.team.map(o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,KEEP.has(k)?v:copy(v)])));
 const mine=memo.get(run)||g.team.map(()=>({}));memo.set(run,mine);
 g.team.forEach((o,i)=>Object.assign(o,mine[i]));/* 电脑自己的记事（去过哪座城）不属于规则状态，单独存放 */
 let v;try{v=g.brain[p.n]?.(m,d)}finally{
  g.R.set(s);
  g.team.forEach((o,i)=>{for(const k of Object.keys(o))if(!(k in old[i])){mine[i][k]=o[k];delete o[k]}for(const [k,x] of Object.entries(old[i]))if(!KEEP.has(k)){if(Array.isArray(o[k])&&Array.isArray(x)){if(JSON.stringify(o[k])!==JSON.stringify(x))o[k].splice(0,o[k].length,...x)}else if(o[k]&&x&&typeof x==='object'){if(JSON.stringify(o[k])!==JSON.stringify(x))o[k]=x}else o[k]=x}})
 }
 return v===undefined?undefined:JSON.parse(JSON.stringify(v))
};
