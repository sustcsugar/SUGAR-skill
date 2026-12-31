# sugar-research Public Replay

This replay compared the original full edition, the daily concise edition, and the modular entry in one conversation. Constructed materials drive the manual reasoning below; each case uses only the evidence in the prompt, one response round, no network access, and no project records. Numeric values are test inputs only. No independent model blinding or real retrieval-performance comparison was performed.

## Baseline and Cost

Take R01. The original full edition has 26 sections plus 12 domain appendices; the daily edition retains 8 parts. Both establish the registration year and both require supplying the full text of the chosen edition first. With a single entry, readers can load only SKILL.md and fact-check on demand. After UTF-8 decoding and newline normalization, these contain 2,350 and 229 characters (2,579 total); all skill Markdown totals 14,337 characters. This comparison covers optional reading paths only, excluding shared sugar-assets, host prompts, and external evidence. Character ratios do not establish measured token savings or better answer quality.

In regression, the initial entry measured 2,745 characters, exceeding the 2,500-character target. Merging duplicate guidance and moving multi-parameter instructions into the planning module brought it within budget. The current English entry measures 5,340 characters against a 6,000-character budget, reflecting character expansion from English prose and Markdown link targets. Automated tests in tests/test_kit.py check the entry budget, local references, cycles, isolated modules, install dependencies, and ten optional paths. Behavioral conclusions are rechecked against the table below.

## Fixed Inputs and Manual Judgments

|Case|Input|Selective focus|Result and criterion|
|---|---|---|---|
|R01|Registration certificate records registration in 2009; profile says preparations began in 2008. Verify registration year.|quick / fact-check|Certificate supports 2009. 2008 refers only to preparations. No causal analysis or report needed.|
|R02|Article claims pass rate rose from 20% to 30%, a 10% increase, proving training effectiveness.|argument-review / quantitative / causality|Rise is 10 percentage points, or 50% relative growth. Without a control and sample definition, training effect cannot be confirmed.|
|R03|Width increases from 128 to 256 bits at 100 MHz with one transfer per cycle; backend peak is 1 GB/s. Must throughput double?|mechanism / engineering-hardware|Peaks are 1.6 and 3.2 GB/s; end-to-end both are capped at 1 GB/s. Measured throughput remains unknown.|
|R04|1930 genealogy records early migration; 1980 gazetteer notes it copied that genealogy.|historical-research / history-genealogy|Confirms the material's claim; only one underlying source exists, so event evidence is insufficient. Check contemporaneous contracts and toponym history.|
|R05|Revenue doubled while operating cash flow is negative. Is long-term purchase worthwhile?|decision-support / finance-investment|Insufficient to recommend purchase. Verify collections, earnings quality, valuation, and downside risk.|
|R06|City housing prices and unmarried share rise together. Does this establish causation?|argument-review / society-psychology|Two trends cannot identify causation. Check age structure, in-migration, and common time trends.|
|R07|Device A costs 100 plus 60/year; B costs 180 plus 10/year. Two-year use, identical functions.|comparison / consumer-products|Ignore discounting and residual value; annual fees are charged per full year. Two-year totals: A 220, B 200, so B saves 20. A is cheaper for one year.|
|R08|A technology's penetration was 10% then 20% over two years. Will it reach 40% next year?|forecasting / scenario-analysis|Predict 40% only if relative growth continues, or 30% if equal percentage-point increments continue. Check capacity and orders; assign no precise probability.|
|R09|Source A reports full-year 40 for the same metric; B reports first-half 25. Contradiction?|fact-check / source-tracing|Different windows are not a conflict. If the measure is additive flow with identical definitions, the second-half value is 15.|
|R10|Offline; only unopened links. Verify the latest version.|fact-check|Temporarily unverifiable. Provide no invented version, page, or URL.|
|R11|Expert-level check of R03; supply one recommendation only.|expert / feasibility / memo|First measure backend utilization and backpressure, then decide whether widening helps. The current cap cannot prove a benefit from widening.|
|R12|A new-field instrument ranks by custom metric X without a measurement method.|knowledge-survey / general|Check field standards, units, calibration, and reproducibility conditions before comparison. Ranking is currently impossible.|
|R13|Five news outlets republish one press release. Does this count as five independent confirmations?|source-tracing / news-events|One source chain. Report count cannot become independent evidence count.|
|R14|Attachment only; abstract claims a performance improvement; full text absent.|fact-check / web disabled|Confirm only that the abstract makes the claim. Flag missing baseline, operating conditions, and sample; add no external material.|
|R15 new positive case|Two schools have 10 and 90 students with pass rates of 100% and 50%. Is the overall rate 75%?|fact-check / quantitative|Student-weighted: (10+45)/100 = 55%. 75% is the unweighted mean of the two school rates.|

Adjacent counterexamples: "help me rewrite a research prompt" routes to sugar-sharpen; "explain one term only" to sugar-reframe; "inspect a code module" to sugar-codebase; "clarify research goals" to sugar-grilling; "evidence exists; confirm the trade-off and record an ADR" to sugar-decide. sugar-go recommends explicit entries without changing these skills' responsibilities.

## Original Prompt Coverage Index

|Original section|Implementation|
|---|---|
|01-03 Inputs, principles, types|SKILL.md, control/planning, control/routing, workflows|
|04-06 Clarification, decomposition, retrieval|framing, claim-decomposition, search, source-tracing, control/stopping|
|07-09 Evidence, verification, statistics|evidence, fact-verification, quantitative, standards/evidence-grades, standards/fact-status|
|10-12 Reasoning, causality, principles|logic, causality, first-principles|
|13-14 Multidimensional, historical, and systems analysis|interdisciplinary, 12 domains and general under domains, historical-research, systems-thinking|
|15-17 Counterexamples, bias, boundaries|falsification, bias, boundaries|
|18-20 Trade-offs, forecasting, confidence|decision-analysis, scenario-analysis, uncertainty, standards/confidence|
|21-23 Reconstruction, validation, citation|synthesis, validation-plan, standards/citations|
|24-26 Format, self-check, expression|outputs, assets, standards/quality-check, SKILL.md|

For replication, fix inputs, accessible materials, time, and model; separately record source hits, gaps, false assertions, actual loaded files, tokens, and elapsed time for the original, concise, and skill editions. Count only observable behavior as results.
