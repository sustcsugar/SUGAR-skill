import contextlib
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import report
from report import zstd

class Replay(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.log_root = Path(temp.name)
        self.path = self.log_root/'demo'/('session.v4.jsonl.zstd' if zstd else 'session.v4.jsonl')
        self.path.parent.mkdir()
        self.events=[{'type':'session'}]

    def add(self,kind,**data):
        self.events.append(dict(type=kind,data=data,time=len(self.events),seq=len(self.events)))

    def usage(self,key,total=110):
        self.add('assistant/message',message={'id':key,'content':'NEVER_OUTPUT_THIS'},
                 usage=dict(inputTokens=20,cacheReadTokens=80,outputTokens=10,totalTokens=total))

    def run_log(self,start=0,end=100,group='model'):
        frames = [(json.dumps(e) + '\n').encode() for e in self.events]
        if self.path.suffix in {'.zstd', '.zst'}:
            frames = [zstd.compress(raw) for raw in frames]
        self.path.write_bytes(b''.join(frames))
        return report.ledger([self.path],start,end,group)

    def tools(self):
        defs=[{'name':'mcp__demo__x'+str(i)} for i in range(170)]
        defs+=[{'name':'cli'+str(i)} for i in range(27)]
        self.add('request/header',header=dict(config=dict(provider='test',model='A'),tools=defs))

    def test_idle(self):
        self.tools()
        self.usage('a')
        r=self.run_log()
        self.assertEqual(r['first']['session[1]']['mcp'],{'service[1]':170})
        self.assertEqual(r['first']['session[1]']['tools'],197)
        self.assertEqual(r['total']['first_input'],100)
        self.assertNotIn('NEVER_OUTPUT_THIS',json.dumps(r))
        self.assertFalse(r['issues'])

    def test_active(self):
        self.tools()
        self.usage('a')
        self.add('tool/call',name='mcp__demo__x0',callId='1')
        r=self.run_log()
        buf=io.StringIO()
        with contextlib.redirect_stdout(buf):
            report.render(dict(r,window='x',dimension='y'),'audit',6)
        self.assertIn('已使用',buf.getvalue())
        self.assertNotIn('核对是否需要',buf.getvalue())

    def test_window(self):
        self.usage('a')
        self.usage('b')
        self.usage('c')
        r=self.run_log(2,3)
        self.assertEqual(r['total']['total'],110)
        self.assertFalse(r['first'])

    def test_duplicate_corrupt(self):
        self.usage('a')
        self.usage('a')
        self.usage('b',999)
        r=self.run_log()
        self.assertEqual(r['total']['total'],110)
        self.assertEqual(sum(r['issues'].values()),2)

    def test_tasks(self):
        self.usage('a')
        for key in ('aaaaaaaa','bbbbbbbb'):
            self.add('user/message',source={'kind':'user'},content=[{'text':'task_'+key+' ctx_'+key}])
            self.usage(key)
        self.assertEqual(len(self.run_log(group='task')['groups']),3)

    def test_format(self):
        self.assertEqual(report.count_usage(dict(inputTokens=50611,outputTokens=742,
                            totalTokens=149657,cacheReadTokens=98304)),[50611,98304,742,149657])
        self.assertIsNone(report.count_usage(dict(inputTokens=100,outputTokens=10,totalTokens=110,cacheReadTokens=80)))

    def test_inline_units(self):
        self.tools()
        self.usage('a')
        self.add('tool/call',name='read',callId='1')
        self.add('tool/result',message=dict(toolCallId='1',content='ok'))
        r=dict(self.run_log(),window='today',dimension='模型',issues={'缺用量':1})
        buf=io.StringIO()
        with contextlib.redirect_stdout(buf):
            report.render(r,'audit',6)
        text=buf.getvalue()
        for part in ('1个 | 1次 | 20Token','80Token','110Token','197个','170个','0次','4字符','1条'):
            self.assertIn(part,text)
        self.assertNotRegex(text,r'\|\s*[\d,]+(?:\.\d+)?\s*\|')
        self.assertEqual(r['total']['total'],110)

    def test_token_units(self):
        for n,s in [(0,'0Token'),(999,'999Token'),(1000,'1K'),(999999,'1M'),
                    (723851923,'723.85M'),(1234567890,'1.23B')]:
            self.assertEqual(report.quantity('总计',n),s)
        self.assertEqual(report.quantity('响应',2363),'2,363次')
        self.assertEqual(report.quantity('会话','12345678'),'12345678')

    def test_compare(self):
        self.usage('a')
        r=self.run_log()
        a=dict(r,first={'x':dict(model='before',input=156714,cache=0,tools=197,mcp={'service[1]':170})})
        b=dict(r,first={'y':dict(model='after',input=19247,cache=0,tools=24,mcp={})})
        buf=io.StringIO()
        with contextlib.redirect_stdout(buf): report.compare(a,b)
        self.assertIn('-87.7%',buf.getvalue())
        self.assertIn('156.71K | 19.25K',buf.getvalue())
        self.assertIn('197个 | 24个',buf.getvalue())

    def test_private_fields_are_not_emitted(self):
        self.path = self.path.parent / 'session.v4.jsonl'
        opaque = 'ab' * 7
        task, dispatch = 'task_' + opaque, 'ctx_' + opaque
        self.add('user/message', source={'kind': 'user'}, content=[{'text': task + ' ' + dispatch}])
        self.add('request/header', header={'config': {'provider': 'privateProvider', 'model': 'privateModel'},
                                          'tools': [{'name': 'mcp__privateService__privateAction'}]})
        self.usage('sensitiveMessage')
        self.add('tool/call', name='mcp__privateService__privateAction', callId='secretCall')
        self.add('tool/result', message={'toolCallId': 'secretCall', 'content': 'sensitiveResult'})
        self.run_log()
        for group in ('task', 'dispatch', 'model', 'session', 'day'):
            for fmt in ([], ['--json']):
                code, output = self.cli('--mode', 'audit', '--group', group, *fmt)
                self.assertEqual(code, 0, output)
                for value in ('demo', task, dispatch, 'privateProvider', 'privateModel', 'privateService',
                              'privateAction', 'sensitiveMessage', 'NEVER_OUTPUT_THIS', 'sensitiveResult', 'secretCall'):
                    self.assertNotIn(value, output)
                if fmt:
                    data = json.loads(output)
                    self.assertEqual(data['total']['total'], 110)
                    self.assertEqual(data['calls'], {'mcp__service[1]__tool[1]': 1})
                    self.assertEqual(list(data['first']), ['session[1]'])
        code, output = self.cli('--mode', 'audit', '--task', task, '--local-names')
        self.assertEqual(code, 0)
        self.assertIn('privateModel', output)
        self.assertIn('privateAction', output)
        self.assertNotIn(task, output)
        self.assertNotIn('sensitiveResult', output)
        self.assertEqual(self.cli('--json', '--local-names')[0], 2)

    def cli(self, *args):
        stdout = io.StringIO()
        with contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stdout):
            try:
                code = report.main(['--root', str(self.log_root),
                                    '--start', '1970-01-01T00:00:00Z', '--end', '1970-01-02T00:00:00Z', *args])
            except SystemExit as e:
                code = e.code
        return code, stdout.getvalue()

    def test_duplicate_session_names_do_not_merge_workspaces(self):
        root = self.path.parent.parent
        self.path = root / 'alpha' / 'same' / 'session.v4.jsonl'
        self.path.parent.mkdir(parents=True)
        self.usage('shared')
        self.run_log()
        other = root / 'beta' / 'same' / self.path.name
        other.parent.mkdir(parents=True)
        other.write_bytes(self.path.read_bytes())
        code, output = self.cli('--json', '--group', 'session')
        self.assertEqual(code, 0)
        self.assertEqual(json.loads(output)['sessions'], 2)
        self.assertEqual(json.loads(output)['total']['total'], 220)
        self.assertEqual(self.cli('--session', 'same')[0], 2)
        code, output = self.cli('--workspace', 'beta', '--json')
        self.assertEqual(code, 0)
        self.assertEqual(json.loads(output)['total']['total'], 110)

    def test_scope_and_argument_errors_hide_inputs(self):
        with contextlib.redirect_stderr(io.StringIO()) as stream, self.assertRaises(SystemExit):
            report.main([])
        self.assertIn('--workspace', stream.getvalue())
        for option, value in [('--start', 'sensitiveInput'), ('--top', 'sensitiveInput'),
                              ('--task', 'sensitiveInput'), ('--session', 'sensitiveInput')]:
            code, output = self.cli(option, value)
            self.assertEqual(code, 2)
            self.assertNotIn(value, output)

    def test_malformed_nested_events_are_counted(self):
        self.path = self.path.parent / 'session.v4.jsonl'
        self.add('request/header', header=[])
        self.add('assistant/message', message={'id': []})
        self.add('tool/call', name={}, callId='bad')
        self.add('assistant/message', message={'id': 'a'}, usage=['wrong-type'])
        self.usage('a')
        result = self.run_log()
        self.assertEqual(result['issues'], {'坏行': 3, '字段不符已排除': 1})
        self.assertEqual(result['total']['total'], 110)
        self.assertEqual(self.cli('--json')[0], 2)

    def test_plain_input_without_optional_zstd(self):
        self.path = self.path.parent / 'session.v4.jsonl'
        self.usage('a')
        self.run_log()
        with patch.object(report, 'zstd', None):
            self.assertEqual(self.cli('--json')[0], 0)
            self.path.with_suffix('.jsonl.zst').write_bytes(b'unavailable')
            code, output = self.cli('--json')
            self.assertEqual(code, 2)
            self.assertIn('Zstandard', output)
            self.assertEqual(json.loads(output)['total']['total'], 110)

    @unittest.skipUnless(zstd, 'compressed fixtures require Zstandard')
    def test_truncated_or_invalid_zstd_is_reported(self):
        self.path.write_bytes(b'not a frame')
        code, output = self.cli('--json')
        self.assertEqual(code, 2)
        self.assertTrue(json.loads(output)['issues'])

    def test_symlinked_log_and_directories_are_excluded(self):
        self.path = self.path.parent / 'session.v4.jsonl'
        self.usage('a')
        self.run_log()
        root = self.path.parent.parent
        alias = root / 'other'
        alias.mkdir()
        # Simulate reparse points even when Windows forbids creating symlinks.
        with patch.object(report, 'safe_entry', side_effect=lambda p: p != self.path.parent):
            self.assertEqual(report.log_paths(root), [])
        with patch.object(report, 'safe_entry', side_effect=lambda p: p != self.path):
            self.assertEqual(report.log_paths(root), [])


if __name__=='__main__': unittest.main()
