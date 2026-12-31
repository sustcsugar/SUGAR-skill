---
name: sugar-to-tickets
description: Split a confirmed spec or implementation plan into independently acceptable work tickets with real prerequisites, verifying requirement coverage, readiness, and implementation entry points.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# Split a SPEC into Tickets

## Identify inputs

Read the confirmed spec, acceptance IDs, project standards, existing TODOs, and relevant code entry points. Reuse existing tickets instead of creating duplicates. Separate confirmed scope, non-goals, truly open items, and completed behavior. One sufficiently clear behavior may need only one ticket. Do not create implementation tickets when the user asks only for discussion, terminology clarification, or prompt rewriting.

## Split tickets

- Prefer observable end-to-end behavior, with each ticket delivering one independently verifiable result. Record necessary data, implementation, interaction, and test paths; avoid layer-only splits that leave seams unowned.
- A prerequisite refactor may stand alone when it genuinely lowers later change cost, establishes a shared contract, or makes migration verifiable; give it an independent completion criterion.
- Each ticket records a stable ID, behavior summary, spec and acceptance IDs, write scope, public test entry, observable pass condition, prerequisite tickets, remaining blockers, and status. Reuse the project [TODO template](../sugar-assets/assets/todo.md) and link existing ISSUEs.
- Determine real dependencies by interface, data, or behavioral contracts between producer and consumer. Overlapping write scope is a parallel-scheduling conflict, not automatically a business dependency. Check connection-path ownership, duplicated implementations, missing acceptance items, and dependency cycles; after fixing them, number or order prerequisite tickets first.
- Separate autonomously executable tickets from those requiring user decisions, external authorization, or unavailable resources. Record blocker evidence and release conditions. Handle routine implementation details directly.

## Determine readiness

Read current records and verification evidence. A prerequisite counts as satisfied only when completed with verification evidence. A ticket enters the ready set when behavior, write scope, and acceptance entry are clear, all real prerequisites are complete, and no blockers remain; otherwise record the concrete blocker. Tickets in a dependency cycle cannot be marked ready.

For missing tickets, create at least one executable end-to-end ticket and continue completing the full spec. Output IDs, matching acceptance items, prerequisites, status, and the first ready action. An isolated pending ticket must not block other ready tickets.

## Record and hand off

Locate the existing TODO entry via `sugar-assets` and write in dependency order, synchronizing index and detail. When only ticket splitting is requested, deliver the list and record locations. When implementation of the full spec is authorized, immediately pass executable tickets to `sugar-implement-spec` for continuous execution; ticket splitting and preparation checks do not end implementation. Seek confirmation only for new behavioral trade-offs, external release, or genuine authorization blockers. Use local records unless external publication is explicitly authorized.

Verify that every spec requirement and acceptance item maps to a ticket, that each ticket can be checked against raw evidence, and that actual completion is distinguished from unverified items.

## References

Draw on end-to-end slicing and dependency recording from Matt Pocock's [to-tickets](https://github.com/mattpocock/skills/blob/main/docs/engineering/to-tickets.md), small-step verification from [Superpowers](https://github.com/obra/superpowers), and inspectable handoffs from [pstack](https://github.com/cursor/plugins/tree/main/pstack). Apply SUGAR local-record and authorization rules.

At handoff, use sugar-assets to list each original request, its existing or new Task, and the reason for deferring or leaving an item unrecorded.
