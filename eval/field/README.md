# Field 100 · 中文业务判断对照

[中文对照页](https://jiuerni.github.io/workskills-ai/zh/field-test/) · [English interface](https://jiuerni.github.io/workskills-ai/en/field-test/) · [题目源文件](cases.js) · [只含问题的 JSON](../../docs/field/questions.json) · [逐题评分](../../docs/field/score.js)

## 适用范围

这组题检查模型能否发现改变结论的事实。每个方向有十种情境，覆盖采购、交付、库存、物流、生产、财务核对、电商、客服、营销和项目协作。业务规则仅在题内生效。题目为自拟模拟数据，尚未由行业专家独立复核，不能推断实际岗位成功率。

每个情境有两个版本。两版只改一个字段，答案相反，源文件用单独的规则校对两项预期。部分文字题的规则是精确匹配，依赖人工对题意的理解。保留每题的判断依据和版本，修改题干、答案、复核提示或解码策略后应单独标记新版。公开样本可能进入训练数据，后续版本应另保留不公开的独立题。

每个版本用直接提问和加一句通用复核提示两种条件，具体文字见 [suite.js](suite.js)。每次独立提问，顺序按题目 ID 的摘要打散。不执行外部 Skill 或 Workflow。每套配置 100 × 2 × 2 共 400 次判断。四套配置共 1,600 次，不与旧的 CSV 评测混算。

## 首轮实测

| 本地配置 | 直接答对 / 200 | 加清单答对 / 200 | 两题全对的案例数变化 / 100 | 改对 | 改错 |
|---|---:|---:|---:|---:|---:|
| llama.cpp · Qwen2.5 0.5B · Q8_0 |104|104|5 → 4|45|45|
| llama.cpp · SmolLM2 360M · Q8_0 |100|100|0 → 1|3|3|
| llama.cpp · Qwen2.5 1.5B · Q4_K_M |111|111|12 → 12|15|15|
| ONNX Runtime · Qwen2.5 0.5B · INT8 |110|107|24 → 24|43|46|

在同名 Qwen2.5 0.5B 的直接回答中，两套配置有 82/200 题给出不同答案。合并两种提问条件，差异为 177/400。权重转换、量化、系统模板、推理引擎、硬件和解码方式存在差异。每个条件只有一次观测，不能把差异归因于单一因素。模型只需在两个选项里选择，未测长文、工具执行或完整办公产品。

- 题目正确率按已作答的题计算，无效回答计错。两题全对率的分母只包括两侧都有结果的案例。总是答 Yes 时单题为 50%，两题全对为 0%。独立均匀猜测的理论均值分别为 50% 和 25%。样本不是独立用户。
- 改对和改错只比较有两种提问结果的同一道题。整套缺题会导致标准构建失败。网页允许导入不完整答卷，缺题不记成绩，分母随覆盖率变化，不能据此排名。
- 耗时为预热后单次本机调用，单位毫秒。llama.cpp 包含回环 HTTP，ONNX 包含分词和取下一词分数。时间记录供同环境复测参考。未支付模型 API 费用。设备、电力、下载流量及自选第三方服务成本另计。

## 从其他平台导入

下载 [questions.json](../../docs/field/questions.json) 和 [response-template.json](../../docs/field/response-template.json)。每个 prompt 新开一次上下文。保留题号和题本摘要，填写模型、版本、平台、时间及解码方式。answers 每行依次为题号、Y 或 N 或 INVALID、毫秒、输入词元数。未知耗时与词元数用 null，未问的整行删掉。不要把其他回答强行归为 Y 或 N。网页仅在浏览器处理，导入记录不会覆盖公开数据。

[WorkBuddy 直接回答包](../../docs/field/workbuddy-direct.zip) 和 [清单包](../../docs/field/workbuddy-checklist.zip) 按[开放平台公开说明](https://open.workbuddy.cn/docs/evaluation)生成，每包 200 条，含评测器所需 expected 字段。平台模板若变化，以平台实际校验为准。未登录平台验证。只将 user_question 给待测模型。平台综合分与本站精确判分不同，横向比较必须取原始回答，按题号转成标准答卷。WorkBuddy 暂无实测数据。

### DeepSeek 与豆包同题对照

2026-12-23（北京时间），在 DeepSeek 网页普通模式关闭深度思考和智能搜索。沿用豆包抽测顺序，每题单开对话，保留首次回答。[原始答卷](../../docs/field/deepseek-pilot.json)可导入复算。直接问和加一句复核提示均为 4/6，只有订单核对两题全对。未见明确的底层模型版本。两个产品的默认工具不同，单次小样本不能用来排名。

另见[整单比价、文件对账和连续补货](tasks/README.md)。这三项执行本地脚本，与上面只加提示的对照分开报告。

### 豆包网页版小样本

2026-12-23（北京时间）使用「快速」模式，按 [答卷](../../docs/field/doubao-pilot.json) 中的顺序，逐条发送 F001、F015、F090 的公开中文提示词。每条开启新对话，先直接问 6 题，再加清单问 6 题。每条只取一次回答。raw 按 answers 顺序记录可见答案，toolNoticeIds 标记观察到工具提示的题号。网页未显示底层模型版本，无法确认跨对话记忆或工具的影响。耗时、用量和费用没有可靠记录。

两轮均答对 6/6，每轮通过 3/3 组。可在[实测页](https://jiuerni.github.io/workskills-ai/zh/field-test/#doubao)下载答卷并导入复核。同题对照只取本地记录里匹配这 12 个题号的回答。未测的 388 条不计分。不能据此推断全部 100 例或清单的普遍效果。

## 复核与增量积累

在仓库根目录运行，Node.js 24。默认构建只校验和汇总现有数据，不发推理请求。

```sh
node --test tests/field.test.js
node eval/field/export.js
node eval/field/suite.js blind-v1.json
node eval/field/compare.js docs/field/llama.json 0 docs/field/ort.json 0 comparison.json
```

compare 的两个数字为各自文件的零起始配置序号。可换成两次运行的文件名，自动按题号对齐，输出前后配置、改对、改错和具体案例。缺答不进入共同样本。采用新文件名以免覆盖历史。保留原始答卷、运行时间、模型摘要、参数和版本。评分变化先在公开题定位，再用未参与调整的题复核。

- llama.cpp 使用 [三个已固定的模型](../models.json) 和 [本机校验脚本](../collect.js)。Windows Vulkan1，RTX 3050 Laptop，b13566，温度 0，随机种子 42，约束为 Yes 或 No。复测命令为 `node eval/field/llama.js PATH_TO_CACHE fresh-llama.json`。脚本核对本地文件，不下载依赖。
- ONNX 使用 [onnx-community 固定版本](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct/tree/22942cb7d7ba4cc81bb4673549ca4d4614469b5e) 的 onnx/model_int8.onnx 与 tokenizer.json，存放在同一目录。Python 3.12、NumPy、onnxruntime 1.22.1、tokenizers 0.21.4，CPU 四线程，分别读取 Yes 与 No 下一词分数，平分计无效。复测命令为 `python eval/field/ort.py blind-v1.json MODEL_DIR fresh-ort.json --device-label CPU`。
- WorkBuddy 导入包使用 Python 标准库离线构建，运行 `python eval/field/workbuddy.py` 后验证压缩包和每包的唯一题号。不要把 ZIP 文件当作已完成的平台实测。
