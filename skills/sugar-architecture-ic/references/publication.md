# Publication Figure Workflow

Create input from confirmed hardware topology, use unified IR, and set quality.publication to true. Each view answers one question. Derive constraints under contracts independently from design material before writing layout. Mark missing parameters as assumptions; never reverse-engineer design from graphics. Preserve source files and output to a new directory.

## Modeling

- Overview: show modules, partitions (panel), notes, and nets. Collapse isomorphic instances with members while connections still reference member IDs. Save an expanded diagram separately, preserving instance order. Use equal named labels to express low-frequency cross-region control and identify driver and receiver.
- For broadcast expansion, use one trunk from a left-hand driver to right-hand receivers, with dots at branch points. Only ports receiving the same value may share a broadcast. Group independent data channels with bundle or interface and state lanes, per-lane width, and fields. Label read requests and returns with separate directions. Never mislabel repeated channels as a shared bus.
- Pipeline: assign columns by stage edge and weight; set col and span in lanes[].cells. Align data and valid markers; multi-cycle operations span multiple columns. Put local detail in a separate panel.
- Reduction: reduce pairwise in input order; input count must be a power of two. Set columns and pitch and preserve operand design order.
- Timing: align event columns and duration intervals per row. Describe pixel cycles, CDC handshakes, and validity conditions separately. Never assume asynchronous waits equal a fixed number of pixel cycles.

## Compilation and Acceptance

Run from the project root; use absolute skill paths for bin and tests, and working-file paths for inputs and constraints. Use Node.js 18+. validate needs no browser. finalize requires Node to load playwright and an available Chromium; set CHROME_PATH when needed.

```sh
node bin/hwdiagram.mjs validate design.json --contract contract.json
node bin/hwdiagram.mjs finalize design.json --task demo --contract contract.json
node tests/representation.test.mjs
```

Constraint files check specified membership, paths, labels, net widths, and order. Without constraints, never claim design completeness was verified. Geometry checks cover main-path backtracking and crossings, text and module overlap; the browser phase rechecks actual text bounds. At final width, verify font size at least 8 pt, stroke at least 0.5 pt, zero main-path crossings, and zero crossings of all kinds for strict baselines. These are project thresholds. When limits are exceeded, first split views, adjust column widths, or reroute; never shrink text to pass.

Inspect each PDF and grayscale image at actual width; confirm labels, arrows, widths, and hierarchy and record the manual verdict. pending in the report means automated checks do not replace manual acceptance. Recheck after changing width or fonts. Use standalone PDFs for submission and a combined PDF for review. After edits, save IR and rerun finalize. This workflow does not perform RTL equivalence verification or timing signoff.

## Shared Component Library

Declare symbols in modules and reference IDs from layout.panels[].blocks or pipeline cells. Use symbols from the [component library](components.md), with paper theme graphics, fonts, and ports. type may be omitted; when present it must match the component. Measure before rotation: width at least 120; fixed-pin devices at least 104 high, or 132 with one description line. Storage components are recommended at 86 high, or 104 with a description. After setting rotation and mirror, 90 and 270 swap outer width and height. Reserve 8 units above and below AMBA arrows.

In partitioned layouts, a single entry in lines serves as the description; reserve detail for local magnification. A block cannot specify both symbol and representation. Prefer repeated-instance representation in overviews and symbols in separate detail views. See [ten storage and shift components](../examples/cells/storage-paper.json).

Connections for fixed pins use `{"id":"data","from":"u_sr","fromPin":"Q","to":"u_mux","toPin":"B"}`. Pin name determines the entry edge after rotation; no offset is specified. Without pin names, match the unique correctly directed pin on the edge specified by ports (right output and left input by default). Macros without fixed pins continue to use ports and offsets. Broadcast to multiple same-type pins shares toPin. The browser checks label bounds and collisions against transformed bounding boxes.
