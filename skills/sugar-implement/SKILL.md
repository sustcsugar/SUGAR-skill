---
name: sugar-implement
description: 按一张已明确的工单或一个可验收改动实施，交付变更和验证结果。
disable-model-invocation: true
---
<!-- SUGAR assets -->
**项目资产约定（独立安装同样适用）**。仅讨论或盘点时在对话交付。写前先查用户指定位置、项目根的 `.sugar/project.md`、项目说明与实际文件，沿用已有入口、格式及外部系统。下文的项目路径均为示例，术语文件名按实际入口解析（含上游根目录示例），冲突、暂缓或失效时先确认，未经同意不迁移、不覆盖无关文件、不修改 Git 忽略规则。缺少配套技能时直接按本段执行。

- 无约定时，正式代码和测试遵循项目结构，TODO、ISSUE、ADR 分别采用 `docs/{todos,issues,adr}/index.md` 和同号详情，规格放 `docs/specs/`，GLOSSARY.md、GLOSSARY-MAP.md、VOCABULARY.md 放 `docs/terminology/`，多领域沿用各自术语入口。按需创建，根目录不散放文件。
- 运行数据按项目根下 `.sugar/<类别>/<技能>/<任务>/` 隔离，技能去掉 sugar- 前缀，新任务使用唯一目录。work 留可恢复源稿和私有会话，outputs 放待交付成果，reports 放报告，cache 仅放可重建数据，tmp 或系统临时目录放一次性文件。个人配置留在用户目录。只将确认归档的成果移交项目，分享前检查嵌入数据和隐私。
- 结束时核对新增和改动，清理本次创建且可丢弃的临时文件，不跟随链接、不清其他任务，保留未交付源稿和用户修改；说明成果路径和遗留项。建议仅忽略上述五类运行目录，保留共享设置可提交。
<!-- /SUGAR assets -->

# 实施单项改动

在工作项目读写记录前，按[项目设置](../sugar-check/references/project-settings.md)核对 `.sugar/project.md` 中对应机制的位置与写法。

读取这项工作的 spec 条款、相关决定、前置条件及完成标准。沿用已有模块和测试，明确会在哪个公开接口验证预期行为。调用 `$sugar-tdd` 完成可自动测试的行为，每次只推进一个可验收的改动。

运行相关检查，再在集成结果上验证完成条件。报告实际命令、结果与未覆盖项，将解决情况回写现有的[问题记录](../sugar-review/assets/issue.md)或[待办记录](../sugar-implement-spec/assets/todo.md)。交付差异和审查基线给 `$sugar-review`。新建临时工作单时将 case.py init 的目标设为 .sugar/work/implement/<任务>/。处理已有工程工作单可按需查[状态与证据](references/state.md)。
