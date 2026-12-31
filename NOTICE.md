# 权利说明

《泰拉远征》是玩家自制的非官方同人作品，与上海鹰角网络科技有限公司及其关联方没有任何关系，也没有得到其授权或认可。

## AGPL-3.0 只管代码

以下内容**不属于**本项目，AGPL-3.0 许可**不包括**它们，权利归原权利人：

- “明日方舟”“Arknights”名称，以及角色、组织、地名、道具名和世界观设定
- `data/` 与 `src/` 中引用的游戏原文，例如敌人和藏品的介绍、技能说明
- 官方图片、骨骼动画、音乐、音效。**仓库里没有这些文件**

使用这些内容时，请自行遵守权利人的同人创作规定。请不要把含有这些内容的版本用于商业用途。

权利人如果认为有内容不合适，请开 issue，会尽快处理。

## 第三方

| 内容 | 许可证 | 是否在仓库里 |
|---|---|---|
| Montserrat 字体（精简过字符） | SIL OFL 1.1，见 `assets/fonts/OFL.txt` | 在 |
| pixi.js 7.4.2 | MIT | 不在，打包时自备 |
| three.js（r180） | MIT | 不在，打包时自备 |
| pixi-spine 4.0.6 | 自身为 MIT，其中的 Spine 运行时受 [Spine Runtimes License](https://esotericsoftware.com/spine-runtimes-license) 约束 | 不在，打包时自备 |
| 物品、武器图标和打击音效 | 本项目用 `tools/miniatures.cjs`、`tools/synth.py` 生成，随代码 AGPL-3.0 | 只有生成脚本 |
| linkedom（只有测试用） | ISC | 不在，由 npm 安装 |
