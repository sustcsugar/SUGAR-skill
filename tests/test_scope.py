import json
import importlib.util
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

SCRIPT = Path(__file__).resolve().parents[1]/'skills/sugar-create-skill/scripts/scope.py'
sys.path.insert(0, str(SCRIPT.parent))
spec = importlib.util.spec_from_file_location('scope', SCRIPT)
scope = importlib.util.module_from_spec(spec)
spec.loader.exec_module(scope)


class ScopeTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.config = self.root/'config'/'config.json'
        self.personal = self.root/'home'/'.agents/skills'
        self.project = self.root/'.agents'/'skills'
        self.suite = self.root/'suite'
        (self.suite/'tools').mkdir(parents=True)
        (self.suite/'tools/check.py').touch()
        (self.suite/'skills').mkdir()
        self.registry = self.suite/'skills.json'
        self.registry.write_text('{"skills":{},"bundles":{}}')

    def cli(self, *args, fail=False):
        env = dict(os.environ, SUGAR_CONFIG_HOME=str(self.config.parent),
                   HOME=str(self.root/'home'), USERPROFILE=str(self.root/'home'), CODEX_HOME=str(self.root/'unused-codex'), SUGAR_ROOT=str(self.suite),
                   PYTHONUTF8='1')
        result = subprocess.run([sys.executable, '-B', SCRIPT, *args], cwd=self.root,
                                env=env, capture_output=True, encoding='utf8')
        self.assertEqual(result.returncode, 2 if fail else 0, result.stderr)
        return result.stdout

    def test_config_and_create(self):
        self.cli('config', '--default', 'project')
        self.assertFalse(self.config.exists())
        self.cli('config', '--default', 'project', '--apply')
        self.assertNotIn(str(self.root), self.config.read_text())
        args = ('create', 'audit', '--description', 'Check version', '--body', 'Compare tags and manifest.')
        self.cli(*args)
        self.assertFalse(self.project.exists())
        self.cli(*args, '--apply')
        self.assertIn('Compare tags', (self.project/'audit/SKILL.md').read_text(encoding='utf8'))
        self.cli(*args, '--apply', fail=True)

    def test_chinese_reference_cannot_be_a_project_skill_library(self):
        for path in ('skills-zh', 'skills-zh/nested', 'skills'):
            settings = dict(scope.DEFAULTS, project_path=path)
            with self.subTest(path=path), self.assertRaisesRegex(ValueError, 'suite source'):
                scope.folder('project', 'sugar-demo', self.suite, settings)
        self.assertFalse((self.suite/'skills-zh').exists())

    def test_platform_paths(self):
        home = self.root
        with patch.dict(os.environ, {}, clear=True), patch.object(Path, 'home', return_value=home):
            for platform in ('win32', 'darwin', 'linux'):
                with patch.object(sys, 'platform', platform):
                    self.assertEqual(scope.config_path(), home/'.sugar/config.json')
            with patch.dict(os.environ, SUGAR_CONFIG_HOME=str(self.config.parent)):
                self.assertEqual(scope.config_path(), self.config)

    def test_config_migration(self):
        with patch.dict(os.environ, {}, clear=True), patch.object(Path, 'home', return_value=self.root):
            for platform, folder in [('win32', 'AppData/Roaming'),
                                     ('darwin', 'Library/Application Support'),
                                     ('linux', '.config')]:
                with patch.object(sys, 'platform', platform):
                    old = self.root/folder/'SUGAR/config.json'
                    old.parent.mkdir(parents=True)
                    raw = b'{"skill_creation":{"default_scope":"project"},"extra":1}'
                    old.write_bytes(raw)
                    dest = scope.config_path()
                    scope.migrate_config(dest, False)
                    self.assertFalse(dest.exists())
                    scope.migrate_config(dest, True)
                    self.assertEqual(dest.read_bytes(), raw)
                    self.assertFalse(old.exists())
                    scope.migrate_config(dest, True)
                    old.write_bytes(b'{}')
                    with self.assertRaises(ValueError):
                        scope.migrate_config(dest, True)
                    self.assertEqual(old.read_bytes(), b'{}')
                    self.assertEqual(dest.read_bytes(), raw)
                    dest.unlink()

    def test_suite_asset_dependency_is_explicit(self):
        self.cli('create', 'assets', '--scope', 'suite', '--description', 'Asset conventions',
                 '--body', 'Convention body', '--apply')
        call = 'Call the Skill tool for "sugar-assets".'
        self.cli('create', 'audit', '--scope', 'suite', '--description', 'Check version',
                 '--body', call, '--apply')
        skills = json.loads(self.registry.read_text())['skills']
        self.assertEqual(skills['sugar-assets'], {})
        self.assertEqual(skills['sugar-audit']['required'], ['sugar-assets'])
        text = (self.suite/'skills/sugar-audit/SKILL.md').read_text(encoding='utf8')
        self.assertNotIn('Convention body', text)
        self.assertIn(call, text)

    def test_copy_suite_dependencies(self):
        for name in ('base', 'mid', 'task'):
            self.cli('create', name, '--scope', 'suite', '--description', name,
                     '--body', name, '--apply')
        data = json.loads(self.registry.read_text())
        data['skills']['sugar-mid']['required'] = ['sugar-base']
        data['skills']['sugar-task']['required'] = ['sugar-mid', 'sugar-base']
        self.registry.write_text(json.dumps(data))
        args = ('migrate', 'sugar-task', '--from', 'suite', '--to', 'personal')
        self.assertIn('sugar-base', self.cli(*args))
        self.assertFalse(self.personal.exists())
        self.cli(*args, '--rename', 'sugar-mid', '--apply', fail=True)
        self.cli('migrate', 'sugar-mid', '--from', 'suite', '--to', 'personal',
                 '--move', '--apply', fail=True)
        self.assertFalse(self.personal.exists())
        self.cli('migrate', 'sugar-mid', '--from', 'suite', '--to', 'personal', '--apply')
        mid = self.personal/'sugar-mid/SKILL.md'
        original = mid.read_bytes()
        mid.write_bytes(b'private')
        self.cli(*args, '--apply', fail=True)
        self.assertFalse((self.personal/'sugar-task').exists())
        self.assertEqual(mid.read_bytes(), b'private')
        mid.write_bytes(original)
        self.cli(*args, '--apply')
        self.assertEqual({p.name for p in self.personal.iterdir()}, set(data['skills']))
        self.assertTrue((self.suite/'skills/sugar-task').exists())

    def test_bound_suite_and_references(self):
        with patch.dict(os.environ, {'SUGAR_ROOT': ''}), patch.object(Path, 'home', return_value=self.root):
            self.assertEqual(scope.suite_root(self.root, {'suite_root': 'suite'}), self.suite.resolve())
        self.cli('create', 'audit', '--scope', 'suite', '--description', 'Check version',
                 '--body', 'Check tags.', '--apply')
        data = json.loads(self.registry.read_text())
        data['bundles']['example'] = ['sugar-audit']
        self.registry.write_text(json.dumps(data))
        self.cli('migrate', 'sugar-audit', '--from', 'suite', '--to', 'project',
                 '--move', '--apply', fail=True)
        self.assertFalse(self.project.exists())
        self.assertTrue((self.suite/'skills/sugar-audit/SKILL.md').exists())

    def test_failed_registration_keeps_source(self):
        source = self.project/'audit'
        source.mkdir(parents=True)
        (source/'SKILL.md').write_text('---\nname: audit\ndescription: example\n---\nTest')
        argv = ['scope.py', 'migrate', 'audit', '--from', 'project', '--to', 'suite', '--move', '--apply']
        with patch.object(sys, 'argv', argv), patch.object(scope, 'config_path', return_value=self.config), \
                patch.object(scope, 'suite_root', return_value=self.suite), \
                patch.object(Path, 'resolve', autospec=True, return_value=self.root), \
                patch.object(scope, 'save_json', side_effect=PermissionError), \
                patch('sys.stderr'), self.assertRaises(SystemExit):
            scope.main()
        self.assertTrue(source.exists())
        self.assertFalse((self.suite/'skills/sugar-audit').exists())
        self.assertEqual(json.loads(self.registry.read_text())['skills'], {})

    def test_migration(self):
        self.cli('create', 'audit', '--scope', 'project', '--description', 'Check version',
                 '--body', 'Verify version.', '--apply')
        source = self.project/'audit'
        (source/'asset').write_bytes(b'example')
        args = ('migrate', 'audit', '--from', 'project', '--to', 'personal')
        self.cli(*args)
        self.assertFalse(self.personal.exists())
        self.cli(*args, '--apply')
        self.cli(*args, '--move', '--apply', fail=True)
        self.assertTrue(source.exists())
        self.cli('migrate', 'audit', '--from', 'personal', '--to', 'suite', '--move', '--apply')
        dest = self.suite/'skills/sugar-audit'
        self.assertFalse((self.personal/'audit').exists())
        self.assertEqual((dest/'asset').read_bytes(), b'example')
        self.assertIn('name: sugar-audit', (dest/'SKILL.md').read_text(encoding='utf8'))
        self.assertIn('sugar-audit', json.loads(self.registry.read_text())['skills'])
        self.cli('migrate', 'sugar-audit', '--from', 'suite', '--to', 'personal', '--apply')
        self.assertTrue((self.personal/'sugar-audit/SKILL.md').exists())

    def test_copy_and_move_out_of_suite(self):
        self.cli('create', 'audit', '--scope', 'suite', '--description', 'Verify',
                 '--body', 'Call $sugar-audit', '--apply')
        self.cli('migrate', 'sugar-audit', '--from', 'suite', '--to', 'project',
                 '--rename', 'local-audit', '--move', '--apply')
        text = (self.project/'local-audit/SKILL.md').read_text(encoding='utf8')
        self.assertIn('$local-audit', text)
        self.assertNotIn('sugar-audit', text)
        self.assertFalse((self.suite/'skills/sugar-audit').exists())
        self.assertEqual(json.loads(self.registry.read_text())['skills'], {})

    def test_guardrails(self):
        for name in ('../escape', 'con', 'a/b', 'x--y'):
            self.cli('create', name, '--scope', 'project', '--description', 'Check',
                     '--body', 'Body', '--apply', fail=True)
        for path in ('../escape', str(self.root), '.. /escape'):
            self.cli('config', '--project-path', path, '--apply', fail=True)
        self.assertFalse(self.project.exists())
        self.assertFalse(self.config.exists())

    def test_personal_path_legacy_settings(self):
        with patch.object(Path,'home',return_value=self.root/'home'):
            old=dict(scope.DEFAULTS,personal_path='skills')
            scope.validate(old)
            self.assertEqual(old['personal_path'],'.agents/skills')
            self.assertEqual(scope.folder('personal','demo',self.root,old),
                             self.root/'home/.agents/skills/demo')
            with self.assertRaises(ValueError):
                scope.validate(dict(scope.DEFAULTS,personal_path='.codex/skills'))

    def test_personal_duplicate_blocks_creation(self):
        self.personal.parent.mkdir(parents=True)
        old=self.root/'home/.codex/skills/audit'
        old.mkdir(parents=True)
        self.cli('create','audit','--scope','personal','--description','Verify',
                 '--body','Body','--apply',fail=True)
        self.assertFalse((self.personal/'audit').exists())
