# Digital IC Review Report

Use this template for RTL, SystemVerilog, UVM, SVA, coverage, and verification-change reviews. Keep spec compliance and implementation-standard compliance separate.

## Review basis

| Field | Value |
|---|---|
| Review type | `<change review / file review / verification review / closure review>` |
| Baseline and comparison | `<commit/branch/merge base/snapshot; diff command>` |
| Files inspected | `<paths; committed and untracked>` |
| Declared scope | `<modules, interfaces, tests, reports>` |
| Out of scope | `<paths or gates not reviewed>` |
| Requirements and contracts | `<spec/interface/ADR links>` |
| Coding rules and waivers | `<project standard, lint deck, approved waiver links>` |
| Language/tool versions | `<Verilog/SV/UVM; simulator/lint/formal/CDC/STA versions>` |
| Assumptions and blockers | `<missing files, licenses, tools, or definitions>` |

## Summary

- Overall result: `<pass / pass with findings / fail / blocked for stated scope>`.
- What was actually established: `<static findings, executed tests, formal/CDC/STA evidence>`.
- What was not established: `<gates not run or outside scope>`.
- Findings: `<counts by blocker/high/medium/low and open/resolved/waived>`.
- Highest-impact root cause or risk: `<one sentence>`.

## Findings

Order by impact. Use `file:line` when available. A finding must state the expected rule or requirement, the actual behavior, and how to verify the fix.

| ID | Severity | Status | Location | Expectation and source | Actual behavior and impact | Evidence state | Minimal fix | Acceptance check |
|---|---|---|---|---|---|---|---|---|
| RTL-001 | `<Blocker/High/Medium/Low>` | `<Open/Resolved/Waived>` | `<path:line>` | `<spec/standard/rule ID>` | `<what happens and why it matters>` | `<Reproduced/Static/Unverified/Blocked>` | `<smallest safe change>` | `<test/lint/formal check that proves closure>` |

### Finding detail template

```markdown
#### RTL-001 · <short title>

- **Severity / status:** <Blocker/High/Medium/Low> / <Open/Resolved/Waived>
- **Location:** `<path:line>`
- **Requirement or rule:** `<spec clause or RTL/UVM rule ID>`
- **Expected:** `<observable contract>`
- **Actual:** `<observed code or behavior>`
- **Impact:** `<functional, protocol, verification, or integration consequence>`
- **Evidence:** `<Static/Reproduced/Unverified/Blocked; command/log or source excerpt>`
- **Minimal fix:** `<smallest change likely to close the gap>`
- **Acceptance check:** `<specific test, assertion, lint rule, formal property, or review>`
```

## Checks and evidence

| Gate or check | Scope/config | Tool and version | Command or reference | Result and exit code | Evidence state | Log/artifact |
|---|---|---|---|---|---|---|
| Lint/syntax | `<files>` | `<tool>` | `<command>` | `<pass/fail/not run>` | `<state>` | `<path>` |
| Compile/elaboration | `<top/config>` | `<tool>` | `<command>` | `<pass/fail/not run>` | `<state>` | `<path>` |
| Simulation/UVM | `<test/seed>` | `<tool>` | `<command>` | `<pass/fail/not run>` | `<state>` | `<path>` |
| Formal | `<properties/assumptions>` | `<tool>` | `<command>` | `<proved/bounded/failed/not run>` | `<state>` | `<path>` |
| Coverage | `<database/merge>` | `<tool>` | `<command>` | `<result/not run>` | `<state>` | `<path>` |
| CDC/RDC | `<clock/reset constraints>` | `<tool>` | `<command>` | `<clean/violations/not run>` | `<state>` | `<path>` |
| Synthesis/STA | `<constraints/corners>` | `<tool>` | `<command>` | `<result/not run>` | `<state>` | `<path>` |

## Coverage of review

- Inspected modules/files and review depth: `<line-by-line / targeted / sampled>`.
- Requirement-to-check coverage and missing tests: `<table or summary>`.
- Lint/waiver coverage: `<which rules and paths were included>`.
- Explicitly not checked: `<CDC, formal, STA, synthesis, power, DFT, performance, etc.>`.
- Residual risks and recommended next checks: `<owner and concrete gate>`.

## Closure statement

This review establishes only the findings and gates recorded above. It does not by itself establish simulation, formal, CDC, lint, synthesis, STA, power, DFT, or tapeout signoff unless the corresponding evidence is present and in scope.
