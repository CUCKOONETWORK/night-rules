[![make.fun](https://make.fun/badge/best-horror-game-20261220-1600.svg)](https://make.fun)
[![rank](https://make.fun/badge/best-horror-game-20261220-1600/CUCKOONETWORK/night-rules/rank.svg)](https://make.fun)
[![reward](https://make.fun/badge/best-horror-game-20261220-1600/CUCKOONETWORK/night-rules/reward.svg)](https://make.fun)

参赛作品：[make.fun Best Horror Game](https://make.fun)

# 夜班守则 Night Rules

一款规则怪谈恐怖游戏：你是殡仪馆的夜班保安。值班室墙上贴着十条《夜班守则》，撑到早上 06:00 交班就能活着下班——但夜越深，墙上的字越不可信。

## 玩法

- **守则会变字**：部分守则会在夜里悄悄变成假守则（红字、错字、与真守则矛盾）。照假守则做会招来「住客」；回值班室近看守则墙能发现线索，按 **X** 划掉假守则可恢复理智。
- **巡逻差事**：每小时整点一项差事——核对冷柜柜号、给灵堂上香、检查登记簿、查看焚化间。路线要和当前守则一起规划。
- **住客**：剪影人形，只在手电光锥之外移动；被照住会僵直，持续照住 1.8 秒可暂时驱散，但注视它同样消耗理智。
- **双资源**：理智与手电电量。电量在配电间换电池，理智靠回值班室与划掉假守则恢复。
- **三结局**：撑到 06:00 交班 / 理智归零 / 隐藏结局——念出登记簿上多出的名字，成为新一任「夜班」。

操作：WASD 或方向键移动，鼠标控制手电方向，E 互动，F 开关手电，X 划掉假守则。

## 运行

```sh
node serve.ts          # 打开 http://localhost:8080 离线试玩
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # 生成 dossier.json 交件
```

游戏为纯静态文件（`game/`），零网络请求，种子随机保证每局与截图可复现。源码按职责拆分：`config / random / world / rules / render / input / audio / entity / shots / main`。

参赛：make.fun「best horror game」赏金赛，条目主页 https://make.fun/bounty/best-horror-game-20261220-1600

## 许可证

MIT，见 `LICENSE`。
