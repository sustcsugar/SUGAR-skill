from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256
import tempfile,subprocess,sys
p=Path('outputs/SUGAR-1.1.0')
def files():return sorted(f for f in p.rglob('*') if f.is_file() and f.name!='.DS_Store' and '__pycache__' not in f.parts)
def sha(f):return sha256(f.read_bytes()).hexdigest()
(p/'CHECKSUMS.sha256').write_text(''.join(sha(f)+'  '+f.relative_to(p).as_posix()+'\n' for f in files() if f.name!='CHECKSUMS.sha256'))
for f in (p/'skills').rglob('*'):
 if f.is_file() and f.name!='.DS_Store':assert sha(f)==sha(Path.home()/'.codex/skills'/f.relative_to(p/'skills')),f
archive=p.parent/(p.name+'.zip')
with ZipFile(archive,'w',compression=ZIP_DEFLATED) as z:
 for f in files():z.write(f,f.relative_to(p.parent))
with tempfile.TemporaryDirectory(dir='work/tmp') as t,ZipFile(archive) as z:
 assert z.testzip() is None
 z.extractall(t);d=Path(t)/p.name
 for f in files():assert sha(f)==sha(d/f.relative_to(p))
 for script in ('tests/test_plan.py','tests/test_kit.py','tools/install.py'):
  subprocess.run([sys.executable,'-B',script],cwd=d,check=True)
 subprocess.run(['shasum','-a','256','-c','CHECKSUMS.sha256'],cwd=d,check=True,stdout=subprocess.PIPE)
 print(len(files()),'files',archive.stat().st_size,'bytes',sha(archive))
