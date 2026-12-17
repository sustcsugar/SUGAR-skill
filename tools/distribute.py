"""Build only from the validated release manifest."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from tempfile import TemporaryDirectory
import shutil
import re
from release import ROOT
from install import registry,resolve_skills

def publish(path, target):
    # A file moved directly out of a private temporary directory retains its Windows ACL.
    pending = target.with_suffix(target.suffix+'.pending')
    with path.open('rb') as src, pending.open('xb') as dst:
        shutil.copyfileobj(src,dst)
    pending.replace(target)


def distribute(archive, files):
    data=registry(ROOT)
    version=(ROOT/'VERSION').read_text(encoding='utf8').strip()
    if not re.fullmatch(r'[0-9]+(?:\.[0-9]+){2}',version):raise ValueError(version)
    dest=ROOT/'dist'
    dest.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=dest) as tmp:
        stage=Path(tmp)
        shutil.copyfile(archive,stage/f'SUGAR-{version}.zip')
        site=stage/f'SUGAR-site-{version}.zip'
        with ZipFile(archive) as kit:
            html=kit.read('SUGAR/SUGAR.html')
        if html!=(ROOT/'SUGAR-site/index.html').read_bytes():
            raise ValueError('Website differs from packaged handbook')
        with ZipFile(site,'w',ZIP_DEFLATED) as z:
            z.writestr('index.html',html)
        with ZipFile(site) as z:
            if z.namelist()!=['index.html'] or z.read('index.html')!=html:
                raise ValueError('Invalid website archive')
        packages = {'skills/'+name: resolve_skills(data['skills'], [name]) for name in data['skills']}
        packages.update({'bundles/'+n:resolve_skills(data['skills'],roots) for n,roots in data['bundles'].items()})
        for name,names in packages.items():
            target=stage/(name+'.zip')
            target.parent.mkdir(exist_ok=True)
            entries={key[7:]:p for key,p in files.items() if key.startswith('skills/') and key.split('/')[1] in names}
            with ZipFile(target,'w',ZIP_DEFLATED) as z:
                for key,p in sorted(entries.items()):z.write(p,key)
            with ZipFile(target) as z:
                if z.testzip() or set(z.namelist())!=set(entries) or any(z.read(k)!=p.read_bytes() for k,p in entries.items()):
                    raise ValueError(name)
        checks=[]
        for p in sorted(stage.rglob('*.zip')):
            rel=p.relative_to(stage)
            checks.append(sha256(p.read_bytes()).hexdigest()+'  '+rel.as_posix())
            (dest/rel).parent.mkdir(exist_ok=True)
            publish(p,dest/rel)
        manifest=stage/'CHECKSUMS.sha256'
        manifest.write_text('\n'.join(checks)+'\n',encoding='utf8')
        publish(manifest,dest/manifest.name)
