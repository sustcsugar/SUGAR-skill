---
name: sugar-architecture
description: 检查模块接口和可测试性，提出有证据的项目结构改进候选。
disable-model-invocation: true
---

# 核验代码结构

在工作项目读写记录前，按[项目设置](../sugar-check/references/project-settings.md)核对 `.sugar/project.md` 中对应机制的位置与写法。

从最近的改动、反复修改的模块或用户指出的痛点开始。先读项目术语和 ADR，再沿一个实际调用场景查找理解成本或测试困难。例如同一业务规则分散在哪些位置，接口能否让测试直接观察结果。

为每个有证据的候选列出涉及文件、当前摩擦、可能的结构调整、收益和代价。用一个调用示例或简图说明改前改后。用户选中后再讨论具体接口，有明确跟进需求时按[问题模板](../sugar-review/assets/issue.md)或[待办模板](../sugar-implement-spec/assets/todo.md)留档。
