# PO Verdict v1

[Interactive results](https://jiuerni.github.io/workskills-ai/en/model-benchmark/) · [中文实测和错题](https://jiuerni.github.io/workskills-ai/zh/model-benchmark/) · [Weights and SHA-256](models.json)

## 在自己的电脑上跑

从仓库根目录运行下面的命令。需要 Node.js 20 或更新版本、本地 llama-server 和至少一个 GGUF 对话模型。下载前请查看模型的使用条款，核对来源和文件摘要。工具包不含模型。默认使用 CPU，可重复传入 `--model` 依次评测多个模型。不需要 API 密钥，也不用安装 npm 包。模型下载、用电和磁盘空间由本机承担。

把路径换成本机实际位置。Windows 使用 `llama-server.exe`。输出目录必须是新目录。每个模型生成一份 run-N.json，最后生成 comparison.json。在[本地成绩对比](https://jiuerni.github.io/workskills-ai/zh/model-benchmark/#rerun-model)选一份 run-N.json，网页会按题号重新判分。不要把个人文件或日志贴到公开讨论里。

## Run from the project root

Use Node.js 20+, a trusted [llama.cpp server build](https://github.com/ggml-org/llama.cpp/releases/tag/b13566) and local, chat-compatible GGUF models. Review the model terms and verify checksums in [models.json](models.json). No npm dependencies, cloud API key or automatic model download. Replace paths below. The output directory must be new. One model is enough, repeat the model flag for more.

```sh
node eval/compare.js --server ./llama-server --model ./first.gguf --model ./second.gguf --out round-01
```

CPU is the default. For the published runs, we used b13566 with `--device Vulkan1 --revision b13566 --hardware "RTX 3050 Laptop 4 GB"` on Windows. Check device names on your machine with `llama-server --list-devices`. The flags for hardware and revision record your labels. Weight identity comes from a computed digest. Each child serves one model on loopback with a fresh key, then closes. The summary is in comparison.json. Import one run-N.json at a time in the [browser](https://jiuerni.github.io/workskills-ai/en/model-benchmark/#rerun-model). Scores are recomputed locally from the answers. Self-reported runs are unverified.

For an already running local chat endpoint, `node eval/run.js --port 8080 --model NAME --out local.json` skips the subprocess. This mode cannot verify weights or enforce the same grammar. Do not pool these results with constrained runs. Use only an endpoint you control that performs inference locally.

## Method

- Two variants (01 and 02) of each of 12 synthetic [PO Bench scenarios](../docs/bench/suite.js). The second extra-line fixture swaps line IDs 010 and 099. Across eight change scenarios identical claims have opposite answers in the two variants. Original headers are English. Reply headers alternate between Chinese and English. Claims are in English.
- For each order pair, one true and one false claim are tested in fresh chats, both against the raw CSVs and against a summary produced by [Order Check 0.1.0](../docs/bench/check-v0.1.0.js). Truth follows the fixture changes. The IDs and answer labels stay out of prompts. The runner performs preprocessing. This does not test autonomous tool selection.
- One warm-up excluded. Temperature 0, seed 42, one slot, context 2048, maximum four generated tokens, grammar limited to Yes or No. Unrecognized output counts as wrong. Answer bias is visible in the Yes counts. An order passes only if both answers are right. Each model makes 96 scored decisions on 24 orders. Prompt wording, language, chat templates and quantization can all affect scores.
- p50 and p95 use nearest ranks for local HTTP request durations including response parsing. They exclude startup, precomputation and warm-up. Input token counts are summed per mode using the server's tokenizer. Different hardware and background load can change timings. No repeated trials or claims of statistical significance.
- Model sources are pinned in [models.json](models.json). The [published report](../docs/bench/models-v1.json) includes all scored rows. Print exact prompts with `node -e "console.log(JSON.stringify(require('./eval/tasks').tasks(),null,2))"`. From a full source checkout run `node --test` to verify all published metrics.
