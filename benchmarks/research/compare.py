"""Compare paired trials. Quality is human-scored against the frozen case rubric."""
import argparse
from run import prompt
import csv
import hashlib
import json
from pathlib import Path
from statistics import median

from score import CASES, evaluate


def check_trials(root):
    seen = set()
    rows = {}
    manifests = []
    for arm in ('before','prompts','after'):
        folder = root/arm
        meta = json.loads((folder/'manifest.json').read_text('utf8'))
        current = meta['files']['benchmarks/research/cases.json']
        if current != hashlib.sha256(Path(__file__).with_name('cases.json').read_text('utf8').encode()).hexdigest():
            raise ValueError('Case file changed')
        manifests.append((meta['cli'],meta['timeout'],meta['jobs'],current,meta['files']['benchmarks/research/run.py']))
        for trial in meta['order']:
            rel = f'{arm}/{trial}.json'
            row = json.loads((root/rel).read_text('utf8'))
            if trial != "{repeat}-{case}-{arm}".format(**row):
                raise ValueError('Wrong trial identity '+rel)
            if (row['arm']=='skill') != (arm!='prompts'):
                raise ValueError('Wrong arm '+rel)
            expected=prompt(CASES[row['case']],row['arm'])
            if hashlib.sha256(expected.encode()).hexdigest()!=row['prompt_sha256']:
                raise ValueError('Prompt drift '+rel)
            stats = evaluate(row)
            if not stats['valid'] or row['thread'] in seen:
                raise ValueError('Missing usage, failed run or duplicate session: '+rel)
            seen.add(row['thread'])
            stats.update(path=rel,sha=row['prompt_sha256'])
            key=(row['case'],row['repeat'],arm if arm!='prompts' else row['arm'])
            if key in rows:
                raise ValueError('Duplicate trial '+rel)
            rows[key]=stats
    if len(set(manifests))!=1:
        raise ValueError('Different run configurations')
    repeats={rep for _,rep,_ in rows}
    for case,_,arm in rows:
        if any((case,rep,arm) not in rows for rep in repeats):
            raise ValueError('Incomplete rounds')
    for (case,rep,arm),r in rows.items():
        if (case,rep,'before') not in rows or (case,rep,'after') not in rows:
            raise ValueError('Missing pair')
        if rows[case,rep,'before']['sha']!=rows[case,rep,'after']['sha']:
            raise ValueError('Skill prompt changed')
        if arm in ('full','short') and any((case,rep,a) not in rows for a in ('full','short')):
            raise ValueError('Missing prompt control')
    return rows


def compare(root):
    rows=check_trials(root)
    template=root/'ratings.json'
    if not template.exists():
        template.write_text(json.dumps({r['path']:dict(criteria=CASES[k[0]][5].split('|'),points=None,note='')
                                        for k,r in sorted(rows.items())},ensure_ascii=False,indent=2),'utf8')
        print('Score each answer, set points to four binary digits in ratings.json and rerun.')
        return
    labels=json.loads(template.read_text('utf8'))
    for (case,_,_),r in rows.items():
        marks=labels[r['path']]
        s=marks['points']
        if marks['criteria']!=CASES[case][5].split('|') or not isinstance(s,str) or len(s)!=4 or set(s)-{'0','1'}:
            raise ValueError('Review incomplete: '+r['path'])
        r.update(points=s.count('1'),marks=s,note=marks['note'])
    with (root/'comparison.csv').open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(next(iter(rows.values()))))
        w.writeheader()
        w.writerows(rows.values())
    hard={c for c,_,a in rows if a=='full'}
    totals={}
    for group in ('all','hard'):
        for arm in ('before','full','short','after'):
            if group=='all' and arm in ('full','short'):
                continue
            sub=[r for (case,rep,a),r in rows.items() if a==arm and (group=='all' or case in hard)]
            if not sub:
                continue
            fields=('commands','read_commands','read_batches','duplicates','input','cached','uncached',
                    'output','total','verified','inline','level','flow','disclosure','within_limit','web_budget','points')
            totals[group+'-'+arm]=dict(n=len(sub),median_seconds=median(r['seconds'] for r in sub),
                **{k:sum(r[k] for r in sub) if all(r[k] is not None for r in sub) else None for k in fields})
    (root/'summary.json').write_text(json.dumps(totals,indent=2),'utf8')
    for k,v in totals.items():
        print(k,v)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('root',type=Path)
    compare(parser.parse_args().root)
