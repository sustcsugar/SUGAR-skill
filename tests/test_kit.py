"""Run python3 -B tests/test_kit.py from the delivery root. Standard library and temporary directories only."""
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
SKILLS = BASE / 'skills'
LAB = BASE / 'examples/sync-lab'


def run(script, *args, expected=0):
    result = subprocess.run([sys.executable, '-B', str(script), *map(str, args)],
                            capture_output=True, text=True, encoding='utf8',
                            env=dict(os.environ, PYTHONUTF8='1'))
    if result.returncode != expected:
        raise AssertionError(f'Exit {result.returncode}, expected {expected}\n{result.stdout}\n{result.stderr}')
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
            'sugar-in-your-own-words',
            'sugar-decide', 'sugar-research', 'sugar-sharpen', 'sugar-reframe', 'sugar-spec',
            'sugar-implement', 'sugar-implement-spec', 'sugar-tdd', 'sugar-to-tickets',
            'sugar-review', 'sugar-audit', 'sugar-codebase', 'sugar-refine', 'sugar-where-is-my-token',
            'sugar-create-skill', 'sugar-go', 'sugar-assets', 'sugar-check', 'sugar-architecture-ic', 'sugar-digital-ic', 'sugar-verilog-style', 'sugar-grill-me', 'sugar-grill-with-docs', 'sugar-grilling', 'sugar-domain-modeling',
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

    def test_in_your_own_words(self):
        name = 'sugar-in-your-own-words'
        self.assertEqual(json.loads((BASE/'skills.json').read_text(encoding='utf8'))['skills'][name], {})
        self.assertIn('Use for /'+name+'.', (SKILLS/name/'SKILL.md').read_text(encoding='utf8'))
        self.assertIn('allow_implicit_invocation: false', (SKILLS/name/'agents/openai.yaml').read_text(encoding='utf8'))
        self.assertIn('`$'+name+'`', (SKILLS/'sugar-go/SKILL.md').read_text(encoding='utf8'))

    def test_research_graph(self):
        root = (SKILLS/'sugar-research').resolve()
        visited = set()

        def visit(file, stack):
            self.assertTrue(file.is_relative_to(root), file)
            self.assertNotIn(file, stack)
            if file in visited:
                return
            body = file.read_text(encoding='utf8')
            for link in re.findall(r'\]\(([^)]+\.md)\)', body):
                visit((file.parent/link).resolve(), stack + [file])
            visited.add(file)

        visit(root/'SKILL.md', [])
        self.assertEqual(visited, set(root.rglob('*.md')))
        for group, count in dict(control=4, workflows=10, methods=20, domains=13,
                                 standards=5, outputs=6).items():
            self.assertEqual(len(list((root/'references'/group).glob('*.md'))), count, group)
        self.assertEqual(len(list((root/'assets').glob('*.md'))), 6)
        entry = (root/'SKILL.md').read_text(encoding='utf8')
        # English prose and Markdown link targets expand the Chinese 2,500-character budget.
        self.assertLess(len(entry), 6000)
        self.assertLess(len(entry.splitlines()), 100)
        for word in ('quick', 'standard', 'deep', 'expert', 'auto', 'materials only', 'Do not traverse'):
            self.assertIn(word, entry)
        self.assertNotIn('references/domains/', entry)

    def test_research_install_and_routes(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = Path(tmp)/'skills'
            run(BASE/'tools/install.py', '--dest', dest, '--skill', 'sugar-research', '--apply')
            self.assertEqual({p.name for p in dest.iterdir()}, {'sugar-assets', 'sugar-research'})
            root = dest/'sugar-research'
            entry = (root/'SKILL.md').read_text(encoding='utf8')
            # Static path contracts. These do not execute a language model.
            for flow, method, domain, signal in [
                ('fact-check', 'fact-verification', 'news-events', 'Temporarily unverifiable'),
                ('argument-review', 'causality', 'society-psychology', 'reverse causality'),
                ('historical-research', 'source-tracing', 'history-genealogy', 'common archetype'),
                ('comparison', 'quantitative', 'consumer-products', 'incomparable'),
                ('diagnosis', 'validation-plan', 'engineering-hardware', 'backpressure'),
                ('decision-support', 'decision-analysis', 'finance-investment', 'status quo'),
                ('knowledge-survey', 'search', 'general', 'retractions'),
                ('mechanism', 'systems-thinking', 'economics-business', 'time delays'),
                ('forecasting', 'scenario-analysis', 'software-ai', 'leading signals'),
                ('feasibility', 'first-principles', 'scientific-research', 'minimum pilot'),
            ]:
                with self.subTest(flow=flow):
                    def read(part):
                        return (root/'references'/part).with_suffix('.md').read_text(encoding='utf8')
                    self.assertIn('workflows/'+flow+'.md', entry)
                    workflow = read('workflows/'+flow)
                    self.assertIn('methods/'+method+'.md', workflow)
                    self.assertIn('domains/'+domain+'.md', read('control/routing'))
                    texts = workflow + read('methods/'+method) + read('domains/'+domain)
                    if flow == 'fact-check':
                        texts += read('standards/fact-status')
                    self.assertIn(signal, texts)
            self.assertIn('allow_implicit_invocation: false',
                          (root/'agents/openai.yaml').read_text(encoding='utf8'))

    def test_audit_scope(self):
        audit = (SKILLS/'sugar-audit/SKILL.md').read_text(encoding='utf8')
        for term in ('does not require a Git diff', 'partial audit', 'manual samples', 'uncovered items', 'sugar-review', 'sugar-codebase'):
            self.assertIn(term, audit)

    def test_go_lists_suite(self):
        guide = (SKILLS/'sugar-go/SKILL.md').read_text(encoding='utf8')
        for skill in SKILLS.glob('*/SKILL.md'):
            if skill.parent.name != 'sugar-go':
                self.assertIn(f'${skill.parent.name}', guide)

    def test_verilog_style(self):
        folder = SKILLS/'sugar-verilog-style'
        registry = json.loads((BASE/'skills.json').read_text(encoding='utf8'))
        self.assertIn('sugar-assets', registry['skills']['sugar-verilog-style']['required'])
        self.assertIn('$sugar-verilog-style', (SKILLS/'sugar-go/SKILL.md').read_text(encoding='utf8'))
        cmd = [sys.executable, str(folder/'scripts/check_style.py')]
        subprocess.run(cmd+[str(folder/'assets')], check=True)
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/'sample.v'
            source = (folder/'assets/data_stage.v').read_text().replace('data_stage.v', p.name)
            p.write_text(source+'/* ignored; ignored; */\n')
            subprocess.run(cmd+[str(p)], check=True)
            p.write_text(source+'data_stage u(a, b);\n')
            result = subprocess.run(cmd+[str(p)], capture_output=True, text=True)
            self.assertEqual(result.returncode, 1)
            self.assertIn('named parameter', result.stdout)

    def test_digital_ic_skill(self):
        folder = SKILLS/'sugar-digital-ic'
        self.assertTrue((folder/'SKILL.md').is_file())
        self.assertTrue((folder/'agents/openai.yaml').is_file())
        entry = (folder/'SKILL.md').read_text(encoding='utf8')
        self.assertIn('Call the Skill tool for "sugar-assets".', entry)
        for term in ('Verilog', 'SystemVerilog', 'SVA', 'UVM', 'Reproduced', 'Static', 'Unverified', 'Blocked'):
            self.assertIn(term, entry)
        for name in ('rtl-sv-review.md', 'uvm-verification.md', 'tool-evidence.md'):
            self.assertTrue((folder/'references'/name).is_file())
        for name in ('design-brief.md', 'verification-plan.md', 'review-report.md'):
            self.assertTrue((folder/'assets'/name).is_file())
        rtl = (folder/'references/rtl-sv-review.md').read_text(encoding='utf8')
        for rule in ('RTL-IF-001', 'RTL-CLK-001', 'RTL-SVA-001', 'RTL-WAI-001'):
            self.assertIn(rule, rtl)
        uvm = (folder/'references/uvm-verification.md').read_text(encoding='utf8')
        for rule in ('UVM-ARCH-001', 'UVM-SEQ-001', 'UVM-SB-001', 'UVM-REG-001'):
            self.assertIn(rule, uvm)
        registry = json.loads((BASE/'skills.json').read_text(encoding='utf8'))
        self.assertIn('sugar-digital-ic', registry['skills'])
        self.assertIn('sugar-assets', registry['skills']['sugar-digital-ic'].get('required', []))
        guide = (SKILLS/'sugar-go/SKILL.md').read_text(encoding='utf8')
        self.assertIn('$sugar-digital-ic', guide)

    def test_token_report_synthetic_logs(self):
        skill = SKILLS/'sugar-where-is-my-token'
        registry = json.loads((BASE/'skills.json').read_text(encoding='utf8'))
        self.assertIn('sugar-assets', registry['skills'][skill.name]['required'])
        self.assertIn('$' + skill.name, (SKILLS/'sugar-go/SKILL.md').read_text(encoding='utf8'))
        run(skill/'scripts/test_report.py')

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

    def test_no_duplicate_records(self):
        forbidden = {'case.md', 'handoff.md', 'lesson.md', 'glossary.md',
                     'eval.md', 'release.md', 'worker.md', 'research.md', 'case.py'}
        for path in SKILLS.rglob('*'):
            if 'assets' in path.parts or path.suffix == '.py':
                self.assertNotIn(path.name, forbidden)
        state = (SKILLS/'sugar-implement/references/state.md').read_text(encoding='utf8')
        for record in ('SPEC', 'TODO', 'ISSUE', 'ADR', 'GLOSSARY.md'):
            self.assertIn(record, state)

    def test_platform_independent_guidance(self):
        for path in SKILLS.rglob('*.md'):
            text = path.read_text(encoding='utf8')
            self.assertNotRegex(text, r'飞书|Feishu|Obsidian|Zotero|lark-cli|tasklist-task-add')
            self.assertNotRegex(text, r'\*\*[SUGAR](?: [^*]+)?\*\*')
        self.assertFalse((SKILLS/'sugar-implement/references/personal.md').exists())

    def test_no_legacy_stage_instructions(self):
        paths = list(SKILLS.rglob('*.md'))
        source_checkout = (BASE/'tools/build.py').is_file()
        if source_checkout:
            paths += list((BASE/'docs/guide').glob('*.md'))
            paths += list((BASE/'docs/lab').glob('*.md'))
            paths.append(BASE/'docs/site-design.md')
        for path in paths:
            with self.subTest(path=path):
                text = path.read_text(encoding='utf8')
                self.assertNotRegex(text, r'回(?:到)? [SUGAR]\b|[SUGAR] (?:做最小|重跑|提出一条)')
                self.assertNotRegex(text, r'S 定位|U 理解|G 落地|先退重新')
        if not source_checkout:
            self.assertTrue((BASE/'SUGAR.html').is_file())
            return
        ui = (BASE/'tools/ui.js').read_text(encoding='utf8')
        semantics = re.findall(r"\['([SUGAR])','([^']+)','([^']+)'", ui)
        self.assertEqual(semantics, [('S','Situate','定位'), ('U','Understand','理解'),
                                    ('G','Ground','落地'), ('A','Act','行动'),
                                    ('R','Refine','精进')])
        for name in ('README.md', 'docs/site-design.md'):
            text = (BASE/name).read_text(encoding='utf8')
            self.assertIn('无需依次执行五步', text)
            for _, english, _ in semantics:
                self.assertIn(english, text)
        flow = (BASE/'tools/art/flow.js').read_text(encoding='utf8')
        self.assertNotIn("letter+' · '", flow)
        self.assertNotIn('stages[i][0]', flow)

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

    def test_assets(self):
        self.assertEqual((SKILLS/'sugar-implement/assets/plan.json').read_bytes(),
                         (BASE/'examples/schedule/plan.json').read_bytes())


if __name__ == '__main__':
    unittest.main(verbosity=2)

