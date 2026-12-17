---
name: sugar-architecture
description: 检查模块接口和可测试性，提出有证据的项目结构改进候选。
disable-model-invocation: true
---
<!-- SUGAR assets -->
**项目资产约定（独立安装同样适用）**。仅讨论或盘点时在对话交付。写前先查用户指定位置、项目根的 `.sugar/project.md`、项目说明与实际文件，沿用已有入口、格式及外部系统。下文的项目路径均为示例，术语文件名按实际入口解析（含上游根目录示例），冲突、暂缓或失效时先确认，未经同意不迁移、不覆盖无关文件、不修改 Git 忽略规则。缺少配套技能时直接按本段执行。

- 无约定时，正式代码和测试遵循项目结构，TODO、ISSUE、ADR 分别采用 `docs/{todos,issues,adr}/index.md` 和同号详情，规格放 `docs/specs/`，GLOSSARY.md、GLOSSARY-MAP.md、VOCABULARY.md 放 `docs/terminology/`，多领域沿用各自术语入口。按需创建，根目录不散放文件。
- 运行数据按项目根下 `.sugar/<类别>/<技能>/<任务>/` 隔离，技能去掉 sugar- 前缀，新任务使用唯一目录。work 留可恢复源稿和私有会话，outputs 放待交付成果，reports 放报告，cache 仅放可重建数据，tmp 或系统临时目录放一次性文件。个人配置留在用户目录。只将确认归档的成果移交项目，分享前检查嵌入数据和隐私。
- 结束时核对新增和改动，清理本次创建且可丢弃的临时文件，不跟随链接、不清其他任务，保留未交付源稿和用户修改；说明成果路径和遗留项。建议仅忽略上述五类运行目录，保留共享设置可提交。
<!-- /SUGAR assets -->

# 核验代码结构

在工作项目读写记录前，按[项目设置](../sugar-check/references/project-settings.md)核对 `.sugar/project.md` 中对应机制的位置与写法。

从最近的改动、反复修改的模块或用户指出的痛点开始。先读项目术语和 ADR，再沿一个实际调用场景查找理解成本或测试困难。例如同一业务规则分散在哪些位置，接口能否让测试直接观察结果。

为每个有证据的候选列出涉及文件、当前摩擦、可能的结构调整、收益和代价。用一个调用示例或简图说明改前改后。用户选中后再讨论具体接口，有明确跟进需求时按[问题模板](../sugar-review/assets/issue.md)或[待办模板](../sugar-implement-spec/assets/todo.md)留档。
