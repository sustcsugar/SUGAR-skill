---
name: sugar-spec
description: 将已讨论的需求、决定和验收例子整理为可交接的规格。
disable-model-invocation: true
---

# 形成 spec

在工作项目读写记录前，按[项目设置](../sugar-check/references/project-settings.md)核对 `.sugar/project.md` 中对应机制的位置与写法。

收集当前讨论、两张词表和相关 ADR，保留用户确认的行为与非目标。从[规格模板](assets/spec.md)起草，给可回指的需求取稳定编号，用一个具体例子说明从哪个公开接口能观察到怎样的结果。

区分已确定的约定、仍可选的实现细节和会阻塞实施的未知。用户明确要草案时可以留待决项。将规格写入项目既有目录，缺省为 `docs/specs/`；把相关 ADR 链回受影响条款。交付 spec 和待确认项。
