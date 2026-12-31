/* 测试脚本共用：按顺序把规则文件拼起来执行。加了新的规则文件只改这里和 build.py */
const fs=require('fs'),D=__dirname;global.TERRA=JSON.parse(fs.readFileSync(D+'/../data/terra.json','utf8'));
global.TERRA_JIEYUAN=JSON.parse(fs.readFileSync(D+'/../data/jieyuan.json','utf8'));
global.JY_DATA5=JSON.parse(fs.readFileSync(D+'/../data/jieyuan5.json','utf8'));
global.JY_DATA3=JSON.parse(fs.readFileSync(D+'/../data/jieyuan3.json','utf8'));
global.JY_DATA2=JSON.parse(fs.readFileSync(D+'/../data/jieyuan2.json','utf8'));
const st=s=>s.replace(/\nif\(typeof module.*/,'');
const FILES=(process.env.SRC_FILES||'rule data more cls ftk looks story world jieyuan jyroster sim sim2 brain weapons9 armor13 atlas9 tactics14 jyquest jyfight jyending jyfinal jyarmy5 jycash5 jymaze5 jywar5 jyliuer jyregions6 workshopRules').split(' ').filter(f=>fs.existsSync(D+'/'+f+'.js'));
module.exports=names=>(0,eval)(FILES.map(f=>st(fs.readFileSync(D+'/'+f+'.js','utf8'))).join('\n')+';Object.assign(globalThis,{'+names+'})');
