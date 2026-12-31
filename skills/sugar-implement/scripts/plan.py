"""SUGAR single-day scheduler. Standard library only; reads input and prints Markdown."""
import argparse
import bisect
import datetime
import heapq
import html
import json
import re
import sys
from pathlib import Path


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def unique_keys(pairs):
    obj = {}
    for key, value in pairs:
        check(key not in obj, f"Duplicate JSON key {key!r}")
        obj[key] = value
    return obj


def fields(obj, required, optional, label):
    check(isinstance(obj, dict), f"{label} must be an object")
    missing = sorted(required - obj.keys())
    extra = sorted(obj.keys() - required - optional)
    check(not missing, f"{label} missing fields {missing}")
    check(not extra, f"{label} unknown fields {extra}")


def clock(value):
    check(isinstance(value, str) and
          re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", value),
          f"Time {value!r} must be between 00:00 and 23:59")
    return int(value[:2]) * 60 + int(value[3:])


def fmt(t):
    return f"{t // 60:02d}:{t % 60:02d}"


def word(s):
    return (isinstance(s, str) and s and s == s.strip() and
            s.isprintable() and len(s) <= 200)


def names(items, label, empty=False):
    check(isinstance(items, list) and (items or empty) and all(map(word, items)),
          f"{label} must be an array of names without empty values, surrounding whitespace, or control characters")
    check(len(set(items)) == len(items), f"{label} contains duplicate values")
    return set(items)


def parse(obj):
    fields(obj, {"date", "windows", "deadline", "resources", "tasks"}, {"buffer"}, "Plan")
    date = obj["date"]
    check(isinstance(date, str) and re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", date),
          "date must use YYYY-MM-DD")
    try:
        datetime.date.fromisoformat(date)
    except ValueError:
        raise ValueError("date is not a valid calendar date") from None
    slots = []
    check(isinstance(obj["windows"], list) and obj["windows"], "windows must not be empty")
    for w in obj["windows"]:
        check(isinstance(w, list) and len(w) == 2, "Each window must be [start, end]")
        start, stop = map(clock, w)
        check(start < stop and (not slots or start > slots[-1]),
              "Windows must be same-day, positive-length, ordered, and non-overlapping")
        slots.extend(range(start, stop))
    end = clock(obj["deadline"])
    capacity = bisect.bisect_left(slots, end)
    reserve = obj.get("buffer", 0)
    check(capacity > 0, "No working time before the deadline")
    check(type(reserve) is int and 0 <= reserve < capacity,
          f"buffer must be a non-negative integer smaller than the {capacity} working minutes before the deadline")
    limit = capacity - reserve
    pool = names(obj["resources"], "resources")
    check(isinstance(obj["tasks"], list) and obj["tasks"], "tasks must be a non-empty array")
    tasks = {}
    for idx, t in enumerate(obj["tasks"], 1):
        fields(t, {"id", "title", "minutes", "resources"},
               {"after", "split", "due", "status", "reason"}, f"Task {idx}")
        k = t["id"]
        check(isinstance(k, str) and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,63}", k),
              f"Task {idx} id must be a short identifier starting with an alphanumeric character")
        check(k not in tasks, f"Duplicate task id {k}")
        check(word(t["title"]), f"{k} has an invalid title")
        check(type(t["minutes"]) is int and t["minutes"] > 0,
              f"{k} minutes must be a positive integer")
        used = names(t["resources"], f"{k} resources")
        check(used <= pool, f"{k} uses undeclared resources {sorted(used - pool)}")
        names(t.get("after", []), f"{k} after", empty=True)
        check(type(t.get("split", False)) is bool, f"{k} split must be a boolean")
        status = t.get("status", "todo")
        check(status in ("todo", "done", "blocked"), f"{k} status is invalid")
        if status == "blocked":
            check(word(t.get("reason")), f"{k} must provide reason when blocked")
        else:
            check("reason" not in t, f"{k} non-blocked task must omit reason")
        tasks[k] = dict(t, after=t.get("after", []), status=status,
                        due=clock(t.get("due", obj["deadline"])))
    for k, t in tasks.items():
        for p in t["after"]:
            check(p in tasks, f"{k} prerequisite {p!r} does not exist")
            check(t["status"] != "done" or tasks[p]["status"] == "done",
                  f"{k} is marked done but prerequisite {p} is not done")
    return slots, tasks, capacity, limit


def graph(tasks):
    children = {k: [] for k in tasks}
    for k, t in tasks.items():
        for p in t["after"]:
            children[p].append(k)
    return children


def order(tasks, children, rank):
    degree = {k: len(t["after"]) for k, t in tasks.items()}
    ready = [(rank(k), k) for k in tasks if degree[k] == 0]
    heapq.heapify(ready)
    result = []
    while ready:
        _, k = heapq.heappop(ready)
        result.append(k)
        for c in children[k]:
            degree[c] -= 1
            if degree[c] == 0:
                heapq.heappush(ready, (rank(c), c))
    left = sorted(k for k in tasks if degree[k])
    check(not left, f"Dependency cycle involving {left}")
    return result


def priorities(tasks, slots, limit):
    children = graph(tasks)
    topo = order(tasks, children, lambda k: 0)
    longest, next_id, latest = {}, {}, {}
    for k in reversed(topo):
        t = tasks[k]
        if t["status"] == "done":
            continue
        # Latest completion permitted by dependencies, measured in working minutes.
        bound = min(limit, bisect.bisect_left(slots, t["due"]))
        longest[k] = t["minutes"]
        for c in sorted(children[k]):
            bound = min(bound, latest[c] - tasks[c]["minutes"])
            if t["minutes"] + longest[c] > longest[k]:
                longest[k] = t["minutes"] + longest[c]
                next_id[k] = c
        latest[k] = bound
    path = []
    if longest:
        key = min(longest, key=lambda k: (-longest[k], k))
        while key is not None:
            path.append(key)
            key = next_id.get(key)
    queue = order(tasks, children, lambda k: (latest.get(k, -1), -longest.get(k, 0)))
    return queue, path, max(longest.values(), default=0)


def segments(t, slots, start, busy):
    result = []
    left = t["minutes"]
    for m in slots:
        if m < start or any(m in busy[r] for r in t["resources"]):
            continue
        if not result or m != result[-1][1]:
            if not t.get("split", False):
                result = []
                left = t["minutes"]
            result.append([m, m + 1])
        else:
            result[-1][1] += 1
        left -= 1
        if not left:
            return result
    return []


def safe(s):
    return re.sub(r"([\\`*_{}\[\]()|!~])", r"\\\1", html.escape(s, quote=False))


def schedule(obj):
    slots, tasks, capacity, limit = parse(obj)
    queue, path, bound = priorities(tasks, slots, limit)
    cutoff = slots[limit - 1] + 1
    deadline = clock(obj["deadline"])
    busy = {r: set() for r in obj["resources"]}
    finish, missing, rows = {}, {}, []
    flags = set()
    for k in queue:
        t = tasks[k]
        label = []
        blocks = []
        parents = [p for p in t["after"] if p in missing]
        if t["status"] == "done":
            finish[k] = 0
            label.append("Completed; no time used")
        else:
            if t["status"] == "blocked":
                label.append("External block: " + safe(t["reason"]))
            if parents:
                label.append("Waiting for " + ", ".join(parents))
            if not label:
                start = max((finish[p] for p in t["after"]), default=0)
                blocks = segments(t, slots, start, busy)
                if not blocks:
                    label.append("Insufficient window capacity" if t.get("split") else "No contiguous slot")
            if not blocks:
                missing[k] = True
                flags.add("unscheduled")
            else:
                for a, b in blocks:
                    for r in t["resources"]:
                        busy[r].update(range(a, b))
                finish[k] = blocks[-1][1]
                if finish[k] > deadline:
                    label.append("Past overall deadline")
                if finish[k] > t["due"] and t["due"] < deadline:
                    label.append("Past task deadline " + fmt(t["due"]))
                if finish[k] > cutoff and capacity > limit:
                    label.append("Uses buffer")
                flags.update(label)
        spans = ", ".join(f"{fmt(a)}-{fmt(b)}" for a, b in blocks)
        resources = ", ".join(map(safe, t["resources"]))
        row = (f"| {k} | {safe(t['title'])} | {resources} | {t['minutes']} | "
               f"{spans or '-'} | {'; '.join(label) or 'Scheduled'} |")
        rows.append((blocks[0][0] if blocks else (-1 if k in finish else 1440), k, row))
    last = max(finish.values(), default=0)
    text = [
        f"## {obj['date']} Single-Day Schedule (local time)", "",
        f"- Deadline {fmt(deadline)}; {capacity} working minutes before deadline; "
        f"buffer {capacity - limit} minutes; latest planned finish {fmt(cutoff)}.",
        f"- Remaining dependency-chain lower bound: {bound} minutes "
        f"({' -> '.join(path) or 'no unfinished tasks'}). Ignores resource contention, breaks, and external waits.",
        f"- Status: {'needs adjustment (' + ', '.join(sorted(flags)) + ')' if flags else 'schedulable'}. "
        f"Scheduled work ends {fmt(last) if last else '-'}; {len(missing)} unscheduled.",
        "", "| ID | Work | Resources | Estimate (min) | Planned Window | Assessment |",
        "|---|---|---|---:|---|---|",
        *(row for _, _, row in sorted(rows)), "",
        "Estimate only; no calendar or task was created. Completed work was not verified.",
    ]
    return "\n".join(text), int(bool(flags))


def main():
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="backslashreplace")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""Sample: ../assets/plan.json; details: ../references/schedule.md (relative to this script).
Required task fields: id, title, minutes, resources. Optional: after, split, due, status.
status defaults to todo. done means accepted. blocked requires reason and propagates along after.
due is a per-task HH:MM deadline. split defaults to false; contiguous work cannot cross windows.
Exit 0: schedulable; 1: unscheduled, blocked, buffer use, or overrun; 2: invalid input.""")
    parser.add_argument("input", help="UTF-8 JSON path, or - to read standard input")
    args = parser.parse_args()
    try:
        raw = sys.stdin.buffer.read() if args.input == "-" else Path(args.input).read_bytes()
        obj = json.loads(raw.decode("utf-8-sig"), object_pairs_hook=unique_keys)
        result, code = schedule(obj)
    except (ValueError, OSError, RecursionError) as exc:
        print(f"Invalid input; nothing scheduled. {exc}", file=sys.stderr)
        return 2
    print(result)
    return code


if __name__ == "__main__":
    sys.exit(main())
