# Digital IC Verification Plan

Use this template to connect requirements and risks to observable checks. Do not mark a row complete from code inspection alone; record the evidence state and the command or review that supports it.

## Basis and scope

| Field | Value |
|---|---|
| DUT and configuration | `<top, parameters, modes>` |
| Baseline | `<commit/snapshot; spec, interface, ADR links>` |
| UVM and SystemVerilog version | `<project-declared versions>` |
| Verification scope | `<features, interfaces, error modes>` |
| Out of scope | `<explicit exclusions>` |
| Pass/fail authority | `<regression script, CI job, coverage threshold, waiver process>` |

## Environment strategy

- Topology: `<test -> env -> agent -> driver/sequencer/monitor/scoreboard/RAL>`.
- Interfaces and clocking blocks: `<sampling/driving boundary and reset behavior>`.
- Configuration and factory: `<uvm_config_db keys/types/scopes; overrides>`.
- Reference model and transaction flow: `<inputs, outputs, ordering, comparison>`.
- RAL and register behavior: `<adapter, predictor, mirror, volatile/W1C/reset semantics>`.
- Assertions and checkers: `<bind points, reset/disable conditions, formal assumptions>`.

## Requirement-to-check matrix

| ID | Requirement or risk | Stimulus/sequence | Checker/reference model | Assertion/formal property | Coverage | Regression test | Pass criterion | Evidence |
|---|---|---|---|---|---|---|---|---|
| REQ-001 | `<observable requirement>` | `<directed/random/negative>` | `<scoreboard/check/RAL>` | `<SVA id or N/A>` | `<coverpoint/cross>` | `<test and config>` | `<zero errors; exact comparison>` | `<Reproduced/Static/Unverified/Blocked>` |

## Scenario matrix

| Scenario class | Required cases | Stimulus/configuration | Expected observation | Evidence |
|---|---|---|---|---|
| Normal and smoke | `<basic legal operation>` | `<sequence>` | `<check>` | `<state>` |
| Boundary | `<minimum/maximum widths, empty/full, zero/max address>` | `<constraints>` | `<check>` | `<state>` |
| Negative and error | `<illegal request, unsupported op, injected error>` | `<sequence>` | `<response and no corruption>` | `<state>` |
| Reset during activity | `<assert reset at each meaningful phase>` | `<reset injection>` | `<recovery to defined state>` | `<state>` |
| Backpressure and stall | `<ready/busy/credit held low at each boundary>` | `<driver/sequence>` | `<no loss, duplicate, or reorder>` | `<state>` |
| Concurrency and arbitration | `<simultaneous requesters/ports>` | `<parallel sequences>` | `<ordering/fairness invariant>` | `<state>` |
| Stress and long run | `<sustained traffic, random seeds, resource pressure>` | `<regression set>` | `<no leaks/timeouts/error growth>` | `<state>` |
| Protocol and recovery | `<abort, timeout, retry, partial transfer>` | `<protocol-specific sequence>` | `<state returns to defined behavior>` | `<state>` |

## Assertions and formal targets

| Property ID | Intent | Sampling clock/reset | Trigger and non-vacuous condition | Bound/liveness rule | Used in simulation/formal | Status |
|---|---|---|---|---|---|---|
| SVA-001 | `<safety or liveness property>` | `<clock; disable iff>` | `<antecedent must occur>` | `<bound or fairness assumption>` | `<sim/formal/both>` | `<state>` |

For formal work, list every assumption and its justification. Do not claim a proof from an environment constraint that excludes the failure mode.

## Coverage closure

| Coverage item | Type | Bins/cross/condition | Goal | Current result | Hole disposition | Owner/review |
|---|---|---|---|---|---|---|
| COV-001 | `<functional/code/assertion>` | `<covergroup/point/cross/bin>` | `<target>` | `<value or Not run>` | `<missing stimulus/checker fix/exclusion/unreachable/design fix>` | `<owner>` |

- Keep functional coverage separate from code coverage and assertion coverage.
- Every exclusion needs a reason, scope, reviewer, and review date or review trigger.
- Do not use `illegal_bins` as the only checker; pair it with a real assertion, scoreboard check, or test failure.

## Regression and evidence ledger

| Run ID | Test/config | Seed | Plusargs | Tool/version | Scope | Result | Log/artifact |
|---|---|---|---|---|---|---|---|
| `<id>` | `<test>` | `<seed>` | `<args>` | `<tool and version>` | `<file list/image>` | `<pass/fail/blocked>` | `<path>` |

## Closure decision

- [ ] Every in-scope requirement has a stimulus, checker, and observable result.
- [ ] Required negative, reset, backpressure, error, concurrency, and stress cases are covered or explicitly excluded.
- [ ] Assertions are non-vacuous, have justified `disable iff`, and liveness has a bound or fairness rule.
- [ ] Scoreboards drain and report missing, extra, duplicate, or late transactions.
- [ ] Functional coverage holes have a disposition; code coverage is not presented as proof of behavior.
- [ ] Reproducible commands, seeds, tool versions, waivers, and logs are recorded.
- [ ] Unsupported or unrun gates are labeled `Unverified` or `Blocked` with the next action.
