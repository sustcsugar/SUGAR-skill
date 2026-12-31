---
name: sugar-implement
description: Implement one clarified ticket or acceptance-ready change and deliver the diff and verification evidence.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# Implement One Change

In the references, `$sugar-decide` is an optional entry point. If unavailable, list open trade-offs and obtain user confirmation before implementing.

Read the work item's spec clauses, relevant decisions, prerequisites, and completion criteria. Reuse existing modules and tests; identify the public interface that will verify expected behavior. Invoke `$sugar-tdd` for automatable behavior and advance one acceptance-ready change at a time.

Run relevant checks, then verify completion criteria on the integrated result. Report executed commands, results, and uncovered items. Write resolution back to the existing [issue record](../sugar-assets/assets/issue.md) or [todo record](../sugar-assets/assets/todo.md). Send the diff and review baseline to `$sugar-review`. For project state and evidence, reference originals per [records and evidence](references/state.md).

When taking a task, use sugar-assets to locate the relevant Spec clauses. At delivery, record the disposition and acceptance evidence for each item.
