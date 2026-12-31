# sugar-architecture-ic

> **One hardware semantic model, one drawing compiler, one visual expression system, with delivery configured on demand.**
>
> Engineering design, architecture analysis, technical review, product manuals, and academic publication are distinct use cases. They share the same hardware facts, graphic components, layout algorithms, routing algorithms, and scene model.
>
> Use cases determine abstraction level, visual theme, layout constraints, and acceptance criteria. Output formats determine the final delivery medium. All drawing capabilities compose independently.
>
> **Every hardware architecture diagram should provide engineering-grade editability, design-grade semantic accuracy, and publication-grade visual quality.**

## Visual and Delivery Principles

> **Visual theme determines how graphics are designed; color mode determines how color is rendered; quality constraints determine acceptance; edit permission determines available operations; output format determines final delivery.**
>
> All configurations share one hardware semantics, one drawing engine, one scene model, and one interactive interface.
>
> Every visual theme should support editing, every architecture diagram should support print preview, and no delivery format may alter hardware design facts.

[Viewer, Academic specification, and grayscale acceptance](references/appearance.md) · [Complete reproducible example](examples/cells/unified.json)

## Design Principles

For a new drawing, run `finalize <input-path> --task <task-name>` from the project root per [asset location](SKILL.md). [Checks and delivery](references/quality.md) explains how to reuse existing category directories. The explicit out path below demonstrates compatibility mode and is for isolated test directories only.

> **Use hardware topology as the structural source of truth, user intent as the basis for abstraction, deterministic algorithms for visual expression, and executable constraints to validate delivery quality.**
>
> AI interprets design semantics, identifies architectural features, organizes information hierarchy, and recommends representation strategies. Users confirm design scope, abstraction level, and visual preferences. The drawing compiler performs instance transforms, spatial layout, network routing, graphic rendering, and consistency validation.
>
> Every visual abstraction should preserve hardware semantic integrity, accuracy, and traceability so the same hardware topology can reliably generate multilayer architecture figures for architecture analysis, microarchitecture design, engineering review, and academic publication.

**SUGAR Suite · A lightweight, Skill-driven hardware architecture drawing compiler**

The same eight-lane compute unit can compress into one block in a system overview, show every lane in a microarchitecture diagram, and expand the processing inside one lane. In every representation, eight independent data paths, shared coordinates, and instance order remain traceable.

## From Design to Figure

1. Extract modules, instances, responsibilities, and uncertainties from RTL or design notes. Build topology only after the user confirms the inventory.
2. Record the inventory in `modules.json` and the containment tree plus directed network in `topology.json`. Select drawing type and layout first, then confirm how repeated instances are represented group by group.
3. Project topology into visible nodes and networks. The layout engine computes coordinates, the router generates paths, and validators check geometry and semantics.
4. Deliver only one editable HTML by default. After fine-tuning and confirming the view, export read-only HTML, SVG, PDF, PNG, or IR from that page. Request explicit batch export only when multiple files are needed.

## One Editable Drawing, Export on Demand

```sh
node bin/hwdiagram.mjs finalize examples/cells/unified.json out/architecture.html
```

Open architecture.html, click "Edit layout", modify names, and click "Apply". After moving and routing, click "Finish editing". Confirm theme, colors, instance expansion state, and layers. To set a target width, enter print preview and click "Export" there; choose from the dropdown menu. Press Esc or click outside to close the menu.

| Action | Result |
|---|---|
| Save HTML | Standalone copy that remains editable |
| Export read-only page | Preserves the current view and viewing features but disables structural editing. The file still contains IR |
| SVG / PNG x2 | Vector or double-resolution raster of the current view without selection boxes, drag handles, or other UI elements |
| PDF | Opens the browser print dialog; choose "Save as PDF", use actual size, and disable headers and footers |
| Save IR | Recompilable design data retaining the complete network, edit history, layer visibility, and current width |

Zoom and pan affect browsing only. Export uses the full canvas. Batch processing must use the last saved IR; unsaved browser edits do not write back to the original file. Follow the delivery workflow for the confirmed view.

```sh
node bin/hwdiagram.mjs finalize design.json out/review.html --export readonly,svg,pdf,png,json,report
```

When only readonly is specified, the read-only page uses the file name from the output argument. When html and readonly are both selected, the latter uses the .readonly.html suffix.

## Six Independent Configuration Dimensions

In Hardware Architecture IR, IR means Intermediate Representation. New drawings use version 3. Modules, ports, and networks are declared once. Changing delivery format does not recompute topology.

| Dimension | Configuration | Determines |
|---|---|---|
| Drawing type | `drawing.type` | The question the figure answers, such as system boundary, microarchitecture, pipeline stage, or timing. Verify against the confirmed view |
| Layout | `layout` | Grid, hierarchy, array, bus, pipeline, reduction tree, panel, timing matrix, or free coordinates |
| Instance representation | `representation` | Per-group choice of expanded, stacked, first/last with ellipsis, array, single aggregated block, or array with local magnification |
| Visual design | `theme`, `colorMode` | Theme independent of color, grayscale, or pure black-and-white output |
| Quality constraints | `quality` | Retains semantic, topological, and geometric checks; optionally adds width, font size, stroke width, crossings, browser measurement, and grayscale preview |
| Delivery configuration | `export`, `permission` | One compilation can deliver an interactive diagram, static images, and verifiable data together |

[Unified IR configuration](references/unified.md) · [Complete four-lane compute-unit example](examples/cells/unified.json)

| Design question | Available capability |
|---|---|
| Module ownership and resource counts | Nested groups, grids, instance expansion, aggregation, stacking, first/last ellipsis |
| Which operations run in parallel | Arrays, local detail views, broadcast trunks, interface aggregation |
| How data advances per cycle | Multilane pipelines and cycle matrices; internal index 0 corresponds to T1 |
| How layers compose | Ordered balanced reduction trees preserving foreground and background operand order |
| How circuits and interfaces are expressed | Logic gates, clocks, storage, compute, AMBA, and other components with rotation and mirroring |
| Whether a figure scales to the target width | Font size, stroke width, text bounds, crossings, collisions, and grayscale preview |

The unified HTML viewer supports print preview, automatic grayscale checks, and [layer filtering](references/layers.md). Within the suite, explicitly invoke `$sugar-grill-with-docs` for iterative design interviews.

## Component Library

[76 components and pins](references/components.md) share SVG drawing code and orientation transforms. Component symbols, instance representation, and themes can be selected independently.

| Design intent | Symbol choice |
|---|---|
| Queue, temporary storage, LIFO | `fifo`, `buffer`, `stack`; use `buf` for a logic buffer gate |
| Scan lines and local windows | `line_buffer`, `window_buffer` |
| Alternating read/write, address wrap, multibank parallelism | `ping_pong_buffer`, `circular_buffer`, `multi_bank_sram` |
| Per-cycle shifting, combinational shifting | `shift_register`, `barrel_shifter`; add `reg` separately when the barrel shifter needs a registered output |

Specify symbol in modules. Fixed pins may be selected by endpoint name or by fromPin and toPin. Slot and bank counts are illustrative only. `symbol=stack` denotes LIFO storage; stacked instance display is controlled by instance representation configuration.

## Unified Compilation Flow

```mermaid
flowchart TD
    T[Confirm module inventory and topology] --> I[Hardware Architecture IR]
    I --> V[Validate semantics and project instances]
    V --> L[Layout and port placement]
    L --> R[Network routing]
    R --> S[Scene and instance mapping]
    S --> Q[Geometry and optional publication checks]
    Q --> G[SVG rendering]
    G --> H[Deliver one editable HTML by default]
    H --> A[Confirm edits and current view]
    A --> O[Read-only HTML / SVG / PDF / PNG / IR]
    G -->|Explicit batch export| J[Delivered files and check report]
    H -->|Modify and recompile| I
```

The [four-PE example](examples/cells/instances.json) displays four real instances as one group while preserving eight independent connections. Open HTML, click "Edit layout", and choose a representation under "Repeated instances". Double-click a member or instance group to switch quickly. Saving IR and Save HTML both preserve the current display choice.

## Compilation and Re-verification

Maintain modules.json, topology.json, and session.json in an independent directory for new drawings. Record each confirmation round per [decision steps](references/planning.md); use author at delivery. Rebuild unchanged output with --mode rebuild. Legacy drawings without bound confirmation records may still be validated. Built-in examples may be verified directly.

Generate coordinate-free visual.json and layout.json with module, cell, and port positions as needed, along with scene.json and report.json. The report provides geometric metrics and manual review prompts. Local expansion of branches and feedback uses a per-net relationship table.

Use `node bin/hwdiagram.mjs template mesh mesh.json --size 4` to generate reference input, then validate it. Supported templates are mesh, ring, systolic, crossbar, memory-bank, gpu, and butterfly. The first six accept sizes 2 through 8; butterfly accepts 2 or 4 lanes. Crossbar is an interface-level schematic; GPU is a compute-cluster and cache schematic. Verify template assumptions against the actual design first; never treat them as user-approved topology.

## Quick Verification

Run from the skill directory with Node.js 18+. Full export requires Playwright and Chromium. Check `node --version` first: without Node 18+, stop before analysis or compilation and do not substitute hand-authored SVG or an unverified HTML file; a labeled Mermaid/ASCII discussion sketch is not a deliverable. Without Playwright or Chromium, editable HTML, SVG, and IR remain available when no browser/raster gate is requested, but browser measurement and PDF/PNG/grayscale export are blocked. These commands re-verify existing examples.

```sh
node bin/catalog.mjs out/library
node bin/hwdiagram.mjs finalize examples/cells/unified.json out/unified.html
node bin/hwdiagram.mjs validate examples/dma/architecture.json
node bin/hwdiagram.mjs finalize examples/dma/architecture.json out/dma.html
node tests/representation.test.mjs
```

[Drawing entry](SKILL.md) · [Scope and topology](references/planning.md) · [Instance representation](references/representation.md) · [Publication acceptance](references/publication.md)

The project defaults are 8 pt minimum text and 0.5 pt minimum stroke at the target width. Actual results also require submission requirements and manual reading review. Drawing validation does not provide RTL equivalence, CDC, or STA signoff.

`$sugar-grilling` can be used alone for iterative questioning, and `$sugar-domain-modeling` can maintain glossaries and ADRs independently. Install both dependencies when using `$sugar-grill-with-docs`.

## Multi-Layout Workspace

Set workspace: true in IR v3 to use named views, runtime layout switching, Panel hierarchy collapse, independent instance display, layout editing, and full HTML save. Legacy single diagrams remain compatible with existing editing behavior. When automatic routing fails on a complex network, a fallback arrangement derived from verified paths may be confirmed. See [unified IR](references/unified.md) and [hierarchy interaction](references/hierarchy.md).
