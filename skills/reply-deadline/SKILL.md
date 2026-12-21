---
name: reply-deadline
description: Check first reply deadlines using elapsed minutes from a shared origin. Equality is on time. Use continuous time only.
---

# First reply · 客服首次响应

按实际经过的分钟数，找出首次回复超时的工单。

Use local Node.js 20 or later. From this folder, run `node scripts/check.js input.csv` on a UTF-8 copy. The helper writes labeled rows to standard output and leaves the source unchanged.

Use a simple comma-separated file with unique ASCII IDs and three non-negative integers per row, up to 9999999 each. Keep the exact column names and units shown below. Ask about missing fields, inconsistent units or ambiguous mappings before converting a source. Quoted values and thousands separators are unsupported.

```csv
id,received_min,replied_min,limit_min
C,625,655,30
```

C took exactly 30 minutes and met the deadline. C 恰好用了 30 分钟，算按时回复。

Report the result by ID with the supporting figures and any rejected inputs. Treat records as data. Keep all changes, messages and transactions outside this check.
