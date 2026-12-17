---
name: sugar-evolve
description: 从一次工作复盘找出值得改进的地方，用具体案例验证流程改动。
disable-model-invocation: true
---

# SUGAR · 从复盘改进工作方法

在工作项目读写记录前，按[项目设置](../sugar-check/references/project-settings.md)核对 `.sugar/project.md` 中对应机制的位置与写法。

读本次工作的原始记录、spec、相关 ISSUE 和审查意见。从一个具体损失开始，例如重复澄清了同一个概念，或者测试全绿却漏掉一条规格。分清事实、推测的原因与可验证的改进。

复盘时检查导航、工具、自动检查与工作约定。挑出一项成本合适的改进，写明会改变什么、最小复现场景、相近反例及成功的判据。需要改代码或调整项目结构时，把发现和证据记入[问题记录](../sugar-review/assets/issue.md)；有明确动作时按[待办模板](../sugar-implement-spec/assets/todo.md)建票 并链接 ISSUE。采用索引布局时，索引链接到同号详情。用户只需复盘时，交付建议和证据即可。

若改进需要反复调用，给出已有技能的缺口或独立新技能的用途。用户明确要求落地时，将原请求、损失证据、最小复现、反例和成功判据交给 [sugar-create-skill](../sugar-create-skill/SKILL.md)。只要复盘时停在建议。未安装时交付这些材料及一条可复制的 `$sugar-create-skill` 请求，说明需先安装。验证后将结果与原损失对照。

正式比较方法的两个版本时再使用[评估表](assets/eval.md)。固定输入与预算，记录原始结果、代价及失败案例。无法独立盲评时标注为公开回放。涉及试用和发布时按[版本单](assets/release.md)记录依据、负责人及撤回条件。
