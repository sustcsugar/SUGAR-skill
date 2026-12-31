# Hardware Architecture IR · Version 3

Structural facts derive from the confirmed `modules.json` and `topology.json`. Each [IR](../schemas/architecture.schema.json) corresponds to one `viewId`. `title`, `modules`, and `connections` are required. Place modules in `modules`; connections use real endpoints; panels and lanes reference modules by ID. Layout, display, and output settings must not override confirmed connections.

## Minimal Example

```json
{
  "version": 3,
  "title": "Read path",
  "drawing": {"type": "datapath"},
  "layout": {"type": "pipeline"},
  "modules": [
    {"id":"src","type":"memory","label":"Buffer","ports":[{"id":"Q","side":"right","direction":"out"}]},
    {"id":"dst","type":"compute","label":"Compute","ports":[{"id":"D","side":"left","direction":"in"}]}
  ],
  "connections": [{"id":"read","kind":"data","from":"src.Q","to":"dst.D","main":true}],
  "representation": {},
  "theme": "academic",
  "quality": {"publication":true,"printWidthPt":420,"maxMainPathCrossings":0},
  "export": ["html"]
}
```

## Configuration Rules

1. `drawing.type` records view intent. Values: `architecture`, `system`, `soc`, `ip`, `microarchitecture`, `datapath`, `pipeline`, `timing`, `memory`, `bus`, `interconnect`, `array`, `gpu`, `clock-reset`, `reduction`. Drawing type does not implicitly select layout.
2. `layout.type` selects `grid`, `hierarchy`, `array`, `bus`, `pipeline`, `reduction`, `panel`, `timing`, or `free`. Automatic layouts share grid computation; `hierarchy` derives levels from nested `modules`; `array` chooses columns from instance count; `bus` reserves one row for the bus; `pipeline` defaults to one row. `layout.columns` sets an explicit column count. `free` requires `canvas` and module boxes. For panels, use `width`, `height`, and `layout.panels`; each panel picks an algorithm through `layout`, and `blocks` or `lanes[].cells` reference module IDs. A single panel may place `blocks`, `stages`, `lanes`, `inputs`, or `rows` directly in `layout`. See [panel and timing parameters](publication.md).
3. `representation` maps group IDs to display settings, for example `{"cluster":{"mode":"stack"}}`. Preserve counts and members in module `repeat`, `members`, or `instanceGroups`. Select `expanded`, `stack`, `ellipsis`, `array`, `collapsed`, or `array-detail` as needed. Automatic magnification uses `target`; panel detail supplies `detail` nodes and connections. `display` stores transient editor display choices. See [instance mapping](representation.md).
4. Under [visual and delivery specifications](appearance.md), `colorMode` accepts `color`, `grayscale`, or `bw`. `theme` selects `paper`, `night`, `mono`, `academic`, `manual`, or a custom object, for example `{"bg":"#ffffff","compute":["#daeefa","#195080"]}`; unspecified colors inherit from `paper`.
5. `quality` always enforces structural, semantic, and geometric checks. `publication` enables print defaults and browser measurement; override `printWidthPt`, `minFontPt`, `minStrokePt`, `maxHeightPt`, `maxCrossings`, and `maxMainPathCrossings` individually. `browser` can request browser measurement separately. `grayscale` generates a grayscale preview for manual review; select `gray` in `export` to keep the file. `validate` runs static checks only; `finalize` runs required browser steps.
6. `export` defaults to `["html"]`; provide a non-empty list only for batch output. `html` uses the `editable` or `readonly` permission selected by `permission`; `readonly` forces a read-only copy, and selecting both uses the `.readonly.html` suffix. `svg`, `pdf`, `png`, and `gray` export images; `json`, `scene`, `visual`, `coordinates`, and `report` export `.ir.json`, `.scene.json`, `.visual.json`, `.layout.json`, and `.report.json`, respectively. CLI `--export svg,pdf` temporarily overrides the list. The output argument `out/name.html` specifies only directory and filename prefix.

## Editing and Compatibility

Use “Edit Layout → Edit IR” to adjust every dimension. On failed changes, retain the last valid drawing. Free canvas and automatic port layout support drag-in, deletion, and per-route wiring. With panels, timing, or specialized networks, make structural edits in the IR editor to prevent free-canvas conversion from losing lanes and broadcast information. After editing, save IR and rerun `finalize` to verify actual width, glyphs, and files.

The reader migrates V1 and V2 input; without an explicit export list, it also produces only editable HTML. `visibility` records Boolean switches for eight layers; hiding a layer never deletes modules or connections. Saving IR from the browser resets delivery to a single page to avoid inheriting a prior CLI batch export list. New drawings and exported IR use version 3. For an independent read-only page from a legacy drawing, use `--export html,readonly,svg` to produce interactive and read-only copies together. See the [complete example](../examples/cells/unified.json).

## Multi-Layout Workspace

Top-level `workspace: true` enables a layout workspace that stores independent named views and per-layout state on the original IR v3 model. Existing IR without this field remains compatible with the legacy editor; selecting a new layout enters the workspace. The shared model retains modules, hardware parent-child relationships, real ports, and connections; coordinates, waypoints, layout panels, display groups, collapse state, and instance representation belong to display state. Manage named views from the top view menu. Arrange Area, Arrange Layout, and Reset Layout appear only in edit mode. When space is insufficient and the current layout can expand, the status bar offers Expand Area. Edit layout through page controls, never hardware models. Save HTML As includes all views, layout states, and the current pointer; images retain the current frame. Importing parseable legacy JSON or HTML can use the original layout as the initial view.

If automatic placement or rerouting fails for a complex aggregate network, a user-confirmed coordinate transform validated through the Panel path may serve as an alternate arrangement; the page must clearly label it as an alternate. This supports readable, traceable presentation only and does not imply that arbitrary layout algorithms have been automatically routed.
