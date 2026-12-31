import importlib.util,json,os,subprocess,sys,tempfile,unittest
from pathlib import Path
from unittest.mock import patch
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('install_paths',ROOT/'tools/install.py')
install=importlib.util.module_from_spec(spec)
spec.loader.exec_module(install)
from suite_dependencies import personal_skills,canonical_destination,guard_skill_path,check_legacy_entry

class InstallPaths(unittest.TestCase):
 def setUp(self):
  t=tempfile.TemporaryDirectory()
  self.addCleanup(t.cleanup)
  self.home=Path(t.name)
  self.suite=self.home/'suite'
  self.source=self.suite/'skills/sugar-demo'
  self.source.mkdir(parents=True)
  (self.source/'SKILL.md').write_text('version one\n','utf8')
  (self.suite/'skills.json').write_text(json.dumps(dict(skills={'sugar-demo':{}},bundles={})))
  self.target=self.home/'.agents/skills/sugar-demo'
  self.legacy=self.home/'.codex/skills/sugar-demo'
  for mock in [patch.object(Path,'home',return_value=self.home),patch.object(install,'ROOT',self.suite),
               patch.dict(os.environ,{'CODEX_HOME':str(self.home/'custom-codex')})]:
   mock.start()
   self.addCleanup(mock.stop)
 def cli(self,*args):
  with patch.object(sys,'argv',['install','--skill','sugar-demo',*args]):install.main()
 def test_install_reinstall_update(self):
  self.cli()
  self.assertFalse(self.target.exists())
  self.cli('--apply')
  self.cli('--apply')
  self.assertFalse((self.home/'.agents/sugar-backups').exists())
  (self.target/'retired.md').write_text('local','utf8')
  (self.source/'SKILL.md').write_text('version two\n','utf8')
  old=install.fingerprints(self.target)
  with self.assertRaises(ValueError):self.cli('--apply')
  self.cli('--update')
  self.assertEqual(install.fingerprints(self.target),old)
  self.cli('--update','--apply')
  backups=list((self.home/'.agents/sugar-backups').iterdir())
  self.assertEqual(len(backups),1)
  self.assertEqual(install.fingerprints(backups[0]),old)
  self.assertEqual(install.fingerprints(self.target),install.fingerprints(self.source))
  self.assertFalse((self.target/'retired.md').exists())
  self.cli('--update','--apply')
  self.assertEqual(len(list(backups[0].parent.iterdir())),1)
 def test_english_source_only(self):
  translated=self.suite/'skills-zh/sugar-demo'
  translated.mkdir(parents=True)
  (translated/'SKILL.md').write_text('中文对照','utf8')
  (translated/'notes.md').write_text('仅作参考','utf8')
  self.cli('--apply')
  self.assertEqual(install.fingerprints(self.target),install.fingerprints(self.source))
  self.assertFalse((self.target/'notes.md').exists())
  for protected in (self.source.parent,self.source,translated.parent,translated):
   with self.subTest(path=protected),self.assertRaises(ValueError):
    self.cli('--dest',str(protected),'--update','--apply')
  self.assertEqual((translated/'SKILL.md').read_text('utf8'),'中文对照')
  (self.source/'SKILL.md').unlink()
  with self.assertRaisesRegex(ValueError,'Missing skill'):
   self.cli('--update','--apply')
  self.assertEqual((self.target/'SKILL.md').read_text('utf8'),'version one\n')

 def test_no_language_switch(self):
  with patch('sys.stderr'),self.assertRaises(SystemExit) as exc:
   self.cli('--lang','zh','--apply')
  self.assertEqual(exc.exception.code,2)
  self.assertFalse(self.target.exists())

 def test_legacy_redirect_and_duplicate(self):
  self.assertEqual(personal_skills(),self.target.parent)
  self.assertEqual(canonical_destination(self.legacy.parent),self.target.parent)
  self.assertEqual(canonical_destination(Path(os.environ['CODEX_HOME'])/'skills'),self.target.parent)
  self.cli('--dest',str(self.legacy.parent),'--apply')
  self.assertTrue(self.target.exists())
  self.assertFalse(self.legacy.exists())
  self.legacy.mkdir(parents=True)
  with self.assertRaisesRegex(ValueError,'Legacy directory'):self.cli('--update','--apply')
 def test_update_rollback(self):
  self.cli('--apply')
  old=install.fingerprints(self.target)
  (self.source/'SKILL.md').write_text('new','utf8')
  with patch.object(install.shutil,'copyfileobj',side_effect=OSError('simulated write failure')),self.assertRaises(OSError):
   self.cli('--update','--apply')
  self.assertEqual(install.fingerprints(self.target),old)
 def test_concurrent_target_is_preserved(self):
  self.cli('--apply')
  old=install.fingerprints(self.target)
  (self.source/'SKILL.md').write_text('new','utf8')
  original_mkdir=Path.mkdir
  def race(path,*args,**kwargs):
   if path==self.target:
    original_mkdir(path,*args,**kwargs)
    (path/'SKILL.md').write_text('concurrent install','utf8')
    raise FileExistsError('another writer created the target')
   return original_mkdir(path,*args,**kwargs)
  with patch.object(Path,'mkdir',race),self.assertRaises(FileExistsError):
   self.cli('--update','--apply')
  self.assertEqual((self.target/'SKILL.md').read_text('utf8'),'concurrent install')
  backups=list((self.home/'.agents/sugar-backups').iterdir())
  self.assertEqual(len(backups),1)
  self.assertEqual(install.fingerprints(backups[0]),old)

 def test_directory_junction(self):
  other=self.home/'other'
  other.mkdir()
  alias=self.home/'alias'
  if os.name=='nt':
   r=subprocess.run(['cmd','/c','mklink','/J',str(alias),str(other)],capture_output=True)
   self.assertEqual(r.returncode,0,r.stderr)
   self.addCleanup(lambda:os.rmdir(alias) if os.path.lexists(alias) else None)
  else:alias.symlink_to(other,target_is_directory=True)
  with self.assertRaises(ValueError):guard_skill_path(alias)
  self.assertTrue(other.exists())
 def test_broken_link_duplicate(self):
  self.legacy.parent.mkdir(parents=True)
  try:self.legacy.symlink_to(self.home/'absent',target_is_directory=True)
  except OSError:self.skipTest('Symlink privilege unavailable')
  with self.assertRaises(ValueError):check_legacy_entry('sugar-demo',self.target.parent)
