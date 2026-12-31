/* 还原《为了吾王》深度机制要用的数据：部位、单双手、免疫词条、诅咒与易碎装备、灾厄首领、新道具、新房间、奇观、见闻录。
   机制开关和数值在 rule.js，流程在 sim2.js */
/* 用途决定主位。头部、躯干各一件，副手只配单手武器。其余四类可借用六格内的空位。 */
const SLOT={head:'头部',body:'躯干',kit:'行装',token:'信物',book:'典籍',trk:'饰品',off:'副手'};
const SLK=Object.keys(SLOT),FIXED_SLOT=new Set(['head','body','off']);
const STOW_ORDER=['kit','trk','token','book','body','head'];
for(const [s,list] of Object.entries({
  head:'2/fight_146 1/a30 4/fight_19 1/a44',
  body:'3/fight_4 6/fight_4 1/a12 3/fight_12 1/a13 4/fight_7 6/fight_9 1/q22 1/c10 2/fight_132',
  kit:'1/a42 2/grace_76 3/fight_20 1/n07 3/fight_8 1/n06 1/a23 1/m08 5/legacy_155 1/a32 1/n14 1/n16 5/speg_4 6/fight_14 1/a20 6/fight_13 2/fight_141 1/q14 1/q29 1/q19 1/q31 6/fight_28 1/a21 1/r01 1/n04 5/explore_3 2/grace_74 1/a31 4/final_4 2/grace_75 6/assign_14 2/grace_9 5/legacy_151 6/assign_15',
  token:'5/fight_7 2/fight_108 4/fight_11 4/fight_15 3/fight_31 1/q24 1/q25 6/fight_21 1/m16 4/hand_7 1/p45 1/p42 4/fight_22 4/fight_28 1/p46 4/fight_26 3/fight_6 5/fight_15 2/fight_128 3/hand_5 3/fight_22 2/fight_158 2/fight_131 1/r29 1/m07 6/cargo_10 5/farmer_6 4/fight_2 2/grace_10 6/hand_6 4/final_6 4/curse_4 4/encounter_7 1/m20 5/speg_3',
  book:'2/fight_136 2/fight_137 1/n08 2/grace_61 4/fight_1 6/fight_12 1/n03 3/fight_28 5/fight_2 6/artifact_7 2/grace_60 1/a10 1/m14 1/m18 1/m15',
  trk:'5/fight_16 6/fight_6 3/fight_5 1/n09 1/a34 1/n05 1/a08 2/grace_63 6/fight_5 4/fight_4 1/r36 1/c06 1/c12 4/fight_17 3/fight_24 1/r30 5/legacy_165 1/m12 4/explore_10',
  off:'1/a25 1/a11 3/explore_5'
})){
  for(const ic of list.split(' '))GEAR_[gk(ic)].sl=s;
}
/* 单手武器能配副手，双手武器不能，但自身伤害更高 */
const TWOH=['heavy','lance','shield','bow','staff','drone','horn','score'];
/* ---------- 状态免疫：im_ 开头的都是免疫词条 ---------- */
const IMN={shock:'感电',frz:'冰冻与冻伤',conf:'混乱',poi:'中毒与侵蚀',blind:'致盲',cur:'诅咒',steal:'扒窃',ent:'缠绕',mark:'死亡印记',burn:'灼燃',wet:'潮湿'};
for(const [k,l] of Object.entries({shock:'1/a13 5/fight_15',frz:'3/fight_4 6/fight_14 3/fight_31 1/r01',cur:'1/c10 1/n09 2/grace_10',poi:'6/fight_13 1/q22 6/hand_6 1/a21 1/q29',steal:'4/fight_4 6/assign_15 1/a34 1/r36',ent:'2/fight_132 1/m08',blind:'1/n14 1/a42 3/fight_6',conf:'1/a44 4/fight_19 2/fight_146 6/assign_14',mark:'2/grace_60 1/m20'}))for(const i of l.split(' ')){const g=GEAR_[gk(i)];if(g){g.st['im_'+k]=1;g.imt='免疫'+IMN[k]}}
/* ---------- 新增敌人 ---------- */
Object.assign(FOES,{
 dsbasi:{id:'enemy_1433_dsbasi',cn:'单核掠食者',hp:44,atk:14,def:0,hit:66,spd:15,xp:3,wetx:1,tip:'命中后使目标潮湿'},
 syufo:{id:'enemy_2025_syufo',cn:'掠海漂移体',hp:58,atk:17,def:1,hit:66,spd:12,xp:5,fly:1,a:1,res:3,wetx:1,tip:'命中后使目标潮湿'},
 cultp:{id:'enemy_1321_wdarft',cn:'枯朽萃聚使徒',hp:66,atk:16,def:1,hit:66,spd:9,xp:6,a:1,res:4,heal:1,tox:'cur',tip:'治疗同伴；完美检定时施加诅咒'},
 beast:{id:'enemy_1425_lrcmra',cn:'孽罪奇美拉',hp:178,atk:23,def:3,hit:66,spd:9,xp:14,elite:1,wide:1,res:3,ail:['conf',1],tip:'攻击波及我方全体，并可能引发混乱'},
 krak:{id:'enemy_1439_dslntf_2',cn:'异光体孽生者',hp:230,atk:21,def:3,hit:66,spd:8,xp:20,elite:1,big:.5,sg:1,wide:1,a:1,res:3,charge:1,hull:1,ail:['wet',2],tip:'蓄力后的攻击同时损毁船体'},
 krat:{id:'enemy_1438_dspred',cn:'洋流触肢',hp:88,atk:16,def:1,hit:66,spd:11,xp:6,ail:['ent',2],hull:1,tip:'命中后缠绕目标并损毁船体'},
 mousek:{id:'enemy_1509_mousek',cn:'“鼠王”',hp:176,atk:25,def:3,hit:70,spd:10,xp:18,elite:1,sg:1,buff:1,heavy:1,steal:1,tip:'重击势大力沉，并掠夺目标财物'},
 mdrock:{id:'enemy_1511_mdrock',cn:'泥岩',hp:210,atk:24,def:7,hit:64,spd:6,xp:18,elite:1,sg:1,charge:1,guard:1,res:4,ail:['ent',2],tip:'蓄力后发动全体猛击；普通攻击缠绕目标'},
 csphtm:{id:'enemy_2016_csphtm',cn:'卢西恩，“猩红血钻”',hp:164,atk:26,def:2,hit:72,spd:16,xp:18,elite:1,sg:1,spl:1,bleed:3,ail:['blind',1],tip:'斩击波及邻格，并使目标致盲、流血'},
 xi:{id:'enemy_1517_xi',cn:'“自在”',hp:190,atk:23,def:3,hit:66,spd:9,xp:18,elite:1,sg:1,big:.75,wide:1,a:1,res:5,ail:['wet',2],tip:'墨雨笼罩我方全体，使目标潮湿'},
 sythef:{id:'enemy_2034_sythef',cn:'流泪小子',hp:150,atk:21,def:2,hit:70,spd:17,xp:16,elite:1,sg:1,steal:1,ail:['conf',1],tip:'极高速度；掠夺目标财物，击倒后全额追回'},
 reid:{id:'enemy_1539_reid',cn:'“复仇者”',hp:170,atk:28,def:2,hit:72,spd:13,xp:18,elite:1,sg:1,hunt:1,pier:1,ail:['mark',3],tip:'真伤斩击锁定残血目标，并施加死亡印记'},
 axetro:{id:'enemy_2005_axetro',cn:'“遗弃者”',hp:184,atk:25,def:3,hit:68,spd:9,xp:18,elite:1,sg:1,heavy:1,buff:1,ail:['mark',3],tip:'施加死亡印记，并鼓舞同伴'},
 dekght2:{id:'enemy_1513_dekght_2',cn:'凋零骑士',hp:180,atk:25,def:4,hit:68,spd:12,xp:18,elite:1,sg:1,charge:1,res:3,acid:1,ail:['blind',1],tip:'蓄力后发动全体冲锋；锈蚀我方装备'},
 vtlionk:{id:'enemy_1559_vtlionk',cn:'阿利斯泰尔，帝国余晖',hp:200,atk:26,def:5,hit:68,spd:8,xp:20,elite:1,sg:1,big:.8,heavy:1,buff:1,ail:['shock',1],tip:'雷霆重击使目标感电'},
 csdcr:{id:'enemy_2010_csdcr',cn:'绯红歌伶',hp:160,atk:21,def:2,hit:70,spd:12,xp:17,elite:1,sg:1,wide:1,a:1,res:6,ail:['conf',1],tip:'咏叹波及我方全体，并引发混乱'},
 dspred:{id:'enemy_1438_dspred',cn:'复核洋流使者',hp:172,atk:23,def:2,hit:68,spd:10,xp:18,elite:1,sg:1,spl:1,a:1,res:5,heal:1,ail:['wet',2],tip:'洋流冲击波及邻格，使目标潮湿'}});
/* 原有敌人补上邻格溅射、真伤与异常 */
for(const k of ['sfden','emppnt','skulsr'])FOES[k].spl0=1;
for(const [k,a] of Object.entries({lypa:['shock',1],lysyta:['shock',1],hlbird:['blind',1],dusbr:['blind',1],sfden:['conf',1],mncrer:['conf',1],smgia:['ent',2],mdgint:['ent',2],sgkill:['mark',3],crowns:['mark',3],horse:['ent',1],wolf:['blind',1]}))FOES[k].ail=a;
for(const k of ['dssbr','divman'])FOES[k].wetx=1;for(const k of ['mlasrt','crowns','dlancer'])FOES[k].pier=1;Object.assign(FOES.lily,{sg:1,ail:['wet',2]});delete FOES.sgkill.steal;
FOES.sfden.tip='群体攻击波及邻近单位，并可能引发混乱';FOES.emppnt.tip='炮火轰炸波及邻近单位';FOES.skulsr.tip='榴弹轰击波及邻近单位';FOES.smgia.tip='藤蔓缠绕目标，使其无法闪避与撤退';FOES.crowns.tip='极高速度；真伤突袭并施加死亡印记';FOES.sgkill.tip='专挑残血目标，并施加死亡印记';FOES.hlbird.tip='圣光致盲目标，降低其命中率';FOES.dusbr.tip='烟幕致盲目标，降低其命中率';FOES.lypa.tip='蓄力后发动全体冲撞；攻击使目标感电';FOES.lysyta.tip='攻击使目标感电';FOES.mncrer.tip='治疗同伴，并可能引发混乱';FOES.mdgint.tip='岩臂缠绕目标，使其无法闪避与撤退';FOES.mlasrt.tip='真伤狙击，专挑残血目标';FOES.dlancer.tip='真伤突刺，无视防御';for(const k of ['liprr','hvyslr'])FOES[k].tip='窃取源石锭或道具，得手后携赃逃离；集火击倒可全额追回';FOES.divman.tip=FOES.dssbr.tip='命中后使目标潮湿';
POOL.sea={a:['dssbr','slime'],b:['dssbr','dsbasi','divman'],c:['dsubrl','syufo'],e:['krat']};POOL.iberia.e=['skulsr','mdgint'];
/* ---------- 灾厄首领：m 行动方式（stay 盘踞 / siege 围城 / hunt 追猎），mn 随从，uq 唯一传说 ---------- */
WOE.drift={n:'洋流紊乱',d:'航行时船只有概率被洋流带偏 1～2 格'};
const SCG={
 price:{f:'mousek',h:'地下钱庄',m:'stay',mn:['liprr','liprr'],uq:'g1_a27'},thief:{f:'sythef',h:'窃影赃窖',m:'stay',mn:['hvyslr'],uq:'g1_r09'},rain:{f:'xi',h:'墨池画境',m:'stay',mn:[],uq:'g5_final_3'},slow:{f:'vtlionk',h:'帝王陵寝',m:'siege',mn:['dushld'],uq:'g1_c02'},dim:{f:'csdcr',h:'猩红剧场',m:'stay',mn:['sfden'],uq:'g1_m03'},crumble:{f:'lily',h:'亵渎圣堂',m:'stay',mn:['dssbr'],uq:'g2_grace_62'},mask:{f:'csphtm',h:'无光回廊',m:'hunt',mn:['dumage'],uq:'g1_c11'},more:{f:'axetro',h:'骸骨营地',m:'siege',mn:['zomsbr','zomsbr'],uq:'g4_res_10'},lava:{f:'mdrock',h:'岩核裂谷',m:'siege',mn:['mdgint'],uq:'g2_fight_40'},chase:{f:'reid',h:'绞刑台',m:'hunt',mn:['sgkill'],uq:'g6_cargo_12'},acid:{f:'dekght2',h:'凋零要塞',m:'hunt',mn:['dushld'],uq:'g6_final_5'},drift:{f:'dspred',h:'沉没祭坛',m:'stay',mn:['dsbasi','dssbr'],uq:'g2_grace_68'}};
const SMODE={stay:'盘踞不出',siege:'苏醒后围困城镇',hunt:'苏醒后追猎小队'};
/* ---------- 新道具 ---------- */
Object.assign(ITEMS,{
 panax:{n:'冰原苦艾',c:12,u:'mf',hb:1,d:'北境耐寒药草，净化自身的伤病与战斗异常，可净化种数随器皿等级提升'},
 wort:{n:'尚蜀醒神茗',c:12,u:'m',hb:1,d:'炎国高山云雾茶砖，萃取饮用后立即获得经验，数值随器皿等级提升'},
 nettle:{n:'赤脉棘藤',c:11,u:'mf',hb:1,d:'阿卡胡拉雨林刺激性藤本。行军：本次移动检定必定完美并追加步数；战斗：立即额外行动 1 次'},
 nightw:{n:'黑森翳影苔',c:10,u:'mf',hb:1,d:'萨米黑森林遮蔽气息的幽光苔藓。战斗：闪避率大幅提升，持续 2 回合；行军：当日免疫伏击'},
 cult:{n:'芙尔妲密文板',c:34,u:'m',d:'生长着萨米密文脉络的古树皮刻板。择一生效：坍缩 -1、医疗支援 +1 或驱散 1 名灾厄'},
 ftic:{n:'猩红剧团请柬',c:16,u:'a',d:'印有血钻火漆的剧团戏票。在猩红剧团消耗 1 张，登台参与一场赌命演出'},
 hull:{n:'船壳速补箱',c:9,u:'m',d:'内置防水速凝树脂与铆接板，航行中修复 2 点船体耐久'},
 ink:{n:'驱嗣浓墨囊',c:10,u:'m',d:'调配深海拟态信息素的生物墨囊，9 回合内海嗣巨兽不会来袭'},
 pearl:{n:'阿戈尔净水珠',c:30,u:'mf',d:'阿戈尔深海净水结晶，净化自身全部伤病、诅咒与异常，并回复 60% 最大生命'}});
Object.assign(ITEMS.tent,{n:'野战宿营袋',c:12,d:'原地展开野战帐篷，维持 9 个角色回合。同格队员可休整或冥想。地牢内可层间集体扎营。'});
Object.assign(ITEMS.med,{hb:1,d:'罗德岛制式医疗包，为自身回复生命，回复量随器皿等级提升'});Object.assign(ITEMS.medx,{hb:1,d:'便携战地急救箱，为支援范围内全体友方回复生命，回复量随器皿等级提升'});Object.assign(ITEMS.tonic,{hb:1,d:'罗德岛浓缩提神饮剂，恢复自身理智，恢复量随器皿等级提升'});
Object.assign(ITEMS.beacon,{n:'紧急撤离信标',c:28,d:'行军：呼叫外勤接应，将小队转运至最近的城市；地牢：强行撤离，据点随后重置'});ITEMS.holy.d='萨米雪松与密文草本压制的熏香，解除自身的诅咒状态';ITEMS.smoke.d='释放阻断视线与源石感知的浓烟，使全队立即脱离当前战斗（首领战与地牢内不可用）';
const HERBS=['panax','wort','nettle','nightw'],IRARE=['beacon','cult','ftic','pearl'];IMORE.splice(IMORE.indexOf('beacon'),1);
/* 泰拉补给。强效药只进稀有掉落池和城市轮换，状态计时以本人行动为准。 */
const supply11=['gel11','decoy11','plate11','steel11'],rare11=['silk11','lotus11','soda11'],BREW25=['rum25','wine25'];
Object.assign(ITEMS,{
 gel11:{n:'源石封创胶',c:10,u:'mf',d:'急诊用高活性创口封堵凝胶。本局生命上限 −3，随后回满生命。代价不可净化，每人限用三次'},
 silk11:{n:'莱茵再生剂',c:42,u:'mf',d:'莱茵生命结构科前沿组织修复液。回满生命，清除自身全部伤病、诅咒和战斗异常'},
 lotus11:{n:'萨卡兹续命针',c:29,u:'f',d:'混入古老血脉秘术的狂暴药剂。受到诅咒，下次自身行动开始前生命不会低于 1。每场限用一次'},
 soda11:{n:'汐斯塔气泡水',c:26,u:'mf',d:'富含火山矿物质与果香的冰镇特饮。回满理智，清除自身全部伤病、诅咒和战斗异常'},
 plate11:{n:'黑钢偏导片',c:16,u:'f',d:'黑钢国际制式一次性反应装甲插片。完整格挡下一次敌方攻击，不抵挡持续伤害。不可叠加'},
 steel11:{n:'乌萨斯铁卫酊',c:14,u:'f',d:'乌萨斯重装军团配发的烈性抗寒药酒。物防 +8、法抗 +7，无法闪避，持续至自身第二次行动开始'},
 decoy11:{n:'红松诱敌弹',c:8,u:'f',d:'卡西米尔红松骑士团战术发声信标弹。立即吸引敌方单体攻击，嘲讽持续至下次自身行动开始'},
 rum25:{n:'鲍勃精酿·黑麦烈啤',c:13,u:'f',d:'大鲍勃酒庄以哥伦比亚与汐斯塔自产啤酒花慢酿的黑麦烈啤。物防 +12、法抗 +12，持续 3 回合，但饮用后自身立即混乱 1 回合'},
 wine25:{n:'鲍勃精酿·原浆特酿',c:20,u:'f',d:'大鲍勃寄给旧友的压箱底高浓度啤酒花原浆，后劲极猛。造成的伤害 +40%，持续 3 回合，但饮用后自身立即混乱 1 回合'}
});
IMORE.push(...supply11);IRARE.push(...rare11);
Object.assign(ST,{
 lotus11:{cn:'续命',c:'#ff87b8',d:'下次行动开始前至少保留 1 点生命'},
 steel11:{cn:'铁卫',c:'#b0dfff',d:'物防 +8，法抗 +7，无法闪避'},
 rum25:{cn:'微醺',c:'#ffbe6b',d:'物防 +12，法抗 +12'}
});
/* ---------- 状态 ---------- */
Object.assign(ST,{shock:{cn:'感电',c:'#ffe95a',d:'下次检定的首个未锁定格必定落空；可额外消耗 1 点理智抵消'},conf:{cn:'混乱',c:'#ff9fe0',d:'失去控制，随机攻击敌我任意单位'},blind:{cn:'致盲',c:'#9aa4b5',d:'下次攻击检定命中率 -30%'},wet:{cn:'潮湿',c:'#5fb8ff',d:'熄灭并免疫灼燃；感电与寒冷效果放大，免疫词条失效'},ent:{cn:'缠绕',c:'#8fc46a',d:'闪避归零，无法撤退，行动速度降低'},mark:{cn:'死亡印记',c:'#ff4b6b',d:'每次轮到自身时倒数 1，归零立即倒下；净化或结束战斗可解除'}});
const NEWST=['shock','conf','blind','wet','ent','mark'];
/* ---------- 招式：mo 是所属的特性模块，关掉就没有这一招；sp 是溅射版的倍率（站位关掉时仍是全体） ---------- */
{const K=KIND,mv=(k,...l)=>K[k].mv.push(...l);
 K.blade.mv[1].sp=.92;K.heavy.mv[1].sp=1.02;K.staff.mv[1].sp=.92;K.score.mv[1].sp=0;
 K.lance.mv[0].a={push:36,tr:1};K.bow.mv[1].a={bleed:2,tr:1};K.tide.mv[0].e={wet:2};K.tide.mv[1].a={weak:1,wet:2};K.card.mv[1].a={stun:1,blind:1};K.drone.mv[0].a={vul:2,shock:1};
 mv('blade',{n:'断势斩',q:2,mo:'reset',s:3,t:'one',p:.74,a:{reset:1}});mv('heavy',{n:'断势重锤',q:2,mo:'reset',s:3,t:'one',p:.8,a:{reset:1}});mv('rapier',{n:'破隙穿心',q:2,mo:'pierce',s:3,t:'one',p:.72,tr:1});mv('gun',{n:'爆震弹',q:2,mo:'blind',s:3,t:'spl',p:.72,e:{},a:{blind:1}});
 mv('drone',{n:'过载电弧',q:2,mo:'shock',s:3,t:'spl',p:.76,a:{shock:2}});mv('ice',{n:'霜镜折光',q:2,mo:'blind',s:3,t:'spl',p:.72,e:{chill:1},a:{blind:1}});mv('tide',{n:'静水凝神',q:2,mo:'calm',s:3,t:'team',p:0,foc:1,d:'完美检定时全队理智 +1，每场限用一次',a:{}});mv('bell',{n:'凝神诵念',q:1,mo:'calm',s:2,t:'ally',p:0,foc:1,d:'完美检定时友方单体理智 +1，每场限用一次',a:{san:1}});
 mv('horn',{n:'镇场强音',q:2,mo:'reset',s:4,t:'all',p:.34,a:{greset:1}});mv('score',{n:'空灵变奏',q:2,mo:'calm',s:3,t:'team',p:0,foc:1,d:'完美检定时全队理智 +1，每场限用一次',a:{}});mv('song',{n:'惑心咏叹',q:2,mo:'conf',s:3,t:'one',p:.7,a:{conf:2}});mv('card',{n:'迷魂戏法',q:2,mo:'conf',s:3,t:'spl',p:.62,a:{conf:1}});
 mv('staff',{n:'凝光射线',q:2,mo:'pierce',s:4,t:'one',p:.9,tr:1});mv('lance',{n:'锁喉枪',q:2,mo:'ent',s:3,t:'one',p:.8,a:{ent:2}});mv('bow',{n:'缚足箭',q:2,mo:'ent',s:3,t:'one',p:.72,e:{ent:1},a:{ent:2}});mv('shield',{n:'震慑盾墙',q:2,mo:'reset',s:4,t:'spl',p:.5,me:{sh:3},a:{reset:1}})}
/* 主动姿态：两格检定，亮得越多效果越强 */
const STANCE=[{k:'prot',n:'护卫姿态',at:'vit',s:2,d:'代替相邻友方承受单体与溅射攻击；两格全中时自身减伤 35%'},{k:'taunt',n:'嘲讽姿态',at:'vit',s:2,d:'嘲讽全体敌方 1 回合；两格全中时自身减伤 25%'},{k:'evs',n:'闪避姿态',at:'spd',s:2,d:'每命中 1 格，闪避率 +22%，持续至下次行动'}];
/* ---------- 备用武器：武器碎裂后顶上，不进仓库 ---------- */
for(const k in KIND)GEAR_['g0_'+k]={ic:({blade:'1/c01',heavy:'1/r35',lance:'1/m21',rapier:'1/m05',shield:'6/fight_24',bow:'5/fight_11',gun:'4/fight_5',staff:'5/fight_18',ice:'3/res_11',drone:'5/raidian_1',tide:'2/grace_8',bell:'3/res_9',horn:'1/q03',score:'1/m13',song:'1/r07',card:'1/r14'})[k],n:'备用'+KIND[k].cn,r:1,k:'w',kd:k,dmg:9,d:'武器碎裂后的应急替代品',st:{},on:{},spare:1};
/* ---------- 随身装备与副手 ---------- */
Object.assign(GEAR_.g1_a11,{d:'防御 +2；战斗开始时获得 7 点屏障'});
R_('3/res_5','警戒篱木',1,'防御 +1；受击时 15% 概率格挡一半伤害',{def:1,parry:15},null,{sl:'off'});
R_('1/a43','黄铜指南针',1,'感知 +6，运气 +4',{awr:6,luk:4},null,{sl:'kit'});
R_('1/m17','无用的剪刀',1,'攻击 +1，速度 +4',{atk:1,spd:4},null,{sl:'trk'});
R_('2/grace_65','嵌体甲片',2,'防御 +3，法抗 +3；免疫感电',{def:3,res:3,im_shock:1},null,{sl:'body'});
R_('2/curse_5','“应急灯”',2,'技能效果 +15%；免疫致盲',{skp:15,im_blind:1},null,{sl:'kit'});
R_('5/bullet_3','《炎国字汇》',2,'主属性 +5，理智上限 +1',{main:5,san:1},null,{sl:'book'});
R_('1/a18','银餐叉',2,'攻击 +3，暴击率 +8%',{atk:3,crit:8},null,{sl:'trk'});
R_('4/final_2','先知长角',3,'施加的全队增伤效果 +25%；免疫混乱',{cheerp:25,im_conf:1},null,{sl:'kit'});
R_('4/fight_21','束灵骨',3,'完美检定时对目标附加虚弱与致盲',null,{async cast(g,t,q,c){if(q.all&&c.f){await g.put(c.f,'weak',2,t);await g.put(c.f,'blind',1,t);return 1}}},{sl:'off'});
R_('3/boss_1','树痕之盔',3,'防御 +4，最大生命 +10；受击时 22% 概率格挡一半伤害',{def:4,hp:10,parry:22},null,{sl:'head'});
R_('2/grace_73','铸阳巨械',4,'灼燃伤害 +40%，攻击 +4，暴击率 +10%',{burnp:40,atk:4,crit:10},null,{sl:'off'});
/* ---------- 针对性防具 ---------- */
R_('2/fight_142','蓝卡坞安全衣',2,'最大生命 +8；免疫感电与灼燃',{hp:8,im_shock:1,im_burn:1},null,{sl:'body'});
R_('3/fight_16','霜牡的肩甲',3,'防御 +3，法抗 +3；免疫冰冻与冻伤',{def:3,res:3,im_frz:1},null,{sl:'body'});
R_('6/fight_2','黑夜披肩',3,'闪避率 +10%；免疫致盲与死亡印记',{dodge:10,im_blind:1,im_mark:1},null,{sl:'body'});
R_('1/sp02','近卫军帽',2,'防御 +2，最大生命 +5；免疫混乱',{def:2,hp:5,im_conf:1},null,{sl:'head'});
R_('3/fight_11','荆与叶的织带',2,'治疗效果 +12%；免疫中毒、侵蚀与缠绕',{heal:12,im_poi:1,im_ent:1},null,{sl:'head'});
R_('3/fight_10','雪与土的织带',2,'法抗 +3；免疫冰冻、冻伤与混乱',{res:3,im_frz:1,im_conf:1},null,{sl:'head'});
R_('5/blockg_4','月女面',3,'闪避率 +8%，暴击率 +6%；免疫混乱',{dodge:8,crit:6,im_conf:1},null,{sl:'head'});
R_('5/fight_14','故履',2,'防御 +3，移动力 +1；免疫缠绕',{def:3,step:1,im_ent:1},null,{sl:'kit'});
R_('1/m09','洁白的舞鞋',3,'速度 +6，闪避率 +6%；免疫缠绕',{spd:6,dodge:6,im_ent:1},null,{sl:'kit'});
R_('1/a17','显圣吊坠',3,'最大生命 +10；免疫诅咒与死亡印记',{hp:10,im_cur:1,im_mark:1},null,{sl:'trk'});
R_('6/fight_19','虬蜕',2,'最大生命 +8；免疫中毒与侵蚀',{hp:8,im_poi:1},null,{sl:'trk'});
R_('5/fight_3','束伥索',2,'速度 +4；免疫扒窃',{spd:4,im_steal:1},null,{sl:'kit'});
R_('1/r32','至宝指环',3,'理智上限 +1，暴击率 +8%，暴击伤害 +20%',{san:1,crit:8,critd:20},null,{sl:'trk'});
/* ---------- 诅咒装备：高面板，附带代价 ---------- */
const CR_=(ic,n,r,d,st,sl,on)=>R_(ic,n,r,d,st,on||null,{sl,curse:1});
CR_('1/c08','维多利亚王冠（重铸）',4,'造成的伤害 +45%｜获取经验 -50%',{pct:45,xpn:50},'head');
CR_('1/a03','奇渊面具',4,'负面状态持续 +1 回合，造成的伤害 +25%｜理智上限 -2',{dur:1,pct:25,san:-2},'head');
CR_('1/sp07','“无度”',4,'攻击 +9｜战斗中每次轮到自身流失 6% 最大生命',{atk:9,drn:6},'head');
CR_('4/curse_5','未叙魔王残片',4,'初始技力 +3，技能效果 +40%｜全维属性 -6',{sp:3,skp:40,every:-6},'token');
CR_('4/res_14','贪婪天平',3,'获取源石锭 +60%，运气 +8｜最大生命 -12',{rich:60,luk:8,hp:-12},'token');
CR_('1/sp03','“苦痛的快乐”',3,'造成的伤害 +32%｜受到的伤害 +20%',{pct:32,tough:-20},'token');
CR_('3/curse_1','坍缩之种',4,'完美检定时伤害 +70%｜速度 -14',{allp:70,spd:-14},'token');
CR_('4/final_8','终结的骨架',4,'防御 +9，法抗 +7｜速度 -16，移动力 -1',{def:9,res:7,spd:-16,step:-1},'body');
CR_('6/cargo_9','血孩子',3,'流血层数 +2，攻击 +4｜体魄 -12',{bleed:2,atk:4,vit:-12},'trk');
CR_('2/curse_2','海神的代谢',3,'技能效果 +45%｜治疗效果 -50%',{skp:45,heal:-50},'trk');
CR_('1/a28','“璀璨悲泣”',3,'每场战斗胜利后攻击永久 +1.4（上限 12 层）｜运气 -20',{luk:-20},'token',{win(g,t){g.grow(t.m,'g1_a28',12)}});GEAR_.g1_a28.gr={atk:1.4};GEAR_.g1_a28.max=12;
/* ---------- 易碎武器：按稀有度进入普通武器池，启用规则时可掉落或上架 ---------- */
const BRK='易碎 · 单格自然检定，不可专注，失手碎裂';
W_('3/explore_1','芽棍',1,'heavy',22,BRK,null,null,{brk:1});
W_('2/fight_134','碎靶之手',1,'bow',21,BRK,null,null,{brk:1});
W_('1/q04','玻璃小鸟',1,'drone',21,BRK,null,null,{brk:1});
W_('3/fight_7','“枯木的回声”',1,'score',21,BRK,null,null,{brk:1});
W_('2/fight_46','几丁质刺刃',2,'blade',27,BRK+'。暴击率 +5%',{crit:5},null,{brk:1});
W_('6/cargo_16','“鸡尾酒针”',2,'rapier',28,BRK+'。命中附加 1 回合致盲',null,null,{brk:1,e:{blind:1}});
W_('6/hand_3','坚御之手',2,'shield',27,BRK+'。防御 +1',{def:1},null,{brk:1});
W_('6/cargo_21','可疑的集点卡',2,'card',29,BRK+'。速度 +2',{spd:2},null,{brk:1});
W_('3/fight_18','空羽兽',3,'ice',37,BRK+'。命中附加 1 回合寒冷',null,null,{brk:1,e:{chill:1}});
W_('1/a48','缠梦古堡模型',3,'staff',36,BRK+'。命中附加 2 层灼燃',null,null,{brk:1,e:{burn:2}});
W_('4/hand_6','轰鸣之手',3,'gun',38,BRK+'。命中附加 2 回合破甲',null,null,{brk:1,e:{sun:2}});
W_('1/q23','“当红歌手”',3,'song',37,BRK+'。命中附加 1 回合虚弱',null,null,{brk:1,e:{weak:1}});
W_('6/final_9','破碎噩兆',4,'blade',45,BRK+'。暴击率 +10%，暴击伤害 +30%',{crit:10,critd:30},null,{brk:1});
W_('2/grace_83','海潮的气息',4,'tide',46,BRK+'。命中附加 2 回合潮湿，治疗效果 +12%',{heal:12},null,{brk:1,e:{wet:2}});
/* ---------- 灾厄首领专属的唯一传说 ---------- */
const UQ_=(ic,n,d,st,sl,on,x)=>R_(ic,n,4,d,st,on||null,{sl,uq:1,...x});
UQ_('1/a27','皇帝的收藏','商铺与服务价格 -30%；获取源石锭 +30%；免疫扒窃',{bargain:30,rich:30,im_steal:1},'token');
UQ_('1/r09','万能钥匙','宝箱与门锁检定必定完美；速度 +8，暴击率 +12%；免疫扒窃',{unlock:1,spd:8,crit:12,im_steal:1},'kit');
UQ_('5/final_3','隐蝶墨','自身回合开始时使随机敌方潮湿 2 回合；对潮湿目标伤害 +35%；免疫潮湿',{im_wet:1},'book',{mod:(g,t,f)=>f.s.wet?35:0,async turn(g,t){const l=g.live();if(l.length){await g.put(g.pick(l),'wet',2,t);return 1}}});
UQ_('1/c02','维多利亚王冠','在场时我方全体伤害 +20%；主属性 +10；免疫感电',{aura:20,main:10,im_shock:1},'head');
UQ_('1/m03','“华美容貌”','敌方攻击其余友方时 20% 概率落空；全队增伤效果 +45%；免疫混乱',{distract:20,cheerp:45,im_conf:1},'trk');
UQ_('2/grace_62','深洋主宰刻像','我方全体各自回合开始时回复 5% 最大生命；治疗效果 +30%；免疫诅咒',{regen:5,heal:30,im_cur:1},'token');
UQ_('1/c11','半洗孤钻（重铸）','完美检定时附加 5 层流血；主动攻击吸取 18% 伤害；免疫致盲',{im_blind:1},'trk',{async cast(g,t,q,c){if(q.all&&c.f)await g.put(c.f,'bleed',5,t)},async hit(g,t,f,c,d){if(!c.chase&&d>0)await g.hl(t,d*.18,t,1)}});
UQ_('4/res_10','死魂灵残躯','每场战斗首次受到致命伤害时回复 45% 生命；免疫死亡印记',{im_mark:1,hp:12},'token',{async die(g,t){if(!g.once(t,'soul10'))return false;t.hp=Math.round(g.maxhp(t.m)*.45);return true}});
UQ_('2/fight_40','“基岩”','防御 +8，最大生命 +22；受到的伤害 -12%；免疫缠绕',{def:8,hp:22,tough:12,im_ent:1},'off');
UQ_('6/cargo_12','猎印','对生命低于 50% 的目标伤害 +50%；击倒敌方后额外行动 1 次；免疫死亡印记',{im_mark:1},'token',{mod:(g,t,f)=>f.hp<f.max/2?50:0,kill(g,t){return g.again(t)?1:0}});
UQ_('6/final_5','湮没“光明”','造成的伤害 +30%，速度 +8；装备不受腐蚀；免疫冰冻与致盲',{pct:30,spd:8,noacid:1,im_frz:1,im_blind:1},'head');
UQ_('2/grace_68','指路鳞','行军移动力 +2，航行再 +2；速度 +10；免疫潮湿与缠绕',{step:2,sailp:2,spd:10,im_wet:1,im_ent:1},'kit');
/* ---------- 见闻录解锁后才会出现的传奇装备 ---------- */
const LK_=l=>({lk:l});
W_('4/final_11','无终之钥',4,'blade',26,'完美检定时施加死亡印记（首领承受 18% 最大生命伤害）',null,{async cast(g,t,q,c){if(q.all&&c.f)await g.put(c.f,'mark',2,t)}},{...LK_('leg1')});
W_('6/fight_18','翱翼',4,'rapier',25,'速度 +10；攻击视为真伤穿透',{spd:10,true:1},null,{...LK_('leg1')});
W_('3/boss_2','无垠赠礼',4,'bell',25,'治疗效果 +25%；治疗友方时净化其负面状态',{heal:25,clean:1},null,{...LK_('leg1')});
W_('1/a33','“法术杀手”',4,'drone',26,'完美检定时重置目标行动；法术穿透 +3',{rpen:3},{async cast(g,t,q,c){if(q.all&&c.f)await g.reset(c.f,t)}},{...LK_('leg1')});
R_('6/fight_1','红日冠冕',4,'灼燃层数 +2，在场时我方全体伤害 +12%；免疫灼燃',{burn:2,aura:12,im_burn:1},null,{sl:'head',...LK_('leg2')});
R_('2/grace_78','“国王的水晶”',4,'技力上限 +2，初始技力 +2；免疫感电',{spm:2,sp:2,im_shock:1},null,{sl:'trk',...LK_('leg2')});
R_('2/grace_77','“国王的护戒”',4,'防御 +4，最大生命 +12；免疫全部战斗异常',{def:4,hp:12,im_shock:1,im_frz:1,im_conf:1,im_blind:1,im_ent:1,im_mark:1,im_wet:1},null,{sl:'trk',...LK_('leg2')});
R_('4/final_10','终结的实相',4,'暴击率 +18%，暴击伤害 +40%',{crit:18,critd:40},null,{sl:'token',...LK_('leg2')});
/* ---------- 圣所供奉满 8 次后解锁的高级圣所 ---------- */
const GALT={wind:{d:'速度 +6，支援范围 +1',st:{spd:6,range:1}},blood:{d:'暴击率 +12%',st:{crit:12}},mind:{d:'免疫混乱，主属性 +3',st:{im_conf:1,main:3}},life:{d:'体魄 +6，最大生命 +8',st:{vit:6,hp:8}},shade:{d:'速度 +6，免疫致盲',st:{spd:6,im_blind:1}},pure:{d:'免疫灼燃与死亡印记',st:{im_burn:1,im_mark:1}},rich:{d:'免疫扒窃，商铺价格 -12%',st:{im_steal:1,bargain:12}},wise:{d:'主属性再 +5，经验获取再 +10%',st:{main:5,xp:10}}};
/* ---------- 地牢新房间：全队依次投掷 ---------- */
Object.assign(ROOM,{relay:{n:'联动机关阵',d:`全员依次压下踏板。命中不足时，每人损失最大生命的 ${RULE.relay.hurt}%（至少保留 1 点），原地重新接力。`},vault:{n:'三重锁宝库',d:'厚重的库门嵌有三重锁芯，需要全员接力旋开，失误会惊动守卫。'}});
const RELAY={relay:{at:['spd','awr','int'],n:'依次压下踏板'},vault:{at:['luk','str','tal'],n:'接力旋开锁芯'}};
/* ---------- 地图奇观 ---------- */
const WON={night:{n:'夜市',d:'灯笼沿着小路一盏盏亮起来。摊主们只在入夜后做生意，天亮就不认人。'},fair:{n:'猩红剧团',d:'大幕已经拉开，座位也留好了。蒙面的演员向你鞠躬：请务必看到最后。'},hero:{n:'英雄雕像',d:'一尊米诺斯英雄的雕像，不知为何立在这里。献上一份心神，它便把一生讲给你听。'},ball:{n:'热气球',d:'一只热气球系在木桩上，绳子绷得很紧。风往哪儿吹，它就往哪儿去。'},cult:{n:'密文祭坛',d:'雪祀留下的祭坛。刻着密文的木板仍在震颤，坍缩正从裂纹里渗出来。'}};
/* 嘉年华的游戏：都用运气，禁止锁格。r 是亮 0、1、2…… 格的结果 */
const FAIR={
 wheel:{n:'命运轮盘',s:5,r:['dead','drain','curse','life','relic','life2'],t:['当场倒下','生命降至 1 点','染上诅咒','医疗支援 +1','稀有藏品 1 件','医疗支援 +2']},
 horse:{n:'旋转驮兽',s:4,r:['chmax','ch2','ch1','cd1','cd2'],t:['坍缩满格','坍缩 +2','坍缩 +1','坍缩 -1','坍缩 -2']},
 house:{n:'无人的后台',s:5,r:['noxp','nocoin','nosan','sanall','coin','lvup'],t:['本级经验清零','失去全部源石锭','失去全部理智','理智回满','源石锭 +60','立即升级']},
 box:{n:'魔术箱',s:5,r:['dead','boom','half','coin2','lvup','bless'],t:['当场倒下','全队承受 25% 伤害','失去半数源石锭','源石锭 +30','立即升级','坍缩 -1，全队回满']},
 trial:{n:'无尽返场',s:0,r:[],t:[]}};
/* 船：hp 船体耐久，sp 额外步数 */
const BOATS=[{n:'浅滩拼装筏',hp:3,c:16,sp:0},{n:'伊比利亚帆船',hp:6,c:38,sp:1},{n:'阿戈尔巡航艇',hp:9,c:78,sp:2}];
const PIPES=['粗陶煎药盏','尚蜀百草壶','精铜滤药壶','高塔蒸馏器','莱茵萃取仪'];
/* 陷阱：混沌地块、暗礁 */
const CHT={poi:{n:'毒蚀',d:'踏入时中毒'},cur:{n:'咒蚀',d:'踏入时染上诅咒'},fire:{n:'炽蚀',d:'踏入时承受 12% 最大生命伤害'}};
/* 不可专注的奇遇选项 */
for(const [id,i] of [['dice',0],['well',0],['whisper',0],['whisper',1],['mirror',1],['durin',1],['mirage',1]]){const e=EVENTS.find(e=>e.id===id);if(e&&e.o[i])e.o[i].nf=1}
/* ---------- 见闻录：g 分类；op 解锁职业，great 高级圣所，world 奇观，leg 传奇池，start 开局配给 ---------- */
const OPEN=['cerber','chen','hsguma','typhon','kroos2','mlyss','ifrit','heidi','skadi'];
for(const m of META)m.g='start';META.find(m=>m.k==='hope').n='长明求救信标';META.find(m=>m.k==='hope').d='医疗支援初始次数 +1';META.find(m=>m.k==='wake').d='灾厄首领的苏醒时间延后 15 轮';
META.push({k:'tinder',g:'start',c:5,n:'宿营配给',d:'小队初始额外获得 2 个野战宿营袋'},{k:'vessel',g:'start',c:8,n:'随行器皿',d:'每名干员的初始器皿等级 +1'},
 {k:'w_night',g:'world',c:6,n:'夜市',d:'大地图开始出现仅夜间营业的流动黑市'},{k:'w_fair',g:'world',c:7,n:'猩红剧团',d:'大地图出现猩红剧团巡演，并可获得请柬。'},{k:'w_hero',g:'world',c:5,n:'英雄雕像',d:'大地图开始出现米诺斯英雄雕像'},{k:'w_ball',g:'world',c:6,n:'热气球',d:'大地图开始出现系留热气球'},{k:'w_curse',g:'world',c:5,n:'诅咒遗物',d:'宝箱与夜市开始出现高风险诅咒装备'},
 {k:'leg1',g:'leg',c:10,n:'传奇军械池',d:'4 件传说武器加入掉落池'},{k:'leg2',g:'leg',c:10,n:'传奇遗物池',d:'4 件传说藏品加入掉落池'});
for(const k in OPS)if(!OPEN.includes(k))META.push({k:'o_'+k,g:'op',op:k,c:6,n:OPS[k].job,d:SUBS[OPS[k].sub].p[0]+'、'+SUBS[OPS[k].sub].q[0]});
for(const k in ALTAR)META.push({k:'g_'+k,g:'great',al:k,c:15,n:'高级'+ALTAR[k].n,d:GALT[k].d});
const METAG={op:'职业',great:'高级圣所',world:'地点',leg:'装备',event:'奇遇',start:'开局配给'};
/* 学识挑战。到达门槛后可兑换，解锁内容从下次启程生效。 */
const LORE_GOALS={
 start:'首次启程',stage2:'第二阶段 · 抵达龙门',stage3:'第三阶段 · 回收天灾晶核',
 final:'终局 · 击败萨米的意志',drown:'有干员在海上倒下',catch:'海钓运气全中',
 kraken:'讨伐海嗣巨兽本体',ice:'打通冰窟或雪地祸源',fish:'击败深海海嗣敌人',thief:'击败盗宝敌人',
 floor:'攻破地牢战斗层',wipe:'小队团灭',hero:'拜访英雄雕像',scourge:'击败灾厄首领'
};
for(const [k,c,n,d] of [
 ['light',4,'伊比利亚灯塔','照亮周围 9 格海陆。'],
 ['trainer',6,'巡回训练大师','每位干员都可付费训练，永久提升所选属性 2 点。'],
 ['fountain',8,'安玛圣泉','汲取萨米祖灵净泉，补充 1 次医疗支援。'],
 ['monument',6,'坍缩纪念碑','摧毁纪念碑可减少 1 点坍缩。'],
 ['pool',8,'远古折跃台','可独自折跃至其他已探明的折跃台。'],
 ['watch',6,'静潮守望塔','在周围 7 格海域阻遏海嗣巨兽来袭。'],
 ['ritual',10,'祭邪装置','可平息坍缩、驱散灾厄或呼叫医疗支援。'],
 ['table',6,'雪祀石桌','献出最大生命的 25%，选择一种密文仪式效果。'],
 ['casino',7,'龙门掷骰坊','骰坊开放，每位干员每天都可以押注源石锭。']
])META.push({k:'w_'+k,g:'world',c,n,d});
for(const [k,c,goal,need,alias] of [
 ['g3_fight_13',4,'stage2'],['g3_book_6',4,'stage2'],['g1_a15',4,'stage2'],
 ['g5_legacy_157',6,'stage3'],['g1_c03',6,'stage3'],['g1_n15',6,'stage3'],
 ['g2_grace_64',10,'final',1,'诸王御猎弓'],['g4_res_6',10,'final',1,'金律宫廷琴'],
 ['g2_curse_8',9,'kraken',1,'深溟潮汐典'],['g2_fight_42',6,'fish',15],
 ['g3_fight_17',8,'ice'],['g1_r31',6,'thief',3],['g5_fight_6',8,'hero',15],
 ['g1_sp01',10,'hero',50],['g1_c07',8,'floor',15],['g5_explore_7',9,'floor',30]
]){
 const o=GEAR_[k];
 META.push({k:'l_'+k,g:'leg',wp:k,n:alias||o.n,d:(alias?o.n+' · ':'')+'同阶抽取权重翻倍，可在城市装备商铺定购一件。',goal,need,c})
}
for(const [goal,c,e] of [
 ['stage2',5,{id:'dispatch9',t:'遇袭的武装信使',d:'跨城信使被倾覆的防爆货箱压住，手腕上的终端仍在向周边运载车发送求援脉冲。',o:[
  {n:'合力抬开货箱',s:'str',c:3,need:2,ok:{coin:10},no:{hp:-6},okt:'信使活动着脱臼的肩膀，感激地掏出随身的加急酬金。',not:'沉重的防爆箱滑脱半寸，金属包角擦伤了你的小臂。'},
  {n:'接力转发求援信标',ok:{far:4},okt:'附近巡弋的武装车队迅速赶来接手，临别把沿途最新的路况测绘图共享给了你们。'}]}],
 ['stage3',6,{id:'echo9',t:'晶核残响观测站',d:'荒原上一座无人值守的莱茵气象站仍在缓慢转动天线，持续收录着天灾锋面的谐振信号。',o:[
  {n:'接入终端解析波谱',s:'int',c:4,need:3,ok:{attr:'int'},no:{dust:1},okt:'冗余数据流里夹着一份前人留下的源石技艺实测手稿，读罢令人茅塞顿开。',not:'老旧电容骤然过载停机，散热栅格里噗地喷出一团活性源石粉尘。'},
  {n:'拆卸备用高能电池',ok:{coin:5},okt:'几块尚未亏电的工业蓄电池足够在下座城市换些盘缠。'}]}],
 ['final',7,{id:'salute9',t:'雪线哨所的旗帜',d:'萨米南麓的边防驿站重新升起了防风旗，整装待发的冻原巡逻队正在物色熟悉地形的向导。',o:[
  {n:'护送巡逻队穿越冰谷',s:'awr',c:4,need:3,ok:{coin:18,mend:1},no:{hpp:-10},okt:'巡逻队顺利抵达换防点，除丰厚向导费外，随队工兵还替你们检修好了全部受损藏品。',not:'半途撞上雪檐坍塌，你们护着殿后队员狼狈退回驿站。'},
  {n:'留守哨所协理警戒',ok:{item:'med'},okt:'值勤军需官向你们敬了一礼，递来一份崭新的外勤急救包。'}]}],
 ['catch',5,{id:'catch9',sea:1,t:'网中幼鳞',d:'一条背鳍泛着微光的幼年鳞兽衔着火漆漂流瓶，被死死缠在了废弃的深海拖网里。',o:[
  {n:'耐心挑开缠绕网绳',s:'tal',c:3,need:2,ok:{far:8,coin:8},no:{hp:-4},okt:'幼鳞轻快地摆尾潜入碧波，留下的玻璃瓶里封着一卷黄金航道图与几枚源石锭。',not:'幼鳞受惊挣脱潜走，生锈的倒刺网钩却在你的手背划出道血痕。'},
  {n:'挥刃斩断主缆放流',ok:{far:4},okt:'循着结伴返航的鳞兽群游向，你们不费吹灰之力便辨明了避开暗礁的水道。'}]}]
]){
 e.lore='e_'+e.id;EVENTS.push(e);
 META.push({k:e.lore,g:'event',n:e.t,c,d:(e.sea?'海上':'陆地')+'奇遇 · '+e.d,goal})
}
for(const [goal,need,keys] of [
 ['start',1,'w_night w_fair w_light w_trainer w_hero o_texas o_fartth'],
 ['stage2',1,'w_pool w_watch w_ball o_archet leg1'],
 ['stage3',1,'w_casino w_curse o_ebnhlz leg2'],
 ['wipe',3,'w_table'],['hero',3,'w_fountain'],['hero',15,'o_cello'],
 ['floor',6,'o_cgbird'],['ice',1,'o_snhunt'],['drown',1,'o_mgllan'],
 ['scourge',1,'w_monument'],['scourge',3,'w_ritual']
])for(const k of keys.split(' '))Object.assign(META.find(m=>m.k===k),{goal,need});
