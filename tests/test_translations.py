"""Reading copies are versioned with the suite but never installed."""
from contextlib import redirect_stdout
from io import StringIO
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'tools'))
from translations import PLAN, REVIEW, inspect, plan, review


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf8')


class ReadingCopies(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.graph = {'sugar-go': {'required': ['sugar-assets']}, 'sugar-assets': {}}
        write(self.root/'skills.json', json.dumps({'skills': self.graph, 'bundles': {}}))
        (self.root/'tools').mkdir()
        self.en = self.root/'skills/sugar-go'
        self.zh = self.root/'skills-zh/sugar-go'
        self.lock = self.root/REVIEW
        index = []
        for name in self.graph:
            en = self.root/'skills'/name
            zh = self.root/'skills-zh'/name
            index.append(f'[中文]({name}/SKILL.md) [English](../skills/{name}/SKILL.md)')
            for folder, desc in [(en, 'Help'), (zh, '说明')]:
                header = f'---\nname: {name}\ndescription: {desc}\n---\n\n'
                meta = f'interface:\n  display_name: "{name}"\n  short_description: "{desc}"\n'
                write(folder/'agents/openai.yaml', meta)
                if folder == zh:
                    header += f'[英文](../../skills/{name}/SKILL.md) [目录](../README.md)\n\n'
                if name == 'sugar-go':
                    header += 'Call the Skill tool for "sugar-assets".\n\n$sugar-assets\n'
                    prefix = '' if folder == en else '../../skills/sugar-go/'
                    header += f'[script]({prefix}scripts/demo.py) [guide](guide.md)\n'
                write(folder/'SKILL.md', header + desc + '\n')
        write(self.en/'scripts/demo.py', 'print(1)\n')
        write(self.en/'guide.md', 'Use --dry-run for RTL-IF-001.\n')
        write(self.zh/'guide.md', '用 --dry-run 检查 RTL-IF-001。\n')
        write(self.root/'skills-zh/README.md', '\n'.join(index))
        self.review(list(self.graph))

    def review(self, *args, **kwargs):
        with redirect_stdout(StringIO()):
            review(self.root, *args, **kwargs)

    def test_review_is_read_only_and_normalizes_line_endings(self):
        expected = self.lock.read_bytes()
        path = self.zh/'guide.md'
        path.write_bytes(path.read_text(encoding='utf8').replace('\n', '\r\n').encode())
        self.review()
        write(path, '更新 --dry-run 检查 RTL-IF-001。\n')
        with self.assertRaisesRegex(ValueError, 'sugar-go/guide.md'):
            self.review()
        self.assertEqual(self.lock.read_bytes(), expected)
        self.review(['sugar-go'])
        self.review()

    def test_changed_english_and_shared_code_need_deliberate_review(self):
        write(self.en/'guide.md', 'Try --dry-run for RTL-IF-001.\n')
        write(self.en/'scripts/demo.py', 'print(2)\n')
        before = self.lock.read_bytes()
        with self.assertRaisesRegex(ValueError, 'guide.md'):
            self.review()
        with self.assertRaisesRegex(ValueError, 'unchanged'):
            self.review(['sugar-go'])
        self.assertEqual(self.lock.read_bytes(), before)
        write(self.zh/'guide.md', '试用 --dry-run 检查 RTL-IF-001。')
        with self.assertRaisesRegex(ValueError, 'demo.py'):
            self.review(['sugar-go'])
        self.review(['sugar-go'], unchanged=True)
        self.review()

    def test_only_named_entries_are_recorded(self):
        for name in self.graph:
            with (self.root/'skills-zh'/name/'SKILL.md').open('a', encoding='utf8') as f:
                f.write('补充说明。\n')
        with self.assertRaisesRegex(ValueError, 'sugar-assets/SKILL.md'):
            self.review(['sugar-go'])
        with self.assertRaisesRegex(ValueError, 'Unknown skills'):
            self.review(['sugar-typo'])
        self.review(['sugar-assets'])

    def test_missing_extra_and_untranslated_files_fail_even_during_review(self):
        extra = self.zh/'scripts/demo.py'
        write(extra, 'print(1)\n')
        with self.assertRaisesRegex(ValueError, 'unexpected'):
            self.review(['sugar-go'], unchanged=True)
        extra.unlink()
        write(self.zh/'guide.md', (self.en/'guide.md').read_text(encoding='utf8'))
        with self.assertRaisesRegex(ValueError, 'Chinese text'):
            inspect(self.root)
        (self.zh/'guide.md').unlink()
        with self.assertRaisesRegex(ValueError, 'guide.md'):
            inspect(self.root)

    def test_navigation_metadata_links_and_dependencies_are_checked(self):
        for filename, old, new in [
            ('../README.md', 'sugar-go/SKILL.md', 'sugar-assets/SKILL.md'),
            ('agents/openai.yaml', 'sugar-go', 'sugar-wrong'),
            ('SKILL.md', 'name: sugar-go', 'name: sugar-wrong'),
            ('SKILL.md', 'description: 说明', 'description: 说明\ndisable-model-invocation: true'),
            ('SKILL.md', '$sugar-assets', 'sugar-assets'),
            ('SKILL.md', 'Call the Skill tool', 'Skip the Skill tool'),
            ('SKILL.md', '(guide.md)', '(missing.md)'),
            ('SKILL.md', '(guide.md)', '(../../skills/sugar-go/guide.md)'),
            ('SKILL.md', 'scripts/demo.py', 'SKILL.md'),
            ('guide.md', '用 --dry-run', '# 额外章节\n用 --dry-run'),
            ('guide.md', '--dry-run', '--apply'),
            ('guide.md', 'RTL-IF-001', 'RTL-IF-002'),
        ]:
            with self.subTest(file=filename, point=old):
                path = self.zh/filename
                original = path.read_text(encoding='utf8')
                self.assertIn(old, original)
                write(path, original.replace(old, new))
                with self.assertRaises(ValueError):
                    inspect(self.root)
                write(path, original)

    def test_declaration_only_change_needs_review(self):
        self.graph['sugar-go']['optional'] = []
        write(self.root/'skills.json', json.dumps({'skills': self.graph, 'bundles': {}}))
        with self.assertRaisesRegex(ValueError, 'sugar-go/SKILL.md'):
            self.review()

    def test_translated_schedule_preserves_semantics(self):
        source = (ROOT/'skills'/PLAN).read_text(encoding='utf8')
        copy = (ROOT/'skills-zh'/PLAN).read_text(encoding='utf8')
        plan(source, copy)
        for field, replacement in [('minutes', 999), ('resources', []), ('after', ['T-999'])]:
            data = json.loads(copy)
            data['tasks'][0][field] = replacement
            with self.subTest(field=field), self.assertRaises(ValueError):
                plan(source, json.dumps(data))


if __name__ == '__main__':
    unittest.main()
