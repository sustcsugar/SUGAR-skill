# Tool and Evidence Guide

Use this reference before running project scripts or EDA tools, and when reporting what a check did or did not prove. Local project rules, approved waivers, and the project's declared signoff flow always take precedence. This guide is tool-agnostic: never require a specific simulator, linter, formal tool, CDC tool, synthesis tool, or vendor flow.

## Inspect before you run

Before invoking a project script, Makefile, CI target, or EDA command, confirm what it does:

1. **Mutates shared data** — does it delete or overwrite build outputs, coverage databases, logs, golden files, lock files, or installed tools? Prefer a dry run, a dedicated output directory, or an existing read-only target.
2. **Needs a license** — does it check out a simulator, formal, lint, synthesis, or CDC license? Note the license feature and whether the environment has it before claiming a run is possible.
3. **Reaches the network** — does it download dependencies, toolchains, IP, or data? Do not silently install tools or fetch untrusted content.
4. **Needs host resources** — check whether multi-core, memory, or long runtimes could affect other jobs.
5. **Scope and entry point** — read the script or its help first; record the exact entry point so the same check can be reproduced.

Never install a tool, change a waiver, or bypass a failing gate to make a result look clean without the user's explicit approval. If a tool or license is unavailable, continue with static analysis and mark the blocked gate instead of fabricating a pass.

## Evidence ledger for every executed check

Record enough to reproduce the result:

| Field | What to record |
|---|---|
| **Tool and version** | Tool name, version string, and any relevant patches or flow version |
| **Scope** | Files, modules, configuration, top level, and parameters or defines |
| **Command** | Exact command line or script target, including working directory |
| **Test identity** | Test name, seed, plusargs, UVM verbosity, and compile options when applicable |
| **Waivers** | Waiver file, rule IDs, and whether the run actually loaded them |
| **Exit status** | Process exit code or equivalent script result |
| **Artifacts** | Log, report, waveform, coverage database, or synthesis report path |
| **Result** | Pass, fail, or blocked, plus the one-line reason |

A result without a reproducible command and artifact is not **Reproduced** evidence.

## Evidence classes

Keep these evidence types separate. A pass in one class never substitutes for another.

| Class | What it can show | What it cannot show |
|---|---|---|
| **Lint or syntax** | Parseability, style rules, some width, sensitivity, and coding-rule violations | Functional correctness, protocol behavior, coverage, or timing |
| **Compile or elaboration** | The design and testbench build under the stated configuration and parameters | That the built design behaves correctly |
| **Simulation** | The exercised stimulus produced the checked behavior for the recorded seed and scenario | Behavior outside the exercised scenarios, proof for all inputs, or coverage closure |
| **Formal** | Properties hold or fail under stated assumptions and bounds | That assumptions reflect the real environment unless separately justified and validated |
| **Coverage** | Which scenarios and implementation structures were observed | Correctness by itself, or closure without hole disposition |
| **CDC/RDC** | Structural or functional crossing checks under the tool's setup and waiver set | That every crossing was exercised or that constraints match silicon |
| **Synthesis** | Mapping to the named target under the named constraints | Timing closure, power closure, or functional verification |
| **STA** | Timing paths under the stated modes, corners, and constraints | Functional correctness or that the constraints are complete |
| **Power or DFT** | Estimates or checks under the named flow and activity | Tapeout signoff unless the project's flow says so |

Tool output is evidence only of what was actually run. Lint warnings and simulation results are clues, not proof of correctness. Verify that the included paths, defines, parameters, waivers, and rule sets match the claim being made.

## Evidence states

Use the skill-wide states consistently:

- **Reproduced** — an executed command, test, or log shows the result.
- **Static** — the conclusion comes from reading source, configuration, or documents only.
- **Unverified** — a hypothesis that needs a check before it can be a finding or a pass.
- **Blocked** — the gate cannot be completed because data, a tool, a license, or access is missing.

State the evidence state next to each conclusion. Do not upgrade **Static** to **Reproduced** because the code looks obviously correct.

## When a tool or license is unavailable

1. Record the attempted tool, the exact error, and the missing dependency as **Blocked**.
2. Continue with static review and any available syntax or lint checks that do not need the missing resource.
3. Do not report the blocked gate as a pass, and do not omit it from the report.
4. Offer the concrete command the user can run once the tool or license is available, including the artifact path to collect.

A missing tool is a coverage gap in the evidence, not a defect in the user's code by itself.

## Optional open-source checks

Open-source checkers are useful when the project does not already fix the toolchain, but they are optional and never the only accepted evidence:

- [Verible](https://github.com/chipsalliance/verible) — optional syntax, format, and style checks for Verilog and SystemVerilog.
- [Verilator](https://verilator.org/guide/latest/warnings.html) — optional lint and simulation with a well-documented warning set.

If the project already declares a toolchain, report results for the declared toolchain first. Record which tool, version, and warnings or waivers were used when running an optional checker, and do not present its lint result as proof of functional correctness.

## Waiver hygiene

- Use only waivers the project has approved, and cite the waiver file and rule IDs in the evidence ledger.
- Do not add, widen, or silence a waiver to make a check pass without approval.
- Check that the waiver actually applied to the run; a waiver loaded for the wrong configuration is not evidence.
- An expired, unreviewed, or overly broad waiver is itself a finding.

## What static review cannot prove

Code inspection alone cannot prove:

- that simulation passes for any scenario or seed;
- that a formal property holds;
- that all CDC or reset-domain crossings are clean;
- that synthesis meets area, timing, or power targets;
- that STA closes timing across corners and modes;
- that DFT, power, or tapeout signoff requirements are met.

When a claim depends on one of these gates, say so explicitly, give the evidence state, and name the check or artifact still required.

## Evidence record template

Use the tables in [the review report template](../assets/review-report.md) and [the verification plan template](../assets/verification-plan.md) to record checks. A compact inline record looks like:

```text
Check: simulation, <test> | Tool: <name> <version> | Command: <exact command> | Seed/plusargs: <values> | Waivers: <file/rule ids> | Exit: <code> | Evidence: Reproduced | Artifact: <log path>
```