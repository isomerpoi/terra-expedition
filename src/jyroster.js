/* 界园第二阶段。正式图鉴键和局内棋子键分开，原始数值用于对照，面板换算到原有远征等级。 */
const JY2_BOOK={
 jySlip: [2101,12, 4, 0,1,74,10,1,'便符按命中段数消退。贴上干员即为受符，封住下一次行动并造成术伤。队员可以花一次行动代为揭符。'],
 jyPupil:[2102,27, 9, 0,1,63, 9,2,'首次降至四成生命，吸收一张便符，回复六成生命。先清符纸可阻止吸收。'],
 jyFencer:[2103,32,10,2,2,64, 8,3,'瓶中藏有三张便符。术击命中后，给尚未受符的目标贴上一张。'],
 jyJin:  [2104,35,10,1,2,67, 8,3,'指指点点优先瞄准未受符的干员，从远处造成术伤并送出便符。'],
 jyBeast:[2105,76,15,7,3,62, 7,9,'贪欲不息。初次吞下拦路的干员与随身源石锭，饱腹后悬浮并失去物防。击倒可救人并追回赃物。'],
 jyGourd:[2106,30, 8,2,2,65,11,5,'小队每持有 3 锭，生命与攻击提高 15%，至多十层。击倒结算另得 10 锭，脱战将损失至多 10 锭。'],
 jyKan:  [2107,60, 0,4,4,60, 6,0,'药剂喷洒。无法攻击，依次喷药、放符，还会把雕伥变成似兽。随从被击倒或喷药完毕后离场。'],
 jyXi:   [2108,67,11,1,4,65,10,8,'以术法同时攻两人，悬浮时有五成闪避。召符并吸收符纸恢复两成生命。晕眩、冻结可使其落地。'],
 jyMoon: [2109,84,13,2,4,66,10,9,'寻夫执念在化境布下三张便符。奔月吸符升空、加快出手，术法同时攻击两人。'],
 jySpear:[2110,60,13,2,4,64, 6,6,'拦路时与对手互增五成伤害。头领在场时，对手受伤翻倍。'],
 jyHuan: [2111,75,14,2,4,66, 7,8,'最先苏醒。横矛拦路，双方所受伤害提高五成。昭烈君在场时，被拦者受伤翻倍。'],
 jyBlade:[2112,43,12,4,3,64, 9,5,'单刀赴会，挥刀横扫多人。玉双剑在场时，连续两次横扫。'],
 jyWen:  [2113,54,13,3,4,67,10,7,'单刀赴会，横扫全队。昭烈君在场时，连续两次横扫。挥刀期间不再替头领减伤。'],
 jyJade: [2114,33,11,2,3,65, 8,5,'以德服人。每位清醒的同伴使自身所受伤害降至六成。为生命比例最低的侠客疗伤并清除异常。'],
 jyZhao: [2115,49,14,3,4,67, 8,8,'以德服人。强化桓君与文衡君，受同伴减伤保护。轮流施术与治疗，治疗时一并清除异常。'],
 jyShi:  [2116,57,10,2,3,64, 8,7,'勿扰清静布下符纸。愿者上钩牵引一名干员，或钓起同伴使其加快出手。'],
 jyTai:  [2117,65,12,3,4,67, 8,8,'同时攻击两人。愿者上钩连下三钩，钓起的同伴生命与攻击提高五成。'],
 jyYi:   [2118,209,19,5,3,68,10,0,'相合依多数晦明反转自身，优先攻击两名异相干员。再起时反转全场，后续相合可获屏障。与承梁同相命中可中断合击。'],
 jyLiang:[2122,10,13,2,1,70, 8,0,'自两侧向阵中合拢。受十段打击即毁。单梁爆散为术伤，两梁异相相撞会引发强爆与晕眩。易会再召缺失的梁，第二形态下更频繁。'],
 jyBa:   [2125,55,10,1,2,62, 8,6,'悬浮时不主动攻击。累计受到十五段伤害会震荡全队，造成术伤和晕眩。晕眩或冻结使其落地。'],
 jyRem:  [2129,58,14,3,2,68, 7,6,'受墓主本质侵染，停驻原地，以术法攻击接近的干员。']
};
const JY_FOES2=Object.fromEntries(Object.entries(JY2_BOOK).map(([k,[n,hp,atk,def,res,hit,spd,xp,tip]])=>{
 const src=JY_DATA2.rows[n];
 return [k,{id:src.id,cn:n===2118?'园主 · 易':src.name,hp,atk,def,res,hit,spd,xp,tip,
  jy2:n,...(src.damage==='法术'?{a:1}:{}),...(n===2118?{boss:1}:src.rank==='普通'?{}:{elite:1})}]
}));
const JY2_PATHS={
 mangshan:['Pupil Fencer','Fencer Pupil','Jin Pupil','Gourd Ba'],
 tingyun:['Pupil Slip','Pupil Fencer','Jin Fencer','Ba Gourd'],
 yingke:['Pupil Fencer','Fencer Jin','Gourd Jin','Gourd Beast'],
 huiwang:['Fencer Pupil','Jin Blade','Spear Blade','Beast Xi'],
 liuying:['Pupil Slip','Jin Fencer','Rem Blade','Xi Ba'],
 cangbao:['Fencer Pupil','Jin Blade','Gourd Spear','Gourd Beast'],
 luji:['Slip Pupil','Fencer Jin','Rem Jade','Xi Beast'],
 jianzi:['Slip Fencer','Jin Rem','Rem Spear','Beast Xi']
};
const jyKeys2=str=>str.split(' ').map(k=>'jy'+k);
const JY_POOLS2=Object.fromEntries(NAT_JIEYUAN.map(({id})=>[id,Object.fromEntries((JY2_PATHS[id]||JY2_PATHS.luji).map((p,i)=>['abce'[i],jyKeys2(p)]))]));
const JY_SCG2=Object.fromEntries(Object.entries(SCG).map(([k,v],j)=>{
 const f=jyKeys2('Gourd Beast Xi Spear Jin Huan Rem Blade Ba Beast Wen Jade')[j];
 return [k,{...v,h:JY_FOES2[f].cn,f,mn:v.mn.map((_,i)=>['jyPupil','jyFencer','jyJin'][(i+j)%3])}]
}));
const JY2_VAULTS=[
 ['老戏骨','Pupil Slip','Fencer Pupil','Ba'],
 ['剑·刀·矛','Fencer Slip','Jin Pupil','Spear Blade Jade'],
 ['仁·义·武','Blade Pupil','Jin Fencer','Huan Wen Zhao'],
 ['求道','Pupil Slip','Jin Fencer','Shi Jin Tai'],
 ['夕娥忆','Rem Fencer','Xi Slip','Moon Slip']
];
const jyBrother2=k=>['jySpear','jyHuan','jyBlade','jyWen','jyJade','jyZhao'].includes(k);
const jyChief2=k=>k==='jyZhao'||k==='jyJade';
const jyBlade2=k=>k==='jyWen'||k==='jyBlade';
const jyMoon2=k=>k==='jyXi'||k==='jyMoon';
// 领袖、贪食怪物与雕伥各守自己的场地，避免援军把两支精英阵容拼成一队。
const jyFixed2=x=>x?.fixed5||x?.trial2||x?.sculpt2||x?.foes?.some(k=>jyMoon2(k)||k==='jyGourd'||k==='jyBeast');
const jyPriest2=k=>k==='jyShi'||k==='jyTai';
function jyDeploy2(W){
 // 独立于朝向与相机的地理锚点。三处险路和棋盘都占实体地格，绝不覆盖地标、奇遇和树洞。
 for(const [k,i] of W.dens.entries()){
  const row=JY2_VAULTS[k],x=W.cells[i].x;
  x.fl=row.slice(1).map(jyKeys2);x.trial2=row[0];x.sculpt2=k===1||k===3;
 }
 const danger=(origin,n,line,stone=false)=>{
  const ref=W.cells[origin];
  const q=W.main.filter(c=>!c.x&&!c.deck&&!c.neck&&!c.cl&&!c.pl&&c.dt>=2&&!c.sub)
   .sort((a,b)=>hexd(a,ref)-hexd(b,ref)||a.i-b.i)[0];
  if(!q)throw Error('界园险路缺少地格 '+n);
  q.x={t:'foe',elite:1,foes:jyKeys2(line),trial2:n,sculpt2:stone};q.seen=true;
 };
 danger(W.chess,'夕娥忆','Moon Slip',false);
 danger(W.sites.迎客楼,'正经生意','Kan Pupil Fencer',true);
 danger(W.sites.回望门,'仁·义·武','Huan Wen Zhao');
 danger(W.sites.留影祠,'求道','Shi Jin Tai',true);
 danger(W.sites.藏宝阁,'点化','Shi Jin',true);
 W.cells[W.boss].x.foes=['jyYi','jyLiang','jyLiang'];
 for(const q of W.main)if(q.x?.t==='foe'&&!q.x.trial2){
  if(q.x.foes.every(k=>k==='jySlip'))q.x.foes[0]='jyPupil';
  if(q.hd>8&&q.x.foes.length>=2&&q.i%7===0)q.x.sculpt2=true
 }
}
