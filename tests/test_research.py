"""No network, login or model calls."""
import importlib.util
import json
from pathlib import Path
import unittest

BASE = Path(__file__).resolve().parents[1]/'benchmarks/research'


def module(name):
    spec = importlib.util.spec_from_file_location('research_'+name, BASE/(name+'.py'))
    obj = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(obj)
    return obj


run = module('run')
score = module('score')


class ResearchTests(unittest.TestCase):
    def test_same_material_no_key(self):
        for c in run.CASES:
            for arm in run.ARMS:
                text = run.prompt(c,arm)
                self.assertEqual(text.count(c[1]),1)
                if c[2]:
                    self.assertEqual(text.count(c[2]),1)
                self.assertNotIn(c[-1],text)
                self.assertEqual('$sugar-research' in text,arm=='skill')
        self.assertEqual(len(set(c[0] for c in run.CASES)),9)

    def test_evidence(self):
        name='references/workflows/fact-check.md'
        content=(run.SKILL/name).read_text('utf8')
        for raw,expected in [(content,[name]),(json.dumps([content]),[name]),('corrupted�',[]),('',[])]:
            event=dict(type='command_execution',id='a',command='Get-Content '+name,
                       aggregated_output=raw,exit_code=0)
            item=run.observe([dict(type='item.completed',item=event)])['reads'][0]
            self.assertEqual(item['verified'],expected)
            self.assertIn(name,item['mentioned'])

    def test_metrics_and_counterexample(self):
        row=dict(case='web',arm='skill',answer='standard / historical-research',thread='abc',code=0,
                 reads=[dict(bulk=False,encoding_loss=False,verified=['references/workflows/historical-research.md'],exit=0)],
                 usage=dict(input_tokens=300,cached_input_tokens=210,output_tokens=50),
                 seconds=1,repeat=1,web=[])
        r=score.evaluate(row)
        self.assertEqual((r['total'],r['uncached']),(350,90))
        self.assertTrue(r['disclosure'])
        row['case']='local'
        self.assertFalse(score.evaluate(row)['disclosure'])
        row['reads'][0]['verified'].append('references/domains/history-genealogy.md')
        self.assertTrue(score.evaluate(row)['disclosure'])
        row['case']='web'
        self.assertFalse(score.evaluate(row)['disclosure'])
        row['usage']=None
        self.assertFalse(score.evaluate(row)['valid'])

    def test_inline_and_batched_reads(self):
        row=dict(case='usb',arm='skill',answer='quick / fact-check',thread='T',code=0,
                 reads=[],usage=dict(input_tokens=900,cached_input_tokens=600,output_tokens=50),
                 seconds=1,repeat=1,web=[])
        self.assertTrue(score.evaluate(row)['inline'])
        self.assertTrue(score.evaluate(row)['disclosure'])
        row['case']='live'
        self.assertFalse(score.evaluate(row)['inline'])
        row['case']='local'
        self.assertFalse(score.evaluate(row)['disclosure'])
        row['reads']=[dict(exit=0,bulk=False,encoding_loss=False,batch=1,verified=[
            'references/workflows/historical-research.md','references/domains/history-genealogy.md'])]
        r=score.evaluate(row)
        self.assertEqual((r['read_commands'],r['verified'],r['duplicates']),(1,2,0))
        row['reads']*=2
        self.assertFalse(score.evaluate(row)['disclosure'])
        self.assertEqual(score.evaluate(row)['duplicates'],2)
