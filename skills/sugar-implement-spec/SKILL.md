---
name: sugar-implement-spec
description: Implement an entire spec in dependency order, integrating work tickets and verifying each acceptance item.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".
Call the Skill tool for "sugar-to-tickets".

# Implement a Full Spec

Start from the confirmed spec and the project's TODO entry. Use `sugar-to-tickets` first to complete, verify, and order work tickets and obtain the ready set. Update tickets per project settings; with the default layout, update the index and same-number detail using the shared [TODO template](../sugar-assets/assets/todo.md). Map requirements to independently acceptable tickets, recording prerequisites, write scope, and completion criteria. When a ticket is missing, first add the thinnest end-to-end behavior. On a dependency cycle, return to the unsettled interface or decision.

Select ready tickets by dependency and delegate each to `$sugar-implement`, with `$sugar-tdd` test-first practice. Run in parallel only when write scopes are independent and the host supports it; otherwise proceed sequentially. Rerun tests on the same integrated result, verify the spec item by item, update ticket status, and send the full change to `$sugar-review`.

When implementation is authorized, begin the first ready ticket immediately after preparation and ticket splitting, continuing through integrated acceptance and review. Stop only for a real blocker, user pause, or necessary decision; report the specific reason and completed evidence. If one ticket is blocked, continue with independent ready tickets.

At handoff and delivery, follow sugar-assets to account for each Spec, Task, and unrecorded item. Close a Spec when acceptance evidence is available.
