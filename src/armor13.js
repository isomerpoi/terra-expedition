/* 远征护具与饰品。数据来自泰拉设计稿，挂接到藏品与装备部位系统。
   四列短行复用旧 ID 和效果。长行依次补充名称、品质和词条。不要按顺序重编号。 */
const ARMOR13=[
 // 头部
 ['p13_head00','head','cap','sand','开拓队遮阳帽',2,{awr:3,look:1}],
 ['p13_head01','head','mage','navy','见习术师软帽',1,{int:3,res:1}],
 ['p13_head02','head','hood','black','无声信使兜帽',3,{spd:3,crit:4,dodge:3}],
 ['p13_head03','head','helm','ash','荒地缉盗盔',2,{def:1,str:3}],
 ['p13_head04','head','horns','bronze','废城首领盔',4,{def:2,str:4,rich:10}],
 ['p13_head05','head','feathers','sky','羽兽冠饰',3,{awr:4,step:1}],
 ['p13_head06','head','hood','ash','失联者的旧帽',2,{res:2,im_conf:1}],
 ['p13_head07','head','pirate','navy','伊比利亚船长帽',4,{tal:5,rich:12,im_wet:1}],
 ['p13_head08','head','helm','sun','矿区防撞盔',1,{def:1,im_stun:1}],
 ['p13_head09','head','skull','sand','萨卡兹角骨面具',5,{vit:5,crit:6,im_bleed:1}],
 ['p13_head10','head','hood','ice','修道院白兜帽',2,{res:2,heal:8}],
 ['p13_head11','head','horns','red','赤鳞护额盔',5,{def:3,str:4,im_burn:1}],
 ['p13_head12','head','cap','purple','安眠工程帽',3,{san:1,im_conf:1}],
 ['p13_head13','head','feathers','jade','深海折光鳍',3,{res:2,int:4,im_wet:1}],
 ['p13_head14','head','cap','moss','测绘员宽檐帽',3,{look:1,awr:4,xp:5}],
 ['p13_head15','head','beard','ash','片场假胡须',1,{tal:3,bargain:4}],
 ['p13_head16','head','visor','black','坠城近卫面甲',4,{def:3,hp:5,spd:-2}],
 ['p13_head17','head','top','navy','龙门礼帽',2,{tal:4,rich:5}],
 ['p13_head18','head','featherhat','moss','风笛手羽帽',3,{tal:4,spd:3}],
 ['p13_head19','head','mage','moss','林野术师尖帽',3,{int:5,herb:12}],
 ['p13_head20','head','visor','ember','熔炉隔热盔',2,{def:1,im_burn:1}],
 ['p13_head21','head','cap','jade','汐斯塔钓帽',2,{awr:3,im_wet:1}],
 ['p13_head22','head','band','sky','集中感知头环',3,{san:1,awr:3}],
 ['p13_head23','head','wig','rose','音乐节假发',3,{tal:5,distract:6}],
 ['p13_head24','head','cap','mint','医疗队采样帽',2,{herb:15,res:1}],
 ['p13_head25','head','gladiator','bronze','卡西米尔角斗盔',4,{str:5,def:2,crit:4}],
 ['p13_head26','head','helm','moss','拾荒者拼装盔',1,{def:1,luk:2}],
 ['p13_head27','head','mask','ash','巨像控制面罩',5,{def:4,res:3,spd:-4}],
 ['p13_head28','head','visor','navy','铁卫大盔',3,{def:3,spd:-2}],
 ['p13_head29','head','horns','moss','源石虫壳盔',2,{vit:3,def:1}],
 ['p13_head30','head','hood','black','纠察队黑兜帽',3,{crit:4,im_mark:1}],
 ['p13_head31','head','band','sand','萨尔贡防沙头巾',1,{awr:2,im_blind:1}],
 ['p13_head32','head','hood','purple','叙拉古暗纹兜帽',4,{spd:5,crit:5,sneak:1}],
 ['p13_head33','head','horns','bronze','角兽冲击盔',3,{def:2,str:4}],
 ['p13_head34','head','visor','ember','熔铸师面甲',5,{def:3,art:8,im_burn:1}],
 ['p13_head35','head','helm','ice','雷防屏蔽帽',2,{res:2,im_shock:1}],
 ['p13_head36','head','mask','sun','雨林猎手面具',4,{crit:6,awr:4,dodge:4}],
 ['p13_head37','head','jester','red','猩红剧团丑角帽',3,{luk:6,tal:3,distract:5}],
 ['p13_head38','head','helmet','ash','锅炉工钢盔',2,{def:2}],
 ['p13_head39','head','feathers','bronze','矿脉羽签',1,{luk:3,awr:2}],
 ['p13_head40','head','mask','black','东国夜行面',4,{spd:5,dodge:6,im_blind:1}],
 ['p13_head41','head','crown','purple','死魂术师冠',6,{int:6,art:12,res:3,im_cur:1}],
 ['p13_head42','head','top','sun','鸭爵的幸运礼帽',4,{luk:10,rich:10}],
 ['p13_head43','head','mage','purple','莱塔尼亚术师帽',3,{int:5,res:2}],
 ['p13_head44','head','mask','moss','林间攀援盔',3,{spd:4,dodge:4}],
 ['p13_head45','head','band','purple','星象师缠巾',4,{int:5,san:1,res:2}],
 ['p13_head46','head','mage','sky','高塔密仪帽',5,{int:6,art:10,res:3}],
 ['p13_head47','head','helmet','sand','流浪者旧皮帽',1,{def:1}],
 ['p13_head48','head','featherhat','rose','街头艺人羽帽',2,{tal:4,busk:1}],
 ['p13_head49','head','band','red','海商领巾',2,{rich:10,im_wet:1}],
 ['p13_head50','head','helmet','rose','糖果工坊圆帽',2,{luk:4,dodge:3}],
 ['p13_head51','head','hood','rose','王庭庆典头纱',4,{tal:5,enc:6,res:2}],
 ['p13_head52','head','helmet','navy','近卫圆顶盔',2,{def:1,vit:3}],
 ['g2_fight_146','head','crown','sun'],
 ['p13_head54','head','jester','purple','宫廷弄臣冠',5,{tal:6,distract:10,luk:6}],
 ['p13_head55','head','gladiator','navy','王庭仪仗盔',5,{def:3,vit:5,res:2}],
 ['p13_head56','head','scholar','navy','档案室学士帽',1,{int:2,xp:6}],
 ['p13_head57','head','hood','navy','暗巷斗篷帽',4,{dodge:6,sneak1:1,spd:3}],
 ['p13_head58','head','mage','ice','萨米祈祷帽',3,{res:2,heal:10}],
 ['p13_head59','head','feathers','mint','先祖祭典面盔',4,{res:3,vit:4,restp:15}],
 ['p13_head60','head','mask','jade','沙蛇面盔',3,{crit:4,im_poi:1}],
 ['p13_head61','head','fur','ice','乌萨斯雪线盔',3,{def:2,im_frz:1,res:1}],
 ['p13_head62','head','helmet','moss','边防制式头盔',2,{def:1,hp:4}],
 ['p13_head63','head','helmet','bronze','荒原加固皮盔',2,{def:2,dodge:2}],
 ['g1_sp02','head','cap','navy'],
 ['p13_head65','head','cap','bronze','长途客运软帽',1,{step:1}],
 ['p13_head66','head','unicorn','mint','独角兽头箍',4,{san:1,luk:7}],
 ['p13_head67','head','visor','sky','卡西米尔护面盔',3,{def:2,res:2,im_blind:1}],
 ['p13_head68','head','mage','ember','火山勘测帽',4,{int:4,art:8,im_burn:1}],
 ['p13_head69','head','mask','purple','萨尔贡咒术面具',4,{art:10,im_cur:1,im_conf:1}],
 ['p13_head70','head','bucket','ash','高塔试制铁帽',3,{def:1,int:4,res:2}],
 ['p13_head71','head','shellcap','mint','海螺壳头冠',3,{res:3,im_wet:1}],
 ['p13_head72','head','mage','navy','大术师星纹帽',4,{int:5,san:1,art:6}],
 // 躯干
 ['p13_body00','body','cloak','sand','边境巡游斗篷',2,{awr:3,dodge:3,res:2}],
 ['p13_body01','body','robe','sky','初阶术师袍',2,{int:4,res:2}],
 ['p13_body02','body','vest','black','灰巷隐匿衣',3,{spd:4,dodge:5,crit:3}],
 ['p13_body03','body','coat','ice','赦罪师护衣',4,{heal:12,def:2,res:3}],
 ['p13_body04','body','plate','red','龙鳞复合装甲',5,{def:4,res:4,im_burn:1}],
 ['p13_body05','body','coat','purple','月眠实验服',3,{san:1,res:2,im_conf:1}],
 ['p13_body06','body','plate','purple','蚀刻合金胸甲',4,{def:4,res:4,spd:-2}],
 ['p13_body07','body','cloak','moss','天灾信使披风',3,{look:1,awr:4,res:2}],
 ['p13_body08','body','vest','navy','金边晚礼服',2,{tal:4,rich:8,res:1}],
 ['g2_fight_132','body','coat','jade'],
 ['p13_body10','body','furcoat','sand','雪原毛皮大衣',2,{def:2,im_frz:1}],
 ['p13_body11','body','vest','ash','加厚防刺服',1,{def:1,hp:3}],
 ['p13_body12','body','vest','moss','荒野拼接背心',1,{awr:2,def:1}],
 ['p13_body13','body','plate','ember','熔炉重装防护服',6,{def:5,res:5,reflect9:3,im_burn:1}],
 ['g1_a13','body','plate','bronze'],
 ['g1_a12','body','vest','red'],
 ['p13_body16','body','coat','rose','幕间滑稽戏服',3,{tal:4,luk:6,dodge:3}],
 ['p13_body17','body','vest','sand','岩原轻型皮衣',1,{awr:2,dodge:3}],
 ['p13_body18','body','robe','purple','莱塔尼亚长袍',3,{int:5,res:3}],
 ['p13_body19','body','vest','mint','抗术皮甲',3,{def:2,res:4}],
 ['p13_body20','body','robe','purple','星几仪礼长袍',5,{int:6,res:5,san:1}],
 ['p13_body21','body','vest','red','巡演团指挥服',3,{tal:4,enc:5,res:2}],
 ['p13_body22','body','coat','navy','远洋私掠大衣',4,{awr:4,rich:12,def:2,im_wet:1}],
 ['g4_fight_7','body','plate','sun'],
 ['g6_fight_2','body','cloak','black'],
 ['g3_fight_16','body','furcoat','ice'],
 ['p13_body26','body','plate','moss','驻防步兵护甲',3,{def:3,hp:5}],
 ['p13_body27','body','plate','navy','联防队片甲',3,{def:4,spd:-3}],
 ['g2_grace_65','body','vest','ash'],
 ['p13_body29','body','robe','ash','破旧施术袍',1,{int:2,res:2}],
 ['p13_body30','body','coat','black','龙门夜行衣',3,{dodge:5,sneak1:1,im_steal:1}],
 ['p13_body31','body','plate','sky','城防执勤甲',2,{def:3,spd:-2}],
 ['p13_body32','body','coat','bronze','驿站旅人衫',1,{hp:3,restp:10}],
 ['p13_body33','body','robe','sky','高塔授勋礼袍',4,{int:5,res:4,art:7}],
 ['p13_body34','body','cloak','sky','羽兽轻羽披肩',3,{awr:4,dodge:5,step:1}],
 ['p13_body35','body','vest','sun','猎群斑纹甲',4,{str:5,crit:6,def:2}],
 ['p13_body36','body','vest','bronze','荒地猎手皮甲',2,{awr:3,def:2}],
 ['p13_body37','body','vest','moss','攀岩队挽具',3,{spd:5,dodge:4,im_ent:1}],
 ['p13_body38','body','robe','rose','彩点巡演长袍',3,{tal:4,luk:6,res:2}],
 ['p13_body39','body','furcoat','mint','祭仪缀羽衣',4,{res:4,heal:12,herb:10}],
 ['p13_body40','body','plate','jade','沙蛇鳞甲',4,{def:3,crit:4,im_poi:1}],
 // 足部
 ['p13_foot00','foot','boots','sand','远行绑带靴',2,{awr:3,step:1}],
 ['p13_foot01','foot','shoe','sky','学徒轻鞋',1,{int:2,res:1}],
 ['p13_foot02','foot','boots','black','暗巷软底靴',3,{spd:4,crit:4,sneak:1}],
 ['p13_foot03','foot','featherboot','sky','羽兽滑翔靴',3,{step:1,dodge:4}],
 ['p13_foot04','foot','greaves','ember','雷神工业助力靴',4,{str:5,def:2}],
 ['p13_foot05','foot','shoe','sand','轻布鞋',1,{tal:3}],
 ['p13_foot06','foot','greaves','red','赤鳞耐热靴',4,{def:2,res:2,im_burn:1}],
 ['p13_foot07','foot','shoe','purple','梦境短靴',3,{san:1,res:1}],
 ['p13_foot08','foot','boots','moss','天灾信使长靴',3,{awr:4,look:1,dodge:3}],
 ['p13_foot09','foot','shoe','navy','礼宾漆皮鞋',2,{tal:4,rich:5}],
 ['p13_foot10','foot','boots','jade','防浪胶靴',2,{im_wet:1,awr:2}],
 ['p13_foot11','foot','furboot','bronze','雪地毛绒靴',2,{im_frz:1,res:1}],
 ['p13_foot12','foot','greaves','navy','龙门巡警靴',2,{def:1,vit:3}],
 ['p13_foot13','foot','boots','bronze','沙原软皮靴',1,{dodge:3}],
 ['p13_foot14','foot','greaves','ember','地火熔岩护胫',5,{def:3,res:3,im_burn:1}],
 ['p13_foot15','foot','boots','ash','轧钢工铁靴',2,{def:2,spd:-1}],
 ['p13_foot16','foot','greaves','ash','全封闭铁胫甲',3,{def:3,spd:-3}],
 ['p13_foot17','foot','boots','sun','雨林伏击靴',4,{crit:5,awr:5}],
 ['p13_foot18','foot','shoe','rose','剧团尖头鞋',3,{luk:5,distract:6}],
 ['p13_foot19','foot','furboot','ice','北陆厚毡靴',3,{step:1,im_frz:1}],
 ['p13_foot20','foot','shoe','mint','熊团子拖鞋',3,{luk:6,regen9:1}],
 ['p13_foot21','foot','greaves','sand','勘探员皮护胫',2,{awr:3,def:1}],
 ['p13_foot22','foot','shoe','purple','术师低跟鞋',3,{int:4,res:2}],
 ['p13_foot23','foot','boots','moss','林间抓地靴',3,{spd:5,im_ent:1}],
 ['p13_foot24','foot','boots','purple','法术跃迁靴',5,{res:3,int:5,step:1}],
 ['p13_foot25','foot','boots','ash','开胶的旧靴',1,{hp:3}],
 ['g1_m09','foot','shoe','ice'],
 ['p13_foot27','foot','boots','navy','甲板水手靴',3,{rich:10,step:1,im_wet:1}],
 ['p13_foot28','foot','shoe','rose','巡演彩点鞋',2,{luk:4,spd:2}],
 ['p13_foot29','foot','greaves','sun','骑士长仪仗靴',5,{def:3,vit:4,hp:5}],
 ['p13_foot30','foot','wraps','navy','学者布绑腿',1,{xp:6,int:2}],
 ['p13_foot31','foot','boots','black','无迹行者',6,{spd:6,dodge:7,step:1,sneak1:1}],
 ['p13_foot32','foot','furboot','mint','祭司皮靴',3,{res:2,heal:8}],
 ['p13_foot33','foot','boots','jade','獠牙防护靴',3,{im_poi:1,dodge:5}],
 ['p13_foot34','foot','boots','moss','乌萨斯军靴',2,{def:1,hp:4}],
 ['p13_foot35','foot','greaves','bronze','铆接护胫',3,{def:2,parry:8}],
 ['p13_foot36','foot','boots','sand','防割皮靴',2,{def:1,im_bleed:1}],
 ['p13_foot37','foot','boots','mint','沼泽勘查靴',3,{im_ent:1,im_wet:1,step:1}],
 ['g1_m08','foot','shoe','black'],
 ['g5_fight_14','foot','boots','bronze'],
 ['p13_foot40','foot','shoe','navy','高塔丝绒鞋',4,{int:5,res:3,dodge:3}],
 ['p13_foot41','foot','boots','red','漏风皮靴',1,{spd:2}],
 // 盾牌
 ['p13_off00','off','kite','purple','静谧回声盾',6,{def:4,res:5,im_conf:1,im_stun:1}],
 ['p13_off01','off','star','sky','深海领航星盘',4,{awr:5,look:1,res:2}],
 ['p13_off02','off','buckler','sand','砾鳞骨盾',2,{def:2,crit:3}],
 ['p13_off03','off','ward','purple','坍缩隔离盾',5,{res:5,im_cur:1,im_mark:1}],
 ['p13_off04','off','buckler','sun','晨光护卫盾',5,{def:3,heal:12,regen9:1}],
 ['p13_off05','off','wing','sky','凌羽轻盾',3,{def:1,dodge:5,spd:3}],
 ['p13_off06','off','buckler','sun','委托人镀金圆盾',3,{def:2,rich:12,luk:4}],
 ['p13_off07','off','buckler','bronze','驮兽皮盾',1,{def:1,hp:3}],
 ['g1_a11','off','buckler','ash'],
 ['p13_off09','off','kite','ash','铁卫尖底盾',3,{def:3,parry:7}],
 ['p13_off10','off','disc','ash','乌萨斯制式圆盾',3,{def:3,vit:3}],
 ['p13_off11','off','tower','black','黑钢巷战塔盾',5,{def:5,armor:9,spd:-5}],
 ['p13_off12','off','mirror','mint','莱茵折光镜盾',5,{def:2,res:3,reflect9:5}],
 ['p13_off13','off','buckler','ash','开裂的拳盾',1,{def:1,parry:5}],
 ['p13_off14','off','disc','navy','王庭仪典盾',5,{def:4,enc:7,res:2}],
 ['p13_off15','off','ward','ice','祈雪祭盾',4,{def:2,res:3,im_frz:1}],
 ['p13_off16','off','disc','ash','铁片拼接盾',1,{def:2,spd:-1}],
 ['p13_off17','off','ward','navy','术式消解盾',4,{def:2,res:5,im_shock:1}],
 ['p13_off18','off','spikes','red','荆棘反伤盾',4,{def:3,reflect9:3}],
 ['p13_off19','off','disc','navy','龙门叠层盾',4,{def:4,armor:6}],
 ['p13_off20','off','disc','bronze','硬木护板',2,{def:2,parry:5}],
 ['p13_off21','off','ward','sky','高塔符文盾',3,{res:4,san:1}],
 ['p13_off22','off','buckler','ember','角斗士臂盾',3,{def:2,phy:8}],
 ['p13_off23','off','disc','red','斗士誓约盾',4,{def:3,str:4,im_conf:1}],
 ['p13_off24','off','wheel','bronze','矿车轮毂盾',2,{def:2,spd:2}],
 ['p13_off25','off','buckler','moss','轻木小圆盾',1,{def:1,dodge:3}],
 ['p13_off26','off','kite','moss','营地木鸢盾',2,{def:2,res:2}],
 ['p13_off27','off','disc','sand','萨尔贡木纹盾',2,{awr:3,def:1}],
 ['p13_off28','off','disc','moss','拓荒者藤盾',1,{def:1,vit:2}],
 ['p13_off29','off','tower','bronze','临时路障盾',3,{def:4,armor:4,spd:-4}],
 // 项链
 ['p13_neck00','neck','drop','ember','琥珀急救挂坠',4,{hp:6,regen9:1}],
 ['p13_neck01','neck','medal','bronze','守夜人勇气牌',2,{im_conf:1,vit:3}],
 ['g1_a17','neck','drop','purple'],
 ['p13_neck03','neck','medal','navy','蓝钢卫戍章',4,{def:2,reflect9:2,noacid:1}],
 ['p13_neck04','neck','bottle','sun','瓶中极昼',3,{san:1,im_wet:1}],
 ['p13_neck05','neck','pendant','ash','雾化观测晶体',1,{awr:3}],
 ['p13_neck06','neck','collar','black','绞索残环',4,{reflect9:3,spirit:20,hp:-4}],
 ['p13_neck07','neck','boxpendant','rose','耀光心电盒',4,{vit:5,hp:7}],
 ['p13_neck08','neck','torque','sun','萨尔贡三相金环',5,{im_burn:1,im_frz:1,im_shock:1}],
 ['p13_neck09','neck','pearls','jade','深海谐振珠链',4,{san:1,art:10,res:2}],
 ['p13_neck10','neck','pearls','sand','褪色贝珠串',2,{san:1,art:5}],
 ['p13_neck11','neck','ruff','rose','舞台褶领',2,{luk:4,rich:6}],
 ['p13_neck12','neck','scarf','purple','无声丝巾',4,{spd:4,dodge:5,crit:4}],
 ['p13_neck13','neck','medal','sun','金羽骑士勋章',4,{phy:10,crit:5,def:1}],
 ['p13_neck14','neck','pendant','sun','重装教官铭牌',2,{str:5}],
 ['p13_neck15','neck','ruff','sun','剧团金边环领',5,{luk:7,enc:8,rich:10}],
 ['p13_neck16','neck','pendant','mint','莱茵全域滤芯',6,{im_poi:1,im_frz:1,im_burn:1,im_shock:1,res:3}],
 ['p13_neck17','neck','scarab','jade','甲虫镶晶项饰',4,{luk:7,noacid:1,im_poi:1}],
 ['p13_neck18','neck','boxpendant','bronze','褪色学籍牌',1,{int:3}],
 ['p13_neck19','neck','pendant','ice','透明测距棱晶',2,{awr:5}],
 ['p13_neck20','neck','boxpendant','sky','高塔抛光铭坠',2,{int:5}],
 ['p13_neck21','neck','medal','ash','锈迹训练章',1,{str:3}],
 ['p13_neck22','neck','drop','rose','歌者音符坠',1,{tal:3}],
 ['p13_neck23','neck','scarf','red','信使红围巾',2,{spd:3,dodge:3,crit:2}],
 ['p13_neck24','neck','medal','ice','银羽骑士勋章',2,{phy:6,crit:3,def:1}],
 ['p13_neck25','neck','collar','navy','驰行者颈环',3,{step:1,spd:4}],
 ['p13_neck26','neck','boxpendant','ash','旧相片挂盒',1,{vit:3,hp:3}],
 ['p13_neck27','neck','collar','bronze','游商皮颈环',2,{step:1,spd:2}],
 ['p13_neck28','neck','drop','sky','舞台聚光吊坠',2,{tal:5}],
 // 饰品
 ['p13_trk00','trk','diamond','sky','术式放大晶片',1,{art:5,crit:2}],
 ['p13_trk01','trk','diamond','purple','莱茵增幅棱钻',4,{art:12,crit:6}],
 ['p13_trk02','trk','horn','bronze','先锋集结号',4,{enc:10}],
 ['p13_trk03','trk','cat','black','黑猫信使',3,{luk:8,sneak1:1}],
 ['p13_trk04','trk','bell','sun','高塔黄铜铃',4,{refocus:30}],
 ['g1_a43','trk','compass','bronze'],
 ['p13_trk06','trk','gems','mint','亡魂辨识晶簇',5,{spirit:45,res:3}],
 ['p13_trk07','trk','mirrorhand','ash','起雾的勘测镜',3,{reflect9:2}],
 ['p13_trk08','trk','flute','sand','缺口信号笛',2,{provoke:3,tal:3}],
 ['p13_trk09','trk','scope','bronze','开裂的望远镜',1,{look:1}],
 ['p13_trk10','trk','anvil','sky','晶体铸造砧',4,{def:2,provoke:6}],
 ['p13_trk11','trk','vial','ember','多用途酯油',4,{noacid:1,im_burn:1,im_frz:1}],
 ['p13_trk12','trk','rune','ash','风蚀石刻',1,{res:2}],
 ['p13_trk13','trk','umbrella','red','龙门折伞',3,{noacid:1,im_wet:1}],
 ['p13_trk14','trk','charm','ember','余烬封装片',3,{im_burn:1,firefoe:18}],
 ['p13_trk15','trk','diamond','navy','深度专注模块',4,{san:2}],
 ['p13_trk16','trk','gem','sky','单通道专注石',2,{san:1}],
 ['g1_r36','trk','clover','mint'],
 ['p13_trk18','trk','ring','rose','联络员对戒',3,{range:1}],
 ['p13_trk19','trk','wardchip','sky','防护力场盘',2,{teamRes13:1}],
 ['p13_trk20','trk','feather','sun','金羽平衡器',3,{dodge:6}],
 ['p13_trk21','trk','glass','sun','加速沙漏',5,{spd:7,step:1}],
 ['p13_trk22','trk','idol','sun','鎏金兽主像',4,{rich:15,luk:6}],
 ['p13_trk23','trk','bone','sun','金箔骸骨徽记',5,{phy:14,crit:7}],
 ['p13_trk24','trk','rune','purple','萨米完整密文',3,{res:4}],
 ['p13_trk25','trk','book','moss','罗德岛野外药典',3,{herb:20}],
 ['p13_trk26','trk','charm','ice','赦罪封印',2,{im_cur:1,res:2}],
 ['p13_trk27','trk','charm','ice','低温蓄冷片',3,{im_frz:1,icefoe:18}],
 ['p13_trk28','trk','core','ember','炎熔防护核心',5,{allburn:1,def:1}],
 ['p13_trk29','trk','core','ice','深寒防护核心',5,{allfrz:1,res:2}],
 ['p13_trk30','trk','core','sun','引雷防护核心',5,{allshock:1,art:5}],
 ['p13_trk31','trk','charm','sun','雷暴导流片',3,{im_shock:1,shockfoe:18}],
 ['p13_trk32','trk','shell','sand','静海螺化石',4,{im_cur:1,im_poi:1,res:3,spd:-3}],
 ['g1_r30','trk','coin','sun'],
 ['p13_trk34','trk','lamp','mint','荧光菌灯',4,{awr:5,san:1}],
 ['p13_trk35','trk','belt','bronze','演艺协会金腰带',5,{im_conf:1,enc:7,busk:1}],
 ['p13_trk36','trk','cell','red','巨兽应急动力匣',5,{def:3,regen9:1,spd:-3}],
 ['p13_trk37','trk','can','rose','猫猫头特供罐',4,{regen9:1,def:1,res:2}],
 ['p13_trk38','trk','speaker','ember','拟声诱饵',3,{distract:9}],
 ['p13_trk39','trk','mist','mint','罗德岛雾化器',4,{party:1,heal:8}],
 ['p13_trk40','trk','mirrorhand','ice','抛光战术镜',4,{reflect9:4}],
 ['p13_trk41','trk','parrot','jade','甲板长的羽兽',4,{distract:10,luk:4}],
 ['p13_trk42','trk','wardchip','sun','辉光偏转装置',4,{teamRes13:2}],
 ['g5_farmer_6','trk','flag','red'],
 ['p13_trk44','trk','gem','red','暖光红晶',6,{elite:35,im_frz:1}],
 ['p13_trk45','trk','platechip','bronze','生锈的钢板',1,{def:2,spd:-1}],
 ['p13_trk46','trk','chain','ash','旧防护链',3,{teamDef9:1}],
 ['p13_trk47','trk','feather','ice','银羽配重',2,{dodge:4}],
 ['p13_trk48','trk','lock','ice','物流银挂锁',2,{im_steal:1}],
 ['p13_trk49','trk','bone','ash','银质颅骨徽章',2,{phy:6,crit:3}],
 ['p13_trk50','trk','scope','navy','远眺单筒镜',3,{look:1,sneak1:1}],
 ['p13_trk51','trk','chain','navy','黑钢联防链',5,{teamDef9:2}],
 ['p13_trk52','trk','platechip','navy','加固装甲片',4,{def:4}],
 ['p13_trk53','trk','drum','ember','逐日行军鼓',3,{enc:7,tal:3}],
 ['p13_trk54','trk','charm','moss','抗毒剂吊牌',2,{im_poi:1}],
 ['p13_trk55','trk','charm','sky','防水密封片',3,{im_wet:1,wetfoe:18}],
];
// 显示仍为六个常规位置和一个副手。行装、典籍和信物可借位，头、身、足、颈独占同类。
Object.assign(SLOT,{foot:'足部',neck:'颈部'});
FIXED_SLOT.add('foot');FIXED_SLOT.add('neck');
SLK.splice(0,SLK.length,'head','body','foot','neck','trk','kit','off');
STOW_ORDER.splice(0,STOW_ORDER.length,'kit','trk','neck','foot','body','head');
const ARMOR_TAG13={head:'头部',body:'躯干',foot:'足部',off:'盾牌',neck:'项链',trk:'饰品'};
const GEAR_STAT13={
 def:'物理防御',res:'法术抗性',armor:'开战屏障',hp:'最大生命',art:'法术伤害',phy:'物理伤害',crit:'暴击率',dodge:'闪避',
 parry:'受击减半几率',san:'理智上限',heal:'治疗效果',step:'移动力',look:'视野',range:'支援距离',
 enc:'队友检定补格几率',distract:'为队友干扰敌人几率',bargain:'全队议价',rich:'源石锭收入',xp:'经验加成',
 restp:'支援范围内休整回复',reflect9:'受击反伤',teamDef9:'全队物防',teamRes13:'全队法抗'
};
const PERCENT13=new Set('art phy crit dodge parry heal enc distract bargain rich xp restp'.split(' '));
const desc13=(k,v)=>{
 if(k.startsWith('im_'))return '免疫'+IMN[k.slice(3)];
 const text={
  regen9:'晴天在空旷陆地结束行动且未中毒时恢复 2 生命',herb:'在野外结束行动有 '+v+'% 几率获得药剂',refocus:'行动结束有 '+v+'% 几率恢复 1 理智',
  busk:'在城镇附近演出赚取源石锭',noacid:'装备免受腐蚀',sneak:'突袭与避战额外检定格 +1',sneak1:'突袭与避战命中一格即可成功',
  party:'外勤急救包可同步治疗附近队友',provoke:'成功摆出嘲讽姿态时额外获得 '+v+' 屏障',
  spirit:'对不死类敌人伤害 +'+v+'%',elite:'对灾厄首领伤害 +'+v+'%',
  allburn:'全队免疫灼燃',allfrz:'全队免疫冰冻和冻伤',allshock:'全队免疫感电',
  firefoe:'对灼燃中的敌人伤害 +'+v+'%',icefoe:'对寒冷或霜冻中的敌人伤害 +'+v+'%',
  shockfoe:'对感电中的敌人伤害 +'+v+'%',wetfoe:'对潮湿的敌人伤害 +'+v+'%'
 };
 if(text[k])return text[k];
 const n=AT[k]||GEAR_STAT13[k];
 if(!n)throw Error('未定义的防具词条 '+k);
 return n+(v>0?' +':' ')+v+(PERCENT13.has(k)?'%':'')
};
function protectMods13(st){
 if(!(st.spirit||st.elite||st.firefoe||st.icefoe||st.shockfoe||st.wetfoe))return {};
 return {mod(g,t,f){
  if(st.elite&&f.d.sg)return st.elite;
  if(st.spirit&&RELIC_FOE9[1].split(' ').includes(f.k))return st.spirit;
  if(st.firefoe&&f.s.burn>0)return st.firefoe;
  if(st.icefoe&&(f.s.chill>0||f.s.frost9>0))return st.icefoe;
  if(st.shockfoe&&f.s.shock>0)return st.shockfoe;
  if(st.wetfoe&&f.s.wet>0)return st.wetfoe;
  return 0
 }}
}
const poolLabels13=['','普通','精良或稀有','稀有或史诗','传说或神话'];
const relicGrade13=o=>QUALITY12[o.lk==='leg2'?6:o.r===4?5:o.r===3?(Object.keys(o.st).length>=2||Object.keys(o.on).length?4:3):o.r];
for(const [id,sl,form,palette,n,rank,stats] of ARMOR13){
 let o=GEAR_[id];
 if(n){
  if(o||!QUALITY12[rank])throw Error('护具资料错误 '+id);
  const r=[0,1,2,2,3,4,4][rank],st={...stats};
  o=GEAR_[id]={k:'r',r,n,ic:id,sl,st,on:protectMods13(st),quality12:QUALITY12[rank],new13:1,
   d:Object.entries(st).map(([k,v])=>desc13(k,v)).join('。')};
  if(rank===6)o.lk='leg2'
 }else{
  if(o?.k!=='r')throw Error('未找到原装备 '+id);
  o.sl=sl
 }
 if(o.new13)o.model13={form,palette};
 o.ref13=true;o.type13=ARMOR_TAG13[sl];
 if(sl==='off'){
  const provoke=1+o.r;
  o.st={...o.st,provoke};o.d+='。'+desc13('provoke',provoke)
 }
}
// 肉鸽原图键形如 1/a09，武器和非武器共用，精炼后也沿用同一幅画。
for(const o of Object.values(GEAR_))if(o.ic.includes('/'))o.relicArt13=true;
for(const [id,o] of Object.entries(GEAR_))if(o.k==='r'){
 o.id13=id;o.quality12??=relicGrade13(o);o.type13??=SLOT[o.sl]
}
// 保留原有器皿和五档药效，器皿升级不占常规装备位。
const VESSELS13=PIPES.map((n,i)=>({n,ic:'vessel13_'+i,k:'vessel',sl:'vessel',r:[1,2,2,3,4][i],type13:'药用器皿',
 quality12:QUALITY12[i+1],model13:{form:['cup','kettle','filter','still','flask'][i],palette:['bronze','jade','sun','purple','mint'][i]}}));

const relicLore13=META.find(m=>m.k==='leg2');
if(relicLore13){
 const n=Object.values(GEAR_).filter(o=>o.lk==='leg2').length;
 relicLore13.d='解锁 '+n+' 件红色神话藏品，加入最高阶掉落池。'
}
