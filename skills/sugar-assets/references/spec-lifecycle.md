# Specification intake and lifecycle

## Permission to record requests

Read [project settings](project-settings.md) from the project root. Record explicit requests for improvements only when the project has enabled intake and the current request allows project record updates. Keep questions, discussion, read-only requests and uncertain suggestions in the conversation. Permission to update records is separate from permission to implement, commit or push. For ordinary conversations, the project can add the following to its own entry instructions.

> When handling feedback, check `.sugar/project.md` first. If intake is enabled and record updates are authorized, route each explicit improvement using the sugar-assets lifecycle. For questions, discussion, read-only work or uncertain suggestions, explain the proposed destination in the conversation. Continue within the user's authorized scope.

## Route each item

Search the authoritative index, including current and archived specs and existing tasks. Search by capability, scenario and outcome. Open only likely matches and relevant clauses. Where an old index is missing, consult candidate headings and metadata. Separate capabilities that can be accepted independently before choosing a destination.

| Request | Destination |
|---|---|
| New capability or independently accepted upgrade | Create or reuse a spec. Start with metadata and a summary of the original request. |
| Small, clear fix or optimization | Reuse the project's task system. Mark an independent task as `bug` or `optimization`. |
| Behavior that differs from a spec | Find the affected spec and clause. Link a task or record the work in the existing task system. |
| Duplicate | Reuse the existing spec or task, including archived matches. |
| Additional conditions for an existing capability | Extend the existing spec with conditions and acceptance cases. Preserve the original request and key changes. |
| Conflict with an existing agreement | Identify the conflicting clause and decision required. Retain the current agreement pending confirmation. |
| Deferred or unauthorized write | List the destination and reason in the handoff. An authorized deferred spec can use `deferred`. |

Link existing issues as evidence. Avoid opening another issue for a request, deviation or action already tracked in a spec or task. For a merge, keep the original IDs with the new destination. For a split, cite inherited clauses in the new specs and record destinations in the original. Give independent upgrades separate specs. Use local IDs such as REQ-01 and AC-01, with the SPEC ID in cross-file links. Key changes record the date, prior agreement, new agreement, reason and affected clauses.

For each request, report the original intent, destination, identifier or reason for no write, and next step. Include conflicts, deferred work and unauthorized writes. Continue with only the work currently authorized.

## Status and archival

Advance from `draft` through `discussing`, `ready`, `implementing`, `verifying` and `done` as evidence permits. Document the reasons for `deferred` and `cancelled`. Use `ready` after behavior and acceptance conditions are confirmed, `implementing` when there is implementation evidence and `verifying` during acceptance. Show original task statuses in indexes. Infer a spec state only when the project's rules establish it reliably. Completed tasks show progress. A `done` spec requires an explicit acceptance conclusion with locations for the supporting evidence, such as an AC-01 test report. Record unverified clauses and reasons.

Set `archived` in the original record. Keep IDs, text, status and links in place for delivered and cancelled work. Clear the flag and update the status from evidence on reactivation. The project coordinator assigns numbers. Preserve existing records and never reuse numbers. Before parallel work, reserve numbers with the coordinator, serialize intake through the coordinator or branch from a commit containing the draft.

## Bundled tool

Use Python 3.10+ from the project root. Replace `<sugar-assets>` with the actual skill directory. To select a different project root, pass the global `--project` option before the command.

~~~text
python <sugar-assets>/scripts/spec_lifecycle.py query login
python <sugar-assets>/scripts/spec_lifecycle.py create --write --key login-timeout --title "Login timeout" --summary "Offer retry and preserve the entered values"
python <sugar-assets>/scripts/spec_lifecycle.py sync --write
python <sugar-assets>/scripts/spec_lifecycle.py validate
python <sugar-assets>/scripts/spec_lifecycle.py validate --baseline branch-a --baseline branch-b
~~~

- `query` searches active specs, archives and tasks through the compact JSON index, falling back to local records when no index exists. The index can lag. Check the source or run an authorized sync before writing. The coordinator assigns a stable key to a capability. Repeating the exact key returns the existing record. The caller checks semantic duplicates and conflicts.
- `create` drafts a new spec. Keep tasks in the project's task system. Both `create` and `sync` require enabled configuration and explicit `--write` authorization. New specs use a temporary file in the destination directory and an exclusive hard link. The local filesystem must support hard links. Retry the same key to recover interrupted intake. Check for active writers before handling leftover temporary files.
- `sync` rebuilds SPEC-index.md, SPEC-archive.md and SPEC-index.json from in-place metadata and task files. Each output update is atomic. Rerun sync after an interruption or merge to reconcile all three. If an existing index belongs to the user, keep it and confirm a separate destination for generated views. Resolve merge conflicts against the source records from both branches, validate and then rebuild.
- `validate` checks numbering, identities, required metadata, inheritance, acceptance evidence, task links and unresolved conflicts. Pass both pre-merge branches as baselines to detect deletions or identity changes. The coordinator decides which record keeps a disputed number. Reassign the other record before merging it to main and update its links. `create` also accepts baselines to reserve known numbers. Keep the original files and Git history so indexes can be rebuilt.
- Legacy SPEC-number filenames and level-one headings participate in queries and reserve their numbers. Preserve unknown states. The reader accepts one TODO-number or TASK-number file per record. It recognizes `Status`, `Type` and `Related ISSUE or spec clause` as well as `状态`, `类型` and `对应 ISSUE 或 spec 条款`. The shorter `Related spec clause` and `对应 spec 条款` also work. Keep references on the same line. Preserve original titles and status values. Check custom lists, external trackers and index-only history at their actual sources. Configured paths must cover active and archived records. Confirm paths, numbers and indexes before enabling intake. Migration and metadata backfills require separate authorization.

## Metadata

A new draft contains a title, a single-line JSON comment and the request summary. Extend the body according to existing project conventions. Preserve `id`, `uid` and `key`. The index uses `title`. Sync after changing `state` or `archived`. Supply `acceptance` for `done` and check the evidence against the actual acceptance clauses. Successor records may use an `inherits` array such as `["SPEC-001#REQ-01"]`. Record the destination in the source as well. See the [spec template](../assets/spec.md).
