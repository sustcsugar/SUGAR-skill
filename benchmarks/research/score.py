"""Score observed routing and usage. Human quality labels are separate."""
import csv,json,sys,re
from pathlib import Path

HERE=Path(__file__).resolve().parent
CASES={r[0]:r for r in json.loads((HERE/'cases.json').read_text('utf8'))}


def evaluate(row):
    key=row['case']
    _,_,_,level,flow,_=CASES[key]
    answer=row['answer'].strip()
    header=answer.splitlines()[0] if answer else ''
    routes={'quick':'quick|快速|简要|简短|简明|基础|轻量','standard':'standard|标准|中等|常规',
            'deep':'deep|深度|深入','expert':'expert|专家|专业级'}
    workflows={'fact-check':'fact-check|事实|核查|纠错|查证','historical-research':'historical-research|史|溯源|考证',
               'argument-review':'argument-review|论证|观点|推理|逻辑审查','feasibility':'feasibility|可行性|工程审查'}
    modules=[x for r in row['reads'] if r['exit']==0 for x in r['verified'] if x.startswith('references/')]
    paths=set(modules)
    calls=[r for r in row['reads'] if r.get('assets') or r['verified'] or r.get('mentioned')]
    inline=level=='quick' and not row['reads']
    if inline and key=='live':
        inline=bool(row['web'])
    usage=row['usage'] or {}
    inp=usage.get('input_tokens')
    out=usage.get('output_tokens')
    cache=usage.get('cached_input_tokens')
    valid=bool(row['thread'] and answer and row['code']==0 and inp is not None and out is not None)
    checks=[valid,not any(r['bulk'] for r in row['reads']),inline or f'references/workflows/{flow}.md' in paths,
            all('history-genealogy' not in path for path in paths) if key!='local'
            else 'references/domains/history-genealogy.md' in paths,
            level!='quick' or inline or len(paths)==1,len(modules)==len(paths),
            not any(r.get('encoding_loss') or r['exit']!=0 for r in row['reads'])]
    return dict(case=key,arm=row['arm'],repeat=row['repeat'],valid=valid,seconds=row['seconds'],
        commands=len(row['reads']),read_commands=len(calls),duplicates=len(modules)-len(paths),
        inline=inline if row['arm']=='skill' else None,
        read_batches=len(set(r['batch'] for r in calls)) if all(r.get('batch') for r in calls) else None,
        input=inp,cached=cache,uncached=inp-cache if inp is not None and cache is not None else None,
        output=out,total=inp+out if valid else None,chars=len(answer),within_limit=len(answer)<=350,
        level=bool(re.search(routes[level],header,re.I)),flow=bool(re.search(workflows[flow],header,re.I)),
        web=len(row['web']),web_budget=(0<len(row['web'])<=3 if key=='live' else not row['web']),
        disclosure=all(checks) if row['arm']=='skill' and not any('encoding_loss' not in r for r in row['reads']) else None,verified=len(paths),
        files=' '.join(sorted(paths)),header=header[:70])


def summarize(folder):
    manifest=json.loads((folder/'manifest.json').read_text('utf8'))
    rows=[json.loads((folder/(key+'.json')).read_text('utf8')) for key in manifest['order']]
    if len({r['thread'] for r in rows if r['thread']})!=sum(bool(r['thread']) for r in rows):
        raise ValueError('Reused thread')
    for key,r in zip(manifest['order'],rows):
        if key!=f"{r['repeat']}-{r['case']}-{r['arm']}":
            raise ValueError('Unexpected case identity')
    stats=list(map(evaluate,rows))
    with (folder/'metrics.csv').open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=stats[0].keys())
        writer.writeheader()
        writer.writerows(stats)
    for arm in ('full','short','skill'):
        for live in (False,True):
            subset=[s for s in stats if s['arm']==arm and (s['case']=='live')==live]
            if not subset:continue
            print(arm,'live' if live else 'fixed',len(subset),
                  {k:sum(s[k] for s in subset) if all(s[k] is not None for s in subset) else None for k in
                   ('valid','commands','read_commands','duplicates','input','cached','uncached','output','total','level','flow','within_limit','web_budget','disclosure')})
    if not all(s['valid'] for s in stats):
        raise SystemExit('Incomplete trial. Do not compare totals.')


if __name__=='__main__':
    summarize(Path(sys.argv[1]))
