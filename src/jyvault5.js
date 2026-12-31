/* 是非境 / 当前庭院。Blender 装配件、门洞和场内斜射光。
 * 一次只画一个空间。庭院的四面分别消费一个真实方向，侧图只读取同一份邻接表。
 * 门廊朝向和相机状态放在 Underground 持有的表现对象里，不进入 Game。 */
const Vault5=(()=>{
 const raw=/*VAULT5*/"";
 const ink={jade:0x45e5ab,teal:0x54d6ea,purple:0xe296ff,pink:0xff91b3,red:0xff8260,gold:0xffd069,grey:0xb0cfc4,dim:0x78869a};
 let room,U,started,failed=false,layout='',live=null,loading=0;
 let rendered5=0,previous5=0,interval5=0;
 const groups=new Map(),floats=[],glow=[];
 const sky=`
   uniform vec4 view5;
   uniform float tick5,phase5;
   float wave(float x){return sin(x*4.73)*.045+sin(x*13.9)*.024+sin(x*41.1)*.006+sin(x*83.4)*.0023;}
   float noise5(vec2 p){
     vec2 i=floor(p),f=fract(p);
     f=f*f*(3.-2.*f);
     vec4 n=dot(i,vec2(51.,127.))+vec4(0.,51.,127.,178.);
     vec4 a=fract(sin(n)*19248.19);
     return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
   }
   void main(){
     vec2 uv=vec2(gl_FragCoord.x,view5.z-gl_FragCoord.y)/view5.xy;
     float t=tick5,y=uv.y,ratio=view5.x/view5.y;
     vec2 sun=vec2((uv.x-.65)*ratio,y-.188);
     float radius=length(sun)/clamp(ratio*1.515,.66,1.);
     vec3 c=mix(vec3(.35,.078,.207),vec3(.96,.331,.379),smoothstep(-.08,.165,y));
     // 五处裂隙共用青瓦和月门。保留粉雾底色，在云层、远山和石面反光上区分暮色。
     vec3 tint=phase5<.1?vec3(0.):phase5<.3?vec3(.046,.105,.026):
        phase5<.5?vec3(-.172,-.016,.147):phase5<.7?vec3(-.237,.091,.175):vec3(-.069,-.113,.066);
     c+=tint;
     c=mix(c,vec3(1.,.755,.68),smoothstep(.13,.32,y));
     c=mix(c,vec3(.405,.609,.648),smoothstep(.242,.477,y));
     c=mix(c,vec3(.075,.161,.235),smoothstep(.42,.98,y));
     c+=vec3(.245,.272,.116)*exp(-radius*6.3);
     float cloud=noise5(vec2(uv.x*2.3+t*.013,y*38.))+noise5(vec2(uv.x*6.31+t*.032,y*105.))*.42;
     c=mix(c,mix(vec3(1.,.992,.785),vec3(1.,.742,.32),smoothstep(.036,.263,y)),1.-smoothstep(.089,.091,radius));
     c=mix(c,mix(vec3(.833,.318,.445),vec3(1.,.839,.779),smoothstep(.01,.237,y)),.61*smoothstep(.604,1.116,cloud)*(1.-smoothstep(.35,.57,y)));
     for(int i=0;i<4;i++){
       float f=float(i),u=(uv.x-.5)*ratio+f*13.;
       float h=.233+f*.058-abs(uv.x-.5)*.128+wave(u*1.74+1.)+.02*wave(42.*u);
       vec3 hill=mix(vec3(.648,.383,.502)+tint*.522,vec3(.108,.283,.364)+tint*.226,.317*f);
       c=mix(c,hill,smoothstep(h-.004,h,y)*(1.-smoothstep(h,h+.227,y))*.77);
     }
     if(phase5>.94){
       c=mix(c,vec3(.323,.041,.046),.52);
       c+=exp(-3.5*length(vec2(sun.x+.12,y-.2)))*vec3(.856,.361,.02);
       c+=vec3(.67,.45,.089)*(1.-smoothstep(.072,.074,radius));
       c+=vec3(.39,.257,.111)*exp(-180.*abs(radius-.106));
     }
     gl_FragColor=vec4(c,1.);
   }`;
 const vertex=`
   attribute vec4 light5;
   attribute vec4 accent5;
   varying vec4 tone5;
   varying vec3 world5;
   varying float flame5;
   uniform float tick5;
   uniform vec3 center6;
   varying vec3 origin6;
   void main(){
     vec4 p=instanceMatrix*vec4(position,1.);
     vec3 c=light5.rgb;
     float rim=1.-smoothstep(.015,.071,abs(light5.w-.62745));
     float tile=1.-smoothstep(.015,.071,abs(light5.w-.27451));
     float fire=step(.92,light5.w);
     c=mix(c,c*.66+.43*accent5.rgb,tile);
     c=mix(c,accent5.rgb*(.59+c.r*.57),rim);
     c+=fire*vec3(.125,.076,.082)*(.73+.27*sin(tick5*3.85+p.z*1.33+p.x));
     tone5=vec4(c,accent5.w);
     flame5=fire;
     world5=p.xyz-center6;origin6=position;

     if(accent5.w>.819){
       p.x+=.041*sin(2.25*tick5+p.z+.96*p.y)*smoothstep(1.,3.8,position.y);
     }
     gl_Position=projectionMatrix*modelViewMatrix*p;
     if(abs(accent5.w-.733)<.004)gl_Position=vec4(-2.,0.,0.,1.);
   }`;
 const fragment=`
   varying vec4 tone5;
   varying vec3 world5;
   varying vec3 origin6;
   varying float flame5;
   uniform float tick5,phase5;
   uniform vec4 view5;
   uniform vec3 lamps6[8];
   uniform vec4 drop6[5];
   uniform vec3 scale6;
   uniform float mood6;
   uniform vec3 sun6;
   float soft(vec2 p){return 1./(1.+dot(p,p));}
   void main(){
     vec3 pt=world5/scale6;
     // 从近墙向内看。镜头身后的墙保留两侧墙脚，转身后整个门洞可见。
     
     vec2 uv=vec2(gl_FragCoord.x,view5.z-gl_FragCoord.y)/view5.xy;
     vec3 color=tone5.rgb;float t=tick5;
     if (uv.x>1.001||uv.y>1.001){gl_FragColor=vec4(.049,.087,.138,1.);return;}
     vec3 shade=mix(vec3(.83,.949,1.109),vec3(.752,.834,1.142),mood6);
     vec3 fire=vec3(1.,.428,.146);
     vec3 veil=mix(vec3(1.,.641,.686),vec3(.788,.466,.718),mood6);
     vec3 light=mix(vec3(1.158,.986,.84),vec3(1.089,.848,.94),mood6);
     float d=length(pt.xz);
     // 漫反射贴在构件上。只有很淡的冷暖偏色与阴影随世界坐标变化。
     float front=clamp(.66+dot(pt,sun6)*.085,0.,1.);
     float chips=fract(sin(dot(floor(world5.xz*vec2(196.,214.)),vec2(58.165,339.714)))*1847.54);
     vec3 col=color*mix(shade,light,front);
     float vap=sin(pt.x*1.503+pt.z*1.13-t*.51)*.35+.43*sin(pt.z*3.1+pt.x*.61+t*.69);
     if(tone5.a>.04 && tone5.a<.069){
       // 檐下投影，叠加室内陈设和足下的接触阴影。
       float e=1.-smoothstep(1.927,5.38,length(pt.xz+vec2(1.014,.55)));
       float shade6=.687+e*.359;
       for(int j=0;j<5;j++){
         vec4 a=drop6[j];vec2 n=(pt.xz-a.xy)*a.zw;
         shade6*=1.-.39*exp(-1.51*dot(n,n));
       }
       float gleam=clamp(vap+.519,0.,1.)*.059;
       col=col*shade6+vec3(.014,.026,.037)*e+vec3(.44,.823,1.)*gleam;
       float band=abs(pt.x*.886+pt.z*.476-sin(phase5*8.)*.92);
       col+=vec3(1.,.69,.368)*.073*(1.-smoothstep(.257,1.553,band));
     }
     float a=0.;
     for(int j=0;j<8;j++){
       vec3 p=pt-lamps6[j];
       a+=(.112+.008*sin(t*3.7+float(j)))/(.123+dot(p,p)*.914);
     }
     col+=fire*(.156+col)*min(1.39,a)*1.37;
     col=col*1.051+vec3(.014,.007,.004);
     if(tone5.a>.11&&tone5.a<.16)col*=vec3(.98,1.037,1.08);
     if(tone5.a>.32&&tone5.a<.49){
       float u=abs(origin6.x),l=origin6.y;
       float chain=smoothstep(2.92,3.851,l);
       col*=mix(vec3(.881,.878,.931),vec3(.932,1.09,1.11),chain);
       col+=vec3(.036,.041,.052)*chain;
     }
     col=mix(col,tone5.rgb*1.208,flame5);
     // 云气只往深处累积。门后回廊使用真实景深，不放一块平面挡住出口。
     float deep=max(-pt.z,length(pt.xz)*.828);
     float air=smoothstep(4.73,15.3,deep+vap*.6);
     float mist=exp(-1.375*abs(pt.y-.636-.193*vap))*smoothstep(1.62,7.25,d);
     float farV=smoothstep(9.1,22.,deep);
     vec3 ink=mix(vec3(.341,.593,.682),veil,smoothstep(.36,5.116,pt.y));
     col=mix(col,ink,clamp(air*.769+mist*.246+farV*.157,0.,.913));
     if(tone5.a>.21&&tone5.a<.261){
       col=mix(col,vec3(.608,.839,.808),smoothstep(4.602,10.1,d)*.727);
     }
     col+=.033*max(.0,sin(uv.x*14.+uv.y*11.64+sin(uv.x*33.+uv.y*20.)*.461-t*.086))*
          (1.-smoothstep(.215,.761,uv.y))*vec3(1.,.793,.626);
     col+=vec3(.017,.014,.011)*(chips-.52);
     float key=smoothstep(.267,.811,length((uv-.5)*vec2(1.159,1.081)));
     col=mix(col,col*vec3(.504,.674,.823),key);
     if(phase5>.94){
       col=pow(max(vec3(0.),col),vec3(1.024,1.198,1.329))*vec3(.936,.816,.673);
       col=mix(col,vec3(.708,.136,.043),smoothstep(5.,16.,deep)*.515);
       float lava=abs(sin(3.34*pt.x+pt.z*.35+sin(pt.z*4.17)*.312+sin(pt.z*16.)*.189));
       col+=step(pt.y,.07)*vec3(.941,.303,.045)*(.68+.192*sin(t*1.348+pt.x*7.))*exp(-lava*24.);
       col+=vec3(.252,.054,.034)*smoothstep(1.79,4.87,length(pt.xz))*exp(-abs(pt.y)*.92);
     }
     gl_FragColor=vec4(col,1.);
   }`;
 function read(bytes){
   const T=THREE;
   room=new T.Scene();
   U={lamps6:{value:Array.from({length:8},()=>new T.Vector3(90,90,90))},
      drop6:{value:Array.from({length:5},()=>new T.Vector4(90,90,1,1))},center6:{value:new T.Vector3()},
      scale6:{value:new T.Vector3(1,1,1)},mood6:{value:0},sun6:{value:new T.Vector3()},cam5:{value:new T.Vector3()},view5:{value:new T.Vector4()},tick5:{value:0},phase5:{value:0}};
   const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,
      vertexShader:'void main(){gl_Position=vec4(position.xy,.999,1.);}',fragmentShader:sky,depthWrite:false,depthTest:true}));
   bg.frustumCulled=false;bg.renderOrder=90;room.add(bg);
   const m=new T.ShaderMaterial({uniforms:U,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide});
   const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.length),base=4+v.getUint32(0,true);
   const data=JSON.parse(new TextDecoder().decode(bytes.subarray(4,base)));
   for(const [name,[offset,n,k]] of Object.entries(data)){
     const p=new Float32Array(n*3),c=new Uint8Array(n*4),ix=new Uint16Array(k);
     let b=base+offset;
     for(let i=0;i<n;i++,b+=10){
       for(let j=0;j<3;j++)p[i*3+j]=v.getInt16(b+2*j,true)/1024;
       for(let j=0;j<4;j++)c[i*4+j]=bytes[b+6+j]
     }
     for(let i=0;i<k;i++,b+=2)ix[i]=v.getUint16(b,true);
     const slots=name==='scattered6'||name==='brick6'?2:20;
     const geo=new T.BufferGeometry(),ink=new T.InstancedBufferAttribute(new Float32Array(slots*4),4);
     geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('light5',new T.BufferAttribute(c,4,true));
     geo.setAttribute('accent5',ink);geo.setIndex(new T.BufferAttribute(ix,1));
     const obj=new T.InstancedMesh(geo,m,slots);
     obj.name=name;
     obj.renderOrder=['lamp','lotus','offering6','cabinet6','pot6','coin','tablet','seat6','chess','scrolls6','trap'].includes(name)?-36:
       ['bound6','passFront6','rock6','bamboo6','bar6','scattered6','lotusCourt6'].includes(name)?-34:
       ['closed6','moon6','portal6','lintel6','brick6'].includes(name)?-29:name==='passage6'?-20:0;
     obj.frustumCulled=false;obj.count=0;obj.visible=false;
     groups.set(name,{obj,ink});room.add(obj)
   }
   if(groups.size!==42)throw Error('是非境构件缺失');
   lightSprites();createMotes();layout='';dirty=true
 }
 function init(){
   if(!started)started=gunz(raw).then(read).catch(e=>{failed=true;console.error('是非境模型',e);if(live)toast('模型未载入，可用路线图继续探索',3000)});
   return started
 }
 // 浮光按固定顺序循环，关掉动画时仍是一幅静景。
 function createMotes(){
   const T=THREE,geo=new T.BufferGeometry(),q=[];
   for(let i=0;i<142;i++)q.push((i*.68083)%1,(i*.5364)%1,(i*.7672)%1);
   geo.setAttribute('position',new T.Float32BufferAttribute(q,3));
   const clouds=new T.Points(geo,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,depthTest:false,
     vertexShader:`uniform vec4 view5;uniform float tick5;varying float a;varying float pink;
     void main(){
       float t=tick5;float x=fract(position.x+.028*t+.026*sin(1.327*t+position.z*17.));
       pink=step(.72,position.z);
       float y=fract(position.y+t*(.005+.019*position.z)*(2.*pink-1.));
       gl_Position=vec4(x*view5.x/view5.w*2.-1.,1.-y*view5.y/view5.z*2.,0.,1.);
       gl_PointSize=clamp(view5.y*.005,2.,7.)*(.71+position.z+.457*pink);
       a=(.58+.29*sin(position.y*33.+t*1.47))*smoothstep(.0,.18,y)*(1.-smoothstep(.89,1.,y));
     }`,
     fragmentShader:`varying float a;varying float pink; void main(){
       vec2 q=gl_PointCoord-.5;float r=mix(length(q)*2.,length(vec2(q.x+q.y,(q.y-q.x)*2.1))*1.72,pink);
       gl_FragColor=vec4(mix(vec3(1.,.86,.526),vec3(1.,.704,.773),pink),a*(1.-smoothstep(.18,.995,r)));
     }`
   }));
   clouds.frustumCulled=false;clouds.renderOrder=20;room.add(clouds)
 }
 function add(key,x,y,z,s=1,angle=0,c=0xffda83,fog=0){
   const {obj,ink:at}=groups.get(key),n=obj.count;
   if(n>=at.count)throw Error('构件超过实例数 '+key);
   const m=new THREE.Matrix4().makeRotationY(angle).scale(new THREE.Vector3(s,s,s)).setPosition(x,y,z);
   m.premultiply(basis6);obj.setMatrixAt(n,m);
   at.setXYZW(n,(c>>16)/255,((c>>8)&255)/255,(c&255)/255,fog);
   obj.count++;
   if(key==='coin')floats.push({obj,n,x,y,z,s,angle});
   return m
 }
 // 框景在摄影机以外，不遮住真正可以行走的道路。横竖屏沿镜头投影取相同比例的天际线。
 let basis6,lamps=0,blots=0,source6=null;
 function lightSprites(){
   const T=THREE;
   basis6=new T.Matrix4();
   const geo=new T.PlaneGeometry(2,2);
   for(let i=0;i<21;i++){
     const uniforms={t:U.tick5,hue:{value:new T.Vector4()},pulse:{value:i*1.23}};
     const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,vertexShader:`
       varying vec2 point;
       uniform vec4 hue;uniform float t,pulse;
       void main(){
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=position.xy*hue.w*(1.+.027*sin(t*4.31+pulse));
        point=position.xy;p.z+=.373;
        gl_Position=projectionMatrix*p;
       }`,fragmentShader:`
        varying vec2 point;
        uniform vec4 hue;uniform float t,pulse;
        void main(){
         float dd=dot(point,point);
         float k=(.78+.084*sin(t*2.923+pulse))*(exp(-dd*34.)*.577+.326*exp(-dd*5.));
         gl_FragColor=vec4(hue.xyz,k);
        }`});
     const p=new T.Mesh(geo,m);
     p.name='宫灯光雾';p.frustumCulled=false;p.renderOrder=5;room.add(p);glow.push(p)
   }
 }
 function halo(x,y,z,s=1,w=1,jade=false){
   const p=glow[lamps++];if(!p)return;
   p.visible=true;p.position.set(x,y,z).applyMatrix4(basis6);
   const hue=jade?[.255,.756,.844]:[1.,.382,.126];
   p.material.uniforms.hue.value.set(...hue.map(v=>v*w),s*U.scale6.value.x);
   if(lamps<=8)U.lamps6.value[lamps-1].set(x,y,z)
 }
 function shade6(x,z,w,h=w){
   U.drop6.value[blots++]?.set(x,z,1/w,1/h)
 }
 const walls=[[0,-4.78,0],[4.517,-2.647,-.893],[0,4.144,Math.PI],[-4.517,-2.647,.893]];
 function compass6(d){return d.now6?[d.k-5,d.k+1,d.k+5,d.k-1]:JY_CROSS5[d.k]}
 const coord6=(d,k)=>d.now6?'ABCDE'[k%5]+(1+Math.floor(k/5)):jyCoord5(k);
 function label6(d,k){
   if(!d.now6)return jyNode5(d.x,k);
   const is=d.x.maze5.fog[k],n=JY_FLOOR6.now.tags[k];
   if(!is)return ['未探明','岁识之中','dim'];
   const title=n==='重返明灭顶'?'归路':n==='残识入口'?'入口':n;
   const option=d.options6.find(o=>o.to===k||o.key==='back'&&k===G.sx.jy.gates6.zones.now.prev);
   return [title,option?.desc||n,n==='祸乱'?'red':n==='拾遗'||n==='易与'?'jade':n==='筹谋'?'teal':'gold']
 }
 const dir=(d,i)=>compass6(d).indexOf(i);
 const facing=(d,r)=>(r+(d.back6?2:0))%4;
 function gate(d,r){
   const [x,z,a]=walls[r],u=facing(d,r),x0=d.x,k=compass6(d)[u];
   const linked=k>=0&&x0.maze5.links[d.k].includes(k),lock=linked&&jyLocked5(x0,k);
   return {x,z,a,u,i:linked?k:-1,lock:!!lock,shape:!linked?'closed6':u===0||(k+d.k)%3===0?'moon6':'portal6'}
 }
 function compose(d,battle){
   const x=d.x,k=d.k,t=x.rm0[k],kind=x.maze5.n,hot=typeof t==='number'||t==='trap',pick=(kind+k)%4;
   const F=battle?map2.fight:null,phone=battle&&map2.portraitView;
   const mid=U.center6.value.set(battle?13.86:0,battle?.358:0,battle?7.5:0);
   const scale=U.scale6.value.set(battle?(phone?1.116:1.438):1,battle?1.275:1,battle?(phone?1.803:1.293):1);
   basis6.makeScale(scale.x,scale.y,scale.z).setPosition(mid);
   U.mood6.value=hot?.822:kind*.102;
   U.sun6.value.set(-.6+pick*.23,.79,.14);
   blots=0;lamps=0;
   for(const v of U.lamps6.value)v.set(90,90,90);
   for(const v of U.drop6.value)v.set(90,90,1,1);
   for(const ob of glow)ob.visible=false;
   add('brick6',0,0,0,1,0,0xffda83,.05);
   add('brick6',0,-.137,10.651,1,0,0xffda83,.05);
   add('lotusCourt6',0,.003,0,1,pick*Math.PI/8,0xffda83,.052);
   add('scattered6',0,.019,0,.98,pick*Math.PI/2);
   // The cutaway follows the lens, never the maze. All walls and apertures
   // are reselected by direction on a reverse shot, including the near side.
   const report=[];
   for(const r of [0,1,3,2]){
     const {x:cx,z,a,u,i,lock,shape}=gate(d,r),front=r===2;
     const place=(name,tag=0)=>add(name,cx,.018,z,1,a,0xeaa553,front?.733:tag);
     report[u]={dir:JY_DIRS5[u][2],to:i,wall:shape,lock};
     place(shape,.374);place('lintel6',.378);
     if(lock)place('bar6',.382);
     if(front){
       if(i>=0&&!lock){
         add('passFront6',cx,.013,z-.523,1,Math.PI);
         for(let side of [-1,1])add('bound6',side*3.891,.041,z+.026,1.045,-.073*side)
       }
       else add('bound6',cx,.018,z+.136);
     }else{
       if(i>=0&&!lock)place('passage6',.243);
       for(const s of [-1,1]){
         const X=cx+s*1.831*Math.cos(a)+.902*Math.sin(a),Z=z-s*1.831*Math.sin(a)+.902*Math.cos(a);
         halo(X,2.34,Z,1.208,.97)
       }
     }
   }
   source6={i:k,t,doors:report,battle,look:d.back6?'南':'北'};
   for(const s of [-1,1]){
     add('gallery',s*6.311,.027,1.546,1.176,Math.PI/2);
     add('rock6',s*5.705,.001,.956,1.095,s*.916);
     add('bamboo6',s*5.894,.019,.775,1.05,s*.561,0xffda83,.89);
     add('bamboo6',s*5.775,.009,3.143,.82,1.681,0xffda83,.92);
     add('cliff6',s*7.827,-.115,1.795,1.237,Math.PI/2);
     const q=gate(d,2).i<0?2.672:1.77;
     add('lamp',s*q,.027,3.764,1.03);halo(s*q,.91,3.802,.9,.723);
     if(gate(d,2).i<0||gate(d,2).lock)add('bound6',s*4.489,.021,4.422,1.035,-.218*s);
     add('pavilion6',s*9.452,.131,.353,1.321,s*1.571);
     // 多层远景。雾色随深度变化，远景不使用另一间迷宫节点。
     for(let i=0;i<3;i++)add('peak',s*(2.151+i*5.417+pick*.428),-.6,-18+i*1.086,1.51+i*.421,2.21*s+i);
     add('peak',s*12.898,-.616,-4.667,2.063,3.3*s);
     add('tower',s*(3.621+.937*pick),1.206,-12.878-2.18*(s<0),1.143+.143*(s===1),s*-.162);
     add('gallery',s*2.313,.27,-10.341,1.43);
     for(let j=0;j<3;j++){
       const a=j===2?9.03:2.919+j*2.896+.22*pick;
       add(hot&&j===1||j===2&&pick===1?'pine':'bloom',s*a,.541,.341*j-7.978,1.64+j*.266,j*.38+s*1.251,0xffdaaa,.937)
     }
     if(s===1||pick===1)add('bloom',s*7.887,1.231,-1.917,1.384,.443,0xffdaaa,.94);
   }
   add('arch',-.64,1.255,-14.46,1.987,-.106);
   if(d.now6){
     for(const s of [-1,1]){
       add('ruin',s*4.026,.02,.87,1.09,s*1.057);
       add('peak',s*3.15,-.513,-11.85,1.29,s*.412);
       add('banner',s*3.505,.1,-3.159,1.42,-s*1.127);
       halo(s*3.504,1.44,.76,2.52,1.01);
       halo(s*3.77,.57,-2.83,2.67,1.21)
     }
   }
   if(hot&&!d.now6){
     for(const s of [-1,1]){
       add('banner',s*3.08,.04,-2.881,1.48,s<0?-.138:3.115);
       add('ruin',s*4.65,.014,.133,.664,s*.54);
     }
   }
   if(t==='trade5'){
     add('cabinet6',1.754,.021,-2.125,1.117,-.258);
     add('offering6',2.784,.021,-.516,.811,-.329);
     add('coinstack',2.663,.737,-.521,.72,.033);
     add('scrolls6',3.258,.73,-.633,.474,.227);
     add('pot6',.724,.016,-1.909,.714,.108);
     halo(2.142,1.224,-.048,.443,.57);
     shade6(1.881,-1.93,1.859,.746);shade6(2.714,-.379,1.173,.621)
   }else if(t==='coin5'||t==='chest'){
     add('offering6',1.901,.017,-1.275,1.135,-.158);
     if(t==='coin5'){
       add('coinstack',1.872,1.063,-1.261,1.128,.12);
       add('coin',1.911,2.042,-1.231,1.279,-.213);
       halo(1.91,2.195,-1.18,1.425,.64)
     }else add('chest',1.915,.991,-1.231,1.176,-.162);
     add('scrolls6',2.73,1.053,-1.383,.576,.12);
     add('lamp',.317,.027,-1.145,.743);
     shade6(1.911,-1.298,1.908,.753)
   }else if(t==='scheme5'||t==='jyTale'||t==='doubt5'){
     add(t==='scheme5'?'chess':'tablet',1.994,.02,-1.697,t==='scheme5'?2.064:1.672,-.211);
     add('pot6',.783,.023,-.694,1.139,-.162);
     add('scrolls6',2.699,.023,-.426,1.057,.237);
     halo(.781,1.189,-.694,.52,.71);
     if(t==='doubt5')add('banner',3.439,.033,-1.106,1.212,.15);
     shade6(1.892,-1.488,1.601,1.402)
   }else if(t==='lamp5'||t==='camp'||t==='pool'){
     add(t==='pool'?'lotus':'lamp',1.769,.022,-1.242,t==='pool'?2.489:1.753,.313);
     if(t==='camp')add('offering6',2.903,.02,-2.078,.704,-.254);
     for(const s of [-1,1])add('lamp',1.762+1.236*s,.016,-.057,.821,-.48);
     halo(1.866,1.017,-1.046,1.206,.811,t==='pool');
     shade6(1.706,-1.316,1.724,1.144)
   }else if(t==='trap'&&x.rm[k]!==null){
     for(const z of [-1.718,0,1.697])add('trap',0,.002,z,1.607,0)
   }else if(d.now6?k===10:!k){
     for(const side of [-1,1]){
       add('lamp',side*2.456,.013,-2.371,1.093);
       halo(side*2.45,1.026,-2.383,.946,.648);
       add('lotus',side*3.712,.025,1.548,.901,.078)
     }
   }
   if(!F)return;
   const X=13.86,Y=7.5;
   basis6.identity();
   for(const [units,slots] of [[F.team,map2.SA],[F.foes,map2.SF]])units.forEach((u,i)=>{
     if(u.hp<=0||!slots?.[i])return;
     const q=Formation15.cell(arena,slots[i]);
     add('seat6',cx(q),.395,cy(q),.988,0,(phone?cy(q)<Y:cx(q)>X)?0xff785b:0xffd884,0)
   });
   if(F.garden2?.hp>0){
     add('tablet',X,.408,Y-.664,.772,.11);
     add('coin',X,1.746,Y-.609,.483,-.056)
   }
 }
 function draw(camera,d,battle,ms,animate){
   if(!room){init();return}
   if(battle&&!map2.fight)return;
   const {w,h}=battle?{w:vw,h:vh}:d.frame5||{w:vw,h:vh};
   const t=animate?ms%2000:1.5;
   U.view5.value.set(w*cg.width/vw,h*cg.height/vh,cg.height,cg.width);
   U.tick5.value=t;U.cam5.value.set(cam.x,cam.z,cam.y);
   U.phase5.value=d.x.maze5.n/5;
   const id=[battle,d.k,!!d.back6,d.x.maze5.n,d.x.maze5.turns,d.x.maze5.extra,d.x.walk,d.x.vis,d.x.visited,d.x.rm[d.k],!!map2.fight?.garden2?.hp,
     battle?[...map2.fight.team,...map2.fight.foes].map(u=>+(u.hp>0)).join(''):'',
     vw,vh,w,h,cam.x,cam.y,cam.z,cam.k,cam.tilt].join('/');
   // 面板阅读期间复用最后一帧。高负荷设备降低静止镜头下雾气的更新频率，
   // 保留命中、换镜、行走和阵型变化的即时刷新，角色与输入各走原有时钟。
   const repaint=id!==layout||live!==d,delta=ms-previous5;
   previous5=ms;
   if(!repaint&&delta>0){
     if(!animate||document.querySelector('dialog[open],#box.on .chest5'))return;
     if(delta>.14)interval5=Math.min(4,delta*4);
     else if(delta<.056)interval5=Math.max(0,interval5*.54-.005);
     if(ms-rendered5<interval5)return
   }
   if(repaint){
     floats.length=0;
     for(const {obj} of groups.values())obj.count=0;
     compose(d,battle);
     for(const {obj,ink} of groups.values()){
       obj.visible=obj.count>0;
       if(obj.visible){ink.needsUpdate=true;obj.instanceMatrix.needsUpdate=true}
     }
     layout=id;live=d
   }
   for(const {obj,n,x,y,z,s,angle} of floats){
     const m=new THREE.Matrix4().makeRotationY(angle+Math.sin(t*1.7+x)*.53).scale(new THREE.Vector3(s,s,s));
     m.setPosition(x,y+.093*Math.sin(t*2.61+x),z);
     if(!battle)m.premultiply(basis6);obj.setMatrixAt(n,m);obj.instanceMatrix.needsUpdate=true
   }
   M3.renderInterior(room,camera);rendered5=ms
 }
 let stage6=null;
 function aim(d){
   const {w,h,small}=d.frame5;
   // Horizontal lens of the full-size display bay. The same basis projects
   // the actors, true door centers, hit rectangles and Blender geometry.
   return {x:0,y:.037,z:1.337,tilt:1.216,k:Math.min(w/12.577,(h-(small?36:52))/7.83)}
 }
 function fit(d,w,h,small,pad){
   init();d.frame5={w,h,small,pad};stage6=d;
   Object.assign(cam,aim(d));layout=''
 }
 function crew(d,o,i,n){
   const field=d.x.rm0[d.k],trap=field==='trap',seen=trap&&d.trap?.past?.includes(o.seat6);
   const points=(d.now6?d.k===10:!d.k)?[[0,1.204],[-1.511,.337],[1.499,.334]]:trap?[[-1.89,-.92],[-2.641,.252],[-1.66,1.515]]:[[-1.563,1.316],[-3.089,.403],[-.329,-.038]];
   let [x,y]=points[i]||[-3.306,1.873];
   o.x=seen?-x:x;o.y=y;
   o.z=.057;o.k=1.024;o.al=1
 }
 function foes(d,actors){
   const keep=new Set(),x=d.x,k=d.k,r=x.rm[k];
   if(typeof r==='number'){
     const team=x.fl[r];
     team.forEach((key,i)=>{
       const code=k+'/'+i;keep.add(code);
       if(actors.has(code))return;
       const [u,v]=[[1.771,.14],[3.047,-.829],[.776,-1.053],[3.194,.711]][i]||[2.478,-1.876];
       const a=new Actor(G.enemies[key].id,{x:u,y:v,z:.057,k:i?.796:.961,face:-1});
       a.denSprite=true;actors.set(code,a);
       if(jyBrother2(key))a.ready.then(()=>{if(!a.dead)GardenActors.form(a,'A_Idle')})
     })
   }
   if(G.jyL){
     LiuLive.stall(d,actors,keep);
     if(!d.now6)LiuLive.vault(d,actors,keep)
   }
   for(const [key,a] of actors)if(!keep.has(key)){a.kill();actors.delete(key)}
 }
 function blend6(d){
   if(StrikeArt.reduce())return;
   const cover=el('<div class="courtWipe6" aria-hidden="true"></div>',stage);
   const {w,h}=d.frame5;
   Object.assign(cover.style,{width:w+'px',height:h+'px'});
   cover.animate([{opacity:.88},{opacity:0}],{duration:342,easing:'ease-out',fill:'both'}).finished.then(()=>cover.remove(),()=>cover.remove())
 }
 function turn(d){
   d.back6=!d.back6;layout='';dirty=true;blend6(d);
   if(d.buttons6?.isConnected)badges(d,d.buttons6)
 }
 async function walk(d,from,to,who,mini,via){
   let r=facing(d,dir(d,to));
   const moving=who.map(m=>mini.get(m.i)).filter(Boolean).map(a=>({a,x:a.x,y:a.y,z:a.z}));
   if(r===2){turn(d);r=0}
   const {x:bx,z:bz,a:angle}=gate(d,r);
   const p=aim(d),q={x:bx*.503,y:bz*.448,z:1.222,k:p.k*1.238,tilt:1.264};
   const less=StrikeArt.reduce();
   document.body.classList.add('jyMoving5');
   const light=d?.buttons6?.querySelector('.fireDial6 b');
   if(light&&d.x.maze5.fire6)light.textContent=d.x.maze5.fire6.left;
   try{
     if(less)return;
     for(const {a,x} of moving){a.move(true);a.face=bx<x?-1:1}
     await tween(via?341:836,t=>{
       if(G!==d.game||scene!=='vault')return;
       const mix=(a,b,t)=>a+(b-a)*t;
       const v=t*t*(3-2*t);
       for(const [j,{a,x:u,y:b,z:h}] of moving.entries()){
         const i=Math.min(1,Math.max(0,t*(1.18-j*.017)-.052*j)),z=i*i*(3-2*i);
         const lane=(j===1?-.454:j===2?.454:0)*(1-z*.36);
         const X=bx+lane*Math.cos(angle)-Math.sin(angle)*1.569;
         const Y=bz-lane*Math.sin(angle)-Math.cos(angle)*1.569;
         const A=Math.sin(i*Math.PI);
         a.x=mix(u,X,z)-A*(r===1?.363:r===3?-.25:0);
         a.y=mix(b,Y,z)+A*(r===0?0:.696);
         a.z=h+Math.max(0,i-.835)*1.081;
         a.hop=Math.abs(Math.sin(i*Math.PI*4.9))*.109;
         a.al=Math.min(1,(1-i)*4.932)
       }
       for(const key of ['x','y','z','k','tilt'])cam[key]=mix(p[key],q[key],v);
       basis();dirty=true
     })
   }finally{
     for(const {a} of moving)if(!a.dead){a.move(false);a.hop=0;a.al=1}
     if(G===d.game&&scene==='vault'){
       Object.assign(cam,aim(d));basis();dirty=true;
       if(!via)blend6(d)
     }
     document.body.classList.remove('jyMoving5')
   }
 }
 const pad=i=>String(i).padStart(2,'0');
 function header(d,h){
   const {x,k}=d,z=x.maze5;
   h.classList.add('vaultTitle5');h.dataset.pos5=String(k);
   $('small',h).textContent=x.n+'　/　'+coord6(d,k);
   $('strong',h).textContent=d.now6?JY_FLOOR6.now.tags[k]:k?jyNode5(x,k,true)[0]:'中心 · 月洞门';
   if(d.now6)$('.buried-path',h).innerHTML=`<b>${pad(jyCount5(x))}</b><span> / 25 已探</span>`;
    else $('.buried-path',h).innerHTML=`<b>${pad(jyCount5(x))}</b><span> / 63 已探</span><div>${Array.from({length:9},(_,i)=>`<i class="${i*7<jyCount5(x)?'now':''}" style="--past:${Math.min(100,Math.max(0,(jyCount5(x)-i*7)/7*100))}%"></i>`).join('')}</div>`;
   let foot=$('.vGoal5',h);if(!foot)foot=el('<div class="vGoal5"></div>',h);
   foot.textContent=d.now6?'明灭顶　·　古今交汇':'岁识裂隙　'+JY_FAULTS5[z.n].title;
   document.body.style.setProperty('--buried-c','#ffdb81')
 }
 function fireDial6(z){
   const v=z?.fire6;if(!v)return '';
   const p=Math.min(1,v.left/Math.max(1,v.initial+v.gained));
   return `<div class="fireDial6 ${v.left<=2?'low6':''}" style="--charge:${(p*360).toFixed(1)}deg" role="status" aria-label="剩余烛火 ${v.left}，已走 ${v.spent} 步">
    <div class="fireHands6">${Array.from({length:24},(_,i)=>`<s style="--dial:${i*15}deg"></s>`).join('')}</div>
    <i></i><b>${v.left}</b><span>剩余烛火</span><em>◆</em></div>`
 }
 function returning(to,shut){
   rec(JY_OUT6);
   $('.waxReturn6')?.remove();
   const h=el(`<div role="status" class="waxReturn6"><i>◆</i><strong>${JY_OUT6}</strong><small>${shut?'洞口已合拢':'探索进度已保留　/　'+esc(to)}</small></div>`,document.body);
   const close=()=>h.remove();
   setTimeout(close,3180)
 }
 function badges(d,board){
   const {x,k}=d,s=x.maze5,{w,h}=d.frame5;
   d.buttons6=board;
   board.className='buried-cells courtyard6';
   board.style.width=w+'px';board.style.height=h+'px';
   board.innerHTML=fireDial6(s);
   const room=b=>{const a=$('.vaultPaths5',box);return a&&G===d.game&&scene==='vault'&&box.classList.contains('on')&&a.closest('.vaultMenu5')&&!box.querySelector('dialog[open]')};
   for(const r of [0,1,2,3]){
     const {x:X,z:Y,i,lock,u}=gate(d,r);
     if(i<0)continue;
     const front=r===2,[x0,y0,k0]=pr(X,Y,front?.158:1.429),[topX,topY]=pr(X,Y,front?.331:3.092);
     const [n,desc,col]=label6(d,i),old=(d.now6||i)&&x.rm[i]===null;
     const name=n==='安全的角落'?'休整':n==='险路恶敌'?'险路':n;
     const word=JY_DIRS5[u][2];
     const H=Math.max(42,Math.min(h*.32,front?k0*1.326:k0*2.73)),W=Math.max(55,Math.min(w*.213,k0*(r===1||r===3?1.813:2.527)));
     const y=Math.max(49,Math.min(h-24,front?y0:topY));
     const range=Math.min(h-y-3,Math.max(23,H));
     const disabled=d.now6&&!d.options6.some(o=>!o.disabled&&(o.to===i||o.key==='back'&&i===G.sx.jy.gates6.zones.now.prev));
      const b=el(`<button type="button" data-room15="${i}" data-dir6="${word}" class="door6 tone-${col} ${front?'near6':''} ${old?'done6':''}" ${lock||disabled?'disabled':''} aria-label="${word}门 · ${n} ${coord6(d,i)}" title="${n}　${desc}"><span><i>${word}</i><b>${lock?'封':name}</b><small>${old?'✓':coord6(d,i)}</small></span></button>`,board);
     const px=Math.max(W*.5,Math.min(w-W*.5,front?x0:(topX+x0)/2));
     Object.assign(b.style,{left:px+'px',top:(front?Math.min(h-19,y):y)+'px',width:W+'px',height:(front?Math.min(h*.173,H):range)+'px'});
     b.onclick=e=>{
       e.stopPropagation();
       if(d.now6){
          if(G!==d.game||scene!=='vault'||box.querySelector('dialog[open]'))return;
          const back=G.sx.jy.gates6.zones.now.prev===i;
          const choice=$(`.rvInside6 [data-pick6="go${i}"]`,box)||(back&&$('.rvInside6 [data-pick6="back"]',box));
          if(choice&&!choice.disabled)choice.click();
          else if($('.rvInside6[data-view6="play"]',box))toast('先处理当前地点，或选择离境。',1200);
          return
        }
        if(!room()||!jyLinks5(x,k).includes(i))return;
       $(`.jyRoutes15 [data-jy-room="${i}"]`,box)?.click()
     }
   }
 }
 function diagram(x,k){
   const z=x.maze5;
   const dot=i=>{const [u,v]=JY_GRID5[i];return [(u+4)*24+11,(v+3)*20+11]};
   let edges='',dots='';
   for(const [i,[u,v]] of JY_GRID5.entries()){
     const [a,b]=dot(i),seen=jySeen5(x,i),old=z.fog[i]===2,goal=z.goals.indexOf(i),[n,h,s]=jyNode5(x,i);
     for(const j of z.links[i])if(j>i){
       const [c,d]=dot(j),vis=seen&&jySeen5(x,j),lit=old&&z.fog[j]===2;
       edges+=`<path d="M${a} ${b} L${c} ${d}" stroke="${lit?'#ffe785':vis?'#df8da7':'#715f72'}" stroke-width="${vis?2.4:1}" opacity="${vis?1:.63}"/>`
     }
     const t=i===k?'#ffdb6e':goal!==-1&&!old?goal===2?'#f9d96e':'#ff725d':seen?'#'+ink[s].toString(16).padStart(6,'0'):'#585864';
     dots+=`<g transform="translate(${a} ${b})"><title>${jyCoord5(i)+' · '+n}</title>${k===i?'<circle r="9" stroke="#ffe281" stroke-width="1.1" fill="#ffab5b4a"/>':''}<rect x="-4.6" y="-4.6" width="9.2" height="9.2" rx=".9" fill="${old&&x.rm[i]===null&&i!==k?'#faf7ed':t}" stroke="${seen||goal!==-1?t:'#666975'}" stroke-width="1.2" transform="rotate(${i===k||goal!==-1?45:0})"/>${!seen&&goal===-1?'<path stroke="#2a3038" d="M-2 0H2M0-2V2"/>':old&&i!==k?'<path stroke="#475654" fill="none" d="M-3 0l2 2 4-4"/>':''}</g>`
   }
   return `<svg viewBox="0 0 214 142" aria-label="是非境路线图" role="img">${edges+(G?.jyL?LiuLive.route(x,dot):'')+dots}</svg>`
 }
 function paths(x,k){
   const z=x.maze5,guards=jyGuards5(x),open=jyLinks5(x,k),returnPath=k?jyWay5(x,0):[];
   const select=Object.entries(G.sx.jy.box5.changes).filter(([s,n])=>n>0);
   const doors=z.links[k].filter(i=>typeof x.rm[i]==='string'&&x.rm[i]!=='jyTale');
   const title=i=>x.rm[i]===null?(i?'折返 · ':'')+jyNode5(x,i)[0]:jyNode5(x,i)[0];
   return `<h3>是非境　<small>${jyCoord5(k)}</small></h3>
   <div class="vaultPaths5">
     <div class="vMap5"><button type="button" data-wide5>${diagram(x,k)}<span>展开路线图</span></button>
      <div class="vTrail5"><strong>${guards?'镇抚守卫　'+(2-guards)+' / 2':'前往深处'}</strong>
       ${z.goals.map((i,a)=>`<span class="${x.rm[i]===null?'over':a<2?'now':guards?'lock':'deep'}"><b>${jyCoord5(i)}</b> ${a===2?'深处':a?'守卫二':'守卫一'}<em>${x.rm[i]===null?'已镇抚':a===2&&guards?'待解封':jySeen5(x,i)?'已发现':'雾中'}</em></span>`).join('')}
       <small>${z.fire6?z.once?'每过一门 −1 烛火，离境后洞口合拢':'每过一门 −1 烛火，火尽回到地表':k?'沿已清理道路折返':'从中心向四面探索'}</small>
      </div></div>
     <div class="jyRoutes15 paths5">${z.links[k].map(i=>{
       const [name,desc,col]=jyNode5(x,i),tag=jyDirection5(k,i);
       return `<button type="button" class="tone-${col}" data-jy-room="${i}" ${open.includes(i)?'':'disabled'}><i>${tag}</i><span><b>${title(i)} <em>${jyCoord5(i)}</em></b><small>${!i?'回到月洞门':x.rm[i]===null?'已通行':desc}</small></span></button>`
     }).join('')}</div>
     ${select.length&&doors.length?`<div class="vChange5"><select aria-label="变更房间">${doors.map(i=>`<option value="${i}">${jyDirection5(k,i)} · ${title(i)}</option>`).join('')}</select>${select.map(([s,n])=>`<button data-edit5="${s}">改为${s==='choose'?'随机':JY_LABELS5[s][0]} ×${n}</button>`).join('')}</div>`:''}
     <div class="vQuick5"><button type="button" data-cash5>藏钱木盒　${G.sx.jy.box5.bag.length} / 8</button><button type="button" data-roll5>投钱</button>${G.jyL?LiuLive.relay(x):''}
      ${returnPath.length>1?`<button type="button" data-home5>回中心 · ${returnPath.length} 步</button>`:''}
     </div></div>`
 }
 function chart6(x,trigger,commit){   // commit 留空时只看图
   const k=x.pos,z=x.maze5,P=i=>{const [u,v]=JY_GRID5[i];return [62+u*118+4*118,51+v*94+3*94]};
   const xy=i=>P(i).join(',');
   const nodes=JY_GRID5.map((o,i)=>{
     const [a,b]=P(i),visited=x.rm[i]===null,seen=jySeen5(x,i),goal=z.goals.indexOf(i),[name,hue,cl]=jyNode5(x,i);
     const text=i===k?'小队':!seen&&goal===-1?'未探明':name==='安全的角落'?'休整':name;
     return `<button type="button" class="chartPoint6 tone-${goal>=0&&!seen?goal===2?'gold':'red':cl} ${i===k?'here6':visited?'ok6':!seen?'fog6':''}" data-spot6="${i}" style="left:${a/10.68}%;top:${b/6.66}%" aria-label="${jyCoord5(i)} ${text}"><small>${visited&&i!==k?'✓ ':''}${jyCoord5(i)}</small><span>${text}</span></button>`
   }).join('');
   const lines=z.links.flatMap((v,i)=>v.filter(j=>j>i).map(j=>{
     const lit=jySeen5(x,i)&&jySeen5(x,j),done=x.rm[i]===null&&x.rm[j]===null;
     return `<path data-edge6="${i}-${j}" class="${done?'old6':lit?'lit6':''}" d="M${xy(i)} L${xy(j)}"/>`
   })).join('');
   const h=Desk15.liuModal('是非境　/　四向路线',`<section class="vaultSheet6">
    <header><strong>${x.n}</strong><span>已探 ${jyCount5(x)} / 63</span>${z.fire6?' <b>剩余烛火 '+z.fire6.left+'</b>':''}</header>
    <main><svg viewBox="0 0 1068 666" preserveAspectRatio="none" aria-hidden="true">${lines}${G.jyL?LiuLive.route(x,P):''}<polyline class="routeLine6" fill="none"/></svg>${nodes}</main>
    <footer><div role="status"></div><button type="button" data-tread6>前往</button></footer>
   </section>`,'mapHollow6',trigger);
   const go=$('[data-tread6]',h);
   function select(i){
     for(const e of $$('[data-spot6]',h))e.setAttribute('aria-pressed',+e.dataset.spot6===i?'true':'false');
     const [n,desc]=jyNode5(x,i),seen=jySeen5(x,i),way=seen?jyWay5(x,i):[];
     const far=z.fire6?way.length-z.fire6.left:-1,dark=z.once?far>0:z.fire6&&far>=0,last=z.once&&!far,locked=jyLocked5(x,i);
     const hint=k===i?'小队所在。相连的房间可通行，折返也消耗烛火。':!seen?'雾中。先到相连的房间探明。':locked?desc:!way.length?'沿途尚有未处理的房间。':x.rm[i]===null?'已探索，可沿已通行路线折返。':desc;
     $('footer div',h).innerHTML=`<strong>${jyCoord5(i)}　${n}</strong>　${hint}${dark?z.once?' <b>还差 '+far+' 点烛火，只能走到 '+jyCoord5(way[z.fire6.left-1])+'。</b>':' <b>走到 '+jyCoord5(way[z.fire6.left-1])+' 时火尽离境。</b>':last&&way.length?' <b>最后一步。处理完这间就离境。</b>':''}`;
     $('.routeLine6',h).setAttribute('points',[k,...way].map(xy).join(' '));
     go.hidden=!commit;go.disabled=!way.length;
     go.textContent=way.length?(dark?'行至火尽':'前往')+' · '+(dark?z.fire6.left:way.length)+' 步':'前往';
     go.onclick=()=>{if(!way.length||scene!=='vault'||k!==x.pos||!trigger.isConnected)return;h.close();commit(i)}
   }
   for(const b of $$('[data-spot6]',h))b.onclick=()=>select(+b.dataset.spot6);
   select(k)
 }
 function bind(h,m,x,r,expand){
   const d=$('.vaultPaths5',h);if(!d)return;
   h.classList.add('vaultMenu5');
   const hit=a=>{if(!box.contains(h))return;sfx('click');close();r(a)};
   d.go5=i=>hit({via:i});
   const wide=$('[data-wide5]',d);
   wide.onclick=()=>{sfx('click',.54);chart6(x,wide,d.go5)};
   if($('[data-home5]',h))$('[data-home5]',h).onclick=()=>hit({via:0});
   $('[data-cash5]',h).onclick=e=>Chest5.book(e.currentTarget);
   const toss=$('[data-roll5]',h);toss.disabled=!G.jyCanCast(m);
   toss.textContent=toss.disabled?(G.sx.jy.coins?'今日已投':'听运亭首投'):'投钱'+(G.sx.jy.box5.free?' · 再投':'');
   toss.onclick=()=>hit({act:'coin'});
   const elm=$('[data-elm-l]',h);if(elm)elm.onclick=()=>hit({act:'elmL'});
   for(const a of $$('[data-edit5]',d))a.onclick=()=>hit({act:'reshape5',slot:a.dataset.edit5,cell:+$('select',d).value})
 }

 function clear(){layout='';live=stage6=source6=null;document.body.classList.remove('jyMoving5');
   for(const e of $$('.courtWipe6',stage))e.remove()
 }
 return {init,fit,crew,foes,walk,header,badges,bind,paths,chart6,draw,clear,diagram,fireDial6,returning,
    zoom:()=>stage6?aim(stage6).k*14.52:0,
    report:()=>({ready:!!room&&!failed,models:groups.size,current:source6,instances:[...groups.values()].reduce((n,g)=>n+g.obj.count,0)})}
})();
