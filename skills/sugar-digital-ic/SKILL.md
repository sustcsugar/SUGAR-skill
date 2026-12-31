---
name: sugar-digital-ic
description: "Assist digital IC design and verification for Verilog, SystemVerilog, and UVM: derive microarchitecture and verification plans, draft or review RTL and testbench code, triage failures and coverage gaps, and report evidence-backed closure risks."
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# Digital IC Design and Verification

Use this skill for digital IC work involving Verilog, SystemVerilog, assertions, and UVM testbenches: turning requirements into a design or verification plan, drafting or reviewing RTL and testbench code, triaging failures or coverage gaps, and assembling evidence for review or closure. Keep project-specific rules, interfaces, and waivers ahead of public defaults. Do not use it for architecture drawing alone, generic software review, or vendor-specific physical design.

For handwritten Verilog RTL and testbench layout, follow `$sugar-verilog-style` when installed and compatible with project rules. Otherwise use local conventions.

## Route the request

| User intent | Mode | Deliverable |
|---|---|---|
| Turn a requirement into microarchitecture, interface behavior, RTL structure, or a design brief | Design | Design brief, interface and invariants, RTL guidance or patch, open risks |
| Build a verification plan, UVM environment, sequence, scoreboard, assertion, coverage model, or regression strategy | Verify | Verification plan and verification code or tests, with runnable checks where the project supports them |
| Review RTL, SystemVerilog, UVM, SVA, coverage reports, or a change against a baseline | Review | Findings grouped by spec compliance and implementation standards, plus evidence and gaps |
| Triage a failure, close coverage, or prepare a signoff summary | Close | Reproduced evidence, root-cause classification, remaining holes, signoff boundary |

If the task is only an architecture or interconnect diagram, use `$sugar-architecture-ic`. If it is only generic software change review, use `$sugar-review`. For a confirmed requirement document, use `$sugar-spec`; for standard or vendor-source research, use `$sugar-research`.

## Establish the rules and evidence boundary

1. Read `.sugar/project.md` and the project's actual specs, ADRs, README, lint or formatter configuration, simulation scripts, CI, and waivers. Use the asset locations returned by `sugar-assets`; do not invent paths or overwrite unrelated files.
2. Apply rules in this order: confirmed project requirements and waivers, signed-off interface or architecture contracts, the project's declared coding standard, then the public baseline in [RTL and SystemVerilog review](references/rtl-sv-review.md) and [UVM and verification review](references/uvm-verification.md). General heuristics are recommendations, not hard requirements.
3. Label each conclusion with one or more evidence states: **Reproduced** (observed by an executed command, test, or log), **Static** (source or document evidence only), **Unverified** (hypothesis needing a check), or **Blocked** (missing data, tool, license, or access).
4. Ask only questions that change the result. Never invent clock domains, reset polarity, widths, protocols, latency, tool flows, signoff thresholds, or waivers. State assumptions explicitly and keep them out of confirmed requirements.

## Design mode

1. Read [the design brief template](assets/design-brief.md). Reuse it when the task needs a durable design packet; for a small question, answer directly.
2. Define the contract before the implementation: ports, widths and signedness, valid/ready or protocol rules, clock and reset behavior, ordering, latency, throughput, error and recovery behavior, CDC boundaries, and relevant DFT, power, or timing constraints.
3. State the microarchitecture and its invariants: state ownership, pipeline boundaries, arbitration, backpressure, buffer semantics, FSM transitions, illegal-state handling, and what is observable in verification. Do not claim timing, area, or power closure without synthesis or STA evidence.
4. When producing RTL, stay within the synthesizable subset unless the target is explicitly simulation-only. Follow [RTL and SystemVerilog review](references/rtl-sv-review.md): explicit widths and types, one clocked driver per variable, nonblocking assignments in sequential logic, complete combinational assignment, deliberate reset, and synthesizable FSMs. Keep assertions, testbench code, and vendor primitives separate and intentional.
5. Preserve existing module names, port order, parameter conventions, and coding style unless a change is requested. Never fabricate a protocol or vendor IP interface; if the source is AXI, APB, AHB, a PHY, or a RAM macro, read its local specification or wrapper first.
6. Return the design packet, the exact files changed or proposed, checks run, unresolved questions, and the verification hooks needed to prove the behavior. Use `$sugar-architecture-ic` when a structural diagram is part of the deliverable.

## Verify mode

1. Start from [the verification plan template](assets/verification-plan.md). Map every requirement and material risk to stimulus, a checker or reference model, assertions, coverage, regression tests, and a pass/fail criterion. Include negative cases, reset during activity, backpressure, boundary values, error injection, concurrency, and stress where relevant.
2. Inspect the project's UVM version, base classes, interface binding, clocking blocks, agents, sequences, scoreboards, and regression entry points before writing code. Reuse the existing environment instead of creating a parallel one. Follow [UVM and verification review](references/uvm-verification.md).
3. Keep functional coverage separate from code coverage. For each hole, decide whether it needs missing stimulus, a checker or cover-model fix, a justified and reviewed exclusion, an unreachable case, or a design fix. Do not waive holes merely to reach a percentage.
4. When a simulation or regression fails, capture the exact command, tool and version, seed, plusargs, log location, and failing test. Reproduce, minimize, classify the cause as specification, DUT, testbench, environment, or tool/flow, then keep a regression that would catch recurrence.
5. Use [tool and evidence guidance](references/tool-evidence.md) before running project scripts or EDA tools. Without an executed simulation, formal run, lint run, or coverage database, describe verification code as static and do not claim it passes or gives signoff.

## Review mode

1. Pin the baseline: a commit, branch, merge base, or snapshot, plus the reviewed file list and relevant untracked files. If there is no diff, review the named modules and state that it is a file review, not a change review.
2. Compare two concerns separately: compliance with the spec or interface contract, and compliance with RTL/SystemVerilog/UVM standards. Use the project's standard first, then the public baseline.
3. Read [RTL and SystemVerilog review](references/rtl-sv-review.md) for RTL, assertions, and synthesizable SystemVerilog. Read [UVM and verification review](references/uvm-verification.md) for UVM structure, phases, configuration, checking, assertions, and coverage.
4. Inspect available tool output only as evidence of what was actually run. Treat lint warnings and simulation results as clues, not proof of correctness. Check whether included paths, waivers, and rule sets match the claim.
5. Report findings in [the review report template](assets/review-report.md). Highest impact first; for each finding give severity, location as file and line where available, expectation, actual behavior, rule source, evidence state, minimal fix, and acceptance check. Group by root cause only when the evidence supports it.
6. End with coverage of the review: files or modules inspected versus in scope, checks executed and skipped, unresolved blockers, and risks that require simulation, formal, CDC, lint, synthesis, STA, or tool-specific verification. Do not claim those gates passed from code inspection alone.

## Output, records, and stop conditions

- Default to read-only delivery in chat. Use the templates only when a durable artifact is useful or requested. When recording an ISSUE or TODO, follow the confirmed `sugar-assets` location and existing format.
- A small task can end with a short answer: conclusion, evidence, unresolved items, next check. A large task should deliver a packet with scope, assumptions, findings or plan, commands and results, and residual risk.
- Stop and ask when a missing fact changes the implementation or verdict: clock or reset definition, interface or protocol, width or signedness, reset value, latency or ordering, verification threshold, or a conflict between project rules and the spec.
- Before running a script or EDA command, inspect what it does and whether it mutates shared data, needs a license, or reaches the network. Never install tools or bypass a waiver silently. If a tool or license is unavailable, continue static work and mark the blocked gate.
- If the user asks for a fix after a review, make the smallest scoped change, rerun the relevant checks, and re-review the diff. If the task needs a formal spec, ticket split, or generic software implementation loop, hand off to `$sugar-spec`, `$sugar-to-tickets`, or `$sugar-implement` rather than stretching this skill.
