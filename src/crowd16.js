/* 在玩人数：和通行证侧边栏同一个数，开着游戏页面的人都算（单人、联机、停在主界面）。
   主界面 40 秒问一次；联机大厅查名单时顺便带回来。问不到就不显示，绝不编一个数。单文件版没有服务器，不问。 */
const Crowd16=(()=>{
 let n=null,miss=0,last=-1e9,busy=false,none=location.protocol==='file:';
 const html=()=>`<i></i><b>${n??''}</b> 人在玩`;
 const mark=(cls='')=>`<span class="crowd16 ${cls}" data-crowd16 title="正在玩泰拉远征的人，单人和联机都算" ${n===null?'hidden':''}>${html()}</span>`;
 function set(v){
  if(Number.isInteger(v)&&v>=0){n=Math.max(1,v);miss=0;last=performance.now()}   // 自己也在玩，至少是 1
  else if(++miss>2)n=null;
  for(const e of $$('[data-crowd16]',box)){e.hidden=n===null;const b=$('b',e),t=String(n??'');if(b.textContent!==t)b.textContent=t}
 }
 async function ask(){
  if(none||busy||document.hidden||NET||!$('[data-crowd16]',box))return;
  busy=true;const r=await new Link(SRV).api('here');busy=false;
  if(r.err&&!r.net){none=n===null;}   // 老版本的房间服务没有这一项
  set(r.n)
 }
 setInterval(ask,40000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&performance.now()-last>20000)ask()});
 return {mark,set,open(){if(performance.now()-last>8000)ask()},get n(){return n}}
})();
