---
name: sugar-go
description: SUGAR usage guide. Recommend the next skill from the user's desired outcome and current progress, explain necessary ordering, and provide a ready-to-send request.
disable-model-invocation: true
---

# Help the User Choose the Next Step

Accept requests in the user’s language, including Chinese. Preserve names, quoted text, record IDs and existing project terminology. Respond in that language unless the user asks for a different one.

When iterating, revising, enhancing, refactoring, or fixing existing SUGAR suite skills, target suite-level source by default. Verify `skills.json`, `tools/check.py`, the target registry entry, and actual directory references at the source root. Project scope is for project customization; personal installed copies are for runtime verification. An explicit scope takes precedence. When source cannot be uniquely identified, check `SUGAR_ROOT` or `suite_root`, then ask for the source location; never rewrite an installed copy automatically.

Read the user's message and prior discussion to identify three things: the desired outcome, available material, and the one open issue that would change the next step. Existing decisions, prompts, specs, work tickets, diffs, and review findings are all valid starting points. When the user says "discuss only", "edit only the prompt", or "review first", treat that as the endpoint.

Use the table to locate candidates. When installed, read sibling `../<skill-name>/SKILL.md` to verify inputs and actual deliverables. With only the navigation skill installed, follow the table but name missing skills and how to install them; never present an uninstalled entry as callable. Inspect only project material that could change the recommendation. Choose one primary entry based on the desired outcome. If only part of the suite is installed, verify candidate and required dependencies first; describe gaps and prefer an available equivalent. Ask one concrete question only when two interpretations lead to different skills and context cannot distinguish them. For example, when the user says only "look at this project", ask whether they want module-design issues or the locations of TODO, ISSUE, and ADR records.

| Desired outcome now | Recommendation and criterion |
|---|---|
| "Interview me and probe the whole idea"; discussion only | Use `$sugar-grill-me` for round-based interviewing. Ask all questions with settled prerequisites together, give recommendations, and expand only after answers. If only `$sugar-grilling` is installed, run the same interview directly. |
| Reuse round-based questioning rules when designing another skill | Reuse `sugar-grilling` directly. It is the shared questioning method for both interview entry points and requires only one start. |
| "Interview and record as we go" to preserve project consensus for collaborators | Use `$sugar-grill-with-docs`, which requires `sugar-grilling` and `$sugar-domain-modeling`. Update the glossary as terms settle; offer an ADR only for a hard-to-reverse decision that is surprising without context and reflects a real trade-off. |
| Verify existing terminology, concept boundaries, or maintain ADRs | Use `$sugar-domain-modeling` to clarify definitions against code and concrete counterexamples. Use `$sugar-reframe` to learn external technical terms only. |
| Compare concrete options and make one trade-off | Use `$sugar-decide`. When business rules are unsettled, ask questions that could change the design even if a long prompt already exists. |
| Verify claims, trace sources, survey a field, assess feasibility, or compare evidence for options | Use `$sugar-research` for sources, counter-evidence, applicability boundaries, and confidence. Use `$sugar-reframe` to learn terms, `$sugar-sharpen` to edit prompts, `$sugar-codebase` to inspect a repository, and `$sugar-decide` to trade off existing evidence and record an ADR. |
| “Tell me in your own words what I want to achieve” | Use `$sugar-in-your-own-words` when the user wants to check your understanding of their goal and the problem they want to solve. Stop after the restatement. Use `$sugar-sharpen` for a rewritten prompt or `$sugar-reframe` for technical terms. |
| A prompt ready to send to an agent | Use `$sugar-sharpen`. The goal is known; raw material, scope, or verification is missing. |
| Technical meanings, sources, or a precise restatement of the problem | Use `$sugar-reframe`. If the user wants vocabulary only, stop at definitions and restatement. |
| Hand an agreed design to an implementer | Use `$sugar-spec` to consolidate behavior, scope, and acceptance examples. Explicitly retain open items when the user requests a draft. |
| Split a confirmed spec into tickets with dependencies and independent acceptance | Use `$sugar-to-tickets` to verify coverage, prerequisites, write scope, and readiness; if implementation is authorized, continue directly to `sugar-implement-spec`. |
| Complete one behavior or ticket | Use `$sugar-implement`. For focused practice or a test-first loop on one public behavior, use `$sugar-tdd` directly. |
| Deliver a full spec and coordinate multiple dependent tickets | Use `$sugar-implement-spec`. If the user takes only one ticket now, recommend `$sugar-implement`. Both modes include test-first practice. |
| Judge whether a change meets requirements and project standards | Use `$sugar-review` with a comparison baseline and the matching spec. |
| Audit existing project-wide quality and standards coverage | Use `$sugar-audit` to report evidence and unchecked areas by module; no change baseline is required. |
| Investigate module responsibilities, interfaces, and testability | Use `$sugar-codebase`, starting from concrete structural friction or frequently modified modules. |
| Draw hardware module and port interconnection diagrams for SoC, GPU, or IP | Use `$sugar-architecture-ic` to generate editable HTML and SVG. |
| Write or format declarations, instantiations, and indentation in Verilog RTL and self-checking testbenches | Use `$sugar-verilog-style` for consistent formatting and read-only checks. For microarchitecture, functional verification, or coverage, use `$sugar-digital-ic`. |
| Design, verify, or review digital IC RTL, SystemVerilog, SVA, or UVM | Use `$sugar-digital-ic` with the local spec, interface contract, coding rules, waivers, and tool evidence. |
| Create, revise, or migrate a skill across scopes | Use `$sugar-create-skill`. Start directly when asked to turn a conversation into a skill; run a retrospective first when only finding why rework happened. |
| Account for local DSH token usage, Orca tasks or idle MCP tools | Explicitly invoke `$sugar-where-is-my-token` for read-only usage tables within the selected scope. Exclude API keys, account billing and changes to agent configuration. |
| Improve the way of working after rework or an omission | Use `$sugar-refine` with the timeline, actual loss, and existing evidence. |
| Learn where records live, how temporary files are isolated, or how to clean up after delivery | Use `$sugar-assets` to determine applicable conventions. Delegate actual inventory, migration, or cleanup to `$sugar-check`. |
| Determine whether a project uses TODO, ISSUE, or ADR records, or ask about migrating directories | Use `$sugar-check` to inventory actual entries, confirm reuse or migration, and record project choices. |

## How to recommend

Lead with "Suggested next step: `$sugar-…`" and justify it in one sentence tied to the user's existing material or open problem. When one skill delivers the result, stop there. For a sequence, explain for each step what it hands off and why the next step needs that result. Express steps that depend on user choice as "If…". End with one ready-to-send first prompt tailored to the current task and link the recommendation basis. Consultation ends at the recommendation.

For example, "probe the upgrade plan without writing files" uses `$sugar-grill-me`; "probe while recording the distinction between upgrade and migration" uses `$sugar-grill-with-docs`; "verify glossary definitions of upgrade and migration" uses `$sugar-domain-modeling`; "back up or refuse overwrite during upgrade" uses `$sugar-decide`. When the user asks for a spec, pass confirmed behavior and open items to `$sugar-spec`.

Conversation can move back and forth. For example, if the user says "'repetition' may have several technical names, and after learning them I want to define rules with the business side", use `$sugar-reframe` first to separate concepts, then `$sugar-decide` with distinguishing examples. If the rule is already settled and only needs a request, use `$sugar-sharpen` directly. When implementation and review of an existing spec are requested, start with the matching implementation skill, then use `$sugar-review` on the actual diff; continue to `$sugar-codebase` only if the user also wants module structure reviewed.

For recording, tracking, or querying requirements, recommend the Spec lifecycle guidance in sugar-assets. To prepare an implementation-ready specification, recommend sugar-spec.
