# Orchestration, Scheduling, and Delegation

## Single Operator and Constrained Resources

- Decompose delivery into tickets T. Each specifies expected outcome, AC, prerequisites, exclusive resources, owner, duration range, verification, and recovery point. A ticket is ready when it has no prerequisites or all prerequisites are accepted; still verify authority and resources. On a dependency cycle, re-confirm acceptance, extract a common interface, or create a decision ticket first.
- Protect fixed deadlines and long waits first. Order other work by delay cost, critical work unblocked, and scarce time consumed. One person defaults to one sustained-attention task. Separate simulator queues from labor; assign start and reclamation owners. Blocked tickets still count as started and unfinished.
- For rough estimates, subtract fixed occupancy and buffer from available time. For precise scheduling, copy the [sample](../assets/plan.json) to an allowed project path, enter actual windows and remaining minutes, and run `python3 <skill-path>/scripts/plan.py <plan-file>`. Fields are defined in [inputs and rescheduling](schedule.md). When permission is pending, set `"status":"blocked"` and add `reason` naming the owner and recheck time; blocks propagate to successors. A recheck time does not imply permission. Use `due` for per-ticket deadlines. Exit 0: schedulable; 1: adjustment required; 2: invalid input. The tool prints advice and writes no calendar. On overrun, find the bottleneck, then present the cost of reducing scope, changing resources, or rescheduling; retain key acceptance.
- For urgent work, test whether it can interrupt the current ticket. If so, record progress, partial output, and recovery cost. Freeze completed work; update running work to remaining occupancy; recompute affected successors and report old versus new completion. If it cannot interrupt, reserve capacity or remove it from available windows. Ask the user only for the delay trade-off when a decision is required.

## Subagents

1. Parallelize only when independent investigation, disjoint write scopes, or adversarial review outweigh context and integration cost. Assign one integrator. Serialize shared-file edits, shared external state, single-seat licenses, and unsettled interfaces. Follow host rules for whether and how to delegate.
2. Inspect available host tools. When subagents are supported, pass minimum necessary material and authority per an existing TODO entry. Specify working directory, read-only scope or single write domain, forbidden zones, completion criteria, time and call limits, and stop/report format. If unsupported, execute the same contract sequentially and mark it self-review. Never disclose inaccessible content.
3. After delegation, the main agent continues independent work. Collect results by handle. On timeout, inspect existing artifacts first; pause the original writer and verify release before takeover. Invalidate affected conclusions on version drift. Resolve conflicts through discriminating trials on identical input; never decide facts by vote count.
4. Before integration, check write boundaries, diffs, and evidence. Verify spec first, quality second; the main agent reruns critical verification on the final version. Never report a subagent-run command as successful without execution. Only the main agent performs authorized external actions.

## Context

Continue while goals and material remain stable. For long content, extract anchors and verified conclusions first. When key constraints fade, the phase changes, or tools switch, pin state using the existing TODO progress and next step before changing context. Do not assume fixed token thresholds, slash commands, or model availability.
