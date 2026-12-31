# Synthetic Synchronization Experiment

Goal: Distinguish identity collision from receipt loss and verify three local-simulation behaviors.
Boundary: Offline serial model only; no real-system writes.
Baseline: `sync_lab.py`; fingerprint on the first line of `observed.txt`.
Owner: Experiment operator
Stage: R
Next: Close the instructional experiment. Before real use, separately verify concurrency, receiver capabilities, and deduplication validity period.

## Decision

D-1 Identify objects by both library identifier and source task identifier. The receiver returns the existing record by key; experiment environment only.

## Acceptance

| AC | Behavior and Criterion | Decision | Task | Evidence | Relative Path | Status |
|---|---|---|---|---|---|---|
| AC-1 | Same-name objects do not collide, and renaming preserves the existing identifier | D-1 | T-3 | E-3 | observed.txt | Passed |
| AC-2 | Replaying after restart or receipt loss does not duplicate creation | D-1 | T-3 | E-3 | observed.txt | Passed |
| AC-3 | Missing capability and invalid input reject creation; unknown state is recoverable | D-1 | T-3 | E-3 | observed.txt | Passed |

## Record

T-1 -> E-1 lines 3-16. T-2 -> E-2 lines 18-31. T-2 still duplicates creation; return to U to inspect write and receipt order. T-3 -> E-3 lines 33-46. This record covers integrated acceptance only.
