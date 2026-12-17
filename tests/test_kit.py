"""从交付根目录执行 python3 -B tests/test_kit.py。只使用标准库和临时目录。"""
import hashlib
import os
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
SKILLS = BASE / 'skills'
CASE = SKILLS / 'sugar-implement/scripts/case.py'
LAB = BASE / 'examples/sync-lab'


def run(script, *args, expected=0):
    result = subprocess.run([sys.executable, '-B', str(script), *map(str, args)],
                            capture_output=True, text=True, encoding='utf8',
                            env=dict(os.environ, PYTHONUTF8='1'))
    if result.returncode != expected:
        raise AssertionError(f'退出 {result.returncode}，预期 {expected}\n{result.stdout}\n{result.stderr}')
    return result.stdout


class Kit(unittest.TestCase):
    def test_version(self):
        version = (BASE/'VERSION').read_text(encoding='ascii').strip()
        self.assertRegex(version, r'^[0-9]+\.[0-9]+\.[0-9]+$')
        if (BASE/'tools/build.py').exists():
            self.assertIn('V.' + version + '</div>', (BASE/'SUGAR-site/index.html').read_text(encoding='utf8'))
            return
        self.assertEqual((BASE/'README.md').read_text(encoding='utf8').splitlines()[0],
                         '# SUGAR　' + version)
        self.assertIn('**' + version + '　｜', (BASE/'SUGAR.md').read_text(encoding='utf8'))
        self.assertIn('V.' + version + '</div>', (BASE/'SUGAR.html').read_text(encoding='utf8'))

    def test_links(self):
        self.check_links(SKILLS)

    def test_isolated_installs(self):
        with tempfile.TemporaryDirectory() as tmp:
            for entry in SKILLS.glob('*/SKILL.md'):
                name = entry.parent.name
                dest = Path(tmp) / name
                with self.subTest(skill=name):
                    run(BASE/'tools/install.py', '--skill', name, '--dest', dest, '--apply')
                    self.assertTrue((dest/name/'SKILL.md').is_file())
                    self.check_links(dest)

    def check_links(self, root):
        for p in root.rglob('*.md'):
            prose = re.sub(r'^```[^\n]*\n.*?^```[ \t]*$', '', p.read_text(encoding='utf8'),
                          flags=re.MULTILINE | re.DOTALL)
            for rel in re.findall(r'\]\(([^)]+)\)', prose):
                if rel.startswith(('https://', 'http://')):
                    continue
                q = (p.parent / rel).resolve()
                self.assertTrue(q.is_file() and root.resolve() in q.parents, (p, q))

    def test_skills(self):
        names = {p.parent.name for p in SKILLS.glob('*/SKILL.md')}
        self.assertEqual(names, {
            'sugar-decide', 'sugar-sharpen', 'sugar-reframe', 'sugar-spec',
            'sugar-implement', 'sugar-implement-spec', 'sugar-tdd',
            'sugar-review', 'sugar-audit', 'sugar-codebase', 'sugar-refine',
            'sugar-create-skill', 'sugar-go', 'sugar-assets', 'sugar-check', 'sugar-architecture-ic', 'sugar-grill-me', 'sugar-grill-with-docs', 'sugar-grilling', 'sugar-domain-modeling',
        })
        for name in names:
            folder = SKILLS / name
            self.assertIn('name: '+name+'\n', (folder/'SKILL.md').read_text(encoding='utf8'))
            header = (folder/'SKILL.md').read_text(encoding='utf8').split('---',2)[1]
            interface = (folder/'agents/openai.yaml').read_text(encoding='utf8')
            self.assertIn(f'  display_name: "{name}"', interface.splitlines())
            if name in {'sugar-grill-me','sugar-grill-with-docs','sugar-grilling','sugar-domain-modeling'}:
                fields = ['name','description']
                if name in {'sugar-grill-me', 'sugar-grill-with-docs'}:
                    fields.append('disable-model-invocation')
                    self.assertIn('disable-model-invocation: true',header)
                    self.assertIn('allow_implicit_invocation: false',(folder/'agents/openai.yaml').read_text(encoding='utf8'))
                    deps = ['sugar-grilling']
                    if name == 'sugar-grill-with-docs':
                        deps.append('sugar-domain-modeling')
                    for dep in deps:
                        self.assertIn('"'+dep+'"', (folder/'SKILL.md').read_text(encoding='utf8'))
                        self.assertTrue((SKILLS/dep/'SKILL.md').is_file())
                if name == 'sugar-domain-modeling':
                    for ref in ['ADR-FORMAT.md','GLOSSARY-FORMAT.md']:
                        self.assertTrue((folder/ref).is_file())
                self.assertEqual([x.split(':',1)[0] for x in header.strip().splitlines()], fields)
                continue
            if name == 'sugar-assets':
                self.assertNotIn('disable-model-invocation', header)
                continue
            if name == 'sugar-architecture-ic':
                self.assertEqual([x.split(':',1)[0] for x in header.strip().splitlines()], ['name','description'])
                self.assertIn('$'+name, (folder/'agents/openai.yaml').read_text(encoding='utf8'))
                self.assertTrue((folder/'bin/hwdiagram.mjs').is_file())
                continue
            self.assertEqual([x.split(':',1)[0] for x in header.strip().splitlines()], ['name','description','disable-model-invocation'])
            self.assertIn('disable-model-invocation: true',header)

    def test_audit_scope(self):
        audit = (SKILLS/'sugar-audit/SKILL.md').read_text(encoding='utf8')
        for term in ('没有 Git 差异', '部分审计', '人工抽样', '未覆盖项', 'sugar-review', 'sugar-codebase'):
            self.assertIn(term, audit)

    def test_go_lists_suite(self):
        guide = (SKILLS/'sugar-go/SKILL.md').read_text(encoding='utf8')
        for skill in SKILLS.glob('*/SKILL.md'):
            if skill.parent.name != 'sugar-go':
                self.assertIn(f'${skill.parent.name}', guide)

    def test_skill_creation_handoff(self):
        target = SKILLS/'sugar-create-skill'/'SKILL.md'
        for source in ('sugar-go', 'sugar-refine'):
            body = (SKILLS/source/'SKILL.md').read_text(encoding='utf8')
            self.assertIn('$sugar-create-skill', body)
        self.assertTrue(target.is_file())

    def test_install(self):
        with tempfile.TemporaryDirectory() as d:
            dest = Path(d)/'skills'
            cmd = [BASE/'tools/install.py', '--dest', dest]
            run(*cmd)
            self.assertFalse(dest.exists())
            run(*cmd, '--apply')
            self.assertEqual({p.name for p in dest.iterdir()},
                             {p.parent.name for p in SKILLS.glob('*/SKILL.md')})
            run(*cmd, '--apply')
            file = dest/'sugar-decide/SKILL.md'
            file.write_text('private', encoding='utf8')
            run(*cmd, '--apply', expected=2)
            self.assertEqual(file.read_text(encoding='utf8'), 'private')

    def test_case(self):
        run(CASE, 'check', LAB)
        with tempfile.TemporaryDirectory() as d:
            work = Path(d)/'demo'
            run(CASE, 'init', work)
            run(CASE, 'init', work, expected=2)
            run(CASE, 'check', work, expected=2)
            old = (LAB/'case.md').read_text(encoding='utf8')
            md = work/'case.md'
            md.write_text(old, encoding='utf8')
            run(CASE, 'check', work, expected=2)
            (work/'observed.txt').write_text('fixture', encoding='utf8')
            run(CASE, 'check', work)
            for a, b, code in [('通过', '失败', 1), ('通过', '未验证', 1),
                              ('AC-2', 'AC-1', 2), ('| D-1 |', '| D-3 |', 2),
                              ('observed.txt', '../external', 2), ('observed.txt','-',2)]:
                (Path(d)/'external').write_text('fixture', encoding='utf8')
                md.write_text(old.replace(a, b), encoding='utf8')
                run(CASE, 'check', work, expected=code)

    def test_lab(self):
        script = LAB/'sync_lab.py'
        record = (LAB/'observed.txt').read_text(encoding='utf8')
        self.assertIn(hashlib.sha256(script.read_bytes()).hexdigest(), record)
        for option, failed in [('baseline',7),('local',4),('fixed',0)]:
            out = run(script, option, '--trace', expected=int(bool(failed)))
            self.assertIn(out.strip(), record)
            self.assertEqual(out.count('PASS AC-'), 10-failed)
            self.assertEqual(out.count('FAIL AC-'), failed)

    def test_post_sim_handoff(self):
        directory = BASE / 'examples/post-sim'
        report = (directory / 'evidence.md').read_text(encoding='utf8')
        for name,code in [('blocked',1), ('at-1100',1), ('offline',0)]:
            out = run(SKILLS / 'sugar-implement/scripts/plan.py', directory / (name+'.json'), expected=code)
            self.assertIn(out.strip(),report)
        result = run(CASE,'check',directory,expected=1)
        self.assertEqual(result.count('未验证'),8)

    def test_assets(self):
        for a, path in [('plan.json','examples/schedule/plan.json'),
                        ('glossary.md','skills/sugar-decide/assets/glossary.md'),
                        ('lesson.md','skills/sugar-refine/assets/lesson.md')]:
            self.assertEqual((SKILLS/'sugar-implement/assets'/a).read_bytes(), (BASE/path).read_bytes())


if __name__ == '__main__':
    unittest.main(verbosity=2)
