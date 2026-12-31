---
name: sugar-decide
description: Probe one trade-off in rounds, verify facts, compare options, and record confirmed decisions and rationale in an ADR.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# SUGAR · Discuss a Decision

Begin where the user is uncertain. Read existing specs, the project glossary, and relevant ADRs first; confirm the usage context, decision owner, and hard constraints. If the user wants a recommendation directly, give one and state the conditions under which it holds.

Follow the grilling method. Inspect primary sources to separate facts, assumptions, and preferences. Prioritize questions whose answers change viable options; for each question, give a recommendation, the strongest opposing argument, and the cost. Wait for answers to unsettled upstream trade-offs first. When wording is ambiguous, ask the user to distinguish two examples. For either need, delegate to `$sugar-reframe` to learn precise terminology or `$sugar-sharpen` to rewrite the prompt, then resume with the result.

For deeper comparison, see [how to compare options](references/evaluate-options.md). When one small experiment can settle a disagreement, state the prediction, criterion, and cost before deciding to run it. Make clear which observations would change the recommendation and which preferences still require user judgment.

In pure chat, deliver the decision in the reply. In a project, use the shared [ADR template](../sugar-assets/assets/decision.md) when a decision forms. Add confirmed local definitions to the glossary. When a substantive trade-off exists, update records at the confirmed project locations; with the default layout, update `docs/adr/ADR-index.md` and the same-number detail, preserving existing IDs. The detail records rationale, evidence, factual judgments, and affected spec clauses. Mark unresolved parts as pending. Update the decision and related entries per [record-keeping conventions](references/records.md). Once discussion converges, hand confirmed behavior and open items to `$sugar-spec`.

When a decision changes existing behavior, link back to affected Spec clauses and record the confirmed resolution of each conflict.
