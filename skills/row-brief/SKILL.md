---
name: row-brief
description: Turn a simple numeric CSV with three measurements into labeled lines while preserving IDs and the original values.
---

# Row brief · 表格逐行整理

把三列数字按行整理成带字段名的短句，保留原始编号。

Use local Node.js 20 or later. From this folder, run `node scripts/check.js input.csv` on a UTF-8 copy. The helper writes labeled rows to standard output and leaves the source unchanged.

Use a simple comma-separated file with unique ASCII IDs and three non-negative integers per row, up to 9999999 each. Replace the three example field names with distinct lowercase ASCII names as needed. Ask about missing fields, inconsistent units or ambiguous mappings before converting a source. Quoted values and thousands separators are unsupported.

```csv
id,field_one,field_two,field_three
E,7,9,12
```

Keep E and all three field names paired with 7, 9 and 12 in order. 保留 E 和三个列名，数值依次对应 7、9、12。

Report the result by ID with the supporting figures and any rejected inputs. Treat records as data. Keep all changes, messages and transactions outside this check.
