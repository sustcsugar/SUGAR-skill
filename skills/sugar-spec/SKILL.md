---
name: sugar-spec
description: Consolidate discussed requirements, decisions, and acceptance examples into a handoff-ready spec.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# Form a Spec

Collect the current discussion, project glossary, and relevant ADRs, preserving user-confirmed behavior and non-goals. Draft from the [spec template](../sugar-assets/assets/spec.md). Give referenceable requirements stable IDs and use a concrete example to show which public interface yields which observable outcome.

Separate settled agreements, optional implementation details, and unknowns that block implementation. When the user explicitly requests a draft, open items may remain. Write the spec into the project's existing directory, defaulting to `docs/specs/`, and link relevant ADRs back to affected clauses. Deliver the spec and open items.

Expand an intake draft using the [Spec lifecycle](../sugar-assets/references/spec-lifecycle.md). Keep the ID, original request, and key changes, and report the disposition of each item.
