---
name: sugar-architecture-ic
description: "Draw chip hardware architecture diagrams, GPU/NPU compute arrays, SoC buses, IP internals, logic gates, flip-flops, clock cells, and datapaths from design notes, RTL hierarchy, or JSON IR. Supports publication figures, broadcast networks, interface aggregation, pipelines, reduction trees, hierarchical views, and publication-quality checks. Generates offline-editable, savable HTML that exports SVG/PNG by default. For hardware structure and interconnect diagrams, not software flowcharts or physical layouts."
---

Call the Skill tool for "sugar-assets".

# Hardware Architecture Diagram Compiler

## Asset Location

Run from the project root; use the absolute installed path for bin. By default, save modules, topology, session, constraints, and input IR together under `.sugar/work/architecture-ic/<task>/`; design files below are relative to this working directory. Use a unique short alphanumeric task name; hyphens or underscores are allowed. Choose a new task name for each delivery and pass existing project directory conventions per [checks and delivery](references/quality.md). The catalog also uses a separate artifact directory.

## Runtime Check and Fallback

Before the first CLI command, check `node --version`; Node.js 18+ is required. The offline HTML is still produced by a Node compiler, and instance analysis, confirmation recording, validation, finalization, and catalog generation all need Node. If Node is missing or older than 18, report the failed check and stop the compilation workflow: do not hand-author SVG, fabricate editable HTML, claim validation or export, or silently install a runtime. You may retain requirements and open questions, or provide a clearly labeled Mermaid/ASCII sketch for discussion only; it is not a skill deliverable. Continue after the user supplies a Node 18+ binary or explicitly authorizes installing it.

If Node is available but Playwright or Chromium is missing, the compiler can still generate editable HTML, SVG, and IR when no browser or raster gate is requested. State that browser measurement and PDF/PNG/grayscale export are unavailable, leave `browser` unchecked, and do not mark publication or browser-quality gates as passed. Request Playwright and Chromium only when those checks or exports are required.

## Required Steps for New Drawings and Structural Changes

When requirements are ambiguous, terminology conflicts, or the user requests deeper clarification, explicitly use `$sugar-grill-with-docs`; that entry coordinates the independent skills `$sugar-grilling` and `$sugar-domain-modeling`. Treat the confirmation gates below as interview rounds. For standalone installation, present a recommendation and wait for a reply at each round per planning.md. For text and connection filtering in the unified HTML page, see [layer rules](references/layers.md).

First read [module confirmation and topology](references/planning.md). In round one, present only the module inventory and request confirmation; stop immediately without explicit consent. Then record the containment tree and directed connections on disk, present drawing-type and layout candidates with recommendation rationale, analyze repeated instances, and ask group by group how to represent them. Write the drawing only after the user chooses. All views share one topology. Reuse existing explicit decisions; style-only changes require no reconfirmation.

Display clock cycles uniformly as T1, T2, T3...; the first sample is T1, and intervals are differences between cycle numbers. Internal edge, firstEdge, start, and interval indexes are zero-based. Update captions and assertions consistently across views without changing RTL signal names.

## Instance Representation and Detail Views

Use the user-facing terms "stacked instances", "first and last instances with ellipsis", "array with local magnification", "array", "single aggregated block", and "fully expanded"; write internal fields only to IR. Read [instance representation settings](references/representation.md). Apply automatic layout according to the selected strategy; verify source instances in scene.visuals and check whether details fall back to a standalone diagram. For project principles, see [README](README.md).

## Compilation Configuration

First read [unified IR](references/unified.md). New drawings use Hardware Architecture IR version 3 consistently. Enable workspace: true for interactive architecture diagrams of shared designs; multiple named views share the real topology, each layout stores its own display state, and views can be switched and saved separately in HTML. Determine drawing type, layout, instance representation, theme, quality constraints, and export list independently. Do not ask users to choose an engineering or publication mode. Recommend a combination for the purpose and allow any dimension to change. Editing and print delivery may be combined. Select theme, colorMode, permission, and export separately per [visual and delivery specification](references/appearance.md). For print figures, verify report.gray and the target width. Read-only HTML embeds design data; verify disclosure scope before sharing.

For print, multi-view decomposition, or ordered reduction, see [layout and publication checks](references/publication.md). Validate at the target width, preserve the original drawing, and state manual review status explicitly.

## Drawing and Delivery

Use Node.js 18+. Basic SVG and HTML require no installed dependencies; browser measurement plus PDF and PNG export require Playwright and Chromium. In the commands below, replace bin/hwdiagram.mjs with the absolute path under this skill directory; inputs and outputs are relative to the current working directory. Use a separate output directory per drawing and retain input IR.

Components may set orientation with rotation (clockwise 0, 90, 180, 270, 360) and mirror (none, horizontal, vertical). Rotate before mirroring; preserve logical port names and declaration order.

Before drawing a specific cell, check [components and pins](references/components.md) and set symbol only after identifying the device class. For FIFO, data buffer, stack, shift register, or barrel shifter, distinguish access order and clock boundaries per [storage and shift legends](references/components.md). Use `node bin/catalog.mjs <output-directory>` to generate a searchable offline catalog and all single-component SVGs. See [datapath](examples/cells/datapath.json) and [clock path](examples/cells/clock.json).

Compile [blank canvas](examples/cells/blank.json) when starting from an empty editable drawing. For multilevel AMBA interconnect, see the [protocol bridge example](examples/soc/amba.json); use bus type with the matching symbol and interface for aggregated bidirectional interfaces. When processing browser-saved IR, preserve canvas, box, via, and expanded instance IDs; see [editing and saving](references/authoring.md).

1. Read the current view from confirmed modules.json and topology.json. Label conceptual or source-derived content; never invent unknown widths, protocols, or counts. When connectivity is missing, first produce a clearly marked structural view and state what remains unconfirmed. Do not populate project facts from examples.
2. Read [IR and layout conventions](references/authoring.md), consulting [GPU hierarchy and arrays](examples/gpu/architecture.json), [SoC bus](examples/soc/architecture.json), and [DMA datapath](examples/dma/architecture.json) as needed. Fields are defined in [Schema](schemas/architecture.schema.json). Write UTF-8 JSON to design.json; do not hand-author SVG.
3. Generate only one editable HTML by default; omit export and permission. Run `node bin/hwdiagram.mjs finalize .sugar/work/architecture-ic/demo/design.json --task demo`. Set export or --export only for extra deliverables requested by the user or batch regression. On non-zero exit, fix the IR per [checks and delivery](references/quality.md) and rerun. Never bypass checks by deleting edges, inventing ports, changing data direction, or shrinking text.
4. Verify instance counts, connection endpoints, and directions against source material. When a browser is available, inspect the diagram at target size for labels, arrows, shared scope, and crossings. Distinguish programmatic checks, browser checks, and manual review.
5. By default, return only the editable HTML link and state unresolved information. After user fine-tuning and confirmation, export read-only pages, SVG, PDF, PNG, and IR as needed from the top "Export" menu. For CLI re-delivery, use the latest saved IR; never rebuild final files from stale unedited input. During editing, use "Save HTML As" to keep a reopenable copy and "Save IR" to retain compilable changes. If the user supplies modified IR, preserve edits and theme when recompiling.

For development verification, run all *.test.mjs under tests in this directory. Before delivering a new drawing, write session.json in stages per planning.md; recompile delivered drawings with --mode rebuild. Browser integration tests require Playwright; see checks and delivery.

## Subsystem Browsing

When the user needs a system overview with progressive expansion, list first-level partitions, responsibilities, and interfaces in the module inventory per [hierarchy interaction](references/hierarchy.md), preserving internal instance mappings. After partitions are confirmed, use nested groups and hierarchy; the top-level overview defaults to L1. Verify collapsed, partially expanded, fully expanded, and reopened states separately.
