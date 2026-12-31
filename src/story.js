/* 北线失联。编号与旧版市场节点一致。地牢和城市只引用本局生成的地点，不增加随机调用。 */
const CHAP=['失联的测绘队','三份回声','雪线以北'];
const papers11={log:'结霜的黑匣记录仪',chart:'防潮测绘航图',key:'罗德岛干员识别牌',lung:'龙门频段译电稿',d0:'初段谐振簧片',lab:'双频波谱底片',d1:'中段谐振簧片',d2:'末段谐振簧片',stamp:'乌萨斯北境通行令',relay:'察帕特引航回执'};
const proof11=(g,k)=>!!g.mq.finds11?.[k];
const chips11=g=>['d0','d1','d2'].filter(k=>proof11(g,k)).length;
const city11=(g,i)=>g.map.towns.find(j=>g.map.cells[j].x?.mobile===i)??i;
function route11(g){
 const M=g.map,C=M.cells,city=n=>M.towns.find(i=>C[i].x?.n===n);
 const lab=city('切尔诺伯格'),end=city('圣骏堡');
 const L=M.dens.map(i=>({i,n:C[i].x.n,lv:C[i].x.lv})),cost=(a,b)=>hexd(C[a],C[b]);
 const d0=L.filter(o=>o.lv===1).sort((a,b)=>cost(a.i,M.start)-cost(b.i,M.start))[0]||L[0];
 // 另外两份沿中继站到北方的路线取距离最短的一对，尽量绕开过早的三级地牢。
 const pairs=[];
 for(const a of L)for(const b of L)if(a!==b&&a!==d0&&b!==d0)
  pairs.push({a,b,c:cost(lab,a.i)+cost(a.i,b.i)+cost(b.i,end)+Math.max(0,a.lv-2)*15+Math.max(0,b.lv-2)*9});
 const {a,b}=pairs.sort((x,y)=>x.c-y.c)[0];
 M.route11={lab,end,dens:[d0,a,b]};
 // 在本次生成的路线中补足闸门。只添加缺少的房间，不取随机数。
 const gate=[b,a,d0].find(v=>v.lv>=2)||b;
 const insert=(d,k)=>{
  const x=C[d.i].x;if(x.rm.includes(k))return;
  const i=x.rm.length-1;x.rm.splice(i,0,k);x.rm0.splice(i,0,k)
 };
 insert(gate,'door');
 if(g.on('relay')){
  const control=[a,b,...L].find(v=>v.i!==gate.i&&v.lv>=2);
  if(control&&!L.some(v=>v.lv>=2&&C[v.i].x.rm.includes('relay')))insert(control,'relay')
 }
 resumeStory11(g)
}
function resumeStory11(g){
 const M=g.map,C=M.cells,q=g.mq,st=q.s;
 if(!q.finds11){
  q.finds11={};q.ready=0;
  for(const [j,k] of ['log','chart','key','lung','d0','lab',null,null,'stamp','relay'].entries())if(st>j&&k)q.finds11[k]=1;
  if(!C[M.tut.box].x?.tut)q.finds11.chart=1;
  if(!C[M.tut.foe].x?.tut)q.finds11.key=1;
  M.route11.dens.forEach(({i},j)=>{if(st>7||C[i].x?.t!=='den')q.finds11['d'+j]=1})
 }
 if(!st&&!proof11(g,'log')&&!C[q.site11]?.x?.signal11){
  const ship=C[M.start],site=C.filter(t=>t.go&&!t.pl&&!t.x&&!t.sea&&t.i!==ship.i&&!g.tentAt(t.i)&&hexd(t,ship)<=3)
   .sort((a,b)=>hexd(a,ship)-hexd(b,ship)||hexd(a,C[M.tut.box])-hexd(b,C[M.tut.box])||a.i-b.i)[0];
  if(site){q.site11=site.i;site.x={t:'lost',signal11:1};site.seen=true}
  else q.finds11.log=1
 }
}
function step11(g,q){
 if(q?.id==='north'&&g.mq.earlyGate11)return {...q,n:'紧急北上',d:'通路已开放，可先在察帕特补给或直抵原初之地'};
 if(!q||!g.map.route11||!q.n.includes('{')&&!q.d.includes('{'))return q;
 const L=g.map.route11.dens,fill=t=>t.replace(/\{([012])\}/g,(_,j)=>L[j].n);
 return {...q,n:fill(q.n),d:fill(q.d),say:q.say.map(fill)}
}
async function found11(g,k,cell){
 if(g.practice||!k||proof11(g,k))return;
 (g.mq.finds11??={})[k]=1;
 await g.ev('found11',{k,cell,n:papers11[k],see:1})
}
const MQ=[
 {id:'out',ch:0,n:'搜寻坠落的记录仪',d:'前往本舰周边的求救信标，回收黑匣记录仪',has:g=>proof11(g,'log'),at:g=>g.mq.site11??g.map.start,rw:{items:['med']},contact:'mgllan',
  say:['北线外勤测绘队失联了。按天灾信使发回的锋面推演，{D} 天后风暴便会越过防线抵达本舰。先去金色标记处，把他们放回的黑匣记录仪带回来。','这里是麦哲伦！最后一架科考无人机就坠在陆行舰外围。底噪很大，但我反复辨听过了——有人在用测绘桩敲击罗德岛的求救码。']},
 {id:'box',ch:0,n:'回收测绘航图',d:'开启标记的测绘空投箱，取出夹层里的纸质航图',has:g=>proof11(g,'chart'),at:g=>g.map.tut.box,rw:{items:['tonic']},contact:'mgllan',
  say:['黑匣受冻渗水，存储单元损毁了大半。好在按极地科考规程，他们会在空投箱夹层留一份手绘航图。去找那只标有雪花徽记的补给箱。','记得掀开箱底的防潮油布！开锁检定只决定额外物资的成色，夹层里的航图一定完好。']},
 {id:'win',ch:0,n:'夺回干员识别牌',d:'肃清标记处的源石虫群，检查废弃的通讯中继器',has:g=>proof11(g,'key'),at:g=>g.map.tut.foe,rw:{coin:6,relic:1},contact:'chen',
  say:['航图上标注的荒野中继器仍在断续发报。测绘队员的识别牌多半还卡在权限插槽里，清理掉盘踞在热源旁的源石虫，把它取出来。','煌，就位了！等大家都靠拢到三格支援圈内再动手——留点神，别把中继器的发射机芯一块儿劈碎了！']},
 {id:'town',ch:0,n:'前往龙门译电',d:'进入龙门交验识别牌与航图，留意移动城邦迁徙',has:g=>proof11(g,'lung'),at:g=>city11(g,g.map.tut.town),delivery:'lung',rw:{items:['ticket','med'],coin:8},contact:'hsguma',
  say:['带上航图和识别牌进龙门。近卫局已经放行，城里那位替罗德岛锻造过极地收发器外壳的工匠，认得上面压印的金属批号。','可算把你们盼来了。我是年。那批老式抗干扰收发器靠三枚特种合金簧片分频校准，少凑一片，传回来的可就全是风雪里的胡话喽。']},
 {id:'den1',ch:1,n:'肃清{0}',d:'突破{0}最深处，取回初段谐振簧片',has:g=>proof11(g,'d0'),at:g=>g.map.route11.dens[0].i,rw:{relic:2,coin:8},contact:'chen',
  say:['第一组批号指向{0}。局部坍缩已经波及那片区域，备足补给，打穿最深处的守军，把初段谐振簧片带出来。','走廊里的绊线机关交给手巧的人就行。要是谁挂了彩，记得在房间间隙掏出行囊处理伤口，别硬撑。']},
 {id:'lab',ch:1,n:'赶往切尔诺伯格',d:'进城将初段簧片送交赫默，提取双频波谱底片',has:g=>proof11(g,'lab'),at:g=>city11(g,g.map.route11.lab),delivery:'lab',rw:{items:['holy','tent']},contact:'cgbird',
  say:['把初段簧片送去切尔诺伯格的莱茵外勤观测点。赫默已经在调校波谱仪等你们了。','簧片记录下了两条几乎重叠的源石谐振波。稍等片刻，我把它们显影在同一张波谱底片上，方便后续剥离杂波。']},
 {id:'cloud',ch:1,n:'剥离风眼晶核',d:'突入任一紫黑色天灾云域，在风暴眼取回高纯源石晶核',has:g=>g.sx.core>0,at:g=>g.coreNext(),rw:{relic:3,calm:1,items:['anti','anti']},contact:'mlyss',
  say:['两条波形里，一条是测绘队的求救频段，另一条则混杂着异常天灾的脉动。要筛掉干扰，必须拿一枚风暴眼中心的高纯源石晶核做参照。','嗨，动作可得快一点哦。活性源石尘会死死咬住防护服接缝，撤出云域后记得立刻用抑尘解毒剂做净化。']},
 {id:'den3',ch:1,n:'重启两座中继站',d:'肃清{1}与{2}，回收余下两枚谐振簧片',has:g=>chips11(g)===3,at:g=>g.map.route11.dens.find((o,j)=>!proof11(g,'d'+j))?.i??g.map.route11.dens[2].i,rw:{relic:3,hope:1},contact:'hsguma',
  say:['还差中段和末段两枚簧片，分别压在{1}与{2}深处。先后次序由你们现场裁定，已经回收过的据点不必折返。','瞧，三片合金叠在一处，上面的蚀刻槽才连成完整的导波回路。收稳当了，这炉特种钢连我也没留备件。']},
 {id:'ready',ch:2,n:'圣骏堡会合',d:'携三枚簧片与晶核进入圣骏堡，核发北境通行令',has:g=>proof11(g,'stamp'),at:g=>city11(g,g.map.route11.end),delivery:'stamp',rw:{up:1},contact:'mgllan',
  say:['带着整套簧片和晶核去圣骏堡。麦哲伦已在城内架好解码阵列，乌萨斯边疆管控区的北境通行令也由她转交。','信号剥离出来了，这次无比清晰！他们退守在雪线以北的岩洞避难所里。得赶紧点亮北境信标，让他们知道救援已经在路上了！']},
 {id:'north',ch:2,n:'点亮察帕特信标',d:'进入萨米边城察帕特，启用极北引航信标',has:g=>proof11(g,'relay'),at:g=>city11(g,g.map.gate),delivery:'relay',rw:{heal:1,items:['medx']},contact:'typhon',
  say:['前往察帕特，接通进入冰原前的最后一座引航信标。拿到回执之后，再向原初之地推进。','黑森林外的雪地上还有新鲜的靴印，没有被坍缩扭曲的迹象。我会守在信标旁接应，把循光走出来的人带回营地。']},
 {id:'boss',ch:2,n:'直面“萨米的意志”',d:'全队集结突入原初之地，叩开北境救援通道',has:()=>false,at:g=>g.map.boss,contact:'mgllan',
  say:['引航回执已确认。原初之地横亘着最后一道屏障——“萨米的意志”并非恶意的邪魔，但祂绝不会放软弱者踏足冰原。祂蓄力时务必全员戒备。','避难所里一共七名队员，刚才最后一人也敲响了应答码！清出通道，我的无人机群随时准备进场接人！']}];
const ENDS={win:['“萨米的意志”垂下巨角，让开了通往冰原的路。风雪停歇，天灾锋面的源石读数正在回落。','麦哲伦已将七名测绘队员平安接应登舰，生命体征全部稳定。干得漂亮——现在，轮到你们归舰了。'],lost:['外勤任务终止。所有人原地固守待命，罗德岛医疗救援队已经出发。','人活着回来，一切就还有余地。检查路线和补给，休整完毕后再重新启程。'],storm:['天灾锋面已触及本舰外围装甲。所有外勤小组立即中止任务，就近避险回舱。','这股受坍缩催化的锋面比预想中更快。下一次启程，我们必须把行军日程压得更紧。']};
/* 第一次遇到某件事时的提示，每个人每样只说一次 */
const TIPS={
 dest:['高亮地块是本回合可达的范围。红色斜纹代表敌方警戒区，驻留其中可能遭遇伏击。步数差一点时，可用 1 点理智现场换取 1 步。','行军途中可分段落脚。只有主动结束回合，未用完的步数才会折算为原地休整并回复生命。'],
 combat:['轮到你行动了。先选武器招式，再指定目标。命中格数越多伤害越高；全格命中即为“完美检定”，会触发招式的附加效果。','点击未锁定的检定格可消耗理智令其必定命中。理智恢复不易，尽量留给关键一击。','敌人头顶的图标预示其下一步行动。若它在蓄力准备强袭，选择“戒备”可使所受伤害减半。注意戒备、升级与寻常黎明都不会恢复理智。'],
 skill:['技力已蓄满，可随时施放职业主动技能。'],
 loot:['战利品按小队顺位依次分配。轮值干员可直接穿戴、顺延给同伴，或先收进个人背包。','决定前，先把武器的检定属性和你的强项对照一下。拿不准就收进背包，等队友靠近时再转交。'],
 town:['点右上角“离开”即可出城继续行军。建议优先备齐医疗与宿营补给，再挑拣军械藏品。各干员的源石锭独立保管，相距 3 格内可自由划转。'],
 den:['祸源据点内交错分布着机关、密封箱与净泉，房间间隙可用随身药剂整备。一旦通路封锁，唯有消耗紧急撤离信标才能强行脱出。'],
 ambush:['在敌军邻格落脚可能触发伏击。“感知”属性越高，越容易提前识破埋伏。'],
 cloud:['小队已踏入天灾云域。驻留期间每回合都会流失生命并附着活性源石尘，取到目标物资后尽快撤离。'],
 dust:['脱离云域后，附着在身上的源石尘仍会持续侵蚀机体。请尽快使用抑尘解毒剂，或前往移动城镇接受医疗净化。'],
 woe:['一尊灾厄已经苏醒。在它被讨伐或用芙尔妲密文板驱散前，坍缩范式会持续笼罩大地。点击顶栏简报即可定位其坐标。'],
 level:['等级提升已生效，生命上限提高并回复了部分生命。手中的武器决定可用招式，记得常检查背包。']};

/* 闭园镇抚。地点、访客须知与人物关系取自世界书 [306]、[311]、[316]、[296]、[321]、[699]。
   阶段编号沿用市场进度档位，相同阶段使用北线同档物资表。 */
const CHAP_JIEYUAN=['邙山入园','闭园镇抚','见字如面'];
const JY_NOTICE=`美丽界园，人人有责。文明总在分寸里——八个“不要”，从我做起：
1. 不要乱扔垃圾。
2. 不要触摸动物。
3. 不要采摘植物。
4. 不要投喂池鳞。
5. 不要乱涂乱画。
6. 不要大声喧哗。
7. 不要损坏器物。
8. 不要闯入禁区。
——界园管理委员会 宣（购票热线：80%0!-#0808）`;
const MQ_JIEYUAN=[
 {id:'out',ch:0,n:'听运亭卜卦',d:'从邙山镇入园，在听运亭投下三枚通宝',has:g=>!!g.sx.jy.coins,at:g=>g.map.sites.听运亭,speaker:'左乐',
  say:['百余年前，岁陵里冲出的器伥毁了邙山镇。梁和化形的器伥帮着镇民重修屋舍，今日街坊里，人与伥已是邻居。','明烛以驱巨兽之影，巡游以察社稷之患。今日岁气最盛，界园闭园镇抚。我与麟青砚、云青萍同行，请诸位随梁入园。']},
 {id:'box',ch:0,n:'沿红木栈道上山',d:'在听运亭与迎客楼之间的观景长廊歇脚',has:g=>g.sx.jy.gallery,at:g=>g.map.sites.观景长廊,speaker:'梁',
  say:['循朱栏往上。栈道行至半山，便是游人避雨的长廊。','风吹不进来，廊下的花却在动。请留心脚下。']},
 {id:'win',ch:0,n:'镇压暴动的器伥',d:'击退一队受岁气侵扰的器伥',has:g=>g.sx.jy.subdued>0,at:g=>g.jyPrey(),speaker:'麟青砚',
  say:['水声里仿佛有人在说话，细听又散了。别循着声音走。','器物受岁气所激，也会失其本心。只需制住动乱的那些。']},
 {id:'town',ch:0,n:'登临迎客楼',d:'抵达第一峰的迎客楼，整备后前往树洞',has:g=>g.sx.jy.inn,at:g=>g.map.sites.迎客楼,speaker:'梁',
  say:['迎客楼平日供游人投宿。楼上几扇窗都对着山，好让来客一早便能看见云开。','缆车在楼外。先请诸位去一趟栈道旁的树洞。']},
 {id:'den1',ch:1,n:'探明是非境',d:'从树洞进入是非境，进过一次即可返回',d0:'从树洞进入是非境，沿回廊探索，镇压深处的器伥',has:g=>g.den>0||g.sx.jy.shut8>0,at:g=>g.denNext(),speaker:'云青萍',
  say:['石汀绕回了原处。以树洞为中，四面都可以走。','先走通两处有器伥的回廊，再去深处。返程认准来时的门。']},
 {id:'lab',ch:1,n:'乘缆车过山涧',d:'在迎客楼使用车票，乘高空缆车前往回望门',has:g=>g.sx.jy.cable,at:g=>g.map.sites.迎客楼,speaker:'梁',
  say:['只有这两座山头间悬了缆车。过涧是回望门，三道门洞，正中那一孔最高。','出了牌楼再回头，就能望见走过的那一段栈道。']},
 {id:'cloud',ch:1,n:'镇压岁息凝核',d:'进入任一岁气祸乱区，辨明低语的来处，镇压岁息凝核',has:g=>g.sx.core>0,at:g=>g.coreNext(),speaker:'麟青砚',
  say:['岁兽死后，怨气久积不散。普通人察觉不到，等景物失了真，身边的人往往已经走散。','花色越是鲜明，越要提防。留心花香底下那缕陈旧的香火味。']},
 {id:'den3',ch:1,n:'留影祠拓碑',d:'沿回望门后的栈道登临留影祠，拓印祠中残碑',has:g=>g.sx.jy.rubbing,at:g=>g.map.sites.留影祠,speaker:'云青萍',
  say:['祠后就是悬瀑，水落寒潭。站在这儿，游人总要留一幅影。','碑文多已漫漶，须先拓下字迹。收好拓片，随梁从山后下去。']},
 {id:'ready',ch:2,n:'藏宝阁 · 易与',d:'携拓片下行至藏宝阁，与绩商议虚实',has:g=>!!g.sx.jy.trade,at:g=>g.map.sites.藏宝阁,speaker:'绩',
  say:['隔着展柜看，奇石、盆景、古玩，样样有价。替一个终将被忘记的人留一道经纬，又该如何作价？','织梭一来一回，虚处留得下一线，实处才有生路。收好拓片，去园心吧。']},
 {id:'north',ch:2,n:'录籍塔交接',d:'前往园心录籍塔，护送拓片至梁手中',has:g=>g.sx.jy.tower,at:g=>g.map.sites.录籍塔,speaker:'梁',
  say:['这里藏有许多孤本，同藏宝阁一样，谢绝拍照。平日游人到此便须原路折返。','今日诸位奉命镇抚，请循石径登临绝顶。见字祠在留影祠之上。']},
 {id:'boss',ch:2,n:'见字祠 · 闭园镇抚',d:'登上禁区绝顶，与园主易、梁比试，顺晦明而破承梁',has:()=>false,at:g=>g.map.boss,speaker:'易',
  say:['五姐说，以人气镇岁气。三百年下来，园里最难得的景致，还是往来的人。','揉梁染柱，聚楼生阁，采云泥以为物，取相合以成对。请诸位观照晦明，点到为止。']}
].map((s,i)=>({...s,rw:MQ[i].rw}));
const ENDS_JIEYUAN={
 win:['易收起承梁，将深蓝绿的玉尺「未建尺」交给小队作信物。梁接过镇抚的收尾事宜，待交接完毕，玉尺便该归还了。','炎历九八二年，颉以书刀替望赴死。易以她的遗存建起见字祠。无字墨碑旁，小磨唧探出了头。那是颉留下的一缕生机。','“愿园子里的烟火气，能让你高兴些。”'],
 lost:['梁引着小队沿栈道下山。园中的低语渐远，邙山镇的灯火重新映入眼帘。','此次镇抚未竟。回镇整备，再随秉烛人入园。'],
 storm:['花影一层压住一层，满园景物像旧照片一样失了真。','岁气淤积，镇抚中止。梁将小队护送回邙山镇。']
};
