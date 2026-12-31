/* 仅在本机学识记录里保存战报。种子及单人/联机前缀与 syncLore 一致。
   每局只附一份结算，无需再保存战斗流水。仅保留最近 24 局的逐人明细。 */
const Archive15=(()=>{
 const limit=24,ends=['win','lost','storm'];
 const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 const id=(g,connected)=>((g._netRun15??connected)?'net-':'solo-')+g.seed;
 // 房间解散后由电脑接管的局，不能覆盖或删除另一个正在玩的单人存档。
 const slotFree=(g,old)=>!old||(old.s===g.seed&&!!old.netRun15===!!g._netRun15);
 const val=(o,k)=>count(o?.[k]);
 const present=o=>o&&typeof o==='object'&&!Array.isArray(o);
 const rows=runs=>Object.entries(runs||{}).filter(([k,r])=>/^(solo|net)-\d+$/.test(k)&&present(r));
 const good=a=>Array.isArray(a)&&a.length===12&&a.every(n=>count(n)===n)&&a[0]>0&&a[0]<8640000000000000&&a[1]<3&&a[2]<3;
 const ordered=runs=>rows(runs).filter(([,r])=>good(r.end15)).sort((a,b)=>b[1].end15[0]-a[1].end15[0]);
 function settle(runs,record,g,how,now=Date.now()){
  if(!ends.includes(how)||!g||g.practice||!present(record)||good(record.end15)||g.team?.length!==3)return false;
  const sum=k=>g.team.reduce((n,m)=>n+val(m,k),0);
  if(g.isJY)record.map15='jieyuan';
  record.end15=[now,ends.indexOf(how),count(g.hard),count(g.day),count(g.wins),count(g.den),
    sum('kills'),sum('dmg'),sum('tank'),sum('healed'),sum('downs'),val(g.mq,'s')];
  record.crew15=g.team.map(m=>[m.k,m.lk||'',val(m,'lv'),val(m,'kills'),val(m,'dmg'),val(m,'tank'),val(m,'healed'),val(m,'downs')]);
  for(const [,r] of ordered(runs).slice(limit))if(r.crew15)delete r.crew15;
  return true
 }
 function read(meta){
  const all=rows(meta.runs),counts=meta.counts||{},sum=k=>all.reduce((s,[,r])=>s+val(r,k),0);
  const history=ordered(meta.runs).map(([key,r])=>{
   const [date,e,hard,day,wins,den,kills,dmg,tank,healed,downs,stage]=r.end15;
   const crew=Array.isArray(r.crew15)?r.crew15.slice(0,3).filter(a=>Array.isArray(a)&&a.length===8&&typeof a[0]==='string'&&typeof a[1]==='string'&&a.slice(2).every(n=>count(n)===n)):[];
   return {...(r.map15==='jieyuan'?{map15:'jieyuan'}:{}),net:key.startsWith('net-'),date,how:ends[e],hard,day,wins,den,kills,dmg,tank,healed,downs,stage,crew,paid:val(r,'paid')}
  });
  return {
   starts:Math.max(val(counts,'start'),sum('start')),clears:Math.max(val(counts,'final'),sum('final')),
   points:val(meta,'p'),paid:sum('paid'),altars:Object.values(meta.al||{}).reduce((s,v)=>s+count(v),0),
   get:k=>Math.max(val(counts,k),sum(k)),history,
   list(mode='all',level=-1){
    return history.filter(o=>(mode==='all'||o.net===(mode==='net'))&&(level<0||level===o.hard))
   }
  }
 }
 return {id,slotFree,settle,read,limit}
})();
