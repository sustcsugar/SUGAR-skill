#!/usr/bin/env python3
"""SUGAR 单日排期。仅使用标准库，只读输入并打印 Markdown。"""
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
        check(key not in obj, f"JSON 字段重复 {key!r}")
        obj[key] = value
    return obj


def fields(obj, required, optional, label):
    check(isinstance(obj, dict), f"{label} 应为对象")
    missing = sorted(required - obj.keys())
    extra = sorted(obj.keys() - required - optional)
    check(not missing, f"{label} 缺字段 {missing}")
    check(not extra, f"{label} 未知字段 {extra}")


def clock(value):
    check(isinstance(value, str) and
          re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", value),
          f"时间 {value!r} 应使用 00:00 至 23:59")
    return int(value[:2]) * 60 + int(value[3:])


def fmt(t):
    return f"{t // 60:02d}:{t % 60:02d}"


def word(s):
    return (isinstance(s, str) and s and s == s.strip() and
            s.isprintable() and len(s) <= 200)


def names(items, label, empty=False):
    check(isinstance(items, list) and (items or empty) and all(map(word, items)),
          f"{label} 应是名称数组，请检查空值、空白或控制字符")
    check(len(set(items)) == len(items), f"{label} 中出现重复值")
    return set(items)


def parse(obj):
    fields(obj, {"date", "windows", "deadline", "resources", "tasks"}, {"buffer"}, "计划")
    date = obj["date"]
    check(isinstance(date, str) and re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", date),
          "date 应为 YYYY-MM-DD")
    try:
        datetime.date.fromisoformat(date)
    except ValueError:
        raise ValueError("date 不是有效日期") from None
    slots = []
    check(isinstance(obj["windows"], list) and obj["windows"], "windows 不能为空")
    for w in obj["windows"]:
        check(isinstance(w, list) and len(w) == 2, "每个窗口应为 [开始, 结束]")
        start, stop = map(clock, w)
        check(start < stop and (not slots or start > slots[-1]),
              "窗口必须同日、正向、有序、无重叠")
        slots.extend(range(start, stop))
    end = clock(obj["deadline"])
    capacity = bisect.bisect_left(slots, end)
    reserve = obj.get("buffer", 0)
    check(capacity > 0, "截止前没有工作时间")
    check(type(reserve) is int and 0 <= reserve < capacity,
          f"buffer 应为非负整数且小于截止前的 {capacity} 个工作分钟")
    limit = capacity - reserve
    pool = names(obj["resources"], "resources")
    check(isinstance(obj["tasks"], list) and obj["tasks"], "tasks 应为非空数组")
    tasks = {}
    for idx, t in enumerate(obj["tasks"], 1):
        fields(t, {"id", "title", "minutes", "resources"},
               {"after", "split", "due", "status", "reason"}, f"任务 {idx}")
        k = t["id"]
        check(isinstance(k, str) and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,63}", k),
              f"任务 {idx} 的 id 需为字母数字开头的短标识")
        check(k not in tasks, f"任务 id 重复 {k}")
        check(word(t["title"]), f"{k} 的 title 无效")
        check(type(t["minutes"]) is int and t["minutes"] > 0,
              f"{k} 的 minutes 必须是正整数")
        used = names(t["resources"], f"{k} resources")
        check(used <= pool, f"{k} 使用未声明资源 {sorted(used - pool)}")
        names(t.get("after", []), f"{k} after", empty=True)
        check(type(t.get("split", False)) is bool, f"{k} 的 split 必须是布尔值")
        status = t.get("status", "todo")
        check(status in ("todo", "done", "blocked"), f"{k} 的 status 无效")
        if status == "blocked":
            check(word(t.get("reason")), f"{k} 阻塞时必须给出 reason")
        else:
            check("reason" not in t, f"{k} 非阻塞任务应去掉 reason")
        tasks[k] = dict(t, after=t.get("after", []), status=status,
                        due=clock(t.get("due", obj["deadline"])))
    for k, t in tasks.items():
        for p in t["after"]:
            check(p in tasks, f"{k} 的前置任务 {p!r} 不存在")
            check(t["status"] != "done" or tasks[p]["status"] == "done",
                  f"{k} 标记已完成，但前置 {p} 未完成")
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
    check(not left, f"依赖成环，涉及环或其下游 {left}")
    return result


def priorities(tasks, slots, limit):
    children = graph(tasks)
    topo = order(tasks, children, lambda k: 0)
    longest, next_id, latest = {}, {}, {}
    for k in reversed(topo):
        t = tasks[k]
        if t["status"] == "done":
            continue
        # 仅考虑依赖的最迟完成时刻，按工作分钟计。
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
            label.append("已完成，未占时")
        else:
            if t["status"] == "blocked":
                label.append("外部阻塞 " + safe(t["reason"]))
            if parents:
                label.append("等待 " + "、".join(parents))
            if not label:
                start = max((finish[p] for p in t["after"]), default=0)
                blocks = segments(t, slots, start, busy)
                if not blocks:
                    label.append("窗口容量不足" if t.get("split") else "缺连续空档")
            if not blocks:
                missing[k] = True
                flags.add("未排入")
            else:
                for a, b in blocks:
                    for r in t["resources"]:
                        busy[r].update(range(a, b))
                finish[k] = blocks[-1][1]
                if finish[k] > deadline:
                    label.append("超总截止")
                if finish[k] > t["due"] and t["due"] < deadline:
                    label.append("超任务截止 " + fmt(t["due"]))
                if finish[k] > cutoff and capacity > limit:
                    label.append("侵入缓冲")
                flags.update(label)
        spans = "、".join(f"{fmt(a)}–{fmt(b)}" for a, b in blocks)
        resources = "、".join(map(safe, t["resources"]))
        row = (f"| {k} | {safe(t['title'])} | {resources} | {t['minutes']} | "
               f"{spans or '—'} | {'，'.join(label) or '已排入'} |")
        rows.append((blocks[0][0] if blocks else (-1 if k in finish else 1440), k, row))
    last = max(finish.values(), default=0)
    text = [
        f"## {obj['date']} 单日排期（当地时间）", "",
        f"- 截止 {fmt(deadline)}，截止前 {capacity} 个工作分钟，"
        f"预留 {capacity - limit} 分钟，计划最晚收工 {fmt(cutoff)}。",
        f"- 剩余依赖链下界 {bound} 分钟（{' → '.join(path) or '无未完任务'}）。"
        "忽略资源冲突、休息和外部等待。",
        f"- 状态为{'需调整（' + '、'.join(sorted(flags)) + '）' if flags else '可排'}。"
        f"排入部分预计结束 {fmt(last) if last else '—'}，未排入 {len(missing)} 项。",
        "", "| 编号 | 工作 | 资源 | 估时（分） | 计划时段 | 判断 |",
        "|---|---|---|---:|---|---|",
        *(row for _, _, row in sorted(rows)), "",
        "按约束估排，未创建日历或任务。标为已完成的工作未在此核验。",
    ]
    return "\n".join(text), int(bool(flags))


def main():
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="backslashreplace")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""样本见 ../assets/plan.json，详情见 ../references/schedule.md（相对本脚本）。
任务必填 id、title、minutes、resources。可选 after、split、due、status。
status 默认为 todo。done 已验收。blocked 须给 reason，阻塞沿 after 传播。
due 为单项 HH:MM 截止。split 默认 false，连续任务不能跨窗口。
退出 0 可排，1 未排入、阻塞、侵入缓冲或超时，2 输入错误。""")
    parser.add_argument("input", help="UTF-8 JSON 路径，或 - 从标准输入读取")
    args = parser.parse_args()
    try:
        raw = sys.stdin.buffer.read() if args.input == "-" else Path(args.input).read_bytes()
        obj = json.loads(raw.decode("utf-8-sig"), object_pairs_hook=unique_keys)
        result, code = schedule(obj)
    except (ValueError, OSError, RecursionError) as exc:
        print(f"输入错误，未排期。{exc}", file=sys.stderr)
        return 2
    print(result)
    return code


if __name__ == "__main__":
    sys.exit(main())
