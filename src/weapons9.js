/* 武器资料按基础 ID 区分。精炼版继承招式，伤害按精炼比例换算。参考与推定值见武器对照。 */
const ARMORY9={
 g1_c01:{"at":"str","hands":1,"dmg":12,"ar":0,"stats":{"spd":3,"crit":4,"dodge":4,"riposte9":10},"moves":[{"n":"短刺","s":2,"t":"one","dmg":12,"penalty":0,"fx":{}},{"n":"格挡","s":2,"t":"self","dmg":0,"penalty":0,"fx":{"protect":1}},{"n":"还刃","s":4,"t":"self","dmg":0,"penalty":10,"fx":{"reflect":100}}]},
 g3_explore_4:{"at":"str","hands":1,"dmg":21,"ar":0,"stats":{},"moves":[{"n":"进步斩","s":3,"t":"one","dmg":21,"penalty":0,"fx":{}},{"n":"割裂","s":4,"t":"one","dmg":21,"penalty":10,"fx":{"bleed":2}},{"n":"精准刺击","s":3,"t":"one","dmg":21,"penalty":10,"fx":{"pierce":100}}]},
 g4_fight_20:{"at":"str","hands":1,"dmg":24,"ar":0,"stats":{"crit":5,"spd":5,"busk":1},"moves":[{"n":"正刺","s":3,"t":"one","dmg":24,"penalty":0,"fx":{}},{"n":"缴械","s":3,"t":"one","dmg":0,"penalty":10,"fx":{"reset":1}},{"n":"破甲穿刺","s":3,"t":"one","dmg":24,"penalty":10,"fx":{"pierce":100}}]},
 g1_c07:{"at":"str","hands":1,"dmg":24,"ar":0,"stats":{},"moves":[{"n":"突击","s":3,"t":"one","dmg":24,"penalty":0,"fx":{}},{"n":"弧刃放血","s":4,"t":"one","dmg":24,"penalty":10,"fx":{"bleed":2}},{"n":"纵劈","s":5,"t":"one","dmg":36,"penalty":25,"fx":{}}]},
 g4_fight_29:{"at":"str","hands":2,"dmg":28,"ar":0,"stats":{"crit":5,"im_frz":1},"moves":[{"n":"古刃直击","s":4,"t":"one","dmg":28,"penalty":0,"fx":{}},{"n":"烈焰挥斩","s":5,"t":"spl","dmg":42,"penalty":30,"fx":{"splash":50}},{"n":"熔火裁决","s":5,"t":"spl","dmg":63,"penalty":60,"fx":{"splash":50,"burn":3}},{"n":"铸甲号令","s":3,"t":"team","dmg":0,"penalty":5,"fx":{"armorUp":4}}]},
 g2_fight_46:{"at":"str","hands":1,"dmg":27,"ar":0,"stats":{"crit":5},"moves":[{"n":"碎晶斩","s":1,"t":"one","dmg":27,"penalty":0,"fx":{"pierce":100}}]},
 g6_final_9:{"at":"str","hands":1,"dmg":45,"ar":0,"stats":{"crit":10,"critd":30},"moves":[{"n":"裂晶断刃","s":1,"t":"one","dmg":45,"penalty":10,"fx":{"pierce":100}}]},
 g4_final_11:{"at":"str","hands":2,"dmg":28,"ar":0,"stats":{"vit":7},"moves":[{"n":"汲血斩","s":4,"t":"one","dmg":28,"penalty":0,"fx":{"lifesteal":20}},{"n":"伤痕横扫","s":4,"t":"spl","dmg":14,"penalty":0,"fx":{"splash":50,"bleed":2}}]},
 g1_r35:{"at":"str","hands":1,"dmg":10,"ar":0,"stats":{},"moves":[{"n":"锤击","s":3,"t":"one","dmg":10,"penalty":0,"fx":{}},{"n":"震波","s":4,"t":"spl","dmg":10,"penalty":10,"fx":{"splash":50}}]},
 g1_m04:{"at":"str","hands":2,"dmg":25,"ar":0,"stats":{},"moves":[{"n":"寒铁重砸","s":4,"t":"one","dmg":25,"penalty":0,"fx":{"freeze":1}},{"n":"震荡波","s":5,"t":"spl","dmg":21,"penalty":10,"fx":{"splash":50,"slow":25}},{"n":"碎甲重击","s":5,"t":"one","dmg":38,"penalty":25,"fx":{}}]},
 g5_legacy_153:{"at":"str","hands":2,"dmg":26,"ar":0,"stats":{"crit":10,"spd":6},"moves":[{"n":"撞击","s":3,"t":"one","dmg":26,"penalty":0,"fx":{"slow":25}},{"n":"锁锤","s":4,"t":"one","dmg":26,"penalty":10,"fx":{"stun":1}},{"n":"震裂","s":4,"t":"spl","dmg":26,"penalty":10,"fx":{"slow":25,"splash":50}},{"n":"双重锯切","s":4,"t":"multi","dmg":36,"penalty":15,"fx":{}}]},
 g5_legacy_157:{"at":"str","hands":2,"dmg":26,"ar":0,"stats":{"axe9":1},"moves":[{"n":"劈砍","s":4,"t":"one","dmg":26,"penalty":0,"fx":{}},{"n":"裂创","s":4,"t":"one","dmg":26,"penalty":10,"fx":{"bleed":2}},{"n":"登天一斩","s":5,"t":"one","dmg":42,"penalty":25,"fx":{}}]},
 g4_res_7:{"at":"str","hands":2,"dmg":21,"ar":0,"stats":{"spd":-5},"moves":[{"n":"砸击","s":3,"t":"one","dmg":21,"penalty":0,"fx":{}},{"n":"起锚","s":4,"t":"spl","dmg":20,"penalty":0,"fx":{"splash":50,"wet":1}},{"n":"绊足","s":3,"t":"one","dmg":12,"penalty":10,"fx":{"slow":35}},{"n":"锚链缠击","s":3,"t":"one","dmg":0,"penalty":10,"fx":{"stun":1}}]},
 g3_explore_1:{"at":"str","hands":2,"dmg":22,"ar":0,"stats":{},"moves":[{"n":"脆枝震击","s":1,"t":"one","dmg":22,"penalty":0,"fx":{"pierce":100}}]},
 g1_a24:{"at":"awr","hands":1,"dmg":15,"ar":0,"stats":{"res":3,"crit":5,"bane9":15},"moves":[{"n":"抛刺","s":3,"t":"one","dmg":15,"penalty":0,"fx":{"wet":1}},{"n":"钻甲","s":3,"t":"one","dmg":15,"penalty":10,"fx":{"pierce":100}},{"n":"牵引掩护","s":2,"t":"ally","dmg":0,"penalty":5,"fx":{"protect":1}}]},
 g1_a16:{"at":"awr","hands":2,"dmg":22,"ar":0,"stats":{"def":5,"bane9":15},"moves":[{"n":"冰锋刺","s":5,"t":"one","dmg":22,"penalty":0,"fx":{"freeze":1}},{"n":"沉枪","s":5,"t":"one","dmg":28,"penalty":15,"fx":{}},{"n":"回雪","s":5,"t":"spl","dmg":19,"penalty":10,"fx":{"splash":50,"freeze":1}}]},
 g1_m21:{"at":"awr","hands":1,"dmg":10,"ar":0,"stats":{},"moves":[{"n":"冲刺","s":3,"t":"one","dmg":10,"penalty":0,"fx":{}},{"n":"破甲突刺","s":3,"t":"one","dmg":10,"penalty":10,"fx":{"pierce":100}}]},
 g5_legacy_167:{"at":"awr","hands":2,"dmg":28,"ar":0,"stats":{"def":6,"crit":10},"moves":[{"n":"骑枪冲锋","s":4,"t":"one","dmg":28,"penalty":0,"fx":{}},{"n":"重枪突贯","s":5,"t":"one","dmg":35,"penalty":15,"fx":{}},{"n":"横扫冲阵","s":4,"t":"spl","dmg":28,"penalty":15,"fx":{"splash":50,"stun":1}},{"n":"稳枪架势","s":2,"t":"self","dmg":0,"penalty":0,"fx":{"armorUp":5}}]},
 g4_res_15:{"at":"vit","hands":1,"dmg":15,"ar":0,"stats":{"crit":15,"spd":10},"moves":[{"n":"穿甲凿击","s":1,"t":"one","dmg":15,"penalty":0,"fx":{"pierce":100}}]},
 g1_m05:{"at":"str","hands":2,"dmg":11,"ar":0,"stats":{"crit":5},"moves":[{"n":"交错刺","s":3,"t":"one","dmg":11,"penalty":0,"fx":{}},{"n":"回旋双切","s":4,"t":"spl","dmg":11,"penalty":5,"fx":{"splash":50}},{"n":"穿透短刺","s":2,"t":"one","dmg":7,"penalty":0,"fx":{"pierce":100}}]},
 g1_a15:{"at":"tal","hands":1,"dmg":19,"ar":0,"stats":{"dodge":5,"crit":15,"bane9":15},"moves":[{"n":"弓步刺","s":3,"t":"one","dmg":19,"penalty":0,"fx":{}},{"n":"寻隙刺","s":3,"t":"one","dmg":19,"penalty":10,"fx":{"pierce":100}},{"n":"还击架势","s":4,"t":"self","dmg":0,"penalty":10,"fx":{"reflect":100}}]},
 g1_m10:{"at":"spd","hands":2,"dmg":20,"ar":0,"stats":{"crit":10,"spd":3},"moves":[{"n":"疾刺","s":2,"t":"one","dmg":20,"penalty":0,"fx":{"evadeDown":15}},{"n":"双刃贯甲","s":4,"t":"one","dmg":20,"penalty":5,"fx":{"pierce":100}},{"n":"回身反击","s":4,"t":"self","dmg":0,"penalty":10,"fx":{"reflect":100}}]},
 g5_explore_7:{"at":"tal","hands":1,"dmg":25,"ar":0,"stats":{},"moves":[{"n":"拔刀进击","s":3,"t":"one","dmg":25,"penalty":0,"fx":{}},{"n":"断流","s":4,"t":"one","dmg":25,"penalty":10,"fx":{"bleed":3}},{"n":"返刃","s":4,"t":"self","dmg":0,"penalty":10,"fx":{"reflect":100}}]},
 g6_cargo_16:{"at":"spd","hands":1,"dmg":28,"ar":0,"stats":{"crit":5,"spd":8},"moves":[{"n":"碎针穿刺","s":1,"t":"one","dmg":28,"penalty":0,"fx":{"pierce":100,"blind":1}}]},
 g6_fight_18:{"at":"str","hands":2,"dmg":30,"ar":0,"stats":{"crit":12,"spd":10},"moves":[{"n":"双锋刺","s":3,"t":"one","dmg":30,"penalty":0,"fx":{}},{"n":"饮血袭","s":4,"t":"one","dmg":30,"penalty":5,"fx":{"lifesteal":20}},{"n":"旋锋","s":4,"t":"spl","dmg":30,"penalty":5,"fx":{"splash":50}},{"n":"贯甲","s":2,"t":"one","dmg":18,"penalty":0,"fx":{"pierce":100}}]},
 g6_fight_24:{"at":"vit","hands":2,"dmg":12,"ar":0,"stats":{"def":1,"res":1,"spd":-4},"moves":[{"n":"盾推","s":3,"t":"one","dmg":12,"penalty":0,"fx":{}},{"n":"引敌","s":2,"t":"self","dmg":0,"penalty":5,"fx":{"taunt":1,"armorUp":1,"resistUp":1}},{"n":"架盾成墙","s":3,"t":"team","dmg":0,"penalty":0,"fx":{"armorUp":2}}]},
 g3_fight_13:{"at":"vit","hands":2,"dmg":15,"ar":0,"stats":{"def":1,"res":3},"moves":[{"n":"鳞盾撞击","s":3,"t":"one","dmg":15,"penalty":0,"fx":{}},{"n":"喝止","s":2,"t":"self","dmg":0,"penalty":5,"fx":{"taunt":1,"armorUp":1,"resistUp":1}},{"n":"护鳞结阵","s":3,"t":"team","dmg":0,"penalty":5,"fx":{"resistUp":3}}]},
 g5_fight_6:{"at":"vit","hands":2,"dmg":18,"ar":0,"stats":{"def":1,"res":1},"moves":[{"n":"镜面撞击","s":3,"t":"one","dmg":18,"penalty":0,"fx":{}},{"n":"镜光诱敌","s":2,"t":"self","dmg":0,"penalty":5,"fx":{"taunt":1,"armorUp":1,"resistUp":1}},{"n":"镜返","s":4,"t":"self","dmg":0,"penalty":10,"fx":{"reflect":100}}]},
 g3_fight_21:{"at":"vit","hands":2,"dmg":22,"ar":0,"stats":{"def":5,"res":5},"moves":[{"n":"王盾重击","s":3,"t":"one","dmg":22,"penalty":0,"fx":{}},{"n":"誓守","s":2,"t":"self","dmg":0,"penalty":5,"fx":{"taunt":1,"armorUp":1,"resistUp":1}},{"n":"挺身庇护","s":2,"t":"ally","dmg":0,"penalty":5,"fx":{"protect":1}}]},
 g6_hand_3:{"at":"vit","hands":2,"dmg":27,"ar":0,"stats":{"def":1,"range":1},"moves":[{"n":"碎盾突袭","s":1,"t":"one","dmg":27,"penalty":0,"fx":{"pierce":100}}]},
 g5_fight_11:{"at":"awr","hands":2,"dmg":6,"ar":0,"stats":{"dodge":3,"bane9":15},"moves":[{"n":"试射","s":3,"t":"one","dmg":6,"penalty":0,"fx":{}},{"n":"穿甲狙击","s":3,"t":"one","dmg":6,"penalty":10,"fx":{"pierce":100}}]},
 g5_blockg_5:{"at":"awr","hands":2,"dmg":11,"ar":0,"stats":{"dodge":2},"moves":[{"n":"浸水针","s":3,"t":"one","dmg":11,"penalty":0,"fx":{"pierce":100,"wet":1}},{"n":"麻醉针","s":3,"t":"one","dmg":6,"penalty":10,"fx":{"stun":1}},{"n":"调息","s":1,"t":"self","dmg":0,"penalty":0,"fx":{"focus":2}}]},
 g3_fight_30:{"at":"awr","hands":2,"dmg":14,"ar":0,"stats":{"dodge":6,"break9":1},"moves":[{"n":"棘矢","s":3,"t":"one","dmg":14,"penalty":0,"fx":{}},{"n":"附术矢","s":3,"t":"one","dmg":14,"penalty":0,"fx":{"magic":1}},{"n":"蔓网","s":3,"t":"all","dmg":0,"penalty":10,"fx":{"evadeDown":20}}]},
 g2_grace_64:{"at":"awr","hands":2,"dmg":25,"ar":0,"stats":{"dodge":4},"moves":[{"n":"御射","s":4,"t":"one","dmg":25,"penalty":0,"fx":{}},{"n":"箭幕压制","s":4,"t":"all","dmg":0,"penalty":10,"fx":{"slow":25}},{"n":"截断攻势","s":4,"t":"one","dmg":0,"penalty":10,"fx":{"reset":1}},{"n":"拉开距离","s":2,"t":"self","dmg":0,"penalty":0,"fx":{"evade":30}}]},
 g1_p17:{"at":"awr","hands":2,"dmg":8,"ar":0,"stats":{"dodge":3},"moves":[{"n":"快射","s":2,"t":"one","dmg":8,"penalty":0,"fx":{}},{"n":"穿甲狙击","s":2,"t":"one","dmg":8,"penalty":10,"fx":{"pierce":100}},{"n":"牵制矢","s":2,"t":"one","dmg":5,"penalty":10,"fx":{"slow":20}}]},
 g1_p16:{"at":"awr","hands":2,"dmg":10,"ar":0,"stats":{"dodge":2},"moves":[{"n":"破阵矢","s":4,"t":"one","dmg":10,"penalty":0,"fx":{}},{"n":"满弦重击","s":5,"t":"one","dmg":15,"penalty":30,"fx":{}},{"n":"拉开距离","s":2,"t":"self","dmg":0,"penalty":0,"fx":{"evade":30}}]},
 g1_r20:{"at":"awr","hands":2,"dmg":11,"ar":0,"stats":{"dodge":4},"moves":[{"n":"校射","s":3,"t":"one","dmg":11,"penalty":0,"fx":{}},{"n":"分射","s":3,"t":"all","dmg":6,"penalty":5,"fx":{}},{"n":"压步矢","s":3,"t":"one","dmg":7,"penalty":10,"fx":{"slow":20}}]},
 g1_n23:{"at":"awr","hands":2,"dmg":10,"ar":0,"stats":{"dodge":3},"moves":[{"n":"截击","s":3,"t":"one","dmg":10,"penalty":0,"fx":{}},{"n":"截断攻势","s":3,"t":"one","dmg":0,"penalty":10,"fx":{"reset":1}}]},
 g3_book_6:{"at":"awr","hands":2,"dmg":15,"ar":0,"stats":{"dodge":4},"moves":[{"n":"平射","s":3,"t":"one","dmg":15,"penalty":0,"fx":{}},{"n":"分射","s":3,"t":"all","dmg":8,"penalty":5,"fx":{}},{"n":"穿甲狙击","s":3,"t":"one","dmg":15,"penalty":10,"fx":{"pierce":100}}]},
 g1_p18:{"at":"awr","hands":2,"dmg":14,"ar":0,"stats":{"dodge":3},"moves":[{"n":"长射","s":4,"t":"one","dmg":14,"penalty":0,"fx":{}},{"n":"满弦重击","s":5,"t":"one","dmg":21,"penalty":30,"fx":{}},{"n":"拉开距离","s":2,"t":"self","dmg":0,"penalty":0,"fx":{"evade":30}}]},
 g6_book_4:{"at":"awr","hands":2,"dmg":21,"ar":0,"stats":{"dodge":6,"crit":10,"look":1},"moves":[{"n":"穿甲狙击","s":2,"t":"one","dmg":21,"penalty":0,"fx":{"pierce":100}},{"n":"稳射","s":2,"t":"one","dmg":11,"penalty":0,"fx":{"sure":1}},{"n":"分射","s":2,"t":"all","dmg":11,"penalty":5,"fx":{}},{"n":"压阵","s":2,"t":"all","dmg":0,"penalty":10,"fx":{"slow":20}}]},
 g1_p19:{"at":"awr","hands":2,"dmg":19,"ar":0,"stats":{"dodge":4},"moves":[{"n":"燃矢","s":3,"t":"one","dmg":19,"penalty":0,"fx":{"burn":2}},{"n":"火雨","s":3,"t":"all","dmg":10,"penalty":10,"fx":{"burn":2}},{"n":"引火","s":1,"t":"one","dmg":0,"penalty":5,"fx":{"burn":2}}]},
 g1_p20:{"at":"awr","hands":2,"dmg":19,"ar":0,"stats":{"dodge":3},"moves":[{"n":"疾矢","s":3,"t":"one","dmg":19,"penalty":0,"fx":{}},{"n":"割裂矢","s":3,"t":"one","dmg":19,"penalty":10,"fx":{"bleed":2}},{"n":"汲取矢","s":4,"t":"one","dmg":19,"penalty":5,"fx":{"lifesteal":25}},{"n":"静心","s":1,"t":"self","dmg":0,"penalty":0,"fx":{"focus":1}}]},
 g3_fight_1:{"at":"awr","hands":2,"dmg":23,"ar":0,"stats":{"dodge":4},"moves":[{"n":"猎羽","s":4,"t":"one","dmg":23,"penalty":0,"fx":{}},{"n":"满弦重击","s":5,"t":"one","dmg":35,"penalty":30,"fx":{}},{"n":"截断攻势","s":4,"t":"one","dmg":0,"penalty":10,"fx":{"reset":1}},{"n":"拉开距离","s":2,"t":"self","dmg":0,"penalty":0,"fx":{"evade":30}}]},
 g3_fight_17:{"at":"awr","hands":2,"dmg":22,"ar":0,"stats":{"dodge":4},"moves":[{"n":"霜矢","s":4,"t":"one","dmg":22,"penalty":0,"fx":{"freeze":1}},{"n":"重冰矢","s":5,"t":"one","dmg":33,"penalty":25,"fx":{"freeze":1}},{"n":"结霜","s":1,"t":"one","dmg":0,"penalty":-5,"fx":{"freeze":1}}]},
 g2_fight_134:{"at":"awr","hands":2,"dmg":20,"ar":0,"stats":{"dodge":5},"moves":[{"n":"碎靶矢","s":1,"t":"one","dmg":20,"penalty":0,"fx":{"pierce":100}}]},
 g1_a19:{"at":"tal","hands":1,"dmg":15,"ar":0,"stats":{"dodge":5},"moves":[{"n":"霰射","s":1,"t":"spl","dmg":15,"penalty":0,"fx":{"splash":50,"reload":1}},{"n":"鸣铳示警","s":1,"t":"one","dmg":0,"penalty":0,"fx":{"reset":1,"reload":1}},{"n":"铳柄击","s":2,"t":"one","dmg":3,"penalty":0,"fx":{}}]},
 g6_cargo_11:{"at":"awr","hands":2,"dmg":38,"ar":0,"stats":{},"moves":[{"n":"穿甲蚀刻弹","s":1,"t":"one","dmg":38,"penalty":0,"fx":{"pierce":100,"reload":1}},{"n":"要害点射","s":1,"t":"one","dmg":57,"penalty":20,"fx":{"reload":1}},{"n":"铳剑突进","s":2,"t":"one","dmg":8,"penalty":0,"fx":{}}]},
 g1_sp01:{"at":"tal","hands":1,"dmg":40,"ar":0,"stats":{"rich":20},"moves":[{"n":"御制霰弹","s":1,"t":"spl","dmg":40,"penalty":0,"fx":{"splash":50,"reload":1}},{"n":"鸣铳喝止","s":1,"t":"one","dmg":0,"penalty":0,"fx":{"reset":1,"reload":1}},{"n":"决胜一铳","s":1,"t":"one","dmg":60,"penalty":20,"fx":{"reload":1}},{"n":"铳托猛击","s":2,"t":"one","dmg":8,"penalty":0,"fx":{}}]},
 g4_fight_5:{"at":"str","hands":2,"dmg":12,"ar":0,"stats":{},"moves":[{"n":"散爆弹","s":1,"t":"all","dmg":12,"penalty":0,"fx":{"reload":1}},{"n":"燃烧弹","s":1,"t":"all","dmg":6,"penalty":20,"fx":{"burn":2,"reload":1}}]},
 g4_hand_6:{"at":"awr","hands":1,"dmg":40,"ar":0,"stats":{"dodge":5},"moves":[{"n":"黑曜贯弹","s":1,"t":"one","dmg":40,"penalty":10,"fx":{"pierce":100}}]},
 g5_raidian_1:{"at":"int","hands":2,"dmg":9,"ar":1,"stats":{},"moves":[{"n":"电弧","s":4,"t":"one","dmg":9,"penalty":0,"fx":{"shock":1}},{"n":"绝缘屏障","s":2,"t":"ally","dmg":0,"penalty":0,"fx":{"resistUp":4}}]},
 g2_fight_149:{"at":"int","hands":2,"dmg":18,"ar":1,"stats":{"crit":10,"san":1},"moves":[{"n":"雷针","s":3,"t":"one","dmg":18,"penalty":0,"fx":{"shock":1}},{"n":"全队增幅","s":3,"t":"team","dmg":0,"penalty":15,"fx":{"attackUp":15}},{"n":"过载轰击","s":5,"t":"one","dmg":40,"penalty":45,"fx":{"shock":1}}]},
 g4_fight_9:{"at":"int","hands":2,"dmg":26,"ar":1,"stats":{},"moves":[{"n":"回声术","s":3,"t":"spl","dmg":26,"penalty":0,"fx":{"splash":50}},{"n":"冰暴术","s":4,"t":"all","dmg":13,"penalty":10,"fx":{"freeze":1}},{"n":"雷暴术","s":4,"t":"all","dmg":10,"penalty":10,"fx":{"shock":1}},{"n":"火暴术","s":4,"t":"all","dmg":13,"penalty":10,"fx":{"burn":2}}]},
 g6_artifact_2:{"at":"int","hands":2,"dmg":16,"ar":1,"stats":{},"moves":[{"n":"抗性穿透","s":3,"t":"one","dmg":16,"penalty":0,"fx":{"pierce":100}},{"n":"广域脉冲","s":3,"t":"all","dmg":10,"penalty":5,"fx":{}},{"n":"单体防护","s":3,"t":"ally","dmg":0,"penalty":10,"fx":{"armorUp":5}},{"n":"时序跳跃","s":3,"t":"ally","dmg":0,"penalty":5,"fx":{"rush":1}}]},
 g1_q04:{"at":"int","hands":2,"dmg":21,"ar":1,"stats":{},"moves":[{"n":"晶羽脉冲","s":1,"t":"one","dmg":21,"penalty":0,"fx":{"pierce":100}}]},
 g1_a33:{"at":"int","hands":2,"dmg":24,"ar":1,"stats":{"crit":10,"san":1},"moves":[{"n":"能量束","s":3,"t":"one","dmg":24,"penalty":0,"fx":{}},{"n":"贯穿光束","s":4,"t":"one","dmg":43,"penalty":30,"fx":{"pierce":100}},{"n":"终结射线","s":5,"t":"one","dmg":62,"penalty":60,"fx":{}}]},
 g1_r14:{"at":"tal","hands":1,"dmg":6,"ar":1,"stats":{"rich":12},"moves":[{"n":"切牌","s":3,"t":"one","dmg":6,"penalty":0,"fx":{"pierce":100}},{"n":"晃眼","s":3,"t":"one","dmg":3,"penalty":5,"fx":{"stun":1}}]},
 g6_cargo_22:{"at":"tal","hands":1,"dmg":16,"ar":1,"stats":{"rich":15},"moves":[{"n":"破局","s":3,"t":"one","dmg":16,"penalty":0,"fx":{"pierce":100}},{"n":"抢先手","s":2,"t":"ally","dmg":0,"penalty":0,"fx":{"rush":1}},{"n":"振奋","s":3,"t":"team","dmg":0,"penalty":0,"fx":{"attackUp":15}},{"n":"移形","s":3,"t":"team","dmg":0,"penalty":5,"fx":{"evade":15}}]},
 g1_r31:{"at":"tal","hands":1,"dmg":17,"ar":1,"stats":{"xp":10,"im_cur":1},"moves":[{"n":"暗牌","s":3,"t":"one","dmg":17,"penalty":0,"fx":{}},{"n":"环舞","s":4,"t":"spl","dmg":17,"penalty":5,"fx":{"splash":50}},{"n":"谢幕重击","s":5,"t":"one","dmg":24,"penalty":25,"fx":{}}]},
 g4_res_11:{"at":"tal","hands":1,"dmg":21,"ar":1,"stats":{"rich":16},"moves":[{"n":"缓行咒","s":4,"t":"one","dmg":21,"penalty":0,"fx":{"slow":20}},{"n":"散牌","s":4,"t":"all","dmg":11,"penalty":0,"fx":{}},{"n":"回溯","s":3,"t":"one","dmg":0,"penalty":10,"fx":{"reset":1}},{"n":"全场迟滞","s":3,"t":"all","dmg":0,"penalty":10,"fx":{"slow":25}}]},
 g6_cargo_21:{"at":"tal","hands":1,"dmg":29,"ar":1,"stats":{"spd":2},"moves":[{"n":"裂纹终牌","s":1,"t":"one","dmg":29,"penalty":0,"fx":{"pierce":100}}]},
 g3_res_11:{"at":"int","hands":1,"dmg":12,"ar":1,"stats":{"im_frz":1},"moves":[{"n":"霜击","s":3,"t":"one","dmg":12,"penalty":0,"fx":{"freeze":1}},{"n":"冰风阵","s":4,"t":"all","dmg":6,"penalty":10,"fx":{"freeze":1}},{"n":"雪墙","s":3,"t":"team","dmg":0,"penalty":10,"fx":{"armorUp":3}}]},
 g1_n10:{"at":"int","hands":1,"dmg":22,"ar":1,"stats":{"im_frz":1},"moves":[{"n":"冰川冲击","s":4,"t":"one","dmg":22,"penalty":0,"fx":{"freeze":1}},{"n":"极寒风暴","s":4,"t":"all","dmg":13,"penalty":10,"fx":{"freeze":1}},{"n":"冰川护壁","s":4,"t":"team","dmg":0,"penalty":10,"fx":{"armorUp":6}},{"n":"雪崩","s":5,"t":"all","dmg":0,"penalty":20,"fx":{"stun":1}}]},
 g6_fight_22:{"at":"int","hands":2,"dmg":32,"ar":1,"stats":{},"moves":[{"n":"霜潮","s":4,"t":"one","dmg":32,"penalty":0,"fx":{"freeze":1}},{"n":"巨冰矛","s":5,"t":"one","dmg":48,"penalty":25,"fx":{"freeze":1}},{"n":"雪团齐掷","s":5,"t":"all","dmg":0,"penalty":20,"fx":{"stun":1}}]},
 g3_res_8:{"at":"int","hands":1,"dmg":14,"ar":1,"stats":{"crit":10,"san":1,"im_frz":1},"moves":[{"n":"凝冰矢","s":3,"t":"one","dmg":14,"penalty":0,"fx":{"freeze":1}},{"n":"雪球","s":2,"t":"one","dmg":0,"penalty":20,"fx":{"stun":1}},{"n":"急冻冲击","s":5,"t":"one","dmg":31,"penalty":45,"fx":{"freeze":1}}]},
 g3_fight_18:{"at":"int","hands":1,"dmg":37,"ar":1,"stats":{},"moves":[{"n":"冰晶破射","s":1,"t":"one","dmg":37,"penalty":5,"fx":{"pierce":100,"freeze":1}}]},
 g5_fight_18:{"at":"int","hands":2,"dmg":8,"ar":1,"stats":{"im_burn":1},"moves":[{"n":"点火","s":4,"t":"one","dmg":8,"penalty":0,"fx":{"burn":2}},{"n":"落火","s":4,"t":"all","dmg":4,"penalty":10,"fx":{"burn":1}},{"n":"烟幕","s":2,"t":"ally","dmg":0,"penalty":0,"fx":{"evade":15}}]},
 g1_n12:{"at":"int","hands":1,"dmg":10,"ar":1,"stats":{"crit":5,"san":1,"im_burn":1},"moves":[{"n":"引火矢","s":3,"t":"one","dmg":10,"penalty":0,"fx":{"burn":2}},{"n":"阻隔火墙","s":4,"t":"one","dmg":0,"penalty":15,"fx":{"reset":1}},{"n":"熔焰爆","s":5,"t":"one","dmg":18,"penalty":30,"fx":{"burn":3}}]},
 g1_c03:{"at":"int","hands":2,"dmg":20,"ar":1,"stats":{},"moves":[{"n":"炎爆","s":4,"t":"one","dmg":20,"penalty":0,"fx":{"burn":2}},{"n":"贯焰矢","s":5,"t":"one","dmg":30,"penalty":20,"fx":{"burn":3}},{"n":"阻隔火墙","s":4,"t":"one","dmg":0,"penalty":0,"fx":{"reset":1}}]},
 g1_c09:{"at":"int","hands":2,"dmg":22,"ar":1,"stats":{"im_burn":1},"moves":[{"n":"熔焰爆","s":3,"t":"one","dmg":22,"penalty":0,"fx":{"burn":3}},{"n":"火山雨","s":4,"t":"all","dmg":11,"penalty":10,"fx":{"burn":2}},{"n":"火墙封路","s":4,"t":"all","dmg":0,"penalty":0,"fx":{"reset":1}},{"n":"烟障","s":3,"t":"team","dmg":0,"penalty":0,"fx":{"evade":20}}]},
 g1_a48:{"at":"int","hands":1,"dmg":36,"ar":1,"stats":{},"moves":[{"n":"碎晶焰","s":1,"t":"one","dmg":36,"penalty":0,"fx":{"burn":2}}]},
 g2_grace_8:{"at":"int","hands":1,"dmg":12,"ar":1,"stats":{"crit":5,"san":1,"im_wet":1},"moves":[{"n":"水矢","s":3,"t":"one","dmg":12,"penalty":0,"fx":{"wet":1}},{"n":"静息","s":2,"t":"ally","dmg":0,"penalty":0,"fx":{"focus":1}},{"n":"洗涤","s":2,"t":"ally","dmg":0,"penalty":10,"fx":{"cleanse":1}}]},
 g5_explore_11:{"at":"int","hands":2,"dmg":12,"ar":1,"stats":{"san":1,"im_wet":1},"moves":[{"n":"激流弹","s":3,"t":"one","dmg":12,"penalty":0,"fx":{"wet":1}},{"n":"骤雨","s":4,"t":"all","dmg":6,"penalty":10,"fx":{"wet":1}},{"n":"洗涤","s":2,"t":"ally","dmg":0,"penalty":10,"fx":{"cleanse":1}},{"n":"静息","s":2,"t":"ally","dmg":0,"penalty":0,"fx":{"focus":1}}]},
 g2_fight_42:{"at":"int","hands":2,"dmg":21,"ar":1,"stats":{},"moves":[{"n":"咏潮","s":3,"t":"one","dmg":21,"penalty":0,"fx":{}},{"n":"水爆","s":3,"t":"one","dmg":21,"penalty":5,"fx":{"wet":1}},{"n":"涌潮矢","s":5,"t":"one","dmg":32,"penalty":20,"fx":{"wet":1}},{"n":"宁神","s":2,"t":"ally","dmg":0,"penalty":0,"fx":{"focus":2}}]},
 g2_curse_8:{"at":"int","hands":2,"dmg":24,"ar":1,"stats":{"san":1,"im_wet":1,"study9":1},"moves":[{"n":"潮爆","s":3,"t":"one","dmg":24,"penalty":0,"fx":{"wet":1}},{"n":"倾盆潮雨","s":4,"t":"all","dmg":12,"penalty":10,"fx":{"wet":1}},{"n":"净潮","s":3,"t":"team","dmg":0,"penalty":10,"fx":{"cleanse":1}},{"n":"万籁归宁","s":3,"t":"team","dmg":0,"penalty":-10,"fx":{"focus":2}}]},
 g2_grace_83:{"at":"int","hands":1,"dmg":46,"ar":1,"stats":{},"moves":[{"n":"碎潮晶","s":1,"t":"one","dmg":46,"penalty":0,"fx":{"wet":2}}]},
 g3_res_9:{"at":"int","hands":1,"dmg":8,"ar":1,"stats":{"san":1,"im_poi":1,"party":1,"range":1},"moves":[{"n":"轻响","s":3,"t":"one","dmg":8,"penalty":0,"fx":{}},{"n":"安抚","s":2,"t":"ally","dmg":0,"penalty":0,"fx":{"cleanse":1,"heal":3}},{"n":"守护","s":2,"t":"ally","dmg":0,"penalty":20,"fx":{"protect":1}}]},
 g4_explore_5:{"at":"int","hands":2,"dmg":9,"ar":1,"stats":{"party":1,"range":1,"regen9":1,"bane9":15},"moves":[{"n":"震铃","s":3,"t":"one","dmg":9,"penalty":0,"fx":{}},{"n":"时序跃迁","s":3,"t":"ally","dmg":0,"penalty":5,"fx":{"rush":1}}]},
 g1_q05:{"at":"int","hands":2,"dmg":14,"ar":1,"stats":{"party":1,"regen9":1,"bane9":15},"moves":[{"n":"驱散","s":2,"t":"one","dmg":14,"penalty":0,"fx":{"dispel":1}},{"n":"返音","s":2,"t":"ally","dmg":0,"penalty":0,"fx":{"cleanse":1,"heal":4}},{"n":"镜面","s":4,"t":"ally","dmg":0,"penalty":10,"fx":{"reflect":100}},{"n":"时序扭转","s":4,"t":"one","dmg":0,"penalty":10,"fx":{"reset":1}}]},
 g5_speg_1:{"at":"int","hands":1,"dmg":16,"ar":1,"stats":{"crit":10,"san":1,"im_stun":1,"party":1,"range":1},"moves":[{"n":"震铃","s":3,"t":"one","dmg":16,"penalty":0,"fx":{}},{"n":"抗术共鸣","s":2,"t":"ally","dmg":0,"penalty":5,"fx":{"resistUp":5}},{"n":"镜面","s":4,"t":"ally","dmg":0,"penalty":30,"fx":{"reflect":100}}]},
 g3_boss_2:{"at":"int","hands":2,"dmg":26,"ar":1,"stats":{},"moves":[{"n":"贯流","s":3,"t":"one","dmg":21,"penalty":0,"fx":{"pierce":100}},{"n":"回响爆破","s":3,"t":"all","dmg":13,"penalty":5,"fx":{}},{"n":"守护","s":2,"t":"ally","dmg":0,"penalty":0,"fx":{"protect":1}},{"n":"全队抢先","s":4,"t":"team","dmg":0,"penalty":10,"fx":{"rush":1}},{"n":"时序扭转","s":4,"t":"one","dmg":0,"penalty":10,"fx":{"reset":1}}]},
 g1_q03:{"at":"tal","hands":2,"dmg":6,"ar":1,"stats":{"rich":12,"range":1},"moves":[{"n":"中音","s":3,"t":"one","dmg":6,"penalty":0,"fx":{"pierce":100}},{"n":"眩音","s":3,"t":"one","dmg":3,"penalty":5,"fx":{"stun":1}}]},
 g3_fight_19:{"at":"tal","hands":2,"dmg":15,"ar":1,"stats":{"crit":8,"spd":4,"mute":6},"moves":[{"n":"驱散","s":3,"t":"one","dmg":15,"penalty":0,"fx":{"dispel":1}},{"n":"击晕","s":4,"t":"one","dmg":15,"penalty":10,"fx":{"stun":1}},{"n":"全队渐快","s":3,"t":"team","dmg":0,"penalty":0,"fx":{"speed":15}}]},
 g5_explore_13:{"at":"tal","hands":2,"dmg":16,"ar":1,"stats":{"rich":15,"range":1},"moves":[{"n":"中音","s":3,"t":"one","dmg":16,"penalty":0,"fx":{"pierce":100}},{"n":"急板","s":2,"t":"ally","dmg":0,"penalty":0,"fx":{"rush":1}},{"n":"强奏","s":3,"t":"team","dmg":0,"penalty":0,"fx":{"attackUp":30}},{"n":"轻灵舞曲","s":3,"t":"team","dmg":0,"penalty":5,"fx":{"evade":15}}]},
 g5_speg_6:{"at":"tal","hands":2,"dmg":22,"ar":1,"stats":{"crit":10,"rich":20,"range":1},"moves":[{"n":"中音","s":3,"t":"one","dmg":22,"penalty":0,"fx":{"pierce":100}},{"n":"急行合奏","s":3,"t":"team","dmg":0,"penalty":0,"fx":{"rush":1}},{"n":"极强奏","s":3,"t":"team","dmg":0,"penalty":5,"fx":{"attackUp":40}},{"n":"轻灵舞曲","s":3,"t":"team","dmg":0,"penalty":10,"fx":{"evade":20}}]},
 g1_m13:{"at":"tal","hands":2,"dmg":7,"ar":1,"stats":{"rich":8,"range":1},"moves":[{"n":"渐慢","s":2,"t":"one","dmg":7,"penalty":0,"fx":{"slow":15}},{"n":"合奏","s":4,"t":"all","dmg":4,"penalty":0,"fx":{}}]},
 g3_res_6:{"at":"tal","hands":2,"dmg":9,"ar":1,"stats":{"rich":10,"range":1},"moves":[{"n":"渐慢","s":4,"t":"one","dmg":9,"penalty":0,"fx":{"slow":20}},{"n":"合奏","s":4,"t":"all","dmg":5,"penalty":0,"fx":{}},{"n":"自由拍","s":3,"t":"one","dmg":0,"penalty":10,"fx":{"reset":1}}]},
 g5_legacy_162:{"at":"tal","hands":2,"dmg":17,"ar":1,"stats":{"rich":16,"range":1},"moves":[{"n":"雷鸣","s":3,"t":"one","dmg":21,"penalty":0,"fx":{"shock":1,"pierce":100}},{"n":"强音壁","s":3,"t":"team","dmg":0,"penalty":0,"fx":{"resistUp":5}},{"n":"雷霆鼓舞","s":3,"t":"team","dmg":0,"penalty":0,"fx":{"attackUp":50}}]},
 g4_res_6:{"at":"tal","hands":2,"dmg":25,"ar":1,"stats":{"crit":10,"rich":20,"range":1,"enc":10,"xpt":10},"moves":[{"n":"渐慢","s":4,"t":"one","dmg":25,"penalty":0,"fx":{"slow":20}},{"n":"合奏","s":4,"t":"all","dmg":13,"penalty":0,"fx":{}},{"n":"强制休止","s":5,"t":"all","dmg":0,"penalty":15,"fx":{"reset":1}},{"n":"全场渐慢","s":3,"t":"all","dmg":0,"penalty":10,"fx":{"slow":30}},{"n":"全场减弱","s":3,"t":"all","dmg":0,"penalty":10,"fx":{"armorDown":1}}]},
 g3_fight_7:{"at":"tal","hands":2,"dmg":21,"ar":1,"stats":{"rich":20},"moves":[{"n":"碎弦驱散","s":1,"t":"one","dmg":21,"penalty":0,"fx":{"dispel":1}}]},
 g1_r07:{"at":"tal","hands":2,"dmg":7,"ar":1,"stats":{"party":1,"range":1,"regen9":1,"bane9":15},"moves":[{"n":"驱散","s":3,"t":"one","dmg":7,"penalty":0,"fx":{"dispel":1}},{"n":"安眠曲","s":2,"t":"ally","dmg":0,"penalty":0,"fx":{"cleanse":1,"heal":3}},{"n":"守护","s":3,"t":"ally","dmg":0,"penalty":10,"fx":{"protect":1}}]},
 g1_a09:{"at":"tal","hands":2,"dmg":14,"ar":1,"stats":{"rich":14,"im_wet":1},"moves":[{"n":"旋律","s":4,"t":"one","dmg":14,"penalty":0,"fx":{}},{"n":"水爆","s":3,"t":"one","dmg":14,"penalty":5,"fx":{"wet":1}},{"n":"合奏宁神","s":2,"t":"team","dmg":0,"penalty":0,"fx":{"focus":2}},{"n":"洗涤","s":2,"t":"ally","dmg":0,"penalty":10,"fx":{"cleanse":1}}]},
 g1_n15:{"at":"tal","hands":2,"dmg":18,"ar":1,"stats":{"party":1,"range":1,"regen9":1},"moves":[{"n":"驱散","s":4,"t":"one","dmg":18,"penalty":0,"fx":{"dispel":1}},{"n":"破除杂音","s":3,"t":"team","dmg":0,"penalty":10,"fx":{"cleanse":1}},{"n":"镜面","s":4,"t":"ally","dmg":0,"penalty":10,"fx":{"reflect":100}},{"n":"全队渐快","s":4,"t":"team","dmg":0,"penalty":10,"fx":{"speed":25}}]},
 g2_grace_87:{"at":"tal","hands":2,"dmg":23,"ar":1,"stats":{"rich":18,"range":1,"im_frz":1},"moves":[{"n":"冰音","s":3,"t":"one","dmg":23,"penalty":0,"fx":{"freeze":1}},{"n":"暴雪合奏","s":4,"t":"all","dmg":14,"penalty":10,"fx":{"freeze":1}},{"n":"冰川之壁","s":3,"t":"team","dmg":0,"penalty":10,"fx":{"armorUp":10}},{"n":"全场渐慢","s":3,"t":"all","dmg":0,"penalty":10,"fx":{"slow":30}}]},
 g1_q23:{"at":"tal","hands":2,"dmg":37,"ar":1,"stats":{"rich":20},"moves":[{"n":"破音","s":1,"t":"one","dmg":37,"penalty":0,"fx":{"weak":1}}]}
};
/* 规则与显示共享同一份武器资料。战斗内防御、延迟均在每次命中时读取。 */
const AFFINITY9={g5_fight_11:['飞行','hlbird xdpeng syufo gopro'],g1_a24:['水生','krak krat hvyslr divman liprr dssbr dsubrl'],g1_a16:['雷电','gopro syufo emppnt'],g1_a15:['重甲','smgrd dushld icebrk mdrock dekght dekght2']};
AFFINITY9.g2_fight_42=AFFINITY9.g1_a24;
AFFINITY9.g5_fight_18=AFFINITY9.g1_c09=['冰霜','snslime xdsnow frostd icebrk smgia'];
AFFINITY9.g5_legacy_162=['灼热','mhslim emppnt dumage skulsr lslime'];
const RELIC_FOE9=['不死','zomsbr mlasrt sgkill demon demonk csphtm'];
const FN9={pierce:'穿透双防',reset:'跳过下次行动并打断蓄力',freeze:'霜冻 · 承伤 +25%',stun:'晕眩',shock:'感电',wet:'潮湿 · 压制免疫',weak:'虚弱',blind:'致盲',armorDown:'双防减半',rush:'立即提前行动',taunt:'嘲讽',protect:'抵挡下一击',cleanse:'净化负面状态',dispel:'驱散屏障与强化',reflect:'抵挡并反射下一击',magic:'转法术',reload:'击发后需装填',sure:'基础必中'};
const sn9=(k,v)=>FN9[k]||({slow:'减速 '+v+'%',speed:'加速 '+v+'%',evadeDown:'闪避 −'+v+'%',evade:'闪避 +'+v+'%',bleed:'流血 '+v,burn:'灼燃 '+v,splash:'溅射 '+v+'%',attackUp:'攻击 +'+v+'%',armorUp:'防御 +'+v,resistUp:'法抗 +'+v,heal:'生命 +'+v,focus:'理智 +'+v,lifesteal:'吸血 '+v+'%'})[k];
const FSTAT9={teamDef9:'全队防御',steady:'稳固格挡率',reflect9:'受击反伤',crit:'暴击率',dodge:'闪避',critd:'暴伤',def:'防御',res:'法抗',range:'支援距离',look:'视野',rich:'源石锭收入',xp:'经验',san:'理智上限',xpt:'队友经验',enc:'鼓舞补格',mute:'异常敌人命中降低',riposte9:'受击反击率'};
const weaponStats9=(o,id)=>Object.entries(o.st).map(([k,v])=>{
 if(k.startsWith('im_'))return '免疫'+(IMN[k.slice(3)]||'晕眩');
 if(k==='bane9')return '对'+(AFFINITY9[id]||RELIC_FOE9)[0]+'伤害 +'+v+'%';
 return ({study9:'再专注',regen9:'野外自愈',party:'群体用药',door:'强行破门',break9:'全失手易损',busk:'街头巡演'})[k]||
 (AT[k]||FSTAT9[k]||k)+(v>0?' +':' ')+v+(['crit','critd','dodge','xp','xpt','rich','enc','mute','steady','riposte9'].includes(k)?'%':'')
}).join('，');
// 练习长杖采用已有长枪的图标，独立的招式和精炼档位，只由流浪者携带入场。
GEAR_.g_wander12={ic:'1/m21',n:'削尖的行杖',r:1,k:'w',kd:'lance',lk:'starter12'};
ARMORY9.g_wander12={at:'str',hands:1,dmg:7,ar:0,stats:{},moves:[
 {n:'试探刺击',s:2,t:'one',dmg:7,penalty:0,fx:{}},
 {n:'蓄力突刺',s:3,t:'one',dmg:9,penalty:10,fx:{pierce:100}}]};

// 招式的基准倍率、检定格数、完美效果和判定减值。沿用现有书面招式、装填和精炼结算。
const TECH12={
 hew:['蓄势重斩',4,'one',1.44,{},15],smash:['过载打击',5,'one',1.52,{stun:1},20],
 quake:['震地',5,'spl',1.08,{splash:60,slow:20},15],cleave:['横扫',4,'spl',1,{splash:55},10],
 slash:['连环劈斩',3,'multi',1.2,{},10],cut:['刃口追击',3,'one',1.2,{bleed:1},10],
 bleed:['撕裂',3,'one',.95,{bleed:2},10],stab:['找准空隙',3,'one',.86,{pierce:100},5],
 pierce:['贯穿',4,'one',1.12,{pierce:100},15],breach:['穿透术式',4,'one',1,{pierce:100},10],
 crush:['击碎护甲',3,'one',.72,{armorDown:1},10],feint:['虚晃',2,'one',.75,{evadeDown:20}],
 stun:['震荡',3,'one',.75,{stun:1},10],lock:['截断进攻',4,'one',.56,{reset:1},15],
 fire:['灼蚀',3,'one',1,{burn:2},5],blaze:['燎原',4,'spl',.91,{burn:2,splash:60},15],
 frost:['凝霜',3,'one',.86,{freeze:1},10],blizzard:['风雪',5,'all',.67,{freeze:1},15],
 shock:['电弧',3,'one',.89,{shock:1},5],storm:['连锁放电',5,'spl',.98,{splash:60,shock:1},15],
 slow:['拖延',3,'one',.78,{slow:25},5],soak:['浸透',3,'one',.76,{wet:1}],
 wave:['大潮',4,'spl',.9,{splash:50,wet:1},10],blind:['障目',3,'one',.69,{blind:1},5],
 dispel:['瓦解',3,'one',.91,{dispel:1}],strip:['屏障失效',4,'all',.58,{dispel:1},10],
 drain:['汲取',4,'one',1,{lifesteal:20},10],weak:['衰竭',3,'one',.72,{weak:1},5],
 void:['塌缩',5,'all',.65,{armorDown:1},15],volley:['散射箭雨',4,'all',.65,{},10],
 butt:['铳托打击',2,'one',.34,{}],blast:['破片弹',4,'spl',.85,{splash:65,reload:1},10],
 fireblast:['焰火齐发',4,'all',.68,{burn:2,reload:1},10],siege:['重型破甲弹',5,'one',1.2,{reload:1,pierce:100},20],
 guard:['掩护阵线',3,'team',0,{armorUp:3}],ward:['抵抗术式',3,'team',0,{resistUp:4}],
 order:['冲锋号令',4,'team',0,{attackUp:25},5],haste:['提速',3,'team',0,{speed:15}],
 rush:['抢占先机',3,'ally',0,{rush:1},5],evade:['错步闪身',2,'self',0,{evade:30}],
 dance:['轻盈舞步',4,'team',0,{evade:15},5],calm:['凝神',3,'ally',0,{focus:1}],
 rally:['休止符',4,'team',0,{focus:1},10],cleanse:['急救处理',2,'ally',0,{cleanse:1}],
 wash:['涤净',4,'team',0,{cleanse:1}],purge:['澄清',3,'ally',0,{cleanse:1,heal:2}],
 mend:['安抚',3,'ally',0,{heal:4}],healall:['生命共鸣',4,'team',0,{heal:3},10],
 protect:['防护',3,'ally',0,{protect:1},5],reflect:['还击',4,'self',0,{reflect:100},10],
 mirror:['折射屏障',4,'ally',0,{reflect:100},15],parry:['招架',2,'self',0,{protect:1}]
};
// 远征军械。编号固定，排序不会影响存档。每行依次为编号、名称、市场层级、面板伤害、
// 持握、造型、专精、检定、法术、主招、追加招式、常驻属性。形制与专精分离，沿用职业加成。
const ARSENAL12=[
 // 术典
 ['g12_tome00','赫默的实验手册',1,8,2,'book','drone','int',1,'传导实验','dispel',{res:1}],
 ['g12_tome02','积尘的勘探日志',1,7,2,'book','drone','int',1,'尘浪','blind',{look:1}],
 ['g12_tome05','莱塔尼亚习题集',1,9,2,'book','drone','int',1,'练习音阶','calm',{}],
 ['g12_tome06','鎏金律法抄本',2,15,2,'book','drone','int',1,'戒律','shock ward',{rich:8}],
 ['g12_tome08','高塔谐振谱',3,21,2,'book','drone','int',1,'过载波束','breach purge',{san:1}],
 ['g12_tome12','天灾观测簿',2,16,2,'book','drone','int',1,'云间放电','shock storm',{}],
 ['g12_tome13','黑钢装甲图鉴',2,14,2,'book','drone','int',1,'钢页斜切','crush guard',{def:2}],
 ['g12_tome17','远望台全景仪',4,25,2,'orb','drone','int',1,'同步观测','lock strip haste',{look:1,res:3}],
 ['g12_tome18','万伏电弧图集',3,22,2,'book','drone','int',1,'带电粒子','shock storm rush',{im_shock:1}],
 // 战斧
 ['g12_axe00','北地伐木斧',1,11,2,'axe','heavy','str',0,'砍伐','hew',{door:1}],
 ['g12_axe01','乌萨斯先遣战斧',2,17,2,'axe','heavy','str',0,'开道','cleave bleed',{door:1}],
 ['g12_axe03','玻利瓦尔投斧',1,12,1,'axe','heavy','str',0,'近掷','cut',{crit:3,break9:1,door:1}],
 ['g12_axe04','深矿破壁斧',3,24,2,'axe','heavy','str',0,'开山','smash crush',{def:2,door:1}],
 ['g12_axe05','多索雷斯救援斧',3,21,1,'axe','heavy','str',0,'红线','fire blaze',{im_burn:1,door:1}],
 ['g12_axe06','萨卡兹蚀刻巨斧',4,31,2,'greataxe','heavy','str',0,'裂地斩','crush quake drain',{crit:5,break9:1,door:1}],
 ['g12_axe07','雪原兽骨斧',2,20,2,'greataxe','heavy','str',0,'断骨','cleave smash',{break9:1,door:1}],
 // 刀剑
 ['g12_blade01','东国道场木刀',1,8,2,'blade','blade','str',0,'素振','guard',{dodge:3}],
 ['g12_blade02','矿工的钝刀',1,7,1,'knife','rapier','vit',0,'挑刺','bleed',{}],
 ['g12_blade03','退役巡防短剑',1,9,1,'blade','blade','str',0,'平斩','stab',{}],
 ['g12_blade04','边检员的折刀',1,10,1,'knife','rapier','vit',0,'剜切','feint',{crit:3}],
 ['g12_blade05','荒地卷刃刀',1,9,1,'blade','blade','str',0,'拖斩','cut',{}],
 ['g12_blade07','拓荒者斩铁剑',1,12,2,'greatsword','blade','str',0,'下劈','hew',{}],
 ['g12_blade09','龙门船工钩刃',2,14,1,'blade','blade','str',0,'勾割','lock slow',{}],
 ['g12_blade10','维多利亚手半剑',2,16,2,'greatsword','blade','str',0,'破势','hew guard',{}],
 ['g12_blade14','铁卫阔刃',2,17,1,'blade','blade','str',0,'开锋','cut protect',{def:1}],
 ['g12_blade15','灰岩铳剑',3,22,2,'greatsword','blade','str',0,'破岩','slash fire',{def:2}],
 ['g12_blade16','卡西米尔大剑',3,23,2,'greatsword','blade','str',0,'冲锋横斩','quake hew',{def:2}],
 ['g12_blade18','飞羽军礼刀',2,16,1,'blade','blade','str',0,'落刀','stab reflect',{dodge:4}],
 ['g12_blade19','翠玉源石锯',3,20,2,'saw','blade','str',0,'振荡切割','bleed cleave',{spd:4}],
 ['g12_blade20','甲板水手弯刀',2,16,1,'blade','blade','tal',0,'挂帆','cut soak',{rich:10}],
 ['g12_blade22','骑士团授勋剑',4,27,1,'blade','blade','str',0,'荣誉直刺','guard pierce order',{crit:5,def:2}],
 ['g12_blade23','虚像短刃',2,15,1,'knife','rapier','int',1,'切入','dispel evade',{dodge:5}],
 ['g12_blade24','荒原追猎刀',3,22,1,'knife','rapier','awr',0,'猎痕','lock bleed rush',{range:1}],
 ['g12_blade25','拾荒者拼装刀',1,10,1,'blade','blade','str',0,'侧切','feint',{}],
 ['g12_blade26','刻印术剑',3,21,1,'blade','blade','int',1,'释能斩','breach strip ward',{res:3}],
 ['g12_blade27','高塔引雷刃',4,28,2,'greatsword','blade','str',0,'天际线','shock storm pierce',{im_shock:1}],
 ['g12_blade28','雷神工业电刀',3,21,1,'blade','blade','str',0,'脉冲电切','shock stab',{spd:4}],
 ['g12_blade29','红雾巨刃',4,30,2,'greatsword','blade','str',0,'赤刃','drain bleed cleave',{crit:6}],
 ['g12_blade30','裂隙相位剑',4,27,1,'blade','blade','int',1,'相位切割','dispel void mirror',{res:3}],
 ['g12_blade31','熔芯长刀',3,22,1,'blade','blade','str',0,'热切','fire blaze',{im_burn:1}],
 ['g12_blade32','冰原守夜剑',4,29,2,'greatsword','blade','str',0,'暮色斩','frost guard quake',{def:3}],
 ['g12_blade33','霜叶寒锋',3,20,1,'blade','blade','str',0,'降温','frost slow',{im_frz:1}],
 ['g12_blade34','黑曜链锯',4,30,2,'saw','blade','str',0,'锯齿撕裂','bleed crush quake',{crit:6}],
 ['g12_blade35','枯庭长剑',3,25,2,'greatsword','blade','str',0,'荆棘横斩','drain bleed weak',{break9:1}],
 ['g12_blade36','叙拉古袖刀',1,9,1,'knife','rapier','spd',0,'背刺','cut',{spd:2}],
 ['g12_blade40','蓝晶护剑',3,22,1,'blade','blade','str',0,'凝晶刺','frost protect dispel',{res:3}],
 ['g12_blade41','竞技场护身匕首',1,10,1,'knife','rapier','vit',0,'贴身刺击','parry',{def:1}],
 // 钝器
 ['g12_blunt01','荒地硬木棍',1,9,1,'club','heavy','str',0,'抡击','hew',{}],
 ['g12_blunt02','矿区破甲镐',1,11,1,'pick','heavy','str',0,'凿击','pierce',{}],
 ['g12_blunt03','愚人号破冰镐',1,13,2,'pick','heavy','str',0,'破冰','cut crush',{break9:1}],
 ['g12_blunt04','驻防棱锤',2,14,1,'club','heavy','str',0,'棱击','stun',{def:1}],
 ['g12_blunt05','铸造间战锤',2,17,2,'heavy','heavy','str',0,'锻打','smash quake',{}],
 ['g12_blunt06','岩角兽腿骨',2,19,2,'club','heavy','str',0,'拖砸','stun cleave',{break9:1}],
 ['g12_blunt07','铁棘晨星',2,16,1,'mace','heavy','str',0,'轮击','bleed crush',{}],
 ['g12_blunt08','阿斯卡纶叶锤',2,15,1,'mace','heavy','str',0,'棱叶挥击','stun slow',{res:1}],
 ['g12_blunt09','黑钢攻城锤',3,24,2,'heavy','heavy','str',0,'攻坚','smash quake',{door:1}],
 ['g12_blunt10','金桂赛会锤',4,29,2,'heavy','heavy','str',0,'金杯重击','quake order smash',{def:2}],
 ['g12_blunt11','驮兽骨棒',1,12,1,'club','heavy','str',0,'短抡','stun',{break9:1}],
 ['g12_blunt12','征战骑士权锤',3,22,1,'mace','heavy','str',0,'盾侧锤','guard stun reflect',{break9:1}],
 ['g12_blunt13','赤角骨锤',3,25,2,'club','heavy','str',0,'断角冲撞','drain bleed',{break9:1}],
 ['g12_blunt14','巨兽肋骨',3,26,2,'club','heavy','str',0,'压制','cleave quake',{break9:1}],
 ['g12_blunt16','感电执法锤',3,20,1,'mace','heavy','str',0,'放电锤击','shock smash',{im_shock:1}],
 ['g12_blunt18','拆迁办夯锤',4,32,2,'heavy','heavy','str',0,'夯实','crush stun quake',{door:1,spd:-4}],
 ['g12_blunt19','游园会气锤',1,9,1,'heavy','heavy','luk',0,'试手','rush blind',{luk:4}],
 ['g12_blunt20','废轨螺帽锤',1,11,1,'mace','heavy','str',0,'砸击','crush',{break9:1}],
 // 弓弩
 ['g12_bow02','矿洞短弓',1,9,2,'bow','bow','awr',0,'贴弦射','lock',{}],
 ['g12_bow08','荒地劫掠弓',2,16,2,'bow','bow','awr',0,'快射','bleed volley',{break9:1}],
 ['g12_bow10','高地强弓',2,18,2,'bow','bow','awr',0,'引满','pierce slow',{}],
 ['g12_bow12','拾荒者速射弩',1,11,2,'bow','bow','spd',0,'掠影箭','feint',{break9:1}],
 ['g12_bow13','银灰复弓',2,16,2,'bow','bow','awr',0,'银弦穿射','pierce rush',{crit:4}],
 ['g12_bow15','无声袖弩',3,22,1,'bow','bow','awr',0,'暗袭','cut blind evade',{dodge:5,break9:1}],
 ['g12_bow17','乌萨斯钢臂弓',2,19,2,'bow','bow','str',0,'破阵箭','crush volley',{def:1}],
 ['g12_bow21','电容脉冲弓',3,21,2,'bow','bow','awr',0,'线圈箭','shock storm',{im_shock:1}],
 ['g12_bow23','哨塔守望弓',4,27,2,'bow','bow','awr',0,'长风一矢','pierce volley lock',{look:1,crit:5}],
 ['g12_bow26','晶蓝折光弓',3,23,2,'bow','bow','awr',0,'棱镜箭','frost pierce purge',{res:2}],
 ['g12_bow27','先民猎兽弓',4,30,2,'bow','bow','awr',0,'追猎箭','bleed pierce volley',{crit:7,break9:1}],
 // 双持
 ['g12_dual01','龙门双拐',1,10,2,'batons','heavy','spd',0,'交替打击','stun',{}],
 ['g12_dual02','卷刃双刀',1,12,2,'dual','rapier','str',0,'错步斩','cut',{}],
 ['g12_dual03','袖中双刃',2,15,2,'dual','rapier','spd',0,'穿梭刺','bleed evade',{spd:3}],
 ['g12_dual04','拳赛双棍',2,16,2,'batons','heavy','str',0,'左右摆击','stun smash',{}],
 ['g12_dual06','拓荒者双斧',2,18,2,'axes','heavy','str',0,'交叉劈','cleave bleed',{door:1}],
 ['g12_dual07','双刃开道刀',2,17,2,'dual','rapier','str',0,'反手连斩','cut cleave',{}],
 ['g12_dual08','车间双锤',3,23,2,'hammers','heavy','str',0,'锻铁连击','crush quake stun',{def:1}],
 ['g12_dual10','嘉年华沙槌',2,14,2,'shakers','horn','tal',1,'双拍重音','haste cleanse dance',{busk:1}],
 ['g12_dual11','青玉双锋',3,21,2,'dual','rapier','str',0,'飞燕斩','bleed stab mirror',{spd:4}],
 ['g12_dual12','毒针双刃',3,22,2,'dual','rapier','str',0,'穿刺连击','weak bleed',{crit:5}],
 ['g12_dual13','东国双钗',3,21,2,'dual','rapier','str',0,'双钗突刺','parry reflect crush',{dodge:4}],
 // 徒手
 ['g12_fist00','徒手格斗',1,5,1,'fist','heavy','vit',0,'直拳','',{}],
 // 铳械
 ['g12_gun00','信使护身铳',1,16,1,'pistol','gun','tal',0,'速射','butt',{}],
 ['g12_gun03','青铜舰炮',2,26,2,'cannon','gun','str',0,'炮击','blast butt',{spd:-3}],
 ['g12_gun04','西境老铳',1,18,2,'gun','gun','awr',0,'瞄射','butt',{}],
 ['g12_gun05','庆典礼花铳',3,31,2,'gun','gun','tal',0,'散射','fireblast butt',{rich:10}],
 ['g12_gun06','铁甲列车重炮',4,41,2,'cannon','gun','str',0,'穿甲炮','blast siege butt',{spd:-5}],
 // 乐器
 ['g12_lute02','巡演练习琴',1,10,2,'lute','score','tal',1,'拨弦鼓点','haste',{}],
 ['g12_lute04','萨尔贡长颈琴',1,9,2,'lute','score','tal',1,'尘沙调','slow',{}],
 ['g12_lute05','翠竹小弦琴',1,11,2,'lute','score','tal',1,'空山回声','rush',{busk:1}],
 ['g12_lute06','铆钉电吉他',2,16,2,'guitar','horn','tal',1,'失真扫弦','stun order',{}],
 ['g12_lute07','高塔低音琴',2,15,2,'lute','score','tal',1,'低频和弦','weak purge',{}],
 ['g12_lute08','商队彩饰琴',2,14,2,'lute','score','tal',1,'琴弦弹跳','haste dance',{rich:10}],
 ['g12_lute09','青玉小调琴',3,19,2,'lute','score','tal',1,'清音','dispel cleanse haste',{spd:3}],
 ['g12_lute11','莱塔尼亚长弦琴',2,16,2,'lute','score','tal',1,'巴松低音','crush calm',{}],
 ['g12_lute12','银弦琉特琴',2,16,2,'lute','score','tal',1,'回旋段','purge ward',{res:2}],
 ['g12_lute13','铁卫行军琴',2,17,2,'lute','horn','tal',1,'进行曲','order guard',{def:2}],
 ['g12_lute14','沙地镶花琴',3,20,2,'lute','score','tal',1,'拂弦慢板','slow haste mend',{busk:1}],
 ['g12_lute17','汐斯塔珠母琴',3,21,2,'lute','song','tal',1,'海风和弦','soak wash calm',{san:1}],
 ['g12_lute18','白骨弦琴',3,23,2,'lute','card','tal',1,'裂音','weak drain',{break9:1}],
 ['g12_lute19','象牙白室内琴',3,21,2,'lute','song','tal',1,'终止式','dispel mend guard',{res:2}],
 ['g12_lute22','雪境风琴',3,20,2,'lute','score','tal',1,'雪落','frost slow',{im_frz:1}],
 ['g12_lute23','燎原电吉他',3,22,2,'guitar','horn','tal',1,'爆音','fire blaze order',{im_burn:1}],
 ['g12_lute26','血色狂想曲',4,27,2,'guitar','card','tal',1,'杂音干扰','drain weak void',{crit:4}],
 ['g12_lute29','黑曜四弦琴',4,26,2,'lute','score','tal',1,'黑色颤音','strip haste rally',{res:3}],
 ['g12_lute31','先民颂诗琴',4,28,2,'lute','song','tal',1,'遥远的回声','rush healall order',{busk:1,break9:1}],
 ['g12_lute32','维多利亚花饰琴',2,15,2,'lute','score','tal',1,'独奏快板','rush order',{rich:8}],
 // 长柄
 ['g12_spear00','荒野狩猎矛',1,9,1,'lance','lance','awr',0,'直刺','bleed',{}],
 ['g12_spear01','鬃兽猎枪',1,12,2,'lance','lance','awr',0,'拦截刺','stab',{}],
 ['g12_spear02','钝头练习矛',1,8,1,'lance','lance','awr',0,'点刺','stun',{break9:1}],
 ['g12_spear04','尖钉拒马杆',1,11,2,'lance','lance','awr',0,'突进','cut',{}],
 ['g12_spear05','轻骑短矛',1,10,1,'lance','lance','awr',0,'短突','stab',{spd:2}],
 ['g12_spear06','农场干草叉',1,12,2,'trident','lance','awr',0,'叉刺','lock',{break9:1}],
 ['g12_spear07','雪地长柄刀',2,16,2,'glaive','lance','awr',0,'平扫','cleave slow',{}],
 ['g12_spear08','移动城戍卫矛',2,16,1,'lance','lance','awr',0,'长驱','guard stab',{}],
 ['g12_spear09','荒地掠阵刀',2,19,2,'glaive','lance','awr',0,'钩镰斩','bleed lock',{break9:1}],
 ['g12_spear10','砾鳞骨叉',2,17,2,'trident','lance','awr',0,'倒刺','bleed soak',{}],
 ['g12_spear11','竞技场骑枪',2,18,2,'lance','lance','awr',0,'挑枪','pierce hew',{}],
 ['g12_spear12','银枪天马',3,21,1,'lance','lance','awr',0,'银翼穿刺','stab order',{def:2}],
 ['g12_spear13','汐斯塔捕鱼叉',2,14,1,'trident','lance','awr',0,'捕捞刺','soak lock',{}],
 ['g12_spear14','金穗长枪',3,22,2,'lance','lance','awr',0,'扬穗突刺','pierce guard order',{rich:10}],
 ['g12_spear15','收割者战镰',3,23,2,'scythe','lance','awr',0,'回钩斩','cleave bleed',{crit:5}],
 ['g12_spear16','近海镀金三叉戟',3,22,2,'trident','lance','awr',0,'退潮','soak wave purge',{res:2}],
 ['g12_spear18','炎国玉锋槊',3,21,1,'lance','lance','awr',0,'游龙刺','evade pierce',{spd:4}],
 ['g12_spear20','熔渣收割镰',3,23,2,'scythe','lance','awr',0,'熔解斩','fire blaze drain',{im_burn:1}],
 ['g12_spear22','雇佣兵长柄斧',2,18,2,'glaive','lance','str',0,'断路','cleave smash',{door:1}],
 ['g12_spear23','电涌骑枪',3,23,2,'lance','lance','awr',0,'触电冲锋','shock storm',{crit:4}],
 ['g12_spear24','旋流刃',3,22,2,'glaive','lance','awr',0,'旋刃','cleave evade lock',{dodge:4}],
 ['g12_spear25','剃刀长戟',4,29,2,'glaive','lance','awr',0,'侧翼斩','bleed pierce quake',{crit:6}],
 ['g12_spear26','黑曜重矛',4,28,2,'lance','lance','awr',0,'黑羽突刺','drain stab guard',{def:3}],
 ['g12_spear27','守誓者长枪',4,30,2,'lance','lance','awr',0,'一线贯通','pierce order reflect',{res:3}],
 ['g12_spear28','古战场残矛',4,31,2,'lance','lance','awr',0,'逆锋穿刺','cleave bleed hew',{break9:1}],
 ['g12_spear29','矿道标枪',1,9,1,'lance','lance','awr',0,'掷矛','feint',{}],
 ['g12_spear30','铁片绑矛',1,10,2,'lance','lance','awr',0,'顶刺','guard',{}],
 // 法杖
 ['g12_staff00','老城手杖',1,8,1,'cane','staff','int',1,'敲击','slow',{}],
 ['g12_staff01','旧式授仪杖',1,10,1,'wand','staff','int',1,'昔日威仪','ward',{}],
 ['g12_staff02','训练短棍',1,10,2,'pole','lance','awr',0,'横打','guard',{}],
 ['g12_staff03','哨兵铁棍',2,16,2,'pole','lance','awr',0,'铁棍直击','stun cleave',{}],
 ['g12_staff04','寒气导流杖',2,15,2,'staff','ice','int',1,'寒风','frost slow',{}],
 ['g12_staff05','莱茵实验棒',1,9,1,'wand','staff','int',1,'取样','dispel',{}],
 ['g12_staff07','翡翠源石杖',3,20,2,'staff','staff','int',1,'翠光谐振','cleanse rush',{san:1}],
 ['g12_staff08','移动施术架',2,16,2,'staff','staff','int',1,'术式展开','breach calm',{}],
 ['g12_staff09','大术师指挥杖',3,22,2,'staff','staff','int',1,'交响波动','dispel order ward',{res:2}],
 ['g12_staff12','黑森林紫杉杖',2,15,2,'staff','bell','int',1,'林间回声','slow mend',{}],
 ['g12_staff13','竹节导能杖',2,14,2,'staff','staff','int',1,'回音术','rush cleanse',{spd:3}],
 ['g12_staff15','抛光折射杖',2,16,2,'staff','staff','int',1,'折射光束','blind reflect',{}],
 ['g12_staff16','高温熔芯杖',4,28,2,'staff','staff','int',1,'熔火涡旋','fire blaze breach',{im_burn:1}],
 ['g12_staff18','失控的增幅器',3,24,2,'staff','drone','int',1,'相位激发','shock void',{crit:5}],
 ['g12_staff21','高塔学监权杖',3,22,2,'staff','staff','int',1,'训诫','stun order protect',{def:2}],
 ['g12_staff22','黑曜导杆',4,26,1,'wand','staff','int',1,'黑晶投射','drain dispel breach',{res:3}],
 ['g12_staff23','雷暴聚能杖',4,27,2,'staff','drone','int',1,'闪电链','shock storm strip',{im_shock:1}],
 ['g12_staff24','黑晶源石长杖',4,29,2,'staff','staff','int',1,'暗流爆发','breach void drain',{crit:6}],
 ['g12_staff25','先民观星杖',4,30,2,'staff','staff','int',1,'星际偏转','strip rush void',{look:1}],
 ['g12_staff26','宿舍扫帚',1,8,2,'broom','staff','int',1,'扬灰','blind',{}],
 ['g12_staff27','会飞的清扫器',2,18,2,'broom','staff','int',1,'旋风清扫','rush purge',{break9:1}],
 ['g12_staff28','废料引导杖',1,10,2,'staff','staff','int',1,'碎石飞弹','crush',{}],
 ['g12_staff29','冻原冰晶杖',3,21,2,'staff','ice','int',1,'冰晶冲击','frost blizzard ward',{im_frz:1}],
 ['g12_staff30','荒野藤杖',2,15,2,'staff','bell','int',1,'藤蔓缠绕','lock healall',{}],
 ['g12_staff31','拼接法杖',1,9,2,'staff','staff','int',1,'试验射线','fire',{}],
 // 火炬
 ['g12_torch00','勘探队照明棒',1,9,1,'torch','heavy','str',0,'火星飞溅','fire',{look:1,break9:1}],
 ['g12_torch01','天灾信标火炬',2,17,1,'torch','heavy','str',0,'引燃','fire blaze',{look:1,im_burn:1,break9:1}],
 // 短杖
 ['g12_wand00','星象指示棒',1,10,1,'wand','drone','int',1,'星芒','blind',{}],
 ['g12_wand01','见习术师短杖',1,9,1,'wand','drone','int',1,'术式起手','calm',{}],
 ['g12_wand04','南境竹杖',2,14,1,'wand','bell','int',1,'竹叶切割','cleanse rush',{}],
 ['g12_wand06','星火点燃器',3,20,1,'wand','staff','int',1,'星火燎原','fire blaze ward',{im_burn:1}],
 ['g12_wand08','高塔随身术杖',2,16,1,'wand','drone','int',1,'法术脉冲','dispel protect',{}],
 ['g12_wand11','嘉年华糖杖',2,15,1,'lolli','bell','int',1,'甜蜜冲击','stun mend',{luk:5}],
 ['g12_wand12','黑曜折光短杖',4,25,1,'wand','drone','int',1,'暗蚀射线','breach drain strip',{crit:5}],
];
const FAMILY12={tome:'术典',axe:'战斧',blade:'刀剑',blunt:'钝器',bow:'弓弩',dual:'双持',fist:'徒手',gun:'铳械',lute:'乐器',spear:'长柄',staff:'法杖',torch:'火炬',wand:'短杖'};
for(const [id,n,r,dmg,hands,form,kd,at,ar,first,modes,stats] of ARSENAL12){
 const family=id.slice(4,-2),gun=family==='gun',fist=family==='fist';
 const multi=family==='dual'&&form!=='shakers',count=multi?2:r<=1?2:r===4||gun&&hands===2?4:3;
 const moves=[{n:first,s:count,t:multi?'multi':'one',dmg,penalty:0,fx:gun?{reload:1}:{}}];
 if(modes)for(const key of modes.split(' ')){
  const [n,s,t,p,fx,penalty=0]=TECH12[key];
  moves.push({n,s,t,dmg:Math.round(dmg*p),penalty,fx:{...fx}})
 }
 const a={at,hands,dmg,ar,stats,moves};
 const o=GEAR_[id]={k:'w',ic:id,n,r,kd,form12:form,type12:FAMILY12[family]};
 if(fist){o.spare=1;o.profile9=a}else ARMORY9[id]=a
}
// 武器卡面的六阶品质。r 仍是原版经济与掉落使用的四档索引，藏品继续读 RAR。
const QUALITY12=Object.freeze([null,...[
 ['普通','白','#f3f3eb'],['精良','绿','#80e893'],['稀有','蓝','#70bcff'],
 ['史诗','紫','#cf9aff'],['传说','金','#ffce5b'],['神话','红','#ff666a']
].map(([n,hue,color],i)=>Object.freeze({rank:i+1,n,hue,color}))]);
function weaponGrade12(o,a){
 if(o.spare||o.r===1)return QUALITY12[1];
 const versatile=a.moves.length>=4;
 if(o.r===2)return QUALITY12[versatile?3:2];
 if(o.r===3)return QUALITY12[versatile||Object.keys(a.stats||{}).length>=2?4:3];
 return QUALITY12[o.lk==='leg1'?6:5]
}
for(const [id,o] of Object.entries(GEAR_)){
 if(o.k!=='w')continue;
 let a=ARMORY9[id]||o.profile9;
 if(o.spare&&!a){
  // 应急武器沿用同系入门武器首招，去掉稀有词条。不会从破损中获利。
  const w=Object.keys(ARMORY9).find(k=>!GEAR_[k].form12&&GEAR_[k].kd===o.kd&&!GEAR_[k].brk&&GEAR_[k].r===1);
  const z=ARMORY9[w]||ARMORY9[Object.keys(ARMORY9).find(k=>GEAR_[k].kd===o.kd)];
  const dmg=Math.min(8,z.dmg);
  a={...z,dmg,stats:{},moves:[{n:'应急打击',s:Math.max(2,z.moves[0].s),t:'one',dmg,fx:{}}]};
 }
 if(!a)throw Error('武器未登记 '+id);
 const st={...a.stats};
 if(st.axe9){delete st.axe9;st.door=1}
 if(['g1_a24','g2_fight_42','g5_fight_18','g1_c09','g5_legacy_162'].includes(id))st.bane9=25;
 if(id==='g2_fight_42')st.study9=1;
 if(id==='g6_fight_24')Object.assign(st,{steady:10,teamDef9:2,im_stun:1});
 if(id==='g5_fight_6')st.reflect9=6;
 if(id==='g1_n23')st.break9=1;
 if(o.kd==='bow'&&!o.spare)st.range=1;
 if(st.break9)o.breakable9=1;
 delete o.gr;delete o.max;delete o.e;delete o.imt;
 Object.assign(o,{id9:id,profile9:a,quality12:weaponGrade12(o,a),dmg:a.dmg,st,on:{},kind9:{...KIND[o.kd],cn:o.type12||KIND[o.kd].cn,at:a.at,ar:a.ar,mv:a.moves}});
 o.d=[o.spare?(o.form12==='fist'?'武器损坏后暂以双拳迎敌，可从背包换装':'破损后的应急武器'):o.brk?BRK:'',weaponStats9(o,id),a.moves.some(z=>z.fx?.reload)?'击发后须花一次行动装填铳弹':''].filter(Boolean).join('。');
}
const grip9=o=>o?.profile9?o.profile9.hands===2:TWOH.includes(o?.kd);
const weaponKind9=o=>o.kind9||KIND[o.kd];
const fxText9=(v,fx)=>{
 const e=Object.entries(fx).filter(([k])=>!['reload','magic','sure'].includes(k)).map(([k,n])=>sn9(k,n));
 return [v.dmg?v.dmg+(v.ar?' 法术':' 物理'):'',v.penalty?'命中 '+(v.penalty>0?'−':'+')+Math.abs(v.penalty)+'%':'',fx.sure?FN9.sure:'',e.length?'完美 · '+e.join('、'):'',fx.reload?FN9.reload:''].filter(Boolean).join('　')
};
function makeMove9(g,z,game,m,fresh=game.balance24,baseDmg=null){
 const x={...(z.fx||{})},a=g.profile9;
 if(!game.on('reset'))delete x.reset;
 if(!game.on('pierce'))delete x.pierce;
 if(!game.on('line'))delete x.splash;
 for(const k of NEWST)if(!game.on(k))delete x[k];
 const t=z.t==='spl'&&!x.splash?'one':z.t;
 // 只在火术师持烧火棍对群时提高「落火」的基础伤害。预览、电脑和实战共用本次招式副本。
 const pyroOwn=m?.d?.sub==='pyro'&&!m.plus?.wander9&&g.id9==='g5_fight_18';
 const fire22=(fresh||game.pyro22)&&pyroOwn&&z.t==='all';
 const group22=fire22&&game.B?.foes&&game.live().length>=2;
 const effBase=baseDmg||a.dmg,effDmg=game.weaponDmg24(g,m,fresh);
 const dmg=Math.round((z.dmg+(group22?1:0))*effDmg/effBase);
 const v={...z,t,dmg,ar:x.magic||a.ar||0,p:dmg/effDmg/(t==='multi'?z.s:1),fx:x,book9:1,
  glass:!!(g.brk&&game.on('brittle')),foc:x.focus||0,penalty:z.penalty||0};
 v.d=fxText9(v,x.heal&&m&&game.aid17(m)?{...x,heal:x.heal+game.aid17(m)}:x)+(x.taunt?'（双防随等级提高）':'');
 if(fire22)v.d=(group22?'对群强化 · ':'')+v.d+`。场上至少有两名敌人时，基础伤害从 ${z.dmg} 提至 ${z.dmg+1}`;
 if(m&&game.canPartial21(m,v))v.d+='。'+game.partialText21(v);
 if(v.foc)v.d+='。自然检定，不能锁格。所有回复理智的武器招式每人每场共用一次机会，未全中也消耗次数。';
 return v
}
Object.assign(ST,{
 frost9:{cn:'霜冻',c:'#91dcff',d:'承伤提高 25%，清除灼燃'},
 slow9:{cn:'迟缓',c:'#ffad84',d:'行动间隔延长'},
 haste9:{cn:'加速',c:'#88ffbe',d:'行动间隔缩短'},
 expose9:{cn:'失衡',c:'#ffcb90',d:'闪避下降'},
 armor9:{cn:'护甲',c:'#b3d8ff',d:'物理防御提高'},
 resist9:{cn:'抗性',c:'#dfb5ff',d:'法术抗性提高'},
 mirror9:{cn:'反射',c:'#d0c4ff',d:'挡下并反射下次攻击'},
 block9:{cn:'格挡',c:'#b4eaff',d:'抵挡下次攻击'}
});
BAD.push('frost9','slow9','expose9');
IMN.stun='晕眩';IMN.reset='重置';IMN.slow9='减速';IMN.bleed='流血';IMN.sun='破甲';
Object.assign(Game.prototype,{
 defenses9(f){
  const d=f.d,keys=new Set(d.immune9||[]);
  if(d.boss||d.sg)keys.add('reset');
  if(d.boss){keys.add('stun');keys.add('frz');keys.add('conf')}
  if(['krak','krat','divman','dsubrl'].includes(f.k))keys.add('wet');
  if(d.chill||['xdsnow','snslime','frostd','icebrk'].includes(f.k))keys.add('frz');
  if(d.burn)keys.add('burn');
  if(d.ail?.[0])keys.add(d.ail[0]);
  if(f.lv>=5&&d.elite&&(!d.jy2||JY_DATA2.rows[d.jy2].stun))keys.add('stun');
  if(f.lv>=6&&!keys.size)keys.add(d.a?'shock':f.def>=4?'sun':'bleed');
  if(f.lv>=9)keys.add('blind');
  return [...keys]
 },
 immune9(u,k){
  if(!this.on('immune')||k!=='wet'&&u.s.wet>0)return false;
  const tag=({chill:'frz',frost9:'frz'})[k]||k;
  if(u.foe)return this.defenses9(u).includes(tag);
  if(this.fx(u.m,'im_'+tag))return true;
  // 队友倒下或换下核心后立刻失效。潮湿依旧可以压制免疫。
  const aura=({burn:'allburn',frz:'allfrz',shock:'allshock'})[tag];
  return !!(aura&&(this.B?this.sumUp(aura):this.fx(u.m,aura)))
 },
 evasion9(f){
  const v=f.j2&&f.k==='jyXi'?(f.j2.air&&!f.s.stun&&!f.s.frz?50:0):f.d.dodge??(f.d.spd>=15?10:f.lv>=6?5:0);
  return Math.max(0,v-(f.s.expose9?f.exposeP9:0))
 },
 async pace9(u,k,n){
  const old=this.gap(u),len=u===this.B.cur?3:2;
  u.s[k]=len;u[k+'p']=n;
  if(u!==this.B.cur&&u.t>this.B.now)await this.push(u,(u.t-this.B.now)*(this.gap(u)/old-1));
  await this.ev('st',{u,k,n})
 },
 async bookEffect9(t,o,x){
  if(o.foe){
   if(o.hp<=0)return;
   if(x.dispel){o.sh=o.up=o.upN=o.ch=0;o.s.haste9=0}
   for(const [k,n] of Object.entries({wet:x.wet&&Math.max(2,x.wet),burn:x.burn,bleed:x.bleed,frost9:x.freeze&&2,shock:x.shock,blind:x.blind,weak:x.weak&&2,sun:x.armorDown&&2,stun:x.stun,expose9:x.evadeDown&&2})){
    if(!n)continue;
    if(k==='expose9')o.exposeP9=x.evadeDown;
    await this.put(o,k,n,t)
   }
   if(x.slow&&o.hp>0){
    if(this.immT(o,'slow9'))await this.ev('imm',{u:o,k:'slow9'});
    else await this.pace9(o,'slow9',x.slow)
   }
   if(x.reset)await this.reset(o,t);
   return
  }
  if(o.down)return;
  if(x.cleanse)for(const k of BAD)o.s[k]=0;
  if(x.heal)await this.hl(o,x.heal,t,0,'single');
  if(x.focus){const prev=o.m.san;this.san(o.m,x.focus);const n=o.m.san-prev;if(n)await this.ev('calm',{t,u:o,n})}
  if(x.speed)await this.pace9(o,'haste9',x.speed);
  if(x.rush&&o!==t)await this.push(o,this.B.now-o.t);
  if(x.evade)o.evx={v:x.evade,n:o===t?3:2};
  if(x.taunt){o.s.taunt=1;this.retarget(o);await this.ev('st',{u:o,k:'taunt',n:1})}
  for(const [k,n] of [['armor9',x.armorUp],['resist9',x.resistUp],['mirror9',x.reflect],['block9',x.protect]]){
   if(n){o.s[k]=k==='mirror9'||k==='block9'?1:o===t?3:2;o[k+'p']=x.taunt?n*Math.max(1,t.m.lv):n;await this.ev('st',{u:o,k,n})}
  }
 },
 // 部分命中不算完美，不触发完美被动。无法按比例折算的效果改给基础屏障。
 partialType21(v){
  const x=v.fx||{};
  if(x.taunt)return 'shield';
  return ['heal','attackUp','rush','speed','evade','armorUp','resistUp'].find(k=>x[k])||'shield'
 },
 partialText21(v){
  const kind=this.partialType21(v);
  if(kind==='shield')return '没全中时，每中 1 格改给 2 点基础屏障';
  if(kind==='heal')return '没全中时，按命中格数比例回血'+(v.fx.cleanse?'，全中才附带净化':'');
  if(kind==='rush')return '没全中时，按命中格数比例缩短剩余等待时间';
  return '没全中时，增益按命中格数比例生效'
 },
 async partial21(t,mv,q,al){
  const x=mv.fx||{},kind=this.partialType21(mv),frac=q.k/q.n;
  if(kind==='attackUp')return this.inspire(t,x.attackUp,3,0,frac);
  const targets=mv.t==='team'?this.up():[mv.t==='ally'?al:t];
  for(const o of targets){
   if(!o||o.down)continue;
   if(kind==='heal')await this.hl(o,x.heal,t,0,'single',0,frac);
   else if(kind==='shield')await this.sh(o,2*q.k,t);
   else if(kind==='rush'){
    if(o!==t&&o.t>this.B.now)await this.push(o,(this.B.now-o.t)*frac)
   }else{
    const n=Math.max(1,Math.round(x[kind]*frac));
    // 不用弱增益覆盖身上仍然有效的强增益。
    const key=({speed:'haste9',armorUp:'armor9',resistUp:'resist9'})[kind];
    if(kind==='evade'?o.evx?.v>n:o.s[key]&&o[key+'p']>n)continue;
    await this.bookEffect9(t,o,{[kind]:n})
   }
  }
 },
 async bookAttack9(t,mv,q,c,list,al){
  const x=mv.fx,B=this.B;
  if(q.all&&x.attackUp)await this.inspire(t,x.attackUp,3);
  if(!list){
   if(!q.all&&q.k&&this.canPartial21(t.m,mv))return this.partial21(t,mv,q,al);
   if(!q.all)return this.ev('miss',{t,u:t});
   const targets=mv.t==='team'?this.up():[mv.t==='ally'?al:t];
   for(const o of targets)await this.bookEffect9(t,o,x);
   return
  }
  for(const [i,o] of list.entries()){
   if(t.down||o.hp<=0)continue;
   if(i&&mv.t==='spl'&&!q.all)continue;
   if(!q.all&&(!o.j2||o.k!=='jyXi')&&this.evasion9(o)>0&&this.R()*100<this.evasion9(o)){await this.ev('miss',{t,u:o});continue}
   const before=o.hp,multi=mv.t==='multi',pow=mv.p*(mv.t==='spl'&&i?x.splash/100:1);
   if(pow>0)for(let j=0;j<(multi?q.k:1)&&o.hp>0;j++){
    await this.hit(t,o,pow,{...c,ar:mv.ar,flat:multi,multi,tr:c.tr||q.all&&x.pierce===100,spn:i&&mv.t==='spl'})
   }
   if(!q.all)continue;
   if(x.lifesteal&&o.hp<before&&!t.down)await this.hl(t,(before-o.hp)*x.lifesteal/100,t,0,'hit');
   await this.bookEffect9(t,o,x)
  }
 },
 arsenal9(g,m,fresh=this.balance24){
  let raw=g.profile9.moves,baseDmg=g.profile9.dmg;
  const sub=m&&!m.plus?.wander9?m.d?.sub:'';
  if(fresh){
   if(sub==='slash'&&g.id9==='g1_c01'){
    raw=[raw[0],raw[1],{n:'旋刃横斩',s:3,t:'spl',dmg:12,penalty:10,fx:{splash:50,bleed:2}}];
   }else if(sub==='pyro'&&g.id9==='g5_fight_18'){
    baseDmg=11;
    raw=[{n:'点火',s:3,t:'one',dmg:11,penalty:0,fx:{burn:2}},{n:'落火',s:4,t:'all',dmg:6,penalty:10,fx:{burn:1}},raw[2]];
   }else if(sub==='astro'&&g.id9==='g5_raidian_1'){
    baseDmg=11;
    raw=[{n:'电弧',s:3,t:'one',dmg:11,penalty:0,fx:{shock:1}},raw[1],{n:'霜环',s:3,t:'all',dmg:7,penalty:10,fx:{slow:20,freeze:1}}];
   }
  }
  const list=raw.map(z=>makeMove9(g,z,this,m,fresh,baseDmg)).filter(v=>v.p||Object.keys(v.fx).length);
  return list
 },
 moves9(m){
  const g=GEAR[m.eq.w],all=this.weaponMoves(g,m),u=this.B?.team?.find(t=>t.m===m);
  if(!u?.spent9?.[m.eq.w])return all;
  return [{n:'装填铳弹',t:'self',s:0,p:0,load9:1,d:'使用本次行动重新装填蚀刻弹，可在下次行动击发。'},...all.filter(v=>!v.fx?.reload)]
 }
});

// 同队共享同一份货源。订购已在其他城市上架的武器时，一并移除那一格库存。
Game.prototype.catalog9=function(x){
 if(x.t!=='town'||x.station||x.ship)return [];
 return META.filter(p=>p.wp&&this.un.includes(p.k)&&this.may(GEAR[p.wp])&&!x.stock?.includes(p.wp)).filter(p=>{
  const k=p.wp;
  if(this.team.some(m=>[m.eq.w,...m.bag].some(id=>id===k||id?.startsWith(k+'+'))))return false;
  return !this.had.includes(k)||this.map.cells.some(q=>q.x?.stock?.includes(k))
 })
};
Game.prototype.orderWeapon9=async function(m,x,k){
 if(!m||m.dead||this.q(m).x!==x||!this.catalog9(x).some(p=>p.wp===k))return false;
 const n=this.cost(k,x);if(m.coin<n)return false;
 for(const q of this.map.cells){const i=q.x?.stock?.indexOf(k)??-1;if(i>=0)q.x.stock[i]=null}
 if(!this.had.includes(k))this.had.push(k);
 m.coin-=n;this.give(m,k);
 await this.ev('buy',{m,x,g:k,to:m.eq.w===k?m:null});return true
};
