# Subsystem Browsing

See the [compilable example](../examples/soc/hierarchy.json). Add `"hierarchy":{"initialDepth":1,"expanded":{"front":true}}` to an IR v3 automatically laid-out port diagram. The root is L0; L1 shows first-level partitions. expanded overrides depth by stable group ID. Omitting hierarchy preserves existing behavior. Nested group.modules may contain different types and repeated instances. Functional grouping preserves original leaf IDs and RTL mappings; connections still point to real ports. Each instance belongs to exactly one group.

Double-click a partition or click the top-right icon to toggle it; child-branch state is retained. The toolbar "Hierarchy" control can search partitions, locate them, switch depth, or restore the initial open state. Batch depth changes clear per-branch overrides. Repeated instances use the existing "Instances" control. Edit mode provides undo and redo. Read-only pages allow view switching.

Automatic layout recomputes the complete diagram from the visible tree; a fixed canvas preserves existing boxes. Internal connections are hidden, cross-boundary ports project to collapsed partitions, and every connection is retained without bus merging. On conflict, keep the last valid view. When partitions are collapsed, edit IR to change topology; avoid freezing hidden nodes into an incomplete canvas. Panel functional groups may also participate in hierarchy interaction. Use layout.groups for display groups; real hardware groups still come from nested modules. Panel regions reference real leaf nodes. Collapse preserves net endpoints and internal positions; if a complex network fails due to space or routing conflicts, keep the previous valid diagram.

Choose "Save IR" or "Save HTML As" from the Export menu to retain hierarchy state. HTML contains hidden design data. Before external sharing, inspect labels and metadata in static SVG, PNG, or printed PDF.

## Multi-Layout Workspace

Set workspace: true at the top level of newly drawn shared-design diagrams. Navigation provides a view-management dropdown, layout selector, and independent hierarchy and instance controls. Tidy regions, Tidy layout, and Reset layout live in the edit toolbar; Expand region appears only when the current layout lacks space. Each layout independently stores positions, routes, collapse state, instance representation, and display groups; switching or undoing never modifies real networks. Panel cross-boundary networks reroute; full HTML preserves visible and hidden design, while SVG/PNG/PDF reflects the visible view at export.
