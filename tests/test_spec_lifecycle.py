"""Synthetic suite fixtures for the project SPEC lifecycle."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor

SCRIPT = Path(__file__).resolve().parents[1] / "skills/sugar-assets/scripts/spec_lifecycle.py"


class SpecLifecycleTest(unittest.TestCase):
    def setUp(self):
        storage = tempfile.TemporaryDirectory()
        self.addCleanup(storage.cleanup)
        self.root = Path(storage.name)
        self.specs = self.root / "docs/specs"

    def write(self, path, text):
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8")

    def configure(self, **options):
        options = {"enabled": True, **options}
        self.write(".sugar/project.md", "```sugar-spec\n" + json.dumps(options) + "\n```\n")

    def run_cli(self, *args, ok=True):
        result = subprocess.run([sys.executable, str(SCRIPT), "--project", str(self.root), *args],
                                capture_output=True, text=True, encoding="utf-8",
                                env={**os.environ, "PYTHONUTF8": "1"})
        self.assertEqual(result.returncode, 0 if ok else 1, result.stdout + result.stderr)
        return json.loads(result.stdout) if ok else result.stderr

    def create(self, key, *, write=True, ok=True):
        args = ("--write",) if write else ()
        return self.run_cli("create", *args, "--key", key, "--title", key,
                            "--summary", "Original request", ok=ok)

    def edit(self, identifier, **changes):
        path = self.specs / f"{identifier}.md"
        lines = path.read_text(encoding="utf-8").splitlines()
        marker = "<!-- sugar-spec "
        index = next(i for i, line in enumerate(lines) if line.startswith(marker))
        row = json.loads(lines[index][len(marker):-4])
        row.update(changes)
        lines[index] = f"{marker}{json.dumps(row)} -->"
        path.write_text("\n".join(lines) + "\n", encoding="utf-8")

    def test_batch_routes_and_views(self):
        self.create("search", ok=False)
        self.configure()
        self.create("search", write=False, ok=False)
        self.assertFalse(self.specs.exists())
        # Seven decisions from the workflow: feature, bug, deviation, duplicate,
        # supplement, conflict and deferred. The caller makes semantic decisions.
        feature = self.create("search")
        number = feature["id"]
        self.write("docs/todos/TODO-001.md", "# TODO-001 · Fix typo\n状态：待办\n类型：bug\n")
        self.write("docs/todos/TODO-002.md",
                   f"# TODO-002 · Stale result\n状态：已完成\n类型：bug\n对应 ISSUE 或 spec 条款：{number}#REQ-01\n")
        duplicate = self.create("search")
        self.assertEqual((duplicate["id"], duplicate["result"]), (number, "existing"))
        with (self.specs / f"{number}.md").open("a", encoding="utf-8") as document:
            document.write("\n## 关键变更\n\n增加空结果提示。\n")
        conflict = self.create("conflicting request", write=False, ok=False)
        self.assertIn("--write", conflict)
        deferred = self.create("history")
        self.edit(deferred["id"], state="deferred", inherits=[f"{number}#REQ-01"])
        self.write("docs/todos/TODO-003.md", "# TODO-003 · Small speedup\n状态：待办\n类型：optimization\n")

        self.run_cli("sync", "--write")
        before = {path.name: (path.read_bytes(), path.stat().st_mtime_ns)
                  for path in self.specs.glob("SPEC-*") if path.stem in
                  ("SPEC-index", "SPEC-archive")}
        self.run_cli("sync", "--write")
        for name, content in before.items():
            path = self.specs / name
            self.assertEqual((path.read_bytes(), path.stat().st_mtime_ns), content)
        batch = self.run_cli("query")
        self.assertEqual([row["state"] for row in batch["specs"]], ["draft", "deferred"])
        self.assertEqual(batch["specs"][0]["tasks"], ["TODO-002"])
        self.assertEqual([row["id"] for row in batch["independent_tasks"]], ["TODO-001", "TODO-003"])
        self.assertEqual([row["id"] for row in batch["linked_tasks"]], ["TODO-002"])
        self.assertEqual(self.run_cli("query", "search")["specs"][0]["id"], number)
        self.assertEqual(len(list(self.root.rglob("ISSUE*"))), 0)

        self.edit(number, state="done")
        self.assertIn("requires acceptance", self.run_cli("sync", "--write", ok=False))
        self.edit(number, acceptance="AC-01 passed; evidence: report.md", archived=True)
        self.run_cli("sync", "--write")
        self.assertTrue(self.run_cli("query", "search")["specs"][0]["archived"])
        self.assertIn(number, (self.specs / "SPEC-archive.md").read_text(encoding="utf-8"))
        self.assertNotIn(f"[{number}]", (self.specs / "SPEC-index.md").read_text(encoding="utf-8"))
        self.assertTrue((self.specs / f"{number}.md").exists())

    def test_bilingual_task_fields_and_spec_links(self):
        self.configure()
        number = self.create("compatibility")["id"]
        self.write("docs/todos/TODO-001.md",
                   f"# 旧任务\n状态：进行中\n类型：bug\n对应 ISSUE 或 spec 条款：{number}#REQ-01\n")
        self.write("docs/todos/TASK-002.md",
                   f"# English task\nStatus: In progress\nType: Optimization\n"
                   f"Related ISSUE or spec clause: {number}#REQ-02, {number}#REQ-03\n")
        self.write("docs/todos/TODO-003.md",
                   f"# Mixed\nstatus：待办\n类型: BUG\nRelated spec clause：{number}\n")
        self.write("docs/todos/TODO-004.md",
                   f"# 简短字段\n状态: 已完成\nType: bug\n对应 spec 条款: {number}\n")
        self.write("docs/todos/TASK-005.md", "# Independent\nStatus: Done\nType: optimization\n")
        self.run_cli("sync", "--write")
        snapshot = self.run_cli("query")
        linked = {row["id"]: (row["status"], row["kind"], row["specs"])
                  for row in snapshot["linked_tasks"]}
        self.assertEqual(linked, {
            "TODO-001": ("进行中", "bug", [number]),
            "TASK-002": ("In progress", "optimization", [number]),
            "TODO-003": ("待办", "bug", [number]),
            "TODO-004": ("已完成", "bug", [number]),
        })
        self.assertEqual(set(snapshot["specs"][0]["tasks"]), set(linked))
        self.assertEqual([row["id"] for row in snapshot["independent_tasks"]], ["TASK-005"])

    def test_blank_task_fields_stop_at_the_line_end(self):
        self.write("docs/todos/TODO-006.md",
                   "# Draft\n状态：  \n类型：bug\n对应 spec 条款：\nSee SPEC-123 in the body.\n")
        self.write("docs/todos/TASK-007.md",
                   "# Empty\nStatus:\nType:\noptimization\nRelated spec clause:\nSPEC-999\n")
        data = self.run_cli("query")
        self.assertEqual(data["linked_tasks"], [])
        self.assertEqual([row["id"] for row in data["independent_tasks"]], ["TODO-006"])
        self.assertIsNone(data["independent_tasks"][0]["status"])
        self.write("docs/todos/TASK-008.md", "# Broken\nRelated ISSUE or spec clause: SPEC-999\n")
        self.assertIn("missing specs", self.run_cli("validate", ok=False))

    def test_indexing_preserves_legacy_chinese_sources(self):
        self.configure()
        spec = "docs/specs/SPEC-015.md"
        task = "docs/todos/TODO-015.md"
        self.write(spec, "# SPEC-015 · 原有规格\n\n## 原始诉求摘要\n\n保留历史输入。\n")
        self.write(task, "# TODO-015 · 修复\n状态：已完成\n类型：bug\n对应 spec 条款：SPEC-015\n")
        source = {p: (self.root / p).read_bytes() for p in (spec, task)}
        self.run_cli("sync", "--write")
        self.assertEqual(source, {p: (self.root / p).read_bytes() for p in source})
        self.assertEqual(self.run_cli("query", "原有规格")["specs"][0]["tasks"], ["TODO-015"])
        self.assertIn("已完成", (self.specs / "SPEC-index.md").read_text(encoding="utf-8"))

    def test_concurrency_and_collision(self):
        self.configure()
        self.write("docs/specs/archive/SPEC-005-old.md", "# Retained legacy record\n")
        with ThreadPoolExecutor(max_workers=6) as pool:
            result = list(pool.map(self.create, ["one", "one", "two", "three", "four", "five"]))
        self.assertEqual(result[0]["id"], result[1]["id"])
        self.assertEqual({row["id"] for row in result}, {f"SPEC-{i:03d}" for i in range(6, 11)})
        self.write("docs/specs/archive/SPEC-006-copy.md", "# Duplicate identity\n")
        self.assertIn("duplicate SPEC id", self.run_cli("validate", ok=False))
        (self.specs / "archive/SPEC-006-copy.md").unlink()
        with (self.specs / "SPEC-006.md").open("a", encoding="utf-8") as source:
            source.write("<<<<<<< HEAD\n")
        self.assertIn("merge conflict", self.run_cli("validate", ok=False))

    def test_user_index_and_branch_identity(self):
        self.configure()
        self.write("docs/specs/SPEC-index.md", "# User index\n")
        self.create("first")
        self.assertIn("user index", self.run_cli("sync", "--write", ok=False))
        self.assertEqual((self.specs / "SPEC-index.md").read_text(encoding="utf-8"), "# User index\n")
        self.configure(indexes="docs/spec-views")
        self.run_cli("sync", "--write")
        def git(*arguments):
            subprocess.run(["git", "-C", str(self.root), *arguments], check=True, capture_output=True)
        git("init")
        git("add", ".")
        git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-m", "fixture")
        self.run_cli("validate", "--baseline", "HEAD")
        self.edit("SPEC-001", uid="another-branch")
        self.assertIn("changed identity", self.run_cli("validate", "--baseline", "HEAD", ok=False))


if __name__ == "__main__":
    unittest.main()
