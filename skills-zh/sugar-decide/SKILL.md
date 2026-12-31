---
name: sugar-decide
description: 围绕一项取舍分轮追问，查事实、比较选项，把已确认的决定和依据写入 ADR。
disable-model-invocation: true
---

> 中文对照，仅供查阅。命令和脚本使用[英文运行源](../../skills/sugar-decide/SKILL.md)。返回[技能索引](../README.md)。

Call the Skill tool for "sugar-assets".

# SUGAR · 讨论一项决定

从用户正犹豫的地方开始。先看已有 spec、项目术语表及相关 ADR，确认这次的使用情境、决定者与硬约束。如果用户希望直接得到建议，给出建议和它成立的条件。

沿用 grilling 的做法。查阅原件以区分事实、假设和偏好。优先问答案会改变可行方案的问题，每题给出建议、最强反方理由和代价。对尚未确定的上游取舍先等用户回答。遇到用词歧义，拿两个例子请用户区分；遇到这两类需求，可分别交给 `$sugar-reframe` 学专业用语，或交给 `$sugar-sharpen` 改写提示词，再带着结论继续讨论。

需要展开比较时参照[如何比较方案](references/evaluate-options.md)。能通过一次小实验消除分歧时，先写下预测、判据和成本，再决定是否试验。把能够改变建议的观察和仍需用户判断的偏好说清楚。

纯聊天时在回复中交付决定。在项目里，形成决定时使用共享的 [ADR 模板](../sugar-assets/assets/decision.md)。把已确认的本地定义写入术语表；有实质取舍时，按已确认的项目位置更新记录；采用默认布局时更新 `docs/adr/ADR-index.md` 和同号详情，沿用已有编号。详情记录理由、证据、事实判断及受影响的 spec 条款。未形成共识的部分标待决。按[留档约定](references/records.md)更新决定及相关条目。讨论收敛后，已确认的行为和待决项可交给 `$sugar-spec`。

决定改变既有行为时，按 sugar-assets 回链受影响的 Spec 条款，记录冲突的确认结果。
