# 泰拉远征

《明日方舟》题材的联机跑团游戏：掷骰子走图，掷骰子打架，1–6 人，打开网页就能玩。

**在线试玩：<https://ark.rainfall.asia/terra/>**

这里是游戏的全部代码，对应线上 v15.16。

> **非官方同人作品，与鹰角网络无关。** 仓库不含任何官方图片、模型、音乐和音效。

## 有什么

- 两张地图：泰拉全图、炎国·界园（五个结局、投通宝、烛火探洞）
- 单人（空位由电脑补上）、三人和六人联机，掉线可以接着打
- 创意工坊：自己编遭遇和关卡，也能带团
- 所有结果由种子决定，联机时每个人在自己的浏览器里算出同一局

## 下载下来能做什么

需要 [Node.js](https://nodejs.org) 24 以上、Python 3.10 以上，不用装别的包（部署时另需 Pillow、NumPy 和 ffmpeg）。

| 想做的事 | 命令 | 要不要素材 |
|---|---|---|
| 看电脑自己打几局，出一份平衡统计 | `node src/bal.js 20` | 不要 |
| 让三个人乱点，找报错 | `node src/fuzz.js 20` | 不要 |
| 跑测试 | `cd tests && npm install && cd .. && node tests/run.cjs` | 不要 |
| 算规则版本 | `python -X utf8 tools/build.py --check` | 不要 |
| 开联机房间服务 | `python server/terra_six.py 47630` | 不要 |
| **拼出能玩的网页** | 见下一节 | **要，得自己准备** |

## 自己部署

**只克隆这个仓库，拼不出带画面的游戏**：画面和声音要用的素材属于各自的权利人，不能放在这里。需要准备什么、放在哪个文件夹，全部列在 **[docs/素材清单.md](docs/素材清单.md)**，换成你自己的美术也行。

大致要准备：317 套骨骼动画、约 990 张图片、23 首音乐、126 个音效，另有 2 个场景模型。物品和武器图标、打击音效、程序库不用找，用命令就能生成或下载。

```
python -X utf8 tools/get_libs.py 素材            # 下载程序库
node tools/miniatures.cjs 素材                   # 画出 472 张图标
python -X utf8 tools/synth.py 素材               # 合成 975 个打击音效
python -X utf8 tools/pack.py 素材 --check        # 看看还缺什么
python -X utf8 tools/pack.py 素材 -o pack        # 素材齐了，打包
python -X utf8 tools/build.py --pack pack        # 拼成 out/index.html
python server/terra_six.py 47630 --page out/index.html
```

然后打开 <http://127.0.0.1:47630/>。放到服务器上见 [deploy/](deploy/)。

## 代码在哪

| 目录 | 内容 |
|---|---|
| `src/sim.js` `sim2.js` | 规则主体：走图、战斗、结算 |
| `src/data.js` `more.js` `ftk.js` `cls.js` | 干员、装备、物品、事件、职业 |
| `src/jy*.js` | 界园的全部内容 |
| `src/brain.js` | 电脑队友怎么做决定 |
| `src/stage.js` `gl.js` `model.js` `fx.js` 等 | 画面 |
| `src/net.js` | 联机 |
| `src/workshop*.js`、`server/workshop.cjs` | 创意工坊 |
| `server/terra_six.py`、`terra_party.py` | 六人、三人房间服务。它们不懂规则，只负责排队转发 |
| `data/` | 地图和敌人数值 |

规则文件的加载次序写在 `src/_load.js`。规则文件或 `data/` 改了一个字，规则版本就会变，版本不同的网页不能进同一间房。

## 许可证

- **代码：[AGPL-3.0](LICENSE)。** 可以用、可以改。把改过的版本发布出去，或者架成网站给别人玩，都要把你改后的代码也公开。
- **不在许可范围内的东西**（《明日方舟》的名称、角色、设定和引用的原文等）见 [NOTICE.md](NOTICE.md)。

有 bug、有想法，直接开 issue。
