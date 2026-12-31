from hashlib import sha256
import json
import re
from install import registry, resolve_skills
from release import ROOT, package_files
from suite_dependencies import calls_assets
from translations import review as review_translations

def verify():
    data=registry(ROOT)
    review_translations(ROOT)
    paths=package_files()
    if set(data['skills'])!={p.parent.name for p in (ROOT/'skills').glob('*/SKILL.md')}:
        raise ValueError('Update skills.json')
    for name,path in paths.items():
        if name.startswith(('projects/', 'benchmarks/', 'skills-zh/')) or path.is_relative_to(ROOT/'skills-zh'):
            raise ValueError(name)
        if not name.startswith('skills/'):
            continue
        if path.suffix in {'.md','.py','.mjs','.js','.cjs','.json','.yaml','.html'}:
            body=path.read_text(encoding='utf8')
            if re.search(r'(?:^|[./\\\s])(?:benchmarks|projects)[/\\]',body,re.M):
                raise ValueError('Repository-only dependency '+name)
            for ref in re.findall(r"""(?:from\s+|import\(|require\()['"](\.{1,2}/[^'"]+)['"]""",body):
                target=(path.parent/ref).resolve()
                if not target.is_relative_to(ROOT/'skills'/name.split('/')[1]):
                    raise ValueError('External implementation '+name)
    for name, config in data['skills'].items():
        text = (ROOT/'skills'/name/'SKILL.md').read_text(encoding='utf8')
        if '<!-- SUGAR assets -->' in text or calls_assets(text) != ('sugar-assets' in config.get('required', [])):
            raise ValueError('Check sugar-assets dependency: '+name)
    manifest=json.loads((ROOT/'vendor/manifest.json').read_text(encoding='utf8'))
    for name,record in manifest.items():
        folder=ROOT/'skills'/name
        if record.get('license') and 'LICENSE' not in record['sha256']:
            raise ValueError('Missing license fingerprint '+name)
        actual={}
        for f in folder.rglob('*'):
            if not f.is_file():continue
            key=f.relative_to(folder).as_posix()
            raw=f.read_bytes().replace(b'\r\n',b'\n')
            if key=='SKILL.md':
                raw=raw.replace(('name: '+name+'\n').encode(),('name: '+record['upstream']+'\n').encode(),1)
                raw=raw.replace(('Use for /'+name+'.').encode(),('Use for /'+record['upstream']+'.').encode(),1)
                for dep in data['skills'][name].get('required',[]):
                    if dep not in manifest:
                        continue
                    raw=raw.replace(('"'+dep+'"').encode(),('"'+manifest[dep]['upstream']+'"').encode())
            actual[key]=sha256(raw).hexdigest()
        if actual!=record['sha256']:
            raise ValueError('Upstream drift '+name)
    print('Verified registry, boundaries and upstream fingerprints')

if __name__=='__main__':verify()
