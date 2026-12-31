/* 界园山图。以下只给渲染器使用。格号、路网、区划、车票、视野判定全部由原地图负责。
   版图用行列号刻出台缘。台内只加细小石面错落，绝不把高程写回 LAND 或存档。 */
const GardenAscent4=(()=>{
 const land=LAND_JIEYUAN,C=land.cells,S=land.sites;
 const size=C.length,h=new Float64Array(size),floor=new Float64Array(size);
 const bands={SHORE:[],INLAND:[],SEAC:[]},gorge=new Uint8Array(size),shore=new Uint8Array(size);
 const height=q=>h[q.i],base=q=>floor[q.i],col=q=>q.c+(q.r&1)*.5;
 const number=(r,c)=>land.at.get(r+','+c);
 const gap=[[9,41],[10,42],[11,42],[11,43],[12,44],[13,44]].map(([r,c])=>number(r,c));
 const cut=[5.38,4.49,3.54,2.52,1.58,.74];
 const anchors={邙山镇:.46,听运亭:.96,观景长廊:1.58,迎客楼:2.02,回望门:2.82,红木栈道:3.22,
  藏宝阁:2.34,录籍塔:2.68,留影祠:4.06,飞瀑:4.12,寒潭:.46,见字祠:5.38,岁陵裂隙:.74};
 // 地图北部为高脊，东西各有一片孤峰。藏书盆地边缘的几道背脊围住两条水道。
 function ridge(r,x){
  if(r<21&&x>=40.5&&x<=52)return x<46?(r<15?4.96:4.58):r<16?5.18:4.56;
  if(r<13&&x>=30)return r<8?3.68:4.18;
  if(r<22&&x>=28)return r<16?4.8:r<19?4.12:3.83;
  if(r<=24)return r<11?4.53:4.28;
  if(r<57&&x>21)return (r<33?4.47:r<43?4.14:r<49?4.78:r<54?4.34:3.78);
  if(r<47)return r<35?3.98:3.63;
  if(r<64)return x<18?2.91:3.67;
  if(r<71&&x<20)return r<67?2.65:1.93;
  return r<77?1.68:1.19
 }
 function terrace(q){
  const {r,c,i,of}=q,x=col(q);
  if(q.k===3)return .16;
  if(q.k===2)return ridge(r,x);
  // 东南向下切。原图里裂隙本身的六邻格都能行走，两壁顺着原石脊向内收束。
  // 南面留出豁口，低处的石座和实际可达的石阶从迎面也能看见。
  if(r>=10&&r<=19&&x>=41.5&&x<=48){
   const j=gap.indexOf(i);
   if(j>=1){gorge[i]=j>=3?2:1;return cut[j]}
   if(r<=12){
    if(r===10&&x===43||r===11&&x===41.5)return 4.49;
    if(r===11&&x===44.5||r===12&&x===42)return 3.54;
    if(r===12&&x===43||r===12&&x===45){gorge[i]=1;return 2.52}
   }else{
    const d=Math.abs(x-(r<16?44.5:45));
    if(d<=1.05+(r-13)*.12){
     gorge[i]=2;
     return r<=15?.74:r<18?1.43:2.19
    }
    if(d<=1.65+(r-13)*.18){gorge[i]=1;return r<17?2.19:2.88}
    if(x<=42||x>=47)return r<16?4.78:3.78;
    return 3.54
   }
  }
  // 三叠泉的池岸和石汀。寒潭的地名在可走的岸上，谷水仍只占原图的 k=3。
  if(r>=18&&r<=31&&x>=23&&x<=38){
   if(r>=20&&r<=23&&x>=23.5&&x<=25.05){shore[i]=1;return .46}
   if(r===23&&c>=27&&c<=29)return 4.06;
   if(r>=23&&r<=26&&x>=31.75&&x<=36.5||r>=24&&r<=25&&x>=27&&x<31){
    shore[i]=1;return .46
   }
   if(r>=26&&r<=30&&x>=(r<28?27:29)&&x<=36.5){
    if(x<31.5&&r<=27)return 1.37;
    if(r===26)return 1.37;
    if(r===27)return 1.62;
    if(x<=33&&r<=29)return 2.14;
    return 2.86
   }
   if(r===25&&c===31)return 1.37;
   if(r===24&&c===31)return 2.69;
   if(r===23&&c===30)return 3.74;
   if(r>=24&&x>=26.5&&x<29)return r<28?2.57:3.72
  }
  if(of==='jianzi'){
   const v=Math.max(Math.abs(r-9),Math.abs(x-41.5)*1.11);
   if(v<=1.3)return 5.38;
   if(v<3.45)return 4.95;
   return v<5.6?4.12:v<8?3.26:2.49
  }
  if(of==='liuying'){
   if(r<=19&&x>=18||r<=22&&x>=26&&x<=30)return 4.12;
   if(r<=15&&x<20)return 3.07;
   if(r>26&&x<21||r>=30)return 3.07;
   if(x>=36.5&&r>=21)return 3.08;
   return 3.72
  }
  if(of==='luji')return r>51||r>=48&&x>49?1.9:r>49&&x<32?1.9:2.68;
  if(of==='cangbao')return r<23&&x>49||x>54&&r<36?3.08:2.34;
  if(of==='huiwang'){
   if(r<=34||x<10&&r<37)return 3.22;
   if(r>=42&&r<46&&x>=12&&x<=21)return r<44?2.82:2.06;
   return r>=43&&x>=21?2.06:2.82
  }
  if(of==='yingke'){
   if(r<52&&x<20)return 1.32;
   if(x>=24&&r>63)return 1.58;
   if(r>=61&&x>16.5||r>=64)return 1.58;
   if(x<13&&r<59)return 2.81;
   return 2.02
  }
  if(of==='tingyun'){
   if(r<=60&&x<40)return 1.71;
   if(r<65&&x>43)return 1.71;
   return .96
  }
  return .46
 }
 const deck=new Set();
 const pair=(i,j)=>Math.min(i,j)*size+Math.max(i,j);
 const walk=land.paths.filter(e=>!e.cable).map(e=>e.p).concat([gap]);
 for(const p of walk)for(let i=1;i<p.length;i++)deck.add(pair(p[i-1],p[i]));
 const way=(q,b)=>deck.has(pair(q.i,b.i));
 for(const q of C){
   bands[q.nb.length===6?'INLAND':'SHORE'].push(q.i);
   const a=terrace(q),root=anchors[q.pl?.n];
   const grain=h2(q.i,743);
   const rough=a===.46?grain*.034:[5.38,4.12,.96,2.02,3.22,2.68].includes(a)?-grain*.033:(grain-.5)*.058;
   h[q.i]=root??(q.k===3?.16:gap.includes(q.i)?a:Math.round((a+rough)*10000)/10000)
 }
 // 共享边的两端都覆盖到邻面以下，边缘格的基座一直沉入 z=0 水面。
 const rims=Array.from(C,()=>[]),falls=[];
 for(const q of C){
   const i=q.i,z=h[i];
   let foot=q.nb.length<6?0:z;
   for(const j of q.nb){
    const b=C[j];foot=Math.min(foot,h[j]);
    if(z-h[j]<=.55||way(q,b))continue;
    const water=(b.k===3||shore[j])&&z-h[j]>3.5&&q.r<b.r&&(
      q.r===17&&q.c>=30&&q.c<=35||q.r===19&&q.c>=23&&q.c<=24||q.r===23&&q.c>=27&&q.c<=29);
    if(water)falls.push([i,j]);else if(q.go)rims[i].push(j)
   }
   floor[i]=Math.round((foot-.095)*10000)/10000
 }
 const flag=q=>gorge[q.i]||0;
 const wet=q=>!!shore[q.i];
 return {height,base,bands,gap,flag,wet,rims,walk,way,falls}
})();
