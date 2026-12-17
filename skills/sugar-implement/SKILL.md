---
name: sugar-implement
description: 按一张已明确的工单或一个可验收改动实施，交付变更和验证结果。
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# 实施单项改动

参考资料中的 `$sugar-decide` 为可选入口。未安装时列出待决取舍，请用户确认后再实施。

读取这项工作的 spec 条款、相关决定、前置条件及完成标准。沿用已有模块和测试，明确会在哪个公开接口验证预期行为。调用 `$sugar-tdd` 完成可自动测试的行为，每次只推进一个可验收的改动。

运行相关检查，再在集成结果上验证完成条件。报告实际命令、结果与未覆盖项，将解决情况回写现有的[问题记录](../sugar-assets/assets/issue.md)或[待办记录](../sugar-assets/assets/todo.md)。交付差异和审查基线给 `$sugar-review`。新建临时工作单时将 case.py init 的目标设为 .sugar/work/implement/<任务>/。处理已有工程工作单可按需查[状态与证据](references/state.md)。
