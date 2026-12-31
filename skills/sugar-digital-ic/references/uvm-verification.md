# UVM and Verification Review Baseline

Use this reference for UVM environments, SystemVerilog testbenches, sequences, drivers, monitors, scoreboards, RAL, assertions, functional coverage, and regression closure. For synthesizable RTL and SVA coding rules, use [RTL and SystemVerilog review](rtl-sv-review.md). Local project rules and approved waivers always take precedence.

## Scope and authority

Review verification code in two layers:

1. **Behavioral coverage of the contract** — does the environment generate the required stimulus, observe the right events, check the expected behavior, and make failures visible?
2. **Verification-code quality** — is the environment reusable, deterministic, race-free, diagnosable, and consistent with the project's UVM and coding standard?

Apply rules in this order:

1. Confirmed requirements, interface contracts, verification plan, and approved exclusions or waivers.
2. The project's declared UVM version, base classes, package layout, simulator policy, and coding standard.
3. IEEE 1800.2, IEEE 1800, and the public baselines below for gaps and terminology.
4. Reviewer preference, which is not a defect by itself.

Do not require a specific vendor simulator, UVM release, sequence library, or coverage tool. Record the actual UVM and simulator version, because phase, factory, configuration, and coverage behavior can differ across releases.

## Evidence and severity

Use the skill-wide evidence states: **Reproduced** (executed command or log), **Static** (source/configuration inspection), **Unverified** (hypothesis), and **Blocked** (missing data/tool/license/access).

| Severity | Use when |
|---|---|
| **Blocker** | A false pass, silent checker bypass, lost/duplicated accepted transaction, deadlock or hang, or a verification gap that can hide a requirement failure in the declared scope. |
| **High** | Stimulus cannot reach a required scenario, monitor samples the wrong event, scoreboard misses reordering/duplicates/missing items, reset/backpressure corrupts checking, or coverage is credited without a valid sample. |
| **Medium** | Fragile configuration, unclear ownership, weak diagnostics, non-reproducible seed/plusarg flow, or a standards deviation that risks reuse and maintenance. |
| **Low** | Local naming, formatting, organization, or documentation deviation without demonstrated verification impact. |

Do not award a pass because a test printed no error if the checker could not observe the interface, the scoreboard never drained, or the regression script ignored simulator exit status.

## Source baseline

The rule IDs below identify SUGAR review questions. Cite the applicable standard or project rule separately when reporting a violation. Links are for consultation. Check the publisher’s terms before copying or redistributing any external material.

- [IEEE 1800.2-2020](https://standards.ieee.org/ieee/1800.2/7512/) — Universal Verification Methodology class library standard; use the UVM version declared by the project and record any compatibility mapping.
- [IEEE 1800-2023](https://standards.ieee.org/ieee/1800/7743/) — SystemVerilog language baseline for classes, random constraints, interfaces, clocking blocks, assertions, and functional coverage.
- [lowRISC SystemVerilog DV Coding Style Guide](https://github.com/lowRISC/style-guides/blob/master/DVCodingStyle.md) — public DV/UVM style baseline for component roles, class files, factory/config usage, sequences, objections, RAL, assertions, and functional coverage.
- [Accellera UVM User Guide 1.2](https://www.accellera.org/images/downloads/standards/uvm/uvm_users_guide_1.2.pdf) — supplemental conceptual guide when the project uses UVM 1.2-era conventions; it is not a newer standard than the project's declared UVM release.
- [Verible](https://github.com/chipsalliance/verible) — optional syntax/format/style tooling, not a UVM semantic checker.

The public guides illustrate one consistent style, not the only legal UVM implementation. For example, lowRISC recommends one class per file and specific naming; follow the project's convention when it differs.

## Environment architecture and configuration

| Rule | Review question and finding trigger |
|---|---|
| **UVM-ARCH-001** | Does every component have one clear role: test orchestrates, environment composes, agent groups one interface, driver drives, monitor observes, sequencer arbitrates, scoreboard checks, coverage subscriber samples, and RAL models registers? Flag a driver that checks DUT outputs, a monitor that drives, or a test that reaches simultaneously into multiple agents without an explicit virtual-sequence contract. |
| **UVM-ARCH-002** | Are class/package boundaries, imports, parameterization, and compile order explicit and acyclic? Flag package loops, duplicate class definitions, wildcard imports that create type collisions, and verification dependencies on an unrelated test or top-level module. |
| **UVM-CFG-001** | Is configuration set and retrieved with the intended `uvm_config_db` type, field name, and scope? Check the return value of `get`, avoid wildcard scope matches that configure the wrong instance, and distinguish configuration objects from virtual interfaces. A failed `get` must fail the build or report an actionable error. |
| **UVM-FACT-001** | Are objects created through the factory (`type_id::create` or the project's equivalent) with stable instance names and intentional overrides? Flag direct `new` where an override is expected, mismatched create names, unregistered components, and overrides whose scope or type cannot match. |
| **UVM-PHASE-001** | Are construction, connection, run, extraction, checking, and reporting separated correctly? Build phase creates children, connect phase binds ports/interfaces/analysis exports, run phase consumes time, and check/report phases do not depend on hidden ordering. Flag hierarchy access before it exists and time-consuming work in build/connect. |
| **UVM-ENV-001** | Are virtual sequencers, virtual interfaces, config objects, and analysis ports connected explicitly at the environment boundary? Flag a null handle path, handshake without a corresponding connection, and hidden global state used as an alternative to configuration. |
| **UVM-OBJ-001** | Does every objection have a matching drop on every path, including exceptions, aborts, timeouts, and reset? A component must not leave an objection raised after its work is complete, and end-of-test must wait for in-flight monitors/scoreboard drain according to the project strategy. |
| **UVM-OBJ-002** | Is end-of-test controlled by simulation progress rather than a fragile fixed delay? Flag `#delay` or a hard-coded test timeout used to hide missing objections, and verify that a hanging sequence or drain timeout fails the test. |

## Sequence and stimulus

| Rule | Review question and finding trigger |
|---|---|
| **UVM-SEQ-001** | Does every sequence complete the item handshake contract (`start_item`/`finish_item`, or the project's equivalent) before reading a response or moving to the next item? Flag a missing `finish_item`, a response read before the item is accepted, or an item driven outside the sequencer arbitration path. |
| **UVM-SEQ-002** | Is the return value of `randomize()` checked for every constrained stimulus object? Flag an ignored false return that would send a stale or unconstrained item, and check that constraints are enabled deliberately with `constraint_mode` and restored afterwards. |
| **UVM-SEQ-003** | Is stimulus determinism controlled? Check how the seed and sequence randomization are passed, whether a test relies on unseeded `$urandom`, and whether a failing test can be reproduced from the recorded seed and plusargs. |
| **UVM-SEQ-004** | Does arbitration match the declared intent when several sequences run concurrently? Check the sequencer arbitration mode, priority/lock/grab usage, and whether starvation or blocking of a higher-priority sequence is possible; a default arbitration that contradicts the test intent is a finding. |
| **UVM-SEQ-005** | Do reset, abort, and cancel stop and discard in-flight stimulus cleanly? Flag a sequence that keeps driving after reset, a driver queue that is not flushed, or a response queue that leaks stale items across reset. |
| **UVM-SEQ-006** | Are virtual sequences synchronized on explicit events, barriers, or sequencer state rather than `#delay` or hierarchy paths? Flag a virtual sequence that pokes another agent's internals through `p_sequencer` or relies on scheduler ordering. |
| **UVM-SEQ-007** | Does the sequence have a bounded completion path? A stimulus that can block forever must be paired with a timeout, watchdog, or objection strategy that fails the test rather than hanging the regression. |
| **UVM-SEQ-008** | Are negative, boundary, error-injection, and backpressure sequences present for the declared requirements? A verification plan that claims a scenario but has no sequence, factory override, or test that can produce it is a coverage gap, not a style issue. |

## Driver

| Rule | Review question and finding trigger |
|---|---|
| **UVM-DRV-001** | Does the driver only translate sequence items into pin-level protocol activity? Flag a driver that checks DUT outputs, computes expected values, or owns functional coverage; those belong in a monitor, checker, scoreboard, or subscriber. |
| **UVM-DRV-002** | Does the driver respect the interface clocking block and its sampling/driving skew? Import the interface through the virtual interface, drive through the clocking block or the project's declared convention, and flag blocking assignments in clocked processes and mixed blocking/nonblocking drivers on the same signal. |
| **UVM-DRV-003** | Are reset driven and released deterministically, with the DUT and the driver agreeing on polarity, duration, and synchronous versus asynchronous behavior? Flag a driver that relies on initial-block ordering, releases reset mid-transaction, or leaves the bus undriven during reset. |
| **UVM-DRV-004** | Does the driver handle valid/ready, backpressure, and protocol wait states correctly when the DUT is not ready? Flag a driver that assumes the DUT always accepts immediately, violates stability requirements while valid is asserted, or drops a beat under backpressure. |
| **UVM-DRV-005** | Is completion or response timing consistent with the item contract? Check when `item_done` is called, whether responses are captured before `item_done`, whether pipelined or out-of-order responses are matched to the right request ID, and whether late responses are detected. |
| **UVM-DRV-006** | Does the driver drive every output it owns to a defined idle value on every clock, including after reset and between items? Flag undriven signals, X/Z propagation from an uninitialized virtual interface, and idle values that differ from the protocol specification. |
| **UVM-DRV-007** | Can the driver detect and report protocol violations on its own side with an actionable message rather than continuing silently? A driver must not silently repair a malformed stimulus item. |

## Monitor

| Rule | Review question and finding trigger |
|---|---|
| **UVM-MON-001** | Is the monitor purely passive: it observes pins and publishes transactions without driving or mutating DUT state? Flag any assignment to DUT signals or reliance on driver internals. |
| **UVM-MON-002** | Does the monitor sample at the correct clock edge and clocking-block skew, and reconstruct transactions from observed protocol events rather than from driver internals or sequence items? Flag sampling on the wrong edge or before the clocking block has settled. |
| **UVM-MON-003** | Does the monitor handle bursts, back-to-back transfers, wait states, and partial or aborted transactions correctly? Flag a monitor that only emits when a full packet arrives and therefore loses incomplete, error, or reset-truncated transactions. |
| **UVM-MON-004** | Is every published transaction an independent object (clone or new object) rather than a handle to state that will be overwritten next cycle? Flag analysis-port writes of a reused item handle that produce aliasing in subscribers. |
| **UVM-MON-005** | Does the monitor report malformed, unexpected, or protocol-violating traffic, and does it emit an end-of-test marker or completion event for the scoreboard to drain? A monitor that silently drops traffic hides lost or unexpected transactions. |
| **UVM-MON-006** | Is there a race between driver and monitor on the same interface? Define who samples and who drives, use clocking blocks and analysis ports, and flag any shared variable between driver and monitor that lacks an explicit contract. |
| **UVM-MON-007** | Does the monitor reset its transaction-assembly state on reset, and does it distinguish a reset-truncated transaction from a completed one? |

## Scoreboard and reference model

| Rule | Review question and finding trigger |
|---|---|
| **UVM-SB-001** | Is the reference model independent of the DUT implementation? Flag a model that calls DUT functions, mirrors RTL state, or derives expected values from the observed output; expected values must come from the specification or an independently written model. |
| **UVM-SB-002** | Does the scoreboard check ordering according to the contract: in-order, out-of-order with ID/tag matching, or per-stream? Flag a scoreboard that ignores tags, compares only a subset of contract-relevant fields (data, address, ID, size, burst, response, error, parity), or cannot detect duplicates and missing items. |
| **UVM-SB-003** | Are unexpected, extra, late, and undrained transactions all failures? Flag a scoreboard that only compares matching pairs, never checks its queues at end of test, or passes when queues are non-empty. |
| **UVM-SB-004** | Does the scoreboard implement an end-of-test drain with a bounded timeout, triggered by the environment rather than a fixed delay? A missing drain is a false-pass risk. |
| **UVM-SB-005** | Does reset flush or preserve scoreboard state according to the specification, and does the checkpoint survive reset without leaking expected items? |
| **UVM-SB-006** | Are concurrent streams, channels, or virtual channels isolated with per-stream queues and IDs so one stream's traffic cannot satisfy another stream's expectation? |
| **UVM-SB-007** | Are mismatch messages actionable: expected versus actual, transaction ID, time, and the requirement or rule being checked? A bare `uvm_error("MISMATCH")` without the payload is a diagnosability finding. |
| **UVM-SB-008** | Does an unexpected or mismatched transaction actually fail the test through the UVM report severity and the test's pass criterion, rather than being logged and ignored? |

## Register abstraction layer (RAL)

| Rule | Review question and finding trigger |
|---|---|
| **UVM-RAL-001** | Is the register model generated from, or checked against, the authoritative register specification: addresses, widths, reset values, access policies, volatility, byte enables, and RO/WO/RW/W1C/W1S/W1T/RC semantics? Flag hand-edited generated files that will drift on regeneration. |
| **UVM-RAL-002** | Does the adapter only translate between `uvm_reg_bus_op` and the bus sequence item (`reg2bus`/`bus2reg`), without modeling register semantics, prediction, or checking? Flag an adapter that hard-codes addresses or applies side effects. |
| **UVM-RAL-003** | Are the predictor and mirror configuration correct: explicit versus implicit prediction, `set_auto_predict`, bus-agent connection, and mirror update only after a completed bus transaction? Flag a mirror updated before the bus accepts the operation or never updated for backdoor accesses. |
| **UVM-RAL-004** | Are frontdoor and backdoor accesses used deliberately and consistently with the verification plan? Backdoor access must not mask a bus-path failure; check that paths are valid and that a backdoor write updates or invalidates the mirror. |
| **UVM-RAL-005** | Are volatile, write-only, read-clear, and self-clearing fields modeled as such rather than as plain RW? Flag a model that compares a volatile or W1C field against a stale mirrored value, causing false mismatches or missed real ones. |
| **UVM-RAL-006** | Do register tests check reset values, access rights, aliasing, and reserved-field behavior against the specification, not merely write and read back the same model? |

## Functional and code coverage

| Rule | Review question and finding trigger |
|---|---|
| **UVM-COV-001** | Are functional coverage and code coverage kept as separate evidence? Functional coverage measures whether the verified scenarios were exercised; code coverage measures which implementation was exercised; neither alone proves correctness. |
| **UVM-COV-002** | Is every coverpoint and cross bin defined with an intentional sampling event, and are `illegal_bins`/`ignore_bins` justified? Flag `illegal_bins` used as the only checker, bins that can never be hit, and wide crosses that explode or dilute coverage. |
| **UVM-COV-003** | Does the covergroup sample the same transaction or event the checker observes, with the intended clocking/event boundary? Flag sampling in the driver before acceptance or sampling a predicted value instead of an observed one. |
| **UVM-COV-004** | Is every exclusion recorded with scope, rationale, owner, reviewer, and review or expiry condition, and applied to the intended database? An unexplained or expired exclusion is a finding. |
| **UVM-COV-005** | For each coverage hole, is the disposition explicit: missing stimulus, checker or cover-model defect, justified exclusion, unreachable code, or design defect? Flag a hole closed only by reaching a percentage target or by deleting the bin. |
| **UVM-COV-006** | Is coverage merged and reported for the intended test set and seed policy, with the merge script and database path recorded? A coverage report from a different build, seed set, or scope than the claim is not evidence. |
| **UVM-COV-007** | Are requirements traced to coverage items and assertions, and are uncovered requirements reported as gaps? A coverage percentage without a requirement trace is not closure evidence. |

## Assertions and checkers

| Rule | Review question and finding trigger |
|---|---|
| **UVM-SVA-001** | Is every assertion bound to the intended interface, module, or instance (using `bind` or the project's checker convention) so it actually executes on the ports it claims to observe? Flag an unbound checker or one bound to the wrong hierarchy. |
| **UVM-SVA-002** | Do assertions use `disable iff` for reset correctly (asynchronous versus synchronous), and use the right sampling clock and event for the protocol? |
| **UVM-SVA-003** | Are antecedents non-vacuous: the checker proves the trigger condition can occur (for example with a cover property), and fail messages identify the signal, time, and requirement? A vacuously passing assertion is not evidence. |
| **UVM-SVA-004** | Are liveness and eventual-response properties bounded, or paired with a fairness assumption that is itself checked? Unbounded `s_eventually` without fairness can pass or fail for environmental reasons. |
| **UVM-SVA-005** | Does an assertion failure actually fail the test (for example through `uvm_error`/`$error` and the simulator error policy), rather than only printing a message? Check the action block and the regression pass criterion. |
| **UVM-SVA-006** | For formal verification, is every assumption justified as an environment constraint and covered by a proof that it is satisfiable (not over-constraining)? Flag assumptions used to make properties pass without evidence they reflect the specification. |
| **UVM-SVA-007** | Are assertions and checkers reviewed against the specification rather than only against the RTL, so a wrong implementation cannot define its own pass condition? |

## Regression and reproducibility

| Rule | Review question and finding trigger |
|---|---|
| **UVM-REG-001** | Does the regression record test name, tool and version, UVM version, seed, plusargs, UVM verbosity, compile options, and log path for every run? A result without a reproducible command is unverified. |
| **UVM-REG-002** | Does the regression script check the simulator exit status and scan for error signatures (`UVM_ERROR`, `UVM_FATAL`, assertion failure), rather than trusting only one of them? Flag a script that reports pass when the simulator returned non-zero or when counted errors were ignored. |
| **UVM-REG-003** | Does each test have a bounded timeout, and does a timeout fail the test with diagnostics rather than being reported as pass or hanging the job? |
| **UVM-REG-004** | Are fixed seeds used deliberately to reproduce failures and random seeds used for exploration, with both recorded? Flag a claim of randomness that never varies the seed, or a failure that cannot be replayed. |
| **UVM-REG-005** | Are the regression baseline and test list versioned so results can be compared across runs, and are new tests added to the list? |
| **UVM-REG-006** | Is the pass/fail result collected from the actual test artifacts (logs, report, coverage database) rather than a summary file or CI status that can be stale? |

## Minimum review checklist

- [ ] Baseline, UVM/simulator versions, file list, tests, and waivers are recorded.
- [ ] Component roles are separated: test orchestrates, environment composes, agent groups one interface, driver drives, monitor observes, scoreboard checks, coverage samples, RAL models registers.
- [ ] Configuration is type-safe and scoped; factory overrides are intentional; objections are balanced on all paths including reset and abort.
- [ ] Sequences check `randomize()` results, complete handshakes, resynchronize on explicit events, and have bounded completion.
- [ ] Driver respects clocking blocks, reset, valid/ready, backpressure, response timing, and drives defined idle values.
- [ ] Monitor is passive, samples at the correct boundary, clones transactions, handles bursts and aborted traffic, and reports protocol violations.
- [ ] Scoreboard has an independent reference model, checks full contract fields and ordering, fails on unexpected/missing/late transactions, and drains at end of test.
- [ ] RAL matches the register spec, adapter only translates, prediction/mirror is correct, and volatile/W1C/W1S fields are modeled.
- [ ] Functional coverage is separate from code coverage, samples observed transactions, has justified bins and exclusions, and every hole has a disposition.
- [ ] Assertions are bound, sampled correctly, non-vacuous, and failures fail the test; formal assumptions are justified and validated.
- [ ] Regression records seed, plusargs, versions, and logs; checks exit status and error signatures; enforces timeouts; and results are reproducible.
- [ ] Findings have severity, rule/spec source, evidence state, minimal fix, and acceptance check; residual risk is stated.