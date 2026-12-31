/* 依次跑本目录的测试：node tests/run.cjs [名字里包含的字]。先在 tests 里 npm install */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process');
const list=fs.readdirSync(__dirname).filter(f=>f.endsWith('.cjs')&&f!=='run.cjs'&&!/-fixture\.cjs$|^ftk-round-bal\.cjs$/.test(f)&&(!process.argv[2]||f.includes(process.argv[2])));
const bad=[];let next=0,done=0;
const one=f=>new Promise(ok=>{
  const t=Date.now(),p=spawn(process.execPath,['--experimental-eventsource','--disable-warning=ExperimentalWarning',path.join(__dirname,f)],{cwd:path.join(__dirname,'..')});
  let log='';for(const s of [p.stdout,p.stderr])s.on('data',d=>{log=(log+d).slice(-1500)});
  p.on('close',c=>{done++;console.log(`${c?'✗':'✓'} ${f}  ${((Date.now()-t)/1000).toFixed(1)} 秒  (${done}/${list.length})`);if(c)bad.push([f,log]);ok()});
});
(async()=>{
  await Promise.all(Array.from({length:Math.max(1,Math.min(4,os.cpus().length-1))},async()=>{while(next<list.length)await one(list[next++])}));
  for(const [f,log] of bad)console.log('\n== '+f+'\n'+log);
  console.log(`\n${list.length-bad.length} 项通过，${bad.length} 项失败`);process.exitCode=bad.length?1:0;
})();
