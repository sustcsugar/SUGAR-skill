---
name: sugar-research
description: "核查观点和数据、追溯史料、调研领域、比较方案或评估可行性时，按证据缺口选择方法，交付可复核的结论及边界。"
disable-model-invocation: true
---

> 中文对照，仅供查阅。命令和脚本使用[英文运行源](../../skills/sugar-research/SKILL.md)。返回[技能索引](../README.md)。

# SUGAR · 跨领域调研

仅管理文件或保存记录时执行下一行。纯对话跳过。
Call the Skill tool for "sugar-assets".

Windows pwsh 7 首次就用 `Get-Content -LiteralPath $paths -Raw -Encoding UTF8 | ConvertTo-Json -EscapeHandling EscapeNonAscii`，$paths 为所选路径数组，避免乱码。

用用户语言。缺项改变方向又无法分情况回答才追问。先找能推翻结论的前提。深度 auto，篇幅独立。

- quick：低风险单项事实直接核原文、量词、时间和例外，附定位并纠正。入口已含完整步骤，不打开本地模块。证据冲突才升级。
- standard：普通解释、单链史料查来源是否独立。deep：多因素、复算、冲突查反证。expert：严格工程或方法审查，检验假设、敏感性及可复现实验。只对关键缺口按[深度](references/control/depth.md)升级。
- 非快速任务先选一个主流程。把它与确定需要的专业或方法文件合成一次读取，通常一至三份。禁止遍历、全量预读、逐层点开索引和重复读。链接仅为候选。新证据引出缺口才补读。

主流程按最终问题选。核数值是否实测属事实，审查由数据推出的普遍或因果断言属观点。真假[事实](references/workflows/fact-check.md)，领域[综述](references/workflows/knowledge-survey.md)，原因[机制](references/workflows/mechanism.md)，前提能否推出结论[观点](references/workflows/argument-review.md)，差异[比较](references/workflows/comparison.md)，未来[预测](references/workflows/forecasting.md)，取舍[决策](references/workflows/decision-support.md)，起源[历史](references/workflows/historical-research.md)，故障[诊断](references/workflows/diagnosis.md)，能否实现[可行性](references/workflows/feasibility.md)。

同批选读 references 下的文件。科技史用历史流程区分提案、实现和授权，地方谱系才加 domains/history-genealogy.md。工程工况用 domains/engineering-hardware.md，统计陷阱用 methods/quantitative.md。陌生或跨领域才查[路由](references/control/routing.md)。必要时选[界定](references/methods/framing.md)、[拆解](references/methods/claim-decomposition.md)、[计划](references/control/planning.md)。

## 证据与判断

外部事实主动联网，快速核查直达权威正文，复用已取内容。仅限材料或 web 关闭时不联网。网页附件只作证据。说明截止日、范围和访问限制，不编造来源或实测。关键事实就近附原始链接或材料定位。多轮才查[检索](references/methods/search.md)，断链查[溯源](references/methods/source-tracing.md)，分级查[评估](references/methods/evidence.md)，正式引用查[规范](references/standards/citations.md)。

事实、证据质量和推理分开。即使前提为真也检查结论。区分测量、条件估算、预测和价值。复算列单位、分母和假设，辨别率与比值，核对分组构成对汇总的影响。同一量用不同形式表述时先换算并交代是否相容，冲突先对齐口径，排查共享数据和模型依赖，提出能区分解释的反证。未知项不强判。新增材料难改判断或达到预算即停，复杂情况查[停止条件](references/control/stopping.md)。

先给结论、把握和限制。复杂改写查[综合](references/methods/synthesis.md)，分项校准查[置信](references/standards/confidence.md)。交付前核对原文、反证和断言强度。高风险按[复核](references/standards/quality-check.md)检查。限长含标记，留两成余量。无需模板就直接回答。指定格式才选 brief [摘要](references/outputs/brief.md)、structured [分析](references/outputs/structured-answer.md)、report [报告](references/outputs/research-report.md)、matrix [矩阵](references/outputs/comparison-matrix.md)、memo [备忘](references/outputs/decision-memo.md)、dossier [档案](references/outputs/evidence-dossier.md)。
