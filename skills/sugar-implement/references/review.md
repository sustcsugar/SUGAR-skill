# review - Independent Review

1. Pin the target version, comparison baseline, intent, and review scope. Distinguish "inspect" from "change." If the spec is unreadable, state adopted constraints and blind spots; ask only about the point that changes the conclusion.
2. Reason backward from use paths to failure cost. Inspect callers, existing data, failure paths, and unchanged dependencies. Separate issues introduced here from pre-existing issues.
3. Check spec compliance before quality. Prioritize high-consequence, low-detectability risks. When valuable, assign reproduction and counterargument to independent read-only executors without implying the desired answer.
4. On the spec axis, verify each AC for normal, boundary, negative, and compatibility cases. On the quality axis, inspect data integrity, concurrency, error recovery, resources, and maintainability. Attempt to refute every major "should be fine." Separate observed from possible. If execution is unavailable, provide static evidence and discriminating tests.
5. Classify findings by impact as blocking, recommendation, or question. Each includes version and location, trigger, consequence, evidence, minimal correction, and recheck method. Conclude acceptable, needs fix, or insufficient evidence. Even with no findings, report coverage and residual risk. A completed review does not make the target acceptable. Never expand review authority into commit or merge.

On recheck, reread the new version, close only findings confirmed resolved, and regression-test the change surface.
