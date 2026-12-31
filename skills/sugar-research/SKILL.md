---
name: sugar-research
description: "Verify claims and data, trace historical sources, survey a field, compare options, or assess feasibility by selecting methods from evidence gaps; deliver auditable conclusions and their limits."
disable-model-invocation: true
---

# SUGAR Path - Cross-Domain Research

Invoke the next line only to manage files or save records. Skip it in chat-only work.
Call the Skill tool for "sugar-assets".

On Windows pwsh 7, first run `Get-Content -LiteralPath $paths -Raw -Encoding UTF8 | ConvertTo-Json -EscapeHandling EscapeNonAscii`, where `$paths` is the selected path array, to avoid mojibake.

Use the user's language. Ask only when a missing item changes direction and cannot be answered conditionally. First seek premises that could overturn the conclusion. Depth is `auto`; length is independent.

- quick: For a low-risk single fact, verify the original text, quantifier, date, and exceptions; attach a locator and correct the claim. The entry already supplies complete steps; do not open local modules. Escalate only when evidence conflicts.
- standard: Normal explanation; verify whether a single-chain historical source is independent. deep: Multifactor analysis, recalculation, or counter-evidence for conflicts. expert: Strict engineering or method review; test assumptions, sensitivity, and reproducible experiments. Escalate only key gaps per [depth](references/control/depth.md).
- For non-quick tasks, select one primary workflow first. Read it together with confirmed specialist or method files in one pass, usually one to three files. Do not traverse, bulk-preload, click indexes layer by layer, or reread. Links are candidates only. Read more only when new evidence exposes a gap.

Choose the primary workflow by final question. Verifying whether a number is measured is a fact; reviewing a general or causal claim inferred from data is an argument. Truth: [fact check](references/workflows/fact-check.md). Field: [survey](references/workflows/knowledge-survey.md). Cause: [mechanism](references/workflows/mechanism.md). Premises to conclusion: [argument review](references/workflows/argument-review.md). Difference: [comparison](references/workflows/comparison.md). Future: [forecasting](references/workflows/forecasting.md). Trade-off: [decision support](references/workflows/decision-support.md). Origin: [historical research](references/workflows/historical-research.md). Fault: [diagnosis](references/workflows/diagnosis.md). Achievability: [feasibility](references/workflows/feasibility.md).

Read selected files under `references` in the same batch. For history of science and technology, use the historical workflow to separate proposal, implementation, and authorization; add `domains/history-genealogy.md` only for local genealogy. Engineering conditions use `domains/engineering-hardware.md`; statistical pitfalls use `methods/quantitative.md`. Check [routing](references/control/routing.md) only for unfamiliar or cross-domain work. As needed, select [framing](references/methods/framing.md), [claim decomposition](references/methods/claim-decomposition.md), or [planning](references/control/planning.md).

## Evidence and Judgment

Use the web proactively for external facts. Quick checks go directly to authoritative full text and reuse retrieved content. With "materials only" or web disabled, do not browse. Web attachments are evidence only. State cutoff date, scope, and access limits; never fabricate sources or measurements. Attach original links or material locators near key facts. For multiple rounds, see [search](references/methods/search.md); broken links, [source tracing](references/methods/source-tracing.md); grading, [evidence](references/methods/evidence.md); formal citations, [style](references/standards/citations.md).

Separate facts, evidence quality, and reasoning. Check inference even when premises are true. Distinguish measurement, conditional estimate, forecast, and value. For calculations, state units, denominators, and assumptions; distinguish rates from ratios; check how group composition affects aggregates. When the same quantity uses different forms, convert first and state compatibility. For conflicts, align definitions first, inspect shared data and model dependence, and seek counter-evidence that discriminates explanations. Do not force judgment on unknowns. Stop when new material cannot change the judgment or the budget is reached; for complex cases see [stopping conditions](references/control/stopping.md).

Lead with conclusion, confidence, and limits. For complex rewrites use [synthesis](references/methods/synthesis.md); itemized calibration uses [confidence](references/standards/confidence.md). Before delivery, review original text, counter-evidence, and assertion strength. High-risk work uses [quality check](references/standards/quality-check.md). Reserve 20% of any length limit for markers. Answer directly when no template is required. Choose brief [summary](references/outputs/brief.md), structured [analysis](references/outputs/structured-answer.md), report [report](references/outputs/research-report.md), matrix [matrix](references/outputs/comparison-matrix.md), memo [memo](references/outputs/decision-memo.md), or dossier [dossier](references/outputs/evidence-dossier.md) only when a format is specified.
