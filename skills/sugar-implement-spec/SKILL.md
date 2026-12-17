---
name: sugar-implement-spec
description: 按依赖次序实施整份 spec，把各张工作票集成并逐项验收。
disable-model-invocation: true
---

# 实施整份 spec

在工作项目读写记录前，按[项目设置](../sugar-check/references/project-settings.md)核对 `.sugar/project.md` 中对应机制的位置与写法。

从已确认的 spec 和项目待办入口开始。按项目设置更新工作票；采用默认布局时，用本技能的 [TODO 模板](assets/todo.md) 更新索引和同号详情。把需求对应到可验收的工作票，记录前置票、写入范围和完成条件。缺票时先补齐最薄的一条端到端行为。遇到依赖环，回到尚未确定的接口或决定。

按依赖选择就绪票，逐票交给 `$sugar-implement`，每票按 `$sugar-tdd` 测试先行。写入范围独立且宿主支持时可并行，否则顺序推进。在同一集成结果上重跑测试，逐条核对 spec 并更新票的状态，将整份变更交给 `$sugar-review`。
