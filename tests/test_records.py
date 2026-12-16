"""检查源码与离线包中的真实留档样本能否沿索引查阅。"""
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class RecordTests(unittest.TestCase):
    def test_records_are_readable_from_each_index(self):
        for folder, prefix in (('adr', 'ADR'), ('issues', 'ISSUE'), ('todos', 'TODO')):
            directory = ROOT / 'docs' / folder
            index = (directory / 'index.md').read_text(encoding='utf8')
            links = re.findall(r'\]\((?:\./)?(' + prefix + r'-\d+\.md)\)', index)
            with self.subTest(folder=folder):
                self.assertTrue(links, directory)
                self.assertEqual(set(links), {p.name for p in directory.glob(prefix + '-*.md')})
                for name in links:
                    detail = (directory / name).read_text(encoding='utf8')
                    self.assertIn(Path(name).stem, detail)

    def test_spec_and_both_word_lists_ship(self):
        for name in ('GLOSSARY.md', 'VOCABULARY.md', 'docs/specs/workflow.md'):
            with self.subTest(name=name):
                self.assertTrue((ROOT / name).read_text(encoding='utf8').strip())
