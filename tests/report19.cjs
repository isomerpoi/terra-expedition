// 内存中的展示测试。和 desk15.cjs 一样使用 linkedom，不联网、不启动浏览器。
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {parseHTML}=require('linkedom');
const read=f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8');
const stage=read('stage.js'),hudSource=read('hud.js'),ui=read('ui.js');
const {document}=parseHTML(read('index.html')),find=s=>document.querySelector(s);
const code=[
 stage.slice(stage.indexOf('const $='),stage.indexOf('const S=1,W=')),
 'const box=$("#box"),hud=$("#hud"),TC=["red","blue","orange"],ALL=false,sfx=()=>{},av=()=>"<img>",REC=[],nickOf=m=>m.name;',
 ui.split('\n').filter(line=>/^function (open|close)\(/.test(line)).join('\n'),
 hudSource.slice(hudSource.indexOf('const Report19='),hudSource.indexOf('function legend(')),
 'return Report19;'
].join('\n');
find('#hud').classList.add('live');
const team=[0,1,2].map(i=>({i,cn:'队员'+(i+1),name:i?'电脑':'<u>队长</u>',dmg:0,tank:0,healed:0,kills:0}));
const game={team,B:null},report=new Function('document','G',code)(document,game);
const rows=()=>[...document.querySelectorAll('.lines19 section')].map(r=>['dmg','healed','tank','kills'].map(f=>Number(r.querySelector('[data-'+f+'19]').textContent)));
const shares=()=>[...document.querySelectorAll('.who19 em')].map(e=>parseInt(e.textContent));
const total=()=>+find('[data-total19]').textContent;
report.show();
assert(!find('.who19 u'));assert.equal(find('.who19 small').textContent,team[0].name);
assert.equal(find('[data-one19]').hidden,true);assert.deepEqual(shares(),[0,0,0]);
for(let i=1;i<220;i++){
 const damage=[i,(i*31)%17,(i**3)%461];
 for(const m of team)m.dmg=damage[m.i];
 report.observe(game,'hurt');
 const sum=damage.reduce((a,b)=>a+b);assert.equal(total(),sum);
 assert.deepEqual(rows().map(row=>row[0]),damage);
 assert.equal(shares().reduce((a,b)=>a+b),100);
 shares().forEach((share,j)=>assert(Math.abs(share-100*damage[j]/sum)<1));
}
const old=total();
game.B={};report.observe(game,'battle');find('[data-one19]').click();assert.equal(total(),0);
team[2].dmg+=7;team[1].tank+=10;team[1].healed+=4;team[2].kills++;
report.observe(game,'die');assert.deepEqual(rows(),[[0,0,0,0],[0,4,10,0],[7,0,0,1]]);
game.B=null;report.observe(game,'battleClose10');
assert.equal(find('[data-one19]').textContent,'上场战斗');
team[0].healed+=8;report.observe(game,'heal');assert.equal(rows()[0][1],0);
find('[data-all19]').click();assert.equal(rows()[0][1],8);assert.equal(total(),old+7);
const before=JSON.stringify(game);find('.report19 .swap19').click();assert(find('.rec_'));find('.rec_ .swap19').click();assert.equal(total(),old+7);
assert.equal(JSON.stringify(game),before);
game.B={};report.observe(game,'battle');find('[data-one19]').click();assert.equal(total(),0);assert.deepEqual(shares(),[0,0,0]);
find('.report19 .x').click();
assert(!find('#box').className);
console.log('PASS 战绩 219 组占比、昵称转义、战斗切换、数据隔离、日志往返');
