"""Check the Chinese reading copies against the registered English skills."""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote

from install import ROOT, guard_skill_path, registry
from suite_dependencies import calls_assets

REVIEW = 'tools/translation-review.json'
PLAN = 'sugar-implement/assets/plan.json'
CHINESE = re.compile(r'[\u3400-\u9fff]')
FENCE = re.compile(r'^ {0,3}(```|~~~)[^\n]*\n.*?^ {0,3}\1[ \t]*$', re.M | re.S)
LINK = re.compile(r'\]\(([^)\n]+)\)')
SKILL = re.compile(r'(?<![a-z0-9-])sugar-[a-z0-9]+(?:-[a-z0-9]+)*')


def check(ok, message):
    if not ok:
        raise ValueError(message)


def files(base):
    """Walk ordinary directories only. Keep code, data and tests in skills/."""
    guard_skill_path(base)
    pending = [base]
    while pending:
        for path in pending.pop().iterdir():
            guard_skill_path(path)
            if path.name in {'.DS_Store', '__pycache__'}:
                continue
            if path.is_dir():
                pending.append(path)
            else:
                check(path.is_file(), f'Expected a regular file: {path}')
                yield path.relative_to(base).as_posix()


def translated(key):
    return key.endswith(('.md', '.yaml')) or key == PLAN


def fingerprint(path):
    return hashlib.sha256(path.read_bytes().replace(b'\r\n', b'\n')).hexdigest()


def links(root, path, text):
    result = []
    prose = FENCE.sub('', text)
    for url in LINK.findall(prose) + re.findall(r'^ {0,3}\[[^\n\]]+\]:[ \t]+(\S+)', prose, re.M):
        if url.startswith(('https://', 'http://')):
            result.append(url)
            continue
        relative = unquote(url.split('#', 1)[0])
        check(not Path(relative).is_absolute(), f'Absolute link in {path}: {url}')
        target = (path.parent / relative).resolve() if relative else path
        check(target.is_relative_to(root) and (target.is_file() or target == root/'skills'),
              f'Broken or external link in {path}: {url}')
        result.append(target.relative_to(root).as_posix())
    return sorted(result)


def contract(text):
    """Ignore translated prose and the longer paths to shared English files."""
    prose = FENCE.sub('', text)
    return (
        set(SKILL.findall(LINK.sub(']', prose))),
        set(re.findall(r'(?<!\w)--[a-z][a-z0-9-]*', text)),
        re.findall(r'\b(?:RTL|UVM)-[A-Z]+-\d+\b', text),
        re.findall(r'^(#{1,6}) ', prose, re.M),
        [row.count('|') for row in prose.splitlines() if row.startswith('|')],
        len(re.findall(r'^- \[[ x]\]', prose, re.M)),
    )


def metadata(source, chinese, fields, key):
    # These files use one line per scalar. Keep policy, name and all other
    # non-translated entries identical, including the order of the fields.
    for field in fields:
        pattern = re.compile(rf'^([ \t]*{field}: )[^\n]+$', re.M)
        values = [m.group() for m in pattern.finditer(chinese)]
        if field != 'default_prompt' or values:
            check(len(values) == 1 and CHINESE.search(values[0]), f'Missing Chinese {field}: {key}')
        source = pattern.sub(r'\1', source)
        chinese = pattern.sub(r'\1', chinese)
    check(source == chinese, f'Metadata or invocation policy changed: {key}')


def plan(source, chinese):
    """Only display titles and a consistent renaming of resources may vary."""
    en, zh = json.loads(source), json.loads(chinese)
    names = dict(zip(zh['resources'], en['resources'], strict=True))
    check(len(names) == len(en['resources']) and all(CHINESE.search(x) for x in names),
          f'Duplicate or untranslated resource: {PLAN}')
    zh['resources'] = en['resources']
    for a, b in zip(en['tasks'], zh['tasks'], strict=True):
        check(CHINESE.search(b['title']), f'Missing task translation: {PLAN}')
        b['title'] = a['title']
        b['resources'] = [names.get(r) for r in b['resources']]
    check(en == zh, f'Schedule template changed behavior: {PLAN}')


def check_pair(root, key, graph):
    en, zh = root/'skills'/key, root/'skills-zh'/key
    source, chinese = (p.read_text(encoding='utf8') for p in (en, zh))
    check(CHINESE.search(chinese) and source != chinese, f'Missing Chinese text: {key}')
    if key == PLAN:
        return plan(source, chinese)
    if key.endswith('/agents/openai.yaml'):
        metadata(source, chinese, ('short_description', 'default_prompt'), key)
        check(set(SKILL.findall(source)) == set(SKILL.findall(chinese)), f'Prompt mismatch: {key}')
        return
    name = key.split('/')[0]
    check(contract(source) == contract(chinese), f'Check skill names, flags, rule IDs, sections or tables: {key}')
    expected = []
    for url in links(root, en, source):
        if url.startswith('skills/') and translated(url[7:]):
            url = 'skills-zh/' + url[7:]
        expected.append(url)
    if key == name+'/SKILL.md':
        expected.extend(['skills/'+key, 'skills-zh/README.md'])
        if (en.parent/'LICENSE').is_file():
            expected.append(f'skills/{name}/LICENSE')
        header, body = chinese.split('\n---\n', 1)
        metadata(source.split('\n---\n', 1)[0], header, ('description',), key)
        _, _, instructions = body.strip().partition('\n\n')
        check('name: '+name in header.splitlines() and CHINESE.search(LINK.sub('', instructions)),
              f'Entry name or Chinese body missing: {key}')
        deps = graph[name]
        required = deps.get('required', [])
        check(calls_assets(instructions) == ('sugar-assets' in required), f'Asset call mismatch: {key}')
        check(set(required + deps.get('optional', [])) <= set(SKILL.findall(LINK.sub('', instructions))),
              f'Missing dependency in {key}')
    check(sorted(expected) == links(root, zh, chinese), f'Different link targets: {key}')


def inspect(root):
    graph = registry(root)['skills']
    en, zh = root/'skills', root/'skills-zh'
    sources = set(files(en))
    copies = set(files(zh))
    expected = {key for key in sources if translated(key)} | {'README.md'}
    check({key.split('/')[0] for key in sources} == set(graph), 'Check skills.json and skills/')
    check(copies == expected, f'Missing or unexpected Chinese files: {sorted(expected ^ copies)}')
    index = zh/'README.md'
    navigation = links(root, index, index.read_text(encoding='utf8'))
    guide = (zh/'sugar-go/SKILL.md').read_text(encoding='utf8')
    recommended = set(re.findall(r'\$(sugar-[a-z0-9]+(?:-[a-z0-9]+)*)', guide))
    check(recommended - {'sugar-go'} == set(graph) - {'sugar-go'}, 'Check Chinese navigation in sugar-go')
    for name in graph:
        check(f'{name}/agents/openai.yaml' in copies, f'Missing agent metadata: {name}')
        for folder in ('skills', 'skills-zh'):
            check(navigation.count(f'{folder}/{name}/SKILL.md') == 1, f'Check Chinese index: {name}')
    result = {}
    for key in sorted(sources):
        result[key] = {'en': fingerprint(en/key)}
        if key.endswith('/SKILL.md'):
            deps = json.dumps(graph[key.split('/')[0]], sort_keys=True).encode()
            result[key]['dependencies'] = hashlib.sha256(deps).hexdigest()
        if translated(key):
            check_pair(root, key, graph)
            result[key]['zh'] = fingerprint(zh/key)
    return result


def changes(old, current):
    return sorted(k for k in old.keys() | current.keys() if old.get(k) != current.get(k))


def review(root, names=(), unchanged=False):
    current = inspect(root)
    path = root/REVIEW
    guard_skill_path(path)
    old = json.loads(path.read_text(encoding='utf8')) if path.exists() else {}
    if names:
        unknown = set(names) - {k.split('/')[0] for k in old.keys() | current.keys()}
        check(not unknown, f'Unknown skills: {sorted(unknown)}')
        for key in changes(old, current):
            if key.split('/')[0] not in names:
                continue
            before, after = old.get(key, {}), current.get(key, {})
            if before and after and before.get('zh') == after.get('zh'):
                check(unchanged, f'English-only change in {key}. Update the text or confirm --unchanged after review.')
            if after:
                old[key] = after
            else:
                old.pop(key)
        # One line per file keeps a review diff small and easy to inspect.
        lines = [f'  {json.dumps(k)}: {json.dumps(old[k], sort_keys=True)}' for k in sorted(old)]
        path.write_text('{\n' + ',\n'.join(lines) + '\n}\n', encoding='utf8', newline='\n')
    pending = changes(old, current)
    check(not pending, 'Translation review required. Check both languages and shared files:\n' + '\n'.join(pending))
    count = sum('zh' in v for v in current.values())
    print(f'Checked {count} Chinese reading copies and {len(current)-count} shared files.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--review', metavar='SKILL', action='append', default=[],
                        help='record the named skill after reviewing all its changes (repeatable)')
    parser.add_argument('--unchanged', action='store_true',
                        help='confirm reviewed source changes that need no translation edit')
    args = parser.parse_args()
    if args.unchanged and not args.review:
        parser.error('--unchanged requires --review')
    try:
        review(ROOT, args.review, args.unchanged)
    except (ValueError, OSError, KeyError) as exc:
        sys.exit(str(exc))
