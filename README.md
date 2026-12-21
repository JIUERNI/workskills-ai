# WorkSkills AI

[**打开中文技能库 →**](https://jiuerni.github.io/workskills-ai/?lang=zh) · [**Browse in English →**](https://jiuerni.github.io/workskills-ai/?lang=en) · [Order Check v0.1.0](https://github.com/JIUERNI/order-check/releases/tag/v0.1.0)

Search for a task, compare up to three agent skills, then copy a prompt for your own agent. The directory lists the original author, inputs, dependencies and limitations. Keyword matching runs locally in your browser.

用一句话描述任务，按关键词查找工具。选中最多三个 Skill，比较文件格式、运行条件和限制。第三方条目链接到固定版本的原始说明。调用指令供已安装对应 Skill 的智能体使用。

[![WorkSkills AI directory](preview.png)](https://jiuerni.github.io/workskills-ai/?lang=zh)

## Order Check

A matching subtotal can hide changes to individual items. Our [browser demo](https://jiuerni.github.io/workskills-ai/order-check.html?lang=en) shows a purchase order and a supplier confirmation with the same $28,800 subtotal and three different lines.

[在线试用采购回单核对](https://jiuerni.github.io/workskills-ai/order-check.html?lang=zh) · [下载离线网页](https://github.com/JIUERNI/order-check/releases/latest/download/Order-Check.html) · [下载 Skill](https://github.com/JIUERNI/order-check/releases/latest/download/po-confirmation-check.zip) · [查看代码和测试](https://github.com/JIUERNI/order-check)

## Contribute / 参与

- [Request a skill / 提交工作需求](https://github.com/JIUERNI/workskills-ai/issues/new?template=request.md)
- [Suggest a skill / 推荐第三方项目](https://github.com/JIUERNI/workskills-ai/issues/new?template=submit.md)
- [Browse requests / 查看公开需求](https://github.com/JIUERNI/workskills-ai/issues?q=is%3Aissue+%22%5BRequest%5D%22+in%3Atitle)

Issues are public. Use synthetic examples only. 公开讨论请勿上传真实业务文件或个人信息。

## Review

1. **需求研究** · Compare new requests with existing skills, including input formats, missing features and data handling. Record the gap in the issue.
2. **第三方收录** · Verify the author, original instructions and requirements. Pin the source to a commit in [catalog.js](docs/catalog.js). Listings describe the documented behavior. We have not run or certified third-party projects. Review permissions and licensing at the source before installing.
3. **自研与验收** · For unmet needs, define a synthetic example, a failure case and acceptance criteria. Test in a separate product repository. Keep real customer files and private research out of the public repositories.
4. **版本发布** · Publish tagged releases with a guide and test results. Update the pinned directory entry and browser demo, link the release in the request and collect feedback.

## Local preview

Open `docs/index.html` in a browser. Run `node --test` with Node.js 18+ to check the catalog structure, search examples and filters. No package installation is required. The demo in `docs/order-check.html` mirrors the HTML asset in [Order Check v0.1.0](https://github.com/JIUERNI/order-check/releases/tag/v0.1.0).
