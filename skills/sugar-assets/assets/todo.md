# TODO Record Template

First locate records via [project settings](../references/project-settings.md). The directory and index-row examples below assume the default layout; when reusing an existing location, follow the project's confirmed file and format.

Check `docs/todos/TODO-index.md` first. Update the existing ID for the same topic; for a new record, take the next number, such as `TODO-001`. Reuse the project's record directory. Put the two blocks below into the index and the same-number detail file, and update both when status changes.

## Index
For a new table, copy the header; for an existing index, append one row only. Replace the example ID and summary with this record.

```markdown
| ID | Summary | Status |
|---|---|---|
| [TODO-001](TODO-001.md) | Concrete action | Current status |
```

## Detail
Save the block below as `TODO-001.md` in the same directory, replacing the title and fields.

```markdown
# TODO-<number> · <a completable action stated with a verb>

Status: To do / In progress / Done

Type:

Related ISSUE or spec clause:

Prerequisites or blockers (if any):

## Deliverable
State the outcome this ticket must produce. For parallel work, specify the write scope.

## Definition of done
Provide one observable completion condition and how to verify it.

## Outcome
Actual deliverables, verification conclusions, and evidence locations:
```

For [Spec lifecycle](../references/spec-lifecycle.md) indexing, use bug or optimization for the type and list SPEC IDs with applicable clauses on the same relation line.
