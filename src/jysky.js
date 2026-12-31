/* 山腰与绝顶分别在真实海拔上过深度测试。低地附加一小段潭雾和岁陵地气。
   先画山体及 Three 布景，再画雾，再交给干员和标签。透明云不写深度。 */
const GardenSky4=(()=>{
 const width=216,height=128,area=width*height,protect=new Uint8Array(area),history=new Float32Array(area);
 const cards=[[1.13,37,14,50,27],[2.18,-15,-16,154,176],[4.35,-11,-15,148,78]];
 let last=0;
 const vertex=`
 uniform float uZ;
 uniform vec4 uBox;
 out vec2 vGround;
 void main(){
   vec2 uv=vec2(float(gl_VertexID>>1),float(gl_InstanceID+(gl_VertexID&1)))/vec2(116.,132.);
   vGround=uBox.xy+uv*uBox.zw;
   vec2 f=textureLod(tN,vGround*vec2(.019,.053)-uTime*vec2(.0021,.0026),0.).rg-.5;
   float z=uZ+(uZ<1.5?.153:.289)*(f.x+.64*f.y);
   gl_Position=proj(vec3(vGround,z));
 }`;
 const fragment=`
 in vec2 vGround;
 uniform sampler2D tClear;
 uniform float uZ,uFocus;
 out vec4 o;
 float puff(vec2 p,vec2 center,vec2 extent){
   return 1.-smoothstep(.17,1.12,length((p-center)/extent));
 }
 void main(){
   vec2 p=vGround,uv=gl_FragCoord.xy/(uP.xy*uDpr);
   float upper=step(3.,uZ),gust=uTime*(1.+.51*upper);
   vec2 st=vec2(p.x+upper*17.,p.y-11.*upper);
   vec2 drift=vec2(gust*.0042,gust*.00131);
   vec2 broad=texture(tN,st*vec2(.012,.028)+drift*.59).rg;
   vec2 wisp=texture(tN,st*vec2(.023,.084)-drift+vec2(.057,-.088)*broad.gr).rg;
   vec2 curl=texture(tN,st*vec2(.064,.141)-drift*1.84+wisp*.087).rg;
   float noise=dot(broad,vec2(.293,.18))+dot(wisp,vec2(.22,.19))+dot(curl,vec2(.09,.027));
   float shade=smoothstep(.387,.604,noise);
   float crest=smoothstep(.385,.57,wisp.r*.546+curl.g*.194+broad.r*.26);
   float bright=smoothstep(.25,.81,noise+.27*(wisp.x-broad.y));
   vec3 pearl=dn(vec3(.562,.553,.749),vec3(1.,.983,.969));
   vec3 pink=dn(vec3(.362,.295,.511),vec3(1.,.673,.778));
   vec3 shadow=dn(vec3(.119,.169,.321),vec3(.623,.587,.754));
   float rim=(1.-smoothstep(.001,.074,abs(noise-.509)))*crest;
   vec3 tint=mix(mix(shadow,pink,.664*bright),pearl,min(1.,.142+.674*bright+.28*crest+.36*rim));
   float lift=smoothstep(uZ-1.15,uZ+.53,uFocus);
   float scale=smoothstep(4.,23.,uPx);
   float shore=1.-smoothstep(1.,1.23,length((p-vec2(59.,66.))/vec2(70.,86.)));
   float wind=shade*(.87+.221*crest);
   // 在东南裂谷开出云缝。绝顶云层的浓淡沿山脊收束，不盖住平地行军。
   float cut=puff(p,vec2(77.,20.2),vec2(4.3,5.9));
   float belt=puff(p,vec2(68.,13.),vec2(43.,32.));
   float density=wind*mix(.63,1.21,lift)*mix(.51,1.,scale)*shore;
   if(upper>.5)density*=belt*(.43+.84*lift);
   else density*=.8+.23*smoothstep(.19,.78,broad.r);
   density*=1.-cut*.95;
   float run=texture(tN,st*vec2(.021,.12)-drift*.67).g;
   float ridge=puff(p,vec2(73.,18.),vec2(23.7,13.));
   if(upper>.5)density=max(density,ridge*(1.-.97*cut)*smoothstep(.31,.72,run)*.691);
   float front=puff(p,vec2(55.,101.),vec2(16.,6.));
   if(uZ>1.5&&upper<.5)density=max(density,front*smoothstep(.24,.75,run)*.62);
   if(uZ<1.5){
    // 低层只保留峡谷雾和三处瀑脚的飞沫，随时间流动，不把谷底涂成一块平面。
    float hollow=puff(p,vec2(77.05,20.4),vec2(3.66,5.09));
    float mist=puff(p,vec2(56.9,27.),vec2(6.1,2.21))
              +puff(p,vec2(42.1,29.9),vec2(2.21,1.645))
              +puff(p,vec2(49.3,36.2),vec2(3.51,1.37));
    float ripple=texture(tN,vec2(.096,.318)*p+vec2(.033,-.119)*gust).r;
    vec3 blue=mix(vec3(.341,.117,.516),vec3(.087,.94,.893),.456*shade+.544*ripple);
    tint=mix(mix(pearl,vec3(.688,.985,.975),.52),blue,step(.001,hollow));
    density=(.25+.63*ripple)*(1.16*hollow+.835*mist)*(.4+.6*scale);
   }
   float safe=texture(tClear,uv).r;
   o=vec4(tint,clamp(density,0.,.87)*(1.-.963*safe));
 }`;
 // 可达、行军、标记和敌方脚下均保留清晰轮廓。遮罩按投影构建，避免高处的云在视差下误遮低处。
 function mask(s){
  protect.fill(0);
  function clear(x,y,rx,ry,power=1){
   const a=width/vw,b=height/vh;
   x*=a;y=(vh-y)*b;rx=Math.max(1.4,rx*a);ry=Math.max(1.4,ry*b);
   const x0=Math.max(0,Math.floor(x-rx)),y0=Math.max(0,Math.floor(y-ry));
   const x1=Math.min(width-1,Math.ceil(x+rx)),y1=Math.min(height-1,Math.ceil(y+ry));
   for(let j=y0;j<=y1;j++){
    const d=((j+.5-y)/ry)**2;
    for(let i=x0;i<=x1;i++){
     const q=d+((i+.5-x)/rx)**2;if(q>1)continue;
     const k=width*j+i,t=Math.max(0,Math.min(1,(1-q)*1.62));
     protect[k]=Math.max(protect[k],Math.round(power*255*t*t*(3-2*t)))
    }
   }
  }
  const busy=new Set(G.team.filter(m=>!m.dead).map(m=>m.cell));
  const active=scene==='map'&&!gardenView15&&cam.k>10;
  if(active){
   for(const q of VIS){
    const hero=busy.has(q.i),target=q===selQ||q===map2.hq;
    const walk=pathS?.has(q.i)||reachS?.has(q.i);
    const threat=(q.seen||q.seen0)&&['foe','boss','haunt','den'].includes(q.x?.t);
    if(!walk&&!hero&&!target&&!threat)continue;
    const z=Garden15.height(q),[x,y,k]=pr(cx(q),cy(q),z);
    if(k<=0||x< -k*3||x>vw+k*3||y< -k*3||y>vh+k*4)continue;
    const extent=(hero?2.37:target?1.98:1.58)*k;
    clear(x,y-(hero||threat?.42:0)*k,extent,extent*(hero||threat?1.09:.75))
   }
   if(cam.z<2.18&&cam.k>14)clear(vw*.5,vh*.412,Math.min(vw*.46,cam.k*4.75),cam.k*3.15,.74);
   if(GardenLift4.flight)clear(vw*.5,vh*.54,cam.k*2.45,cam.k*2.13)
  }
  const now=performance.now(),dt=Math.min(600,Math.max(0,now-last));last=now;
  const release=Math.exp(-dt/237);
  for(let i=0;i<area;i++){
   const t=protect[i]/255,h=history[i];
   history[i]=t>h?Math.max(t*.79,t+(h-t)*Math.exp(-dt/68)):t+(h-t)*release;
   protect[i]=Math.round(history[i]*255)
  }
  return protect
 }
 function init(gl,prog,use){
  const shader=prog(vertex,fragment),tex=gl.createTexture(),vao=gl.createVertexArray();
  const target=gl.TEXTURE_2D;
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(target,tex);
  gl.texImage2D(target,0,gl.R8,width,height,0,gl.RED,gl.UNSIGNED_BYTE,null);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(target,k,gl.CLAMP_TO_EDGE);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(target,k,gl.LINEAR);
  gl.activeTexture(gl.TEXTURE0);
  return (s,fb,w,h,noise)=>{
   if(s.wo<=0)return;
   const data=mask(s),u=shader.u;
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);
   gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);
   gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   gl.bindVertexArray(vao);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(target,noise);
   gl.activeTexture(gl.TEXTURE2);gl.bindTexture(target,tex);
   gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
   gl.texSubImage2D(target,0,0,0,width,height,gl.RED,gl.UNSIGNED_BYTE,data);
   use(shader,s,1);gl.uniform1i(u.tClear,2);gl.uniform1f(u.uFocus,cam.z);
   gl.uniform1f(u.uTime,StrikeArt.reduce()?0:performance.now()*.001);
   for(const [z,x,y,dx,dy] of cards){
    if(s.C[2]<=z)continue;
    gl.uniform1f(u.uZ,z);gl.uniform4f(u.uBox,x,y,dx,dy);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,2*117,132)
   }
   gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);gl.disable(gl.BLEND);gl.depthMask(true)
  }
 }
 return {init,cards,mask,width,height}
})();
