'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {parseHTML}=require('linkedom');
const src=path.resolve(process.env.BASE||'src');
const read=f=>fs.readFileSync(path.join(src,f),'utf8');
const html=read('index.html').replace('/*INTRO151*/',read('arrival15.html'));
const make=Function('document','window','matchMedia','location','navigator','setTimeout','clearTimeout',read('arrival15.js')+'\nreturn window.TerraArrival15');
function test(search='',reduced=false,hasDesk=true){
 const {document,window}=parseHTML(html);
 const q=s=>document.querySelector(s);
 const tasks=new Map(),mq={matches:reduced,addEventListener(_,f){this.fn=f}};
 let id=0,t=0,starts=0;
 const advance=end=>{
  end+=t;
  while(tasks.size){
   let [key,[at,f]]=[...tasks].sort((a,b)=>a[1][0]-b[1][0])[0];
   if(at>end)break;
   tasks.delete(key);t=at;f()
  }
  t=end
 };
 const api=make(document,window,()=>mq,{search},{},(f,ms)=>{tasks.set(++id,[t+ms,f]);return id},k=>tasks.delete(k));
 if(hasDesk)q('#stage').innerHTML='<div class="studio15"><div class="set15"><img></div></div><main class="home15"><button class="revision15">重播</button></main>';
 const finish=name=>{
  const ev=new window.Event('animationend',{bubbles:true});ev.animationName=name;q('#load').dispatchEvent(ev)
 };
 const key=key=>{const e=new window.Event('keydown',{cancelable:true});e.key=key;window.dispatchEvent(e);return e.defaultPrevented};
 return {api,advance,finish,ready:()=>api.ready(()=>starts++),starts:()=>starts,q,show:()=>q('#load').className,stage:q('#stage'),key,
  reduce(){mq.matches=true;mq.fn()}}
}
async function flush(){await new Promise(r=>setImmediate(r))}
(async()=>{
 const a=test();assert(a.stage.inert);assert.equal(a.show(),'rolling151');
 a.ready();await flush();assert.equal(a.show(),'rolling151');
 a.advance(1700);a.finish('route151');a.advance(300);assert.equal(a.show(),'rolling151');a.advance(40);
 assert(a.show().includes('finish151')&&a.q('.introDeck151'));a.finish('gold151');a.advance(30);
 assert(!a.stage.inert);assert.equal(a.show(),'off');
 assert(!a.key('Escape'));
 for(const k of ['Escape','Enter',' ']){
  a.api.replay();assert(a.stage.inert);assert(a.key(k));assert(!a.stage.inert);assert.equal(a.show(),'off');assert(!a.q('.introDeck151'));
 }
 a.api.replay();a.q('.skip151').click();assert(!a.stage.inert);
 a.api.replay();a.reduce();assert(!a.stage.inert&&a.q('.revision15').disabled);
 const b=test();b.advance(2900);assert(/slow151/.test(b.show()));b.q('.film151').click();assert(b.stage.inert);b.ready();
 assert.equal(b.starts(),1);assert(!b.stage.inert);assert.equal(b.show(),'off');
 const c=test('?r=9PQBH',false,false);c.ready();assert.equal(c.show(),'off');assert(!c.stage.inert);
 const d=test('',true);d.ready();assert.equal(d.show(),'off');assert(!d.stage.inert);
 const e=test('?r=bad');assert.equal(e.show(),'rolling151');e.api.fail();e.advance(9999);assert.equal(e.show(),'error151');
 const f=test();f.ready();await flush();f.advance(3500);assert(!f.stage.inert);assert.equal(f.show(),'off');
 console.log('PASS animated arrival, manual replay, all skip keys, pre-boot gesture, reduced motion, invite, failure, fallback');
})().catch(e=>{console.error(e);process.exitCode=1});
