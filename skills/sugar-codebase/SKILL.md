---
name: sugar-codebase
description: Inspect module interfaces and testability, and propose evidence-backed project-structure improvements.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# Evaluate Code Structure

Start from recent changes, frequently modified modules, or pain points named by the user. Read project terminology and ADRs first, then follow one real call scenario to find comprehension costs or testing friction. For example, identify where one business rule is scattered or whether an interface lets tests observe outcomes directly.

For each evidence-backed candidate, list affected files, current friction, potential structural change, benefits, and costs. Illustrate before and after with one call example or sketch. Discuss concrete interfaces only after the user selects a candidate; when follow-up work is explicit, record it with the [issue template](../sugar-assets/assets/issue.md) or [todo template](../sugar-assets/assets/todo.md).
