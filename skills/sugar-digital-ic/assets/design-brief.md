# Digital IC Design Brief

Use this template when a design request needs a durable, reviewable packet. Keep confirmed facts separate from assumptions. Replace every placeholder or write `Not provided`; never fill an unknown from guesswork.

## Scope and inputs

| Field | Value |
|---|---|
| Design or change | `<module/block and purpose>` |
| Requested outcome | `<RTL, review, plan, fix, or signoff support>` |
| Source baseline | `<commit/branch/snapshot; spec and ADR links>` |
| Language and standard | `<Verilog/SV edition; project coding standard>` |
| Target flow | `<simulation/synthesis/FPGA/ASIC/formal; tool constraints if confirmed>` |
| In scope | `<modules, interfaces, configurations>` |
| Out of scope | `<explicit exclusions>` |

## Requirements and acceptance

| ID | Requirement or invariant | Observable acceptance | Source | Status |
|---|---|---|---|---|
| REQ-001 | `<what must be true>` | `<stimulus/check/result>` | `<spec section>` | `<Confirmed/Assumed/Open>` |

## Interface contract

Define behavior for every top-level and changed interface. Record direction, width, signedness, clock domain, reset domain, valid/ready semantics, ordering, latency, throughput, error response, and recovery. For a named protocol, link the local protocol specification or wrapper contract instead of restating it from memory.

| Signal/group | Direction | Width/type | Domain | Contract |
|---|---|---|---|---|
| `<name>` | `<in/out/inout>` | `<width, signedness>` | `<clock/reset>` | `<sampling, handshake, latency, value>` |

## Clock, reset, and CDC

| Domain | Source and frequency | Reset style/polarity/deassertion | Synchronizers or crossing rules | Constraints or waiver |
|---|---|---|---|---|
| `<clk_a>` | `<source; frequency if known>` | `<async/sync; active level; reset value>` | `<single-bit, Gray, async FIFO, none>` | `<link>` |

- Clock gating, clock muxing, generated clocks, and scan/test clocks: `<confirmed rule or open question>`.
- CDC/RDC assumptions requiring tool or formal evidence: `<list>`.

## Microarchitecture and invariants

- State ownership and update rules: `<what owns each state element>`.
- Pipeline boundaries, stall/backpressure, and valid alignment: `<rules>`.
- Arbitration, ordering, fairness, and timeout: `<rules>`.
- Buffer, FIFO, memory, pointer, full/empty, simultaneous access, and RAM inference semantics: `<rules>`.
- FSM encoding, reset state, illegal-state recovery, abort, and error states: `<rules>`.
- Arithmetic widths, overflow, saturation, rounding, sign extension, and divide-by-zero behavior: `<rules>`.
- Structural or resource constraints: `<instances, interfaces, memory macros, DFT or power intent>`.

## Verification hooks

| Requirement/risk | Stimulus or sequence | Checker/reference model | Assertion/formal property | Coverage | Regression test |
|---|---|---|---|---|---|
| `<REQ-001>` | `<directed/random>` | `<scoreboard/RAL/check>` | `<SVA id>` | `<coverpoint/cross>` | `<test name>` |

List required negative, reset-during-activity, backpressure, error-injection, concurrency, and stress cases. State which checks are simulation, formal, lint, CDC, synthesis, or STA evidence.

## Risks and open questions

| ID | Question or risk | Why it changes the result | Owner/needed decision | Status |
|---|---|---|---|---|
| RISK-001 | `<question>` | `<impact on RTL or verification>` | `<decision needed>` | `<Open/Blocked>` |

## Changes and execution evidence

| File or artifact | Change | Verification command/result | Evidence state |
|---|---|---|---|
| `<path>` | `<summary>` | `<command, exit code, log>` | `<Static/Reproduced/Unverified/Blocked>` |

### Handoff

- Exact files changed or proposed: `<list>`.
- Checks run and scope: `<lint/compile/sim/formal/CDC/STA; tool/version>`.
- Checks not run and why: `<reason>`.
- Residual risk before implementation or signoff: `<list>`.
