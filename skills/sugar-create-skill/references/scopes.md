# Save and Migrate Skills

The script depends only on the Python 3.10+ standard library. Run the commands below from the SUGAR source root. After standalone installation, run them from the working project root with the actual path to the script relative to that root. The default is preview only; after verifying arguments, append `--apply` to the same command. Missing configuration uses built-in defaults; only configuration commands persist personal settings.

## Personal configuration

Windows, macOS, and Linux uniformly use `~/.sugar/` as the personal data root, with `~/.sugar/config.json` as the configuration file. Python's `Path.home()` resolves `~`. Set `SUGAR_CONFIG_HOME` to override the personal data root. Project-local `./.sugar/project.md` and personal skill directories remain in place.

Legacy users can preview with `python skills/sugar-create-skill/scripts/scope.py migrate-config`, then add `--apply`. The script reads the file from the current platform's legacy configuration directory, verifies the new copy byte for byte, and only then deletes the old file. If both copies exist, it does not overwrite. Custom roots are not migrated. New users run the configuration commands below.

```sh
python skills/sugar-create-skill/scripts/scope.py config
python skills/sugar-create-skill/scripts/scope.py config --default ask --apply
python skills/sugar-create-skill/scripts/scope.py config --default project --project-path .agents/skills --personal-path .agents/skills
```

- `default_scope` accepts `ask`, `project`, `personal`, or `suite`. In `ask` mode, confirm with the user first; the script is non-interactive and exits when scope is missing. Explicit `--scope` takes precedence.
- `project_path` is relative to the working project root and defaults to `.agents/skills`. The working project root defaults to the current directory; pass a relative directory with `--project`. `personal_path` is fixed to `.agents/skills` relative to the user home. `CODEX_HOME` does not change the personal skill location. Legacy `skills` is interpreted as `.agents/skills`; `config --apply` can persist the canonical value. Change other custom personal paths to `.agents/skills`.
- `suite_root` defaults to `auto`, searching the working directory and ancestors, then the script directory and ancestors. Bind it at the source root with `config --suite-root . --apply`; input is relative to the current directory and saved relative to the user home. Across drive letters, keep `auto` and set `SUGAR_ROOT` in the launch environment to the source root. `SUGAR_ROOT` takes precedence over a binding. Clear the binding with `config --suite-root auto --apply`.
- Use forward slashes in configured paths. Preserve untouched fields. Configuration does not control `tools/install.py` installation arguments.

## Create, copy, and move

```sh
python skills/sugar-create-skill/scripts/scope.py create check-version --scope project --description "Use before release to verify manifest and tag versions" --body "Read the manifest and tag, report every version difference, and do not release."
python skills/sugar-create-skill/scripts/scope.py migrate check-version --from project --to personal
python skills/sugar-create-skill/scripts/scope.py migrate check-version --from personal --to suite
python skills/sugar-create-skill/scripts/scope.py migrate sugar-check-version --from suite --to project --rename local-version --move
```

Verify each preview and add `--apply` as needed. `create` generates an explicitly invoked `SKILL.md`. For multi-line bodies, save a minimal version first, then edit the body and add resources. `migrate` copies the whole directory by default; `--rename` sets a new name, and moving into the suite adds the `sugar-` prefix automatically. Renaming updates the `SKILL.md` name and same-name invocations in the body. Check scripts, interface metadata, references from other files, and external dependencies. Overwriting, merging, and migrating through links are forbidden.

**Moving removes the source directory.** Prefer copying and verifying actual invocation. When moving is explicitly requested, use `--move` and confirm unsaved work is absent at the source. Across file systems, copy and verify first, then remove the source directory; if deletion is interrupted, treat the complete target as authoritative and inspect remaining source files. To roll back, compare both sides and, if needed, copy in reverse and restore the original name.

Before moving into the suite, review the entire directory and exclude private material, caches, and credentials. The script synchronizes `skills.json`. Copying or moving from the suite automatically includes required dependencies, reuses identical directories, and stops on differing content. Moving removes only the selected skill; dependencies remain in the source suite. Upstream-managed skills and skills still referenced by the registry cannot be moved directly. Synchronize navigation, handbook, and tests per the [suite integration checklist](sugar.md), and remove corresponding entries when migrating out. The script does not modify navigation outside the user project or release anything.

## Personal skill installation and updates

Use `~/.agents/skills` uniformly. Preview with `python tools/install.py`, then add `--apply`. For differing content, preview backup-and-replace with `--update`, verify, then add `--apply`. Old versions go to `sugar-backups` beside the target skill parent, outside skill discovery. `CODEX_HOME` does not change the default. Explicitly passing legacy `~/.codex/skills` or `CODEX_HOME/skills` also redirects to the unified directory.

When a same-name copy or link is detected in the legacy directory, report the path and stop; move it out of the skill directory as a backup. Installation never creates directory links. Updates stage and verify each skill, back up the old version, replace the entire directory, and restore on failure. Deleted files are not merged; symbolic links and directory junctions are rejected.
