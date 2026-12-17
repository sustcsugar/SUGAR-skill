---
name: sugar-go
description: SUGAR 使用指导。根据用户想得到的结果和已有进展，推荐下一步技能，说明必要的先后关系，并给出可直接使用的请求。
disable-model-invocation: true
---

# 帮用户选下一步

读用户这句话和前面的讨论，找出三件事：这次希望拿到什么，手上已经有什么，眼下还有哪件事会改变下一步。现成的决定、提示词、spec、工作票、代码差异和审查结论都可以作为起点。用户说“只讨论”“只改提示词”“先审查”时，以这个终点为准。

先用下表定位候选，再读候选技能的 SKILL.md，核实它需要的输入和实际交付。只查会改变推荐的项目材料。按用户想拿到的结果选一个首选入口。若只安装了部分套件，先核实候选与必需依赖是否可用；缺少时说明缺项，优先给出可用的等效入口。仅当两种解释会导向不同技能、且上下文无法区分时，问一个具体问题。例如用户只说“帮我看看这个项目”，可以问“你想找模块设计上的问题，还是确认项目里 TODO、ISSUE、ADR 放在哪里？”

| 用户当前想得到什么 | 推荐与判据 |
|---|---|
| “追问我，把整套想法问透”，只在对话里讨论 | 用 [sugar-grill-me](../sugar-grill-me/SKILL.md) 启动分轮访谈。每轮一起问前置条件已明确的问题，给出建议，等回答后再展开。若只装了 [sugar-grilling](../sugar-grilling/SKILL.md)，可直接用它完成同一访谈。 |
| 设计其他技能时复用分轮提问规则 | 直接复用 sugar-grilling。它是两个访谈入口共用的追问方法，用户只需启动一次访谈。 |
| “边问边记”，把项目共识留给后续协作者 | 用 [sugar-grill-with-docs](../sugar-grill-with-docs/SKILL.md)，需要 sugar-grilling 和 [sugar-domain-modeling](../sugar-domain-modeling/SKILL.md)。术语确定后更新词表，遇到难逆、缺少上下文难懂且有真实取舍的决定再提议写 ADR。 |
| 核对已有术语、概念边界或维护 ADR | 用 sugar-domain-modeling，对照项目代码和具体反例澄清定义。只想学习外部专业词时用 sugar-reframe。 |
| 比较具体选项，做一个取舍 | 用 [sugar-decide](../sugar-decide/SKILL.md) 比较选项。业务规则未定，即使已经写了很长的提示词，也先讨论会改变方案的问题。 |
| 一条能发给代理的提示词 | 用 [sugar-sharpen](../sugar-sharpen/SKILL.md)。目标已知，主要缺原始材料、范围或验证方式。 |
| 专业词义、出处，或用准确的词重述问题 | 用 [sugar-reframe](../sugar-reframe/SKILL.md)。用户只想学词时，到词义和重述为止。 |
| 把已谈妥的方案留给实施者 | 用 [sugar-spec](../sugar-spec/SKILL.md) 整理行为、范围和验收例子。用户要草案时，可显式保留待决项。 |
| 完成一个行为或一张票 | 用 [sugar-implement](../sugar-implement/SKILL.md)。用户专门想针对一个公开行为练习或运行测试先行循环时，直接用 [sugar-tdd](../sugar-tdd/SKILL.md)。 |
| 交付整份规格，协调多张有依赖的票 | 用 [sugar-implement-spec](../sugar-implement-spec/SKILL.md)。若用户这次只领其中一张，推荐 sugar-implement。两种实施方式已包含测试先行。 |
| 判断一份变更是否符合需求和项目标准 | 用 [sugar-review](../sugar-review/SKILL.md)。带上比较基线和对应 spec。 |
| 全量审计项目存量代码质量和规范覆盖 | 用 [sugar-audit](../sugar-audit/SKILL.md)。按模块列证据和未查项，无需变更基线。 |
| 调查模块职责、接口和可测试性 | 用 [sugar-codebase](../sugar-codebase/SKILL.md)。从具体结构摩擦或频繁修改的模块切入。 |
| 绘制 SoC、GPU 或 IP 的硬件模块与端口互联图 | 用 [sugar-architecture-ic](../sugar-architecture-ic/SKILL.md) 生成可编辑 HTML 和 SVG。 |
| 创建、修订或跨范围迁移技能 | 用 [sugar-create-skill](../sugar-create-skill/SKILL.md)。明确要求把对话做成技能时可直接开始；只想找出返工原因时先复盘。 |
| 从一次返工或遗漏中改进工作方式 | 用 [sugar-refine](../sugar-refine/SKILL.md)。带上本次经过、实际损失和已有证据。 |
| 了解记录放哪里、临时文件如何隔离或交付后如何清理 | 用 [sugar-assets](../sugar-assets/SKILL.md) 确定适用约定。实际盘点、迁移或清理交给 sugar-check。 |
| 盘点项目是否采用 TODO、ISSUE、ADR，或询问目录迁移 | 用 [sugar-check](../sugar-check/SKILL.md) 盘点实际入口，确认沿用或迁移，并记录项目选择。 |

## 怎样给建议

先说“建议先用 `$sugar-…`”，用一句话把理由落在用户已有的材料或待解的问题上。单个技能能交付时，推荐到这里即可。需要组合时，对每一步说明“它交出什么、下一步为什么需要这个结果”。尚取决于用户选择的步骤用“如果……”表达。末尾给一条贴合当前任务、可直接发送的首步提示词，并链接推荐依据。咨询的交付到建议为止。

例如“把升级方案问透，先别写文件”用 sugar-grill-me；“边问边把升级与迁移的区别记下来”用 sugar-grill-with-docs；“核对词表里升级与迁移的定义”用 sugar-domain-modeling；“升级时备份还是拒绝覆盖”用 sugar-decide。用户要求整理规格时，再将确认的行为和待决项交给 sugar-spec。

讨论可以往返。例如用户说“‘重复’可能有几种专业叫法，弄懂后我想和业务方定规则”，先用 sugar-reframe 分辨概念，再把区分实例交给 sugar-decide。若规则已经定了，用户只是要把它写成请求，直接用 sugar-sharpen。已有规格要求实现并审查时，从相应实施技能开始，拿到实际差异后再用 sugar-review；只有用户还要看模块结构时才接 sugar-codebase。
