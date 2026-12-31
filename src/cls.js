/* 四个职阶及独立的流浪者。可自由换武器，流浪者没有专精。 */
const CLS={
 war:{n:'近战',en:'WARRIOR',d:'前排攻坚与重装承伤核心',t:'最大生命 +12%，防御 +2；击倒敌方时回复 6% 最大生命',at:['力量','体魄','感知','速度'],st:{hpp:12,def:2},on:{async kill(g,t){if(!t.down)await g.hl(t,g.maxhp(t.m)*(g.balance24?.05:.06),t,1)}}},
 rng:{n:'游击',en:'HUNTER',d:'远程精准输出与高机动闪避',t:'闪避率 +12%，速度 +4；处于后排站位，受敌方索敌优先级降低',at:['感知'],st:{dodge:12,spd:4}},
 mag:{n:'术法',en:'MAGE',d:'群体源石法术与元素异常压制',t:'法术抗性 +3，理智上限 +1；法术攻击无视目标 2 点法抗',at:['智慧'],st:{res:3,san:1,rpen:2}},
 bar:{n:'辅助',en:'MINSTREL',d:'团队战力增幅、理智续航与控场',t:'在场时我方全体伤害 +6%；自身施加的全队增伤效果 +15%',at:['才艺'],st:{aura:6,cheerp:15}},
 free:{n:'自由',en:'WANDERER',d:'全能补位',t:'无职阶加成。',at:[],st:{}}};
/* wk 拿手武器（伤害 +12%），p 战斗被动，q 旅途被动 */
const SUBS={
 wander:{n:'流浪者',wk:[],p:['随身武器','招式由手中的武器决定，没有专精伤害加成。'],q:['独行','没有旅途被动，靠装备和补给应对机关。'],st:{}},
 slash:{n:'强攻手',wk:['blade','heavy'],p:['横扫','单体攻击触发完美检定时，有 35% 概率对其余敌方造成 25% 顺劈伤害'],q:['强行破障','普通闸门少需 1 次命中。加固闸门和拆除机关少检定 1 格'],st:{door:1},on:{async hit(g,t,f,c,d){if(c.all&&!c.chase&&c.mv?.t==='one'&&(g.balance24||g.R()<.35))for(const o of g.live())if(o!==f)await g.hurt(o,d*(g.balance24?.35:.25),{by:t,small:1,noBleed:1})}}},
 guard:{n:'铁匠',wk:['shield','heavy'],p:['淬火盾','装备盾牌时，受击有 22% 概率触发完全格挡（免除本次伤害）'],q:['铁匠手艺','邻近友方在工坊精炼武器费用 -30%，修复腐蚀藏品完全免费'],st:{steady:22,smith:1}},
 hunter:{n:'猎人',wk:['bow','gun'],p:['百发百中','使用弓弩或铳械且未消耗理智锁定时，有 26% 概率直接触发完美检定'],q:['荒野直觉','伏击与规避仅需命中 1 格；回合结束有 12% 概率额外行动 1 回合；自动拆除踩中的地表陷阱'],st:{call:26,sneak1:1,energy:12,trapw:1}},
 marks:{n:'神射手',wk:['bow','gun'],p:['先发一箭','对满生命值的敌方目标造成的伤害 +35%'],q:['远眺','地图侦察视野 +2 格；战斗支援范围扩展至 4 格（常规为 3 格）'],st:{look:2,range:1},on:{mod:(g,t,f)=>f.hp>=f.max?35:0}},
 volley:{n:'速射手',wk:['bow','gun'],p:['追风连矢','触发完美检定时，向另一名敌方追加 1 箭（45% 伤害；若无其余敌方则命中原目标）'],q:['战地搜集','每场战斗胜利后自身理智 +1，且有 25% 概率搜获 1 件战术补给'],st:{},on:{async act(g,t,c){if(!c.all||!c.n||!c.f)return;const l=g.live(),o=l.filter(f=>f!==c.f);if(l.length)await g.chase(t,o.length?g.pick(o):l[0],.45)},win(g,t){g.san(t.m,1);if(g.R()<.25)g.add(t.m,g.item())}}},
 stalk:{n:'追猎者',wk:['bow','blade'],p:['猎杀本能','对生命低于 50% 的敌方目标造成的伤害 +30%'],q:['雪原生存','支援范围内友方免疫冻伤；野外回合结束时有 20% 概率采集到 1 份药剂'],st:{warm:1,herb:20},on:{mod:(g,t,f)=>f.hp<f.max/2?30:0}},
 scout:{n:'陷阱专家',wk:['bow','rapier'],p:['连珠快射','主动攻击命中后，有 30% 概率追加 1 次追击（40% 伤害）'],q:['机关精通','移动力 +1。伏击、规避与撤退检定格数 +1，伏击和规避只需命中 1 格。自动拆除地表陷阱，地牢拆除少检定 1 格'],st:{step:1,sneak:1,trapw:1,sneak1:1},on:{async hit(g,t,f,c){if(!c.chase&&!c.multi&&f.hp>0&&g.R()<.3)await g.chase(t,f,.4)}}},
 rover:{n:'角斗士',wk:['rapier','lance'],p:['先声夺人','全队免疫敌方先手突袭惩罚；战斗首回合自身闪避率 +25%'],q:['街头献艺','回合结束时有 22% 概率再行动 1 回合，在城市或聚落周边结束回合可获得少量源石锭'],st:{counter:1,energy:22,busk:1}},
 scholar:{n:'学者',wk:['tide','staff'],p:['战斗冥想','战斗回合开始时，有 15% 概率恢复 1 点理智'],q:['田野手记','大地图回合结束时，有 18% 概率恢复 1 点理智'],st:{refocus:18},on:{async turn(g,t){if(t.m.san<g.st(t.m,'san')&&g.R()<.15){g.san(t.m,1);await g.ev('perk',{m:t.m,t,n:'战斗冥想',d:'理智 +1'})}}}},
 pyro:{n:'火术师',wk:['staff'],p:['复燃','触发完美检定时，使目标身上的灼燃立即额外结算 1 次伤害'],q:['营火','支援范围内友方免疫冻伤；原地休整时范围内友方同步回复生命'],st:{warm:1},
  p22:'完美命中时，每个出手前已着火的命中目标立即额外结算一次灼燃。每个目标限一次。',on:{
   async cast(g,t,q,c){
    if(!q.all||!c.f)return;
    if(!g.pyro22){if(c.f.s.burn>0)t.boomf=c.f;return}
    // 各段命中共享同一份施放前快照。新点燃和击倒后扩散的目标不补算复燃。
    c.fire22=new Map(g.live().filter(f=>f.s.burn>0).map(f=>[f,false]))
   },
   hit(g,t,f,c){if(!c.chase&&c.fire22?.has(f))c.fire22.set(f,true)},
   async act(g,t,c){
    if(!g.pyro22){const f=t.boomf;t.boomf=null;if(f&&f.hp>0&&f.s.burn>0)await g.sear(f,t);return}
    if(c?.fire22)for(const [f,hit] of c.fire22)if(hit&&f.hp>0&&f.s.burn>0)await g.sear(f,t)
   }
  }},
 astro:{n:'极地学者',wk:['ice','drone'],p:['冰封放逐','主动攻击命中寒冷或冻结的普通敌方时，有 10% 概率直接将其放逐秒杀'],q:['远距观测','战斗支援范围扩展至 4 格（常规为 3 格）'],st:{range:1,hole:10}},
 herbal:{n:'野战医师',wk:['bell','tide'],p:['群体诊疗','使用外勤急救包时，支援范围内队友同步回血，回复比例随器皿等级提升'],q:['草药采集','野外回合结束时，有 22% 概率采集到 1 份药剂'],st:{party:1,herb:22}},
 minst:{n:'吟游诗人',wk:['horn','score'],p:['战歌激励','友方未命中的检定格有 14% 概率重投命中'],q:['旅途故事','支援范围内（3 格）友方获取的战斗经验 +15%'],st:{enc:14,xpt:15}},
 cantor:{n:'武僧',wk:['song','horn'],p:['凝神静气','触发完美检定或击倒敌方时，有 25% 概率令我方全体理智 +1（每场限 1 次）'],q:['群体诊疗','使用外勤急救包可为附近队友回血，回复比例随器皿等级提升。队友在支援范围内休整时，生命回复量 +50%'],st:{restp:50,party:1},on:{async cast(g,t,q){if(q.all&&g.R()<.25&&g.once(t,'choir7'))await g.calm(t)},async kill(g,t){if(!t.down&&g.R()<.25&&g.once(t,'choir7'))await g.calm(t)}}},
 mourn:{n:'寻宝者',wk:['score','song'],p:['迷阵干扰','处于负面状态的敌方，其每格检定命中率 -10%'],q:['宝藏直觉','黎明有 35% 概率标出附近一处未探索的宝箱。参加地牢时，队伍直接开箱可安全取宝，侦查时免检定识破拟态'],st:{mute:10,find:35,detectMimic:1}},
 trick:{n:'剧团艺人',wk:['card','rapier'],p:['幻象干扰','敌方攻击其他队员时，有 18% 概率直接落空'],q:['街头巡演','于城市或聚落周边结束回合时获得少量源石锭；战斗撤退仅需命中 1 格'],st:{distract:18,busk:1,flee1:1}}};
for(const [k,s] of Object.entries(SUBS))Object.assign(s,JOB10[k],{k});
for(const d of Object.values(OPS))d.job=SUBS[d.sub].n
/* 大职业共有的天赋：每一档的第三个选项 */
const CTAL={
 war:[{n:'重甲根基',d:'最大生命 +10，防御 +2',st:{hp:10,def:2}},{n:'越战越勇',d:'每次行动令本场战斗伤害 +4%（上限 8 层）',on:{act(g,t){if((t.brv||0)<8){t.brv=(t.brv||0)+1;t.pup=(t.pup||0)+4}}}},{n:'一夫当关',d:'生命低于 50% 时，受到的伤害 -18% 且造成的伤害 +12%',st:{crown2:18},on:{mod:(g,t)=>g.hpr(t)<.5?12:0}}],
 rng:[{n:'轻装机动',d:'速度 +3，闪避率 +6%',st:{spd:3,dodge:6}},{n:'战术牵制',d:'主动攻击命中敌方时，推迟其行动顺序',on:{async hit(g,t,f,c){if(!c.chase&&!c.multi&&f.hp>0)await g.push(f,f.d.boss?6:12)}}},{n:'猎物标记',d:'主动攻击触发完美检定时，使目标脆弱 1 回合',on:{async hit(g,t,f,c){if(c.all&&!c.chase&&!c.multi)await g.put(f,'vul',1,t)}}}],
 mag:[{n:'深度冥想',d:'理智上限 +1，黎明恢复 1 点理智，同类效果不叠加',st:{san:1,sanD:1}},{n:'术式解析',d:'消耗理智锁定检定时，本次伤害 +25%',on:{mod:(g,t,f,c)=>c.focus>0?25:0}},{n:'源石过载',d:'触发完美检定时技力 +1',on:{async cast(g,t,q){if(q.all)await g.gsp(t,1)}}}],
 bar:[{n:'序曲奏鸣',d:'战斗开始时，我方全体伤害 +12%，持续 2 回合',on:{async start(g,t){await g.inspire(t,12,2,1);return 1}}},{n:'节拍共鸣',d:'友方触发完美检定时，自身技力 +1',on:{async mate(g,t){await g.gsp(t,1)}}},{n:'返场安可',d:'触发完美检定时，有 28% 概率大幅推进攻击力最高友方的行动',on:{async cast(g,t,q){if(q.all&&g.R()<.28){const o=g.up().filter(o=>o!==t).sort((a,b)=>g.atk(b.m)-g.atk(a.m))[0];if(o)await g.push(o,-45)}}}}]};
for(const [sub,role] of Object.entries(SUBS)){
 const talents=TALENTS10[sub];
 talents.forEach((l,i)=>{if(l.length<3)l.push({...CTAL[role.cls][i],cl:1})});
 Object.assign(role,{passive:INNATE10[sub],talents});
}

/* ---------- 新武器：把 16 种武器的四档都补齐 ---------- */
W_('4/res_7','为五秒前准备的锚',2,'heavy',17,'速度 -4；完美检定时大幅推迟目标行动',{spd:-4},{async cast(g,t,q,c){if(q.all&&c.f)await g.push(c.f,c.f.d.boss?15:30)}});
W_('1/m21','恍悟',1,'lance',12,'物理攻击无视目标 15% 防御',{pierce:15});
W_('5/legacy_167','兵锋',4,'lance',25,'物理攻击无视目标 40% 防御；完美检定时伤害 +20%',{pierce:40,allp:20});
W_('2/grace_64','御2',4,'bow',25,'对满生命值的敌方伤害 +60%；击倒敌方时技力 +1',null,{mod:(g,t,f)=>f.hp>=f.max?60:0,async kill(g,t){await g.gsp(t,1)}});
W_('1/p17','残弩-百步穿杨',1,'bow',12,'完美检定时伤害 +10%',{allp:10});
W_('1/p16','残弩-突破',1,'bow',12,'最大生命 +6',{hp:6});
W_('1/r20','残弩-典训',1,'bow',12,'技能伤害 +12%',{skp:12});
W_('1/n23','远程协议-克敌',1,'bow',12,'完美检定时附加寒冷 2 回合',null,{async cast(g,t,q,c){if(q.all&&c.f){await g.put(c.f,'chill',2,t);return 1}}});
W_('3/book_6','残弩-连珠',2,'bow',15,'主动攻击命中时有 25% 概率发动追击（40% 伤害）',null,{async hit(g,t,f,c){if(!c.chase&&!c.multi&&f.hp>0&&g.R()<.25){await g.chase(t,f,.4);return 1}}});
W_('1/p18','残弩-战场依存',2,'bow',15,'初始技力 +1',{sp:1});
W_('6/book_4','残弩-神准',3,'bow',19,'完美检定时伤害 +28%',{allp:28});
W_('1/p19','残弩-交叉火力',3,'bow',22,'基础伤害高于同阶武器，最大生命 -8；生命低于 50% 时伤害 +20%',{hp:-8},{mod:(g,t)=>g.hpr(t)<.5?20:0});
W_('1/p20','残弩-神速',4,'bow',23,'速度 +8，追击伤害 +40%',{spd:8,chp:40});
W_('3/fight_1','猎人的洞察',4,'bow',24,'无视目标 50% 防御；主动攻击命中时推迟目标行动',{pierce:50},{async hit(g,t,f,c){if(!c.chase&&!c.multi&&f.hp>0)await g.push(f,f.d.boss?6:12)}});
W_('3/fight_17','雪牝的护手',4,'bow',23,'主动攻击命中有 35% 概率附加寒冷 2 回合；对寒冷、冻结目标伤害 +25%',null,{mod:(g,t,f)=>f.s.chill||f.s.frz?25:0,async hit(g,t,f,c){if(!c.chase&&!c.multi&&g.R()<.35)await g.put(f,'chill',2,t)}});
W_('4/fight_5','“圣城之拥”',1,'gun',12);
W_('3/res_8','宁静泉流',2,'ice',15,'攻击命中时有 25% 概率附加寒冷 2 回合',null,{async hit(g,t,f,c){if(g.R()<.25)await g.put(f,'chill',2,t)}});
W_('6/artifact_2','高级物联终端',2,'drone',15,'战斗开始时，使随机 1 名敌方脆弱 2 回合',null,{async start(g,t){await g.put(g.pick(g.live()),'vul',2,t);return 1}});
W_('5/speg_1','契心聆铃',4,'bell',23,'治疗效果 +20%；治疗友方时自身同步回复该治疗量的 30%',{heal:20,healme:30});
W_('5/explore_13','镇陵哨',3,'horn',19,'施加的全队增伤效果 +25%',{cheerp:25});
W_('2/grace_8','神音海螺',1,'tide',12);
W_('5/explore_11','寅诗壶',2,'tide',15,'每场战斗首次施放技能后，返还 1 点技力',null,{async skill(g,t){if(g.once(t,'pot')){await g.gsp(t,1);return 1}}});
W_('2/fight_42','“海洋的脉搏”',3,'tide',20,'技能与魔像造成的伤害 +25%',{skp:25,echop:25});
W_('2/curse_8','深蓝之心',4,'tide',25,'技力上限 +2；每持有 1 点技力，造成的伤害 +6%',{spm:2},{mod:(g,t)=>t.sp*6});
W_('1/m13','《坎德之花》',1,'score',12);
W_('3/res_6','《重型音乐选集》',2,'score',15,'完美检定时，使其余敌方虚弱 1 回合',null,{async cast(g,t,q,c){if(q.all)for(const f of g.live())if(f!==c.f)await g.put(f,'weak',1,t)}});
W_('4/res_6','《神魂坚韧之歌》',4,'score',24,'目标每携带 1 种负面状态，对其造成的伤害 +14%',null,{mod:(g,t,f)=>g.badN(f)*14});
W_('1/r07','古旧乐谱残章',1,'song',12);
W_('1/a09','“黑夜呢喃”',2,'song',15,'治疗效果 +15%，理智上限 +1',{heal:15,san:1});
W_('1/n15','“噤声”',3,'song',19,'处于虚弱状态的敌方，每格检定命中率 -12%',{mutew:12});
W_('2/grace_87','“绝唱”',4,'song',24,'触发完美检定时，全队本场战斗伤害 +8% 并回复 5% 最大生命',null,{async cast(g,t,q){if(q.all){await g.inspire(t,8,99,1);for(const o of g.up())await g.hl(o,g.maxhp(o.m)*.05,t,1);return 1}}});
W_('1/r14','尖笑鬼牌',1,'card',12);
W_('6/cargo_22','似曾相识棋盒',2,'card',15,'运气 +8，闪避率 +5%',{luk:8,dodge:5});
W_('1/r31','假面舞会面具',3,'card',20,'成功闪避攻击后，下一次行动必定触发完美检定',null,{dodge(g,t){t.sureN=1;return 1}});
W_('4/res_11','魔术匣',4,'card',24,'每次行动后，对随机敌方施加虚弱、脆弱、破甲或寒冷（2 回合）',null,{async act(g,t){const l=g.live();if(l.length)await g.put(g.pick(l),g.pick(['weak','vul','sun','chill']),2,t)}});
/* ---------- 新藏品 ---------- */
R_('2/grace_74','凝固灯油',3,'自身施加的灼燃造成伤害时，吸取其中 20% 转化为生命',{sip:20});
/* 鼓舞 */
R_('1/a31','演出用香水',1,'战斗开始时，我方全体伤害 +8%，持续 2 回合',null,{async start(g,t){await g.inspire(t,8,2,1);return 1}});
R_('1/r29','猩红剧团票根',1,'首次施加全队增伤时，自身理智 +1（每场限 1 次）',null,{cheer(g,t){if(!t.tkt){t.tkt=g.B.round;g.san(t.m,1)}}});
R_('1/m07','友谊之证',2,'在场时，我方全体造成的伤害 +9%',{aura:9});
R_('6/cargo_10','同行者',2,'友方触发完美检定时，自身技力 +1',null,{async mate(g,t){await g.gsp(t,1);return 1}});
R_('5/farmer_6','飞锦战旌',3,'战斗开始时，大幅推进我方全体行动顺序',null,{async start(g,t){for(const o of g.up())await g.push(o,-30);return 1}});
R_('4/fight_2','“讨魔义旗”',3,'我方全员触发完美检定时，本次伤害额外 +20%',{allt:20});
R_('1/c06','酒神的印记',3,'施加的全队增伤效果 +40%',{cheerp:40});
R_('1/c12','酒神的印记（重铸）',4,'每场战斗胜利后，在场全队增伤光环永久 +1%（上限 18 层）',null,{win(g,t){g.grow(t.m,'g1_c12',18);return 1}},{gr:{aura:1},max:18});
R_('4/final_4','时与光',4,'每回合自身首次行动后，推进攻击力最高友方的行动',null,{async act(g,t){if(t.lgt===g.B.round)return;t.lgt=g.B.round;const o=g.up().filter(o=>o!==t).sort((a,b)=>g.atk(b.m)-g.atk(a.m))[0];if(o){await g.push(o,-40);return 1}}});
/* 圣咏 */
R_('2/grace_10','教堂救济餐券',1,'最大生命 +6，治疗效果 +15%',{hp:6,heal:15});
R_('2/grace_60','便携经书',1,'每场战斗胜利后，令理智最低的友方干员理智 +1',null,{win(g){const o=[...g.B.team].sort((a,b)=>a.m.san-b.m.san)[0];g.san(o.m,1)}});
R_('2/grace_75','崇圣灯油',2,'治疗友方后，令其下一次行动伤害 +25%',{oil:25});
R_('6/assign_14','静谧扩香石',2,'理智上限 +1；完美检定时为生命最低的友方回复 10% 最大生命',{san:1},{async cast(g,t,q){if(q.all){const o=g.low();await g.hl(o,g.maxhp(o.m)*.1,t);return 1}}});
R_('6/hand_6','护愈之手',2,'我方全体在各自回合开始时回复 3% 最大生命',{regen:3});
R_('2/grace_9','林间夜话',3,'每消耗 1 点理智锁定检定，我方全体回复 3% 最大生命',null,{async cast(g,t,q,c){if(c.focus>0){for(const o of g.up())await g.hl(o,g.maxhp(o.m)*.03*c.focus,t,1);return 1}}});
R_('4/fight_17','光环',3,'治疗单体友方时，令另一名受伤友方同步获得实际回复量的 50%，不重复加成',{halo:50});
R_('3/fight_24','万星园之辉',3,'每场战斗首次有友方生命低于 50% 时，全队立即回复 25% 最大生命',{star:25});
R_('4/final_6','阿纳萨羯磨',4,'首次触发完美检定时，我方全体理智 +1（每场限 1 次）',null,{async cast(g,t,q){if(q.all&&!t.kar){t.kar=g.B.round;await g.calm(t);return 1}}});
R_('1/a10','《大静谧》',4,'治疗效果 +50%，施放治疗时同步净化目标负面状态',{heal:50,clean:1});
/* 安魂 */
R_('1/m14','《麻木与庸俗》',1,'对虚弱或脆弱目标造成的伤害 +15%',null,{mod:(g,t,f)=>f.s.weak||f.s.vul?15:0});
R_('1/m18','空白遗书',1,'战斗开始时，使攻击最高的敌方虚弱 2 回合',null,{async start(g,t){await g.put(g.mad(),'weak',2,t);return 1}});
R_('4/fight_19','讴歌者面纱',2,'施加的负面状态持续时间 +1 回合',{dur:1});
R_('1/a44','破损的面具',2,'敌方单位倒下时，使其余敌方虚弱 2 回合',null,{async fall(g,t){for(const f of g.live())await g.put(f,'weak',2,t)}});
R_('5/legacy_151','烟烛',2,'攻击命中时，有 25% 概率使目标脆弱 2 回合',null,{async hit(g,t,f,c){if(g.R()<.25)await g.put(f,'vul',2,t)}});
R_('4/curse_4','以勒什呓语',3,'目标每携带 1 种负面状态，对其造成的伤害 +11%',null,{mod:(g,t,f)=>g.badN(f)*11});
R_('1/m15','《世间的美与丑》',3,'完美检定时，对目标同时附加虚弱、脆弱、破甲 2 回合',null,{async cast(g,t,q,c){if(q.all&&c.f){for(const k of ['weak','vul','sun'])await g.put(c.f,k,2,t);return 1}}});
R_('4/encounter_7','宁静之谜',4,'携带 3 种以上负面状态的敌方，有 35% 概率陷入恍惚跳过回合（首领为 15%）',{hush:35});
R_('1/c10','高卢长袍（重铸）',4,'处于负面状态的敌方检定命中率 -12%，且受到我方全体的伤害 +12%',{mute:12,badt:12});
/* 戏法 */
R_('1/r30','幸运硬币',1,'运气 +10，攻击 +1',{luk:10,atk:1});
R_('6/assign_15','幸运饼干',1,'每场战斗胜利后，有 25% 概率搜获 1 件战术补给',null,{win(g,t){if(g.R()<.25){g.add(t.m,g.item());return 1}}});
R_('5/legacy_165','承钱盘',2,'自身每持有 15 枚源石锭，造成的伤害 +3%（上限 +27%）',null,{mod:(g,t)=>Math.min(27,Math.floor(t.m.coin/15)*3)});
R_('1/m12','“影子”',2,'闪避率 +8%；成功闪避后使攻击者虚弱 2 回合',{dodge:8},{async dodge(g,t,f){if(f.hp>0){await g.put(f,'weak',2,t);return 1}}});
R_('3/explore_5','伶牙，毁林者',2,'击倒敌方时，额外掠取 2 枚源石锭',null,{kill(g,t){t.m.coin+=2;return 1}});
R_('4/explore_10','财眼',3,'未命中的检定格有 15% 概率重投命中，运气 +6',{flip:15,luk:6});
R_('2/fight_132','捕鳞蓑',3,'敌方攻击其余友方时，有 15% 概率直接落空',{distract:15});
R_('1/m20','替补演员',4,'每场战斗前 2 次针对自身的攻击必定闪避',{understudy:2});
R_('5/speg_3','吉运有三',4,'每次行动有 25% 概率直接触发完美检定；完美检定时伤害 +20%',{lucky:25,allp:20});
