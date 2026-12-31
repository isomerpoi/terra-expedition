/* 用 src/ 里的造型代码离线画出物品、武器和护具的图标，不用浏览器和显卡。
   用法：node tools/miniatures.cjs 素材      → 素材/img/i、素材/img/g。先运行 tools/get_libs.py */
'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,'src',file+'.js'),'utf8');
global.window=global;
const out=path.resolve(process.argv[2]||'素材');
require(path.join(out,'lib','three.js'));
require(path.join(root,'src/_load'))('ITEMS,ALTAR,ATLAS9,GEAR,GEAR_,VESSELS13');
const registry=Function('ALTAR','IC',read('model')+'\n'+read('place').split('const m3=')[0]+'\n'+read('ftkart')+'\nreturn M3')(ALTAR,{});
const cache=new Map();
function mesh(id){
 if(!cache.has(id)){
  const f=registry.lib[id];assert.equal(typeof f,'function',id);
  const a=registry.sculpture(f).attributes;
  assert.ok(a.position.count>=3&&a.position.count%3===0,id);
  for(const att of Object.values(a))assert.ok(att.array.every(Number.isFinite),id);
  cache.set(id,a)
 }
 return cache.get(id)
}
// RGB 只从实体色、三档光照和自发光权重得出。正交相机保证小尺寸下的轮廓不会变形。
const view={warp:[-.28,.37],cult:[-.37,.41],tent:[-.43,.4],holy:[-.33,.46],panax:[-.14,.30],nettle:[-.17,.28],ftic:[-.24,.44],pearl:[-.32,.4],wort:[-.62,.5],boat2:[-.52,.48],boat1:[-.42,.41],w_fish:[-.22,.36],w_fountain:[-.3,.54],w_pool:[-.39,.58]};
function render(key,n,angles,span=.795,aa=4){
 const [yaw,pitch]=angles||view[key.replace(/^it_/,'')]||[-.40,.405];
 const a=mesh(key),pos=a.position.array,nrm=a.normal.array,col=a.color.array;
 const w=n*aa,d=w*w,X=Math.cos(yaw),Z=Math.sin(yaw),Y=Math.cos(pitch),S=Math.sin(pitch);
 const pt=new Float64Array(pos.length);
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
 for(let j=0;j<pos.length;j+=3){
  const r=pos[j]*X+pos[j+2]*Z,z=-pos[j]*Z+pos[j+2]*X,y=pos[j+1]*Y-z*S;
  pt[j]=r;pt[j+1]=-y;pt[j+2]=pos[j+1]*S+z*Y;
  x0=Math.min(x0,r);x1=Math.max(x1,r);y0=Math.min(y0,-y);y1=Math.max(y1,-y)
 }
 const scale=w*span/Math.max(x1-x0,y1-y0);
 for(let j=0;j<pt.length;j+=3){
  pt[j]=(pt[j]-(x0+x1)/2)*scale+(w-1)/2;pt[j+1]=(pt[j+1]-(y0+y1)/2)*scale+(w-1)/2
 }
 const depth=new Float32Array(d).fill(-Infinity),px=new Uint8Array(d*4);
 for(let j=0;j<pt.length;j+=9){
  const x=pt[j],y=pt[j+1],z=pt[j+2],ux=pt[j+3]-x,uy=pt[j+4]-y,uz=pt[j+5]-z,vx=pt[j+6]-x,vy=pt[j+7]-y,vz=pt[j+8]-z,D=ux*vy-uy*vx;
  if(D>-.000001)continue;
  const left=Math.ceil(x+Math.min(0,ux,vx)),right=Math.floor(x+Math.max(0,ux,vx)),top=Math.ceil(y+Math.min(0,uy,vy)),bottom=Math.floor(y+Math.max(0,uy,vy));
  const light=-.46*(nrm[j]*X+nrm[j+2]*Z)+nrm[j+1]*.77+.45*(-nrm[j]*Z+nrm[j+2]*X);
  const lit=light>.54?1.065:light>.04?.889:.695,glow=a.fx.array[j/3*4];
  const tone=i=>Math.round(Math.min(1,col[j+i]*(lit*(1-glow)+.88*glow)+.13*glow)*255);
  const R=tone(0),G=tone(1),B=tone(2);
  for(let v=top;v<=bottom;v++)for(let u=left;u<=right;u++){
   const e=((u-x)*vy-(v-y)*vx)/D,f=(ux*(v-y)-uy*(u-x))/D;
   if(e<-.0000001||f<-.0000001||e+f>1.0000001)continue;
   const i=u+w*v,h=z+e*uz+f*vz;
   if(h<=depth[i])continue;
   depth[i]=h;
   const k=i*4;px[k]=R;px[k+1]=G;px[k+2]=B;px[k+3]=255
  }
 }
 // 稍收紧背面的细边。只给剪影描线，避免在每个三角面产生线框。
 const out=Buffer.alloc(n*n*4),edge=Math.max(1,Math.round(w*.007));
 const offsets=[];
 for(let t=0;t<16;t++)offsets.push(Math.round(edge*Math.sin(t*Math.PI/8))*w+Math.round(edge*Math.cos(t*Math.PI/8)));
 let area=0;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let r=0,g=0,b=0,l=0;
  for(let j=0;j<aa;j++)for(let i=0;i<aa;i++){
   const p=(y*aa+j)*w+x*aa+i,h=p*4;
   if(px[h+3]){r+=px[h];g+=px[h+1];b+=px[h+2];l++}
   else if(x>0&&x<n-1&&y>0&&y<n-1&&offsets.some(delta=>depth[p+delta]>-Infinity)){r+=17;g+=30;b+=42;l++}
  }
  if(l){
   const h=(y*n+x)*4;out[h]=Math.round(r/l);out[h+1]=Math.round(g/l);out[h+2]=Math.round(b/l);out[h+3]=Math.round(l*255/(aa*aa));area++
  }
 }
 assert.ok(area>n*n*.035&&area<n*n*.81,'轮廓范围异常 '+key);
 return out
}
function u32(v){const b=Buffer.alloc(4);b.writeUInt32BE(v>>>0);return b}
function chunk(tag,data){
 const c=Buffer.concat([Buffer.from(tag),data]);let v=-1;
 for(const x of c){v^=x;for(let k=0;k<8;k++)v=(v>>>1)^((v&1)?0xedb88320:0)}
 return Buffer.concat([u32(data.length),c,u32(~v)])
}
function png(file,n,data){
 const scan=Buffer.alloc((n*4+1)*n);
 for(let y=0;y<n;y++)data.copy(scan,y*(n*4+1)+1,y*n*4,(y+1)*n*4);
 const bytes=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u32(n),u32(n),Buffer.from([8,6,0,0,0])])),chunk('IDAT',zlib.deflateSync(scan,{level:9})),chunk('IEND',Buffer.alloc(0))]);
 if(!fs.existsSync(file)||!bytes.equals(fs.readFileSync(file)))fs.writeFileSync(file,bytes)
}
function renderProtection(dir){
 const collection=Function('M3','GEAR','VESSELS13',read('armorart13')+'\n'+read('treasure10')+'\nreturn Treasure10')(registry,GEAR,VESSELS13);
 fs.mkdirSync(dir,{recursive:true});
 const items=[...Object.values(GEAR_).filter(o=>o.model13),...VESSELS13];
 for(const o of items){
  const id=o.ic,m=collection.model(id);
  for(const a of Object.values(m.attributes))assert(a.array.every(Number.isFinite),id);
  cache.set(id,m.attributes);
  let s=0;for(const c of id)s=(s*31+c.charCodeAt(0))>>>0;
  const {form}=o.model13;
  const pitch=({head:.23,body:.205,off:.19,foot:.32,neck:.33,trk:.27,vessel:.37})[o.sl]||.28;
  const yaw=(form==='speaker'||form==='horn'?-.59:o.sl==='off'?-.36:o.sl==='foot'?-.62:-.32)+(s%13-6)*.017;
  const rgba=render(id,116,[yaw,pitch+(s%9-4)*.016],.807,3);
  png(path.join(dir,id+'.png'),116,rgba);cache.delete(id);m.dispose()
 }
 console.log(items.length+' 件护具、饰品与器皿，116 × 116')
}
function renderWeapons(dir){
 const collection=Function('M3','GEAR',read('treasure10')+'\nreturn Treasure10')(registry,GEAR);
 fs.mkdirSync(dir,{recursive:true});
 const keys=Object.keys(GEAR_).filter(k=>GEAR_[k].form12);
 for(const id of keys){
  const model=collection.model(id);
  for(const a of Object.values(model.attributes))assert(a.array.every(Number.isFinite),id);
  cache.set(id,model.attributes);
  const no=Number(id.slice(-2));
  const data=render(id,116,[-.31-no%11*.019,.18+no%7*.024],.82,3);
  png(path.join(dir,id+'.png'),116,data);
  cache.delete(id);model.dispose()
 }
 console.log(keys.length+' 件武器与应急形态，116 × 116')
}
if(require.main===module){
 const icons=path.join(out,'img','i');fs.mkdirSync(icons,{recursive:true});
 const keys=Object.keys(ITEMS);
 for(const k of keys)png(path.join(icons,k+'.png'),128,render('it_'+k,128));
 console.log(keys.length+' 件道具图，128 × 128');
 renderWeapons(path.join(out,'img','g'));renderProtection(path.join(out,'img','g'))
}
