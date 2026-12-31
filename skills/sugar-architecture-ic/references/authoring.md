# Automatic Layout and Ports

Top-level version is required and must be 3, together with title, modules, and connections. See [unified IR](unified.md) for the six configuration dimensions. layout.columns sets the maximum modules per row, default 1. Arrange by structural hierarchy; rows use equal widths in input order and the final row fills available width. Use one row for horizontal pipelines, set columns for arrays, and one column for hierarchical storage. full: true occupies a whole row. bus automatically fills a row; for vertical interconnect, use a regular multiport module with alignPorts and left/right ports.

## Modules

Required fields are id (globally unique, starting with a letter, then letters, digits, underscores, or hyphens), type, and label. Types are compute, memory, control, interface, external, bus, and group. Optional detail holds short parameters; width and height are minimum sizes. group must nest modules and may set its own columns. Leaf modules with repeat greater than 1 expand in order; repeated groups require explicitly distinct IDs. Submodule IDs are globally visible. Group-boundary ports are independent of internal connections and do not imply an internal implementation.

## Connections

Each ports entry defines a locally unique id, side (top/bottom/left/right), and direction (in/out/io), with optional count, width (bits), protocol, and role (initiator/target). Declaration order determines port order on the same edge. A module with bus: true or alignPorts: true aligns taps along the long edge when the opposite projection falls within its boundary.

connections from and to use module.port. When repeat or count exceeds 1, indexes are zero-based, for example core[2].mem or fabric.up[2]. core[*].mem to fabric.up[*] pairs entries in expansion order; lengths must match. Each port allows one connection. Direct broadcast, multiple drivers, and internal loops are unsupported; do not invent interconnect modules. kind is data (solid single arrow), control (dashed single arrow), or interface (double arrow; both ends must be io). label may state a confirmed protocol or bit width. Use an empty array when there are no connections.

## Editing

edits is keyed by expanded module ID. dx and dy are integer offsets from the automatic position; label overrides the display name; tint selects a color by module type name without changing the actual type. Moving a group affects its subtree. Arrow keys nudge by 1 unit; Shift plus an arrow moves 8 units. Recompile after releasing a drag. Themes and adjustments are stored in downloaded copies; refreshing the original file does not restore them automatically.

## Offline Editing

Open newly compiled HTML and choose **Edit**. Empty diagrams enter editing mode by default. Search by symbol ID, English name, or the original Chinese name. Drag a component into empty canvas space or click to append below the diagram. Expand the canvas to add space to the right and bottom. Dropped modules are placed at top level; AMBA trunks span the view by default and can be resized after selection.

To connect manually, first choose data, control, or bidirectional interface, then select two circular ports in sequence. Green dots are inputs; blue dots are outputs or bidirectional. Only unconnected ports are shown. Macro modules offer a new bidirectional port on edges without free ports. Press Esc to exit. After clicking an existing connection, drag the blue dot to adjust one orthogonal waypoint; click Auto Route to clear. Conflicting or frame-crossing paths are rejected; increase spacing first.

Select a component or line and click Delete or press the Delete key. Deleting a component also removes its subtree and associated edges; Undo restores them. New empty drawings also support undo. "Save IR" in the Export menu prepares for recompilation; “Save HTML As” downloads a complete offline copy without overwriting the original.

After the first add/delete, connection, rewiring, or bus-width change, IR expands repeat and wildcards. canvas stores width and height; each module box stores x, y, w, h relative to its parent frame; connections may include absolute-coordinate via objects (x and y). Layout is then fixed: moving nodes does not automatically move waypoints. To return to fully automatic layout, remove canvas, all boxes, via, and unneeded edits together.

## Rotation and Mirroring

Modules and edits may set `"rotation": 90, "mirror": "horizontal"`. rotation is an absolute clockwise angle: 0, 90, 180, 270, or 360; 360 is preserved as a value but matches 0. mirror is none, horizontal (left-right flip), or vertical (up-down flip). Rotate first, then mirror about the parent container axes. Container orientation applies to the whole subtree. Ports are declared in their original orientation; routing uses transformed actual edges and anchors, and text avoids inversion and reversal.

In edit mode, click a component and choose angle and mirror; changes apply immediately. Automatic layout may reflow. A fixed canvas preserves its original center and shifts inward when near the top-left boundary. box w and h are unrotated local dimensions; x and y are the top-left of the rotated bounding box in parent coordinates. If an adjustment causes overlap, out-of-bounds placement, or no valid path, move neighbors first, expand space, or restore automatic routing. Orientation controls at the top of the catalog apply to previews, copied IR, and downloaded SVG.
