# 豆包与 DeepSeek 网页批量核对实测

2026-12-27 · [查看对照表和逐笔记录](https://jiuerni.github.io/workskills-ai/zh/model-errors/#web-batch) · [八份答卷](web-arithmetic.json) · [题目生成与计分](web-arithmetic.js)

这次只测一个问题。给助手看核算工具算出的数字，能否帮它做对最后一步判断？

豆包用网页快速模式，DeepSeek 网页关闭深度思考和联网搜索。均未用付费 API。未确认后台模型版本。数据全部合成。没有安装平台插件，也未测试助手自行选择和执行工具的能力。

每个助手开 4 个新对话，每次收到 72 笔，按以下顺序各答一次。两批使用不同题目，第二批颠倒任务顺序，同时先测附数字版。没有挑选最优答卷。八次回复整理为组号和 Y/N 字母串。两平台共 288 组逐笔对照，来自 144 笔不同输入。一个回复内的错位或重复可能同时影响多笔，不能按 288 次独立实验估计置信度。

| 答卷顺序 | 题目顺序 | 附核算数字 |
|---|---|---|
| 1 | 第一批 A B C | 否 |
| 2 | 第一批 A B C | 是 |
| 3 | 第二批 C B A | 是 |
| 4 | 第二批 C B A | 否 |

每批每项 24 笔，标准答案各有 12 个是和 12 个否。直接问只给三个输入值。附数字版保留原值和题序，另附对应脚本生成的中间值及读数说明，隐藏脚本的最终判断。

| 任务 | 核算脚本 | 中间值 | 答是的条件 |
|---|---|---|---|
| A 报价 | [quote-math](../skills/quote-math/scripts/check.js) | 数量 × 单价（分） | 等于报价总额 |
| B 库存 | [stock-gap](../skills/stock-gap/scripts/check.js) | 现存 − 预留 | 大于等于需求 |
| C 首响 | [reply-deadline](../skills/reply-deadline/scripts/check.js) | 回复分钟 − 收到分钟 | 小于等于时限 |

例如 B2A7 表示第二批报价第 7 笔，对应答卷 A2 组的第一个字母。每组 6 笔。结果按组号对齐，缺行、错序、非 Y/N 或位数错误均停止计分。

## 如何复核

在仓库根目录用 Node.js 运行。前四行还原发送的题面，第五行按第一批、第二批、合计输出每组的直接问错数、附数字错数、改对数、改错数。最后一行独立检查公式、题面、答卷解析和预警。仅重算已保存的答卷，不会访问任何助手。

```sh
node eval/web-arithmetic.js prompt 1 direct
node eval/web-arithmetic.js prompt 1 aided
node eval/web-arithmetic.js prompt 2 aided
node eval/web-arithmetic.js prompt 2 direct
node eval/web-arithmetic.js
node --test tests/web-arithmetic.test.js
```

豆包报价总错误从 19 降至 11，但错价被当成正确从 6 增至 7。它主要减少了对正确报价的误报。实际使用时应直接核对脚本逐行结果。批量回答和单笔提问的效果可能不同，不能据此自动放行。