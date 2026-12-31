/* 泰拉远征：数值表。干员、天赋、武器、藏品、敌人、奇遇都在这里，改平衡只动这个文件 */
/* 七维：数值就是每格亮起的概率。体魄还决定生命，速度还决定步数和出手顺序，运气管宝箱 */
const AT={str:'力量',int:'智慧',awr:'感知',tal:'才艺',vit:'体魄',spd:'速度',luk:'运气'};
const ATD={str:'决定刀剑、重锤、长枪的检定命中率',int:'决定火杖、寒冰、无人机、水法、灵铃的检定命中率',awr:'决定弓弩、铳械的检定命中率，并影响战术伏击与侦察',tal:'决定号鼓、琴曲、歌声、戏法的检定命中率',vit:'决定盾牌的检定命中率，并提升最大生命值',spd:'决定细剑的检定命中率，并影响行军移动力与行动先后',luk:'决定宝箱开锁与随机事件检定的命中率'};
/* sub 是职业键。初始七维、武器、主动与被动随职业确定，外观仅提供名字和立绘。 */
const ROAM12='char_2013_cerber';
const JOB10={
 wander:{cls:'free',sub:'wander',str:70,int:70,awr:70,tal:70,vit:70,spd:70,luk:50,main:'str',wp:'g_wander12',cost:0,sk:'无主动技能',skd:'战斗招式来自武器',ps:'无职业被动',psd:'换武器即可改变打法'},
 slash:{cls:'war',sub:'slash',str:78,int:48,awr:60,tal:46,vit:66,spd:64,luk:50,main:'str',wp:'g1_c01',cost:4,sk:'强攻连斩',skd:'6 格检定，每命中 1 格随机斩击 1 次（36% 物理伤害）。每个目标只在首击结算流血',ps:'破阵重击',psd:'触发完美检定时，本次伤害额外 +10%'},
 guard:{cls:'war',sub:'guard',str:70,int:44,awr:50,tal:58,vit:80,spd:50,luk:50,main:'vit',wp:'g6_fight_24',cost:3,sk:'铁砧震击',skd:'对敌方全体造成 90% 物理伤害，自身获得屏障并嘲讽全体敌方',ps:'挺身护卫',psd:'友方受到单体攻击时，有 30% 概率援护承受本次攻击'},
 hunter:{cls:'rng',sub:'hunter',str:52,int:46,awr:78,tal:52,vit:58,spd:74,luk:50,main:'awr',wp:'g5_fight_11',cost:3,sk:'贯甲猎矢',skd:'对单体目标造成 290% 物理伤害，无视目标 100% 防御',ps:'大型猎物',psd:'对精英与首领单位造成的伤害 +25%'},
 marks:{cls:'rng',sub:'marks',str:48,int:54,awr:78,tal:50,vit:52,spd:66,luk:50,main:'awr',wp:'g1_p17',cost:3,sk:'贯穿射击',skd:'贯穿全场，对敌方全体造成 100% 物理伤害，无视 60% 防御',ps:'稳定瞄准',psd:'自上次行动后未受伤害时，造成的伤害 +18%'},
 volley:{cls:'rng',sub:'volley',str:50,int:60,awr:76,tal:56,vit:55,spd:72,luk:50,main:'awr',wp:'g1_p16',cost:3,sk:'双重速射',skd:'对最多 2 名敌方各造成 140% 物理伤害；若场上仅存 1 名敌方，追加 80% 物理伤害',ps:'协同装填',psd:'回合开始时，有 35% 概率令技力最低的友方技力 +1'},
 stalk:{cls:'rng',sub:'stalk',str:66,int:46,awr:76,tal:48,vit:66,spd:68,luk:50,main:'awr',wp:'g1_n23',cost:3,sk:'霜弩四连击',skd:'4 格检定，每命中 1 格连射 1 箭（各 54% 伤害）；对寒冷、冻结或晕眩目标伤害 +35%',ps:'猎兽追击',psd:'技能命中后，猎兽追加 55% 物理伤害并附加寒冷'},
 scout:{cls:'rng',sub:'scout',str:50,int:50,awr:76,tal:54,vit:54,spd:74,luk:50,main:'awr',wp:'g1_r20',cost:3,sk:'定身连射',skd:'5 格检定，每命中 1 格对同一目标连射 1 箭（各 52% 伤害）；完美检定时附加晕眩 1 回合',ps:'绊索射击',psd:'主动攻击命中时，有 20% 概率追加 50% 伤害并推迟目标行动'},
 rover:{cls:'war',sub:'rover',str:64,int:50,awr:68,tal:52,vit:58,spd:78,luk:50,main:'spd',wp:'g1_m05',cost:3,sk:'震地横扫',skd:'对敌方全体造成 95% 物理伤害；完美检定时使全体晕眩 1 回合',ps:'巡回角斗',psd:'在编时搭乘专列免消耗车票；伏击、规避与撤退检定格数 +1'},
 scholar:{cls:'mag',sub:'scholar',str:44,int:78,awr:66,tal:68,vit:56,spd:66,luk:50,main:'int',wp:'g2_grace_8',cost:3,sk:'唤醒魔像',skd:'每命中 1 格对随机敌方造成 40% 法术伤害。召唤等量魔像（至少 1 具），此后每次其他行动消耗 1 具追击，造成 75% 法术伤害',ps:'魔像护卫',psd:'战斗开始时召唤 1 具魔像；魔像存在时有 30% 概率替自身抵消攻击'},
 pyro:{cls:'mag',sub:'pyro',str:50,int:78,awr:54,tal:46,vit:58,spd:60,luk:50,main:'int',wp:'g5_fight_18',cost:3,sk:'烈焰风暴',skd:'对敌方全体造成 105% 法术伤害并附加 2 层灼燃，命中至少 3 格时改为 3 层。助燃额外附加 1 层',ps:'助燃',psd:'每次施加灼燃时，额外附加 1 层'},
 astro:{cls:'mag',sub:'astro',str:48,int:78,awr:72,tal:58,vit:60,spd:68,luk:50,main:'int',wp:'g5_raidian_1',cost:3,sk:'极地风暴',skd:'对敌方全体造成 62% 法术伤害并附加寒冷；命中 3 格以上时冻结攻击最高的敌方',ps:'冰原导航',psd:'行军移动力 +1，地图侦察视野 +1 格'},
 herbal:{cls:'mag',sub:'herbal',str:40,int:76,awr:62,tal:64,vit:52,spd:58,luk:50,main:'int',wp:'g3_res_9',cost:2,sk:'群体疗愈',skd:'每名队员最多回复 15% 生命，全空不回血。另有屏障，命中至少 3 格时全队伤害 +15%，持续 2 回合',ps:'药理净化',psd:'施放治疗时，同时净化目标身上的负面状态'},
 minst:{cls:'bar',sub:'minst',str:42,int:70,awr:66,tal:78,vit:54,spd:66,luk:50,main:'tal',wp:'g1_q03',cost:3,sk:'进军曲',skd:'每命中 1 格令全队伤害 +9%（持续 3 回合），并赋予全体屏障；完美检定时推进友方行动',ps:'鼓舞士气',psd:'自身施加的全队伤害增益额外 +5%'},
 cantor:{cls:'bar',sub:'cantor',str:72,int:58,awr:56,tal:78,vit:72,spd:62,luk:50,main:'tal',wp:'g1_r07',cost:3,sk:'燃血诀',skd:'消耗自身 5% 生命。每命中 1 格令全队伤害 +9%，且队员回合开始时持续回复生命，持续 3 回合',ps:'调息',psd:'在场时，队员回合开始时回复 2% 最大生命'},
 mourn:{cls:'bar',sub:'mourn',str:46,int:72,awr:70,tal:76,vit:54,spd:60,luk:50,main:'tal',wp:'g1_m13',cost:3,sk:'遗迹诅咒',skd:'对敌方全体造成 75% 法术伤害并附加虚弱；命中 3 格以上时额外附加脆弱',ps:'趁虚而入',psd:'对处于负面状态的敌方造成的伤害 +15%'},
 trick:{cls:'bar',sub:'trick',str:54,int:64,awr:62,tal:76,vit:56,spd:70,luk:50,main:'tal',wp:'g1_r14',cost:3,sk:'戏法连发',skd:'5 格检定，每命中 1 格对随机敌方造成 48% 法术伤害并随机施加负面状态；完美检定时额外行动 1 次',ps:'重掷',psd:'未命中的检定格有 10% 概率自动重投命中'}};
/* 旧存档和房间保留座位键。座位对应职业，旧形象继续用于资源打包和换肤。 */
const CAST10={
 chen:{id:'char_010_chen',cn:'陈',sub:'slash'},
 hsguma:{id:'char_136_hsguma',cn:'星熊',sub:'guard'},
 typhon:{id:'char_2012_typhon',cn:'提丰',sub:'hunter'},
 fartth:{id:'char_430_fartth',cn:'远牙',sub:'marks'},
 archet:{id:'char_332_archet',cn:'空弦',sub:'volley'},
 snhunt:{id:'char_4211_snhunt',cn:'雪猎',sub:'stalk'},
 kroos2:{id:'char_1021_kroos2',cn:'寒芒克洛丝',sub:'scout'},
 texas:{id:'char_102_texas',cn:'德克萨斯',sub:'rover'},
 mlyss:{id:'char_249_mlyss',cn:'缪尔赛思',sub:'scholar'},
 ifrit:{id:'char_134_ifrit',cn:'伊芙利特',sub:'pyro'},
 mgllan:{id:'char_248_mgllan',cn:'麦哲伦',sub:'astro'},
 cgbird:{id:'char_179_cgbird',cn:'夜莺',sub:'herbal'},
 heidi:{id:'char_4045_heidi',cn:'海蒂',sub:'minst'},
 skadi:{id:'char_1012_skadi2',cn:'浊心斯卡蒂',sub:'cantor'},
 cello:{id:'char_245_cello',cn:'塑心',sub:'mourn'},
 ebnhlz:{id:'char_4046_ebnhlz',cn:'黑键',sub:'trick'},
 cerber:{id:ROAM12,cn:'刻俄柏',sub:'wander'}};
const byRole10=table=>Object.fromEntries(Object.entries(CAST10).map(([k,v])=>[k,table[v.sub]]));
// 仅决定初始形象。CAST10 的房间键、原始形象索引以及学识解锁记录不随推荐人选更换。
const FACE10={
 wander:[ROAM12,'刻俄柏'],
 slash:['char_017_huang','煌'],guard:['char_2014_nian','年'],hunter:['char_2012_typhon','提丰'],
 marks:['char_430_fartth','远牙'],volley:['char_332_archet','空弦'],stalk:['char_4211_snhunt','雪猎'],
 scout:['char_113_cqbw','W'],rover:['char_264_f12yin','山'],scholar:['char_249_mlyss','缪尔赛思'],
 pyro:['char_134_ifrit','伊芙利特'],astro:['char_248_mgllan','麦哲伦'],herbal:['char_108_silent','赫默'],
 minst:['char_1012_skadi2','浊心斯卡蒂'],cantor:['char_2024_chyue','重岳'],
 mourn:['char_4027_heyak','霍尔海雅'],trick:['char_250_phatom','傀影']
};
const OPS=Object.fromEntries(Object.entries(CAST10).map(([k,{sub}])=>{
 const [id,cn]=FACE10[sub];
 return [k,{...JOB10[sub],id,cn}];
}));
const INNATE10={
 wander:{},
 scholar:{st:{decoy:30},on:{start(g,t){t.echo=(t.echo||0)+1}}},hunter:{on:{mod:(g,t,f)=>f.d.elite||f.d.boss?25:0}},
 marks:{on:{hurt(g,t){t.wnd=1},act(g,t){t.wnd=0},mod:(g,t)=>t.wnd?0:18}},volley:{on:{async turn(g,t){const o=g.up().filter(o=>o!==t).sort((a,b)=>a.sp-b.sp||a.m.i-b.m.i)[0];if(o&&g.R()<.35)await g.gsp(o,1)}}},
 stalk:{on:{mod:(g,t,f,c)=>c.sk&&(f.s.chill||f.s.frz||f.s.stun)?35:0}},scout:{on:{async hit(g,t,f,c,d){if(!c.chase&&f.hp>0&&g.R()<.2){await g.hurt(f,d*.5,{by:t,small:1});if(f.hp>0)await g.push(f,f.d.boss?8:20)}}}},
 slash:{st:{allp:10}},guard:{st:{block:30}},pyro:{st:{burn:1}},herbal:{st:{clean:1}},rover:{st:{sneak:1}},astro:{st:{step:1,look:1}},
 minst:{st:{cheerf:5}},cantor:{st:{regen:2}},mourn:{on:{mod:(g,t,f)=>g.badN(f)?15:0}},trick:{st:{flip:10}}};
/* 仅供旧存档解析已选的职业天赋。cls.js 为每档添加一个大类天赋。 */
const TALENTS10={
 wander:[],
 scholar:[[{n:'双重召唤',d:'施放技能时额外召唤 1 具魔像',st:{echo:1}},{n:'秘法屏障',d:'施放技能时赋予我方全体屏障',on:{async skill(g,t){for(const o of g.up())await g.sh(o,7+t.m.lv*2,t)}}}],
  [{n:'治愈符文',d:'魔像追击时，为生命比例最低的友方回复 3% 最大生命',on:{async echo(g,t){const o=g.low();await g.hl(o,g.maxhp(o.m)*.03,t)}}},{n:'魔像强化',d:'魔像造成的伤害 +60%',st:{echop:60}}],
  [{n:'符文扩散',d:'魔像追击升级为命中敌方全体',st:{echoAll:1}},{n:'重构术',d:'每场战斗首次濒死时重构自身，回复 30% 最大生命',on:{die(g,t){return g.once(t,'water')&&(t.hp=Math.round(g.maxhp(t.m)*.30),true)}}}]],
 hunter:[[{n:'静候猎机',d:'完美检定时伤害额外 +20%',st:{allp:20}},{n:'猎手本能',d:'击倒敌方时技力 +1',on:{async kill(g,t){await g.gsp(t,1)}}}],
  [{n:'锐利箭头',d:'所有攻击无视目标 45% 防御',st:{pierce:45}},{n:'捕兽陷阱',d:'战斗开始时，使攻击最高的敌方晕眩 1 回合',on:{async start(g,t){await g.put(g.mad(),'stun',1,t);return 1}}}],
  [{n:'狩猎回馈',d:'以技能击倒敌方时，返还 2 点技力',on:{async kill(g,t,f,c){if(c&&c.sk)await g.gsp(t,2)}}},{n:'双矢齐发',d:'主动攻击命中时有 30% 概率发动追击（45% 伤害）',on:{async hit(g,t,f,c){if(!c.chase&&!c.multi&&g.R()<.30)await g.chase(t,f,.45)}}}]],
 marks:[[{n:'隐蔽射位',d:'闪避率 +12%',st:{dodge:12}},{n:'弹道校准',d:'连续攻击同一目标时，每次伤害递增 +12%（上限 3 层）',on:{mod:(g,t,f)=>t.sgt===f?t.sgn*12:0,act(g,t,c){if(!c.f)return;if(t.sgt===c.f)t.sgn=Math.min(3,t.sgn+1);else{t.sgt=c.f;t.sgn=1}}}}],
  [{n:'穿云箭势',d:'技能伤害 +35%',st:{skp:35}},{n:'掩护推进',d:'速度 +5；战斗开始时推进我方全体行动',st:{spd:5},on:{async start(g,t){for(const o of g.up())await g.push(o,-18);return 1}}}],
  [{n:'连续狙击',d:'主动攻击击倒敌方后，立即额外行动 1 次（每回合限 1 次）',on:{kill(g,t,f,c){if(c&&!t.down)g.again(t)}}},{n:'破甲弹',d:'主动攻击命中时附加破甲 1 回合',on:{async hit(g,t,f,c){if(!c.chase&&!c.multi)await g.put(f,'sun',1,t)}}}]],
 volley:[[{n:'铁弦',d:'战斗开始时获得 14 点屏障；屏障首次破裂时技力 +2',st:{armor:14},on:{async hurt(g,t,f,d,abs){if(abs>0&&t.sh<=0&&g.once(t,'istr'))await g.gsp(t,2)}}},{n:'弹射追击',d:'主动攻击击倒敌方时，向另一名随机敌方弹射追击（60% 伤害）',on:{async kill(g,t,f,c){const l=g.live();if(c&&l.length)await g.chase(t,g.pick(l),.6)}}}],
  [{n:'疾风速射',d:'速度 +7，追击伤害 +30%',st:{spd:7,chp:30}},{n:'火力支援',d:'施放技能后，其余队友技力 +1',on:{async skill(g,t){for(const o of g.up())if(o!==t)await g.gsp(o,1)}}}],
  [{n:'快速装填',d:'技能技力消耗 -1',st:{skc:1}},{n:'散射箭',d:'普通单体攻击命中时，对震荡范围内其余敌方造成 18% 溅射伤害',on:{async hit(g,t,f,c,d){if(!c.chase&&!c.multi&&!c.wide&&!c.sk)for(const o of g.live())if(o!==f)await g.hurt(o,d*.18,{by:t,small:1})}}}]],
 stalk:[[{n:'雪原追踪',d:'速度 +5；对寒冷、冻结目标伤害 +15%',st:{spd:5},on:{mod:(g,t,f)=>f.s.chill||f.s.frz?15:0}},{n:'猎物印记',d:'每击倒 1 名敌方，本场战斗攻击力 +2（上限 5 层）',on:{kill(g,t){if((t.hk||0)<5){t.hk=(t.hk||0)+1;t.aup=(t.aup||0)+2}}}}],
  [{n:'伏兽突袭',d:'普通攻击后有 30% 概率唤出猎兽追击（40% 伤害并附加寒冷）',on:{async act(g,t,c){const f=c.f&&c.f.hp>0?c.f:g.live()[0];if(c.sk||!f||!c.n||g.R()>=.3)return;await g.ev('beast',{t,f});await g.hurt(f,g.atk(t.m)*.4,{by:t,small:1});if(f.hp>0)await g.put(f,'chill',2,t)}}},{n:'寒铁弩矢',d:'主动攻击命中时有 30% 概率附加寒冷 2 回合',on:{async hit(g,t,f,c){if(!c.chase&&!c.multi&&g.R()<.3)await g.put(f,'chill',2,t)}}}],
  [{n:'追猎回馈',d:'技能触发完美检定时，返还 2 点技力',on:{async skill(g,t,q){if(q.all)await g.gsp(t,2)}}},{n:'猎手耐心',d:'对冻结、晕眩目标造成的伤害 +30%',on:{mod:(g,t,f)=>f.s.frz||f.s.stun?30:0}}]],
 scout:[[{n:'潜行',d:'战斗开始后前 2 回合闪避率 +30%',on:{start(g,t){t.eva=2}}},{n:'弱点洞察',d:'对脆弱、破甲、虚弱目标造成的伤害 +18%',on:{mod:(g,t,f)=>f.s.vul||f.s.sun||f.s.weak?18:0}}],
  [{n:'急弦追击',d:'追击伤害 +45%',st:{chp:45}},{n:'战术反制',d:'成功闪避攻击时，立即对攻击者发动反击（70% 伤害）',on:{async dodge(g,t,f){if(f&&f.hp>0)await g.chase(t,f,.7)}}}],
  [{n:'致命一击',d:'攻击命中后，直接处决生命低于 10% 的非首领敌方',st:{exec:10}},{n:'连射回馈',d:'每回合首次触发追击后，技力 +1',on:{async hit(g,t,f,c){if(c.chase&&t.ckr!==g.B.round){t.ckr=g.B.round;await g.gsp(t,1)}}}}]],
 slash:[[{n:'重劈',d:'技能伤害 +12%',st:{skp:12}},{n:'格挡',d:'受击时有 30% 概率触发格挡，使本次承受伤害减半',st:{parry:30}}],
  [{n:'锯齿刃',d:'每次主动出招首次命中时附加 1 层流血',on:{async hit(g,t,f,c){if(!c.chase&&t.redCast!==t.cst){t.redCast=t.cst;await g.put(f,'bleed',1,t)}}}},{n:'振臂高呼',d:'在场时，我方全体造成的伤害 +12%',st:{aura:12}}],
  [{n:'乘势追斩',d:'单体招式完美检定时额外发动 1 次追击（35% 伤害）',on:{async hit(g,t,f,c){if(c.all&&!c.chase&&c.mv?.t==='one')await g.chase(t,f,.35)}}},{n:'背水一战',d:'自身生命低于 50% 时，造成的伤害 +25%',on:{mod:(g,t)=>g.hpr(t)<.5?25:0}}]],
 guard:[[{n:'荆棘甲',d:'受击时对攻击者反弹物理伤害（受自身防御加成）',on:{async hurt(g,t,f){if(f&&f.foe&&f.hp>0)await g.back(t,f,6+g.st(t.m,'def')*1.5)}}},{n:'铁骨',d:'最大生命值 +16',st:{hp:16}}],
  [{n:'坚守防线',d:'援护友方承受单体攻击的概率提升至 60%',st:{block:30}},{n:'威慑',d:'施放技能时使敌方全体虚弱 2 回合',on:{async skill(g,t){for(const f of g.live())await g.put(f,'weak',2,t)}}}],
  [{n:'铸甲',d:'回合开始时获得 3 + 等级 × 0.75 的屏障',on:{async turn(g,t){await g.sh(t,3+t.m.lv*.75,t)}}},{n:'以盾为刃',d:'持有屏障期间，造成的伤害 +25%',on:{mod:(g,t)=>t.sh>0?25:0}}]],
 pyro:[[{n:'火种',d:'每次施加灼燃时额外附加 1 层',st:{burn:1}},{n:'灼热压制',d:'处于灼燃状态的敌方攻击力 -20%',st:{hot:20}}],
  [{n:'火势蔓延',d:'灼燃状态的敌方倒下时，将其灼燃层数转移至其余敌方',st:{spread:1}},{n:'狂热',d:'法术伤害 +18%',st:{art:18}}],
  [{n:'焚烧',d:'技能伤害 +25%',st:{skp:25}},{n:'余烬回收',d:'回合开始时，场上每有 1 名灼燃敌方，便有 35% 概率使自身技力 +1',on:{async turn(g,t){for(const f of g.live())if(f.s.burn>0&&g.R()<.35)await g.gsp(t,1)}}}]],
 herbal:[[{n:'治疗强化',d:'治疗效果 +30%',st:{heal:30}},{n:'护身草药',d:'战斗开始时赋予我方全体屏障',on:{async start(g,t){for(const o of g.up())await g.sh(o,8+t.m.lv*2,t);return 1}}}],
  [{n:'安神香',d:'施放技能时我方全体理智 +1',on:{skill(g,t){for(const o of g.up())g.san(o.m,1)}}},{n:'辛辣药粉',d:'施放技能时对敌方全体造成 60% 法术伤害',on:{async skill(g,t){for(const f of g.live())await g.hurt(f,g.atk(t.m)*.6,{by:t,small:1})}}}],
  [{n:'紧急救护',d:'每场战斗限 1 次，友方濒死时立即将其复苏并回复 30% 最大生命',st:{save:1}},{n:'草药敷贴',d:'每次行动后，为生命比例最低的友方回复 3% 最大生命',on:{async act(g,t){const o=g.low();if(g.hpr(o)<1)await g.hl(o,g.maxhp(o.m)*.03,t)}}}]],
 rover:[[{n:'先发制人',d:'首回合造成的伤害 +45%',on:{mod:g=>g.B.round===1?45:0}},{n:'撕裂',d:'技能命中时附加 2 层流血',on:{async hit(g,t,f,c){if(c.sk)await g.put(f,'bleed',2,t)}}}],
  [{n:'迅捷连斩',d:'主动攻击命中时有 35% 概率发动追击（45% 伤害）',on:{async hit(g,t,f,c){if(!c.chase&&!c.multi&&g.R()<.35)await g.chase(t,f,.45)}}},{n:'轻车熟路',d:'全队行军移动力 +1',st:{stepAll:1}}],
  [{n:'乘胜追击',d:'技能命中 3 格以上时，返还 1 点技力',on:{async skill(g,t,q){if(q.k>=3)await g.gsp(t,1)}}},{n:'疾影残像',d:'闪避率 +14%',st:{dodge:14}}]],
 astro:[[{n:'霜冻增幅',d:'对寒冷、冻结目标造成的伤害 +30%',on:{mod:(g,t,f)=>f.s.chill||f.s.frz?30:0}},{n:'蓄能',d:'初始技力 +1，技力上限 +1',st:{sp:1,spm:1}}],
  [{n:'星光折射',d:'战斗开始时使敌方全体脆弱 2 回合',on:{async start(g,t){for(const f of g.live())await g.put(f,'vul',2,t);return 1}}},{n:'观测补给',d:'战斗胜利时有 30% 概率获得 1 个外勤急救包',on:{win(g,t){if(g.R()<.3)g.add(t.m,'med')}}}],
  [{n:'流星追击',d:'每次行动后，流星对随机敌方追加 25% 法术伤害',on:{async act(g,t){const l=g.live();if(l.length)await g.hurt(g.pick(l),g.atk(t.m)*.25,{by:t,small:1})}}},{n:'极寒凝结',d:'普通攻击命中处于寒冷状态的敌方时，必定使其冻结',on:{async hit(g,t,f,c){if(f.s.chill>0&&!f.s.frz&&!c.sk)await g.put(f,'frz',1,t)}}}]],
 minst:[[{n:'守护之歌',d:'技能赋予的屏障量 +50%，增益持续时间 +1 回合',st:{skl:1}},{n:'抚慰小调',d:'每次施加全队增伤时，为生命比例最低的友方回复 4% 最大生命',on:{async cheer(g,t){const o=g.low();if(g.hpr(o)<1)await g.hl(o,g.maxhp(o.m)*.04,t)}}}],
  [{n:'渐强',d:'友方触发完美检定时，全队伤害 +5%，持续 2 回合',on:{async mate(g,t){await g.inspire(t,5,2,1)}}},{n:'合唱',d:'场上每有 1 名存活友方，自身造成的伤害 +12%',on:{mod:g=>(g.up().length-1)*12}}],
  [{n:'急行曲',d:'技能命中 4 格以上时，令攻击最高的友方立即获得行动回合',on:{async skill(g,t,q){if(q.k>=4){const o=g.up().filter(o=>o!==t).sort((a,b)=>g.atk(b.m)-g.atk(a.m))[0];if(o)await g.push(o,-200)}}}},{n:'续命歌',d:'每场战斗限 1 次，友方濒死时立即将其复苏并回复 30% 最大生命',st:{save:1}}]],
 cantor:[[{n:'控息',d:'技能生命消耗降至 2%，且自身额外获得双倍增伤加成',st:{tideh:1}},{n:'铁布衫',d:'最大生命 +12，攻击 +2',st:{hp:12,atk:2}}],
  [{n:'生生不息',d:'技能持续时间 +1 回合，持续生命回复量 +50%',st:{skl:1,tidew:50}},{n:'震退',d:'主动攻击命中敌方时，推迟其行动顺序',on:{async hit(g,t,f,c){if(!c.chase)await g.push(f,f.d.boss?8:16)}}}],
  [{n:'传功',d:'回合开始时，令技力最低的队友技力 +1',on:{async turn(g,t){const o=g.up().filter(o=>o!==t).sort((a,b)=>a.sp-b.sp)[0];if(o)await g.gsp(o,1)}}},{n:'绝境斗志',d:'自身生命低于 50% 时，技能提供的全队伤害增益提高 50%',st:{ebb:1}}]],
 mourn:[[{n:'持久诅咒',d:'施加的负面状态持续时间 +1 回合',st:{dur:1}},{n:'咒力强化',d:'技能伤害 +25%',st:{skp:25}}],
  [{n:'弱点分析',d:'目标每携带 1 种负面状态，自身对其造成的伤害 +8%',on:{mod:(g,t,f)=>g.badN(f)*8}},{n:'眩晕机关',d:'主动攻击命中携带 2 种以上负面状态的敌方时，有 25% 概率使其晕眩 1 回合',on:{async hit(g,t,f,c){if(!c.chase&&g.badN(f)>=2&&g.R()<.25)await g.put(f,'stun',1,t)}}}],
  [{n:'诅咒扩散',d:'敌方倒下时，将其携带的减益状态扩散至其余敌方',on:{async fall(g,t,f){for(const k of ['weak','vul','sun','chill'])if(f.s[k]>0)for(const o of g.live())await g.put(o,k,1,t)}}},{n:'余震',d:'技能命中 3 格以上时，对敌方全体追加 28% 法术伤害',on:{async skill(g,t,q){if(q.k>=3)for(const f of g.live())await g.hurt(f,g.atk(t.m)*.28,{by:t,small:1})}}}]],
 trick:[[{n:'烟幕',d:'战斗开始后前 2 回合闪避率 +30%',on:{start(g,t){t.eva=2}}},{n:'顺手牵羊',d:'战斗胜利时有 40% 概率额外搜获 1 件战术补给',on:{win(g,t){if(g.R()<.4)g.add(t.m,g.item())}}}],
  [{n:'幸运骰子',d:'每有 1 个检定格重投命中，本次伤害 +15%',st:{flipd:15}},{n:'捉弄',d:'每次行动后有 30% 概率对随机敌方施加虚弱、脆弱或寒冷（2 回合）',on:{async act(g,t){const l=g.live();if(l.length&&g.R()<.3)await g.put(g.pick(l),g.pick(['weak','vul','chill']),2,t)}}}],
  [{n:'即兴加演',d:'技能仅需命中 4 格即可触发额外行动',st:{impro:1}},{n:'借力反击',d:'成功闪避攻击时，立即对攻击者发动反击（55% 伤害）',on:{async dodge(g,t,f){if(f.hp>0)await g.chase(t,f,.55)}}}]]};
const OPT=byRole10(INNATE10),TAL=byRole10(TALENTS10);
/* 敌人。hit 是每格亮起的概率 */
const FOES={
 slime:{id:'enemy_1007_slime',cn:'源石虫',hp:22,atk:9,def:0,hit:62,spd:7,xp:2},
 snslime:{id:'enemy_1067_snslime',cn:'冰爆源石虫',hp:20,atk:8,def:0,hit:60,spd:6,xp:2,boom:6,tip:'被击倒时自爆，对我方全体造成伤害'},
 gopro:{id:'enemy_1000_gopro_2',cn:'猎狗pro',hp:22,atk:11,def:0,hit:66,spd:16,xp:2,tip:'极高速度，常抢先行动'},
 xdsnow:{id:'enemy_10138_xdsnow',cn:'雪孩子',hp:34,atk:10,def:1,hit:62,spd:9,xp:3,chill:1,tip:'完美检定时附加寒冷'},
 xdpeng:{id:'enemy_10141_xdpeng_2',cn:'拥霜羽兽',hp:52,atk:15,def:2,hit:64,spd:10,xp:4},
 frostd:{id:'enemy_1042_frostd',cn:'寒霜',hp:39,atk:12,def:1,hit:70,spd:13,xp:4,drain:1,fly:1,tip:'攻击命中时削减目标 1 点技力'},
 icebrk:{id:'enemy_1069_icebrk_2',cn:'雪怪小队破冰者',hp:65,atk:19,def:3,hit:62,spd:8,xp:5},
 smsha:{id:'enemy_2050_smsha',cn:'陷落雪祀',hp:57,atk:17,def:1,hit:66,spd:11,xp:5,wide:1,tip:'施放群体法术攻击我方全体'},
 smgia:{id:'enemy_2052_smgia',cn:'纠缠藤蔓',hp:128,atk:21,def:2,hit:66,spd:7,xp:9,elite:1,chill:1,tip:'完美检定时束缚并减缓目标'},
 smgrd:{id:'enemy_2048_smgrd',cn:'“邪魔的利刃”',hp:137,atk:26,def:4,hit:68,spd:12,xp:10,elite:1},
 xdelk:{id:'enemy_10144_xdelk_2',cn:'乌顶巨角卢鲁',hp:162,atk:24,def:5,hit:64,spd:9,xp:10,elite:1,charge:1,tip:'蓄力后发动全体猛击，建议开启戒备'},
 deer:{id:'enemy_2054_smdeer',cn:'“萨米的意志”',hp:578,atk:29,def:5,hit:68,spd:10,xp:0,boss:1,charge:1,tip:'蓄力后发动全体毁灭打击，建议开启戒备'}};
/* 各国的敌人：a 弱 b 中 c 强 e 精英。荒野跟着最近的国家走 */
Object.assign(FOES,{
 bslime:{id:'enemy_1021_bslime',cn:'高能源石虫',hp:24,atk:9,def:0,hit:60,spd:6,xp:2,boom:6,tip:'被击倒时自爆，对我方全体造成伤害'},
 mhslim:{id:'enemy_1305_mhslim',cn:'灼热源石虫',hp:26,atk:10,def:0,hit:62,spd:8,xp:2},
 duhond:{id:'enemy_1165_duhond',cn:'深池侦察犬',hp:24,atk:11,def:0,hit:66,spd:16,xp:2,tip:'极高速度，常抢先行动'},
 lysyta:{id:'enemy_1251_lysyta',cn:'Dor-1号失败品',hp:28,atk:10,def:0,hit:60,spd:9,xp:2},
 sfji:{id:'enemy_1207_sfji',cn:'沉沙',hp:44,atk:14,def:1,hit:64,spd:10,xp:3},
 sfden:{id:'enemy_1209_sfden',cn:'清明',hp:38,atk:12,def:1,hit:66,spd:11,xp:4,wide:1,tip:'施放群体攻击波及我方全体'},
 ymkilr:{id:'enemy_1299_ymkilr',cn:'山海众头目',hp:62,atk:18,def:2,hit:66,spd:13,xp:5},
 agent:{id:'enemy_1046_agent',cn:'步兵',hp:44,atk:13,def:2,hit:62,spd:9,xp:3},
 emppnt:{id:'enemy_1112_emppnt',cn:'帝国炮火先兆者',hp:36,atk:13,def:0,hit:62,spd:7,xp:4,wide:1,far:1,tip:'炮火轰炸波及我方全体'},
 zomsbr:{id:'enemy_1043_zomsbr',cn:'宿主士兵',hp:66,atk:17,def:0,hit:62,spd:10,xp:5},
 mlasrt:{id:'enemy_1183_mlasrt',cn:'无胄盟清扫小队',hp:52,atk:19,def:1,hit:70,spd:14,xp:5,far:1},
 dusbr:{id:'enemy_1166_dusbr',cn:'深池侦察兵',hp:42,atk:14,def:1,hit:64,spd:12,xp:3},
 dumage:{id:'enemy_1168_dumage',cn:'深池暗影术师',hp:48,atk:19,def:0,hit:66,spd:9,xp:5,far:1},
 dushld:{id:'enemy_1170_dushld',cn:'深池重甲卫士',hp:84,atk:15,def:5,hit:62,spd:6,xp:5},
 sgkill:{id:'enemy_1283_sgkill',cn:'家族灭迹人',hp:50,atk:19,def:1,hit:70,spd:16,xp:5},
 demon:{id:'enemy_1010_demon',cn:'萨卡兹大剑手',hp:64,atk:20,def:1,hit:62,spd:9,xp:5},
 dlancer:{id:'enemy_1072_dlancer',cn:'萨卡兹穿刺手',hp:52,atk:19,def:2,hit:66,spd:12,xp:5},
 liprr:{id:'enemy_1116_liprr_2',cn:'老练囚犯',hp:46,atk:14,def:1,hit:62,spd:10,xp:3},
 dssbr:{id:'enemy_1148_dssbr',cn:'底海滑动者',hp:44,atk:13,def:1,hit:64,spd:12,xp:3,drain:1,tip:'攻击命中时削减目标 1 点技力'},
 dsubrl:{id:'enemy_1234_dsubrl',cn:'深溟巢涌者',hp:64,atk:17,def:1,hit:64,spd:8,xp:5},
 mncrer:{id:'enemy_10156_mncrer',cn:'新手祭司学徒',hp:36,atk:13,def:0,hit:64,spd:9,xp:3,far:1},
 hlbird:{id:'enemy_10083_hlbird',cn:'“萨科塔之翼”',hp:36,atk:14,def:0,hit:66,spd:14,xp:3,fly:1,far:1},
 hvyslr:{id:'enemy_1160_hvyslr',cn:'码头水手',hp:50,atk:13,def:2,hit:62,spd:8,xp:3},
 divman:{id:'enemy_1158_divman',cn:'潜水员',hp:56,atk:18,def:1,hit:66,spd:12,xp:5},
 rkmbst:{id:'enemy_10127_rkmbst_2',cn:'异质裂兽·α',hp:66,atk:18,def:2,hit:64,spd:13,xp:5},
 skulsr:{id:'enemy_1500_skulsr',cn:'碎骨',hp:142,atk:23,def:3,hit:64,spd:10,xp:10,elite:1,wide:1,far:1,tip:'榴弹轰击波及我方全体'},
 crowns:{id:'enemy_1502_crowns',cn:'弑君者',hp:124,atk:26,def:2,hit:72,spd:18,xp:10,elite:1,tip:'极高速度，常抢先行动'},
 dekght:{id:'enemy_1513_dekght',cn:'腐败骑士',hp:158,atk:24,def:4,hit:66,spd:11,xp:10,elite:1,charge:1,tip:'蓄力后发动全体冲锋，建议开启戒备'},
 duphlx:{id:'enemy_1169_duphlx_2',cn:'深池方阵指挥官',hp:150,atk:23,def:5,hit:66,spd:9,xp:10,elite:1},
 wolf:{id:'enemy_1535_wlfmster',cn:'扎罗，“狼之主”',hp:156,atk:26,def:3,hit:70,spd:14,xp:11,elite:1,drain:1,tip:'攻击命中时削减目标 1 点技力'},
 demonk:{id:'enemy_1501_demonk',cn:'萨卡兹百夫长',hp:154,atk:25,def:4,hit:66,spd:9,xp:10,elite:1,charge:1,tip:'蓄力后发动全体猛击，建议开启戒备'},
 mdgint:{id:'enemy_1092_mdgint',cn:'泥岩巨像',hp:172,atk:22,def:6,hit:60,spd:5,xp:10,elite:1},
 lypa:{id:'enemy_1254_lypa_2',cn:'测试用动力装甲',hp:150,atk:24,def:5,hit:66,spd:9,xp:10,elite:1,charge:1,tip:'蓄力后发动全体冲撞，建议开启戒备'},
 lily:{id:'enemy_1521_dslily',cn:'盐风主教昆图斯',hp:164,atk:19,def:3,hit:66,spd:8,xp:11,elite:1,wide:1,far:1,big:.4,tip:'施放群体法术波及我方全体'},
 horse:{id:'enemy_10159_mntrjn',cn:'伊利昂的木驮兽',hp:176,atk:21,def:5,hit:62,spd:6,xp:10,elite:1,charge:1,tip:'蓄力后发动全体冲撞，建议开启戒备'},
 lslime:{id:'enemy_1050_lslime',cn:'“庞贝”',hp:160,atk:20,def:3,hit:66,spd:7,xp:10,elite:1,wide:1,far:1,tip:'喷发熔岩波及我方全体'}});
const POOL={
 sami:{a:['slime','snslime','gopro'],b:['xdsnow','frostd','xdpeng'],c:['icebrk','smsha'],e:['smgia','xdelk','smgrd']},
 kjerag:{a:['snslime','gopro'],b:['xdsnow','xdpeng'],c:['icebrk'],e:['xdelk']},
 ursus:{a:['gopro','slime'],b:['agent','emppnt'],c:['zomsbr','icebrk'],e:['crowns','skulsr']},
 yan:{a:['slime','bslime'],b:['sfji','sfden'],c:['ymkilr'],e:['skulsr','mdgint']},
 higashi:{a:['slime','gopro'],b:['sfden','sfji'],c:['ymkilr'],e:['crowns']},
 kazimierz:{a:['gopro','slime'],b:['liprr','sfji'],c:['mlasrt'],e:['dekght']},
 victoria:{a:['duhond'],b:['dusbr','hvyslr'],c:['dumage','dushld'],e:['duphlx']},
 leithanien:{a:['slime','gopro'],b:['sfden','hlbird'],c:['dumage','rkmbst'],e:['dekght','mdgint']},
 siracusa:{a:['gopro','duhond'],b:['liprr','hvyslr'],c:['sgkill'],e:['wolf']},
 columbia:{a:['lysyta','gopro'],b:['liprr','lysyta'],c:['rkmbst','zomsbr'],e:['lypa']},
 bolivar:{a:['bslime','slime'],b:['hvyslr','liprr'],c:['divman'],e:['skulsr']},
 siesta:{a:['mhslim','bslime'],b:['hvyslr','divman'],c:['divman','rkmbst'],e:['lslime']},
 sargon:{a:['mhslim','bslime'],b:['lysyta','liprr'],c:['rkmbst','dlancer'],e:['mdgint','lslime']},
 minos:{a:['slime','mhslim'],b:['mncrer'],c:['rkmbst'],e:['horse']},
 rim:{a:['bslime','slime'],b:['lysyta','liprr'],c:['rkmbst'],e:['mdgint','lypa']},
 laterano:{a:['slime','gopro'],b:['hlbird'],c:['rkmbst','dlancer'],e:['lypa']},
 iberia:{a:['duhond','slime'],b:['dssbr'],c:['dsubrl'],e:['lily']},
 kazdel:{a:['gopro','bslime'],b:['agent','emppnt'],c:['demon','dlancer'],e:['demonk']}};
/* 法术攻击 a、法抗 res、会的招：heal 治疗、buff 鼓舞、guard 举盾、burn / bleed 附加状态、hunt 专挑血少的打 */
for(const [k,o] of Object.entries({slime:{},xdsnow:{a:1},frostd:{a:1,res:3},smsha:{a:1,res:4},smgia:{res:3,bleed:2},smgrd:{bleed:2},deer:{res:3},mhslim:{burn:2},lysyta:{res:2},sfji:{guard:1},sfden:{a:1,res:2},ymkilr:{bleed:2},agent:{guard:1},emppnt:{burn:2},zomsbr:{bleed:2},mlasrt:{hunt:1},dumage:{a:1,res:5,burn:2},dushld:{guard:1},sgkill:{hunt:1,bleed:2},demon:{heavy:1},dlancer:{bleed:2},dssbr:{a:1},dsubrl:{res:3},mncrer:{a:1,heal:1,res:3},hlbird:{a:1,res:3},hvyslr:{guard:1},rkmbst:{bleed:2},icebrk:{heavy:1},skulsr:{burn:2},crowns:{bleed:3,hunt:1},dekght:{res:3},duphlx:{buff:1,guard:1},wolf:{bleed:2},demonk:{buff:1},mdgint:{res:7,heavy:1},lypa:{guard:1,res:2},lily:{a:1,res:6,heal:1},horse:{guard:1},lslime:{burn:3,a:1,res:4},xdelk:{guard:1}}))Object.assign(FOES[k],o);
/* ---------- 武器：每种武器用一项属性判定，有自己的招式 ----------
   s 几格，t 打谁（one 一个 / two 两个 / all 全体 / multi 每格一下打同一个 / rnd 每格一下随机 / ally 一名队友 / team 全队），p 倍率，e 打中就有的效果，a 全亮才有的效果 */
const KIND={
 blade:{cn:'刀剑',at:'str',mv:[{n:'劈砍',s:3,t:'one',p:1,a:{bleed:2}},{n:'旋斩',s:3,t:'all',p:.56,a:{bleed:1}},{n:'居合',q:3,s:5,t:'one',p:1.62,a:{bleed:3}}]},
 heavy:{cn:'重锤',at:'str',mv:[{n:'重击',s:3,t:'one',p:1.12,a:{stun:1}},{n:'震地',s:4,t:'all',p:.66,a:{sun:2,push:30}},{n:'蓄力猛击',q:3,s:4,t:'one',p:1.5,e:{sun:2},a:{stun:1}}]},
 lance:{cn:'长枪',at:'str',mv:[{n:'突刺',s:3,t:'one',p:1.02,pi:50,a:{push:36}},{n:'贯穿',s:3,t:'two',p:.76,pi:25,a:{bleed:2}},{n:'横扫千军',q:3,s:4,t:'all',p:.72,pi:30,a:{push:24}}]},
 rapier:{cn:'细剑',at:'spd',mv:[{n:'刺击',s:2,t:'one',p:.92,a:{chase:.4}},{n:'连刺',s:4,t:'multi',p:.31,a:{bleed:2}},{n:'剑刃乱舞',q:3,s:6,t:'rnd',p:.3,a:{vul:1}}]},
 shield:{cn:'盾',at:'vit',mv:[{n:'盾击',s:3,t:'one',p:.88,me:{sh:4},a:{stun:1}},{n:'嘲讽固守',s:2,t:'self',p:0,me:{sh:6,taunt:1},a:{weakAll:1},d:'嘲讽全体敌方 1 回合，并根据命中格数获得屏障'},{n:'冲阵',q:3,s:3,t:'all',p:.6,me:{sh:3},a:{push:34}}]},
 bow:{cn:'弓弩',at:'awr',mv:[{n:'射击',s:3,t:'one',p:1,a:{vul:2}},{n:'精准狙击',s:4,t:'one',p:1.42,a:{bleed:2}},{n:'箭雨',q:3,s:4,t:'all',p:.68,a:{vul:1}}]},
 gun:{cn:'铳',at:'awr',mv:[{n:'点射',s:4,t:'multi',p:.33,a:{vul:2}},{n:'火力扫射',s:5,t:'rnd',p:.31,a:{weak:1}},{n:'贯通射击',q:3,s:3,t:'two',p:.92,pi:60,a:{sun:2}}]},
 staff:{cn:'火杖',at:'int',ar:1,mv:[{n:'炎弹术式',s:3,t:'one',p:.98,e:{burn:1},a:{burn:2}},{n:'爆燃',s:3,t:'all',p:.55,a:{burn:2}},{n:'焚尽',q:3,s:4,t:'one',p:1.34,e:{burn:2},a:{burn:4}}]},
 ice:{cn:'寒冰',at:'int',ar:1,mv:[{n:'寒锋',s:3,t:'one',p:.94,a:{frz:1}},{n:'霜环',s:3,t:'all',p:.52,a:{chill:2}},{n:'凛冬封冻',q:3,s:4,t:'two',p:.8,e:{chill:2},a:{frz:1}}]},
 drone:{cn:'无人机',at:'int',ar:1,mv:[{n:'激光引导',s:3,t:'one',p:.96,a:{vul:2}},{n:'交替扫射',s:4,t:'rnd',p:.36,a:{chill:2}},{n:'饱和照射',q:3,s:4,t:'all',p:.62,a:{chill:2}}]},
 tide:{cn:'水法',at:'int',ar:1,mv:[{n:'水弹',s:3,t:'one',p:.96,a:{push:32}},{n:'沧浪漫卷',s:3,t:'all',p:.54,a:{weak:1}},{n:'凝水成盾',q:3,s:3,t:'team',p:0,shd:3,d:'赋予我方全体屏障，屏障量随命中格数提升',a:{san:1}}]},
 bell:{cn:'灵铃',at:'int',ar:1,mv:[{n:'辉光弹',s:3,t:'one',p:.86,a:{weak:2}},{n:'祈福疗愈',s:3,t:'ally',p:0,hl:.58,d:'治疗单名友方，最多回复其 18% 最大生命，全空不回血',a:{sh:6}},{n:'圣辉普照',q:3,s:3,t:'all',p:.5,hme:.14,a:{weak:1}}]},
 horn:{cn:'号鼓',at:'tal',ar:1,mv:[{n:'震音冲击',s:3,t:'one',p:.94,a:{weak:2}},{n:'战歌鼓舞',s:3,t:'team',p:0,up:10,d:'每命中 1 格令我方全体伤害 +10%，持续 2 回合',a:{san:1,rush:26}},{n:'冲锋号角',q:3,s:3,t:'team',p:0,up:7,rsh:12,d:'提升全队伤害并推进全队行动，幅度随命中格数提升',a:{san:1}}]},
 score:{cn:'琴曲',at:'tal',ar:1,mv:[{n:'断弦杀音',s:3,t:'one',p:.96,a:{vul:2}},{n:'安魂曲',s:3,t:'all',p:.52,a:{weak:2}},{n:'恸哭悲鸣',q:3,s:4,t:'all',p:.68,e:{weak:1},a:{vul:2}}]},
 song:{cn:'歌声',at:'tal',ar:1,mv:[{n:'深海低吟',s:3,t:'one',p:.92,hme:.12,a:{weak:1}},{n:'圣咏合唱',s:3,t:'team',p:0,hlt:.24,d:'按命中格数治疗全队，每人至多回复 9% 最大生命',a:{san:1}},{n:'怒海潮声',q:3,s:4,t:'all',p:.6,hme:.10,a:{push:26}}]},
 card:{cn:'戏法',at:'tal',ar:1,mv:[{n:'疾风飞牌',s:4,t:'rnd',p:.36,a:{vul:1}},{n:'幻影障目',s:3,t:'one',p:.82,me:{eva:1},a:{stun:1}},{n:'满堂喝彩',q:3,s:6,t:'rnd',p:.33,a:{weak:2}}]}};
/* ---------- 武器和藏品：名字和图来自集成战略的藏品，效果是这个小游戏自己的 ---------- */
const GEAR_={},gk=id=>'g'+id.replace('/','_');
const W_=(ic,n,r,kd,dmg,d='',st,on,x)=>{GEAR_[gk(ic)]={ic,n,r,k:'w',kd,dmg,d,st:st||{},on:on||{},...x}},R_=(ic,n,r,d,st,on,x)=>{GEAR_[gk(ic)]={ic,n,r,k:'r',d,st:st||{},on:on||{},...x}};
W_('1/c01','乌萨斯弯刀',1,'blade',12);
W_('3/explore_4','乌萨斯断刃',2,'blade',15,'攻击命中时附加 1 层流血',null,null,{e:{bleed:1}});
W_('4/fight_20','无惧之刃',3,'blade',20,'防御 +3，最大生命 +8',{def:3,hp:8});
W_('1/c07','乌萨斯弯刀（重铸）',4,'blade',25,'攻击命中时附加 2 层流血',null,null,{e:{bleed:2}});
W_('4/fight_29','死仇葬送者',4,'blade',24,'攻击命中附加 3 层灼燃；击倒敌方时技力 +1',null,{async kill(g,t){await g.gsp(t,1)}},{e:{burn:3}});
W_('1/r35','锈蚀的铁锤',1,'heavy',14,'速度 -6',{spd:-6});
W_('1/m04','“剑锤”',3,'heavy',25,'速度 -8，最大生命 +10',{spd:-8,hp:10});
W_('5/legacy_153','Blaze的电锯',4,'heavy',27,'完美检定时，对目标连续追加 2 次斩击（各 30% 伤害）',null,{async hit(g,t,f,c){if(c.all&&!c.chase&&!c.saw){c.saw=1;await g.chase(t,f,.3);if(f.hp>0)await g.chase(t,f,.3)}}});
W_('5/legacy_157','登天斧',3,'heavy',19,'伤害 +60%，每场战斗胜利后衰减 4%（上限 15 次）',{pct:60},{win(g,t){g.grow(t.m,'g5_legacy_157',15)}},{gr:{pct:-4},max:15});
W_('1/a24','赶车夫的长鞭',2,'lance',15,'速度 +5；攻击命中附加 1 层流血',{spd:5},null,{e:{bleed:1}});
W_('1/a16','老近卫军之锋',3,'lance',21,'对持有屏障的敌方造成的伤害 +50%',null,{mod:(g,t,f)=>f.sh>0?50:0});
W_('4/res_15','雕词錾刀',2,'rapier',14,'完美检定时使目标破甲 2 回合',null,{async cast(g,t,q,c){if(q.all&&c.f)await g.put(c.f,'sun',2,t)}});
W_('1/m05','“断剑”',1,'rapier',12);
W_('1/a15','贵族刺剑',2,'rapier',15,'闪避率 +8%',{dodge:8});
W_('1/m10','“刀舞”',3,'rapier',19,'追击伤害 +40%',{chp:40});
W_('5/explore_7','子武剑',4,'rapier',23,'击倒敌方后立即额外行动 1 次（每回合限 1 次）',null,{kill(g,t){if(t.again!==g.B.round){t.again=g.B.round;t.extra=1;return 1}}});
W_('6/fight_24','特种作战防暴盾',1,'shield',12,'防御 +2',{def:2});
W_('3/fight_13','鳞皮壳盾',2,'shield',15,'防御 +3，法抗 +3',{def:3,res:3});
W_('5/fight_6','镜中境',3,'shield',18,'防御 +4；每场战斗首次受击减伤 90%',{def:4,first:90});
W_('3/fight_21','湖中神盾',4,'shield',22,'防御 +5；根据当前屏障量提升伤害（上限 +60%）',{def:5},{mod:(g,t)=>Math.min(60,t.sh*2)});
W_('5/fight_11','玩具弹弓',1,'bow',12);
W_('5/blockg_5','鸣镝吹筒',2,'bow',15,'完美检定时使目标虚弱 2 回合',null,{async cast(g,t,q,c){if(q.all&&c.f)await g.put(c.f,'weak',2,t)}});
W_('3/fight_30','藤蔓炮手',3,'bow',20,'单体攻击命中后，对场内其余敌方造成 30% 溅射伤害',null,{async hit(g,t,f,c,d){if(c.chase||c.wide)return;for(const o of g.live())if(o!==f)await g.hurt(o,d*.3,{by:t,small:1})}});
W_('1/a19','损坏的左轮弹巢',2,'gun',15);
W_('6/cargo_11','厄运火杆',3,'gun',20,'对精英与首领单位造成的伤害 +25%',null,{mod:(g,t,f)=>f.d.elite||f.d.boss?25:0});
W_('1/sp01','国王的新枪',4,'gun',25,'医疗支援不多于 2 次时，造成的伤害 +50%',null,{mod:g=>g.hope<=2?50:0});
W_('5/fight_18','烧火棍',1,'staff',12);
W_('1/n12','食腐者手杖',2,'staff',15,'击倒敌方时回复 12% 最大生命',null,{async kill(g,t){await g.hl(t,g.maxhp(t.m)*.12,t)}});
W_('1/c03','莱塔尼亚权杖',3,'staff',20,'技能伤害 +20%',{skp:20});
W_('1/c09','莱塔尼亚权杖（重铸）',4,'staff',25,'灼燃伤害 +50%，法术穿透 +3',{burnp:50,rpen:3});
W_('3/res_11','北方拓荒者拐杖',1,'ice',12,'感知 +5',{awr:5});
W_('1/n10','“逝者垂泪”',3,'ice',20,'完美检定时对其余敌方附加寒冷 2 回合',null,{async cast(g,t,q,c){if(q.all)for(const f of g.live())if(f!==c.f)await g.put(f,'chill',2,t)}});
W_('6/fight_22','河谷祭祈',4,'ice',24,'对处于灼燃、流血、寒冷或冻结状态的敌方伤害 +25%',null,{mod:(g,t,f)=>f.s.burn||f.s.bleed||f.s.chill||f.s.frz?25:0});
W_('5/raidian_1','电弧的掌机',1,'drone',12);
W_('2/fight_149','衍生者终端-超级改',3,'drone',20,'每次行动后，对随机敌方追加 25% 伤害',null,{async act(g,t){const l=g.live();if(l.length)await g.hurt(g.pick(l),g.atk(t.m)*.25,{by:t,small:1})}});
W_('4/fight_9','私人巫术终端',4,'drone',24,'消耗理智锁定检定时，本次伤害 +35%',null,{mod:(g,t,f,c)=>c.focus>0?35:0});
W_('1/q03','古怪的长笛',1,'horn',12);
W_('3/fight_19','岩角号',2,'horn',15,'场上每有 1 名存活友方，自身伤害 +8%',null,{mod:g=>(g.up().length-1)*8});
W_('5/legacy_162','得胜琴',3,'score',20,'战斗开始时，我方全体伤害 +20%，持续 2 回合',null,{async start(g,t){await g.inspire(t,20,2,1);return 1}});
W_('5/speg_6','铿金征鼓',4,'horn',24,'触发完美检定时，全队本场战斗伤害 +12%',null,{async cast(g,t,q){if(q.all){await g.inspire(t,12,99,1);return 1}}});
W_('3/res_9','仪式铃',1,'bell',12);
W_('4/explore_5','牧驮人的摇铃',2,'bell',15,'每次行动后自身回复 5% 最大生命',null,{async act(g,t){await g.hl(t,g.maxhp(t.m)*.05,t,1)}});
W_('1/q05','独奏八音盒',3,'bell',19,'治疗效果 +30%，理智上限 +1',{heal:30,san:1});
/* 灼燃 */
R_('1/a42','昏暗的提灯',1,'战斗开始时，对随机敌方附加 4 层灼燃',null,{async start(g,t){await g.put(g.pick(g.live()),'burn',4,t);return 1}});
R_('2/grace_76','达里奥的提灯',1,'攻击 +2；对灼燃目标造成的伤害 +12%',{atk:2},{mod:(g,t,f)=>f.s.burn?12:0});
R_('5/fight_7','长明灯引',2,'主动攻击命中时附加 2 层灼燃',null,{async hit(g,t,f,c){if(!c.chase)await g.put(f,'burn',2,t)}});
R_('2/fight_108','“岁怒”',2,'完美检定时，对敌方全体附加 3 层灼燃',null,{async cast(g,t,q){if(q.all){for(const f of g.live())await g.put(f,'burn',3,t);return 1}}});
R_('3/fight_20','不灭的火炬',3,'自身施加的灼燃层数不再随回合衰减',{keep:1});
R_('4/fight_11','灾难之源',3,'灼燃伤害 +60%',{burnp:60});
R_('4/fight_15','魔王的旗帜',4,'每有 1 名灼燃状态的敌方倒下，攻击永久 +1（上限 15 层）',null,{fall(g,t,f){if(f.s.burn>0){g.grow(t.m,'g4_fight_15',15);return 1}}},{gr:{atk:1},max:15});
/* 寒霜 */
R_('3/fight_4','冰结的躯壳',1,'防御 +2；受击时有 35% 概率对攻击者附加寒冷',{def:2},{async hurt(g,t,f){if(f&&f.foe&&f.hp>0&&g.R()<.35){await g.put(f,'chill',2,t);return 1}}});
R_('1/n07','高闪相机',2,'战斗开始时使敌方全体寒冷 2 回合',null,{async start(g,t){for(const f of g.live())await g.put(f,'chill',2,t);return 1}});
R_('3/fight_8','凝冰砥石',2,'攻击 +2；攻击命中时有 30% 概率附加寒冷',{atk:2},{async hit(g,t,f,c){if(g.R()<.3)await g.put(f,'chill',2,t)}});
R_('5/fight_16','留春',2,'击倒敌方时，使其余敌方寒冷 2 回合',null,{async kill(g,t){for(const f of g.live())await g.put(f,'chill',2,t);return 1}});
R_('3/fight_31','北风的造物',3,'每场战斗首名攻击自身的敌方将被冻结 1 回合',null,{async hurt(g,t,f){if(f&&f.foe&&f.hp>0&&g.once(t,'north')){await g.put(f,'frz',1,t);return 1}}});
R_('1/n06','凯旋号角',3,'施加的寒冷、冻结、晕眩持续时间 +1 回合',{dur:1});
R_('1/q24','悬丝傀儡',3,'对冻结、晕眩目标造成的伤害 +45%',null,{mod:(g,t,f)=>f.s.frz||f.s.stun?45:0});
R_('1/q25','“童趣玩偶”',4,'处于冻结、晕眩的敌方回合开始时承受 12% 最大生命伤害（首领为 4%）',{puppet:12});
R_('6/fight_21','冰中火',4,'施加寒冷或冻结时，同时附加 4 层灼燃',{cold2:4});
/* 流血 */
R_('1/a23','锈蚀刀片',1,'主动攻击命中时附加 1 层流血',null,{async hit(g,t,f,c){if(!c.chase&&!c.repeatSlash)await g.put(f,'bleed',1,t)}});
R_('1/m16','残破的玩偶',1,'对流血目标造成的伤害 +20%',null,{mod:(g,t,f)=>f.s.bleed?20:0});
R_('6/fight_6','渴血钳兽',2,'击倒敌方时回复 15% 最大生命',null,{async kill(g,t){await g.hl(t,g.maxhp(t.m)*.15,t);return 1}});
R_('1/a25','“复仇者”',2,'物理伤害 +18%',{phy:18});
R_('1/p45','撕扯之手',3,'物理攻击无视目标 60% 防御',{pierce:60});
R_('1/p42','扼喉之手',3,'攻击命中后直接处决生命低于 18% 的非首领敌方',{exec:18});
R_('4/fight_22','生命熔炉之薪',4,'攻击附加流血层数额外 +1，且目标承受的流血附加伤害等额转化为自身生命',{leech:1,bleed:1});
R_('6/fight_4','“撕咬的渴望”',4,'击倒敌方后，立即对另一名随机敌方发动追击（80% 伤害）',null,{async kill(g,t){const l=g.live();if(l.length){await g.chase(t,g.pick(l),.8);return 1}}});
/* 铁壁 */
R_('1/a11','异铁小圆盾',1,'防御 +2；战斗开始时获得 7 点屏障',{def:2,armor:7});
R_('1/a12','军团护心镜',2,'防御 +4',{def:4});
R_('3/fight_12','活木甲',2,'战斗开始时获得等同于 30% 最大生命的屏障',null,{async start(g,t){await g.sh(t,g.maxhp(t.m)*.3,t);return 1}});
R_('3/fight_5','荆棘环',2,'受击时对攻击者反弹物理伤害（受等级与防御加成）',null,{async hurt(g,t,f){if(f&&f.foe&&f.hp>0){await g.back(t,f,5+t.m.lv+g.st(t.m,'def'));return 1}}});
R_('1/a13','古旧的蒸汽甲胄',3,'防御 +5，法抗 +4，最大生命 +8',{def:5,res:4,hp:8});
R_('1/n09','皇族金胸针',3,'法抗 +3；每场战斗首次受击免疫伤害',{first:100,res:3});
R_('4/fight_7','国王的铠甲',3,'战斗开始获 6 点屏障；战斗胜利时将剩余屏障的 50% 转化为生命',{armor:6},{win(g,t){if(t.sh>0)g.heal(t.m,t.sh*.5)}});
R_('6/fight_9','战术背心',4,'战斗开始时获得 12 点屏障；持有屏障期间伤害 +35%',{armor:12},{mod:(g,t)=>t.sh>0?35:0});
R_('4/fight_28','魔王的祭器',4,'每场战斗胜利后，防御永久 +0.5、最大生命 +3（上限 12 层）',null,{win(g,t){g.grow(t.m,'g4_fight_28',12);return 1}},{gr:{def:.5,hp:3},max:12});
/* 连击 */
R_('1/m08','漆黑的舞鞋',1,'速度 +8',{spd:8});
R_('1/a34','舞者手链',1,'闪避率 +5%，速度 +2',{dodge:5,spd:2});
R_('2/fight_136','《光耀卡西米尔》',2,'成功闪避攻击后，下次行动伤害 +70%',null,{dodge(g,t){t.nx=Math.max(t.nx||0,70);return 1}});
R_('5/legacy_155','老磨盘',2,'每次受击令本场战斗攻击力 +1.5（上限 8 层）',null,{hurt(g,t){if((t.mill||0)<8){t.mill=(t.mill||0)+1;t.aup=(t.aup||0)+1.5}}});
R_('1/n05','女皇之愿',3,'闪避率 +14%',{dodge:14});
R_('4/hand_7','烟花之手',3,'主动攻击命中时有 40% 概率发动追击（45% 伤害）',null,{async hit(g,t,f,c){if(!c.chase&&!c.multi&&g.R()<.4){await g.chase(t,f,.45);return 1}}});
R_('2/fight_137','《归来》',3,'闪避率 +6%；成功闪避时立即反击（80% 伤害）',{dodge:6},{async dodge(g,t,f){if(f.hp>0){await g.chase(t,f,.8);return 1}}});
R_('1/p46','极速之手',4,'每场战斗首回合获得 1 次额外行动',null,{turn(g,t){if(g.B.round===1&&g.once(t,'fast')){t.extra=1;return 1}}});
R_('4/fight_26','咒仪溯兽',4,'每场战斗胜利后，追击伤害永久 +8%、速度 +0.5（上限 12 层）',null,{win(g,t){g.grow(t.m,'g4_fight_26',12)}},{gr:{chp:8,spd:.5},max:12});
/* 专注 */
R_('1/n08','精神治疗录像带',1,'理智上限 +1；每场战斗胜利后理智 +1',{san:1},{win(g,t){g.san(t.m,1)}});
R_('1/a32','设计师量尺',1,'主属性 +5；完美检定时伤害 +8%',{main:5,allp:8});
R_('1/n14','Scout的狙击镜',2,'主属性 +6；完美检定时伤害 +14%',{main:6,allp:14});
R_('2/grace_61','判官经文布',2,'消耗理智锁定检定时，本次伤害 +22%',null,{mod:(g,t,f,c)=>c.focus>0?22:0});
R_('1/a08','镶金骨骰',2,'未命中的检定格有 16% 概率自动重投命中',{flip:16});
R_('1/n16','“聚焦”',3,'每消耗 1 点理智锁定检定，本次伤害 +20%',null,{mod:(g,t,f,c)=>(c.focus||0)*20});
R_('4/fight_1','“知识之桥”',3,'完美检定时伤害 +30%',{allp:30});
R_('2/grace_63','鸭爵金砖',4,'未命中的检定格有 30% 概率重投命中；完美检定伤害 +20%',{flip:30,allp:20});
R_('5/speg_4','酿山河',4,'完美检定时技力 +1，且我方全体伤害 +10%（1 回合）',null,{async cast(g,t,q){if(q.all){await g.gsp(t,1);await g.inspire(t,10,1,1);return 1}}});
/* 血战 */
R_('6/fight_14','热辣可可',1,'最大生命 +6；生命低于 50% 时伤害 +15%',{hp:6},{mod:(g,t)=>g.hpr(t)<.5?15:0});
R_('1/a20','难闻的止血剂',1,'每场战斗生命首次低于 50% 时，立即回复 25% 最大生命',null,{async hurt(g,t){if(t.hp>0&&g.hpr(t)<.5&&g.once(t,'stop')){await g.hl(t,g.maxhp(t.m)*.25,t);return 1}}});
R_('6/fight_13','液体化肥',2,'攻击 +5，每次行动流失 3 点生命',{atk:5},{act(g,t){if(t.hp>3)t.hp-=3}});
R_('2/fight_141','紧急活性剂',2,'已损失生命比例越高，造成的伤害越高（上限 +40%）',null,{mod:(g,t)=>Math.min(40,(1-g.hpr(t))*57)});
R_('3/fight_6','“永夜的窥视”',3,'伤害 +35%，每次行动流失 5% 最大生命',{pct:35},{act(g,t){t.hp=Math.max(1,t.hp-Math.round(g.maxhp(t.m)*.05))}});
R_('6/fight_12','染血辞典',3,'每场战斗生命首次低于 30% 时，获得等同于 50% 最大生命的屏障',null,{async hurt(g,t){if(t.hp>0&&g.hpr(t)<.3&&g.once(t,'dict')){await g.sh(t,g.maxhp(t.m)*.5,t);return 1}}});
R_('2/fight_146','诸王的冠冕',4,'生命低于 40% 时，伤害 +70% 且受到的伤害 -25%',{crown:1},{mod:(g,t)=>g.hpr(t)<.4?70:0});
/* 秘术 */
R_('1/q14','香草沙士汽水',1,'初始技力 +1，最大生命 +5',{sp:1,hp:5});
R_('1/q29','绿叶菜罐头',1,'技能效果 +18%',{skp:18});
R_('1/q19','摩根队长佳酿',2,'技能效果 +12%；完美检定时技力 +1',{skp:12},{async cast(g,t,q){if(q.all){await g.gsp(t,1);return 1}}});
R_('6/fight_5','异香角',2,'击倒敌方时技力 +2',null,{async kill(g,t){await g.gsp(t,2);return 1}});
R_('1/q22','“绽放”',3,'每次受击后技力 +1',null,{async hurt(g,t){if(t.hp>0){await g.gsp(t,1);return 1}}});
R_('1/q31','叙拉古人的愤怒',3,'技能效果 +50%',{skp:50});
R_('6/fight_28','第一法则',4,'施放技能后返还 2 点技力',null,{async skill(g,t){await g.gsp(t,2);return 1}});
R_('5/fight_15','修习雷针',4,'每施放 1 次技能，技能伤害永久 +5%（上限 20 层）',null,{skill(g,t){g.grow(t.m,'g5_fight_15',20);return 1}},{gr:{skp:5},max:20});
/* 守护 */
R_('1/a21','急救药箱',1,'最大生命 +8；使用医疗消耗品回复效果 +50%',{hp:8,kitp:50});
R_('1/r01','热水壶',1,'每场战斗胜利后，我方全体回复 8% 最大生命',null,{win(g){for(const o of g.B.team)g.heal(o.m,g.maxhp(o.m)*.08)}});
R_('1/n03','今日菜谱',2,'治疗效果 +30%',{heal:30});
R_('1/a30','苍白花冠',2,'自身施加与获得的屏障强度 +40%',{shp:40});
R_('1/n04','“迷醉荷谟伊”',3,'回合开始时回复 7% 最大生命',null,{async turn(g,t){if(g.hpr(t)<1)await g.hl(t,g.maxhp(t.m)*.07,t,1)}});
R_('2/fight_128','遗落之帜',3,'在场时，我方全体造成的伤害 +14%',{aura:14});
R_('3/hand_5','复还之手',4,'每场战斗限 1 次，友方濒死时立即将其复苏并回复 45% 最大生命',{save:1});
R_('5/explore_3','家常小炒',4,'每场战斗胜利后，最大生命永久 +4（上限 12 层），且全队回复 8% 生命',null,{win(g,t){g.grow(t.m,'g5_explore_3',12);for(const o of g.B.team)g.heal(o.m,g.maxhp(o.m)*.08)}},{gr:{hp:4},max:12});
/* 成长 */
R_('3/fight_28','米诺斯颂诗',1,'每场战斗胜利后，最大生命永久 +2（上限 15 层）',null,{win(g,t){g.grow(t.m,'g3_fight_28',15)}},{gr:{hp:2},max:15});
R_('3/fight_22','圆石祭坛',1,'每场战斗胜利后，有 60% 概率使攻击与防御永久 +0.5（上限 12 层）',null,{win(g,t){if(g.R()<.6)g.grow(t.m,'g3_fight_22',12)}},{gr:{atk:.5,def:.5},max:12});
R_('4/fight_4','佣兵的饰物',2,'无干员重伤倒下并取得战斗胜利时，攻击永久 +1（上限 12 层）',null,{win(g,t){if(!g.B.team.some(o=>o.down||o.fell)){g.grow(t.m,'g4_fight_4',12)}}},{gr:{atk:1},max:12});
R_('5/fight_2','《拳经三问》',2,'每次行动令本场战斗伤害 +5%（上限 10 层）',null,{act(g,t){if((t.fist||0)<10){t.fist=(t.fist||0)+1;t.pup=(t.pup||0)+5}}});
R_('2/fight_158','生还者合约',3,'每场战斗胜利后，伤害永久 +4%（上限 15 层）',null,{win(g,t){g.grow(t.m,'g2_fight_158',15)}},{gr:{pct:4},max:15});
R_('6/artifact_7','仇名录',3,'每击倒 1 名敌方，伤害永久 +2%（上限 30 层）',null,{kill(g,t){g.grow(t.m,'g6_artifact_7',30)}},{gr:{pct:2},max:30});
R_('1/r36','四叶草化石',3,'战利品结算数量 +1；运气 +8',{more:1,luk:8});
R_('2/fight_131','刻勋之手',4,'击倒精英敌方时，攻击永久 +3、最大生命 +5（上限 8 层）',null,{kill(g,t,f){if(f.d.elite){g.grow(t.m,'g2_fight_131',8);return 1}}},{gr:{atk:3,hp:5},max:8});
/* 强化过的武器写成 名字+级数，比如 g1_c01+2 */
const MADE={},GEAR=new Proxy(GEAR_,{get(t,k){if(k in t||typeof k!=='string')return t[k];if(MADE[k])return MADE[k];const m=k.match(/^(\w+)\+(\d)$/);if(!m||!t[m[1]])return undefined;const o={...t[m[1]]},n=+m[2];o.n+=' +'+n;o.up=n;o.dmg=Math.round(o.dmg*(1+.12*n)+n);return MADE[k]=o}});
const RAR=['','普通','精良','稀有','传说'], SLOTS=6;
/* 状态：好坏、说明 */
const ST={burn:{cn:'灼燃',c:'#ff8a4c',d:'回合开始时承受等同于层数的法术伤害，随后层数衰减 1/3'},bleed:{cn:'流血',c:'#ff6b7d',d:'每次受击时额外承受等同于层数的附加伤害，行动结束后层数衰减 1/3'},chill:{cn:'寒冷',c:'#7cd3ff',d:'行动速度降低且攻击力 -15%；再次被施加寒冷时转化为冻结'},frz:{cn:'冻结',c:'#b7ecff',d:'无法行动，跳过下一次行动回合'},stun:{cn:'晕眩',c:'#ffe28a',d:'无法行动，跳过下一次行动回合'},vul:{cn:'脆弱',c:'#e39bff',d:'受到的伤害 +30%'},sun:{cn:'破甲',c:'#ffb27c',d:'物理防御与法术抗性降低 50%'},weak:{cn:'虚弱',c:'#b9c3c9',d:'造成的伤害 -30%'},taunt:{cn:'嘲讽',c:'#ffe100',d:'强制敌方单体攻击优先锁定自身'}};
/* 奇遇：每个选项用一项属性判定（s 属性，c 格数，need 亮几格算成） */
const EVENTS=[
 {id:'lamp',t:'雪地里的提灯',d:'一盏防风源石提灯斜插在雪壳里，灯芯尚有余温。灯下露出半截战术行囊，留灯的人不知去了哪个方向。',o:[
  {n:'刨开冻土取出行囊',s:'str',c:3,need:2,ok:{relic:2},no:{hp:-7},okt:'冻土下的行囊封口严实。你在灯座下压了张防水字条，写明罗德岛后勤部的认领频段。',not:'冰壳骤然塌落，锋利的冰碴划开了手背。'},
  {n:'循着雪靴印记追踪',s:'awr',c:3,need:2,ok:{far:5,san:1},no:{san:-1},okt:'那串靴印步幅极稳，精准绕开了所有暗冰裂隙。顺着路标望去，前方整片雪原的走向一目了然。',not:'靴印在风雪里兜了个大圈，最后又停在提灯正后方。你们默契地收回视线，不再深究。'}]},
 {id:'herd',t:'迁徙的驮兽群',d:'成群的长毛驮兽正沿着干涸河床迁徙，沉重的蹄声震得地面微微发麻。看架势，这支兽群一时半刻走不完。',o:[
  {n:'贴着兽群步点奔行',s:'spd',c:3,need:2,ok:{attr:'spd'},no:{hp:-6},okt:'你借着兽群挡风的气流跑出很远，停下调整呼吸时，脚步比先前轻快了不少。',not:'一头受惊的幼年驮兽横撞过来。它毫无恶意，只是分量着实不轻。'},
  {n:'吹奏安抚牧曲',s:'tal',c:3,need:2,ok:{all:14},no:{hp:-4},okt:'领头的老驮兽停步听完了曲调，兽群索性卧地反刍。你们挨着温厚挡风的兽毛歇了片刻。',not:'领头的老驮兽对莱塔尼亚调式颇有微词，并当场用钝角表达了抗议。'}]},
 {id:'cart',t:'陷坑的商队货车',d:'一辆跨城商队的履带货车陷进泥坑，押车信使正围着底盘直叹气。“过路的干员，能搭把手吗？”',o:[
  {n:'合力抬出车轮',s:'str',c:3,need:2,ok:{kit:'med',n:2},no:{hp:-5},okt:'履带重新咬住了硬地。信使硬塞过来两份外勤急救包，说什么也不肯收回。',not:'底盘纹丝不动，你的腰椎先抗议了。'},
  {n:'架设杠杆支点',s:'int',c:3,need:2,ok:{kit:'tent',n:1,coin:8},no:{san:-1},okt:'一根钢钎配一块垫石，车轴应声脱困。信使痛快结了劳务费，临走还送了一只野战宿营袋。',not:'垫木吃不住劲折断了。信使拍拍你的肩，说他刚才已经折断两根了。'}]},
 {id:'stone',t:'荒原界碑',d:'风化的玄武岩界碑孤立在荒野中央，碑面镌刻的古文字比周遭任何一座移动城邦都要久远。',o:[
  {n:'拓印残存碑文',s:'int',c:3,need:2,ok:{attr:'int'},no:{san:-1},okt:'那是一段古老施术回路的引子。你把可辨识的阵列抄入笔记，眼下生涩的部分日后自会贯通。',not:'棱角分明的字符在视野里微微蠕动。你强行移开目光，太阳穴仍隐隐发胀。'},
  {n:'撬开沉陷的基座',s:'vit',c:4,need:3,ok:{relic:3},no:{hp:-9},okt:'碑座暗槽里封着一只铅盒。当年埋下它的人，多半也是留给后来者的。',not:'石碑倾颓半寸，沉闷地磕在你的靴尖上。'}]},
 {id:'ice',t:'冰隙微光',d:'永冻层裂开一道幽蓝深缝，冷雾翻涌的底部似乎卡着什么金属物件。',o:[
  {n:'系绳探身捞取',s:'awr',c:4,need:3,ok:{relic:3},no:{hp:-9},okt:'指尖勾住了冰凉的背带。爬回地面时，你明智地没去细想原主为何会坠在那里。',not:'冰檐吃不住重量轰然崩塌，你连人带碎冰滑下去半截。'},
  {n:'抛块碎石探底',s:'luk',c:2,need:1,ok:{coin:12},no:{},okt:'石块震松了浅层冰挂，一只冻硬的皮钱袋顺着斜坡滑到脚边。',not:'碎石落进无底黑缝，良久也没传来半点回音。'}]},
 {id:'fire',t:'尚温的篝火',d:'灰烬里的炭火还没灭透，行军铁锅里的炖瘤肉汤正咕嘟冒着热气。扎营的人走得很仓促，连铝制餐具都丢在原地。',o:[
  {n:'分食热汤暖身',ok:{all:12},okt:'瘤肉炖得有些柴，盐也放重了，但在荒野里能喝上一口滚汤已是难得的宽慰。'},
  {n:'围炉闲叙片刻',s:'tal',c:3,need:2,ok:{allsan:1},no:{all:5},okt:'不知谁提起了本舰后勤部抢宵夜的旧闻。算不上多精彩，大家却难得松快地笑了一阵。',not:'话头刚起，靠在背风处的人已经裹着外套打起了盹。'}]},
 {id:'spar',t:'退役集团军教官',d:'一名披着旧军大衣的乌萨斯老兵在路心抱臂而立。“下盘虚浮，警戒散漫。”他皱起眉，“这种走法活不过冻原的头一场雪。”',o:[
  {n:'接下负重耐力特训',s:'vit',c:3,need:2,ok:{attr:'vit',max:4},no:{hp:-8},okt:'你咬牙扛完了整套科目。老教官哼了一声没再挑刺——在乌萨斯军营里，这就算是最高嘉奖。',not:'半途气息岔了，摔得满身淤青。老教官摇摇头没吭声，比骂人还叫人难受。'},
  {n:'讨教近身发力诀窍',s:'str',c:3,need:2,ok:{attr:'str'},no:{hp:-5},okt:'“蹬地转胯，劲走脊梁。”你依言挥出一击，脚下冻土寸寸龟裂。',not:'招式还没递老，整个人已被摔在雪窝里。他伸手拉你起来，只吐出两个字：再来。'}]},
 {id:'band',t:'调弦的莱塔尼亚乐师',d:'一名头生盘角的莱塔尼亚游历乐师坐在界石上校音。“重奏缺了一道副旋律。”他抬眼打量你们，“哪位懂些音律？”',o:[
  {n:'取出乐器合奏一曲',s:'tal',c:3,need:2,ok:{attr:'tal',allsan:1},no:{san:-1},okt:'终章尾音散入旷野，连远处路过的驮兽商队都驻足静听。一路紧绷的神经终于舒展开来。',not:'施术琴弦啪地崩断一根。乐师颇有风度地摆手，说这根旧弦早该在崔林特尔梅换掉了。'},
  {n:'向他打听前路风向',ok:{far:4},okt:'乐师在羊皮纸上勾出沿途隘口，每处险地旁都随手标了枚警示休止符。'}]},
 {id:'wreck',t:'迫降的哥伦比亚旋翼机',d:'一架涂着拓荒企业徽记的轻型旋翼机斜栽在沟壑里，尾桨犹自冒着黑烟。舱门扭曲变形，驾驶席空无一人。',o:[
  {n:'短接面板绕过电子锁',s:'int',c:4,need:3,ok:{relic:3,kit:'tonic',n:1},no:{hp:-6},okt:'货舱液压锁弹开，封装箱与一瓶理智合剂完好无损。飞行黑匣的末句录音只有半截惊呼：“天幕上面那是——”',not:'防拆电容瞬间放电，焦麻的电弧在手腕上燎出一道血痕。'},
  {n:'在机身残骸间翻找',s:'awr',c:3,need:2,ok:{relic:1},no:{hp:-4},okt:'撕裂的复合装甲板下卡着一件尚可正常运作的装备。',not:'合金蒙皮的撕裂口比刀刃还快，手套顿时见了红。'}]},
 {id:'refugee',t:'流亡的感染者营帐',d:'几名体表生有源石结晶的流民蜷缩在背风岩坳里，怀里的幼童正烧得昏沉。他们望见你们的制式武装，却谁也没有逃——早就没力气逃了。',o:[
  {n:'留下一份外勤急救包',cost:'med',ok:{hope:1},okt:'退烧药很快压下了热度。照料孩子的老人曾是切尔诺伯格的医师，他记下罗德岛的联络暗码，允诺沿途互为照应。'},
  {n:'现身引开巡逻纠察队',s:'spd',c:4,need:3,ok:{hope:1},no:{hp:-10},okt:'你们故意暴露行迹，带着追兵在乱石坡兜了大半日。脱身时收到信使传讯：流民已平安转移，罗德岛外勤医疗组也顺势接通了支援线。',not:'追兵总算被甩在山后，但你的肩胛也挨了一记冷弩。'}]}];
/* 祸源：每个国家一处的名字 */
const DENN={yan:'荒山古墓',higashi:'废弃道场',ursus:'冻土矿坑',kazimierz:'地下竞技场',victoria:'深池据点',leithanien:'高塔地窖',siracusa:'灭迹人老巢',columbia:'废弃实验室',bolivar:'军阀营地',siesta:'火山熔洞',sargon:'沙下遗迹',minos:'石像迷宫',rim:'塌陷矿井',laterano:'封闭圣堂',iberia:'沉没灯塔',sami:'冰原裂隙',kjerag:'雪山洞窟',kazdel:'旧战场'};
/* 每人各自攒经验、各自升级：到第几级一共要多少经验 */
const LV=[0,36,100,190,325,510,750,1060,1540,2080,2700,3400,4200,5100], DAYS=24;
/* 每个存活席位轮到一次才过一格。日程索引保留原有单位，避免旧档日期、物价和天气跳变。 */
const DAY_ROUNDS=10,NIGHT_ROUNDS=5,ROUNDS_PER_DAY=DAY_ROUNDS+NIGHT_ROUNDS;
const ROUNDS_PER_HALF=DAY_ROUNDS, PRESSURE_DAYS=2, EXTRA_DAYS=5+3; // 旧读档入口用此上界校验 lap
const clockAt=r=>{const slot=r%ROUNDS_PER_DAY;return {day:1+Math.floor(r/ROUNDS_PER_DAY),half:+(slot>=DAY_ROUNDS),lap:slot>=DAY_ROUNDS?slot-DAY_ROUNDS:slot}};
/* 敌人前几级的折扣；龙门周边 NEW1 格是新手区，敌人涨得慢、不成群，NEW2 格以内没有太凶的 */
const EHP=[.78,.88,.95],EAT=[.66,.77,.88,.95],NEW1=9,NEW2=16,XPK=2.35,FSUP=3;
/* 难度：敌人生命、攻击，首领倍率，每过一天涨多少，每清一个祸源首领弱多少 */
const HARD={hp:1.9,atk:2,boss:1,ba:.9,dh:.67,dh2:.30,da:.31,da2:.14,den:.1},LOOT=.32; /* dh da 前六级每级涨多少，dh2 da2 之后每级涨多少；LOOT 普通一场掉东西的机会 */
const PR=[0,16,30,52,90], INN=8, UPC=[18,32,50], HOPEC=30, HOPEM=8;
/* 国家对应的地貌 */
const BIO={yan:'grass',higashi:'snow',ursus:'snow',kazimierz:'grass',victoria:'grass',leithanien:'grass',siracusa:'grass',columbia:'grass',bolivar:'grass',siesta:'sand',sargon:'sand',minos:'sand',rim:'rock',laterano:'grass',iberia:'rock',sami:'snow',kjerag:'snow',kazdel:'dark'};

if(typeof module!=='undefined')module.exports={AT,ATD,OPS,OPT,TAL,FOES,POOL,KIND,GEAR_,GEAR,RAR,SLOTS,ST,EVENTS,DENN,LV,EHP,EAT,NEW1,NEW2,XPK,FSUP,DAYS,HARD,PR,INN,UPC,HOPEC,HOPEM,BIO};
