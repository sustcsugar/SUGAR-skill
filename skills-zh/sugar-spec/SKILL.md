---
name: sugar-spec
description: 将已讨论的需求、决定和验收例子整理为可交接的规格。
disable-model-invocation: true
---

> 中文对照，仅供查阅。命令和脚本使用[英文运行源](../../skills/sugar-spec/SKILL.md)。返回[技能索引](../README.md)。

Call the Skill tool for "sugar-assets".

# 形成 spec

收集当前讨论、项目术语表和相关 ADR，保留用户确认的行为与非目标。从[规格模板](../sugar-assets/assets/spec.md)起草，给可回指的需求取稳定编号，用一个具体例子说明从哪个公开接口能观察到怎样的结果。

区分已确定的约定、仍可选的实现细节和会阻塞实施的未知。用户明确要草案时可以留待决项。将规格写入项目既有目录，缺省为 `docs/specs/`；把相关 ADR 链回受影响条款。交付 spec 和待确认项。

从登记草稿渐进扩展时，按 [Spec 生命周期](../sugar-assets/references/spec-lifecycle.md)复用编号、保留原始诉求与关键变更，并逐项交付去向。
