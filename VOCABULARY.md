# 专业词汇表

| 专业词 | 通俗解释 | 在本题中怎么用 | 出处 |
|---|---|---|---|
| 测试接缝（seam） | 在某个公开接口上执行操作并观察外部行为的位置 | 写 spec 时约定从哪一处检验行为，再把这个约定交给 TDD | [本项目所参考的 TDD 技能](https://github.com/mattpocock/skills/blob/4cf254eb8ad1036500595515332f8b3030c25cce/skills/engineering/tdd/SKILL.md?plain=1#L20) |
| 垂直切片（vertical slice） | 用一个外部可观察的行为串起一次测试与最小实现 | 实施时先让第一个行为出现预期失败，然后使它通过，再处理下一个行为 | [TDD 技能的测试循环](https://github.com/mattpocock/skills/blob/4cf254eb8ad1036500595515332f8b3030c25cce/skills/engineering/tdd/SKILL.md?plain=1#L33) |
| 幂等性（idempotency） | 重复执行同一请求，预期效果与执行一次相同 | 在同步练习中检查重复投递后目标端的业务记录数量。出处讨论 HTTP 方法，业务身份键需按项目约定 | [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) |
