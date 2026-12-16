"""在套件根目录运行 python3 tests/test_plan.py。仅使用标准库和内存样例。"""
import importlib.util
import json
import random
import re
import subprocess
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
if (HERE / "plan.py").exists():
    SCRIPT = HERE / "plan.py"
    INPUT = HERE / "plan.json"
else:
    SCRIPT = HERE.parent / "skills" / "sugar" / "scripts" / "plan.py"
    INPUT = HERE.parent / "examples" / "schedule" / "plan.json"

spec = importlib.util.spec_from_file_location("sugar_plan", SCRIPT)
planner = importlib.util.module_from_spec(spec)
previous = sys.dont_write_bytecode
try:
    sys.dont_write_bytecode = True
    spec.loader.exec_module(planner)
finally:
    sys.dont_write_bytecode = previous


def invoke(arg, raw=b""):
    return subprocess.run([sys.executable, "-B", str(SCRIPT), str(arg)],
                          input=raw, capture_output=True, timeout=10)


class ScheduleTests(unittest.TestCase):
    def setUp(self):
        self.obj = json.loads(INPUT.read_text(encoding="utf-8"))
        self.tasks = self.obj["tasks"]

    def test_cli_example(self):
        p = invoke(INPUT)
        self.assertEqual(p.returncode, 0, p.stderr)
        self.assertEqual(p.stderr, b"")
        report = p.stdout.decode("utf-8")
        for exact in ["下界 205 分钟", "结束 14:35", "最晚收工 15:15",
                      "11:35–12:00、13:30–13:55", "T-1 → T-2 → T-5 → T-6"]:
            self.assertIn(exact, report)
        self.tasks.reverse()
        self.assertEqual(report.strip(), planner.schedule(self.obj)[0])

    def test_blocked_propagation(self):
        self.tasks[1].update(status="blocked", reason="等待许可证")
        p = invoke("-", json.dumps(self.obj).encode())
        self.assertEqual(p.returncode, 1)
        report = p.stdout.decode("utf-8")
        for exact in ["未排入 3 项", "等待许可证", "等待 T-2", "等待 T-5", "10:45–11:35"]:
            self.assertIn(exact, report)

    def test_done_occupies_no_time(self):
        self.tasks[0]["status"] = "done"
        report, code = planner.schedule(self.obj)
        self.assertEqual(code, 0)
        self.assertIn("下界 185 分钟", report)
        self.assertIn("09:30–11:05", report)
        for task in self.tasks:
            task["status"] = "done"
        report, code = planner.schedule(self.obj)
        self.assertEqual(code, 0)
        self.assertIn("下界 0 分钟", report)
        self.assertIn("预计结束 —", report)

    def test_no_split_across_lunch(self):
        self.tasks[4]["split"] = False
        report, code = planner.schedule(self.obj)
        self.assertEqual(code, 0)
        self.assertIn("13:30–14:20", report)
        self.assertIn("结束 15:00", report)

    def test_missing_contiguous_slot(self):
        self.tasks[1]["minutes"] = 136
        report, code = planner.schedule(self.obj)
        self.assertEqual(code, 1)
        self.assertIn("缺连续空档", report)
        self.assertIn("未排入 3 项", report)

    def test_deadline_and_buffer(self):
        self.obj["deadline"] = "14:34"
        self.obj["buffer"] = 0
        report, code = planner.schedule(self.obj)
        self.assertEqual(code, 1)
        self.assertIn("超总截止", report)
        self.assertNotIn("侵入缓冲", report)
        self.obj.update(deadline="14:35", buffer=0)
        self.assertEqual(planner.schedule(self.obj)[1], 0)
        self.obj["buffer"] = 1
        report, code = planner.schedule(self.obj)
        self.assertEqual(code, 1)
        self.assertIn("侵入缓冲", report)
        self.assertNotIn("超总截止", report)
        self.obj.update(deadline="13:35", buffer=10)
        self.assertIn("最晚收工 11:55", planner.schedule(self.obj)[0])

    def test_due_priority(self):
        self.tasks[3]["due"] = "10:40"
        report, code = planner.schedule(self.obj)
        self.assertEqual(code, 0)
        self.assertIn("09:50–10:40", report)
        self.tasks[3]["due"] = "10:39"
        report, code = planner.schedule(self.obj)
        self.assertEqual(code, 1)
        self.assertIn("超任务截止 10:39", report)

    def test_interrupt_case_from_guide(self):
        self.obj["windows"][0][0] = "10:45"
        self.tasks[0]["status"] = self.tasks[2]["status"] = "done"
        self.tasks[1]["minutes"] = 40
        self.tasks.append(dict(id="T-7", title="插单", minutes=35, due="11:20",
                               resources=["分析代理"]))
        report, code = planner.schedule(self.obj)
        self.assertEqual(code, 1)
        self.assertIn("13:30–14:20", report)
        self.assertIn("未排入 1 项", report)
        self.tasks[3]["split"] = True
        report, code = planner.schedule(self.obj)
        self.assertEqual(code, 0)
        self.assertIn("11:20–12:00、13:30–13:40", report)
        self.assertIn("结束 15:10", report)

    def test_bad_input(self):
        for obj, field, item in [
            (self.obj, "windows", [["09:00", "10:00"], ["09:30", "11:00"]]),
            (self.obj, "deadline", "24:00"), (self.obj, "buffer", -1),
            (self.obj, "date", "2026-02-29"), (self.obj, "resources", ["x", "x"]),
            (self.tasks[1], "minutes", True), (self.tasks[1], "split", "false"),
            (self.tasks[1], "id", "T-1"), (self.tasks[1], "status", "done"),
            (self.tasks[2], "after", ["T-8"]), (self.tasks[2], "after", ["T-1", "T-1"]),
            (self.tasks[2], "resources", ["未声明"]), (self.tasks[2], "status", "blocked"),
            (self.tasks[2], "unknown", 99),
        ]:
            with self.subTest(field=field, value=item):
                old = dict(obj)
                obj[field] = item
                with self.assertRaises(ValueError):
                    planner.schedule(self.obj)
                obj.clear()
                obj.update(old)

    def test_cli_cycle_and_malformed(self):
        self.tasks[0]["after"] = ["T-6"]
        for raw in [b'{"a":1,"a":2}', b'[]', b'{', b'\xff', json.dumps(self.obj).encode()]:
            with self.subTest(input=raw[:10]):
                p = invoke("-", raw)
                self.assertEqual(p.returncode, 2)
                self.assertEqual(p.stdout, b"")
                self.assertIn("输入错误", p.stderr.decode())
                self.assertNotIn(b"Traceback", p.stderr)
        self.assertIn("依赖成环", p.stderr.decode())

    def test_random_dag_feasibility(self):
        rng = random.Random(41)
        pool = self.obj["resources"]
        windows = set(range(570, 720)) | set(range(810, 945))
        for _ in range(60):
            tasks = {}
            for i in range(1, 13):
                k = "W" + str(i)
                tasks[k] = dict(id=k, title="task", minutes=rng.randint(5, 60),
                                resources=rng.sample(pool, rng.randint(1, 2)),
                                after=[p for p in tasks if rng.random() < 0.15],
                                split=rng.choice([True, False]))
            self.obj["tasks"] = list(tasks.values())
            report, code = planner.schedule(self.obj)
            busy = {r: set() for r in pool}
            ends = {}
            for row in report.splitlines():
                if not row.startswith("| W"):
                    continue
                k, _, _, _, periods, _ = row[2:-2].split(" | ")
                task = tasks[k]
                if periods == "—":
                    self.assertEqual(code, 1)
                    continue
                times = set()
                for a, b in re.findall(r"(\d\d:\d\d)–(\d\d:\d\d)", periods):
                    times.update(range(planner.clock(a), planner.clock(b)))
                self.assertEqual(len(times), task["minutes"])
                self.assertTrue(times <= windows)
                if not task["split"]:
                    self.assertEqual(len(times), max(times) - min(times) + 1)
                for p in task["after"]:
                    self.assertLessEqual(ends[p], min(times))
                for r in task["resources"]:
                    self.assertFalse(busy[r] & times)
                    busy[r] |= times
                ends[k] = max(times) + 1
            if code == 0:
                self.assertEqual(len(tasks), len(ends))
                self.assertLessEqual(max(ends.values()), 915)


if __name__ == "__main__":
    unittest.main(verbosity=2)
