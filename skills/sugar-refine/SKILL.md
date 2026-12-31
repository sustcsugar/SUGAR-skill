---
name: sugar-refine
description: Identify worthwhile improvements from a work retrospective and validate process changes with concrete cases.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# SUGAR · Improve the Workflow Through Retrospective

When iterating, revising, enhancing, refactoring, or fixing existing SUGAR suite skills, target suite-level source by default. Verify `skills.json`, `tools/check.py`, the target registry entry, and actual directory references at the source root. Project scope is for project customization; personal installed copies are for runtime verification. An explicit scope takes precedence. When source cannot be uniquely identified, check `SUGAR_ROOT` or `suite_root`, then ask for the source location; never rewrite an installed copy automatically.

Read raw records from this work, the spec, relevant ISSUEs, and review comments. Start from one concrete loss, such as clarifying the same concept repeatedly or passing all tests while missing a spec item. Separate facts, inferred causes, and verifiable improvements.

Inspect navigation, tools, automated checks, and working conventions during the retrospective. Choose one proportionate improvement; state what changes, the minimal reproduction, a nearby counterexample, and the success criterion. Route explicit improvements to a Spec or an existing Task according to sugar-assets. Existing ISSUE records can be linked as evidence. In an indexed layout, link the index to the same-number detail. When only a retrospective is requested, deliver recommendations and evidence.

If the improvement requires repeated invocation, state the gap in an existing skill or the purpose of a new standalone skill. When the user explicitly requests implementation, pass the original request, loss evidence, minimal reproduction, counterexample, and success criterion to `$sugar-create-skill`. During retrospective-only work, stop at recommendations. If that skill is not installed, deliver these inputs plus a copyable `$sugar-create-skill` request and state that installation is required. After verification, compare the result with the original loss.

When comparing two method versions, record fixed inputs, budget, raw results, costs, and failures in the existing ISSUE. Label it a public replay when independent blind evaluation is impossible. Trials belong in TODOs; confirmed release and rollback trade-offs belong in ADRs; cite raw evidence.
