/* 联机的连接层：不碰画面，也不碰规则，只管收发。
   服务器给每个房间记一本流水账，大家按同样的顺序读：
   {n,by,v} 是第 n 次提问的回答（by 是座位号，-1 表示时间到了或者人走了，让电脑替他选）；{op,by} 是整理装备、给钱这些随手的操作。 */
const slp=ms=>new Promise(r=>setTimeout(r,ms));
class Link{
 constructor(base){this.base=base.replace(/\/*$/,'/');this.log=[];this.ptr=0;this.n=0;this.room=null;this.code=null;this.token=null;this.seat=-1;this.wk=null;this.on={};this.up=false;this.dead=false}
 async api(path,body){let r;try{r=await fetch(this.base+path,body?{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify(body)}:{cache:'no-store'})}catch(e){return {err:'无法连接至联机服务器',net:1}}try{return await r.json()}catch(e){return {err:'联机服务器响应超时',net:1}}}
 /* 断网的时候多试几次；回答和操作不能丢 */
 async send(path,body,tries=9){for(let i=0;;i++){const r=await this.api(path,{code:this.code,token:this.token,...body});if(!r.net&&!r.slow||i>=tries||this.dead)return r;await slp(Math.min(4000,400*(i+1)))}}
 enter({code,token,seat}){this.code=code;this.token=token;this.seat=seat;this.open()}
 open(){if(this.dead)return;if(this.es)this.es.close();const es=this.es=new EventSource(`${this.base}stream?code=${this.code}&token=${encodeURIComponent(this.token)}&from=${this.log.length}&v=2`),J=f=>e=>{if(es===this.es&&!this.dead){let d;try{d=JSON.parse(e.data)}catch(x){return}f(d)}},go=(k,d)=>this.on[k]&&this.on[k](d);
  es.addEventListener('seat',J(d=>{if(Number.isInteger(d.seat))this.seat=d.seat}));es.addEventListener('room',J(d=>{const re=!this.up;this.up=true;this.room=d;if(re&&this.pend)this.need();go('room',d)}));es.addEventListener('log',J(d=>{for(const [i,e] of d){if(i<this.log.length)continue;if(i>this.log.length){this.open();return}this.log.push(e)}if(this.wk){const w=this.wk;this.wk=null;w()}go('log')}));es.addEventListener('say',J(d=>go('say',d)));es.addEventListener('wait',J(d=>go('wait',d)));es.addEventListener('gone',J(d=>{this.close();go('gone',d)}));
  es.onerror=()=>{if(es!==this.es||this.dead)return;this.up=false;go('down');es.close();clearTimeout(this.rt);this.rt=setTimeout(()=>this.open(),1600)}}
 close(){this.dead=true;clearTimeout(this.rt);if(this.es)this.es.close();if(this.wk){this.wk=null}}
 /* 还有几个回答没读到：攒多了说明自己落后了 */
 back(){let n=0;for(let i=this.ptr;i<this.log.length;i++)if(this.log[i].n!==undefined)n++;return n}
 has(n){for(let i=this.ptr;i<this.log.length;i++)if(this.log[i].n===n)return true;return false}
 async next(){while(this.ptr>=this.log.length){if(this.dead)await new Promise(()=>{});await new Promise(r=>this.wk=r)}return this.log[this.ptr++]}
 /* 告诉服务器现在问到第几个了；重连以后要再说一遍，服务器可能重启过 */
 need(){const p=this.pend;return this.nq=this.send('need',p).then(r=>{if(r&&r.bad&&this.pend===p&&this.on.bad)this.on.bad(p.n);return r})}
 /* 一次提问：seat 是谁来答。live 在需要等人的时候调用（显示界面），返回要发出去的回答 */
 async ask({seat,h,t,live,op}){const n=this.n++;let got=false;if(!this.has(n)){this.pend={n,seat,h,t};this.need();if(live)live(async v=>{for(let i=0;i<40&&!got&&!this.dead;i++){await this.nq;if(got)return;const r=await this.send('act',{n,v:v===undefined?null:v});if(!r||!r.again)return;await slp(300);if(!got&&this.pend)this.need()}},n)}
  for(;;){const e=await this.next();if(e.op!==undefined){await op(e);continue}if(e.n===n&&(e.by===seat||e.by===-1)){got=true;this.pend=null;return e}}}
}
