# Integrate with SUGAR Source

1. Read repository `AGENTS.md`, `docs/engineering.md`, and adjacent skills first. Native workflow skills use this header format with name and description replaced. If the target is governed by `vendor/manifest.json`, verify it under upstream migration rules first and place customizations in a separate skill.

   ```yaml
   ---
   name: sugar-example
   description: Use when the user requests verification that release manifest and tag versions match.
   disable-model-invocation: true
   ---
   ```

2. `scope.py` registers or removes the `skills.json` entry automatically. Verify the name under `skills`; use an empty object for a standalone skill. When the skill reads or writes project records, manages run files, or produces deliverables, add `Call the Skill tool for "sugar-assets".` as a separate opening line in the body. `scope.py` registers the required dependency from it. Pure conversation, or cases where a downstream skill owns asset conventions, need not repeat the call. Put only runtime-required skills in `required` and enhancements in `optional`. Check standalone degradation. Adjust bundles by purpose.
3. Add user intent, recommendation criteria, and adjacent boundaries to `skills/sugar-go/SKILL.md`. Synchronize `README.md`, `docs/package-readme.md`, `docs/guide/04.md`, and related sections. Update skills, entries, and associations in `tools/ui.js`, and verify counts in `tools/art/page.html`. Rebuild the handbook with `python tools/build.py`.
4. Update the manifest and interaction tests in `tests/test_kit.py` and `tools/site-test.cjs`, adding cases for the new behavior. Preview dependencies with `python tools/install.py --skill sugar-example`. Run `python tools/check.py --quick`; when pages are involved, also run `python tools/check.py --full` and `node tools/site-test.cjs`. Run release verification separately per the engineering guide.
5. Maintain the matching Chinese reading copy under `skills-zh/` in the source checkout, including agent metadata, documentation, templates, and both navigation entries. Link scripts and examples to the single implementation in `skills/`. Install and distribute English skills only. Run `python tools/translations.py` and follow the bilingual review steps in `docs/engineering.md` before recording the reviewed changes.
