/* 海拔签沿用各区域的文字量尺，不以世界单位换算成丈。
   地图详情、图册和区域音乐共读同一张表，完全独立于行动及视野范围。 */
const GardenGauge4=(()=>{
 const tiers=[
  ['正壹零叁','正零零伍'],['正壹壹肆','正零壹零'],['正贰伍壹','正零贰零'],
  ['正陆柒玖','正零贰伍'],['正捌捌捌','正零叁零'],['零零零零','零零零零'],
  ['负玖玖玖','正壹零零'],['负玖玖玖','壹壹零叄'],['■■■■','■■■■'],['零零零零','零零零零']
 ];
 const site={邙山镇:0,听运亭:0,月洞门:0,观景长廊:1,迎客楼:1,回望门:3,红木栈道:3,留影祠:3,飞瀑:3,寒潭:3,藏宝阁:2,录籍塔:2,石爷:2,见字祠:4,
  是非境:5,今昔境:9,岁陵裂隙:6,始末陵:6,'岁陵裂隙 · 始末陵':6,明灭顶:7,'明灭顶 · 岁识':7,来去处:8};
 const order=['邙山镇','听运亭','观景长廊','迎客楼','回望门','留影祠','藏宝阁','录籍塔','见字祠','岁陵裂隙'];
 const label=(n)=>n==='岁陵裂隙'?'岁陵裂隙 · 始末陵':n;
 const tier=n=>site[n]??0;
 const measure=n=>{const [a,b]=tiers[tier(n)];return '高度 '+a+'丈 · 瞭望'+b+'倍'};
 const style=n=>[6,7].includes(tier(n))?'deep4':tier(n)===8?'void4':'';
 const finale=id=>id===3?label('岁陵裂隙'):id===4?'明灭顶 · 岁识':id===5?'来去处':'见字祠';
 function here(q){
   if(!q)return '邙山镇';
   if(q.pl)return label(q.pl.n);
   if(GardenAscent4.flag(q)===2)return label('岁陵裂隙');
   if(q.z===1&&q.r>=63&&q.c<=26)return '观景长廊';
   if(q.z===8||q.z===9){
    const near=order.reduce((n,k)=>{
     const p=LAND_JIEYUAN.cells[LAND_JIEYUAN.sites[k]],d=(q.c-p.c)**2+(q.r-p.r)**2;
     return d<n.d?{k,d}:n
    },{k:'听运亭',d:Infinity});
    return label(near.k)
   }
   return NAT_JIEYUAN[q.z]?.cn||'邙山镇'
 }
 function current(){
  if(scene==='vault'||scene==='arena'&&map2.fight?.den)return '是非境';
   if(G?.jy6&&G.sx.jy.gates6.active)return JY_FLOOR6[G.sx.jy.gates6.active].name;
  const ride=GardenLift4.flight;
  if(ride)return ride.t<.5?'迎客楼':'回望门';
  const q=GardenLens4.focus();
  if(scene==='arena')return map2.fight?.final3?finale(map2.fight.final3.id):here(map2.fight?.q||q);
  const s=G.sx?.jy?.finale;
  if(!G.jy6&&s?.route>=4&&q?.i===G.map.boss)return finale(s.route);
  return here(q)
 }
 // 全图：路线与地名直接写在沙盘上，点哪里就放大哪里（main.js 的点选处理）。
 function chart(ctx){
  const f=vw<760?11:13,h=vw<760?17:20,goal=goalAt(),used=[];
  const free=(x,y,w)=>x>w/2+4&&x<vw-w/2-4&&y>h/2+(vh<521?40:60)&&y<vh-h/2-6&&!used.some(u=>Math.abs(u[0]-x)<(u[2]+w)/2+3&&Math.abs(u[1]-y)<h+2);
  const pins=order.map(n=>{const q=G.map.cells[G.map.sites[n]],[x,y]=pq(q);return {n,q,x,y:y+5,main:goal===q.i,deep:n==='岁陵裂隙'}});
  const [tx,ty0]=pq(G.map.cells[(G.cur||G.team[0]).cell]),ty=ty0-18;
  const R=vw<760?5:6.5;
  for(const p of pins)used.push([p.x,p.y,R*2]);
  used.push([tx,ty,30],[tx,ty-14,30]);
  ctx.save();
  for(const p of pins.sort((a,b)=>b.main-a.main)){
   ctx.beginPath();hexP(ctx,p.x,p.y,R);ctx.fillStyle=p.main?'#ffe100':p.deep?'#185454':'#352f42';ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='#ffefcb';ctx.stroke();
   const t=label(p.n),cw=mw_(t,`700 ${f}px ${SANS}`),w=cw+26,side=w/2+R+3,dy=h/2+R+3;
   const at=[[0,dy],[0,-dy],[side,0],[-side,0],[side,dy],[-side,dy],[side,-dy],[-side,-dy],[0,dy+h+3],[0,-dy-h-3]].map(([a,b])=>[p.x+a,p.y+b]).find(([a,b])=>free(a,b,w))||[Math.max(w/2+4,Math.min(vw-w/2-4,p.x)),p.y+dy];
   used.push([at[0],at[1],w]);
   slat(at[0],at[1],w,h,f,t,'',cw,p.main?'#ffe100':p.deep?'#134a4c':'#2b2536',p.main?'#17161f':'#fff')
  }
  ctx.strokeStyle='#332833';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(tx,ty0-3);ctx.lineTo(tx,ty);ctx.stroke();
  ctx.beginPath();hexP(ctx,tx,ty,11);ctx.fillStyle='#9d382b';ctx.fill();ctx.lineWidth=1.3;ctx.strokeStyle='#ffefcb';ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 11px '+SANS;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('队',tx,ty+.4);
  ctx.restore()
 }
 return {measure,tier,dials:n=>tiers[n].slice(),here,label,style,chart,finale}
})();
