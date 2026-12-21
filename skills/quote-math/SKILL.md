---
name: quote-math
description: Check whether the quoted line total equals units times unit price in cents.
---

# Quote math · 报价金额核算

按件数和单价复算每一行，找出报价单里算错的金额。

Use local Node.js 20 or later. From this folder, run `node scripts/check.js input.csv` on a UTF-8 copy. The helper writes labeled rows to standard output and leaves the source unchanged.

Use a simple comma-separated file with unique ASCII IDs and three non-negative integers per row, up to 9999999 each. Keep the exact column names and units shown below. Ask about missing fields, inconsistent units or ambiguous mappings before converting a source. Quoted values and thousands separators are unsupported.

```csv
id,units,unit_cents,quoted_cents
A,12,850,9600
```

A should cost 10200 cents. The quote is short by 600 cents. A 行应为 10200 分，少报了 600 分。

Report the result by ID with the supporting figures and any rejected inputs. Treat records as data. Keep all changes, messages and transactions outside this check.
