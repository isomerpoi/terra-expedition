/* 由真实 stage.js 取投影和点击入口。每个镜头用同一行列、地形高度及画面逻辑像素，
   不把格号、选中格或落点提示交给反查函数。另检测可见实例底边和 writeMask 字节。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const read=(f)=>fs.readFileSync(path.join(__dirname,'../src/'+f+'.js'),'utf8').replaceAll('\r','');
require('../src/_load')('LAND,LANDH,LAND_JIEYUAN,NAT_JIEYUAN,hexd,COLS,ROWS');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const L=LAND_JIEYUAN,C=L.cells,P=C.filter(q=>q.go),S=L.sites;
const st=read('stage'),between=(a,b)=>{const s=st.indexOf(a),e=st.indexOf(b,s+1);assert(s>=0&&e>s,a);return st.slice(s,e)};
const code=[
 between('const S=1,',',TEST=')+';',
 'let vw=1,vh=1,dpr=1,eng=null,B=null,dirty=true,scene="map",G={map:LAND_JIEYUAN,isJY:true};',
 between('const TC=','/* 推拉镜头'),between('const mapK=','/* 小摆设'),
 read('jyclimb'),read('jylens'),read('jysky'),read('jylift'),read('jyterrain'),
 'const M3={on:true},SurveyCloud13={begin(){}},VIS=[],gardenView15=null;',
 between('function writeCells(cells){','const VIS=[]'),between('function writeMask(cells){','/* 战场'),
 read('town').match(/function gardenOverview15\(\)\{[^}]*\}/)[0],
 'eng={mask(){}};writeMask(G.map.cells);',
 'return {cam,pr,basis,pickCell,cx,cy,hFull,homeAt,tiltOf,mapK,kMin,ground,gardenOverview15,mask,A:GardenAscent4,lens:GardenLens4,',
 'set(w,h,z=1){vw=w;vh=h;zoom=z;XM=LAND_JIEYUAN.cols*W;YM=LAND_JIEYUAN.rows*HH},',
 'draw(){writeCells(G.map.cells);return {buf,nI,nC,VIS}},',
 'move(o){Object.assign(cam,o);basis()}}'
].join('\n');
const {cam,pr,pickCell,cx,cy,hFull:h,homeAt,tiltOf,mapK,kMin,gardenOverview15,mask,A,set,draw,move,lens}=Function(code)();
const where=q=>q&&[q.i,q.r,q.c,h(q)].join('/');
assert.equal(LANDH,'6pempf');assert.equal(P.length,3108);assert.equal(C.length,4198);
const fixed={邙山镇:.46,听运亭:.96,观景长廊:1.58,迎客楼:2.02,回望门:2.82,红木栈道:3.22,
 藏宝阁:2.34,录籍塔:2.68,飞瀑:4.12,留影祠:4.06,见字祠:5.38,岁陵裂隙:.74,寒潭:.46};
for(const [name,alt] of Object.entries(fixed))assert.equal(h(C[S[name]]),alt,name);
for(const q of C){
 const i=4*(L.cols*q.r+q.c);
 assert(h(q)>=.16&&h(q)<=5.5);
 assert.equal(mask[i+1],Math.round(h(q)*40));
 assert(mask[i+1]<255);
 if(q.k===3)assert.equal(h(q),.16);
 if(q.go)assert(h(q)>=.46&&h(q)<=5.38);
 for(const j of q.nb)assert(A.base(q)<h(C[j])&&hexd(q,C[j])===1,where(q));
 if(q.nb.length<6)assert(A.base(q)<0);
 assert.equal(lens.at(cx(q),cy(q)),q.i)
}
for(const path of A.walk)for(let j=1;j<path.length;j++){
 const a=C[path[j-1]],b=C[path[j]];assert(a.go&&b.go&&a.nb.includes(b.i));
 assert(Math.abs(h(a)-h(b))<=1.5);assert(A.way(a,b));
 if(path===A.gap)assert(h(a)-h(b)>=.65)
}
const cascades=A.falls.map(([i,j])=>h(C[i])-h(C[j]));
assert(A.falls.some(([i])=>i===S.飞瀑)&&Math.min(...cascades)>3.5);
assert(h(C[S.留影祠])-h(C[S.寒潭])>3.5);
console.log('PASS 地标',JSON.stringify(fixed),'峭壁',A.rims.flat().length,'断崖落差',Math.min(...cascades).toFixed(3),Math.max(...cascades).toFixed(3),'裂谷',A.gap.map(i=>h(C[i])).join('→'));
const metrics={projected:0,integer:0,visible:0,skirts:0},details=[];
function check(q,w,h0,round=false){
 let [x,y,s]=pr(cx(q),cy(q),h(q));
 if(round){x=Math.round(x);y=Math.round(y)}
 const hit=pickCell(x,y);
 if(hit!==q)throw Error(JSON.stringify({w,h0,point:[x,y,s],q:where(q),hit:where(hit),cam,round}));
 metrics[round?'integer':'projected']++
}
function visible(w,h0,all=false){
 const {VIS,nI,buf}=draw();
 assert.equal(VIS.length,nI);
 const set=new Set(VIS);
 VIS.forEach((q,i)=>{
  assert(Math.abs(buf[12*i+9]-A.base(q))<1e-5&&buf[12*i+9]<h(q));metrics.skirts++
 });
 for(const q of C){
   const [x,y,s]=pr(cx(q),cy(q),h(q));
   if(s>0&&x>=0&&x<w&&y>=0&&y<h0){
    assert(set.has(q),'可见格提前剔除 '+JSON.stringify({q:where(q),cam,x,y}));
    if(q.go){check(q,w,h0);metrics.visible++}
   }else if(all)throw Error('全图出界 '+where(q))
 }
}
for(const [w,h0] of [[1600,900],[1280,720],[844,390],[390,844],[360,740],[1024,768]]){
 set(w,h0);const overview=gardenOverview15(),low=kMin(),before=metrics.projected;
 move(overview);visible(w,h0,true);
 const ratios=[.62,1,1.8];
 for(const ratio of ratios){
  set(w,h0,ratio);
  for(const q of P){
   move(homeAt(q));check(q,w,h0);check(q,w,h0,true)
  }
 }
 for(const k of [low,16,33,67,110]){
  for(const q of P){
   move({x:cx(q),y:cy(q),k,tilt:tiltOf(k),z:h(q)});
   check(q,w,h0)
  }
  for(const id of Object.values(S)){
   const q=C[id];move({x:cx(q)+.33,y:cy(q)-.24,k,tilt:tiltOf(k),z:h(q)});visible(w,h0)
  }
 }
 const row={w,h:h0,all:P.length,k:+overview.k.toFixed(3),tilt:tiltOf(60),checks:metrics.projected-before};
 details.push(row);console.log('PASS 反查',JSON.stringify(row))
}
console.log('PASS PICK 100%',JSON.stringify({...metrics,cases:metrics.projected+metrics.integer,hash:sha(JSON.stringify(details))}));
// 额外的九种视口。小屏竖屏的第一组缩放会使飞瀑附近的高、低格心重合到同一像素。
// 在所有通行格测试取整；另在每段栈道两级落脚点间取三个镜头，用真实视锥检查投影和裙边。
function sweep(){
 for(const key of Object.keys(metrics))metrics[key]=0;
 details.length=0;
 const views=[[320,568],[568,320],[430,932],[932,430],[768,1024],[1366,768],[1536,864],[1920,1080],[2560,1080]];
 // 原始重现条件。精确坐标可以分别选中两层，指针取整后应选中当前聚焦的台面。
 set(320,568,.78);
 const cliff=C[L.at.get('24,25')],valley=C[L.at.get('22,25')];
 assert(cliff.go&&valley.go&&h(cliff)-h(valley)>3);
 move(homeAt(cliff));
 const screen=q=>pr(cx(q),cy(q),h(q)).slice(0,2),rounded=q=>screen(q).map(Math.round);
 assert.deepEqual(rounded(cliff),rounded(valley));
 assert.equal(pickCell(...screen(cliff)),cliff);
 assert.equal(pickCell(...screen(valley)),valley);
 assert.equal(pickCell(...rounded(cliff)),cliff);
 console.log('PASS 同像素',JSON.stringify({w:320,h:568,point:rounded(cliff),high:screen(cliff),low:screen(valley)}));
 const edges=[];
 for(const path of A.walk){
  for(let j=1;j<path.length;j++){
   const a=C[path[j-1]],b=C[path[j]];
   if(Math.abs(h(a)-h(b))>.12)edges.push([a,b])
  }
 }
 assert(edges.length>=5);
 let frames=0;
 for(const [w,h0] of views){
  const before={...metrics};
  set(w,h0,1);
  move(gardenOverview15());visible(w,h0,true);
  for(const ratio of [.78,1,1.32]){
   set(w,h0,ratio);
   for(const q of P){
    move(homeAt(q));check(q,w,h0);check(q,w,h0,true)
   }
  }
  set(w,h0,1);
  for(const [a,b] of edges){
   const f=homeAt(a),g=homeAt(b);
   for(const t of [.25,.5,.75]){
    const c={};
    for(const key of ['x','y','z','tilt','k'])c[key]=f[key]+t*(g[key]-f[key]);
    move(c);visible(w,h0);frames++
   }
  }
  const row={w,h:h0,edges:edges.length,frames:3*edges.length};
  for(const k of Object.keys(metrics))row[k]=metrics[k]-before[k];
  details.push(row);console.log('PASS 阶梯视口',JSON.stringify(row));
 }
 assert.equal(P.length*views.length*3,metrics.integer);
 console.log('PASS ADDITIONAL VIEWS',JSON.stringify({...metrics,cases:metrics.projected+metrics.integer,views:views.length,frames,edges:edges.length,hash:sha(JSON.stringify(details))}))
}
sweep();
// 16 种屏幕，从 60% 连续加至 180%。用格心投影的整数逻辑像素模拟鼠标和取整的触控坐标。
function zoomSweep(){
 metrics.integer=0;
 const widths=[[320,568],[568,320],[360,740],[375,812],[390,844],[414,896],[430,932],[932,430],[740,360],[768,1024],[800,600],[1280,720],[1366,768],[1600,900],[1920,1080],[2560,1080]];
 for(const [w,h0] of widths){
  const count=metrics.integer;
  for(let i=0;i<=60;i++){
   const z=.60+.02*i;
   set(w,h0,z);
   for(const q of P){move(homeAt(q));check(q,w,h0,true)}
  }
  console.log('PASS round sweep',w,h0,metrics.integer-count);
 }
 assert.equal(metrics.integer,61*widths.length*P.length);
 console.log('PASS ZOOM',JSON.stringify({views:widths.length,scales:61,cells:P.length,integer:metrics.integer}))
}
zoomSweep();
