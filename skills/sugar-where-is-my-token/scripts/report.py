"""Offline DSH v4 usage summaries. Python 3.10+. Compressed input needs Zstandard."""
import argparse
import datetime as dt
import json
import math
import os
import re
import stat
import sys
from collections import Counter, defaultdict
from pathlib import Path

try:
    from compression import zstd
except ImportError:
    try:
        import zstandard as zstd
    except ImportError:
        zstd = None

READ_ERRORS = (OSError, EOFError, UnicodeError) + ((zstd.ZstdError,) if zstd else ())
LOGS = {'session.v4.jsonl', 'session.v4.jsonl.zstd', 'session.v4.jsonl.zst'}


def stamp(value):
    if value.endswith('Z'):
        value = value[:-1] + '+00:00'
    return int(dt.datetime.fromisoformat(value).timestamp() * 1000)


class Names:
    """Use opaque, run-local labels in both Markdown and JSON, including nested fields."""
    def __init__(self, local_names=False):
        self.local_names = local_names
        self.ids = defaultdict(dict)

    def get(self, kind, value):
        # Only explicitly requested model and tool names can appear verbatim.
        if (self.local_names and kind in {'provider', 'model', 'service', 'tool'}
                and isinstance(value, str) and '__' not in value
                and re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_.-]{0,63}', value)
                and not re.search(r'(?i)^(?:sk-|gh[pousr]_|github_pat_|xox[baprs]-|akia|task_|ctx_)', value)):
            return value
        labels = self.ids[kind]
        if value not in labels:
            labels[value] = f'{kind}[{len(labels) + 1}]'
        return labels[value]

    def tool(self, name):
        parts = name.split('__', 2)
        if len(parts) == 3 and parts[0] == 'mcp' and parts[1] and parts[2]:
            return 'mcp__' + self.get('service', parts[1]) + '__' + self.get('tool', parts[2])
        return self.get('tool', name)


def size(x):
    return len(json.dumps(x, ensure_ascii=False, separators=(',', ':')).encode('utf-16-le', 'surrogatepass')) // 2


def valid_event(ev):
    if not isinstance(ev, dict) or not isinstance(ev.get('data'), dict):
        return False
    kind, d = ev.get('type'), ev['data']
    if not isinstance(kind, str):
        return False
    if kind == 'request/header':
        head = d.get('header')
        if not isinstance(head, dict) or not isinstance(head.get('config'), dict):
            return False
        tools = head.get('tools', [])
        if not isinstance(tools, list) or any(not isinstance(t, dict) or not isinstance(t.get('name'), str) for t in tools):
            return False
    if kind in ('request/header', 'request/context'):
        config = d['header']['config'] if kind == 'request/header' else d
        return all(k not in config or isinstance(config[k], str) for k in ('provider', 'model'))
    if kind == 'user/message':
        source = d.get('source') or {}
        return isinstance(source, dict) and isinstance(source.get('kind', ''), str)
    if kind in ('assistant/message', 'system/message', 'tool/result'):
        message = d.get('message', {})
        if not isinstance(message, dict):
            return False
        return all(x is None or type(x) in (str, int) for x in
                   (message.get('id'), message.get('toolCallId'), ev.get('seq')))
    if kind == 'tool/call':
        return isinstance(d.get('name'), str) and type(d.get('callId')) in (str, int)
    return True


def rows(path, errors):
    compressed = path.suffix in {'.zstd', '.zst'}
    if compressed and zstd is None:
        errors['缺少 Zstandard 支持，请使用 Python 3.14 或已有 zstandard 的环境'] += 1
        return
    opener = zstd.open if compressed else open
    try:
        with opener(path, 'rt', encoding='utf-8') as fh:
            for line in fh:
                try:
                    ev = json.loads(line)
                    if isinstance(ev, dict) and ev.get('type') == 'session':
                        continue
                    if not valid_event(ev):
                        raise ValueError()
                    yield ev
                except (ValueError, RecursionError):
                    errors['坏行'] += 1
    except READ_ERRORS:
        errors['未读完的日志'] += 1


def safe_entry(path):
    mode = path.lstat()
    return not (stat.S_ISLNK(mode.st_mode) or
                getattr(mode, 'st_file_attributes', 0) & getattr(stat, 'FILE_ATTRIBUTE_REPARSE_POINT', 0x400))


def log_paths(root):
    """Stay inside the selected log tree, including on Windows directory junctions."""
    def fail(error):
        raise error

    paths = []
    for folder, dirs, files in os.walk(root, onerror=fail):
        folder = Path(folder)
        dirs[:] = [d for d in dirs if safe_entry(folder / d)]
        for name in LOGS.intersection(files):
            path = folder / name
            if safe_entry(path) and path.is_file() and path.resolve().is_relative_to(root):
                paths.append(path)
    return sorted(paths)


def count_usage(usage):
    if not isinstance(usage, dict):
        return None
    values = [usage.get('inputTokens'), usage.get('cacheReadTokens', 0),
              usage.get('outputTokens'), usage.get('totalTokens')]
    if any(type(v) is not int or v < 0 for v in values) or sum(values[:3]) != values[3]:
        return None
    return values


def ledger(paths, start, end, group='model', session='', task='', names=None):
    names = names or Names()
    issues, tools, results, failures = Counter(), Counter(), Counter(), Counter()
    seen, started, first, groups, sources = set(), set(), {}, defaultdict(Counter), Counter()
    included, total = set(), Counter()
    for path in paths:
        # Different workspaces can contain identically named sessions.
        sid = path.parent
        if session and not sid.name.startswith(session):
            continue
        cfg, defs, msg, ids, calls = {}, [], Counter(), {}, {}
        for ev in rows(path, issues):
            kind, d, t = ev['type'], ev['data'], ev.get('time')
            if type(t) in (int, float) and t >= end:
                continue
            if kind == 'system/message':
                msg['系统提示'] = size(d.get('message', {}).get('content'))
            elif kind == 'user/message':
                source = (d.get('source') or {}).get('kind')
                content = d.get('content', [])
                category = {'skill-catalog': '技能目录', 'runtime-context': '运行环境',
                            'user': '任务与分派', 'agent-instructions': '项目说明'}.get(source, '其他消息')
                if sid not in started:
                    msg[category] += size(content)
                if source == 'user':
                    text = (' '.join(x['text'] for x in content if isinstance(x, dict) and isinstance(x.get('text'), str))
                            if isinstance(content, list) else str(content))
                    if '=== TASK ===' in text or re.fullmatch(r'task_[a-f0-9]+ ctx_[a-f0-9]+', text):
                        found = {k: re.search(r'\b' + k + r'_[a-f0-9]{8,}\b', text) for k in ('task', 'ctx')}
                        ids = {k: match.group() for k, match in found.items() if match}
            elif kind == 'request/header':
                cfg = dict(d['header']['config'])
                defs = d['header'].get('tools', [])
            elif kind == 'request/context':
                cfg.update({k: d[k] for k in ('provider', 'model') if d.get(k)})
            elif kind in ('assistant/message', 'tool/call', 'tool/result'):
                if (type(t) not in (int, float) or not 0 <= t < 253402214400000
                        or (type(t) is float and not math.isfinite(t))):
                    issues['无时间记录'] += 1
                    continue
                inside = start <= t < end and (not task or task in ids.values())
                if kind == 'tool/call':
                    name = names.tool(d['name'])
                    calls[d['callId']] = name
                    if inside:
                        tools[name] += 1
                    continue
                m = d.get('message', {})
                if kind == 'tool/result':
                    if inside:
                        name = calls.get(m.get('toolCallId'), 'unknown')
                        results[name] += size(m.get('content'))
                        if m.get('isError'):
                            failures[name] += 1
                    continue
                if not m.get('id') and ev.get('seq') is None:
                    if inside:
                        issues['无去重标识'] += 1
                    continue
                key = (sid, m.get('id') or ('seq', ev.get('seq')))
                if key in seen:
                    if inside:
                        issues['重复已跳过'] += 1
                    continue
                u = d.get('usage')
                if not u:
                    if inside:
                        issues['缺用量'] += 1
                    continue
                values = count_usage(u)
                if values is None:
                    if inside:
                        issues['字段不符已排除'] += 1
                    continue
                seen.add(key)
                cold = sid not in started
                started.add(sid)
                if not inside:
                    continue
                plain, cache, out, n = values
                model = '/'.join(names.get(k, cfg[k]) if cfg.get(k) else 'unknown' for k in ('provider', 'model'))
                if group == 'model':
                    name = model
                elif group == 'session':
                    name = names.get('session', sid)
                elif group == 'day':
                    name = dt.datetime.fromtimestamp(t / 1000).date().isoformat()
                else:
                    ident = ids.get('task' if group == 'task' else 'ctx')
                    name = names.get(group, ident) if ident else '未归属'
                for dest in (groups[name], total):
                    dest.update(requests=1, plain=plain, cache=cache, output=out, total=n,
                                first_input=(plain + cache if cold else 0), first_plain=(plain if cold else 0))
                if cold:
                    parts = msg.copy()
                    buckets = defaultdict(list)
                    for tool in defs:
                        tn = names.tool(tool['name'])
                        service = tn.split('__')[1] if tn.startswith('mcp__') else None
                        buckets['MCP/' + service if service else '其他工具'].append(tool)
                    for category, items in buckets.items():
                        parts[category] = size(items)
                    if buckets:
                        # Count the brackets of the original list only once.
                        parts['其他工具' if '其他工具' in buckets else next(iter(buckets))] -= len(buckets) - 1
                    first[names.get('session', sid)] = dict(
                        model=model, input=plain + cache, cache=cache, tools=len(defs),
                        mcp={k[4:]: len(v) for k, v in buckets.items() if k.startswith('MCP/')},
                        chars=dict(parts))
                    sources.update(parts)
                included.add(sid)
    return dict(sessions=len(included), total=dict(total), groups=dict(groups), first=first,
                chars=dict(sources), calls=dict(tools), result_chars=dict(results),
                failed_tools=dict(failures), issues=dict(issues))


UNITS = {
    '会话':'个','工具数':'个','MCP 工具数':'个','单会话最多工具':'个',
    '响应':'次','首响应数':'次','区间调用':'次','调用':'次','失败结果':'次',
    '字符数':'字符','返回字符数':'字符','条数':'条',
}

def quantity(metric,value):
    if not isinstance(value,int):
        return str(value)
    if metric in UNITS:
        return f'{value:,}{UNITS[metric]}'
    if value<1000:
        return f'{value}Token'
    for scale,suffix in ((1000,'K'),(10**6,'M'),(10**9,'B')):
        hundredths=(value*100+scale//2)//scale
        if hundredths<100000 or suffix=='B':
            number=f'{hundredths//100:,}.{hundredths%100:02d}'.rstrip('0').rstrip('.')
            return number+suffix

def table(headers, data):
    print('| '+' | '.join(headers)+' |')
    print('|'+'|'.join('---' for _ in headers)+'|')
    for row in data:
        print('| '+' | '.join(quantity(h,x) for h,x in zip(headers,row,strict=True))+' |')
    print()

def bar(v,base):
    ratio=v/base if base else 0
    n=round(10*ratio)
    return '█'*n+'░'*(10-n)+f' {ratio:.1%}' if base else '—'

def render(r,mode,top):
    total=r['total']
    if not total:
        table(['范围','结果'],[(r['window'],'无可核对的用量')])
    else:
        p,c=total['plain'],total['cache']
        table(['本机时间 · 截止不含','会话','响应','非缓存输入','读缓存','输出','总计','输入命中率'],
              [(r['window'],r['sessions'],total['requests'],p,c,total['output'],total['total'],bar(c,p+c))])
        if mode in ('summary','audit'):
            ordered=sorted(r['groups'].items(),key=lambda row:-row[1]['total'])
            if len(ordered)>top:
                ordered=ordered[:top]+[('其余',sum((Counter(v) for _,v in ordered[top:]),Counter()))]
            table([r['dimension'],'响应','非缓存输入','读缓存','输出','总计','总量占比'],
                  [(k,v['requests'],v['plain'],v['cache'],v['output'],v['total'],bar(v['total'],total['total'])) for k,v in ordered])
        if mode in ('first','audit'):
            first=r['first']
            if not first:
                table(['首请求'],[('所选时段无新会话',)])
            else:
                table(['会话代号','模型','首输入','读缓存','工具数','MCP 工具数'],
                     [(sid,v['model'],v['input'],v['cache'],v['tools'],sum(v['mcp'].values())) for sid,v in sorted(first.items(),key=lambda x:-x[1]['input'])[:top]])
                parts=Counter(r['chars'])
                table(['首请求来源','字符数','字符占比'],[(k,v,bar(v,sum(parts.values()))) for k,v in parts.most_common(top)])
                diag=[]
                for sv in sorted({s for item in first.values() for s in item['mcp']}):
                    hits=sum(v for k,v in r['calls'].items() if k.startswith('mcp__'+sv+'__'))
                    diag.append((sv,max(x['mcp'].get(sv,0) for x in first.values()),hits,'核对是否需要' if not hits else '已使用'))
                if diag: table(['MCP','单会话最多工具','区间调用','建议'],diag)
                table(['首响应数','首输入合计','首输入未命中','占全部未命中'],[(len(first),total['first_input'],total['first_plain'],bar(total['first_plain'],p))])
        if mode in ('tools','audit') and r['calls']:
            table(['工具','调用','失败结果','返回字符数'],[(k,v,r['failed_tools'].get(k,0),r['result_chars'].get(k,0)) for k,v in Counter(r['calls']).most_common(top)])
    if r['issues']: table(['核对项','条数'],r['issues'].items())

def compare(a,b):
    if len(a['first'])!=1 or len(b['first'])!=1:
        table(['对比失败'],[('检查时段是否包含两个会话的首次响应',)])
        return 2
    x,y=[next(iter(r['first'].values())) for r in (a,b)]
    data=[('模型',x['model'],y['model'],'只比较实测值')]
    for k,title in [('input','首输入'),('cache','读缓存'),('tools','工具数'),('mcp','MCP 工具数')]:
        l,r=[sum(v[k].values()) if k=='mcp' else v[k] for v in (x,y)]
        data.append((title,quantity(title,l),quantity(title,r),f'{(r-l)/l:+.1%}' if l else '—'))
    table(['指标','之前','之后','变化'],data)
    for r in (a,b):
        if r['issues']: table(['核对项','条数'],r['issues'].items())
    return 2 if a['issues'] or b['issues'] else 0

class Parser(argparse.ArgumentParser):
    def error(self, message):
        # argparse normally repeats the invalid value, which can be a private selector.
        self.exit(2, '参数错误，请检查筛选条件、日志范围或日期。使用 --help 查看用法。\n')


def main(argv=None):
    ap = Parser(description=__doc__)
    ap.add_argument('--root', type=Path, help='Explicit local log tree, e.g. a synthetic fixture')
    ap.add_argument('--workspace', help='Exact DSH folder name, or unique substring')
    ap.add_argument('--all-workspaces', action='store_true', help='Include every workspace under the log root')
    ap.add_argument('--local-names', action='store_true',
                    help='Display model, provider and tool names in private Markdown output only')
    ap.add_argument('--session', default='')
    ap.add_argument('--compare', nargs=2, metavar=('BEFORE', 'AFTER'))
    ap.add_argument('--task', default='')
    ap.add_argument('--group', choices=['model', 'session', 'task', 'dispatch', 'day'], default='model')
    ap.add_argument('--mode', choices=['summary', 'first', 'tools', 'audit'], default='summary')
    ap.add_argument('--start', default=str(dt.date.today()))
    ap.add_argument('--end', default=dt.datetime.now().astimezone().isoformat(timespec='milliseconds'))
    ap.add_argument('--top', type=int, default=6)
    ap.add_argument('--json', action='store_true')
    args = ap.parse_args(argv)
    if not any((args.root, args.workspace, args.all_workspaces, args.session, args.compare, args.task)):
        ap.exit(2, '请指定 --workspace、--session、--task、--compare 或 --root。汇总所有工作区需 --all-workspaces。\n')
    if args.all_workspaces and args.workspace:
        ap.exit(2, '请单选一个工作区或全部工作区。\n')
    if args.compare and (args.json or args.session):
        ap.exit(2, '对比模式请单独运行。\n')
    if args.local_names and args.json:
        ap.exit(2, 'JSON 仅支持匿名代号。\n')
    if args.task and not re.fullmatch(r'(?:task|ctx)_[a-f0-9]{8,}', args.task):
        ap.exit(2, '请检查任务或分派标识。\n')
    try:
        start, end = stamp(args.start), stamp(args.end)
        window = ' → '.join(dt.datetime.fromtimestamp(t / 1000, dt.timezone.utc).astimezone().isoformat(timespec='milliseconds')
                            for t in (start, end))
    except (OverflowError, ValueError, OSError):
        ap.exit(2, '请检查日期格式和时间范围。\n')
    if start >= end or args.top < 1:
        ap.exit(2, '请检查起止时间和行数。\n')
    try:
        root = args.root or Path.home() / '.dsh/sessions'
        if not root.is_dir() or not safe_entry(root):
            ap.exit(2, '请指定真实日志目录。\n')
        root = root.resolve(strict=True)
        if args.workspace:
            matches = [x for x in root.iterdir() if safe_entry(x) and x.is_dir()
                       and args.workspace.casefold() in x.name.casefold()]
            matches = [x for x in matches if x.name == args.workspace] or matches
            if len(matches) != 1:
                ap.exit(2, '工作区未匹配或不唯一，请指定更准确的名称。\n')
            root = matches[0]
        paths = log_paths(root)
    except (OSError, RuntimeError):
        ap.exit(2, '无法读取所选日志目录。请检查范围和读取权限。\n')
    selected = []
    for prefix in args.compare or ([args.session] if args.session else []):
        matches = {x.parent for x in paths if prefix and x.parent.name.startswith(prefix)}
        if len(matches) != 1:
            ap.exit(2, '会话前缀未匹配或不唯一。\n')
        selected.append(matches.pop())
    names = Names(args.local_names)
    if args.compare:
        if selected[0] == selected[1]:
            ap.exit(2, '请选不同会话。\n')
        return compare(*(ledger([x for x in paths if x.parent == sid], start, end, args.group,
                                task=args.task, names=names) for sid in selected))
    if selected:
        paths = [x for x in paths if x.parent in selected]
    r = ledger(paths, start, end, args.group, args.session, args.task, names)
    r['window'] = window
    r['dimension'] = dict(model='模型', session='会话', task='Orca 任务', dispatch='分派', day='日期')[args.group]
    if args.json:
        print(json.dumps(r, ensure_ascii=False))
    else:
        render(r, args.mode, args.top)
    return 0 if r['total'] and not r['issues'] else 2


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
