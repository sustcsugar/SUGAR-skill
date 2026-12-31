---
name: sugar-implement
description: 按一张已明确的工单或一个可验收改动实施，交付变更和验证结果。
disable-model-invocation: true
---

> 中文对照，仅供查阅。命令和脚本使用[英文运行源](../../skills/sugar-implement/SKILL.md)。返回[技能索引](../README.md)。

Call the Skill tool for "sugar-assets".

# 实施单项改动

参考资料中的 `$sugar-decide` 为可选入口。未安装时列出待决取舍，请用户确认后再实施。

读取这项工作的 spec 条款、相关决定、前置条件及完成标准。沿用已有模块和测试，明确会在哪个公开接口验证预期行为。调用 `$sugar-tdd` 完成可自动测试的行为，每次只推进一个可验收的改动。

运行相关检查，再在集成结果上验证完成条件。报告实际命令、结果与未覆盖项，将解决情况回写现有的[问题记录](../sugar-assets/assets/issue.md)或[待办记录](../sugar-assets/assets/todo.md)。交付差异和审查基线给 `$sugar-review`。项目状态与证据按[记录与证据](references/state.md)引用已有原件。

领取任务时按 sugar-assets 读取相关 Spec 条款，交付时逐项回填去向和验收证据。
