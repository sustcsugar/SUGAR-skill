import unittest
from install import registry,resolve_skills
from release import ROOT,package_files

class Governance(unittest.TestCase):
    def test_closure(self):
        graph=registry(ROOT)['skills']
        self.assertEqual(resolve_skills(graph,['sugar-architecture-ic']),['sugar-architecture-ic'])
        closure=resolve_skills(graph,['sugar-architecture-ic'],True)
        self.assertEqual(closure,['sugar-grilling','sugar-domain-modeling','sugar-grill-with-docs','sugar-architecture-ic'])
        for malformed in [{'a':{'required':['x']}},{'a':{'required':['b']},'b':{'required':['a']}}]:
            with self.assertRaises(ValueError):resolve_skills(malformed,['a'])
    def test_release(self):
        files=package_files()
        self.assertFalse(any(x.startswith(('benchmarks/','projects/','outputs/')) for x in files))
        self.assertIn('skills.json',files)

if __name__=='__main__':unittest.main()
