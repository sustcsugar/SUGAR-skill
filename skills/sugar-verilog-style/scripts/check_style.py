"""Check hand-written Verilog layout. Does not rewrite sources."""
import argparse
import os
import re
import sys
from pathlib import Path

PORT = re.compile(r"    (?:input|output|inout)\s+(?:wire|reg)\s+(?:(?:un)?signed\s+)?"
                  r"(?:\[[^]]+\]\s+)?(?P<name>\w+)\s*(?P<comma>,?)")
BIND = re.compile(r" *\.\w+ +(?P<open>\().*\),?")
MODULE = re.compile(r"^module\s+(\w+)", re.M)


def top_level(text):
    """Ignore commas and semicolons in concatenations, ranges and for headers."""
    depth = 0
    for char in text:
        if char in "([{":
            depth += 1
        elif char in ")]}":
            depth = max(0, depth - 1)
        elif not depth:
            yield char


def violations(path, text, instance):
    header = False
    name_column = comma_column = binding_column = None
    sv = path.suffix.lower() in (".sv", ".svh")
    if not sv and (f"Filename    : {path.name}" not in text[:400] or "Description :" not in text[:400]):
        yield 1, "missing file name or description"
    if path.suffix.lower() == ".v":
        guards = re.findall(r"^`default_nettype\s+(\w+)", text, re.M)
        if guards != ["none", "wire"]:
            yield 1, "bracket modules with default_nettype none / wire"

    # Preserve line numbers and columns while masking comments and strings.
    masked = re.sub(r'"(?:\\.|[^"\\])*"|//[^\n]*|/\*.*?\*/',
                    lambda m: re.sub(r'[^\n]', ' ', m[0]), text, flags=re.S)
    lines = masked.splitlines()
    continuation = False
    for number, raw in enumerate(text.splitlines(), 1):
        line = lines[number - 1].rstrip()
        if "\t" in raw or raw != raw.rstrip() or len(raw) > 120:
            yield number, "use spaces, no trailing whitespace and at most 120 columns"
        if not line:
            continue
        indent = len(line) - len(line.lstrip())
        if (not continuation or line.lstrip().startswith(".")) and indent % 4:
            yield number, "indent blocks by multiples of four spaces"
        continuation = line.endswith((",", "&&", "||", ":", "+", "-", "=", "?", "(", "{"))
        if sv:
            continue
        if MODULE.match(line):
            header = True
            name_column = comma_column = None
        if header and re.search(r"\b(input|output|inout)\b", line):
            port = PORT.fullmatch(line)
            if not port:
                yield number, "use one explicitly typed port per line"
            else:
                if name_column is None:
                    name_column = port.start("name")
                if port.start("name") != name_column:
                    yield number, "align port names"
                if port["comma"]:
                    if comma_column is None:
                        comma_column = port.start("comma")
                    if port.start("comma") != comma_column:
                        yield number, "align port commas"
        if header and ";" in line:
            header = False
        if line.lstrip().startswith("."):
            binding = BIND.fullmatch(line)
            if not binding or "," in top_level(line.rstrip(",")):
                yield number, "one named connection per line"
            elif binding_column is None:
                binding_column = binding.start("open")
            elif binding.start("open") != binding_column:
                yield number, "align connection parentheses"
        else:
            binding_column = None
        if line.lstrip().startswith("`define"):
            continue
        flat = "".join(top_level(line))
        if flat.count(";") > 1:
            yield number, "split statements onto separate lines"
        if re.match(r"\s*(reg|wire|integer|genvar|localparam|parameter)\s", line) and "," in flat.rstrip(","):
            yield number, "declare one object per line"

    if sv:
        return
    # Limit this check to modules defined in this project. Do not flag tasks.
    code = masked
    for match in instance.finditer(code):
        for args in match.groups():
            if args and args.strip() and not args.lstrip().startswith("."):
                yield code.count("\n", 0, match.start()) + 1, "use named parameter and port connections"
                break


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("paths", nargs="+", type=Path)
    parser.add_argument("--encoding", default="utf-8-sig")
    args = parser.parse_args()
    skip = {".git", "build", "out", "vendor", "third_party", "generated",
            "ip_user_files", "xsim.dir", ".xil", "node_modules"}
    paths = set()
    def report(error):
        parser.error(str(error))
    for root in args.paths:
        if root.is_symlink():
            continue
        if root.is_file():
            paths.add(root)
        elif root.is_dir():
            for folder, dirs, names in os.walk(root, onerror=report):
                dirs[:] = [d for d in dirs if d.lower() not in skip]
                paths.update(Path(folder) / name for name in names)
        else:
            parser.error(f"Cannot find {root}")
    files = {}
    for p in sorted(paths):
        if p.suffix.lower() in (".v", ".vh", ".sv", ".svh") and not p.is_symlink():
            try:
                files[p] = p.read_text(encoding=args.encoding)
            except (OSError, UnicodeError, LookupError) as error:
                parser.error(f"{p}: {error}")
    if not files:
        parser.error("No HDL files found")
    modules = {name for text in files.values() for name in MODULE.findall(text)}
    names = "|".join(map(re.escape, sorted(modules))) or "(?!)"
    instance = re.compile(r"^ *(?:" + names +
                          r")\s+(?:#\s*\(([^;]*?)\)\s*)?\w+\s*\(([^;]*)\)\s*;", re.M)
    errors = 0
    for path, text in files.items():
        for number, reason in violations(path, text, instance):
            print(f"{path}:{number}: {reason}")
            errors += 1
    print(f"{'FAIL' if errors else 'PASS'} Verilog style: {len(files)} files, {errors} violations")
    return int(errors != 0)


if __name__ == "__main__":
    sys.exit(main())
