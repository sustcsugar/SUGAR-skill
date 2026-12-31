# Three Decisions Before Drawing

## 1 Confirm Scope First

In the confirm commands below, replace the dot with the actual working directory; analyze inputs also use paths in that directory. Write modules.json in an independent working directory. Merge instances by module definition and list top level, external endpoints, and internal modules. Present a table to the user with columns for module type, instance ID or range, count, responsibility, source, and open questions. Summarize type count and total instance count, and list omitted scope. Ask: "Do you approve continuing with this module inventory? You may add or remove items directly." Stop here; do not build topology or draw. Present the inventory again after revisions. Set approved to true only after explicit consent and save the user's reply. Increment revision when the inventory changes, clear approval, and invalidate old topology.

```json
{"revision":1,"approved":false,"modules":[
 {"type":"TOP","instances":["top"]},
 {"type":"PIPE","instances":["p0","p1"]}]}
```

## 2 Fix Structure and Select Drawing and Layout

Write topology.json in the same directory. Give each instance one stable ID without dots. The unique root has parent null. Containment is acyclic; signals may feed back. Verify every directed edge against design material and cite its source; list unknown connections as open questions and never infer them from adjacency. The following is a format example; leave views empty initially and fill after selection.

```json
{"revision":1,"nodes":[{"id":"top","parent":null},{"id":"p0","parent":"top"},{"id":"p1","parent":"top"}],
 "edges":[{"id":"d","from":"p0","to":"p1","kind":"data","bits":32}],
 "views":{"main":{"drawing":"datapath","layout":"pipeline","nodes":["p0","p1"],"edges":["d"],"repeat":{"PIPE":"all"}}}}
```

Present a containment-tree summary and key data flows to the user. Separately list suitable drawing types and layout choices for the goal, each with one recommendation and concrete rationale; allow combinations or custom choices. Wait for selection. Mark items already specified by the user as selected.

| User goal | Drawing-type candidates | Layout candidates |
|---|---|---|
| System boundaries and resources | SoC overview, IP internals, AMBA interconnect | Nested groups, bus row, panel partition |
| Parallel compute | GPU/SM array, compute-unit detail | Grid, multi-view local magnification |
| Per-cycle dataflow | Datapath, pipeline-stage diagram | Row, multilane pipeline |
| Multiway composition | Ordered reduction, composition-unit detail | Balanced reduction tree, panel partition |
| Timing and updates | Pixel timing, CDC handshake | Timing cycle matrix, panel partition |

## 3 Analyze Repetition and Ask

Run `node bin/hwdiagram.mjs analyze modules.json topology.json`. For each returned type, verify whether instances are isomorphic and whether order is meaningful. Confirm representation group by group and record it in representation. Editable HTML supports switching. For each group, present count, recommendation, and rationale; ask for a choice and accept one batched reply. Skip when there are no repeated instances. For eight compute lanes, for example:

- Stacked instances: save space in overviews and mark x8.
- First and last instances with ellipsis: retain numbering direction and the range of intermediate instances.
- Array with local magnification: explain parallelism and one lane's operation.
- Fully expanded: inspect each lane individually.

Record repeat per view. Single aggregated blocks or arrays are also valid. Configure mappings per [instance representation](representation.md). Generate IR only after representation is confirmed.

## Confirmation Evidence

Run the CLI in the working directory. Replace angle brackets in the commands below with actual replies and their context source. Record each step immediately after the user's reply; never prefill or answer on the user's behalf. Record view after filling views, and repeat after filling repeated-instance choices. Automatically skip the last step when there are no repeated instances. drawing and layout in view must match drawing.type and layout.type respectively.

```sh
node bin/hwdiagram.mjs confirm . inventory --source "<source>" --answer "<verbatim reply>"
node bin/hwdiagram.mjs confirm . view --view main --source "<source>" --answer "<verbatim reply>"
node bin/hwdiagram.mjs confirm . repeat --view main --source "<source>" --answer "<verbatim reply>"
```

Keep session.json in the working directory; it may contain private replies. The summary identifies changes but cannot authenticate the respondent. New drawings default to author in finalize; --mode rebuild accepts only the same previously delivered input; built-in examples automatically use fixture. validate defaults to inspect and is for checking only, not approval. Reopen affected decisions after version or content changes. Replace bin paths in command examples with installed paths.

## Compilation

Place each drawing beside the two JSON files; its top-level viewId matches a views key. Select nodes and edges in drawing order from topology. For v1, use full port names and expanded IDs. For v2, members of collapsed blocks list all real instances; automatically reduced nodes also appear in nodes, and automatic tree edges are verified from ordered inputs and independent constraints. Detail views use separate views with shared original IDs. Omitted internal edges remain in the master topology with a stated reason. Run validate and finalize. Resolve topology conflicts from source material first; never copy a drawing backward to overwrite topology. Deliver inventory, topology, and drawing. Legacy standalone IR may be verified directly.
