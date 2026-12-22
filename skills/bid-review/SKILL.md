---
name: bid-review
description: Compare whole packs, minimums, all-unit tiers, tax and shipping on independent supplier bids in integer fen.
---

# 整单报价复核

仅适用于单一品种、整箱采购、整单统一阶梯单价。先确认每家供应商的规则、采购量和交期。运费按未税货款门槛减免，税额按整单四舍五入到分，运费不再计税。若合同另有规则，请先核实，不要套用。

在本目录用 Node.js 20 以上运行 `node scripts/check.js bids.json`。输入为 JSON，例如

```json
{"demand":[25],"bids":[{"id":"A","pack":12,"min":1,"base":999,"tier":48,"rate":950,"taxBps":600,"freeAt":50000,"freight":900,"days":3}]}
```

pack 为每箱件数，min 为起订件数，base 和 rate 为未税单价（分），实际购入件数达到 tier 时全单用 rate。taxBps 是税率基点，freeAt 是包邮货款门槛（分），freight 是未达门槛时的整单运费（分），days 是交期天数。每个需求独立，只买满足需求和起订量的最少整箱数。

复核实际件数、税额和应付总价。报价相同时保留并列结果。按用户交付时限筛掉迟到的供应商，再比较剩余报价，注明差额与超购量。只输出建议，不下单。
