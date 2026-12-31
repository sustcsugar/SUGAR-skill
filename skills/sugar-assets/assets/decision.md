# Decision Record Template

First locate records via [project settings](../references/project-settings.md). The directory and index-row examples below assume the default layout; when reusing an existing location, follow the project's confirmed file and format.

Check `docs/adr/ADR-index.md` first. Update the existing ID for the same topic; for a new record, take the next number, such as `ADR-001`. Reuse the project's record directory. Put the two blocks below into the index and the same-number detail file, and update both when status changes.

## Index
For a new table, copy the header; for an existing index, append one row only. Replace the example ID and summary with this record.

```markdown
| ID | Summary | Status |
|---|---|---|
| [ADR-001](ADR-001.md) | Decision summary | Current status |
```

## Detail
Save the block below as `ADR-001.md` in the same directory, replacing the title and fields.

```markdown
# ADR-<number> · <decision title>

Status: Accepted / Superseded

Decision owner and date:

Scope:

## What must be decided
Triggering context, hard constraints, and the cost of deferring the decision.

## Facts and judgments
List raw evidence and observations. Separately state judgments drawn from them and unverified assumptions.

## Options and rationale
Compare viable options and record the chosen rationale, costs, and reopen conditions.

## Affected spec clauses
| Clause ID and link | Previous agreement | Change |
|---|---|---|
| | | |

When discussion precedes the spec, record expected impact first and add links once the spec exists.
```
