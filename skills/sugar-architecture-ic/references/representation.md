# Repeated Instances and Local Magnification

First confirm the module inventory, views, and display mode for each instance group. Both input formats share the same instance projection, membership checks, and scene mapping. User-facing names appear in the table below; internal modes remain for reading and writing legacy drawings and IR. The library `stack` symbol denotes LIFO storage and is unrelated to repeated instances.

| User choice | Internal mode | Reading |
|---|---|---|
| Stacked instances | stack | Front block shows the count; offset outlines appear behind it without a frame. |
| First/last instances with ellipsis | ellipsis or ends | The ellipsis retains all intermediate instance IDs; at least three members are required. |
| Array with local detail | array-detail | Highlight the target and draw a corresponding detail view. |
| Fully expanded | expanded or all | Automatic layout draws each real module; panel layout lists instances cell by cell within the group. |
| Single collapsed block | collapsed | One block displays the actual count. |
| Array | array | Fill a grid from the ordered member list. |

## Automatic Layout and Editing

The [four-PE example](../examples/cells/instances.json) uses a top-level `instanceGroups` array to reference already-defined sibling leaf nodes of the same type while retaining original coordinates, independent ports, and paths. Alternatively, declare homogeneous instances on one module with `repeat` or `members`; the options are mutually exclusive. `repeat` creates stable IDs such as `pe[0]`; `members` uses the supplied IDs. The default representation is expanded. Distinct instance groups cannot share members.

```json
{"id":"pe","type":"compute","label":"PE","repeat":4,"representation":{"mode":"stack"}}
```

Enter “Edit Layout.” Select an instance group in the left pane or check existing modules to group them. Double-click to toggle expansion and collapse. With array-plus-detail selected, specify a real member; its magnified view appears below the canvas. IR uses `target` to specify the initial magnified member. After expansion, edit physical ports and waypoints or delete individual instances. Dragging a collapsed group moves its real members together; internal connections are only hidden, and independent external connections reroute. If space is insufficient, adjust the layout or increase spacing.

Saving IR and Save HTML As both preserve the current display selection in `display`; the base `representation` still reflects the confirmed topology. Structural edits materialize `repeat` and wildcard connections into explicit IDs and endpoints. After adding or removing real members, reconfirm the changed topology before delivery. Display options must not replace hardware facts.

## Shared Scene

`instances` records real IDs, the current visible-block owner, and cell index. `visuals.cells[].sources` records the reverse mapping. `connections` preserves each logical endpoint; the `paths` field indexes geometric paths in the scene. `internal` marks hidden intra-group connections. Collapse changes visibility only and never shorts a channel. The scene stores physical coordinates, text, and review information as needed.

## Panel Configuration

Set the view's `repeat` by module type and add `representation` to the corresponding block. Member order follows the inventory and design semantics. The layout algorithm allocates cells within the specified frame; external connections terminate at the group boundary.

```json
{
  "id":"pipe","type":"compute","label":"Compute",
  "members":["pipe7","pipe6","pipe5","pipe4","pipe3","pipe2","pipe1","pipe0"],
  "x":177,"y":162,"w":108,"h":44,
  "representation":{"mode":"array","prefix":"P","order":"row-major"},
  "detail":{"mode":"callout","target":"pipe7","placement":"auto"}
}
```

| mode | Parameters and meaning |
|---|---|
| expanded | One cell per instance, shown individually; the group interface remains external. |
| collapsed | One block plus the count. |
| stack | `visibleLayers` defaults to 3, `offset` to `[4,-4]`; outlines stay within the module bounds. |
| ellipsis | `head` and `tail` default to 1; `direction` is horizontal or vertical; the ellipsis retains all hidden IDs. |
| array | `rows` and `columns` are optional; supports row-major, column-major, and snake order. |

Legacy options `all`, `ends`, and `array-detail` map to `expanded`, `ellipsis`, and `array` plus `detail`, respectively. Legacy v1 `repeat` retains its original expanded semantics. The ellipsis remains in the scene; hidden real instances cannot be deleted. Grid column selection minimizes the sum of cell aspect-ratio deviation, empty-cell ratio, and normalized Manhattan distance. Use `affinity` to supply instance-index pairs such as `[[0,1],[2,3]]`; this affects distance estimation only, not the network. The default target is 1.5. If space is insufficient, enlarge the frame or change views; do not reduce font size.

`detail` applies to any block. The target must be a group member or the module itself. Topology supplies direct children and adjacent edges in data order; nodes require `label`. A single chain lays out automatically as a pipeline. Branched or feedback subgraphs use a separate subdiagram with submodules and a directed per-net relationship table. `callout` tests below, above, left, and right in order, avoiding modules, text, and routing; it appends a panel if space is insufficient. `inset` omits the leader line. `panel` forces a separate subdiagram. Leader lines have no `data-net` attribute; detail nodes reference main-diagram instances and do not count toward main-diagram instance totals.

The [representation schema](../schemas/representation.schema.json) and [topology schema](../schemas/topology.schema.json) provide editor hints. JavaScript runtime checks validate order, interfaces, references, and geometry. Scene `visuals` stores visible cells and sources, `nets` stores logical channels, and `details` records expansion positions. Automated validation does not replace review against design documentation.

Run `node tests/representation.test.mjs` in the skill directory to verify projection and detail layout.
