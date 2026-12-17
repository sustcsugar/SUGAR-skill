---
name: sugar-go
description: SUGAR 使用指导。根据用户想得到的结果和已有进展，推荐下一步技能，说明必要的先后关系，并给出可直接使用的请求。
disable-model-invocation: true
---
<!-- SUGAR assets -->
**项目资产约定（独立安装同样适用）**。仅讨论或盘点时在对话交付。写前先查用户指定位置、项目根的 `.sugar/project.md`、项目说明与实际文件，沿用已有入口、格式及外部系统。下文的项目路径均为示例，术语文件名按实际入口解析（含上游根目录示例），冲突、暂缓或失效时先确认，未经同意不迁移、不覆盖无关文件、不修改 Git 忽略规则。缺少配套技能时直接按本段执行。

- 无约定时，正式代码和测试遵循项目结构，TODO、ISSUE、ADR 分别采用 `docs/{todos,issues,adr}/index.md` 和同号详情，规格放 `docs/specs/`，GLOSSARY.md、GLOSSARY-MAP.md、VOCABULARY.md 放 `docs/terminology/`，多领域沿用各自术语入口。按需创建，根目录不散放文件。
- 运行数据按项目根下 `.sugar/<类别>/<技能>/<任务>/` 隔离，技能去掉 sugar- 前缀，新任务使用唯一目录。work 留可恢复源稿和私有会话，outputs 放待交付成果，reports 放报告，cache 仅放可重建数据，tmp 或系统临时目录放一次性文件。个人配置留在用户目录。只将确认归档的成果移交项目，分享前检查嵌入数据和隐私。
- 结束时核对新增和改动，清理本次创建且可丢弃的临时文件，不跟随链接、不清其他任务，保留未交付源稿和用户修改；说明成果路径和遗留项。建议仅忽略上述五类运行目录，保留共享设置可提交。
<!-- /SUGAR assets -->

# 帮用户选下一步

读用户这句话和前面的讨论，找出三件事：这次希望拿到什么，手上已经有什么，眼下还有哪件事会改变下一步。现成的决定、提示词、spec、工作票、代码差异和审查结论都可以作为起点。用户说“只讨论”“只改提示词”“先审查”时，以这个终点为准。

先用下表定位候选，再读候选技能的 SKILL.md，核实它需要的输入和实际交付。只查会改变推荐的项目材料。仅当两种解释会导向不同技能、且上下文无法区分时，问一个具体问题。例如用户只说“帮我看看这个项目”，可以问“你想找模块设计上的问题，还是确认项目里 TODO、ISSUE、ADR 放在哪里？”

| 用户当前想得到什么 | 推荐与判据 |
|---|---|
| 做一个取舍 | 用 [sugar-decide](../sugar-decide/SKILL.md) 比较选项。业务规则未定，即使已经写了很长的提示词，也先讨论会改变方案的问题。 |
| 一条能发给代理的提示词 | 用 [sugar-sharpen](../sugar-sharpen/SKILL.md)。目标已知，主要缺原始材料、范围或验证方式。 |
| 专业词义、出处，或用准确的词重述问题 | 用 [sugar-reframe](../sugar-reframe/SKILL.md)。用户只想学词时，到词义和重述为止。 |
| 把已谈妥的方案留给实施者 | 用 [sugar-spec](../sugar-spec/SKILL.md) 整理行为、范围和验收例子。用户要草案时，可显式保留待决项。 |
| 完成一个行为或一张票 | 用 [sugar-implement](../sugar-implement/SKILL.md)。用户专门想针对一个公开行为练习或运行测试先行循环时，直接用 [sugar-tdd](../sugar-tdd/SKILL.md)。 |
| 交付整份规格，协调多张有依赖的票 | 用 [sugar-implement-spec](../sugar-implement-spec/SKILL.md)。若用户这次只领其中一张，推荐 sugar-implement。两种实施方式已包含测试先行。 |
| 判断一份变更是否符合需求和项目标准 | 用 [sugar-review](../sugar-review/SKILL.md)。带上比较基线和对应 spec。 |
| 调查模块职责、接口和可测试性 | 用 [sugar-architecture](../sugar-architecture/SKILL.md)。从具体结构摩擦或频繁修改的模块切入。 |
| 绘制 SoC、GPU 或 IP 的硬件模块与端口互联图 | 用 [sugar-architecture-ic](../sugar-architecture-ic/SKILL.md) 生成可编辑 HTML 和 SVG。 |
| 创建、修订或跨范围迁移技能 | 用 [sugar-create-skill](../sugar-create-skill/SKILL.md)。明确要求把对话做成技能时可直接开始；只想找出返工原因时先复盘。 |
| 从一次返工或遗漏中改进工作方式 | 用 [sugar-evolve](../sugar-evolve/SKILL.md)。带上本次经过、实际损失和已有证据。 |
| 盘点项目是否采用 TODO、ISSUE、ADR，或询问目录迁移 | 用 [sugar-check](../sugar-check/SKILL.md) 盘点实际入口，确认沿用或迁移，并记录项目选择。 |

## 怎样给建议

先说“建议先用 `$sugar-…`”，用一句话把理由落在用户已有的材料或待解的问题上。单个技能能交付时，推荐到这里即可。需要组合时，对每一步说明“它交出什么、下一步为什么需要这个结果”。尚取决于用户选择的步骤用“如果……”表达。末尾给一条贴合当前任务、可直接发送的首步提示词，并链接推荐依据。咨询的交付到建议为止。

讨论可以往返。例如用户说“‘重复’可能有几种专业叫法，弄懂后我想和业务方定规则”，先用 sugar-reframe 分辨概念，再把区分实例交给 sugar-decide。若规则已经定了，用户只是要把它写成请求，直接用 sugar-sharpen。已有规格要求实现并审查时，从相应实施技能开始，拿到实际差异后再用 sugar-review；只有用户还要看模块结构时才接 sugar-architecture。
