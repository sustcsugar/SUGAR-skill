---
name: sugar-where-is-my-token
description: "Explicitly requested local DSH and Orca token accounting, including first requests, cache use, idle MCP tools and comparisons. Excludes credential management, model switching, billing and configuration changes."
disable-model-invocation: true
---

Call the Skill tool for "sugar-assets".

# Local token accounting

Use this skill only on explicit request. Read DSH v4 usage events, including work Orca dispatched to DSH. Exclude unrelated providers and agents. Never request completions, upload logs, inspect credential stores or change configuration. Return the result in the conversation by default.

Use Python 3.10+ to run [report.py](scripts/report.py). Plain JSONL needs only the standard library. Compressed input needs Python 3.14+ with `compression.zstd`, or Python 3.10–3.13 with an existing `zstandard` package. On Windows, prefer `py -3.14 -X utf8` when available. Resolve the script against the skill directory. Keep the caller's working directory. If data or a dependency is missing, explain the limitation in a short table. Never invent counts.

## Select a scope

Read the default `~/.dsh/sessions` tree only for an explicit scope. For the current project, confirm the matching workspace first. Prefer an exact directory name when a fragment is ambiguous. Ask only if the scope remains unclear. Never widen the scope silently. Supply `--root` only for an explicitly selected local copy. Use one fixed end time across related commands.

| Question | Options |
|---|---|
| Today's usage in a workspace | `--workspace UNIQUE_FRAGMENT` uses local midnight up to the start of the run, grouped by model |
| One session or dispatched task | `--session UNIQUE_PREFIX` or `--task task_…` or `--task ctx_…` |
| Every workspace | `--all-workspaces` only when the user asks for the combined scope |
| Interval | `--start YYYY-MM-DD --end YYYY-MM-DD` includes the start and excludes the end. ISO timestamps with offsets also work. |
| Group usage | `--group model`, `session`, `task`, `dispatch` or `day` |
| Startup cost, tool totals or the full breakdown | `--mode first`, `tools` or `audit` |
| Compare two sessions | `--compare BEFORE_PREFIX AFTER_PREFIX` with both first responses inside the window |

Use `--top 5` to limit rows and `--json` for calculations. Both formats use run-local aliases for sessions, tasks, dispatches, providers, models and tools. Never join aliases across runs. Only use `--local-names` for private Markdown when the user explicitly wants provider, model and tool names. Keep that output private. Session, task and dispatch identifiers stay aliased. JSON contains numeric values, never verbatim identifiers.

## Interpret the evidence

- Count assistant/message usage once per session and message ID, falling back to event sequence. Non-cached input, cache reads and output must add up to the total. Weight the hit rate by total input. An exit code of 2 indicates missing data, invalid scope or diagnostics that need attention. Preserve the reported gaps. Missing evidence does not establish zero usage.
- First input includes the cache on the first response with usable accounting. Compact JSON length in UTF-16 code units estimates the share of tool definitions and messages. Label these as characters. Keep tool-result sizes separate from token totals. Do not infer a price from counts.
- Dispatch markers map events to the current Orca task and dispatch. A task ID, ticket title and session represent different things. Verify any mapping through the authorized source and leave unmatched events unattributed.
- For MCP services with no recorded calls, recommend a check. Never disable them automatically. If the samples are small or the models or tasks differ, compare observed values only.

## Present the result

Use concise Markdown tables in the user's language. The script keeps Chinese table labels for existing consumers. Translate labels when needed and preserve numeric values. Normally show a total and a breakdown. For comparisons use one table. Use ten-cell bars with percentages and group digits by thousands. Retain only requested columns. Add an issue, impact and remedy table only for anomalies. Omit raw logs, private paths, conversation text, tool arguments and credentials.

Give every quantity its own unit, including zero. Use decimal token abbreviations with up to two decimal places, such as 742Token, 156.71K, 723.85M or 1.23B. For exact values read JSON numbers and add Token to each displayed count. In Chinese use 次 for responses, calls and failures, 个 for sessions and tools, 条 for records, 字符 for characters, and % for proportions. Keep dates and aliases unchanged. Recheck with the [synthetic offline suite](scripts/test_report.py).
