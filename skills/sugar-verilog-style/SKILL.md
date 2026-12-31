---
name: sugar-verilog-style
description: Use when writing, formatting, or reviewing declarations, instantiations, indentation, and sections in handwritten Verilog RTL and self-checking testbenches. Apply compatible formatting to existing SystemVerilog. For specification derivation, UVM verification planning, and coverage analysis, use sugar-digital-ic.
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# Verilog RTL and Testbench

## Before starting

Read the target project's AGENTS.md, compilation lists, language version, and neighboring modules. The user's current request and explicit project constraints take priority. Default to Verilog-2001 for new Verilog modules. Preserve existing SystemVerilog, macros, includes, packages, interfaces, and simulation frameworks. Limit changes to handwritten files within the task scope. Avoid bulk reformatting unrelated code, generated artifacts, third-party IP, and netlists.

Use [data_stage.v](assets/data_stage.v) for RTL and [tb_data_stage.v](assets/tb_data_stage.v) for stimulus and instantiation. The examples demonstrate layout and self-checking. Derive clocks, resets, widths, handshakes, hierarchy names, and pipeline latency from the target design.

## Files and sections

- Use the asterisk-bordered file header in the examples, including Filename and Description. Preserve existing license, author, and copyright information. Add author, email, date, or copyright only when known. Complex top-level modules may include an ASCII dataflow diagram showing the main paths and clock domains.
- Use project time units or the shared timescale header. For standalone .v modules, use `` `default_nettype none `` before the module and restore `` `default_nettype wire `` at the end, following any project-specific compilation-unit convention. Shared headers must preserve the caller's net type.
- Indent by four spaces per level, with no tabs or trailing whitespace. Limit lines to 120 characters. Break long expressions at operators and align continuations with the first operand. Leave one blank line between functional blocks. Mark major sections with two //==== separator lines and a concise title between them.
- Group interfaces by actual roles such as clocks and resets, data inputs and outputs, bus configuration, storage, and status. Organize internal logic by register, combinational logic, pipeline stage, and submodule responsibilities. Comments should explain timing, units, validity conditions, rounding, or boundaries.

## Declarations and connections

1. Declare one ANSI port per line. In Verilog, explicitly use input wire, output wire, output reg, or inout wire. Align direction, type, width, name, and comma columns, leaving the width field blank for scalars. By default, port names start in column 35 and commas occupy column 61. Omit the final comma. Shift the entire group right for longer widths or names. Preserve legal SystemVerilog types and modports.
2. Declare parameters, local parameters, and internal signals individually. Align widths, names, initialization equals signs, and declaration semicolons within each group. When splitting declarations, preserve signedness, integer type, packed and unpacked dimensions, attributes, and initial values for every item. For example, splitting `input integer xx, yy;` in a function or task must preserve integer type for both.
3. Use named parameter overrides and port connections, one per line, with dots and parentheses aligned and consistent indentation. Group long lists by interface. Preserve explicitly unconnected outputs and intended constant connections. Before converting positional connections, inspect the actual module declaration and macro-expanded port order, verifying each mapping. If uncertain, preserve the mapping and explain the uncertainty.
4. Place one independent statement per line. Use spaces around operators and after commas. Format fixed ranges as `[31:0]` and variable part-selects as `[32 * i +: 32]`. Align adjacent assignments of the same kind. Preserve semicolons in for headers and commas within concatenations.

## Logic and verification

- Use nonblocking assignments for new synchronous register logic and blocking assignments for combinational logic, covering all branches. Preserve reset polarity and synchronization, CDC, and RAM inference requirements.
- Divide testbenches into clock/reset, DUT, stimulus, reference model, checks, and completion sections. Avoid drive/sample races and align expected values with actual validity and latency. Check unknown values, boundaries, and reset behavior. On failure, report time, actual value, and expected value. Include timeouts and explicit PASS/FAIL outcomes. Use self-checking assertions or comparisons alongside waveform inspection.
- For formatting-only changes, preserve operation order, constant widths, public port order, instance paths, generate labels, macro branches, synthesis attributes, delays, and existing assertions. Preserve state-machine behavior, reset semantics, and timing. Report functional defects separately.
- Use the target project's existing check commands. For the [portable checker](scripts/check_style.py), substitute the actual skill directory below and pass the relevant handwritten files or source directories explicitly. Relative inputs resolve from the current project. Use py on Windows or python3 elsewhere.

```text
py "<skill-directory>/scripts/check_style.py" src/rtl verification/tb
```

The read-only script accepts multiple files or directories and recursively checks .v and .vh files. It checks relative alignment instead of fixed columns, and recognizes positional connections only for modules defined in the supplied inputs. For SystemVerilog it checks common whitespace and indentation. Review complex syntax with project tools and manual inspection. Investigate false positives without changing functionality merely to pass the script. Follow up with supported compilation, unit tests, or regression simulation. For formatting-only work, compare outputs or cycle-by-cycle samples under identical inputs when feasible. Report executed checks, unverified items, and reasons for any deviations.
