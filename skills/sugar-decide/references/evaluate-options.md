# Decisions and Domains

First trace one path: triggering scenario → event → object and identity → state transition → forbidden state → external promise. Check same-name terms with two boundary cases and compare code against documentation for conflicts. The single project `GLOSSARY.md` contains only stable definitions, aliases, scope, confusables, and sources. Plans belong in TODOs.

Arrange pending items as a dependency tree. Verify facts yourself first. Ask independent trade-offs with settled prerequisites together; when one depends on another, ask the upstream item first. State a recommendation, cost, alternative, and the scope that can proceed without an answer. Never treat silence as consent. Track "confirmed, assumptions, risks, next question".

Compare the status quo with the smallest viable change. Check mandatory constraints first and list unknowns separately. Compare only remaining options on the same basis. State the fact most likely to reverse the ranking. With insufficient evidence, switch to a reversible experiment, wait for input with a clear source, or stop.

Record the choice, rationale, evidence, decision owner, status, and reopen conditions. Use an [ADR](../../sugar-assets/assets/decision.md) for costly-to-reverse decisions with real alternatives that would otherwise be hard to understand. Record other trade-offs in the relevant TODO or SPEC item. Treat proposals as unapproved. When a new decision supersedes an old one, retain the old record and link, then check affected spec clauses, TODOs, and acceptance evidence.
