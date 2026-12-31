---
name: sugar-check
description: Inventory TODO, ISSUE, ADR, spec, glossary, and run-asset locations in new or existing projects; preview and clean selected cache or temporary files; confirm reuse or migration with the user; and save project conventions for other SUGAR skills.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# Verify Project Record Conventions

Start at the working project root specified by the user. Read existing `.sugar/project.md`, project documentation, contribution guides, and relevant directory conventions first. If only an inventory was requested, deliver the report.

## Find active records

Inspect TODO, ISSUE, and ADR in turn. Locate them through project documentation first, then candidate filenames, headings, IDs, index links, and repository references. Read one actual entry to confirm purpose. Also check single-file registers, module directories, external trackers, and equivalent mechanisms in custom languages. Exclude dependencies, build copies, examples, and skill templates. An empty directory only proves existence; TODO comments in source do not prove a project-level register.

Provide a table with columns for mechanism, status, actual entry, detail convention, and evidence. Status values may be "Established", "Partial", "Not found in inspected scope", or "Unverified". A single-file mechanism may be fully usable. List the distinct purpose of each candidate when several exist; when an external system cannot be read, state which project document is the evidence. Inspect spec, glossary, and other conventions similarly when requested.

## Let the user decide locations

- **No mechanism yet.** Suggest `docs/todos/TODO-index.md`, `docs/issues/ISSUE-index.md`, `docs/adr/ADR-index.md`, and same-directory numbered details for each applicable item. State what must be added and let the user choose the default, another location, or deferral. An empty project may record conventions first and create indexes once the first entry exists.
- **Custom convention in use.** List current locations, proposed targets, affected entries, and references, then ask: "Should these records stay at their current locations or migrate to the proposed directories? Each type can be chosen separately." Wait for an explicit reply. If the user already requested reuse or a valid choice exists, apply that decision directly.
- **Reuse.** Record the actual index, detail path, or single-file convention together with "Reuse" in project settings. Continue reading and writing in place. Explicitly confirmed default locations may also be recorded.
- **Migrate.** For user-confirmed mechanisms and scope, move records, preserve IDs, and fix indexes and inbound links. Check target conflicts and uncommitted changes first; pause any item whose conflict requires a decision. Verify entry counts, IDs, and links before switching settings to new locations. On failure or partial completion, report actual locations and remaining work, keeping the last confirmed usable entry.
- **Deferred.** Record the user's choice and open points, preserving current record locations. If the user simply does not reply, report only the pending decision.

## Save and recheck

Follow the [project settings format](../sugar-assets/references/project-settings.md). Update confirmed rows in the working project's `.sugar/project.md` while preserving other rows and user-authored notes. Create parent directories only for new files. Re-read settings after writing and verify all three mechanism choices and paths. On later checks, reuse valid conventions and ask only about changes, conflicts, or gaps. Deliver the checklist, saved settings location, and remaining user decisions.

## Asset inventory and cleanup

Inspect specs, the project glossary, architecture archives, and the five run directories; record confirmed exceptions from project settings per item. Prefer updating an existing root glossary in place. Check whether Git tracks run data and warn about private-session leakage. Add precise ignore rules for actual run directories only with user consent.

Run `python <this-skill>/scripts/assets.py` from the project root to list default run directories read-only. Staleness is advisory only. Inspect custom directories separately under project conventions. Before cleanup, verify origin, version-control state, and rebuildability. For an authorized single file only, preview with `--file .sugar/cache/architecture-ic/demo/diagram.scene.json`, then append `--apply <preview-digest>` using the same arguments. Do not delete work data, reports, deliverables, or unknown files.

When a project enables Spec intake, follow sugar-assets to verify the existing entry points, reserved IDs, and generated index location.
