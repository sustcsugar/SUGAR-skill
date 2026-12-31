---
name: sugar-tdd
description: 通过公开接口逐个实施行为，每次先观察测试因预期原因失败，再做最小实现。
disable-model-invocation: true
---

> 中文对照，仅供查阅。命令和脚本使用[英文运行源](../../skills/sugar-tdd/SKILL.md)。返回[技能索引](../README.md)。

Call the Skill tool for "sugar-assets".

# 测试先行

与用户对齐本次要验证的公开接口。读 spec 中一个具体的输入、动作与预期结果，写一条从该接口观察行为的测试。期望值取自业务例子或已确认的规则。

先运行测试，确认失败指向缺失行为。测试已经通过时，核实现有行为或换用确实能区分新旧实现的样本。完成最小改动，再跑同一测试并检查受影响回归。记下结果，进入下一个行为。
