# SUGAR Project Record Locations

The convention file is `.sugar/project.md` at the working project root. Fill it in within each project; all paths are relative to that root. The table below is a format example.

| Mechanism | User choice | Canonical entry | Detail location or convention |
|---|---|---|---|
| TODO | Reuse | planning/tasks.md | Update the "In Progress" and "Done" sections in the same file |
| ISSUE | Reuse | engineering/issues/README.md | One Markdown file per issue under engineering/issues/ |
| ADR | Migration complete | docs/adr/ADR-index.md | docs/adr/ADR-<number>.md; preserve original IDs |

Record only confirmed choices. Use "Reuse", "Use default", "Migration complete", or "Deferred". Default locations may be created on first record write. For deferred items, state the currently readable entry and open questions. For external trackers, record a stable URL or project identifier and explain how to locate items. Record locations and usage conventions only.

## How other skills use this file

Before reading or writing project records, inspect `.sugar/project.md` at the working project root, select the row for the mechanism, and follow its canonical entry, detail location, and existing format. For a single-file register, update the original file. When an index and details are separate, update both. Templates suggest fields; the project's confirmed storage convention governs.

If the file or row is missing, inspect project documentation and actual records first. When custom locations or multiple candidates appear, delegate confirmation to `$sugar-check`. Suggest default directories only when the project truly has no corresponding mechanism. For deferrals, broken paths, or configuration-evidence conflicts, report the specific discrepancy and write only after confirmation. Reuse the existing authorization for external systems within the current task.

## Other assets

The same table may optionally include SPEC, GLOSSARY, architecture archives, and work, outputs, reports, cache, and tmp. Reuse each actual location independently; for omitted rows, inspect the existing project through the skill entry point before deciding. For run directories, record the category root, strip the `sugar-` prefix from the skill name, and append the task name. Example:

| Mechanism | User choice | Canonical entry | Detail location or convention |
|---|---|---|---|
| SPEC | Reuse | design/specs/ | One file per feature |
| GLOSSARY | Reuse | GLOSSARY.md | Update existing entries |
| outputs | Reuse | build/figures/ | Pass --outputs build/figures to diagram commands |

Do not store personal absolute paths, replies, or secrets in shared settings. By default, suggest the following Git rules as needed; adapt them to actual directories in existing projects. Verify tracked files separately, because ignore rules do not affect them.

```gitignore
/.sugar/work/
/.sugar/outputs/
/.sugar/reports/
/.sugar/cache/
/.sugar/tmp/
```

## Enable specification intake

Check the current spec, archive, task and index layout first. Once the project confirms its choice, add one block to `.sugar/project.md`. Set `enabled` to true to opt in. Each write still needs current authorization. Omit paths to use project defaults or specify the actual locations.

```sugar-spec
{"enabled": true, "specs": "docs/specs", "tasks": "docs/todos", "indexes": "docs/specs"}
```

Use a common parent of active and archived specs for `specs`. Set `tasks` to the existing local directory with one file per task. Use `indexes` to select a separate location for generated views. Keep any existing settings table consistent with this block. Check nonstandard numbering, history retained only in indexes, and custom record formats at their original sources before proceeding. See [specification intake and lifecycle](spec-lifecycle.md).
