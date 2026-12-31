/* TE-02 · 见钱问柳。只处理行动与结算。立绘、骨骼事件、动效时长不作判据。
   完整账簿在 sx.jy 内，随 jyHash、断点、战斗回放与联机指令重演。
   不带 jy_liuer 的旧局继续按原规则运行。 */
const JY_SHADOW_L=[
 {name:'花影',pat:'入幻',gift:'木疙瘩',relic:184},
 {name:'衡影',pat:'存护',gift:'醒时塔',relic:278},
 {name:'厉影',pat:'巡游',gift:'伥物房账簿',relic:177}
];
function jyBookL(){
 return {known:0,lastDay:0,visits:[],pending:null,ledger:[],wood:0,tower:0,tested:0,credit:0,nests:{},report:[],gains:0}
}
function jyWeightsL(book,coins,focus){
 // 三影各有一次机会。每枚主钱为同类添一次，托付给她的那枚再添两次。
 // 险投与受引不改变影子。已见的残影不再重现。
 return JY_KINDS2.map((kind,j)=>book.visits.some(a=>a.shade===j)?0:
  1+coins.slice(0,3).reduce((n,v,k)=>n+(JY_DATA2.cash[v.k].kind===kind?1+(focus===k?2:0):0),0))
}
function jyNextWoodL(x,task){
 return (task?.sites||[]).filter(i=>!x.maze5.claimed.includes(i))
}
const JY_RELAY_L={ink:'寻志异',cash:'寻拾遗',ward:'寻守卫'};
function jySearchL(x){
 // 榆蝶只能沿实际开通的道路传回路径。绝不越过上锁的深处，亦不代队伍结算房间。
 const out={},path=new Map([[x.pos,[]]]),q=[x.pos];
 for(let i=0;i<q.length;i++){
   const a=q[i],r=x.rm[a],purpose=r==='jyTale'?'ink':r==='coin5'?'cash':r===1||r===0?'ward':'';
   if(purpose&&!(purpose in out))out[purpose]=path.get(a);
   for(const b of jyLinks5(x,a))if(!path.has(b)){
     path.set(b,[...path.get(a),b]);q.push(b)
   }
 }
 return out
}
Object.assign(Game.prototype,{
 jyInShopL(m){
   return this.jyL&&!this.over&&!m.dead&&!this.B&&m.cell===this.map.sites.听运亭&&this.q(m).x?.t==='town'&&!this.q(m).x.sg
 },
 jyLoanL(m){
   if(!this.jyL||!m||m.dead||this.over||this.B||this.q(m).x?.maze5||this.sx.den9)return false;
   const v=this.sx.jy.liu;
   return !!(v.known||this.jyInShopL(m))&&!v.pending&&v.lastDay!==this.day&&v.visits.length<3&&this.jyReady5(m)
 },
 jyGiftL(i){
   const {liu:v,box5:b,cast}=this.sx.jy;
   if(i===0)return v.wood?'木疙瘩尚未用过':!this.map.dens.some(n=>this.map.cells[n].x?.maze5&&!v.nests[n])?'已走遍各境':'';
   if(i===1)return cast!==this.day?'今天还没有投钱':v.tower===this.day?'今日已经改换过岁时':b.free?'手里还有再投机会':'';
   return ''
 },
 jyApplyL(m,i,cost){
   const {liu:v,box5:b}=this.sx.jy;
   if(cost)this.jyCredit5(m,-cost);
   let text='';
   if(i===0){v.wood=1;text='木疙瘩 · 下一处初入的是非境多探明两层'}
   else if(i===1){v.tower=this.day;v.credit=1;b.free++;text='醒时塔 · 今日可以再投一次'}
   else{const amount=this.jyCredit5(m,4);v.gains+=amount;text='伥物房账簿 · 得 '+amount+' 锭'}
   return text
 },
 async jyFutureL(m,focus,delta){
   const {liu:v,box5:b}=this.sx.jy,slot=b.last[focus],picked=b.active[focus],returned=b.bag[slot];
   const weights=jyWeightsL(v,b.active,focus);
   let part=this.R()*weights.reduce((s,k)=>s+k,0);
   const shade=weights.findIndex(k=>(part-=k)<0);
   const {name,pat}=JY_SHADOW_L[shade],day=this.day;
   const blocked=this.jyGiftL(shade),same=returned.p===pat;
   v.lastDay=day;v.known=1;
   v.pending={day,by:m.i,shade,focus,slot,coin:picked.k,back:returned.k,prev:returned.p,weights};
   // 本轮 active 是投出前的快照。点化只改归盒后的钱，不复触发入盒奖励或投钱消耗。
   const result=await this.ask(m,'jyFutureL',{...v.pending,same,blocked});
   const choice=result===1&&!blocked?1:!same?0:!blocked?1:2;
   let msg;
   if(choice===0){
     returned.p=pat;this.jyAppraise5(m,returned,false);
     msg=JY_DATA2.cash[returned.k].name+' · '+pat+'　'+JY_PATINA5[pat]
   }else if(choice===1)msg=this.jyApplyL(m,shade,0);
   else msg='保留原有品相';
   const saved={...v.pending,choice,msg};
   v.visits.push(saved);v.pending=null;
   await this.ev('jyReceiptL',{m,action:'cast',saved,delta,text:name+'　'+msg,see:1})
 },
 jyOffersL(m){
   const v=this.sx.jy.liu;
   return [0,1].map(i=>{
     const cost=i===0?v.tested?4:0:6;
     return {i,cost,reason:this.jyGiftL(i)||(m.coin<cost?'源石锭不足':'')}
   })
 },
 async jyWorkshopL(m){
   if(!this.jyInShopL(m))return;
   const v=this.sx.jy.liu;v.known=1;
   const offers=this.jyOffersL(m);
   const a=await this.ask(m,'jyDeskL',{offers,cast:this.jyReady5(m)});
   if(!this.jyInShopL(m))return;
   if(a==='cast'){if(this.jyReady5(m))await this.jyCast5(m);return}
   if(!Number.isInteger(a)||!offers[a]||offers[a].reason)return;
   const text=this.jyApplyL(m,a,offers[a].cost);
   if(a===0)v.tested=1;
   v.ledger.push([this.day,m.i,a,offers[a].cost]);
   await this.ev('jyReceiptL',{m,action:'shop',test:a,cost:offers[a].cost,text,see:1})
 },
 jyNestL(q,x){
   const v=this.sx.jy.liu;
   if(v.nests[q.i])return;
   const t=v.nests[q.i]={wood:v.wood,sites:[],paid:0,echo:null};
   if(t.wood){
     v.wood=0;
     // 按入境时的拾遗和志异位置记账。即便用通宝改造节点，仍要亲自走到该地。
     x.rm.forEach((r,i)=>{if((r==='coin5'||r==='jyTale')&&(!x.maze5.once||jyDepth5(i)===1))t.sites.push(i)});
     jyReveal5(x,x.pos,3)
   }
 },
 async jySettleL(m,q,x){
   const v=this.sx.jy.liu,task=v.nests[q.i];
   if(!task?.wood||task.paid||!task.sites.length||jyNextWoodL(x,task).length)return;
   task.paid=this.jyCredit5(m,10);v.gains+=task.paid;
   await this.ev('jyPurse5',{m,text:'木疙瘩 · 拾遗与志异尽录　+'+task.paid+' 锭'})
 },
 async jyRelayL(m,x){
   const src=this.q(m);
   if(!this.jyL||m.dead||src.x!==x||!x.maze5||this.over||this.B)return;
   const v=this.sx.jy.liu,t=v.nests[src.i];
   if(!t||t.echo)return;
   const paths=jySearchL(x);
   if(!Object.keys(paths).length)return;
   const k=await this.ask(m,'jyEchoL',{paths,x});
   if(typeof k!=='string'||!Object.hasOwn(paths,k)||t.echo)return;
   const line=[x.pos,...paths[k]],to=line.at(-1),before=x.vis;
   for(const i of line)jyReveal5(x,i,0);
   jyReveal5(x,to,1);
   t.echo={k,line,to,by:m.i,day:this.day,revealed:x.vis-before};
   v.report.push(src.i);
   await this.ev('jyReceiptL',{m,x,action:'relay',saved:t.echo,text:'榆蝶传讯 · '+jyCoord5(to)+'　'+jyNode5(x,to)[0]+'　新探明 '+t.echo.revealed+' 处',see:1})
 }
});
Object.assign(Brain.prototype,{
 jyFutureL(m,d){
   return d.blocked?0:d.same?1:d.shade===1||d.shade===2&&m.coin<10||d.shade===0&&!this.g.crewA.some(o=>o.san<3)?1:0
 },
 jyDeskL(m,d){return d.cast?'cast':!d.offers[0].reason&&d.offers[0].cost===0?0:'back'},
 jyEchoL(m,d){return ['ink','ward','cash'].find(k=>d.paths[k])||'back'}
});
