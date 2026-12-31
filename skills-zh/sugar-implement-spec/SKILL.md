---
name: sugar-implement-spec
description: 按依赖次序实施整份 spec，把各张工作票集成并逐项验收。
disable-model-invocation: true
---

> 中文对照，仅供查阅。命令和脚本使用[英文运行源](../../skills/sugar-implement-spec/SKILL.md)。返回[技能索引](../README.md)。

Call the Skill tool for "sugar-assets".
Call the Skill tool for "sugar-to-tickets".

# 实施整份 spec

从已确认的 spec 和项目待办入口开始。先用 sugar-to-tickets 补齐、核对、排列工作票并取得就绪集合。按项目设置更新工作票；采用默认布局时，用共享的 [TODO 模板](../sugar-assets/assets/todo.md) 更新索引和同号详情。把需求对应到可验收的工作票，记录前置票、写入范围和完成条件。缺票时先补齐最薄的一条端到端行为。遇到依赖环，回到尚未确定的接口或决定。

按依赖选择就绪票，逐票交给 `$sugar-implement`，每票按 `$sugar-tdd` 测试先行。写入范围独立且宿主支持时可并行，否则顺序推进。在同一集成结果上重跑测试，逐条核对 spec 并更新票的状态，将整份变更交给 `$sugar-review`。

用户已授权实施时，准备和拆票完成后立即实施首个就绪票，持续到集成验收及审查完成。只有实际阻塞、用户暂停或必要决策时才停下，报告具体原因和已完成证据。若一票阻塞，继续独立就绪票。

移交和交付时按 sugar-assets 逐项列 Spec、Task 和未写项；规格关闭以验收证据为准。
