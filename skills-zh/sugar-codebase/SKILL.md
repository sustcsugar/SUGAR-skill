---
name: sugar-codebase
description: 检查模块接口和可测试性，提出有证据的项目结构改进候选。
disable-model-invocation: true
---

> 中文对照，仅供查阅。命令和脚本使用[英文运行源](../../skills/sugar-codebase/SKILL.md)。返回[技能索引](../README.md)。

Call the Skill tool for "sugar-assets".

# 核验代码结构

从最近的改动、反复修改的模块或用户指出的痛点开始。先读项目术语和 ADR，再沿一个实际调用场景查找理解成本或测试困难。例如同一业务规则分散在哪些位置，接口能否让测试直接观察结果。

为每个有证据的候选列出涉及文件、当前摩擦、可能的结构调整、收益和代价。用一个调用示例或简图说明改前改后。用户选中后再讨论具体接口，有明确跟进需求时按[问题模板](../sugar-assets/assets/issue.md)或[待办模板](../sugar-assets/assets/todo.md)留档。
