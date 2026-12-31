---
name: sugar-audit
description: "Audit existing project-wide code quality, standards compliance, and test gaps, reporting coverage, risks, and re-verification evidence by module."
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# Full-Project Quality Audit

Use when the user needs the current quality of the whole project. Delegate single-change review to `sugar-review` and module-responsibility or refactoring analysis to `sugar-codebase`. Auditing does not require a Git diff. Default to read-only delivery in chat; do not fix, create tickets, or release automatically.

## Build the coverage inventory

1. Pin the snapshot. Record version, working-tree changes, and relevant untracked files. Without Git, use a directory inventory plus a timestamp. Enumerate production code, tests, configuration, builds, and CI by workspace, package, and module. State counts and exclusion reasons for generated, third-party, and inaccessible material, plus substitute checks.
2. Extract applicable rules from project guidance, specs, ADRs, CI, check configuration, and waivers. Distinguish hard requirements, team conventions, and audit recommendations. When rules conflict, list both sources. Map each module to applicable rules, automated-check scope, manual samples, and unchecked areas.

## Gather evidence and counter-evidence

- Read scripts before running safe whole-repository checks such as builds, types, lint, tests, dependency checks, and documentation consistency. Substitute isolated fixtures for operations that may mutate real data or send content externally; otherwise mark them blocked. Record command, scope, exit result, warnings, and skips. Verify actual included paths and waivers; distinguish allowed counts from actual hits.
- For each module, assess responsibilities, dependencies, duplicated rules, error recovery, data consistency, resource release, permissions and privacy, test coverage, and performance evidence. State applicability for each. Trace high-impact paths first, then cover low-frequency modules. Follow entry points through persistence for success, failure, and cancellation; compare distinct entry points for the same operation. Performance claims require measurement.
- For each candidate, inspect callers, guards, historical trade-offs, and nearby counterexamples. Reproduce with a minimal synthetic case; when execution is impossible, retain static evidence and re-verification steps. Merge by root cause, and label reproduced, statically confirmed, and unverified separately. File length and change count only help select samples.

## Report and closeout

List highest-impact findings first. For each, state severity and scope, file and line, rule source, expected versus actual behavior, evidence, counterexample, minimal fix, and acceptance method. Separate pre-existing from newly introduced issues; do not infer introduction time without a baseline.

Attach a coverage table listing included and total counts, automated checks, manual samples, uncovered items, blockers, and next steps per module. Use consistent units. List executed checks and residual risks. Every item needs a conclusion or an explicit gap; recheck the working tree before finishing. If incomplete, label it a partial audit and state where to resume. Never claim full-project success from partial sampling or zero reported errors.
