---
name: sugar-review
description: 按固定基线审查变更，分别报告规格符合性和项目标准问题。
disable-model-invocation: true
---

> 中文对照，仅供查阅。命令和脚本使用[英文运行源](../../skills/sugar-review/SKILL.md)。返回[技能索引](../README.md)。

Call the Skill tool for "sugar-assets".

# 审查代码

锁定一个能解析的提交、分支或共同祖先，检查到当前工作区的变更，包含有关的未跟踪文件。找到对应的 spec、工单、验收例子与仓库标准。

分别检查两件事。对照 spec 找遗漏、越界和行为偏差；对照项目标准找质量与维护问题。每个发现给出位置、预期、实际情况和依据，区分已复现与待验证。缺少规格或标准时说明对应审查的证据边界。交付两组发现及已运行的检查。需要持续跟踪的发现，用共享的 [ISSUE 模板](../sugar-assets/assets/issue.md) 在已确认的位置记录问题。默认布局下同步索引和同号详情；同一问题已有记录时补上本轮证据。

按 sugar-assets 回指偏差涉及的 Spec 条款和既有 Task，逐项列未验收内容。
