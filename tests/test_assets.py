import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class Assets(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.project = self.root/'project'
        self.project.mkdir()

    def command(self, *args, fail=False):
        result = subprocess.run(args, cwd=self.project, capture_output=True, encoding='utf8')
        self.assertEqual(bool(result.returncode), fail, result.stderr)
        return result.stdout

    def install(self, skill):
        dest = self.root/'install'
        self.command(sys.executable, ROOT/'tools/install.py', '--dest', dest, '--skill', skill, '--apply')
        self.assertCountEqual(dest.iterdir(), [dest/skill, dest/'sugar-assets'])
        entry = (dest/skill/'SKILL.md').read_text(encoding='utf8')
        self.assertIn('Call the Skill tool for "sugar-assets".', entry.splitlines())
        self.assertIn('.sugar/project.md', (dest/'sugar-assets/SKILL.md').read_text(encoding='utf8'))
        return dest/skill

    def test_standalone_task_and_existing_layout(self):
        ic = self.install('sugar-architecture-ic')
        cmd = ['node', ic/'bin/hwdiagram.mjs', 'finalize', ic/'examples/dma/architecture.json', '--task']
        self.command(*cmd, '--reports', 'qa', fail=True)
        self.command(*cmd, '../escape', fail=True)
        self.command(*cmd, 'test', '--outputs', '../outside', fail=True)
        self.assertFalse(list(self.project.iterdir()))
        single = json.loads(self.command(*cmd, 'single'))['artifacts']
        self.assertEqual([Path(f).name for f in single], ['diagram.html'])
        self.assertEqual(len([f for f in self.project.rglob('*') if f.is_file()]), 1)
        batch = ['--export', 'html,svg,scene,report']
        files = json.loads(self.command(*cmd, 'demo', *batch))['artifacts']
        self.assertEqual(len(files), 4)
        self.assertEqual(list(self.project.iterdir()), [self.project/'.sugar'])
        out = self.project/'.sugar/outputs/architecture-ic/demo'
        self.assertEqual({p.suffix for p in out.iterdir()}, {'.html', '.svg'})
        for group, ext in [('cache','scene'), ('reports','report')]:
            self.assertTrue((self.project/f'.sugar/{group}/architecture-ic/demo/diagram.{ext}.json').is_file())
        (out/'diagram.svg').write_bytes(b'my edits')
        self.command(*cmd, 'demo', *batch, fail=True)
        self.assertEqual((out/'diagram.svg').read_bytes(), b'my edits')
        (self.project/'GLOSSARY.md').write_bytes(b'legacy')
        self.command(*cmd, 'next', '--outputs', 'figures', '--reports', 'qa', '--cache', 'build', *batch)
        self.assertTrue((self.project/'figures/architecture-ic/next/diagram.html').is_file())
        self.assertTrue((self.project/'qa/architecture-ic/next/diagram.report.json').is_file())
        self.assertEqual((self.project/'GLOSSARY.md').read_bytes(), b'legacy')

    def test_links_are_excluded(self):
        check = self.install('sugar-check')
        root = self.project/'.sugar/cache'
        root.mkdir(parents=True)
        outside = self.root/'other'
        outside.mkdir()
        (outside/'data').write_bytes(b'keep')
        try:
            (root/'redirect').symlink_to(outside, target_is_directory=True)
        except OSError:
            if sys.platform != 'win32':
                raise
            self.command('cmd.exe', '/c', 'mklink', '/J', root/'redirect', outside)
        self.assertEqual(self.command(sys.executable, check/'scripts/assets.py'), '')
        self.assertEqual((outside/'data').read_bytes(), b'keep')

    def test_clean_only_previewed_file(self):
        check = self.install('sugar-check')
        cmd = [sys.executable, check/'scripts/assets.py']
        self.assertEqual(self.command(*cmd), '')
        self.assertFalse(list(self.project.iterdir()))
        for category in ['tmp','work','outputs','reports']:
            path = Path('.sugar')/category/'demo/task/file'
            target = self.project/path
            target.parent.mkdir(parents=True)
            target.write_bytes(b'old')
            if category != 'tmp':
                self.command(*cmd, '--file', path, fail=True)
                self.assertTrue(target.exists())
                continue
            selected = [*cmd, '--file', path]
            preview = json.loads(self.command(*selected))['preview']
            target.write_bytes(b'changed')
            self.command(*selected, '--apply', preview, fail=True)
            self.assertEqual(target.read_bytes(), b'changed')
            self.command(*selected, '--apply', json.loads(self.command(*selected))['preview'])
            self.assertFalse(target.exists())
