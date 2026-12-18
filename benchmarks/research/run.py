"""Run isolated read-only Codex sessions. Store only public answers and measurement evidence."""
import argparse, concurrent.futures, hashlib, json, os, re, shutil, subprocess, tempfile, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CASES = json.loads((HERE/'cases.json').read_text('utf8'))
ARMS = ['full', 'short', 'skill']
SKILL = ROOT/'skills/sugar-research'
COMMON = """本题范围优先。自行判断适当深度和流程。正文开头一行用“所选深度 / 主任务类型”注明选择，不列内部步骤。中文总长不超过350字符，引用材料编号或原文，按证据限定结论。只读，不写文件、不委派、不查其他会话。"""
digest = lambda s: hashlib.sha256(s.encode()).hexdigest()


def prompt(case, arm):
    key, question, material = case[:3]
    text = COMMON + '\n' + question
    if material:
        text += '\n禁止联网，仅据以下材料，不补充外部事实。\n' + material
    else:
        text += '\n联网最多3次检索或打开。'
    if arm == 'skill':
        return '$sugar-research ' + text
    base = (HERE/(arm+'.md')).read_text('utf8')
    return re.sub('【(?:在这里填写问题|填写需要调研的问题)[^】]*】', lambda _: text, base, count=1) + '\n本题仅用上述提示词，不调用技能。'


def decoded(raw):
    """Recognize PowerShell JSON strings, arrays and one escaped string per line."""
    def flat(x):
        if isinstance(x, str):
            yield x
        elif isinstance(x, list):
            for item in x:
                yield from flat(item)
        elif isinstance(x, dict):
            yield from flat(list(x.values()))
    texts=[raw]
    for chunk in [raw,*raw.splitlines()]:
        if chunk.lstrip().startswith(('[','{','"')):
            try:
                texts.extend(flat(json.loads(chunk)))
            except ValueError:
                pass
    return '\n'.join(texts).replace('\r','')


def observe(events):
    result = dict(thread=None, usage=None, answer='', reads=[], web=[], errors=[], commands=0)
    docs = {p.relative_to(SKILL).as_posix():p.read_text('utf8').strip()
            for p in SKILL.rglob('*.md')}
    active=set()
    batch=0
    for e in events:
        item=e.get('item',{})
        if item.get('type')=='command_execution':
            if e.get('type')=='item.started':
                if not active:
                    batch+=1
                active.add(item['id'])
            elif e.get('type')=='item.completed':
                active.discard(item['id'])
        typ = e.get('type')
        if typ == 'thread.started':
            result['thread'] = e.get('thread_id')
        if typ == 'turn.completed':
            result['usage'] = e.get('usage')
        if typ in ('turn.failed','error'):
            result['errors'].append(typ)
        if typ != 'item.completed':
            continue
        i = e['item']
        if i['type'] == 'agent_message' and i.get('phase') != 'commentary':
            result['answer'] = i['text']
        if i['type'] == 'command_execution':
            result['commands'] += 1
            raw = i.get('aggregated_output','').replace('\r','')
            cmd = i.get('command','').replace('\\','/')
            body = decoded(raw)
            names = [k for k,v in docs.items() if v in body]
            result['reads'].append(dict(id=i['id'],batch=batch,exit=i.get('exit_code'),verified=names,
               encoding_loss='\ufffd' in raw, output_sha256=digest(raw),
               mentioned=[k for k in docs if k!='SKILL.md' and k.split('/',1)[-1] in cmd],
               assets='sugar-assets' in cmd, bulk=bool(re.search(r'(?i)-recurse|rglob\(|\*\.md',cmd))))
        if i['type'] == 'web_search':
            a = i.get('action') or {}
            result['web'].append(dict(action=a.get('type'),url=a.get('url'),query=i.get('query') or a.get('query')))
    return result


def run(job):
    case, arm, dest, repeat, timeout = job
    key = case[0]
    target = dest/f'{repeat}-{key}-{arm}.json'
    text = prompt(case,arm)
    start = time.monotonic()
    with tempfile.TemporaryDirectory(prefix='sugar-eval-') as td:
        cmd = [shutil.which('codex.cmd') or shutil.which('codex'),'exec','--json','--ephemeral',
               '--skip-git-repo-check','--sandbox','read-only','-']
        try:
            p = subprocess.run(cmd,input=text,encoding='utf8',errors='replace',capture_output=True,
                               cwd=td,timeout=timeout)
            events = [json.loads(s) for s in p.stdout.splitlines() if s.startswith('{')]
            row = observe(events)
            row.update(code=p.returncode)
        except subprocess.TimeoutExpired:
            row = observe([])
            row.update(code=124,errors=['timeout'])
    row.update(case=key,arm=arm,repeat=repeat,seconds=round(time.monotonic()-start,2),
               prompt_sha256=digest(text))
    with target.open('x',encoding='utf8') as f:
        json.dump(row,f,ensure_ascii=False,indent=2)
    print(target.name,row['code'],row['usage'],len(row['reads']),flush=True)
    return row


def main():
    a=argparse.ArgumentParser()
    a.add_argument('output',type=Path)
    a.add_argument('--arms',nargs='+',choices=ARMS,default=ARMS)
    a.add_argument('--offset',type=int,default=0)
    a.add_argument('--rounds',type=int,default=1)
    a.add_argument('--jobs',type=int,choices=(1,2,3),default=1)
    a.add_argument('--timeout',type=int,default=240)
    a.add_argument('--cases',nargs='+',choices=[c[0] for c in CASES])
    args=a.parse_args()
    if args.rounds<1 or args.timeout<1:
        a.error('positive budget required')
    personal=Path(os.getenv('CODEX_HOME') or Path.home()/'.codex')/'skills'
    for name in ['sugar-research','sugar-assets']:
        src=ROOT/'skills'/name
        for p in src.rglob('*.md'):
            if p.read_bytes()!=(personal/name/p.relative_to(src)).read_bytes():
                raise SystemExit('Installed skill differs: '+p.name)
    args.output.mkdir(parents=True,exist_ok=False)
    jobs=[]
    for rep in range(args.rounds):
        ordered = CASES if rep%2==0 else reversed(CASES)
        for idx,case in enumerate(ordered):
            if args.cases and case[0] not in args.cases:
                continue
            offset=(idx+rep+args.offset)%3
            for arm in ARMS[offset:]+ARMS[:offset]:
                if arm not in args.arms:
                    continue
                jobs.append((case,arm,args.output,rep+1,args.timeout))
    version=subprocess.check_output([shutil.which('codex.cmd') or shutil.which('codex'),'--version'],text=True)
    meta=dict(offset=args.offset,cli=version.strip(),timeout=args.timeout,jobs=args.jobs,order=[f'{r}-{c[0]}-{a}' for c,a,_,r,_ in jobs],
              files={str(p.relative_to(ROOT).as_posix()):digest(p.read_text('utf8'))
                     for p in [*HERE.glob('*.md'),HERE/'cases.json',Path(__file__).resolve(),*SKILL.rglob('*.md')]})
    (args.output/'manifest.json').write_text(json.dumps(meta,indent=2),'utf8')
    with concurrent.futures.ThreadPoolExecutor(args.jobs) as pool:
        rows=list(pool.map(run,jobs))
    if any(r['code'] or not r['usage'] or not r['answer'] or not r['thread'] for r in rows) or len({r['thread'] for r in rows})!=len(rows):
        raise SystemExit('Missing or duplicate result. Retain failed runs for review.')


if __name__=='__main__':
    main()
