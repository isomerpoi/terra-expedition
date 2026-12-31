// 给未安排机关的路线加一间独立廊道。保留随机房和种子序列，已消耗的机关不重开。
function fitTrapRoom(x){
 if(x?.jy||x?.t!=='den'||!Array.isArray(x.rm))return;
 const base=x.rm0||[...x.rm];x.rm0=base;
 if(base.includes('trap')||!x.rm.some(r=>typeof r==='number'))return;
 const i=x.rm.findIndex((r,i)=>i>0&&r!==null);
 if(i<0)return;
 x.rm.splice(i,0,'trap');base.splice(i,0,'trap')
}
/* 泰拉棋盘：和泰拉地图同一套六角格。地形、城市、铁路每局都一样，敌人、宝箱和价格每局不同 */
const rng=seed=>{let a=seed>>>0;const f=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};f.get=()=>a;f.set=v=>{a=v|0};return f};
const COLS=TERRA.cols, ROWS=TERRA.rows.split('|').length;
const nbr=(r,c)=>{const o=r&1;return [[r,c+1],[r,c-1],[r+1,c+o-1],[r+1,c+o],[r-1,c+o-1],[r-1,c+o]]};
const hexd=(a,b)=>{const ax=a.c-(a.r-(a.r&1))/2,bx=b.c-(b.r-(b.r&1))/2,dr=a.r-b.r,dx=ax-bx;return Math.max(Math.abs(dx),Math.abs(dr),Math.abs(dx+dr))};
const FAR=999,SHIP=[53,55]; /* 罗德岛本舰停的格子：官方宣传片最后那张全景图上，蓝色标牌指的地方 */
function bfs(cells,s,stop,max=FAR){const d=new Array(cells.length).fill(FAR);d[s]=0;const Q=[s];for(let h=0;h<Q.length;h++){const i=Q[h];if(d[i]>=max||i!==s&&stop&&stop(i))continue;for(const j of cells[i].nb)if(cells[j].go&&d[j]===FAR){d[j]=d[i]+1;Q.push(j)}}return d}
const NAT=TERRA.nat.map((a,i)=>({i,id:a[0],cn:a[1],en:a[2],col:a[4],k:a[5],logo:a[6],x:a[7],y:a[8]}));
/* 正弦自己算（照 fdlibm 的写法）：不同浏览器自带的 Math.sin 末位可能不一样，联机时地图必须一模一样 */
const sin_=(()=>{const f=new Float64Array(1),u=new Uint32Array(f.buffer),hi=x=>{f[0]=x;return u[1]},S=[-1.66666666666666324348e-01,8.33333333332248946124e-03,-1.98412698298579493134e-04,2.75573137070700676789e-06,-2.50507602534068634195e-08,1.58969099521155010221e-10],C=[4.16666666666666019037e-02,-1.38888888888741095749e-03,2.48015872894767294178e-05,-2.75573143513906633035e-07,2.08757232129817482790e-09,-1.13596475577881948265e-11];
 const ks=(x,y)=>{const z=x*x,v=z*x,r=S[1]+z*(S[2]+z*(S[3]+z*(S[4]+z*S[5])));return x-((z*(.5*y-v*r)-y)-v*S[0])},kc=(x,y)=>{const z=x*x,r=z*(C[0]+z*(C[1]+z*(C[2]+z*(C[3]+z*(C[4]+z*C[5]))))),ix=hi(x)&0x7fffffff;if(ix<0x3fd33333)return 1-(.5*z-(z*r-x*y));let q;if(ix>0x3fe90000)q=.28125;else{u[1]=ix-0x00200000;u[0]=0;q=f[0]}const h=.5*z-q,a=1-q;return a-(h-(z*r-x*y))};
 return x=>{const s=x<0?-1:1,a=x*s;if((hi(a)&0x7fffffff)<=0x3fe921fb)return s*ks(a,0);const n=Math.floor(a*6.36619772367581382433e-01+.5);let r=a-n*1.57079632673412561417e+00,w=n*6.07710050650619224932e-11,y=r-w;const e=hi(a)>>>20&0x7ff;if(e-(hi(y)>>>20&0x7ff)>16){let t=r;w=n*6.07710050630396597660e-11;r=t-w;w=n*2.02226624879595063154e-21-((t-r)-w);y=r-w;if(e-(hi(y)>>>20&0x7ff)>49){t=r;w=n*2.02226624871116645580e-21;r=t-w;w=n*8.47842766036889956997e-32-((t-r)-w);y=r-w}}const y1=(r-y)-w,k=n&3;return s*(k===0?ks(y,y1):k===1?kc(y,y1):k===2?-ks(y,y1):-kc(y,y1))}})();
const hsh=(i,k)=>{const v=sin_(i*127.1+k*311.7+7.3)*43758.5453;return v-Math.floor(v)};
/* 地理底子：只算一次 */
const LAND=(()=>{const cells=[],at=new Map();
 TERRA.rows.split('|').forEach((t,r)=>{let c=0;for(const [,ch,d] of t.matchAll(/([.A-Z])(\d*)/g)){const n=+d||1;if(ch!=='.')for(let e=0;e<n;e++){const z=ch.charCodeAt(0)-65,q={i:cells.length,r,c:c+e,z,k:NAT[z].k,go:NAT[z].k<2};cells.push(q);at.set(r+','+q.c,q.i)}c+=n}});
 for(const q of cells)q.nb=nbr(q.r,q.c).map(([r,c])=>at.get(r+','+c)).filter(j=>j!==undefined);
 const cell=(r,c)=>cells[at.get(r+','+c)];
 for(const [n,r,c,w,en,full] of TERRA.places){const q=cell(r,c);q.pl={n,w,en,full}}
 {const q=cell(...SHIP);q.pl={n:'罗德岛本舰',w:6,en:'RHODES ISLAND',full:'',ship:1}}
 /* 荒野归最近的国家：决定敌人和地貌 */
 const own=new Array(cells.length).fill(-1),Q=[];for(const q of cells)if(q.k===1){own[q.i]=q.z;Q.push(q.i)}for(let h=0;h<Q.length;h++)for(const j of cells[Q[h]].nb)if(own[j]<0){own[j]=own[Q[h]];Q.push(j)}
 for(const q of cells){q.of=own[q.i]<0?'yan':NAT[own[q.i]].id;const n1=sin_(q.c*.55+q.r*.31)+sin_(q.r*.62-q.c*.21)+(hsh(q.i,5)-.5)*1.3,n2=sin_(q.c*.33-q.r*.47+2)+sin_(q.r*.29+q.c*.51+4)+(hsh(q.i,6)-.5)*1.1;const B=BIO[q.of];
  q.b=q.k===2?'dark':q.k===3?'ice':B==='dark'?'dark':n1>1.05?(B==='sand'&&n1<1.5?'grass':'forest'):n2>1.35&&B==='snow'?'ice':B;q.hill=n2<-1.12||/[峰山崖]|山脉/.test(q.pl?q.pl.n:'')&&!/镇|城|堡/.test(q.pl.n)}
 /* 山挡路，但不能把路堵死：四周还连着的才放 */
 const ord=cells.filter(q=>q.hill&&q.go&&!(q.pl&&q.pl.w>=3)).sort((a,b)=>hsh(a.i,9)-hsh(b.i,9));
 for(const q of ord){const ring=[[0,1],[1,0],[1,-1],[0,-1],[-1,0],[-1,1]],ax=q.c-(q.r-(q.r&1))/2,ok=ring.map(([dr,dx])=>{const r=q.r+dr,x=ax+dx,c=x+(r-(r&1))/2,j=at.get(r+','+c);return j!==undefined&&cells[j].go?1:0});let ch=0;for(let k=0;k<6;k++)if(ok[k]!==ok[(k+1)%6])ch++;if(ch<=2&&ok.some(Boolean)&&!q.nb.some(j=>cells[j].pl&&cells[j].pl.w>=3&&cells[j].nb.filter(o=>cells[o].go).length<4)){q.go=false;q.mt=true;q.b='mt'}}
 /* 独木桥：两边不挨着的窄口，上面不放敌人，免得把人关在里面 */
 for(const q of cells){const ax=q.c-(q.r-(q.r&1))/2,ok=[[0,1],[1,0],[1,-1],[0,-1],[-1,0],[-1,1]].map(([dr,dx])=>{const r=q.r+dr,x=ax+dx,j=at.get(r+','+(x+(r-(r&1))/2));return j!==undefined&&cells[j].go});let n=0;for(let k=0;k<6;k++)if(ok[k]!==ok[(k+1)%6])n++;q.neck=n>2||ok.filter(Boolean).length<3}
 const start=at.get(SHIP.join()),d0=bfs(cells,start);
 const main=cells.filter(q=>d0[q.i]<FAR);
 const towns=cells.filter(q=>q.pl&&q.pl.w>=3&&(q.k===1||q.pl.ship)&&q.go&&d0[q.i]<FAR),boss=cells.find(q=>q.pl&&q.pl.n==='原初之地').i;
 cells[boss].go=true;
 /* 铁路：先连成一张网，再补几条绕得太远的 */
 const L=(a,b)=>hexd(a,b),on=[towns[0]],rail=[];let rest=new Set(towns.slice(1));while(rest.size){let b=null,bd=1e9;for(const a of on)for(const c of rest){const d=L(a,c);if(d<bd){bd=d;b=[a,c]}}rail.push([b[0].i,b[1].i,bd]);on.push(b[1]);rest.delete(b[1])}
 const net=()=>{const m=new Map(towns.map(q=>[q.i,[]]));for(const [a,b,l] of rail){m.get(a).push([b,l]);m.get(b).push([a,l])}return m};
 const dij=(m,s)=>{const d=new Map([[s,0]]),pv=new Map(),op=new Set([s]);while(op.size){let i=-1;for(const j of op)if(i<0||d.get(j)<d.get(i))i=j;op.delete(i);for(const [j,l] of m.get(i)){const v=d.get(i)+l;if(!(d.get(j)<=v)){d.set(j,v);pv.set(j,i);op.add(j)}}}return {d,pv}};
 for(let n=0;n<14;n++){const m=net();let b=null,bs=2.1;for(const a of towns){const {d}=dij(m,a.i);for(const c of towns)if(c.i>a.i){const l=L(a,c);if(l<=17&&d.get(c.i)/l>bs){bs=d.get(c.i)/l;b=[a.i,c.i,l]}}}if(!b)break;rail.push(b)}
 const m=net(),way=new Map(towns.map(q=>[q.i,dij(m,q.i)]));
 const dB=bfs(cells,boss),dT=(()=>{const d=new Array(cells.length).fill(FAR),Q=towns.map(q=>q.i);Q.forEach(i=>d[i]=0);for(let h=0;h<Q.length;h++)for(const j of cells[Q[h]].nb)if(cells[j].go&&d[j]===FAR){d[j]=d[Q[h]]+1;Q.push(j)}return d})();
 for(const t of towns)if(t.pl.w>=5&&!t.pl.ship)for(const j of t.nb){const q=cells[j];if(q.go&&!q.pl&&q.k===1&&q.sub===undefined&&j!==start&&hexd(q,cells[start])>1&&hsh(j,41)<(t.pl.w>=7?.95:.6))q.sub=t.i}
 for(const q of cells){q.db=dB[q.i];q.dt=dT[q.i];if(q.go&&q.db<=2)q.b='dark'}
 /* 近海：离岸 1～4 格的水面，船能走。太小的湖不算 */
 const sd=new Map(),sea=[];let fr=[];const inB=(r,c)=>r>=0&&c>=0&&r<ROWS&&c<COLS;for(const q of cells)if(q.nb.length<6)for(const [r,c] of nbr(q.r,q.c)){const k=r+','+c;if(inB(r,c)&&!at.has(k)&&!sd.has(k)){sd.set(k,1);fr.push([r,c])}}
 for(let d=2;d<=4;d++){const nx=[];for(const [r,c] of fr)for(const [a,b] of nbr(r,c)){const k=a+','+b;if(inB(a,b)&&!at.has(k)&&!sd.has(k)){sd.set(k,d);nx.push([a,b])}}fr=nx}
 {const left=new Set(sd.keys());while(left.size){const s=left.values().next().value,Q=[s];left.delete(s);for(let h=0;h<Q.length;h++){const [r,c]=Q[h].split(',').map(Number);for(const [a,b] of nbr(r,c)){const k=a+','+b;if(left.delete(k))Q.push(k)}}if(Q.length<60)Q.forEach(k=>sd.delete(k))}}
 // 海岸和原近海的编号不变。只沿保留的海域向外扩展，不把小型内陆湖当航道。
 const coastCount=sd.size;
 fr=fr.filter(([r,c])=>sd.has(r+','+c));
 for(let d=5;fr.length;d++){
  const nx=[];
  for(const [r,c] of fr)for(const [a,b] of nbr(r,c)){
   const key=a+','+b;
   if(inB(a,b)&&!at.has(key)&&!sd.has(key)){sd.set(key,d);nx.push([a,b])}
  }
  fr=nx
 }
 for(const [k,d] of sd){const [r,c]=k.split(',').map(Number),q={i:cells.length,r,c,z:-1,k:9,go:false,sea:d,nb:[],sn:[],hh:0,b:'sea',b0:'sea',of:'sea',db:FAR,dt:3};cells.push(q);at.set(k,q.i);sea.push(q)}
 for(const q of sea)for(const [r,c] of nbr(q.r,q.c)){const j=at.get(r+','+c);if(j===undefined)continue;if(cells[j].sea)q.nb.push(j);else if(cells[j].go){q.sn.push(j);(cells[j].sn=cells[j].sn||[]).push(q.i)}}
 /* 港口：两格以内有海的城市，记下码头边的水面 */
 const port=new Map();for(const t of towns){const l=sea.filter(q=>hexd(q,t)<=2).sort((a,b)=>hexd(a,t)-hexd(b,t)||a.i-b.i).map(q=>q.i);if(l.length)port.set(t.i,l)}
 return {cells,at,start,boss,main,towns,rail,way,sea,port,coast:sea.slice(0,coastCount)}})();
/* 地图的指纹：联机的人必须一样 */
const LANDH=(()=>{let h=2166136261;const a=v=>{h=Math.imul(h^v,16777619)>>>0};for(const q of LAND.cells){a(q.go?1:2);a(q.neck?3:4);a((q.sub??-1)+7);a(q.db);a(q.dt)}for(const [p,q,l] of LAND.rail){a(p);a(q);a(l)}return h.toString(36)})();
const MAXR=26, SIGHT=/[峰山湖河海原谷漠漩崖坪]$|矿区|裂谷|公路|研究所/;

/* on(k)：特性开关（rule.js），奇观还要看见闻录有没有解锁 */
function makeWorld(R,late=0,on=()=>true,mapId='terra',jy2=false){
 const jy=mapId==='jieyuan',LAND=landFor(mapId),NAT=nationsFor(mapId),POOL=jy&&jy2?JY_POOLS2:poolsFor(mapId),EVENTS=eventsFor(mapId);
 const cells=LAND.cells.map(q=>({...q,x:null,seen:false})),at=LAND.at,main=LAND.main.map(q=>cells[q.i]),pick=a=>a[R()*a.length|0];
 for(const q of cells){if(!q.pl)continue;const {n,w,en}=q.pl;if(q.i===LAND.boss)q.x={t:'boss',foes:jy?['jyYi','jyLiang']:['deer'],lv:0,n};else if(w>=3&&LAND.way.has(q.i))q.x={t:'town',n,w,en,nat:q.pl.ship?'rhodes':NAT[q.z].id,qd:-9,sd:-9,...(q.pl.ship?{ship:1}:{})};else if(q.go&&q.k===1&&q.db<FAR)q.x=(jy&&n!=='观景长廊'||SIGHT.test(n))?{t:'sight',n}:{t:'village',n,nat:NAT[q.z].id}}
 /* 危险程度：离城越远越凶，萨米和卡兹戴尔更凶 */
 for(const q of cells){q.hd=hexd(q,cells[LAND.start]);q.zone=q.sea?(q.sea>2?2:1):Math.min(q.hd<=NEW1?0:q.hd<=NEW2?1:2,(q.dt>=8?2:q.dt>=4?1:0)+(q.of==='kazdel'||q.db<=9?1:0))}
 const W={cells,at,start:LAND.start,boss:LAND.boss,main,towns:LAND.towns.map(q=>q.i),dens:[]};
 if(jy)W.sites=LAND.sites;
 const free=(gap)=>main.filter(q=>!q.x&&!q.cl&&q.dt>=1&&q.db>1&&!(gap&&q.nb.some(j=>cells[j].x)));
 const put=(n,mk,gap)=>{const l=free(gap).filter(q=>mk!==W.pack||!q.neck);for(let k=0;k<n&&l.length;k++){const j=R()*l.length|0,q=l[j];l[j]=l[l.length-1];l.pop();if(q.x||gap&&q.nb.some(i=>cells[i].x))continue;q.x=mk(q)}};
 const S0_=cells[LAND.start];
 /* 天灾云：两片。近的一片离本舰 10～15 格，半径 2；远的一片半径 3。云里好东西多，敌人也凶 */
 W.clouds=[];for(let k=0;k<2;k++){const R0=k?3:2,l=main.filter(q=>!q.x&&!q.neck&&q.db>14&&(jy&&k?hexd(q,cells[LAND.sites.回望门])<=9&&q.r<38:k?hexd(q,S0_)>=22&&hexd(q,S0_)<=42:hexd(q,S0_)>=10&&hexd(q,S0_)<=15)&&W.clouds.every(c=>hexd(cells[c.c],q)>=14)&&LAND.towns.every(t=>hexd(t,q)>R0+1)&&q.nb.length===6&&(!jy||TERRA_JIEYUAN.places.every(([n])=>hexd(cells[LAND.sites[n]],q)>R0)));if(!l.length)continue;const o=pick(l),cs=main.filter(q=>hexd(q,o)<=R0&&(hexd(q,o)<R0||R()<.72)&&!(q.x&&q.x.t==='den')).map(q=>q.i);W.clouds.push({c:o.i,r:R0,cs});for(const i of cs){const q=cells[i];q.cl=k+1;if(q.x&&q.x.t!=='town')q.x=null}
  o.x={t:'event',e:'core',cl:1};const fr=cs.map(i=>cells[i]).filter(q=>!q.x&&q.i!==o.i),deal=(n,mk)=>{for(let j=0;j<n&&fr.length;j++){const e=fr.splice(R()*fr.length|0,1)[0];e.x=mk(e)}},P=POOL[o.of];deal(k?4:2,()=>({t:'chest',r:3}));deal(k?2:1,()=>({t:'event',e:'wrecks',cl:1}));deal(k?3:2,()=>({t:'event',e:'crys',cl:1}));deal(k?3:2,()=>({t:'foe',foes:R()<.5?[pick(P.e)]:[pick(P.c),pick(P.b)],elite:1}))}
 const rooms=L=>{const l=['trap','trap','door','chest','chest','pool','shop',...(on('relay')?['relay','vault','relay','vault']:[])],used=[],o=()=>{for(let n=0;;n++){const k=pick(l);if(n>9||!used.includes(k)){used.push(k);return k}}},c=on('tinder')?[]:['camp'];return L===1?[0,o(),1,...c,2]:L===2?[0,o(),1,o(),...c,2]:[0,o(),o(),1,...c,2]};
 W.rooms=rooms;
 /* 祸源：第一处在本舰附近，其余散在各国，每处离最近的城 2～4 格 */
 const ds=LAND.way.get(LAND.start).d,used=new Set();if(jy)gardenDens(W,R,late,on);else for(let k=0;k<5;k++){let l=main.filter(q=>!q.x&&!q.cl&&!q.neck&&q.k===1&&q.dt>=2&&q.dt<=4&&q.db>4&&!used.has(q.of)&&W.dens.every(i=>hexd(cells[i],q)>=15));const near=q=>{let b=null,d=99;for(const t of LAND.towns){const h=hexd(t,q);if(h<d){d=h;b=t}}return ds.get(b.i)??99};l=l.map(q=>[q,near(q)]).filter(([q,d])=>k===0?d<=6&&hexd(q,S0_)<=10&&hexd(q,S0_)>=4:k<3?d<=34:true).map(a=>a[0]);if(!l.length)continue;const q=pick(l);used.add(q.of);W.dens.push(q.i);q.x={t:'den',nat:q.of,n:DENN[q.of]};q.dd=near(q)}
 W.dens.sort((a,b)=>cells[a].dd-cells[b].dd);W.dens.forEach((i,k)=>{const x=cells[i].x,P=POOL[x.nat];x.lv=[1,1,2,2,3][k]||2;const L=x.lv;x.w=null;x.at=WAKE[k]+late;x.fl=[L===1?[pick(P.a),pick(P.b)]:L===2?[pick(P.b),pick(P.b)]:[pick(P.c),pick(P.b)],L===1?[pick(P.b),pick(P.a),pick(P.a)]:L===2?[pick(P.c),pick(P.b)]:[pick(P.c),pick(P.c),pick(P.b)],L===1?[pick(P.e)]:L===2?[pick(P.e),pick(P.b)]:[pick(P.e),pick(P.c)]];cells[i].seen0=1;if(jy)gardenRooms(x,R);else x.rm=rooms(L)});
 if(!on('scourge')){const l=Object.keys(WOE);for(const i of W.dens){const k=R()*l.length|0;cells[i].x.w=l[k];l.splice(k,1)}}
 for(const i of W.dens){const x=cells[i].x;x.rm0=[...x.rm];if(on('scourge')){x.at=FAR}}
 W.pack=q=>{const P=POOL[q.of],z=q.zone,u=R();if(q.hd<=NEW1)return {t:'foe',foes:u<.55?[pick(P.a),pick(P.a)]:u<.82?[pick(P.a)]:[pick(P.b)]};if(z>0&&u<(q.hd<=NEW2?.05:.10))return {t:'foe',foes:[pick(P.e)],elite:1};const v=R();return {t:'foe',foes:z===0?(v<.5?[pick(P.a),pick(P.a)]:v<.7?[pick(P.a),pick(P.a),pick(P.a)]:[pick(P.b)]):z===1?(v<.35?[pick(P.b),pick(P.a)]:v<.65?[pick(P.b),pick(P.b)]:v<.8?[pick(P.b),pick(P.a),pick(P.a)]:[pick(P.c)]):(v<.4?[pick(P.c),pick(P.b)]:v<.65?[pick(P.c),pick(P.c)]:[pick(P.b),pick(P.b),pick(P.a)])}};
 /* 圣所：八座里放六座，第一座离本舰不远 */
 {const ks=Object.keys(ALTAR),A=[];for(let k=0;k<HMAP;k++){const l=main.filter(q=>!q.x&&!q.cl&&!q.neck&&q.k===1&&q.dt>=2&&q.dt<=6&&q.db>5&&(k?hexd(q,cells[LAND.start])>10:hexd(q,cells[LAND.start])<=8&&hexd(q,cells[LAND.start])>=3)&&A.every(a=>hexd(a,q)>=11));if(!l.length)continue;const q=pick(l),j=R()*ks.length|0;q.x={t:'altar',k:ks[j]};ks.splice(j,1);A.push(q)}W.altars=A.map(q=>q.i)}
 const deck=(f)=>{let l=[];return ()=>{if(!l.length){l=EVENTS.filter(e=>!e.fixed&&!e.cl&&(!e.lore||on(e.lore))&&(!e.tag||on(e.tag))&&f(e)).map(e=>e.id);for(let i=l.length-1;i>0;i--){const j=R()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}}return l.pop()}},ev=deck(e=>!e.road&&!e.sea),es=deck(e=>e.sea),trapK=q=>q.of==='sami'||q.of==='kjerag'||BIO[q.of]==='snow'?'ice':BIO[q.of]==='dark'||BIO[q.of]==='rock'?'lava':'bog';
 for(const j of S0_.nb){const q=cells[j];if(q.r<S0_.r&&q.x&&!q.pl&&!['town','den','altar','boss'].includes(q.x.t))q.x=null}   // 本舰后面两格空着，别挤在一起
 if(!jy){const P=POOL[S0_.of],l=main.filter(q=>!q.x&&!q.neck&&!q.pl&&hexd(q,S0_)>=2&&hexd(q,S0_)<=3&&q.dt>=1),a=pick(l),lm=LAND.towns.filter(t=>!t.pl.ship).sort((p,q)=>hexd(p,S0_)-hexd(q,S0_))[0];a.x={t:'chest',r:1,tut:1};const m2=l.filter(q=>q!==a&&hexd(q,a)>=2&&hexd(q,a)<=4),b=pick(m2.length?m2:l.filter(q=>q!==a));b.x={t:'foe',foes:[P.a[0],P.a[0]],tut:1};W.tut={box:a.i,foe:b.i,town:lm.i}}
 if(jy){
  W.tut={town:LAND.sites.听运亭};W.gate=LAND.sites.录籍塔;
  for(const t of LAND.towns)cells[t.i].x.jy=1;
  gardenSites(W)
 }else W.gate=LAND.towns.filter(t=>t.of==='sami').sort((a,b)=>a.db-b.db)[0]?.i??LAND.boss;
 const n=main.length;put(n/19|0,W.pack,0);put(n/42|0,q=>({t:'chest',r:1+q.zone}),1);put(n/27|0,()=>({t:'event',e:ev()}),0);put(n/85|0,()=>({t:'camp'}),0);
 {const l=main.filter(q=>!q.x&&!q.cl&&!q.neck&&q.dt>=2);for(let k=0;k<n/120;k++){const q=pick(l);if(q&&!q.x&&!q.nb.some(j=>cells[j].x))q.x={t:'trap',k:trapK(q)}}}
 /* 海上：漂流箱、海里的敌人、漩涡、没人的船 */
 {const l=LAND.coast.map(q=>cells[q.i]),m=l.length,sp=(c,mk)=>{for(let k=0;k<c;k++){const q=pick(l);if(!q.x&&!q.nb.some(j=>cells[j].x))q.x=mk(q)}},P=POOL.sea;sp(m/26,q=>({t:'chest',r:1+q.zone,sea:1}));sp(m/34,()=>({t:'event',e:es()}));sp(m/40,()=>({t:'trap',k:'whirl'}));sp(m/26,q=>q.sea>2&&R()<.18?{t:'foe',foes:[pick(P.e)],elite:1}:{t:'foe',foes:R()<.5?[pick(P.b),pick(P.a)]:[pick(P.c)]})}
 /* 灾厄首领：潜伏在鬼域里，离本舰近的先醒 */
 const far=(l,q,d)=>l.every(i=>hexd(cells[i],q)>=d),near=(a,b)=>q=>q.hd>=a&&q.hd<=b;
 const site=(n,f,gap,mk,first)=>{const A=[];for(let k=0;k<n;k++){let l=main.filter(q=>!q.x&&!q.cl&&!q.neck&&!q.pl&&q.sub===undefined&&q.k<2&&q.db>4&&f(q)&&far(A,q,gap)&&far(W.dens,q,3));if(!k&&first){const m=l.filter(first);if(m.length)l=m}if(!l.length)break;const q=pick(l);q.x=mk(q,k);A.push(q.i)}return A};
 W.haunts=[];if(on('scourge')){const l=Object.keys(SCG).filter(k=>k!=='drift'||!jy&&on('ship'));W.haunts=site(RULE.scourge.n_,q=>q.dt>=2&&q.dt<=6&&q.hd>=9,13,()=>{const k=l.splice(R()*l.length|0,1)[0];return {t:'haunt',w:k,s:1}},near(9,18)).sort((a,b)=>cells[a].hd-cells[b].hd);W.haunts.forEach((i,k)=>{cells[i].x.at=WAKE[k]+late})}
 /* 邪教祭坛、石像英雄、热气球 */
 W.cults=on('chaos')||on('scourge')?site(6,q=>q.dt>=1&&q.dt<=7,10,()=>({t:'cult',at:pick(['str','int','awr','tal','vit','spd'])}),near(4,9)):[];
 W.heros=on('hero')?site(5,q=>q.dt>=2,12,()=>({t:'hero'}),near(5,12)):[];
 W.balls=on('balloon')?site(4,q=>q.dt>=1&&q.dt<=5,14,()=>({t:'ball'}),near(4,12)):[];
 /* 海蚀洞和暗礁 */
 W.caves=[];if(on('cave')){const S=LAND.sea.map(q=>cells[q.i]).filter(q=>q.sea>=2&&q.sea<=3&&q.nb.length>=5&&!q.nb.some(j=>cells[j].x));for(let k=0;k<4;k++){let l=S.filter(q=>!q.x&&far(W.caves,q,12));if(!k){const m=l.filter(q=>q.hd<=26);if(m.length)l=m}if(!l.length)break;const q=pick(l),P=POOL.sea,o=pick(['trap','chest','pool','vault'].filter(r=>r!=='vault'||on('relay')));q.x={t:'den',cave:1,nat:'sea',n:'海蚀洞',lv:q.hd>24?3:2,at:FAR,w:null,fl:[[pick(P.b),pick(P.b)],[pick(P.c),pick(P.b),pick(P.a)]],rm:[0,o,1]};q.x.rm0=[...q.x.rm];W.caves.push(q.i)}}
 if(on('ship')){const l=LAND.sea.map(q=>cells[q.i]).filter(q=>q.sea<=2&&!q.x);for(let k=0;k<LAND.coast.length/70;k++){const q=pick(l);if(!q.x&&!q.nb.some(j=>cells[j].x))q.x={t:'trap',k:'reef'}}}
 W.refill=(busy)=>{const l=free(0).filter(q=>!q.seen&&busy.every(o=>hexd(cells[o],q)>5));for(let k=0;k<7&&l.length;k++){const q=l[R()*l.length|0];if(!q.x)q.x=R()<.8&&!q.neck?W.pack(q):{t:'chest',r:1+q.zone}}};
 // 沿用原有格号和铁路。迁徙只移动服务、库存和城模，货单投递到固定站点。
 W.lines=[];
 if(!jy)for(const [home,stop] of [[870,1052],[1454,1245],[1529,1325],[1358,1823],[1903,1642],[1964,1907],[2236,2189],[2906,2908],[1346,1819]]){
  const a=cells[home],b=cells[stop];
  if(a?.x?.t!=='town'||b?.x?.t!=='town'||!LAND.way.get(home)?.d.has(stop))continue;
  a.x.mobile=home;a.x.to=stop;a.x.depart=3+W.lines.length%3;
  b.x={t:'town',station:1,n:b.pl.n+'站',nat:b.x.nat,w:1,port:+LAND.port.has(stop)};
  W.lines.push([home,stop])
 }
 // 聚落之间留出野外探索带。被合并的聚落保留地形，取消补给和地名。
 const kept=[];
 for(const q of main.filter(v=>v.x?.t==='village').sort((a,b)=>b.dt-a.dt||a.i-b.i)){
  if(!jy&&(q.dt<3||!far(kept,q,5))){q.x=null;q.outland=1}
  else kept.push(q.i)
 }
 W.docks=[];
 if(on('ship')){
  const coast=main.filter(q=>q.go&&!q.cl&&!q.x&&!q.neck&&q.sn?.length&&q.sn.some(i=>!cells[i].x)).sort((a,b)=>a.hd-b.hd||a.i-b.i);
  for(const q of coast){
   if(!far([...LAND.port.keys(),...W.docks],q,10))continue;
   q.x={t:'village',wharf:1,port:1,w:2,n:(NAT.find(n=>n.id===q.of)?.cn||'沿岸')+'码头',nat:q.of};
   q.seen=true;q.outland=0;W.docks.push(q.i);if(W.docks.length===12)break
  }
 }
 // 船靠岛时仍以海上格结算。保留通航水道和全船同行，岛屿可交易、休整、修船。
 const openWater=LAND.coast.map(q=>cells[q.i]).filter(q=>q.sea>=2&&q.nb.length>=4&&!q.x&&!q.nb.some(i=>cells[i].x?.t==='den'));
 W.islands=[];W.supplies=[];
 const islands=['灯芯岛','潮痕岛','栖风屿','白砾岛','碎星礁','藤壶岛','双桅屿','盐晶岛','晨湾岛','紫潮屿','石帆岛','鹭眠岛'];
 const locate=(list,gap)=>{const pool=openWater.filter(q=>!q.x&&far(list,q,gap));return pool.length?pick(pool):null};
 for(const n of islands){
  const q=locate(W.islands,10);if(!q)break;
  q.x={t:'village',island:1,port:1,w:2,n,nat:'iberia'};q.seen0=1;
  W.islands.push(q.i)
 }
 for(let k=0;k<20;k++){
  const q=locate([...W.islands,...W.supplies],6);if(!q)break;
  q.x={t:'camp',supply:1,n:'海上补给浮台'};W.supplies.push(q.i)
 }
 if(on('cave')){
  for(const n of ['潮汐泵站','失航船坞','沉钟礁堡','冰窟 · 深潜观测井','孤灯哨所','盐雾矿坑','海沟仓城','暗流闸门']){
   const q=locate(W.caves,9);if(!q)break;
   const P=POOL.sea,l=W.caves.length%3+1,mid=on('relay')?'relay':'door';
   const fl=[[pick(P.a),pick(P.b)],[pick(P.b),pick(P.c)],[pick(P.e),pick(P.b)]];
   const rm=l===1?[0,'shop','chest',1]:l===2?[0,'trap',1,'shop',2]:[0,mid,1,'pool','trap',2];
   if(l===1)fl.pop();
   q.x={t:'den',cave:1,nat:'sea',n,lv:l,at:FAR,w:null,fl,rm,rm0:[...rm]};
   W.caves.push(q.i)
  }
 }
 // 远洋航路稀疏布置漂流物和海上遭遇，保留大段自由水面。
 const ocean=LAND.sea.slice(LAND.coast.length).map(q=>cells[q.i]);
 for(let i=0;i<Math.floor(ocean.length/58);i++){
  const q=pick(ocean);
  if(q.x||q.nb.some(j=>cells[j].x))continue;
  q.x=i%4===0?{t:'foe',foes:[pick(POOL.sea.c)]}:i%4===1?{t:'chest',r:2,sea:1}:{t:'event',e:es()}
 }
 for(const i of [...W.dens,...W.caves])fitTrapRoom(cells[i].x);
 if(jy&&jy2)jyDeploy2(W);
 return W}
