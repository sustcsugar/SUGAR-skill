---
name: sugar-sharpen
description: Rewrite an existing user prompt to supply source material, verification method, and completion criteria.
disable-model-invocation: true
---

# Sharpen a Prompt

When iterating, revising, enhancing, refactoring, or fixing existing SUGAR suite skills, target suite-level source by default. Verify `skills.json`, `tools/check.py`, the target registry entry, and actual directory references at the source root. Project scope is for project customization; personal installed copies are for runtime verification. An explicit scope takes precedence. When source cannot be uniquely identified, check `SUGAR_ROOT` or `suite_root`, then ask for the source location; never rewrite an installed copy automatically.

Start from the user's original wording and the trade-offs just confirmed. Identify wording that would make two executors produce different results. Locate available source material, such as a failure log or two business samples.

Provide one ready-to-send prompt specifying the goal, raw inputs, applicable method, scope, and observable completion criteria. Include choices that experiments can decide and ask the executor to recommend from results; leave only user-owned choices open. Explain in one sentence which ambiguity the rewrite resolves, then return the prompt to the user.
