/* 禁区沙盘。Cycles 的正交底图与转动时的实际几何来自同一批 Blender 顶点。
 * 仅按需展开一处，每个三角形为 9 个 int16 坐标、色/材质、量化法线及补齐位。
 * 相机、揭幕和指示器在本机运行。不依赖队伍编号和客户端时钟结算行动。 */
const Landscape6=(()=>{
 const spaces=/*SPACES6*/{};
 const shader6=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 vertex;
 layout(location=1) in vec4 colour;
 layout(location=2) in vec3 normal;
 uniform vec4 home;
 uniform vec4 angles;
 out vec2 coord;
 out vec3 shaded;
 out float facing;
 out float depth;
 out float ambience;
 void main(){
   vec3 p=vertex/home.w;p.z-=home.z;
   vec2 axis=vec2(cos(angles.x),sin(angles.x));
   float x=dot(p.xy,vec2(axis.x,-axis.y));
   float y=dot(p.xy,axis.yx);
   vec2 slope=vec2(sin(angles.y),cos(angles.y));
   float h=dot(vec2(y,p.z),slope);
   float d=dot(vec2(-y,p.z),slope.yx);
   gl_Position=vec4(x*2./home.x,h*2.66666666667/home.x,-d/66.,1.);
   vec2 slope0=vec2(sin(home.y),cos(home.y));
   coord=vec2(.5+p.x/home.x,.5-dot(p.yz,slope0)/(.75*home.x));
   facing=abs(dot(normal.yz,vec2(-slope0.y,slope0.x)));
   depth=smoothstep(-6.9,.22,p.z);
   vec3 N=normal;
   vec3 a=vec3(-axis.y*slope.y,-axis.x*slope.y,slope.x);
   float glossy=pow(max(.0,abs(dot(normalize(a+normalize(vec3(.3,-.55,1.))),N))),19.);
   float l=.53+.42*max(.0,dot(vec3(-.421,-.342,.837),N))+.24*max(.0,dot(vec3(.65,.73,.16),N));
   float spec=colour.a>.005?glossy*.29:glossy*.089;
   float lit=step(.002,colour.a)*(1.-step(.006,colour.a));
   shaded=mix(colour.rgb*l+spec,min(vec3(1.),colour.rgb*1.47+vec3(.17)),lit);
   ambience=lit;
 }
 `;
 const shaderF6=`#version 300 es
 precision highp float;
 in vec2 coord;
 in vec3 shaded;
 in float facing;
 in float depth;
 in float ambience;
 uniform vec3 mist;
 uniform sampler2D plate;
 out vec4 frag;
 void main(){
   vec2 q=min(coord,vec2(1.)-coord);
   float inside=smoothstep(.0,.05,min(q.s,q.t));
   vec3 g=texture(plate,coord).rgb;
   float matchShade=1.-smoothstep(.33,.94,length(g-shaded));
   float k=(.18+.54*facing)*mix(.25,1.,matchShade)*inside;
   vec3 m=mix(shaded,g,k);
   float h=.46*(1.-depth)*(1.-ambience);
   frag=vec4(mix(m,mist,h),1.);
 }
 `;
 const tint={tomb:[.073,.244,.285],peak:[.887,.716,.684],now:[.357,.062,.068],end:[.156,.117,.234]};
 let gpu=null,inUse=null,idle=0;
 const quiet=()=>typeof StrikeArt!=='undefined'&&StrikeArt.reduce();
 function make(){
   const cv=document.createElement('canvas');
   cv.className='rvOblique6';cv.width=1416;cv.height=1062;
   const g=cv.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
   if(!g)throw Error('WebGL2 不可用');
   const program=g.createProgram();
   for(const [kind,txt] of [[g.VERTEX_SHADER,shader6],[g.FRAGMENT_SHADER,shaderF6]]){
     const s=g.createShader(kind);g.shaderSource(s,txt);g.compileShader(s);
     if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
     g.attachShader(program,s);g.deleteShader(s)
   }
   g.linkProgram(program);if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));
   g.useProgram(program);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
   const tex=g.createTexture(),buf=g.createBuffer(),u={};
   g.bindBuffer(g.ARRAY_BUFFER,buf);
   for(const [i,n,t,a,d] of [[0,3,g.SHORT,false,0],[1,4,g.UNSIGNED_BYTE,true,6],[2,3,g.BYTE,true,10]]){
     g.vertexAttribPointer(i,n,t,a,14,d);g.enableVertexAttribArray(i)
   }
   g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tex);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
   for(const n of ['home','angles','mist','plate'])u[n]=g.getUniformLocation(program,n);
   g.uniform1i(u.plate,0);
   cv.addEventListener('webglcontextlost',ev=>{
     if(gpu?.g!==g)return;
     gpu=null;if(inUse)inUse.flat();cv.remove()
   });
   return {cv,g,u,buf,tex,program}
 }
 function free(){
   if(!gpu||inUse)return;
   const {cv,g,buf,tex,program}=gpu;gpu=null;
   cv.remove();g.deleteTexture(tex);g.deleteBuffer(buf);g.deleteProgram(program);
   g.getExtension('WEBGL_lose_context')?.loseContext()
 }
 function raw6(mesh,info){
   const count=info.count;
   if(mesh.length!==count*26)throw Error('模型长度不符');
   const arr=new Uint8Array(42*count);
   for(let off=0,to=0;off<mesh.length;off+=26){
     for(let j=off;j<off+18;j+=6){
       for(let i=0;i<6;i++)arr[to+i]=mesh[j+i];
       for(let i=0;i<7;i++)arr[to+6+i]=mesh[off+18+i];
       to+=14
     }
   }
   return arr
 }
 function point(key,i,yaw=0,lift=0){
   const m=spaces[key],a=JY_FLOOR6[key].pos[i],[w,t,c]=m.p;
   const x=a[0]*Math.cos(yaw)-a[1]*Math.sin(yaw),y=a[0]*Math.sin(yaw)+a[1]*Math.cos(yaw);
   return [x/w+.5,.5-(y*Math.sin(t+lift)+(a[2]-c)*Math.cos(t+lift))/(.75*w)]
 }
 function enter(key,root,paint){
   const m=spaces[key],holder=root.querySelector('.rvScape6'),poster=root.querySelector('.rvPlate6');
   let yaw=0,lift=0,drag=null,raf=0,serial=0,busy=null,cancel=false;
   const view={key,root,flat:()=>{yaw=lift=0;show()},get angle(){return [yaw,lift]}};
   const alive=()=>!cancel&&inUse===view&&root.isConnected;
   const done=()=>{
     if(cancel)return;cancel=true;serial++;cancelAnimationFrame(raf);
     if(view===inUse){inUse=null;clearTimeout(idle);idle=setTimeout(free,27500)}
   };
   view.dispose=done;
   if(inUse)inUse.dispose();inUse=view;clearTimeout(idle);
   function show(){
     if(!alive())return;
     const upright=!yaw&&!lift;
     if(!upright&&gpu?.key!==key)return;
     holder.classList.toggle('rvTurned6',!upright);
     if(!upright){
       const {g,u,cv}=gpu;
       if(cv.parentElement!==holder)holder.insertBefore(cv,poster.nextSibling);
       g.viewport(0,0,cv.width,cv.height);
       g.clearColor(...tint[key],1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
       g.uniform4f(u.home,...m.p,m.unit);
       g.uniform4f(u.angles,yaw,m.p[1]+lift,0,0);
       g.uniform3fv(u.mist,tint[key]);g.drawArrays(g.TRIANGLES,0,m.count*3)
     }
     paint(i=>upright?m.uv[i]:point(key,i,yaw,lift),yaw,lift)
   }
   function fail(error){
     if(!alive())return;
     view.flat();
     holder.dataset.fallback='1';
     for(const b of root.querySelectorAll('[data-yaw6]'))b.hidden=true;
     console.warn('保留正交场景',error);
     toast('已切回正面视角，仍可点地标探索。',1900)
   }
   async function open3(){
     if(!busy)busy=(async()=>{
       holder.setAttribute('aria-busy','true');
       try{
         const [raw]=await Promise.all([gunz(m.mesh),poster.decode()]);
         if(!alive())return;
         if(!gpu)gpu=make();
         const {g,cv}=gpu;
         g.bufferData(g.ARRAY_BUFFER,raw6(raw,m),g.STATIC_DRAW);
         g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);
         g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,poster);g.generateMipmap(g.TEXTURE_2D);
         if(g.getError()!==g.NO_ERROR)throw Error('加载沙盘失败');
         gpu.key=key;
         cv.dataset.triangles=m.count
       }finally{holder.removeAttribute('aria-busy');busy=null}
     })();
     return busy
   }
   const schedule=()=>{
     if(raf)return;
     raf=requestAnimationFrame(()=>{raf=0;try{show()}catch(e){fail(e)}})
   };
   const set=(a,b)=>{
     if(!alive())return;
     serial++;
     yaw=Math.max(-.43,Math.min(.43,a));
     lift=Math.max(-.135,Math.min(.115,b));
     if(yaw===0&&lift===0||gpu?.key===key)schedule();else if(!busy)open3().then(schedule,fail)
   };
   function move(a,b){
     if(quiet()||gpu?.key!==key)return set(a,b);
     const id=++serial,j=yaw,k=lift,s=performance.now();
     function ease(at){
       if(id!==serial||!alive())return;
       const t=Math.max(0,Math.min(1,(at-s)/222)),d=t*t*(3-2*t);
       yaw=t===1?a:j+(a-j)*d;lift=t===1?b:k+(b-k)*d;
       show();if(t<1)requestAnimationFrame(ease)
     }
     requestAnimationFrame(ease)
   }
   for(const btn of root.querySelectorAll('[data-yaw6]')){
     const f=+btn.dataset.yaw6;
     btn.onclick=()=>move(f?Math.max(-.43,Math.min(.43,yaw+.217*f)):0,f?lift:0)
   }
   holder.onpointerdown=e=>{
     if(e.button||drag||e.target.closest('button')||holder.dataset.fallback)return;
     holder.setPointerCapture(e.pointerId);serial++;
     drag=[e.pointerId,e.clientX,e.clientY,yaw,lift];holder.dataset.turn='1'
   };
   holder.onpointermove=e=>{
     if(!drag||e.pointerId!==drag[0])return;
     set(drag[3]+(e.clientX-drag[1])/holder.clientWidth*.997,drag[4]-(e.clientY-drag[2])/holder.clientHeight*.459)
   };
   holder.onlostpointercapture=holder.onpointercancel=holder.onpointerup=()=>{drag=null;delete holder.dataset.turn};
   show();
   return view
 }
 return {enter,spaces,point,quiet,get live(){return inUse},clear:()=>inUse?.dispose()}
})();
