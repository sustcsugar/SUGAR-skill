"""Offline create-or-link exercise. All data are synthetic and live in memory."""
import argparse
from typing import NamedTuple


class Task(NamedTuple):
    vault: str
    uid: str
    title: str


class Receiver:
    """Sequential model. In 'fixed', lookup and insertion form ONE atomic operation."""

    def __init__(self, drop=0, supports_unique=True):
        self.drop = drop
        self.supports_unique = supports_unique
        self.rows = {}     # receiver id -> task identity, observable by the test
        self.index = {}    # task identity -> receiver id
        self.events = []

    def create(self, key, unique):
        if unique and not self.supports_unique:
            raise ValueError("receiver lacks keyed creation")
        if unique and key in self.index:
            action, rid = "reuse", self.index[key]
        else:
            action, rid = "insert", f"R{len(self.rows) + 1}"
            self.rows[rid] = key
            if unique:
                self.index[key] = rid
        # Fault injection occurs AFTER the durable effect in this model.
        self.events.append(f"{action} {rid} -> " + ("ACK lost" if self.drop else "ACK"))
        if self.drop:
            self.drop -= 1
            raise TimeoutError
        return rid


def link(mode, task, cache, receiver):
    key = (task.vault, task.uid)
    if any(not isinstance(s, str) or not s or s != s.strip() for s in key):
        return "INVALID"
    local = task.title if mode == "baseline" else key
    if local in cache:
        return cache[local]
    keyed = mode == "fixed"
    if keyed and not receiver.supports_unique:
        return "BLOCKED"
    for _ in range(2):     # a bounded experiment, not a production retry policy
        try:
            cache[local] = receiver.create(key, keyed)
            return cache[local]
        except TimeoutError:
            continue
    return "UNKNOWN"       # no receipt, no confirmed local link


def run(mode, trace):
    a = Task("V1", "A", "Review")
    failures = []

    def check(case, actual, expected):
        if actual == expected:
            print(f"PASS {case}  {actual}")
        else:
            print(f"FAIL {case}  got={actual} expected={expected}")
            failures.append(case)

    def pair(case, second, expected, cold=False):
        receiver, cache = Receiver(), {}
        first = link(mode, a, cache, receiver)
        again = link(mode, second, {} if cold else cache, receiver)
        check(case, (first, again, len(receiver.rows)), expected)

    same, distinct = ("R1", "R1", 1), ("R1", "R2", 2)
    pair("AC-1/repeat", a, same)
    pair("AC-1/same-title", a._replace(uid="B"), distinct)
    pair("AC-1/rename", a._replace(title="Recheck"), same)
    pair("AC-1/other-vault", a._replace(vault="V2"), distinct)
    pair("AC-2/restart", a, same, cold=True)

    receiver, cache = Receiver(drop=1), {}
    result = link(mode, a, cache, receiver)
    check("AC-2/lost-ack", (result, len(receiver.rows), len(cache)), ("R1", 1, 1))
    if trace:
        print("  ", " | ".join(receiver.events), "| rows =", receiver.rows)

    receiver, cache = Receiver(drop=2), {}
    result = link(mode, a, cache, receiver)
    check("AC-3/no-receipt", (result, len(receiver.events), len(cache)), ("UNKNOWN", 2, 0))
    # A fresh client submits the SAME key once the model's fault ends.
    result = link(mode, a, {}, receiver)
    check("AC-3/reconcile", (result, len(receiver.rows)), ("R1", 1))

    receiver = Receiver()
    result = link(mode, a._replace(uid=" "), {}, receiver)
    check("AC-3/invalid-id", (result, len(receiver.events)), ("INVALID", 0))

    receiver = Receiver(supports_unique=False)
    result = link(mode, a, {}, receiver)
    check("AC-3/no-capability", (result, len(receiver.events)), ("BLOCKED", 0))

    print(f"{mode}: {len(failures)} failed")
    return int(bool(failures))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("baseline", "local", "fixed"))
    parser.add_argument("--trace", action="store_true", help="show the lost-ACK trace")
    args = parser.parse_args()
    raise SystemExit(run(args.mode, args.trace))
