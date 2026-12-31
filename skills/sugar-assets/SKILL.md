---
name: sugar-assets
description: Define storage locations, write boundaries, archival, and cleanup for project records, run data, and deliverables.
---

# Project Asset Conventions

Keep the project’s working language and existing records. Accept both English and Chinese metadata. Preserve identifiers, user text, filenames and links when applying a template to an existing project.

Determine the applicable directories, write scope, and end-of-task verification set for the current task. When another skill invokes this one, classify assets by the caller's skill name and task, then return the conventions for the caller to apply. Reuse confirmed locations within the same task. For standalone consultation, state applicable rules only.

Deliver in chat for discussion or inventory only. Before writing, inspect user-specified locations, `.sugar/project.md` at the project root, project documentation, and actual files; preserve existing entry points, formats, and external systems. Locate records via [project settings](references/project-settings.md). Confirm conflicts, deferrals, or invalid locations first. Do not migrate, overwrite unrelated files, or modify Git ignore rules without consent.

- Maintain exactly one `GLOSSARY.md` per project, at the project root by default. Merge project conventions, technical definitions, and sources into one entry; note cross-domain differences in the table. Without a project convention, use `docs/todos/TODO-index.md`, `docs/issues/ISSUE-index.md`, `docs/adr/ADR-index.md`, and same-directory numbered details for TODO, ISSUE, and ADR; place specs in `docs/specs/`. Create files when first populated. Formal code and tests follow the project structure.
- Isolate run data under `.sugar/<category>/<skill>/<task>/` at the project root. Strip the `sugar-` prefix from skill names and use a unique directory per new task. `work` holds recoverable drafts and private sessions; `outputs` holds deliverables; `reports` holds reports; `cache` holds rebuildable data only; `tmp` or the system temporary directory holds disposable files. Keep personal configuration in the user directory. Transfer only confirmed archived results into the project; inspect embedded data and privacy before sharing.
- At completion, verify additions and changes, remove disposable temporary files created by this task, never follow links or clear other tasks, and preserve undelivered drafts and user modifications. Report artifact paths and remaining items. Suggest ignoring only the five run categories while keeping shared settings committable.

Persistent project records use SPEC, TODO, ISSUE, ADR, and the single project `GLOSSARY.md`. Task handoffs, verification evidence, and process improvements update existing relevant entries and reference raw evidence. Store logs, schedule inputs, and diagram IR by their operational purpose rather than duplicating them into another state record.

## Shared templates

Use the [spec](assets/spec.md), [decision](assets/decision.md), [issue](assets/issue.md), and [todo](assets/todo.md) templates as needed, preferring existing formats.

## Requirement intake and acceptance

Use the [Spec lifecycle](references/spec-lifecycle.md) for routing, authorization, numbering, archiving, and indexing. Read the relevant sections and candidate records for the current task.
