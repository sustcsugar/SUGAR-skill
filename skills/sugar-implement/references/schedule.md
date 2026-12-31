# Single-Day Schedule Fields and Results

From the skill directory, run `python3 scripts/plan.py assets/plan.json`. Copy the sample to an authorized workspace before editing. The tool prints Markdown and does not modify a calendar.

| Exit code | Interpretation | Action |
|---|---|---|
| 0 | All pending tasks fit within the constraints, or all tasks are marked done | Verify estimates, authorization, occupancy, and acceptance before committing |
| 1 | Blocked task, missing slot, buffer violation, or deadline overrun | Keep the table; inspect the first exception and affected dependencies, then reschedule |
| 2 | Invalid input, such as missing reference, cycle, overlapping window, or misspelled field | Read stderr, correct the input, and rerun |

### Input Contract

Use `assets/plan.json` as a runnable sample. The top level is an object; keys are case-sensitive. Unknown keys and duplicate keys are errors. All times refer to one local day, use two-digit hours and minutes, and range from `00:00` to `23:59`. Starts are inclusive and ends exclusive, so a task ending at 10:00 allows the next task to start at 10:00.

| Plan field | Content and constraints |
|---|---|
| `date` | Required, `YYYY-MM-DD`, valid Gregorian date. The tool does not read the current time; trim past periods during rescheduling |
| `windows` | Required non-empty array, for example `[["09:30","12:00"],["13:30","15:45"]]`. Windows are same-day, increasing, non-overlapping, and shared by all resources. Adjacent windows with no gap are continuous |
| `deadline` | Required global latest completion time. At least one working minute must precede it. Windows may extend past it to show overrun size |
| `buffer` | Optional working minutes protected before the deadline; default `0`; non-negative integer smaller than pre-deadline capacity. Breaks do not count as buffer |
| `resources` | Required non-empty array of unique available resource names. Each name represents one exclusive capacity-1 resource, such as Engineer, Simulator, or Analysis Agent |
| `tasks` | Required non-empty array of task objects. Keep ticket IDs so results can be traced to specs and evidence |

| Task field | Content and constraints |
|---|---|
| `id` | Required and unique. 1-64 characters, starting with an ASCII letter or digit; later characters may also include hyphens and underscores |
| `title` | Required single-line work name. Title, resource names, and blocked reason use 1-200 printable characters with no leading or trailing whitespace |
| `minutes` | Required positive integer. Enter remaining occupancy for pending work; retain original estimate for completed work. Include queueing, startup, switching, or handoff time in the estimate or as separate tasks |
| `resources` | Required selection of one or more plan resources without duplicates. All listed resources stay occupied during execution. If a machine runs unattended, list only the machine and schedule startup checks and result review separately |
| `after` | Optional, default `[]`; prerequisite task IDs. Work may start only after all prerequisites finish. Express real dependencies only; resource contention belongs in `resources` |
| `split` | Optional, default `false`; requires one contiguous slot. `true` allows pauses between slots, including across lunch or other resource use. The tool may split by minute and adds no context-switch time automatically |
| `due` | Optional per-task latest completion time. Defaults to the global deadline. A later `due` never extends the global deadline |
| `status` | Optional, default `todo`. `done` means completed before this run and requires all prerequisites to be `done`. `blocked` means an external dependency with unpredictable release time |
| `reason` | Required only for `blocked`: state what is missing, who can unblock it, and the next check time. After release, set back to `todo` and remove this field |

For example, when a simulation license is unavailable, add `"status":"blocked","reason":"Awaiting license; engineer rechecks at 11:00"` to T-2. T-2, T-5, and T-6 are reported unscheduled. T-3 and T-4 can still proceed. The time in `reason` is for human readers; the tool neither wakes nor predicts release.

### Three Numbers in the Sample

1. **Dependency-chain lower bound: 205 minutes.** Treat tasks as a directed acyclic graph (DAG) with arrows toward dependent tasks. Ignoring resource contention, breaks, and external waits, the longest remaining chain is T-1 -> T-2 -> T-5 -> T-6, totaling 20 + 95 + 50 + 40 minutes. External blocks still count in the unfinished-work estimate, so this bound cannot promise a completion time.
2. **Feasible schedule occupancy: 215 working minutes.** At 09:30, lock reproduction conditions. At 09:50, the simulator starts a 95-minute replay. In parallel, the analysis agent serially checks constraints for 55 minutes and compares historical logs for 50 minutes. The simulation ends at 11:25, but T-5 must await the analysis agent until 11:35. T-5 uses both the engineer and agent for 25 minutes before lunch and 25 after; T-6 starts at 13:55 and hands off at 14:35. These 215 minutes are elapsed working time excluding breaks. The sum of all task estimates is 310 minutes, a different measure.
3. **Schedule slack: 40 working minutes.** Morning 150 minutes plus afternoon 135 minutes equals 285. Reserving 30 minutes before the 15:45 deadline sets a planned cutoff of 15:15. Subtracting 215 leaves 40 ordinary minutes. The 30-minute reserve is for exception handling and is not double-counted during planning.

The tool checks dependency cycles first, then computes latest-completion positions backward from the deadline. Among tasks whose prerequisites are processed, it selects the earlier latest-completion position; ties prefer the longer remaining dependency chain, then lexicographic ID. It assigns the earliest slot available to all required resources; later tasks may fill earlier gaps. Any unscheduled prerequisite holds downstream work. This heuristic is deterministic. When infeasible, changing order or resources may yield a feasible result.

### Urgent Work Arrives at 10:45

Preserve the old plan and emitted evidence before making these changes. Rescheduling uses actual progress, not automatic checkoff from the old plan.

1. Change the morning window start to `10:45`. T-1 and T-3 are accepted, so mark them `done`. T-2 is still replaying with 40 minutes remaining; set its `minutes` to 40. No other task competes for the simulator here; after recalculation, still verify that T-2 starts at the current time.
2. Append `{"id":"T-7","title":"Urgent review","minutes":35,"resources":["Analysis Agent"],"due":"11:20"}` to `tasks`. T-4 needs one 50-minute contiguous block, so it moves to 13:30-14:20 and T-6 loses its contiguous slot. Exit code is 1.
3. Check whether T-4 can inspect logs by run batch in two parts. Set `"split":true` only if splitting loses no cross-batch information and recovery cost is included. T-4 then occupies 11:20-12:00 and 13:30-13:40. T-5 and T-6 finish planned work at 15:10, leaving 5 minutes of slack. Exit code is 0.
4. If splitting is impossible, decide whether urgent work or the original delivery takes priority, then adjust capacity or scope within authority. Preserve original acceptance criteria, displaced tasks, and impact. Commitment owners decide external commitment changes. Never lower estimates, delete acceptance steps, or mark blocked work done merely to turn the result green.

### Usage Boundaries

For multi-day work, keep the overall dependency graph at milestone level, then choose startable tasks per day. This tool does not model overnight simulations, separate calendars per resource, fixed start times, locked running tasks, random durations, or optimal scheduling. When tasks already hold resources, verify that recomputation preserves actual occupancy. If real unavailable periods cannot be expressed, use a more conservative shared window or schedule manually. Actual state governs licenses, human authorization, and release windows. "Scheduled" only means time and resource constraints pass; acceptance evidence determines completion.
