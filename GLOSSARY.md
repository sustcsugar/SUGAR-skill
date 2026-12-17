# 项目术语表

| 术语 | 定义 | 项目约定、实例或边界 | 出处 |
|---|---|---|---|
| 讨论轮次 | 从一个会改变方案的问题出发，查证、讨论并用新的表述确认理解的一轮对话 | 用户已经定好目标时，可以直接讨论仍有分歧的那一条约束 | — |
| spec | 对一项工作中已商定行为、范围和验收条件的共同记录 | 实现者能从具体条款找到验收条件和决策依据。见[工作流规格](docs/specs/workflow.md) | — |
| ISSUE | 值得持续跟踪的问题或需求 | 一个 ISSUE 可以对应几项 TODO。见[问题索引](docs/issues/ISSUE-index.md) | — |
| TODO | 已确定要做、做完可以核对的一项行动 | 详情说明支持哪个 ISSUE 或 spec 条款。见[待办索引](docs/todos/TODO-index.md) | — |
| 测试接缝（seam） | 在某个公开接口上执行操作并观察外部行为的位置 | 写 spec 时约定从哪一处检验行为，再把这个约定交给 TDD | [本项目所参考的 TDD 技能](https://github.com/mattpocock/skills/blob/4cf254eb8ad1036500595515332f8b3030c25cce/skills/engineering/tdd/SKILL.md?plain=1#L20) |
| 垂直切片（vertical slice） | 用一个外部可观察的行为串起一次测试与最小实现 | 实施时先让第一个行为出现预期失败，然后使它通过，再处理下一个行为 | [TDD 技能的测试循环](https://github.com/mattpocock/skills/blob/4cf254eb8ad1036500595515332f8b3030c25cce/skills/engineering/tdd/SKILL.md?plain=1#L33) |
| 幂等性（idempotency） | 重复执行同一请求，预期效果与执行一次相同 | 在同步练习中检查重复投递后目标端的业务记录数量。出处讨论 HTTP 方法，业务身份键需按项目约定 | [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) |
