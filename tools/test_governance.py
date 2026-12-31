import json
import unittest
from install import registry,resolve_skills
from release import ROOT,package_files

class Governance(unittest.TestCase):
    def test_closure(self):
        graph=registry(ROOT)['skills']
        self.assertEqual(resolve_skills(graph,['sugar-architecture-ic']),['sugar-assets','sugar-architecture-ic'])
        closure=resolve_skills(graph,['sugar-architecture-ic'],True)
        self.assertEqual(closure,['sugar-assets','sugar-grilling','sugar-domain-modeling','sugar-grill-with-docs','sugar-architecture-ic'])
        for malformed in [{'a':{'required':['x']}},{'a':{'required':['b']},'b':{'required':['a']}}]:
            with self.assertRaises(ValueError):resolve_skills(malformed,['a'])
    def test_interview_dependencies(self):
        data = registry(ROOT)
        self.assertEqual(resolve_skills(data['skills'], ['sugar-grill-me']),
                         ['sugar-grilling', 'sugar-grill-me'])
        bundle = resolve_skills(data['skills'], data['bundles']['design-interview'])
        self.assertCountEqual(bundle, ['sugar-assets', 'sugar-grill-me', 'sugar-grilling',
                                       'sugar-grill-with-docs', 'sugar-domain-modeling'])

    def test_implementation_dependencies(self):
        graph = registry(ROOT)['skills']
        required = resolve_skills(graph, ['sugar-implement-spec'])
        self.assertCountEqual(required, ['sugar-assets', 'sugar-tdd', 'sugar-review',
                                         'sugar-implement', 'sugar-implement-spec', 'sugar-to-tickets'])
        self.assertIn('sugar-decide', resolve_skills(graph, ['sugar-implement'], True))

    def test_vendor_notices_ship_with_skills(self):
        files = package_files()
        manifest = json.loads((ROOT/'vendor/manifest.json').read_text(encoding='utf8'))
        for name, record in manifest.items():
            with self.subTest(name=name):
                self.assertIn('LICENSE', record['sha256'])
                self.assertIn('skills/'+name+'/LICENSE', files)
                self.assertRegex(record['reference'], '/tree/[0-9a-f]{40}/')
                self.assertRegex(record['license_url'], '/blob/[0-9a-f]{40}/')

    def test_release(self):
        files=package_files()
        self.assertFalse(any(x.startswith(('benchmarks/','projects/','outputs/','skills-zh/')) for x in files))
        for name, source in files.items():
            if name.startswith('skills/'):
                self.assertEqual(source, ROOT/name)
        self.assertIn('skills.json',files)

if __name__=='__main__':unittest.main()

