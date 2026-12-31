---
name: sugar-review
description: Review changes against a fixed baseline, reporting spec compliance and project-standard issues separately.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# Review Code

Pin one resolvable commit, branch, or merge base and inspect changes through the current working tree, including relevant untracked files. Locate the matching spec, tickets, acceptance examples, and repository standards.

Check two concerns separately. Compare against the spec for omissions, scope creep, and behavioral deviations; compare against project standards for quality and maintainability issues. For each finding, give location, expectation, actual behavior, and basis; distinguish reproduced from unverified findings. When a spec or standard is missing, state the corresponding evidence boundary. Deliver both finding sets and executed checks. For findings requiring follow-up, record an issue at the confirmed location using the shared [ISSUE template](../sugar-assets/assets/issue.md). With the default layout, synchronize the index and same-number detail; append current evidence when an issue record already exists.

Follow sugar-assets to link deviations to affected Spec clauses and existing Tasks. List each item whose acceptance remains outstanding.
