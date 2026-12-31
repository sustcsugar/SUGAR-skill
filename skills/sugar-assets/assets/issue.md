# Issue Record Template

First locate records via [project settings](../references/project-settings.md). The directory and index-row examples below assume the default layout; when reusing an existing location, follow the project's confirmed file and format.

Check `docs/issues/ISSUE-index.md` first. Update the existing ID for the same topic; for a new record, take the next number, such as `ISSUE-001`. Reuse the project's record directory. Put the two blocks below into the index and the same-number detail file, and update both when status changes.

## Index
For a new table, copy the header; for an existing index, append one row only. Replace the example ID and summary with this record.

```markdown
| ID | Summary | Status |
|---|---|---|
| [ISSUE-001](ISSUE-001.md) | Issue summary | Current status |
```

## Detail
Save the block below as `ISSUE-001.md` in the same directory, replacing the title and fields.

```markdown
# ISSUE-<number> · <issue title>

Status: Open / In progress / Resolved

## Symptoms and evidence
Trigger conditions, expectations, actual results, and raw material locations. Route explicit improvements to a Spec or Task using the [Spec lifecycle](../references/spec-lifecycle.md). Link existing issues as evidence.

## Impact and closure criteria
Who is affected? What observable change at which entry point permits closing this issue?

## Relations and outcome
Related spec clauses, ADRs, or TODOs:

After resolution, add verification results and evidence locations:
```
