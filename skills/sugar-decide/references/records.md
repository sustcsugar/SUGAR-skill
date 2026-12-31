# How to Record Discussions

First locate records via [project settings](../../sugar-assets/references/project-settings.md). The directory and index-row examples below assume the default layout; when reusing an existing location, follow the project's confirmed file and format.

Within the current project, reuse existing documentation directories and naming. Create files only when first needed. At the end of each round, record only what that round added or changed. Keep transient conjectures in chat; only disagreements that affect the design enter records.

## Project glossary

Use one project-wide `GLOSSARY.md`, at the project root by default. Check existing entries first, and maintain terms, definitions, project conventions or examples, and sources in that single glossary. After verifying a technical definition, add the original term and source; record a project-specific meaning confirmed by the team in the same row. When the same term has different meanings, state the applicable domain.

## ADR, ISSUE, TODO

In the default layout, each record type occupies one directory. Each item has one index row and one same-number Markdown detail file. Start at 001 for each type and increment monotonically. In the index, link the ID to the same-directory detail as a relative link. When revisiting an existing topic, update the original entry and synchronize the index when status changes.

| Content to preserve | Template | Project index |
|---|---|---|
| Formed, traceable trade-offs | [ADR template](../../sugar-assets/assets/decision.md) | `docs/adr/ADR-index.md` |
| Problems, requirements, or defects to track | [ISSUE template](../../sugar-assets/assets/issue.md) | `docs/issues/ISSUE-index.md` |
| Work tickets with concrete actions and completion criteria | [TODO template](../../sugar-assets/assets/todo.md) | `docs/todos/TODO-index.md` |

Each template includes a copyable index row and detail body. Use the matching template during discussion, review, or implementation. For example, while discussing a sync tool, "whether identical names identify the same object" can be an ISSUE, and "inspect the source-system ID of two same-name objects" can be a TODO. Once evidence supports choosing an identity key, record an ADR describing the resulting change to the spec's identity clause. The three entry types may appear independently.

## From records to spec

When discussion converges, write agreed behavior and acceptance criteria into a [spec](../../sugar-assets/assets/spec.md). Give referenced clauses stable IDs such as `REQ-1` and `Acceptance 1`. Link the spec to relevant ADRs; implementers link ISSUEs or TODOs to the clauses. When discussion reopens, update affected clauses and record the basis. If the project already has a canonical tracker, link the detail file to that ticket while retaining the local index as a reading entry.
