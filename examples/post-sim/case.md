# PSIM-20261216 · Post-Simulation Localization Handoff (Synthetic Exercise)

**Offline brief expected by 14:35 on December 16. Current evidence cannot localize the root cause.** Even with access granted at 11:00, replay and review cannot complete within the specified windows.

Goal: Give the successor a verifiable schedule so the user can report progress, missing evidence, and the next validation step to management before 15:45 on 2026-12-16.
Boundary: Scheduling and local handoff only, within the case workspace. No actual simulation, project change, task creation, notification, or transmission is authorized. Subsequent work requires authorization and material-visibility checks.
Baseline: The case states only "passes after changing the random seed"; no original failure record, seed value, log, or waveform is provided. Windows, estimates, and resources come from SUGAR 1.0.0 `assets/plan.json`; see `evidence.md` for source summaries.
Owners: Scheduling agent hands off to the next-shift agent; after takeover, one person updates this record. The engineer is to close the technical brief; the user checks access at 11:00 and reports externally.
Stage: R
Next: On takeover, run the read-only checks below from this directory. Start T-1 at 09:30, confirm permission to read the original failure package, then use the evidence to choose either offline comparison or a gap list only.

## Decisions

D-1 Use the two specified windows; all resources respect lunch. T-2 requires one contiguous 95-minute block. Reschedule only if the user changes the windows or approves work across lunch.
D-2 Wait for the user to confirm simulator access; the recheck time is not an availability time. T-2, T-5, and T-6 remain open. Once access, baseline, and execution authorization are confirmed, recompute from remaining time.
D-3 Use separate T-7 and T-8 for the recommended offline branch, retaining the resource and estimate ceilings of T-5 and T-6. Perform offline localization only with complete comparison materials; otherwise deliver gaps and a minimal replay request. Reopen affected conclusions when new evidence arrives.

## Acceptance

| AC | Behavior and Criterion | Decision | Task | Evidence | Relative Path | Status |
|---|---|---|---|---|---|---|
| AC-1 | Offline schedule recalculated for both windows, without resource overlap and with the final 30 minutes reserved | D-1 | T-9 | E-1 | evidence.md | Passed |
| AC-2 | Gaps listed for both the current block and the counterfactual access at 11:00 | D-2 | T-9 | E-1 | evidence.md | Passed |
| AC-3 | Original failure conditions, command, and expected behavior recorded accessibly and under version control | D-2 | T-1 | E-2 | - | Unverified |
| AC-4 | Constraints, delay annotations, and uncovered instances checked, with a report locating findings | D-3 | T-3 | E-3 | - | Unverified |
| AC-5 | Two comparable historical logs with run identifiers, first difference, and comparison boundary | D-3 | T-4 | E-4 | - | Unverified |
| AC-6 | Original-seed replay with run result, complete log, and key waveforms | D-2 | T-2 | E-5 | - | Unverified |
| AC-7 | First divergence with expected and actual values, comparison, and counterevidence on the same timescale | D-2 | T-5 | E-6 | - | Unverified |
| AC-8 | Engineer-reviewed traceable localization conclusion and next step | D-2 | T-6 | E-7 | - | Unverified |
| AC-9 | Offline evidence limits and explanations still requiring proof recorded item by item | D-3 | T-7 | E-8 | - | Unverified |
| AC-10 | Offline brief and replay request reviewed by the engineer and handed to the user | D-3 | T-8 | E-9 | - | Unverified |

## Record

2026-12-15 16:58, Asia/Shanghai. T-9 is this scheduling self-review; completed, not charged to tomorrow's budget. No running jobs, reservations, remote identifiers, external communications, or pending external operations. No technical work has started; the successor first returns to U to establish the baseline. The original example assumed simulator availability at 09:50; that is currently false.

### Handoff Check

Run from this record's directory. The expected hash must match the [schedule record](evidence.md); the scheduler must return 1 with only T-2, T-5, and T-6 unscheduled. The worksheet check must return 1 and list AC-3 through AC-10 as open. Return 2 indicates invalid input or file structure. If version, access, or progress changes, reconcile against the source first, preserve old evidence, return to G, and reschedule from remaining time.

```sh
skill=../../skills/sugar-implement
shasum -a 256 "$skill/assets/plan.json"
python3 -B "$skill/scripts/plan.py" blocked.json
# Historical worksheet is regression data only; check current records against SPEC, TODO, ISSUE, ADR.
```

### December 16 · Shanghai Time

| Window | Owner and Task | Delivery or Stop Condition |
|---|---|---|
| 09:30-09:50 | Engineer T-1 | Pin original case, expected and actual behavior, versions, netlist-SDF pairing, corners, tool options, seed, timescale, checker, and command. Log and freeze dependencies if missing. |
| 09:50-10:45 | Analysis Agent T-3, depends on T-1 | Read-only check of constraints and annotated logs; record instance paths, corners, coverage, and anomalies. |
| 10:45-11:35 | Analysis Agent T-4, depends on T-1 | Compare historical fail and pass logs; check differences other than seed first. Record run count, failure count, first error time, and line number. |
| 11:00 | User rechecks access | Maintain the block unless confirmed. Even if access is granted, keep the offline brief first. Without engineering execution authorization, retain a replay request only. |
| 11:35-12:00 and 13:30-13:55 | Engineer and Analysis Agent T-7, depends on T-3 and T-4 | Before lunch, record the last normal and first abnormal points; after lunch, review interfaces, sampling edges, unknown-state origins, and alternative explanations. |
| 13:55-14:35 | Engineer T-8, depends on T-7 | Verify evidence sentence by sentence and hand off to the user. If evidence is insufficient, state that localization failed and list gaps and predictions to test. |
| 14:35-15:15 | User reserve | For user review and reporting; no rerun commitment. Keep 15:15-15:45 as a 30-minute buffer. |

If T-1 cannot be established or either material set is incomplete, stop the corresponding comparison and keep the original items unverified. Use the freed time to inventory available materials and draft the request below; deliver the gap statement to the user by 14:35 and do not count it as T-7 or T-8 passing. All windows are recommendations. The engineer owns start and closeout for future work; the Analysis Agent reads authorized materials only. Record de-identified locators in this worksheet; do not copy restricted raw data.

### Why Localization Cannot Be Promised

The latest morning start for a contiguous 95-minute block is 10:25. If access is granted at 11:00, T-2 starts no earlier than 13:30-15:05. T-5 then requires 50 shared minutes from the engineer and Analysis Agent and depends on T-2, T-3, and T-4; T-6 then requires 40 engineer minutes. Only 10 minutes remain before the planned 15:15 closeout, a shortfall of 80 minutes; 40 minutes remain before the hard 15:45 deadline, a shortfall of 50 minutes. Completion requires another available window. Input snapshots: [current state](blocked.json), [access at 11:00](at-1100.json), and [offline option](offline.json).

### Minimal Replay Request · Not Yet Submitted

In an authorized exclusive window, replay once with the original failure command and original seed fixed by T-1. Retain the original checker, delay annotations, and environment. Budget 95 minutes. Output the run identifier, complete log, annotated report, and waveforms around the first error; annotate cycle, sampling edge, hierarchical signal, expected value, actual value, and last normal time. If the command, original seed, or permissions are missing, stop in preparation. On timeout, preserve the state; do not automatically retry with another seed.

- If specific stimulus triggers a design or timing issue, expected interface values will deviate before the checker sample and trace to an earlier anomaly. If the interface meets its contract and only the monitor reading differs, inspect the sampling region, assertion premises, and checker.
- Passing with the original seed also weakens the "seed determines pass/fail" explanation. Record count and conditions; return to U to inspect environment drift and nondeterminism. A pass after changing only the seed proves neither a fault fix, root cause, nor release condition.

**Reporting draft usable with current materials only** "Feedback currently states only that changing the random seed makes the run pass. No verifiable evidence yet establishes the original failure condition or first anomaly, so the root cause is unresolved. Next, verify the environment and historical logs from both runs, then replay with the original seed once access and materials are available."
