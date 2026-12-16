from pathlib import Path
from shutil import move
import os
for n in ('sugar','sugar-decide','sugar-evolve'):
 old=Path('outputs/SUGAR-1.0.0/skills')/n
 live=Path.home()/'.codex/skills'/n
 new=Path('outputs/SUGAR-1.1.0/skills')/n
 for p in ('SKILL.md','agents/openai.yaml'):
  assert not (live/p).is_symlink() and (live/p).read_bytes()==(old/p).read_bytes()
 assert set((live/'agents').iterdir())=={live/'agents/openai.yaml'}
 assert (new/'SKILL.md').read_text().startswith('---\nname: '+n+'\n')
for n in ('sugar','sugar-decide','sugar-evolve'):
 live=Path.home()/'.codex/skills'/n
 new=Path('outputs/SUGAR-1.1.0/skills')/n
 dest=Path('work/v1-backup')/n
 dest.mkdir(parents=True,exist_ok=False)
 (dest/'SKILL.md').write_bytes((live/'SKILL.md').read_bytes())
 with (live/'SKILL.md.new').open('xb') as f:f.write((new/'SKILL.md').read_bytes())
 os.replace(live/'SKILL.md.new',live/'SKILL.md')
 move(str(live/'agents'),str(dest/'agents'))
 print(n,'updated')
