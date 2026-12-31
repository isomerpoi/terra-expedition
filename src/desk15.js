/* 主界面、选图和本机数据统计。场景与标签使用 Blender 导出的同一组相机坐标。
   这里只读展示层数据。按「启程」之前不会创建正式世界或修改进度。 */
const Desk15=(()=>{
 const rig=/*RIG15*/{};
 let bg=null,desk=null;
 // 每次发版在这里更新版本、日期和公告。版本标识也用于界面和本机已读记录，不写入存档。
 const news17={
  version:'v15.16',date:'12 月 31 日',
  tip:'刷新后生效。联机请全员刷新后创建新房。已有存档与进行中的房间按开局时的规则继续，界园的新规则只在新开的远征里生效。',
  items:[
   ['界园敌人','敌人等级跟随队伍等级，生命、攻击和双防随等级提高，新手区不再出现远低于队伍等级的敌人。'],
   ['器伥碎落','墨浪、身观、赤霞、烹泉、雅气、磨砻、心涛、新硎和饔被击破后，会碎落镇纸、铜镜、花瓶、茶器等小物件。每命中一格打碎一段，多出的命中接着打下一件。两动内没打碎就会逸散，伤及全队。'],
   ['符箓','受符的队员下一次行动必定被封。队友可以花一次行动替其揭符，两人各回复 1 点技力。被封过之后，两次行动内不再受符。'],
   ['是非境','每次入境点亮 3 点烛火，每个树洞只能进一次，离开后洞口合拢。守卫和深处改到三步以内，最后一点烛火照到的房间照常结算。'],
   ['主线「探明是非境」','进过一次树洞并返回，即算完成，不必打穿深处。'],
   ['看见队友的选择','队友在树洞里遇到事件、宝箱、志异，或在投钱、换钱、筹谋时，其他人能同步看到界面和正在挑的钱，随时可以收起。队友逛商店时，等待条上可以点「看商店」，买卖的物品会即时提示。'],
   ['钱盒常驻','藏钱木盒一直显示在主线任务下方，生效中的通宝会亮起，点开可查钱谱。']
  ]
 };
 const news1515_2={
  version:'v15.15.2',date:'12 月 30 日',
  tip:'刷新后生效，存档和进行中的房间不受影响。',
  items:[['平板地图','修复 iPad 等设备切到后台再回来后，地图地面一直不显示的问题。现在会自动恢复，并降低了大屏触控设备的显存占用。']]
 };
 const news1515_1={
  version:'v15.15.1',date:'12 月 30 日',
  tip:'刷新后生效，存档和进行中的房间不受影响。',
  items:[['小队聊天','修复六人房第四到第六名队员发言、发表情后队友看不到的问题。']]
 };
 const news1515={
  version:'v15.15',date:'12 月 30 日',
  tip:'联机请全员刷新后创建新房。已有存档与进行中的房间按开局时的规则继续。',
  items:[
   ['炎国·界园','第二张战役地图。攒通宝、闯是非境、登见字祠，共有五种结局。单人、三人房和六人房都能选。'],
   ['界园首领','五个结局各有首领，后兽体量最厚，朔壳与妄躯次之。“望”再起后要清空两次棋盘才会退场，棋子也会震击同列干员。'],
   ['带团与创意工坊','可以自己画地图、写剧情，或由团长带队打官方战役。工坊房最多六名队员，另设一席独立团长。'],
   ['六人房可不补 AI','队长在房间里关掉「空位补 AI」，来几个人就几个人出发。不足三人时补到三人。'],
   ['战役日程','新局白昼 10 轮、夜间 5 轮，初始时限 15 天，每平息一处陆地祸源延长 1 天。天灾到来后仍有 15 轮，期间每 5 轮损失生命。'],
   ['成长与灾厄','敌方最高 10 级，干员最高 14 级。灾厄每 15 轮安排一次苏醒，潜伏期间每天升 1 级。'],
   ['坍缩与商铺','初探、远征、绝境每 6、5、4 轮积累坍缩。满格时出现坍缩地块和巨兽，野怪升档。主线、祸源、圣所、委托与密文板可以抑灾。商铺随主线节点或每 45 轮换货。'],
   ['手机衣柜','修复手机上幻化列表滑不动的问题。']
  ]
 };
 const news1513_2={
  version:'v15.13.2',date:'12 月 30 日',
  tip:'刷新后生效，存档和进行中的房间不受影响。',
  items:[
   ['手机更流畅','出手、受击时只更新有变化的部分，减少卡顿。画面吃力时会自动降低一点清晰度，高刷新率屏幕也更省电。'],
   ['伤害数字','修复部分手机上伤害数字变成黑块的问题。']
  ]
 };
 const previousNews17=[news1515_2,news1515_1,news1515,news1513_2,{
  version:'v15.13.1',date:'12 月 30 日',
  tip:'联机请全员刷新后创建新房。已有存档与进行中的房间按开局版本继续。',
  items:[
   ['六人联机','联机大厅可建三人房或六人房。六人房中点干员卡右侧的「队友」按钮，切换查看第 1–3 席和第 4–6 席。'],
   ['人数与难度','按开局真人数计算。超过三人后，每多一人，敌人生命增加 20%，攻击伤害增加 5%。电脑补位不计，掉线后难度不变。'],
   ['弥利亚留姆开城','新局可乘船登陆阿戈尔，在岛中央进城购买补给、锻造、治疗、雇佣与接取悬赏。回到原船相邻的岸边即可登船。']
  ]
 },{
  version:'v15.13',date:'12 月 30 日',
  tip:'联机用药请全员刷新后新建房间，旧房间和原有存档沿用原规则。',
  items:[
   ['地城与帐篷 · 队员用药','地城层间整备的同行队员、野战帐篷同格的队员，可点等待条上的「行囊用药」使用自己的整备药品，包括解除诅咒。用药不会替带队者选择继续、撤离或休息。'],
   ['阿戈尔靠岸','新远征可乘船在阿戈尔沿岸登陆，步行探索弥利亚留姆。原船停在靠岸时的水面，回到与船相邻的岸边即可登船。'],
   ['幻化衣柜','为衣柜头像增加夜间模式下的原色显示设置。']
  ]
 },{
  version:'v15.12',date:'12 月 29 日',
  tip:'刷新后生效。已有存档和进行中的联机房间沿用原规则。',
  items:[
   ['单人自选三人','开启「单人操控全队三名干员」，点队长或队员位置，再选已解锁的干员。选中队内其他人可交换位置。自动记住上次阵容，也可随机更换两名队友。'],
   ['难度与学识','单人和联机新局的学识倍率为初探 ×1、远征 ×1.25、绝境 ×1.5。每局按累计值乘倍率后向下取整，只补发新增部分。'],
   ['掷完也能折跃','新局掷出移动力后，迈出第一步前可使用高塔折跃盘，保留剩余步数。取消不消耗道具。理智换步规则不变。']
  ]
 },{
  version:'v15.11',date:'12 月 29 日',
  tip:'刷新后可查看装备加成。战斗数值不变，原存档和联机房间可继续使用。',
  items:[
   ['赫默 · 群体疗愈','背包和战斗详情会按当前装备显示增伤。命中至少 3 格时，「华美容貌」将基础 15% 提高 45%，四舍五入后为 22%。'],
   ['崇圣灯油 · 队友下次攻击','治疗其他队友后，其下次攻击另加 25%。只戴灯油时，两项合计 40%。与「华美容貌」同戴时合计 47%。点开攻击详情可查看实际加成。']
  ]
 },{
  version:'v15.10',date:'12 月 29 日',
  tip:'刷新网页就能用。两款整活酒已升级为「鲍勃精酿」并换上精酿酒杯/酒瓶造型；新增 18 个泰拉世界观经典陆地与海上奇遇仅在新局生效，旧存档和进行中的房间可以照常继续。',
  items:[
   ['整活烈酒升级为「鲍勃精酿」','两款整活酒改名并换新造型：「鲍勃精酿·黑麦烈啤」（3 回合物防与法抗各 +12，不限闪避）与「鲍勃精酿·原浆特酿」（3 回合伤害 +40%）。喝完当回合依旧会发酒疯陷入混乱；佩戴「免疫混乱」装备或圣所则完全免除副作用！'],
   ['新增 14 个泰拉世界观陆地奇遇','补齐大鲍勃酒庄拼酒台、碑石古剑（必掉高阶武器）、莱塔尼亚诡术师、萨米雪祀占卜篷、峭壁巨羽兽巢穴、萨尔贡鎏金像、大骑士领街头标靶赛、走失绒尾小兽、蚀牙鳞兽潭、深林朽木奇菌、失联外勤营地、谢拉格雪麓地热泉、荒废矿镇地窖与哥伦比亚拓荒集市。'],
   ['新增 4 个海上远洋奇遇','新增阿戈尔深礁采珠、骇浪落水惊魂、破浪巨牙海兽与极北浮冰航道四类海事遭遇，带来全新航行抉择与船体耐久考验。'],
   ['同日职业大加强与「崇圣灯油」修复保留生效','近战前排、强攻手、角斗士、火术师、极地学者与寻宝者加强继续在新局生效；「下击 +25%」增伤徽章在所有对局里都能直接看到。']
  ]
 },{
  version:'v15.9',date:'12 月 29 日',
  tip:'新增两款高收益整活烈酒，仅在新局生效。',
  items:[
   ['新增两款整活烈酒：发酒疯还是白嫖全看配装','提供 3 回合双防 +12（不限闪避）与 3 回合伤害 +40% 两款战斗烈酒，饮用后当回合陷入混乱，佩戴「免疫混乱」可免除副作用。']
  ]
 },{
  version:'v15.8',date:'12 月 29 日',
  tip:'强攻手、角斗士、火术师、极地学者、寻宝者与近战职阶全面加强，仅在新局生效。',
  items:[
   ['近战前排更肉也更能打','近战职阶改为最大生命 +18%、物防 +3，每场首次半血送 15% 屏障和 1 点技力；队友收人头也能回 5% 血，自己击倒回 10%。'],
   ['强攻手和角斗士大加强','强攻手体魄提至 74，大招改为 3 技力 4 格精准重劈连斩 + 流血，物理无视 30% 防御、完美必顺劈 35%，初始弯刀新增「旋刃横斩」。角斗士常驻 +10% 闪避，首轮多 +25% 伤害，闪避后反击 55%，大招提至 115% 且 3 格即可推条。'],
   ['火术师灼燃随攻击力成长','火术师的灼燃每 10 点攻击多烧 40%，对灼燃敌人法伤 +20% 并令其攻击 -15%，大招提至 125%；初始烧火棍基础伤提至 11，「点火」降为 3 格、「落火」提至 6/7 伤。'],
   ['极地学者与寻宝者增强','极地学者体魄提至 72，大招提至 110%，冻不住首领时改挂脆弱并追加 65% 冰锥；对寒冷、霜冻、冻结或迟缓目标法伤 +25%，初始掌机 11 伤并新增群控招「霜环」。寻宝者大招提至 100%，被动按负面种数叠至 +45%。'],
   ['修复「崇圣灯油」不显示与不触发','战斗血条现在会单独亮出「下击 +25%」徽章（与常规增伤叠加）。新局中满血治疗队友、以及战斗里用急救包奶队友时也会正常触发灯油。']
  ]
 },{
  version:'v15.7',date:'12 月 28 日',
  tip:'刷新网页就能用。原地重进城镇仅限新局，旧存档可以接着玩。',
  items:[
   ['买漏了，点脚下的城镇就能回去','还有余步时也能点「重新进入」，不用绕路，不扣步数。'],
   ['地城里也能换装备了','在整备页打开背包，就能换装、转钱，或把装备交给队友。'],
   ['小人换回战斗造型','选人、地图、战斗都用同一套小人，修了部分时装的白边。'],
   ['音量和骰子倍速','点喇叭能调音量，设置会保留。战斗和事件里的骰子也跟着倍速走。']
  ]
 },{
  version:'v15.6',date:'12 月 28 日',
  tip:'开局选职业时，点「幻化」就能搜干员和时装。火术师的改动只在新局生效。',
  items:[
   ['衣柜里有 986 套形象了','搜干员名、英文名、时装名或系列，点一下就能看小人。进战斗也会穿上选好的衣服，职业和属性不变。'],
   ['「落火」打群怪更疼了','场上至少有两个敌人时，火术师用烧火棍放「落火」，每个目标的基础伤害从 4 提到 5。只剩一个敌人时照旧。'],
   ['「复燃」能同时引爆多名敌人','全中时，出手前就着火、这次又被打中的敌人，各多结算一次灼燃。刚点着的要等下次。']
  ]
 },{
  version:'v15.5',date:'12 月 28 日',
  tip:'辅助的支援招式不用格格都中了。新开的单人和联机局生效，正在玩的局和旧存档照旧。',
  items:[
   ['「安眠曲」中一格也能回血','拿初始乐谱时，中 1 格回 4 点血，2 格全中回 8 点，还能清掉负面状态。'],
   ['「守护」差一格也能挡点伤害','中 1 格给 2 点屏障，中 2 格给 4 点。3 格全中，照旧挡下下一次攻击。'],
   ['没全中，看「部分生效」','回血、增伤、加速和拉条等按命中比例生效。格挡、反射、单独净化、嘲讽和回理智的招式，没全中时每中 1 格改给 2 点基础屏障。全空才算没中。'],
   ['双指缩放地图，松手不再跳','先松开哪根手指都行，另一根手指可以接着拖。旧局也能用。']
  ]
 },{
  version:'v15.4',date:'12 月 28 日',
  tip:'小刻和其他人机队友都学会顺路补给了。新开的单人和联机局生效，旧局照常玩。',
  items:[
   ['路上缺药了，顺手补一点','跟队时，附近有顺路能到的城镇或村庄，人机会用自己的钱补给。不会为了逛店放弃救人或捡宝箱。'],
   ['有好装备，先看背包','收到你转交的装备，或轮到自己行动时，人机会换上明显更好的装备。进店一次最多买一件，还会留一份急救包的钱。'],
   ['想亲自搭配，点「接手」','接手后人机不会替你换下装备。点「交还」就恢复自动。']
  ]
 },{
  version:'v15.3',date:'12 月 28 日',
  tip:'想知道这场谁打了多少伤害？点右上角的「战绩」就能看。旧存档也能用。',
  items:[
   ['三个人的输出放在一起看','每名队员打了多少、占全队几成，一眼就能看清。下面还有治疗、承伤和击倒数。'],
   ['本场和整局都能看','打架时先显示这场的战绩。回到地图就能看整局累计，也可以切回上场战斗。看战绩时游戏会继续。'],
   ['日志也在这里','想翻队友之前做了什么，点「战绩」里的「行动日志」。']
  ]
 },{
  version:'v15.2.1',date:'12 月 28 日',
  tip:'修好了游戏内切到横屏后，表情包和队伍列表滑不动的问题。',
  items:[
   ['表情包可以上下翻了','手指放在表情上就能往下滑。轻点发送，长按收藏。'],
   ['联机大厅也能往下滑了','队伍多的时候，可以往下翻找队友。联机存档和房间里的成员列表也一起修好了。']
  ]
 },{
  version:'v15.2',date:'12 月 28 日',
  items:[
   ['人机的钱和装备，你能管了','背包能给人机换装，行囊能转钱。想自己走位、打架，点「接手」，忙完再「交还」。联机由房主管理。'],
   ['想歇一会儿，点「小队」里的「投票暂停」','所有真人队员都同意，游戏和倒计时就会暂停。人机不算票。'],
   ['拉条成功后，谁先动？','选中拉条招式，顶部就会预览全中后的行动顺序。换个目标，顺序也会跟着变。'],
   ['辅助职业多回 5 点血','辅助用治疗招式或群体诊疗时，每人多回 5 点。「安眠曲」从 3 点变成 8 点，「燃血诀」只加第一次。其他职业不变。'],
   ['挨打没那么疼了','原本挨一下掉 8～20 点血，现在少掉 1 点。超过 20 点的伤害降低约 5%。'],
   ['退出和聊天更好找了','「退出」固定在右上角。聊天移到右下角队员栏上方，点「收起」可折叠。']
  ],
  tip:'人机指挥、暂停投票和新数值在新局生效。旧存档可以接着玩。'
 }];
 const readKey17='terra-expedition-news-'+news17.version;
 let read17=false;
 document.title='泰拉远征 '+news17.version;
 try{if(window.parent!==window&&window.frameElement?.id==='f')window.parent.document.title=document.title}catch(_){}
 function showNews17(button){
  const items=notice=>notice.items.map(([title,desc])=>`<section><h3>${title}</h3><p>${desc}</p></section>`).join('');
  const dialog=modal('更新公告',`<div class="noticeBody17">
   <div class="noticeHead17"><strong>${news17.version}</strong><time>${news17.date}</time></div>
   <p class="noticeTip17">${news17.tip}</p>
   ${items(news17)}
   <div class="history23">${previousNews17.map(old=>`<details class="previous17"><summary>查看 ${old.version} 更新内容</summary><p class="noticeTip17">${old.tip}</p>${items(old)}</details>`).join('')}</div>
   </div><footer><span>主界面点「更新公告」可重看</span><button type="button" data-read17>知道了 ${icon('chevron')}</button></footer>`,'notice17',button);
  $('[data-read17]',dialog).onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{read17=true;ls_.set(readKey17,'1')},{once:true})
 }
 function autoNews17(h){
  if(read17||ls_.get(readKey17)==='1'||h!==desk||!h.isConnected||NET)return;
  // 等片头放完再弹。邀请进房或重连时不挡大厅和对局。
  if(stage.inert||!$('#load.off')){setTimeout(()=>autoNews17(h),100);return}
  if(!document.querySelector('dialog[open],#g10Book:not([hidden])'))showNews17($('[data-15="news"]',h))
 }
 const glyph={
  news:'<path d="M3 9h4l13-5v16L7 15H3zM7 9v6m-1 0 2 6h4l-2-5M22 10v4"/>',
  home:'<path d="m2 11 10-8 10 8M5 10v10h5v-6h4v6h5V10"/>',
  back:'<path d="M15.5 3 6 12l9.5 9"/>',
  sound:'<path d="M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  quiet:'<path d="M3 9h4l6-5v16l-6-5H3zM17 9l5 6m0-6-5 6"/>',
  tune:'<path d="M3 5h12m4 0h2M3 12h3m4 0h11M3 19h10m4 0h4"/><circle cx="17" cy="5" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="15" cy="19" r="2"/>',
  book:'<path d="M12 6c-3-2-7-2-10-2v15q6-1 10 2 4-3 10-2V4q-7 0-10 2v15M6 8l3 1m-3 3 3 1m7-5 3-1m-3 5 3-1"/>',
  map:'<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8-12v15"/>',
  target:'<circle cx="12" cy="12" r="8"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/><circle cx="12" cy="12" r="2"/>',
  chevron:'<path d="m8 5 7 7-7 7"/>',
  record:'<path d="M3 19V8l9-5 9 5v11l-9 3zM7 15v-3m5 5V7m5 8v-5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  solo:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2Z"/>',
  party:'<circle cx="12" cy="8" r="3"/><path d="M6 20v-2a6 5 0 0 1 12 0v2ZM5 6a3 3 0 0 0 0 6m-1 2q-3 .75-3 5h2M19 6a3 3 0 0 1 0 6m1 2q3 .75 3 5h-2"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  flag:'<path d="M5 22V3h15l-4 5 4 5H5"/>',
  medal:'<path d="m5 2 4 7m10-7-4 7M9 2l3 6 3-6"/><circle cx="12" cy="15" r="7"/><path d="m12 12 1.6 3-1.6 3-1.6-3z"/>',
  trophy:'<path d="M6 3h12v6q0 6-6 7-6-1-6-7zM6 5H2q0 7 4 7m12-7h4q0 7-4 7m-6 4v5m-5 0h10"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/><circle cx="12" cy="12" r="3"/>',
  storm:'<path d="M9 12a3 3 0 0 0 6 0c0-4-4-6-8-5-3 1-4 3-5 5M6 10c-2 7 6 12 12 7l3-4M19 13c1-6-4-10-10-10M5 16q3 5 10 5"/>',
  fort:'<path d="M3 21h18M5 20V10L3 9V4h4v3h3V4h4v3h3V4h4v5l-2 1v10M10 20v-4a2 2 0 0 1 4 0v4M8 11h8"/>',
  snow:'<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-1-1-5M18 19l-1-5 4-1M3 13l4 1-1 5M18 5l-1 5 4 1"/>',
  sea:'<path d="M7 12q-1-7 5-9 6 2 5 9l-5 3-5-3zM8 14q-4 6-6 1M11 16q-1 6-4 5M16 14q4 6 6 1M13 16q1 6 4 5M10 10h.1M14 10h.1"/>',
  swords:'<path d="m5 18 4-4m6-5 6-6-1 4-3 4M3 21l2-3m-2-2 5 5m8 0 5-5m0 5L5 7 3 3l5 2 11 12"/>',
  idol:'<path d="M4 21h16M6 18h12L16 13l2-4-2-5-4-2-4 2-2 5 2 4zM9 8l3 3 3-3M9 15h6"/>',
  catchFish:'<path d="M7 11Q13 3 22 12q-9 9-15 1l-5 4V7l5 4ZM15 7q-3-4-6-3l1 4M16 9q-2 3 0 6M18 12h.1M13 17l-5 3 1-4"/>',
  go:'<path d="M2 12h19m-8-8 8 8-8 8"/>'
 };
 function icon(k){return `<svg class="ic15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph[k]||''}</svg>`}
 const arrow='<i class="arr15"></i>';
 const logo=`<svg class="logo15" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
   <path d="M3 83 48 5 42 42 20 83ZM97 83 52 5 58 42 80 83ZM50 24 57 55 50 74 43 55ZM26 83 42 65 49 83 57 65 74 83Z"/>
   <path d="M11 66Q2 33 32 16M89 66Q98 33 68 16" fill="none" stroke="currentColor" stroke-width="3"/>
   <path d="M0 50 21 47 16 52ZM100 50 79 47 84 52Z"/></svg>`;
 function crest(k='peak',color='#ffec00'){
  return `<svg class="crest15" viewBox="0 0 120 134" aria-hidden="true">
   <path d="M60 1 117 34V99L60 133 3 99V34Z" fill="#14131a" stroke="#3d3746" stroke-width="2"/>
   <path d="M60 7 111 37V96L60 126 9 96V37Z" fill="#302a3a" stroke="${color}" stroke-width="2"/>
   <path d="M60 13 105 39V93L60 120 15 93V39Z" fill="#16141b" stroke="#94889b" stroke-width="1"/>
   <path d="m10 43 52 13L108 41 72 73 105 93 60 108 14 92 41 72Z" fill="#7140d2"/>
   <path d="m14 45 85 47L28 90 91 43 59 108z" fill="#47384d"/>
   <path d="M59 13 66 24 59 34 53 24ZM59 100 64 106 59 114 55 106Z" fill="${color}"/>
   ${k==='peak'?`<g style="color:${color}" transform="translate(16 23) scale(.88)">${logo.replace('<svg ','<svg width="100" height="100" ')}</g>`:
    `<g transform="translate(32 35) scale(2.34)" stroke="${color}" stroke-width="1.9" fill="#292134" stroke-linecap="round" stroke-linejoin="round">${glyph[k]}</g>`}
   <path d="M18 87H104L100 99H22Z" fill="#100f16"/><text x="60" y="96" font-size="8" font-family="M,sans-serif" text-anchor="middle" font-weight="800" fill="white" letter-spacing="1">TERRA</text></svg>`
 }
 const badge=`<svg viewBox="0 0 130 91" class="barchart15" aria-hidden="true">
  <path fill="#191622" stroke="#191622" stroke-linejoin="round" stroke-width="7" d="M5 68 29 38 50 43 77 13 70 4 116 5 105 43 96 34 58 66 36 59Z"/>
  <path fill="#fff30c" d="M6 65 34 28 51 36 83 9 75 1 118 3 105 32 98 24 56 53 36 42Z"/>
  <path fill="#17141d" stroke="#181420" stroke-width="4" d="m20 72 16-19 13 4-2 27H18ZM56 64l16-12 10-3-2 34-24 1ZM88 41l16-11h14v52H87Z"/>
  <path fill="#fff" d="m22 69 15-13-.9 24H20ZM58 64l13-9v25H56ZM93 44l13-11v47H91Z"/>
  <path fill="#ffdf00" d="m37 56 9 3v19l-10 2Zm34-1 8-3v25l-8 3Zm35-22 10-1v46l-10 2Z"/>
  </svg>`;
 const peaks=`<svg viewBox="0 0 240 190" class="peaks15" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 85 54 52 92 101 140 63 206 103 240 82V190H0Z" fill="#ffec46"/>
  <path d="M0 70 64 17 105 42 127 30 179 76 225 86 240 108V190H0Z" fill="#716e6a"/>
  <path d="M0 75 64 17 38 74 105 42 77 96 127 30 151 91 172 89 214 111 240 108V190H0Z" fill="#464450"/>
  <path d="M0 112 38 67 56 74 107 18 129 36 147 26 198 103 240 129V190H0Z" fill="#1e1d24"/>
  <path d="m30 123 77-105-9 60 15-6-32 74Zm99-87 18-10 28 53-20-14-2 28Z" fill="#595864"/>
  <path d="M0 87 57 42 92 56 55 58 0 109ZM66 107 116 54 157 44 180 75 149 62Z" fill="#a7a6a2"/>
  <path d="M0 134 68 71 87 86 75 130 138 65 195 87 219 114 164 95 240 149V190H0Z" fill="#121218"/>
  <path d="M0 134 68 71 54 97 63 88 55 130ZM141 66 152 92 136 79 72 132ZM164 95 240 149 240 173Z" fill="#777680"/>
  <path d="M0 139 62 95 56 114 105 104 156 85 137 104 240 132V190H0Z" fill="#26252b"/>
  <path d="M0 122 240 173 240 183 0 146Z" fill="#ffe500"/>
  <path d="m45 149 187 38H0v-9l142 3Z" fill="#151318"/>
  <path d="M95 88 171 62 152 78 223 114 148 88 127 104Z" fill="#f0f0ef"/>
  <path d="M95 88 148 88 127 104Z" fill="#b4b1ac"/>
  </svg>`;
 const signal=`<svg viewBox="0 0 120 102" aria-hidden="true" class="signal15" fill="currentColor">
 <path d="M60 5 94 25 80 39 60 28 40 39 26 25ZM12 41 32 48 32 68 50 81 51 98 14 76ZM108 41 88 48 88 68 70 81 69 98 106 76Z"/>
 <path d="M60 37 74 45 74 61 60 70 46 61 46 45Z"/>
 <path d="M20 11 38 2 42 9 28 16ZM100 11 82 2 78 9 92 16ZM9 21 18 29 12 38 2 29ZM111 21 102 29 108 38 118 29ZM60 76 66 81 60 100 54 81Z"/>
 </svg>`;
 const pathLogo=`<svg viewBox="0 0 100 100" class="path15" aria-hidden="true">
 <path d="M10 100 0 68 40 60 12 36 67 13 53 8 100 0 80 39 79 28 40 40 76 71Z" fill="currentColor"/></svg>`;
 // 开场卡面只在首次抵达或手动重播时参与绘制，不改变按钮点击区域。
 const cover151=body=>`<span aria-hidden="true" class="face151">${body}</span>`;
 const layers151=cover151(`<svg class="atlas151" viewBox="0 0 200 270" fill="none" aria-hidden="true">
   <path stroke="#f8e140" stroke-width="1.5" stroke-dasharray="5 6" d="M19 93v114m162-114v114M100 35v100m0 39v73"/>
   ${[0,1,2,3].map((v)=>`<g transform="translate(0 ${155-v*35})"><g class="slab151" style="--level:${v}">
    <path fill="#121117" stroke="#eedc31" stroke-width="1.8" d="M9 55 100 10 191 55V62L100 108 9 62Z"/>
    <path fill="${['#6e6d71','#888687','#b8b5b2','#eeeade'][v]}" stroke="#171621" stroke-width="3" d="M9 55 100 9 191 55 100 101Z"/>
    <path stroke="#27252b" stroke-width="1.3" opacity=".58" d="M22 55 100 16 178 55 100 94Z M49 42l79 37m26-12L76 28m-27 41 77-40m27 14-78 40"/>
    <path d="m25 55 57-27 42 18 14-3 36 15-21 10-21-8-31 16-35-3Z" fill="#22212a" opacity=".4"/>
    <path d="m48 55 23-14 18 4 10-11 50 23-43 24-23-15-26-1Z" fill="${v===3?'#ffdf13':'#191820'}"/>
    <path fill="#ffdf13" d="M24 63 34 68V74L24 69ZM38 70 47 75V81L38 76ZM176 63l-9 5v6l9-5Z"/>
   </g></g>`).join('')}
   <path class="road151" stroke="#ffe60a" stroke-width="8" stroke-linejoin="round" d="m38 224 79-54-59-32 72-47-35-27 59-40"/>
   <path class="head151" d="m110 23 60-13-17 54-9-29Z" fill="#ffe60a"/>
  </svg><i class="streak151"></i>`);
 const radar151=cover151(`<svg class="radar151" viewBox="0 0 160 160" fill="none" stroke="currentColor">
   <circle cx="80" cy="80" r="69" stroke-width="6" stroke-dasharray="2 7.02"/>
   <circle cx="80" cy="80" r="60" stroke-width="2"/>
   <circle cx="80" cy="80" r="43" stroke-width="5" stroke-dasharray="53 14.54"/>
   <path d="M80 0v29m0 102v29M0 80h29m102 0h29" stroke-width="3"/>
   <path d="M80 80 42 35A59 59 0 0 1 93 22Z" fill="currentColor" opacity=".28" stroke="none"/>
   <path d="M80 80 93 22" stroke-width="3"/></svg>
   <svg viewBox="0 0 84 84" class="aim151" fill="currentColor">
    <path d="m3 17 39-10 39 10-39 21ZM11 33l28 14v27L11 58Zm62 0L45 47v27l28-16ZM40 21l-12 3 14 6 15-6Z" fill-rule="evenodd"/>
   </svg><i class="streak151"></i>`);
 const flags151=cover151(`<svg viewBox="0 0 180 158" class="flags151" fill="currentColor">
  <g class="flag151"><path d="M17 40l43-13 12 17-27 8 42 56-7 9-46-61-14 4Z"/><path d="m24 61 57 67-44-65Z" opacity=".65"/></g>
  <g class="flag151"><path d="m163 40-43-13-12 17 27 8-42 56 7 9 46-61 14 4Z"/><path d="m156 61-57 67 44-65Z" opacity=".65"/></g>
  <path d="m90 18 18 27-18 45-18-45Zm0 102 9 11-9 11-9-11Z"/>
  </svg><i class="streak151"></i>`);
 const coin151=cover151(`${logo}<i class="streak151"></i>`);
 const fmt=n=>Number(n||0).toLocaleString('zh-CN');
 const basicBtn=(k,name,title=name)=>`<button type="button" data-15="${k}" title="${title}" aria-label="${title}">${icon(k)}${name?`<span>${name}</span>`:''}</button>`;
 const topNav=(name,back='back')=>`<header class="top15">
  <nav>${basicBtn(back,'','返回')}${basicBtn('home','','主界面')}</nav>
  <h1>${name}</h1></header>`;
 const digits=(n,w=2)=>String(n).padStart(w,'0');
 function press(k='click'){Snd.boot();sfx(k)}
 function detach(){
  bg?.remove();bg=desk=null;
  stage.classList.remove('front15');stage.removeEventListener('pointermove',parallax);
  stage.removeEventListener('pointerleave',neutral)
 }
 function parallax(e){
  if(!bg||e.pointerType!=='mouse'||StrikeArt.reduce()||!$('.desk15',box))return;
  bg.style.setProperty('--dx',(e.clientX/innerWidth-.5).toFixed(3));
  bg.style.setProperty('--dy',(e.clientY/innerHeight-.5).toFixed(3))
 }
 function neutral(){if(bg){bg.style.setProperty('--dx',0);bg.style.setProperty('--dy',0)}}
 function sceneHome(){
  if(bg)return;
  const lamps=['mast','bow','field1','field2','field3'].map((k,j)=>{
   const [x,y]=rig.home[k][0];return `<i class="light15 ${j===0?'red15':''}" style="left:${x}%;top:${y}%;animation-delay:-${j*.64}s"></i>`
  }).join('');
  bg=el(`<div class="studio15" aria-hidden="true"><div class="set15">
   <img src="${url('stage15/home')}" alt="" fetchpriority="high" draggable="false">
   <div class="sheen15" style="clip-path:polygon(${rig.home.bill.map(([x,y])=>x+'% '+y+'%').join(',')})"></div>
   ${lamps}</div></div>`);
  stage.insertBefore(bg,box);stage.classList.add('front15');
  stage.addEventListener('pointermove',parallax);stage.addEventListener('pointerleave',neutral)
 }
 function mount(page,markup){
  const h=desk=el(`<main class="desk15 ${page}15" aria-label="${page==='home'?'泰拉远征':page==='map'?'选择地图':page==='hall'?'联机大厅':page==='atelier'?'创意工坊':'数据统计'}" tabindex="-1">${markup}</main>`);
  open(h);box.classList.add('screen15');box.scrollLeft=box.scrollTop=stage.scrollLeft=stage.scrollTop=0;
  bg.classList.toggle('mask15',page!=='home');
  h.focus({preventScroll:true});return h
 }
 function restoreFocus(key){if(key)desk?.querySelector('[data-15="'+key+'"]')?.focus({preventScroll:true})}
 function choice(h,select){h.onclick=e=>{
  const b=e.target.closest('button[data-15]');if(!b||b.disabled||!h.contains(b))return;
  select(b.getAttribute('data-15'),b)
 }}

 function show(section='home',invite=''){
  sceneHome();
  if(section==='hall')Hall15.show({mount,icon,press,topNav,rig:rig.hall,invite});
  else if(section==='mapCoop')mapPage('coop');
  else if(section==='map')mapPage();
  else if(section==='data')archive();
  else home()
 }
 function home(key){
  Sweep16.go('home');
  metaRefresh();const old=load(),records=Archive15.read(meta),opened=KEYS.filter(opOpen).length;
  const sound=()=>`${icon(Snd.on?'sound':'quiet')}`;
  const h=mount('home',`<h1 class="read15">泰拉远征</h1>
  <nav class="cap15" aria-label="选项">
    ${Screen15.passButton()}${basicBtn('news','更新公告')}${basicBtn('book','远征手册')}${basicBtn('tune','规则模块')}
    <button data-15="audio" class="sound15" aria-pressed="${Snd.on}" aria-label="音量设置" title="音量设置">${sound()}</button>${Screen15.button()}
  </nav>
  <button type="button" class="ws-door" data-15="workshop" aria-label="创意工坊"><img draggable="false" alt="" src="${url('stage15/insignia')}"><span><small>WORKSHOP</small><b>创意工坊${arrow}</b></span></button>
  <section class="play15" aria-label="出发">
   <button type="button" class="tile15 start15" data-15="start" aria-label="开始游戏">
    <span class="panel15"><span class="label15">开始游戏${arrow}</span>
    <span class="num15">${PF.map==='jieyuan'?'02':'01'}<i>/02</i></span>
    <span class="mapName15">${PF.map==='jieyuan'?'炎国·界园':'泰拉大陆'}</span>
    ${peaks}<span class="caption15">${PF.map==='jieyuan'?'JIEYUAN':'NORTHBOUND'}</span>${layers151}</span>
   </button>
   <button type="button" class="tile15 drill15" data-15="drill" aria-label="新手演练">
    <span class="panel15"><span class="label15">新手演练${arrow}</span>
    <span class="teach15"><b>IX</b><img src="${url('v/kal')}" alt="" draggable="false"></span>
    <span class="caption15">TRAINING</span>${radar151}</span>
   </button>
   <button type="button" class="tile15 team15" data-15="team" aria-label="联机大厅">
    <span class="panel15"><span class="label15">联机大厅${(n=>n?`<i class="sv15">存档 ${n}</i>`:'')(Save16.list().length)}${arrow}</span>${signal}
    <span class="caption15">CO-OP</span><span class="players15"><i></i><i></i><i></i></span>${flags151}</span>
   </button>
  </section>
  <section class="left15" aria-label="记录与解锁">
   <button type="button" class="tile15 data15" data-15="data" aria-label="数据统计">
    <span class="panel15">${crest()}<span class="caption15">RECORDS</span>${badge}
    <span class="label15">数据统计${arrow}</span></span>
   </button>
   <button type="button" class="tile15 store15" data-15="store" title="学识商店 · 已解锁 ${opened} / ${KEYS.length} 个职业" aria-label="学识商店，${meta.p} 点学识">
    <span class="panel15">
     <span class="cash15 ${meta.p>=1000?'long15':''}">${logo}<b>${fmt(meta.p)}</b></span>
     <span class="caption15">LORE</span><span class="label15">学识商店${arrow}</span>
     <span class="meter15"><i style="width:${opened/KEYS.length*100}%"></i></span>${coin151}
    </span>
   </button>
  </section>
  <footer class="foot15">
   ${old?`<button data-15="resume" class="continue15">${av(old.team[0])}<span><b>${old.battle3?'继续终局战斗':old.sx?.den9?'继续地牢整备':'继续远征'}${arrow}</b><small>第 ${old.day} 天　·　${DIFF[old.hard]?.n||'单人'}</small></span></button>`:
   `<button data-15="log" class="trace15" title="查看远征战报">${icon('record')}<span>远征战报</span>${icon('chevron')}</button>`}
   <div class="footRow16">${Crowd16.mark()}<button type="button" class="revision15" data-15="replay" title="重播开场动画" aria-label="重播开场动画"><b>${news17.version}</b><i></i>${records.starts?'已启程 '+fmt(records.starts)+' 次':'本机存档'}<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 4v7h7M4 10a8.5 8.5 0 1 1 .6 6"/></svg></button></div>
  </footer>`);
  Crowd16.open();
  const tag=$('.revision15',h);
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){tag.disabled=true;tag.removeAttribute('title');tag.removeAttribute('aria-label')}
  choice(h,(k,b)=>{
   if(h!==desk||HL.busy||NET)return;
   if(k==='replay'){press();window.TerraArrival15?.replay();return}
   if(k==='audio'){
    showSound23(()=>{b.setAttribute('aria-pressed',String(Snd.on));b.innerHTML=sound()});return
   }
   press(k==='drill'||k==='resume'?'start':k==='start'?'confirm':'click');
   switch(k){
    case 'news':showNews17(b);break;
    case 'workshop':Workshop.open({mount,home:()=>home('workshop')});break;
    case 'start':mapPage();break;
    case 'data':archive();break;
    case 'log':archive('reports');break;
    case 'drill':begin(0,null,null,true);break;
    case 'team':lobby('party');break;
    case 'resume':{
     const current=load();if(current)begin(0,current);else home();break
    }
    case 'tune':case 'store':
     Sweep16.go(k==='tune'?'rule':'store');
     bg.classList.add('mask15');
     (k==='tune'?ruleBox:metaBox)(()=>home(k));break;
    case 'book':guide10.manual('launch');break
   }
  });
  restoreFocus(key);autoNews17(h)
 }
 function mapPage(mode='solo'){
  Sweep16.go('map');
  const jy=PF.map==='jieyuan',land=landFor(PF.map),number=jy?'02':'01',title=jy?'炎国·界园':'泰拉大陆';
  const preview=jy?'jieyuan':'relief',enemies=Object.values(jy?JY_FOES5:FOES);
  const markers=['north','origin'].map(k=>{
   const [x,y]=rig[preview][k][0];
   return `<span class="marker15 ${k}15" style="left:${x}%;top:${y}%"><b>${land.cells[k==='origin'?land.start:land.boss].pl.n}</b></span>`
  }).join('');
  const region=(id,n,label,task)=>`<button type="button" data-15="${id}" class="regionName15" aria-pressed="${id===PF.map}" aria-label="${n} / 02 ${label} TE-${n} ${task}">
   <span>${n}</span><b>${label}</b><i>${id===PF.map?'✓':'›'}</i></button>`;
  const h=mount('map',`<div aria-hidden="true" class="terrain15"></div>
   ${topNav('选择地图')}
   <button data-15="land" class="miniMap15" aria-label="放大查看${title}地图">
    <span class="diorama15"><img src="${url('stage15/'+preview)}" alt="" draggable="false">${markers}</span>
    <span class="magnify15">${icon('expand')} 查看全图</span>
   </button>
   <section class="region15" aria-label="战役地图">
    <span class="kicker15">EXPEDITION</span>
    <div class="idx15"><strong>${number}</strong><i>/ 02</i></div>
    <div class="regions15">${region('terra','01','泰拉大陆','北线失联')}${region('jieyuan','02','炎国·界园','闭园镇抚')}</div>
    <div class="subtitle15">三章主线　·　${(jy?MQ_JIEYUAN:MQ).length} 个阶段</div>
   </section>
   <aside class="intel15">
    <div class="art15"><img alt="" draggable="false" src="${url(jy?'p/char_4121_zuole':'p/'+OPS.typhon.id)}">
     <div><small>TE-${number}</small><h2>${jy?'闭园镇抚':'北线失联'}</h2></div></div>
    <nav><button data-15="land" aria-label="查看地图">${icon('map')} 地图</button><button data-15="enemy" aria-label="查看敌人">${icon('target')} 敌人</button>${jy?`<button data-15="guide" aria-label="界园游览须知">${icon('book')} 须知</button>`:''}</nav>
    <article>${jy?`<strong>岁气正盛，界园闭园一日。</strong>
     <p>藏钱木盒 · 四向是非境 · 五种结局</p>
     <small>${land.towns.length} 个整备点　/　5 处树洞　/　${enemies.length} 种敌人</small>`:
     `<strong>测绘队在雪线以北失去了联络。</strong>
     <p>从罗德岛本舰出发，找回记录仪，循着三枚谐振簧片的信号前往原初之地。</p>
     <small>${land.towns.length} 个城镇节点　/　${enemies.length} 种敌人</small>`}</article>
   </aside>
   <nav class="mode15" aria-label="游戏模式">
    <button data-15="solo" aria-pressed="false">${icon('solo')}<span>单人远征</span></button>
    <button data-15="coop" aria-pressed="false">${icon('party')}<span>联机组队</span></button>
    <button data-15="host" aria-pressed="false">${icon('target')}<span>带团</span></button>
   </nav>
   <button class="action15" data-15="act"><small></small><b>开始行动</b>${pathLogo}</button>`);
  h.classList.toggle('garden15',jy);
  const set=()=>{
   for(const b of $$('.mode15 button',h))b.setAttribute('aria-pressed',String(mode===b.getAttribute('data-15')));
   $('.action15 small',h).textContent=mode==='host'?'前往带团准备室':mode==='solo'?'前往队伍整备':'前往联机大厅'
  };
  set();
  choice(h,(k,b)=>{
   press(k==='act'?'confirm':k==='solo'||k==='coop'?'pick':'click');
   switch(k){
    case 'home':case 'back':home('start');break;
    case 'terra':case 'jieyuan':
     if(k===PF.map)intel(false,b);
     else{PF.map=k;pfSave();mapPage(mode);restoreFocus(k)}
     break;
    case 'guide':{const h=modal('界园游览须知',`<article class="noticeJ15"><p>${JY_NOTICE}</p><div><b>闭园镇抚</b><p>岁气最盛时，司岁台与天师府会同入园。循梁的指引，先到听运亭首投。每日可从藏钱木盒择三枚，持有余钱可险投第四枚。钱效持续至下次投钱，筹谋可以再投。</p>
     <b>是非境</b><p>从月洞门向四方探索 63 处房间。经拾遗、易与积攒通宝，筹谋改变品相。镇抚两处守卫方可进入深处。每次入境点亮 3 点烛火，过一门用去 1 点，最后一点照到的房间仍会结算。每个树洞只能进一次，离境后洞口合拢。</p>
     <b>攻略险路</b><p>击破雕伥可解除远程减伤与加速，胜利多得 4 锭。受符的队员下一次行动会被封住，队友可以花一次行动替其揭符，两人各回复 1 点技力。器伥击破后会碎落小物件，两动内没打碎就会逸散，伤及全队。</p><b>晦明与承梁</b><p>初相依通宝而定。每次行动可反转一次。与易同相，轮初获得护盾；异相攻击更强。与承梁同相命中即可破阵。易再起时全场反相。</p>
     <nav class="jyLinks2"><button type="button" data-cash>通宝图录</button><button type="button" data-end>结局图册</button></nav></div></article>`,'guideJ15',b);
     $('[data-cash]',h).onclick=e=>GardenCopper.book(modal,e.currentTarget);$('[data-end]',h).onclick=e=>GardenJournal.book(modal,e.currentTarget,null);break}
    case 'land':case 'enemy':intel(k==='enemy',b);break;
    case 'solo':case 'coop':case 'host':mode=k;set();break;
    case 'act':
     if(mode==='host')Workshop.open({mount,home:()=>mapPage(mode),direct:PF.map});
     else lobby(mode);
     break
   }
  })
 }
 function gardenChart15(b){
  const L=LAND_JIEYUAN,C=L.cells;
  const h=modal('炎国·界园',`<div class="atlas15"><div class="chart15"></div>
   <section><span class="kicker15">TE-02　/　闭园镇抚</span><h3>五峰六筑</h3>
   <label>定位地点<select aria-label="定位地点"></select></label><div class="routes15"></div></section></div>
   <footer>朱线为红木栈道　·　金线为高空缆车　·　见字祠须步行登顶</footer>`,'chartBox15 gardenChart15',b);
  const places=['邙山镇','听运亭','观景长廊','迎客楼','回望门','留影祠','藏宝阁','录籍塔','岁陵裂隙','见字祠'].map(n=>C[L.sites[n]]);
  const point=q=>[Math.round(56+(q.c+(q.r&1)*.5)*10.5),Math.round(79+q.r*9.095)];
  const paths={};
  for(const q of C){
   const [x,y]=point(q),k=q.k===3?'6fb9bb':q.k===2?'887785':q.b==='forest'?'b68e8c':NAT_JIEYUAN[q.z].col;
   paths[k]=(paths[k]||'')+'M'+x+' '+(y-6.35)+'l5.5 3.2v6.3l-5.5 3.2-5.5-3.2v-6.3Z'
  }
  const routes=L.paths.map(({cable,p})=>{
   const d=p.map((i,j)=>(j?'L':'M')+point(C[i]).join(' ')).join(' ');
   return `<path stroke="#512432" stroke-width="11" d="${d}"/><path stroke="${cable?'#ffe332':'#c6453f'}" stroke-width="6" d="${d}"/>`
  }).join('');
  $('.chart15',h).innerHTML=`<svg viewBox="0 0 840 968" role="img" aria-label="邙山镇、五峰六筑、缆车与闭园禁区">
   ${Object.entries(paths).map(([k,d])=>`<path fill="#${k}" d="${d}"/>`).join('')}
   <g fill="none" stroke-linejoin="round">${routes}</g>
   ${places.map((q,j)=>{
    const [x,y]=point(q),left=[2,3,4,5].includes(j),xx=left?-19:19;
    return `<g data-point15="${j}" transform="translate(${x} ${y})" style="cursor:pointer">
     <circle r="11" stroke="#2b1b2f" stroke-width="4" fill="${j>7?'#ff6489':'#fff4b4'}"/>
     <text x="${xx}" y="9" text-anchor="${left?'end':'start'}" fill="white" font-size="27" font-weight="800" stroke="#301f31" stroke-width="8" paint-order="stroke">${q.pl.n}</text></g>`
   }).join('')}
   <g class="pick15" pointer-events="none"><circle r="19" stroke="#ffea00" stroke-width="5" fill="none"/><path d="M0-20 -14-42H14Z" fill="#ffed1c"/></g></svg>`;
  const select=$('select',h);
  select.innerHTML=places.map((q,i)=>`<option value="${i}">${q.pl.n}</option>`).join('');
  const locate=i=>{
   const q=places[i],[x,y]=point(q);
   select.value=String(i);$('.pick15',h).setAttribute('transform','translate('+x+' '+y+')');
   const links=L.paths.filter(o=>q.i===o.a||q.i===o.b).map(o=>
    `<p>${o.cable?'高空缆车':'红木栈道'}　→　${C[q.i===o.a?o.b:o.a].pl.n}</p>`);
   $('.routes15',h).innerHTML=`<b>${GardenGauge4.label(q.pl.n)}</b><p class="chartHeight4 ${GardenGauge4.style(q.pl.n)}">${GardenGauge4.measure(q.pl.n)}</p><p>${q.pl.full}</p>${links.join('')}`+(i===7?'<p>常规游线至此结束。</p>':i===8?'<p>交接云与漆后，沿陡降的石径下至始末陵，迎战望。</p>':i===9?'<p>在这里交接信物。未改线时与园主易、梁试阵。</p>':'')
  };
  select.onchange=()=>locate(+select.value);
  $('.chart15',h).onclick=e=>{const node=e.target.closest('[data-point15]');if(node){locate(+node.getAttribute('data-point15'));sfx('pick')}};
  locate(0)
 }
 function modal(title,contents,extra,invoker){
  // 战斗命令条位于 HUD，此时 #box 隐藏并禁止鼠标事件。战斗中的钱谱跟随舞台。
  const battleSheet=G?.jy5&&scene==='arena'&&invoker?.hasAttribute?.('data-live5'),purse=invoker?.id==='purse16';
  const dialog=el(`<dialog class="dialog15 ${extra}" aria-label="${title}">
    <header><b>${title}</b><button type="button" aria-label="关闭详情" data-close15>${icon('close')}</button></header>${contents}</dialog>`,battleSheet||purse?stage:box);
  if(purse&&!battleSheet){
   const game=G,guard=new MutationObserver(()=>{if(G!==game||!hud.classList.contains('live'))dialog.close()});
   guard.observe(hud,{attributes:true,attributeFilter:['class']});dialog.addEventListener('close',()=>guard.disconnect(),{once:true})
  }
  if(battleSheet){
   const game=G,fight=G.B;
   const guard=new MutationObserver(()=>{if(G!==game||G.B!==fight||scene!=='arena'||!hud.classList.contains('fight'))dialog.close()});
   guard.observe(hud,{attributes:true,attributeFilter:['class']});guard.observe(hud.ord,{childList:true});
   dialog.addEventListener('close',()=>guard.disconnect(),{once:true})
  }
  $('[data-close15]',dialog).onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  });
  dialog.onclose=()=>{dialog.remove();if(invoker?.isConnected)invoker.focus({preventScroll:true});sfx('click')};
  dialog.showModal();return dialog
 }
 function intel(foes,b){
  if(foes){
   if(PF.map==='jieyuan')return GardenActors.book(modal,b);
   const list=Object.values(FOES);
   const h=modal('敌人情报',`<div class="lookup15"><input type="search" placeholder="搜索敌人或能力" aria-label="搜索敌人或能力" autocomplete="off"><output></output></div>
     <div class="foeList15"></div><footer>基础数值会随难度和等级调整。</footer>`,'foes15',b);
   const input=$('input',h),cards=$('.foeList15',h);
   const draw=()=>{
    const search=input.value.trim().toLowerCase(),filtered=list.filter(v=>(v.cn+' '+(v.tip||'')).toLowerCase().includes(search));
    $('output',h).textContent=filtered.length+' / '+list.length+' 种';
    cards.innerHTML=filtered.map(v=>`<article><img src="${foeIcon15(v.id)}" alt=""><div>
     <strong>${esc(v.cn)}</strong>
     <span>生命 ${v.hp}　攻击 ${v.atk}　速度 ${v.spd}</span>
     <span>物防 ${v.def||0}　法抗 ${v.res||0}</span></div>
     ${v.tip?`<p>${esc(v.tip)}</p>`:''}</article>`).join('')||'<p>没有匹配的敌人。</p>';
    cards.scrollTop=0
   };
   input.oninput=draw;draw();return
  }
  if(PF.map==='jieyuan')return gardenChart15(b);
  const h=modal('泰拉大陆',`<div class="atlas15"><div class="chart15"></div>
   <section><span class="kicker15">TE-01　/　北线失联</span><h3>铁路与城镇</h3>
   <label>定位地点<select aria-label="定位地点"></select></label>
   <div class="routes15"></div></section></div><footer>疆域参考　森空岛 @terminator7211、@陈谈　·　移动城市显示初始位置</footer>`,'chartBox15',b);
  const C=LAND.cells,places=[C[LAND.start],C[LAND.boss],...LAND.towns.filter(t=>t.i!==LAND.start)];
  const point=q=>[Math.round((q.c+(q.r&1)*.5)*10),Math.round((q.r-10)*8.66)];
  const paths={},palette={dark:'#8876a6',mt:'#796e79',snow:'#ebebf8',ice:'#c5ccde',forest:'#60938a',grass:'#a2b792',rock:'#8d8f98',sand:'#dcb877'};
  for(const q of C){
   if(q.sea)continue;
   const [x,y]=point(q);
   const k=q.b==='dark'&&q.r>75?'mt':q.b;
   paths[k]=(paths[k]||'')+'M'+x+' '+(y-6)+'l5 3v6l-5 3-5-3v-6Z'
  }
  $('.chart15',h).innerHTML=`<svg viewBox="0 0 840 968" role="img" aria-label="泰拉大陆城镇、铁路与选中的地点">${Object.entries(paths).map(([k,d])=>`<path fill="${palette[k]||'#818091'}" d="${d}"/>`).join('')}
    <path stroke="#352e37" fill="none" stroke-width="4" d="${LAND.rail.map(([a,b])=>'M'+point(C[a]).join(' ')+'L'+point(C[b]).join(' ')).join('')}" />
    ${places.map((q,j)=>{const [x,y]=point(q);return `<circle data-point15="${j}" cx="${x}" cy="${y}" r="${j<2?10:6}" stroke="#171520" stroke-width="3" fill="${j===1?'#ff456a':'#fce637'}"/>`}).join('')}
    <g class="pick15" pointer-events="none"><circle r="18" stroke="#ffea00" stroke-width="6" fill="none"/><path d="M0-16 -12-36H12Z" fill="#ffed1c"/>
    <g class="tag15"><rect x="-155" y="-99" width="310" height="63" rx="6" fill="#16151c"/><text y="-55" text-anchor="middle" fill="#ffea00" font-size="33" font-weight="bold"></text></g></g></svg>`;
  const select=$('select',h);
  select.innerHTML=places.map((q,i)=>`<option value="${i}">${q.pl.n}</option>`).join('');
  const locate=i=>{
   const q=places[i],dest=LAND.rail.filter(([a,b])=>a===q.i||b===q.i).map(([a,b])=>C[a===q.i?b:a].pl.n);
   const [x,y]=point(q);
   select.value=String(i);
   $('.pick15',h).setAttribute('transform','translate('+x+' '+y+')');
   $('.tag15',h).setAttribute('transform','translate('+(Math.max(157,Math.min(683,x))-x)+' 0)');
   $('.pick15 text',h).textContent=q.pl.n;
   $('.routes15',h).innerHTML=(i===0?'<b>远征起点</b>':i===1?'<b>远征终点</b><p>穿过雪线，迎战萨米的意志。</p>':'')+(dest.length?`<p>直达 ${dest.join('、')}</p>`:'')
  };
  select.onchange=()=>locate(+select.value);
  $('.chart15',h).onclick=e=>{const i=e.target.getAttribute('data-point15');if(i!==null){locate(+i);sfx('pick')}};
  locate(0)
 }

 const stars=[
  ['start','初次启程','跟随小队离开罗德岛本舰','flag'],
  ['stage2','龙门来电','推进主线至龙门','map'],
  ['stage3','风暴之眼','回收天灾晶核','storm'],
  ['final','越过雪线','击败萨米的意志，完成远征','trophy'],
  ['floor','地下先锋','攻破一个地牢战斗层','fort'],
  ['ice','踏雪前行','打通冰窟或雪地祸源','snow'],
  ['kraken','深海猎手','击败海嗣巨兽本体','sea'],
  ['scourge','平息灾厄','击败一名灾厄首领','swords'],
  ['hero','英雄巡礼','拜访英雄雕像','idol'],
  ['catch','满载而归','完成一次全中海钓检定','catchFish']
 ];
 const ending={win:'远征完成',lost:'远征中止',storm:'天灾抵达'};
 const date15=d=>{
  const t=new Date(d);
  return t.getFullYear()+'.'+digits(t.getMonth()+1)+'.'+digits(t.getDate())+'　'+digits(t.getHours())+':'+digits(t.getMinutes())
 };
 const sum15=(label,n)=>`<div><dt>${label}</dt><dd>${typeof n==='string'?n:fmt(n)}</dd></div>`;
 function archive(tab='overview'){
  Sweep16.go('data');
  const origin=tab==='reports'?'log':'data';
  metaRefresh();const A=Archive15.read(meta),saved=load();
  const earned=stars.filter(([k])=>A.get(k)).length;
  const h=mount('archive',`${topNav('数据统计')}
   <div class="sheet15"><div class="tabs15">
     <button data-15="overview">远征概览</button><button data-15="reports">远征战报</button>
    </div><div class="pages15"></div></div>`);
  const pages=$('.pages15',h);
  let view='all',diff=-1,filtered=[];
  const overview=()=>{
   pages.innerHTML=`<section class="totals15">
      <div class="decor15">${crest('peak')}</div>
      <div class="names15"><small>TERRA EXPEDITION</small><h2>${PF.map==='jieyuan'?'闭园镇抚':'北线失联'}</h2><b>${PF.map==='jieyuan'?'炎国·界园':'泰拉大陆'}</b></div>
      <dl>${sum15('累计启程',A.starts)}${sum15('远征通关',A.clears)}${sum15('累计学识',A.paid)}${sum15('可用学识',A.points)}</dl></section>
    <div class="medals15"><header><h3>远征里程碑　<b>${earned} / ${stars.length}</b></h3><small>每达成一次便会累计</small></header>
    <div class="awards15">${stars.map(([k,n,d,mark],i)=>`<button data-15="medal" data-index="${i}" aria-pressed="false" title="${d}" class="${A.get(k)?'earned15':''}">
     ${crest(mark,['#ffe900','#74edea','#ffe800','#fff283','#f7ca87','#86edff','#ff699f','#ff7084','#ffccaf','#b8fa7e'][i])}<span>${n}</span><b>× ${fmt(A.get(k))}</b></button>`).join('')}</div>
    <div class="awardNote15" role="status"></div>
    <div class="lower15"><span>${saved?'单人存档　·　第 '+saved.day+' 天　·　'+(DIFF[saved.hard]?.n||''):'记录保存在当前浏览器'}${metaFault?'　·　保存失败，部分记录暂存本页':''}</span>
     <button data-15="reports">查看战报 ${icon('go')}</button></div></div>`;
   medal(Math.max(0,stars.findIndex(([k])=>!A.get(k))))
  };
  const medal=i=>{
   const [k,n,d]=stars[i],v=A.get(k);
   $$('.awards15 button',pages).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   $('.awardNote15',pages).innerHTML=`<b>${n}</b><span>${d}</span><strong>${v?'已达成 '+fmt(v)+' 次':'未达成'}</strong>`
  };
  const reports=()=>{
   pages.innerHTML=`<section class="report15">
    <div class="filters15"><label>模式<select aria-label="模式"><option value="all">全部</option><option value="solo">单人</option><option value="net">联机</option></select></label>
    <label>难度<select aria-label="难度"><option value="-1">全部</option>${DIFF.map((d,i)=>`<option value="${i}">${d.n}</option>`).join('')}</select></label>
    <span>仅统计 v15 起结算的正式远征</span></div>
    <dl></dl><div class="log15"></div><footer>${icon('record')}最近 ${Archive15.limit} 局保留逐人数据。新手演练不计入战报。</footer>
    </section>`;
   const [m,d]=$$('.filters15 select',pages);
   m.value=view;d.value=String(diff);
   m.onchange=d.onchange=()=>{view=m.value;diff=+d.value;sfx('pick');paintReports()};
   paintReports()
  };
  function paintReports(){
   filtered=A.list(view,diff);
   const n=filtered.length,w=filtered.filter(v=>v.how==='win').length,sum=k=>filtered.reduce((s,r)=>s+r[k],0);
   $('.report15 dl',pages).innerHTML=[
    ['已结算',n],['通关率',n?(100*w/n).toFixed(1).replace(/\.0$/,'')+'%':'—'],['战斗胜场',sum('wins')],
    ['击倒敌人',sum('kills')],['小队伤害',sum('dmg')],['小队承伤',sum('tank')],['小队治疗',sum('healed')],['肃清祸源',sum('den')]
   ].map(p=>sum15(...p)).join('');
   const log=$('.log15',pages);
   log.innerHTML=n?filtered.map((v,j)=>`<button class="line15 ${v.how==='win'?'won15':''}" data-15="report" data-index="${j}">
    <b>${ending[v.how]}</b><time>${date15(v.date)}</time>
    <span>${v.net?'联机':'单人'} · ${DIFF[v.hard].n}</span><span>${v.map15==='jieyuan'?'界园 · ':''}第 ${v.day} 天</span>
    <span>胜利 ${v.wins} 场</span><span>学识 +${v.paid}</span>${icon('chevron')}</button>`).join(''):
    `<div class="noLog15">${crest('record')}<h3>${A.history.length?'没有符合筛选条件的战报':'尚无已结算的远征'}</h3>
     <p>${A.history.length?'更换模式或难度后再查看。':'远征结束后，可在这里查看三名干员的表现。'}</p>
     <button data-15="${A.history.length?'clear':'start'}">${A.history.length?'重置筛选':'开始游戏'} ${icon('go')}</button></div>`;
   log.scrollTop=0
  }
  function report(v,b){
   const crew=v.crew.filter(a=>Object.hasOwn(OPS,a[0]));
   modal(ending[v.how]+'　/　'+(v.map15==='jieyuan'?'闭园镇抚':'北线失联'),`<section>
    <header>${v.net?'联机':'单人'} · ${DIFF[v.hard].n}　 第 ${v.day} 天　·　主线 ${Math.min(v.stage+1,MQ.length)} / ${MQ.length}<time>${date15(v.date)}</time></header>
    <dl>${sum15('战斗胜场',v.wins)}${sum15('击倒',v.kills)}${sum15('伤害',v.dmg)}${sum15('承伤',v.tank)}${sum15('治疗',v.healed)}${sum15('倒地',v.downs)}${sum15('学识',v.paid)}</dl>
    <div class="crew15">${crew.map(([k,lk,lv,kills,dmg,tank,healed,downs])=>{
     const d=dress(k,lookOk(k,lk),v.hard);
     return `<article><header><img alt="" src="${url('p/'+d.id)}"><div><b>${esc(d.cn)}</b><small>${OPS[k].job} · Lv ${lv}</small></div></header>
      <dl>${sum15('伤害',dmg)}${sum15('承伤',tank)}${sum15('治疗',healed)}${sum15('击倒',kills)}${sum15('倒地',downs)}</dl></article>`
    }).join('')||'<p>本局仅保留小队汇总数据。</p>'}</div></section>`,'reportBox15',b)
  }
  function draw(){
   $$('.tabs15 button',h).forEach(b=>b.setAttribute('aria-pressed',String(tab===b.getAttribute('data-15'))));
   if(tab==='overview')overview();else reports();pages.scrollTop=0
  }
  choice(h,(k,b)=>{
   press('click');
   switch(k){
    case 'back':case 'home':home(origin);break;
    case 'overview':case 'reports':tab=k;draw();break;
    case 'medal':medal(+b.dataset.index);break;
    case 'clear':view='all';diff=-1;draw();break;
    case 'start':mapPage();break;
    case 'report':report(filtered[+b.dataset.index],b);break
   }
  });
  draw()
 }
 function replaceSave(old,start,back){
  const h=el(`<section class="card n-bx confirm15" role="alertdialog" aria-label="覆盖单人存档">
   <header><h3>开启新远征？</h3><button type="button" class="x" aria-label="取消">×</button></header>
   <p class="hint">新远征会覆盖第 ${old.day} 天的单人存档。已有学识和远征战报会保留。</p>
   <div class="bs"><button class="lv" data-cancel15>取消</button><button class="go" data-confirm15>覆盖并启程</button></div></section>`);
  $('.x',h).onclick=$('[data-cancel15]',h).onclick=()=>{sfx('click');back()};
  $('[data-confirm15]',h).onclick=()=>{
   const now=load();
   if(now&&(now.s!==old.s||now.day!==old.day||now.tn!==old.tn))return replaceSave(now,start,back);
   start()
  };
  open(h);$('[data-cancel15]',h).focus()
 }
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||!document.body.classList.contains('lob-on')||
    document.querySelector('dialog[open],#g10Book:not([hidden])'))return;
  const b=$('.top15 [data-15="back"],.card .x,.lo-b.wd [data-w],.lo-md [data-bk],.lo-b:not(.inr) [data-title15]',box);
  if(b&&!b.hidden){e.preventDefault();b.click()}
 });
 return {show,detach,icon,liuModal:modal,replaceSave,shape:k=>glyph[k],gardenBook:(kind,b,k)=>kind==='liuer'?LiuLive.book(modal,b,G):kind==='end'?GardenJournal.book(modal,b,G,k):kind==='cash'?GardenCopper.book(modal,b):GardenActors.book(modal,b,k)}
})();

