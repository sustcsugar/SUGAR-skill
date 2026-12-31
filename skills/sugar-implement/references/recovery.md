# Recovery After Failure

Preserve state first, then locate the earliest invalidated assumption. Freeze dependent tickets and conclusions; continue unaffected work. Record failing input, prior evidence, impact, and reopen condition. Handle process return separately from undoing actual changes.

| Signal | Return | Recovery condition |
|---|---|---|
| User goal, delivery scope, risk acceptor, or spec changed | S | New AC is versioned; old-scope diff retained; authorization rechecked |
| Reproduction unstable, material conflicting, or multiple fixes share an untested premise | U | Update explanation with a minimal discriminating test; state remaining unknowns |
| Facts unchanged but resources, dependencies, cost, or options infeasible | G | Rechoose do/try/wait/stop; reschedule and update affected decisions |
| Spec and assumptions valid; unit implementation or fixture clearly wrong | A | Isolate fix; rerun original failure and adjacent cases |
| Result exists but records missing, version misread, or final artifact unchecked | R | Collect current evidence; branch by cause on real failure |
| Remote timeout, unknown write outcome, or missing permission | Pause action | Read back and reconcile. Continue after success; retain pending status and owner if indeterminate |

## Physical Recovery

- Before change, record base version, uncommitted content, target paths, backup or rebuild method, and recovery test. Without viable recovery, carry that cost into re-confirmation of acceptance. Revert only changes attributable to this task and within authorization; preserve existing work. Use reviewable compensating changes for shared history; never perform wholesale reset.
- For data changes, stop incremental writes first; verify backup and recovery point before adding new data. Rehearse in an isolated copy. Handle data loss, shared environments, and third-party impact within authorization; if lossless recovery is unavailable, provide a manual reconciliation plan. Sent messages cannot be reliably recalled.
- After recovery, verify original functionality and data invariants with identical input; record restored version, residual impact, and follow-up. Recovery only proves mitigation; keep the original defect open if unresolved.
- Stop repeated attempts when no new information is gained or the budget is exhausted. Continue if a different evidence source, smaller experiment, offline path, or independent item is available. Final report states the concrete blocker, attempts made, and first step after unblock.
