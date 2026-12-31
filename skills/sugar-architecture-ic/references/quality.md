# Checks and Delivery

validate input.json checks only. On success, finalize input.json out.html writes one editable HTML by default and batch-exports only with explicit export or --export. Editable HTML contains normalized IR; inspect for project-sensitive fields before sharing. SVG contains no editing UI. Browser PNG is double resolution over the full canvas.

## Environment Preflight

Check `node --version` before `analyze`, `confirm`, `validate`, `finalize`, or `catalog`. Node.js 18+ is a hard requirement for the compiler; offline HTML does not remove it. If Node is missing or older than 18, report the failed check and stop rather than creating an unverified substitute or hand-authored SVG. A Mermaid/ASCII sketch is allowed only as a labeled discussion aid, not as a compiled or validated deliverable. Do not install Node without user authorization.

When Node is present but Playwright or Chromium is missing, `finalize` can still emit editable HTML, SVG, and IR if no browser or raster gate is requested. Leave `report.browser` unchecked and report PDF, PNG, grayscale, and browser measurements as blocked. A successful estimated-width CLI check is not a browser or publication pass.

Run `finalize <input-path> --task demo` from the project root. Artifacts go under .sugar/outputs/architecture-ic/demo/: reports and grayscale images in reports, scene/layout/visual data in cache. Deliver the returned artifacts list. Append `--outputs build/figures --reports qa --cache build/cache` when consistent with confirmed settings; these are project-relative category roots, automatically suffixed with architecture-ic/demo/. Working paths derive directly from the input file. The CLI does not parse natural-language settings. When an existing script convention writes alongside the input, preserve the explicit HTML path, noting it overwrites same-prefix files.

- Errors prefixed S_ identify fields; check Schema. M_ checks IDs, grouping, and edit targets.
- P_ checks instance indexes, port reuse, direction, role, declared protocols, and widths. Interface mismatches require checking design material. Undeclared properties are not verified.
- G_BOUNDARY / G_SPACING check offsets and parent-frame padding. Prefer undoing the most recent offset.
- R_NO_PATH / R_CONTACT check port order and exit edges; place related modules on adjacent rows and order connections by critical routes. Orthogonal routing selects paths in input order and retries spacing four times from 64 to 208; arbitrary diagrams are not guaranteed routable. Crossing counts count interior transversal intersections without a logical connection.
- T_LABEL_SPACE / T_OVERLAP check labels and spacing; widen modules or use shorter equivalent names.
- On failure, preserve original design facts. Allow up to three manual adjustment rounds; if still failing, report the specific failed items. Never mistake stale files for new artifacts.

The CLI uses estimated text width and reports browser as unchecked. The browser rechecks width with actual SVG text bounds. Zoom in for review at small scales. Programs cannot prove RTL equivalence, eliminate every visual conflict, or guarantee readability on every display.

## Browser Integration Tests

From the skill directory, use finalize with --export html,scene,svg to compile gpu, soc, and dma architecture.json under examples into gpu.html, soc.html, and dma.html in independent temporary directories. With a resolvable playwright module and optional CHROME_PATH, run `node tests/browser.cjs <temp-dir>`. The test writes preview and edited.* download copies in that directory and checks theme, dragging, renaming, Save As, reopening, and export.
