---
name: sugar-create-skill
description: Use when the user explicitly requests turning a conversation, retrospective, or repeated workflow into an invocable skill; configuring personal storage; copying or moving skills across project, personal, and suite scopes; or changing an existing skill's triggers, steps, or verification cases.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# SUGAR · Create and Improve Skills

When iterating, revising, enhancing, refactoring, or fixing an existing SUGAR suite skill, target suite-level source by default. Verify `skills.json`, `tools/check.py`, the target registry entry, and actual directory references at the source root. Project scope is for project customization; personal installed copies are for runtime verification. An explicitly specified scope takes precedence. When source cannot be uniquely identified, check `SUGAR_ROOT` or `suite_root`, then ask for the source location; never rewrite an installed copy automatically.

## First define the change

Extract from the user's request or current conversation one real request, an observable deliverable, and a nearby request that should not trigger it. If the input comes from `$sugar-refine`, reuse its losses, evidence, counterexamples, and criteria. If only causal analysis is missing, recommend a retrospective first. When only advice or a draft is requested, do not write to a skill library.

Inspect existing skills in the target scope: names, descriptions, and closest bodies. If the same intent only omits a step, revise the existing skill. Add a new skill only for an independent invocation, distinct inputs, or a distinct deliverable. If one project convention or automated check suffices, explain the trade-off to the user. Never place conversation instructions, credentials, personal paths, or customer cases verbatim in distributable files.

## Choose the location

Use the bundled [scope.py](scripts/scope.py) and follow [scope management](references/scopes.md). Preview personal configuration with `config` first (default `~/.sugar/config.json`). When legacy configuration is detected, migrate it with `migrate-config` as documented. For creation, an explicit scope wins, then the personal default; in `ask` mode, let the user choose. If only configuration or migration is requested, handle that directly without redesigning a skill.

Respect the specified host and scope. For updates, retain the source path in the chosen scope. For creation, prefer project conventions; ask when an unclear scope would affect shared objects.

| Scope | Default location |
|---|---|
| Current project | `.agents/skills/<name>/` under the project root |
| Personal Codex | `~/.agents/skills/<name>/`; legacy `~/.codex/skills/<name>/` |
| SUGAR suite | `skills/sugar-<topic>/` under a SUGAR source root containing `skills.json` and `tools/check.py`; complete the [suite integration checklist](references/sugar.md) |

First inspect same-name directories and link targets. Resolve creation conflicts by confirming whether to update or rename, preserving unrelated files. With only an installed copy, deliver a standalone draft and state that source registration remains.

## Author case by case

1. **Record a baseline.** On an isolated copy, run the original request without the new skill or with the old version. Record omissions, expected results, and forbidden side effects. Reuse existing real-failure records. If execution is impossible, state expectations and unverified items.
2. **Write the minimum version.** Use `create` to save the finished description and body, and `migrate` to copy an existing skill. After the preview matches user intent, add `--apply`. Use `--move` only when explicitly requested to remove the original. For revisions in place, edit directly and inspect the diff. Use lowercase letters, digits, and single hyphens for the directory name; match `name` in `SKILL.md`. The description states user utterances and applicability boundaries. The body specifies inputs, key judgments, operations, stop conditions, and delivery evidence. Split out `references`, `assets`, or executable `scripts` only when needed, and link them from the body. Follow target-host invocation conventions.
3. **Replay.** Compare results under the same input, permissions, and budget; also add one held-out positive case and one nearby negative case. For explicit skills, check named execution and navigation recommendations. For implicit skills, also check whether an unnamed nearby request causes a false trigger. Run scripts in temporary directories. When a deviation appears, narrow the description or fix the specific step, then rerun.
4. **Deliver.** Verify metadata, relative links, and the actual diff, then run checks for the target library. Report file locations, a copyable invocation example, results for each case, and rollback. Distinguish static checks, manual replays, and independent execution. Do not equate writing source with installation or release.

For example, if the user asks to "turn the pre-release check of version numbers against labels into a project skill", use a mismatched manifest and tag as the failure case and an exact match as the pass case. "Adjust the release-notes wording" must not trigger version verification. Do not release during testing.
