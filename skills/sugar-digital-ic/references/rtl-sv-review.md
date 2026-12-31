# RTL, SystemVerilog, and SVA Review Baseline

Use this reference for synthesizable Verilog or SystemVerilog, packages, interfaces, wrappers, assertions, and RTL-facing checkers. Use [UVM and verification review](uvm-verification.md) for testbench architecture, sequences, scoreboards, RAL, coverage closure, and regression. Neither file replaces a project specification or an approved waiver.

## Scope and authority

Read the local contract before judging code. A review compares two separate concerns:

1. **Specification compliance** — does the implementation satisfy the confirmed requirement, interface, timing, reset, ordering, error, and recovery contract?
2. **Implementation-standard compliance** — does the code follow the project coding standard, synthesis/DFT constraints, lint policy, and the public baseline below?

Apply rules in this order:

1. Confirmed project requirements, interface specifications, architecture decisions, and approved waivers.
2. The project's declared coding and review standard, tool configuration, and documented exceptions.
3. IEEE and public reference baselines in this file, used for gaps and terminology.
4. Individual reviewer preference, which is never a defect by itself.

Do not cite a public guide as a hard requirement when the project has a different rule. Do not treat a style exception as a functional waiver. A waiver must identify the rule, scope, reason, owner, and review or expiry trigger when the project uses that convention.

## Evidence and severity

Label every conclusion with the evidence state defined in the skill entry:

| State | Meaning in an RTL review |
|---|---|
| **Reproduced** | An executed compile, lint, simulation, formal, CDC, or other command or a recorded log shows the behavior; include command, configuration, version, and artifact. |
| **Static** | Direct source, specification, or configuration inspection supports the conclusion; no execution proves runtime behavior. |
| **Unverified** | A plausible risk or hypothesis remains because required information or a check is missing. |
| **Blocked** | A required file, definition, tool, license, or permission is unavailable; state the missing input and next check. |

Suggested severity levels:

| Severity | Use when |
|---|---|
| **Blocker** | Data corruption, loss or duplication, deadlock, hang, protocol violation, unsafe reset/CDC boundary, illegal state escape, or a safety/security failure under legal use. |
| **High** | Functional mismatch under a legal configuration or stimulus, incorrect width/sign/ordering behavior, multiple drivers, unintended latch, vacuous checker, or a verification gap that can hide a material requirement failure. |
| **Medium** | Latent integration or verification risk, incomplete boundary/error handling, inadequate waiver or coverage evidence, or a standards issue with a plausible synthesis, tool, or maintenance cost. |
| **Low** | Local formatting, naming, or readability deviation with no demonstrated behavior or flow impact. |

Severity describes impact, not confidence. State confidence or evidence state separately.

## Source baseline

The rule IDs below identify SUGAR review questions. Cite the applicable standard or project rule separately when reporting a violation. Links are for consultation. Check the publisher’s terms before copying or redistributing any external material.

These sources are public starting points, not a substitute for the project's applicable version and license review:

- [IEEE 1364-2005](https://standards.ieee.org/ieee/1364/3947/) — Verilog hardware description language standard; use the revision required by the project, including when it preserves a legacy Verilog subset.
- [IEEE 1800-2023](https://standards.ieee.org/ieee/1800/7743/) — SystemVerilog language reference; SystemVerilog syntax, typing, procedural blocks, interfaces, assertions, and coverage semantics come from the applicable IEEE 1800 edition.
- [lowRISC Verilog Coding Style Guide](https://github.com/lowRISC/style-guides/blob/master/VerilogCodingStyle.md) — a public, concrete RTL style baseline for widths, declarations, sequential/combinational logic, naming, resets, and review comments.
- [lowRISC SystemVerilog DV Coding Style Guide](https://github.com/lowRISC/style-guides/blob/master/DVCodingStyle.md) — supplemental DV style and UVM organization guidance; it is not a substitute for IEEE 1800.2 or the project's UVM version.
- [Verible](https://github.com/chipsalliance/verible) — optional SystemVerilog parser, formatter, and style linter. Its rule deck is configurable and must not be assumed to be the project rule set.
- [Verilator warnings](https://verilator.org/guide/latest/warnings.html) — optional lint and simulation-diagnostic vocabulary. A simulator warning list is not a signoff rule deck or a proof of correctness.

If the project declares a different edition, vendor rule deck, RTL subset, DFT guideline, or compiler configuration, record that declaration and review against it first.

## Review sequence

1. Pin the baseline and list the reviewed files, generated or included files, top-level parameters, and relevant waivers. For a change review, record the exact diff or merge base.
2. Extract the contract: ports, widths, signedness, parameter ranges, handshakes, latency/ordering, clock/reset domains, protocol role, reset values, error behavior, CDC boundary, and any synthesis/DFT requirement.
3. Inspect code structure before line-level style: module boundaries, instance ownership, data/control flow, state, clock domains, resets, and interfaces.
4. Check rule groups below. For each candidate issue, decide whether it is a spec breach, implementation defect, standards deviation, waiver gap, or unverified risk.
5. Run only the project-supported checks that are in scope after inspecting their side effects. Record what actually ran; do not infer a lint, simulation, formal, CDC, or STA pass from source inspection.
6. Report findings with severity, location, expectation and rule source, actual behavior, evidence state, minimal fix, and acceptance check. End with inspected scope, checks not run, and residual risk.

## Interface and elaboration rules

| Rule | Review question and finding trigger |
|---|---|
| **RTL-IF-001** | Do every port, parameter, package import, and interface member match the confirmed interface contract in direction, width, signedness, packing, and meaning? Flag mismatched widths, reversed directions, missing ports, silent truncation, and stale wrappers. |
| **RTL-IF-002** | Are parameter defaults and legal ranges valid for all supported configurations? Check `WIDTH > 0`, `DEPTH > 0`, address/index widths, boundary constants, and generate branches. Flag parameter combinations that elaborate to zero-width vectors, out-of-range slices, or invalid counters. |
| **RTL-IF-003** | Are signals and types declared before use, with implicit nets disabled or avoided according to project rules? Flag undeclared identifiers, typo-created nets, implicit width extension, and declarations hidden behind macros when they obscure connectivity. |
| **RTL-IF-004** | Are named parameters and named ports used where required by the project style? Check that connected widths and signedness match, intentionally unconnected outputs are documented, and no positional connection silently shifts after a port change. Do not reorder a public port list merely for style. |
| **RTL-IF-005** | Are package imports, type ownership, interface modports, and direction boundaries explicit? Flag duplicate or ambiguous type names, a module using an interface member outside its modport, and code that bypasses an established protocol wrapper. |
| **RTL-IF-006** | Does the change preserve module names, parameter conventions, port order, and protocol-role semantics unless the request explicitly changes them? Flag unrelated interface churn and undocumented compatibility breaks. |

## Clock, reset, and CDC rules

| Rule | Review question and finding trigger |
|---|---|
| **RTL-CLK-001** | Can every sequential element be assigned to a declared clock domain, active edge, and phase? Flag mixed clocks in one state variable, data-dependent clocks, derived ripple clocks, and undeclared generated clocks. A module with multiple clocks needs explicit domain ownership and crossing rules. |
| **RTL-CLK-002** | Does reset style, polarity, assertion/deassertion, and reset value match the contract? Check async versus sync sensitivity, active-low/high consistency, legal reset values, control-state reset coverage, and reset interaction with handshakes. Apply reset synchronizers or recovery/removal treatment where required; do not add or remove datapath resets without a rule or justification. |
| **RTL-CLK-003** | Are CDC and RDC crossings restricted to approved synchronizers or handshake/FIFO structures? Single-bit levels normally need a recognized synchronizer chain; pulses need toggle or handshake treatment; multi-bit data needs an async FIFO or stable-data handshake; Gray pointers must change one bit at a time. Flag multi-bit parallel synchronizers, logic after a synchronizer before the next flop, and reset deassertion crossing without a defined scheme. Constraints and tool evidence remain separate from code inspection. |
| **RTL-CLK-004** | Are gated, divided, muxed, or test clocks generated by approved clock cells with glitch-free enable behavior, defined hierarchy, and scan/DFT handling? Flag RTL creates a clock from combinational logic or an uncontrolled flop unless the project explicitly permits that pattern. |
| **RTL-CLK-005** | Are clock and reset names, hierarchy prefixes, and port placement consistent with the local naming convention? Flag domain names that hide crossings or reset aliases that make polarity and ownership ambiguous. |
| **RTL-CLK-006** | Does the design depend on an unguaranteed power-up value, `initial` block, or simulation-only initialization for ASIC RTL? FPGA and ROM initialization may be legal only when the target flow explicitly supports it. |

## Sequential and pipeline rules

| Rule | Review question and finding trigger |
|---|---|
| **RTL-SEQ-001** | Are clocked state elements written with the project's preferred construct (`always_ff` where supported) and nonblocking assignments, with no mixed blocking/nonblocking assignment to the same state? Flag blocking state updates that create simulation/synthesis mismatch, accidental combinational feedback, or order-dependent behavior. |
| **RTL-SEQ-002** | Does each variable or net have exactly one driver unless a resolved multi-driver structure is explicitly intended? Flag multiple procedural drivers, a variable assigned from both `always_comb` and `always_ff`, port plus internal driver conflicts, and multiple always blocks updating the same register. |
| **RTL-SEQ-003** | Are pipeline valid, ready/stall, and data alignment maintained together? Check that valid and payload advance on the same condition, stalls do not overwrite or drop payload, bubbles do not create false valid, and reset clears or defines every valid/control bit. |
| **RTL-SEQ-004** | Are sensitivity lists and clock edges complete and consistent with the intended hardware? Flag missed reset edges, mixed edge polarity, unclocked state in a clocked process, and a synchronous-reset block written with an asynchronous sensitivity list (or vice versa). |
| **RTL-SEQ-005** | Are tri-state, `inout`, `force`/`release`, `initial`, and simulation-only constructs confined to the approved target (I/O cell, testbench, or FPGA initialization)? Internal ASIC tri-states and synthesis-ignored initialization require explicit project support. |
| **RTL-SEQ-006** | Are timing and ordering effects expressed by state, valid/ready, or explicit handshake rather than simulation delays? Flag `#` delays, `$display`/`$finish`/`$stop`-style side effects, and non-synthesizable system tasks in synthesizable RTL; compile-time functions such as `$clog2` or `$bits` are acceptable only when the target tool supports them. |

## Combinational and control rules

| Rule | Review question and finding trigger |
|---|---|
| **RTL-COM-001** | Is every combinational block complete on every path, and does it assign safe defaults before `if`/`case`? Flag incomplete branches that infer latches, variables retained across evaluations unintentionally, and outputs whose value depends on simulation order. |
| **RTL-COM-002** | Are `case`, `unique`, `priority`, and wildcard constructs deliberate? Check for a safe `default` (or an explicit, justified exhaustive proof), no reliance on `full_case`/`parallel_case` pragmas to hide mismatch, and no `casex`/`casez` wildcard that masks unknown control bits unless the encoding and X policy are documented. |
| **RTL-COM-003** | Can any combinational path form a loop, including across module boundaries or through a wrapper? Intentional feedback must be registered or explicitly waived; do not accept a loop because a simulator happens to settle. |
| **RTL-COM-004** | Are latches intentional, named, and reviewed as storage elements? Use `always_latch` or an equivalent project-approved pattern only when the latch is required; flag accidental latch inference in address decoders, bus muxes, and error handling. |
| **RTL-COM-005** | Are `if`/`else`, priority encoders, and mux defaults unambiguous for invalid and simultaneous control inputs? Check that illegal combinations are detected, masked, or converted to a defined error response according to the spec. |

## Arithmetic, FSM, memory, and interface rules

| Rule | Review question and finding trigger |
|---|---|
| **RTL-ART-001** | Are literal widths, operand widths, and result widths explicit and large enough for every legal value? Flag unsized constants that set expression width, implicit truncation, carry loss, wrap in a counter or address, and widths derived by guesswork instead of parameters. |
| **RTL-ART-002** | Is signedness deliberate at every mixed operation and comparison? In SystemVerilog, an unsigned operand can make an entire expression unsigned; flag implicit signed/unsigned mixing, incorrect sign extension, and comparisons between differently sized operands. Use explicit sizing or casts and verify the result. |
| **RTL-ART-003** | Are overflow, saturation, rounding, shift, divide, modulo, and zero-value edge cases defined? Check that the intermediate width can hold the result, shifts by the full range are defined, divide/modulo by zero is impossible or handled, and counter wrap matches the contract. |
| **RTL-ART-004** | Are dynamic array, memory, vector, and bit-select indices provably in range or guarded? Flag indices that can exceed `DEPTH-1` or `WIDTH-1`, arithmetic that can become negative when interpreted as unsigned, and X propagation into control or addressing from an out-of-range select. |
| **RTL-ART-005** | Are widths, addresses, masks, and bounds derived from parameters or named constants rather than duplicated magic numbers? Flag a change to `DEPTH` or `WIDTH` that leaves a hard-coded mask, pointer width, or loop bound stale. |
| **RTL-FSM-001** | Does every FSM have a defined reset state, legal encoding, and behavior for illegal/unreachable states? Check the enum base type and width, whether an illegal state returns to idle/error or raises an assertion, and whether one-hot assumptions are checked rather than assumed. |
| **RTL-FSM-002** | Are state transitions complete for every input combination, including error, abort, and simultaneous events? Check priority when two events arrive together, that outputs are driven from a complete state/input decode, and that combinational next-state logic has no feedback loop. |
| **RTL-FSM-003** | Can a transaction or handshake remain stuck forever? Check timeout, retry, flush, abort, and recovery paths, and whether they drain or restore every associated valid, credit, counter, and buffer pointer. A liveness claim needs a bound or fairness assumption. |
| **RTL-FSM-004** | Are multiple FSMs named and owned distinctly? Flag ambiguous state constants, one state variable updated by more than one process, and shared flags that silently couple independent machines without a defined protocol. |
| **RTL-MEM-001** | For every FIFO, buffer, or memory, do depth, pointer width, wrap behavior, and occupancy count match? Watch non-power-of-two depths, depth one, full/empty at reset, simultaneous push/pop, and pointer comparison rather than count comparison. |
| **RTL-MEM-002** | Are full, empty, overflow, underflow, and backpressure rules explicit and preserved under simultaneous access? Check whether push when full or pop when empty is rejected, ignored, or asserted, and whether an async FIFO uses Gray-coded pointers with the required synchronizer stages and constraints. |
| **RTL-MEM-003** | Does memory read/write collision behavior match the RAM macro or contract? Determine read-first, write-first, no-change, byte-enable, ECC, and bypass behavior; do not claim RAM inference from an RTL pattern without a synthesis report. |
| **RTL-MEM-004** | Is memory initialization or reset deliberate? Large memory arrays normally need an initialization scheme rather than a reset loop; flag reset loops or `initial` data that can fail in the target flow, and verify reset clears only the control state that must be reset. |
| **RTL-INT-001** | Does each handshake keep valid/payload stable under backpressure, sample on the specified edge, and transfer exactly once per acceptance? Check valid-before-ready, ready-after-valid, combinational ready paths, and whether a stalled producer can change payload. |
| **RTL-INT-002** | Does a protocol block (AXI, APB, AHB, PHY, or vendor wrapper) follow its local specification for channels, responses, IDs, bursts, ordering, and error response? Read the local specification or wrapper before flagging protocol details; do not invent protocol rules from memory. |
| **RTL-INT-003** | Are reset, abort, error, and in-flight transactions handled consistently at the boundary? Check whether a reset or error flushes every channel and returns the block to a state that accepts the next legal transaction without stale responses. |
| **RTL-INT-004** | Are byte lanes, endianness, padding, alignment, address decoding, and width conversion checked against the contract? Flag decoded addresses that overlap or miss configurations, width converters that truncate, and endianness assumptions absent from the interface specification. |
| **RTL-INT-005** | Are assertions, protocol checkers, and CDC boundaries placed where they can observe the contract rather than reaching into unrelated hierarchy? Reusable checkers should bind at the boundary or closest common ancestor and take signals as ports. |

## SystemVerilog-specific rules

| Rule | Review question and finding trigger |
|---|---|
| **RTL-SV-001** | Are RTL types four-state where unknowns and reset matter, sized, and appropriate for synthesis? Do not use `bit`, `int`, or `integer` as a casual replacement for sized `logic`; a two-state type can hide X propagation. Follow project direction for `logic`, `wire`, and nets. |
| **RTL-SV-002** | Are packed structs, unions, enums, and arrays used with an explicit bit order, width, and base type? Flag assumptions about compiler layout, signed fields inside packed structs, type casts that truncate, and unions whose active member is not tracked. |
| **RTL-SV-003** | Are enum assignments, comparisons, and casts type-safe? Flag an integer assigned directly to an enum without a checked cast, an enum encoded with an unintended width, and a `default` that hides an unknown state without a defined recovery. |
| **RTL-SV-004** | Are package variables, functions, tasks, and procedural lifetimes automatic or static as intended? Functions in packages and reusable combinational helpers are usually automatic; flag shared static state, recursion, and lifetime assumptions that differ between simulation and synthesis. |
| **RTL-SV-005** | Are interfaces and modports carrying only the intended signals and directions? Check for a bypassed modport, a testbench-only member used in synthesizable RTL, and interface parameter mismatches between producer and consumer. |
| **RTL-SV-006** | Are macros, includes, and generate constructs controlled and reproducible? Check include guards, `undef` discipline, scoped macro names, no macro that changes widths or creates hidden drivers, and stable generated hierarchy names where the project relies on them. |
| **RTL-SV-007** | Are `unique`, `priority`, `inside`, streaming, and wildcard operators used with understood tool semantics? A simulation directive is not a proof that an assertion is enabled, covered, or enforced in the target flow. |

## Assertion and formal-boundary rules

| Rule | Review question and finding trigger |
|---|---|
| **RTL-SVA-001** | Is each assertion placed at the closest reusable boundary, with internal paths passed as ports or bound at the closest common ancestor? Flag absolute hierarchical paths, checker code with hidden side effects, and testbench-only assumptions in production assertions. |
| **RTL-SVA-002** | Is the property sampled on the intended clock and reset, with `disable iff` matching the reset contract? `disable iff` can hide a real failure during reset; confirm that the disabled interval and reset behavior are intentional. |
| **RTL-SVA-003** | Is the property non-vacuous and bounded appropriately? Check that the triggering sequence can occur, `$past` or first-cycle guards are valid, liveness has a bound or explicit fairness/environment assumption, and a cover property or test demonstrates the antecedent. |
| **RTL-SVA-004** | Does a failure report useful context and fail the intended check? Inline assertions should use the project's assertion macro or severity policy; avoid side effects in action blocks and messages that do not identify the failing transaction or configuration. |
| **RTL-SVA-005** | Are `assert`, `assume`, and `cover` kept distinct? Formal assumptions must be documented, justified by the environment, and checked for over-constraint; do not add an assumption to make a failing proof pass. |
| **RTL-SVA-006** | Are X/Z checks scoped to signals that are defined after reset? Flag `$isunknown` checks before initialization, use of `===` to hide unknown control behavior, and an X check that tests only one bit of a multi-bit control/address value. |

## Style, waiver, and signoff boundaries

| Rule | Review question and finding trigger |
|---|---|
| **RTL-STY-001** | Does formatting and naming follow the project's declared standard? LowRISC provides concrete defaults such as full declarations, consistent indentation, descriptive names, explicit widths, and named connections, but local conventions and generated-code rules take precedence. |
| **RTL-STY-002** | Is every lint/compile warning fixed, proven a false positive, or covered by a scoped waiver? Flag global rule disabling, unexplained pragmas, stale waivers, and claim of a clean lint run without the actual rule deck, include set, and log. |
| **RTL-STY-003** | Are generated files, vendor primitives, and macro-generated logic marked and handled by the generation flow? Do not hand-edit generated code without updating its source, and do not review a generated artifact as if it were handwritten logic. |
| **RTL-STY-004** | Do comments describe the contract, invariants, and non-obvious reasons rather than restating syntax? Flag comments that contradict the code, stale TODO ownership, and undocumented intentional exceptions. |
| **RTL-WAI-001** | Does each waiver name the exact rule and scope, explain the risk, and identify approval/review? A missing tool, unsupported construct, or legacy warning is not automatically a waiver. |
| **RTL-PPA-001** | Are timing, area, power, throughput, or frequency claims backed by the appropriate synthesis, STA, power, or performance evidence and constraints? RTL style inspection cannot establish timing or physical closure. |
| **RTL-PPA-002** | Are DFT, scan, clock-gating, reset, and test-mode requirements explicit in the design and constraints? Do not infer scan readiness, glitch-free clock gating, or test coverage from synthesizable code alone. |
| **RTL-PPA-003** | Is any claimed FPGA/ASIC mapping, BRAM/DSP inference, or resource result tied to a named synthesis tool, version, target, constraints, and report? Tool-specific inference is a flow result, not a universal Verilog rule. |

## Minimum review checklist

- [ ] Baseline, file list, parameters, and waivers are recorded.
- [ ] Every changed port and interface matches the contract and is checked at the boundary.
- [ ] Clock domains, resets, CDC/RDC crossings, and clock-gating boundaries are explicit.
- [ ] Sequential logic has one driver, deliberate assignments, valid/ready alignment, and intentional reset behavior.
- [ ] Combinational logic is complete, non-looping, latch-free unless intended, and safe for invalid inputs.
- [ ] Widths, signs, constants, overflow, indexing, and arithmetic edge cases are checked.
- [ ] FSMs, buffers, FIFOs, memories, protocols, and error/recovery paths are checked against their contracts.
- [ ] Assertions are non-vacuous, correctly sampled, and do not rely on disabled or unchecked environment conditions.
- [ ] Lint, compile, simulation, formal, CDC, synthesis, and STA claims are separated and each has the required evidence.
- [ ] Findings have severity, rule/spec source, evidence state, minimal fix, and acceptance check; residual risk is stated.
