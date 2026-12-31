"""Verify that real archived record samples in the source and offline package are reachable through their indexes."""
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class RecordTests(unittest.TestCase):
    def test_records_are_readable_from_each_index(self):
        for folder, prefix in (('adr', 'ADR'), ('issues', 'ISSUE'), ('todos', 'TODO')):
            directory = ROOT / 'docs' / folder
            index_path = directory / f'{prefix}-index.md'
            index = index_path.read_text(encoding='utf8')
            links = re.findall(r'\]\((?:\./)?(' + prefix + r'-\d+\.md)\)', index)
            with self.subTest(folder=folder):
                self.assertTrue(links, directory)
                details = {p.name for p in directory.glob(prefix + '-*.md') if p != index_path}
                self.assertEqual(set(links), details)
                for name in links:
                    detail = (directory / name).read_text(encoding='utf8')
                    self.assertIn(Path(name).stem, detail)

    def test_spec_and_project_glossary_ship(self):
        glossary = (ROOT / 'GLOSSARY.md').read_text(encoding='utf8')
        for link in re.findall(r'\]\((docs/[^)]+)\)', glossary):
            self.assertTrue((ROOT / link).is_file(), link)
        for name in ('GLOSSARY.md', 'docs/specs/workflow.md'):
            with self.subTest(name=name):
                self.assertTrue((ROOT / name).read_text(encoding='utf8').strip())
