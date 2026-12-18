"""One command for source, browser, packaging and benchmark checks."""
from pathlib import Path
import argparse
import hashlib
import sys
import json
from doctor import IC,ROOT,OUT,run
from governance import verify

def quick():
    verify()
    run(sys.executable,'-B','tools/test_governance.py')
    run(sys.executable,'-B','-m','unittest','discover','-s','tests')
    for f in sorted((IC/'tests').glob('*.test.mjs')):
        run('node',f,cwd=IC)

def full():
    OUT.mkdir(exist_ok=True,parents=True)
    for f in sorted((IC/'examples').glob('*/*.json')):
        name=f.parent.name if f.stem=='architecture' else f.stem
        formats='html,svg,scene,report'
        if name in ('overview','storage-paper','unified'):
            formats+=',readonly,pdf,png,gray,json'
        run('node','bin/hwdiagram.mjs','finalize',f,OUT/(name+'.html'),'--export',formats,cwd=IC)
    run('node','bin/hwdiagram.mjs','finalize',IC/'examples/cells/storage-paper.json',
        OUT/'panel-editor.html','--export','html,svg,json,report',cwd=IC)
    from tempfile import TemporaryDirectory
    with TemporaryDirectory() as project:
        run('node', IC/'bin/hwdiagram.mjs', 'finalize', IC/'examples/cells/storage-paper.json',
            '--task', 'paper', '--export', 'html,svg,pdf,png,json,visual,coordinates,scene,report,gray', cwd=project)
        root = Path(project)/'.sugar'
        expected = {'outputs': {'html','svg','pdf','png','ir.json'},
                    'cache': {'visual.json','layout.json','scene.json'},
                    'reports': {'report.json','gray.png'}}
        for category, extensions in expected.items():
            files = (root/category/'architecture-ic/paper').iterdir()
            if {p.name for p in files} != {'diagram.'+ext for ext in extensions}:
                raise ValueError('Unexpected managed publication files in '+category)
    run('node','bin/catalog.mjs',OUT/'library',cwd=IC)
    for name in ['browser','library','editor','export-view','multi-layout-browser','panel-hierarchy-browser','workspace-controls-browser']:
        run('node','tests/'+name+'.cjs',OUT,cwd=IC)
    run('node','tests/layers.mjs',OUT/'dma.html',OUT/'overview.html',cwd=IC)
    run('node','tests/gallery.mjs',OUT/'gallery',cwd=IC)
    baseline=json.loads((ROOT/'tools/visual-baseline.json').read_text(encoding='utf8'))
    for name,digest in baseline.items():
        if hashlib.sha256((OUT/'gallery'/(name+'.svg')).read_bytes()).hexdigest()!=digest:
            raise ValueError('Review SVG geometry and labels before updating baseline: '+name)
    import pymupdf
    with pymupdf.open(OUT/'confirmed.pdf') as doc:
        text=doc[0].get_text()
        if len(doc)!=1 or abs(doc[0].rect.width*25.4/72-190)>0.5 or 'Lane XYZ' not in text or 'Parallel compute' in text:
            raise ValueError('Edited view print mismatch')
    pdf_checks([OUT/'confirmed.pdf',OUT/'overview.pdf', OUT/'storage-paper.pdf', OUT/'unified.pdf'])
    pdf_checks(sorted((OUT/'gallery').glob('*.pdf')))

def pdf_checks(paths):
    import pymupdf
    report={}
    for path in paths:
        with pymupdf.open(path) as doc:
            page=doc[0]
            size=min(s['size'] for b in page.get_text('dict')['blocks'] for l in b.get('lines',[]) for s in l['spans'])
            if len(doc)!=1 or size<8 or page.get_images() or not all(doc.extract_font(f[0])[3] for f in page.get_fonts()):
                raise ValueError('Print gate failed '+str(path))
            report[path.name]=dict(minPt=size,width=page.rect.width)
    if not report:raise ValueError('No PDF evidence')
    (OUT/('print-'+paths[0].parent.name+'.json')).write_text(json.dumps(report,indent=2))

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    group=parser.add_mutually_exclusive_group()
    for key in ['quick','full','release','benchmark']:
        group.add_argument('--'+key,action='store_true')
    args=parser.parse_args()
    if args.release:
        run(sys.executable,'-B','tools/pack.py')
    elif args.benchmark:
        import benchmark
        benchmark.main()
        for case in (ROOT/'benchmarks/hardware').iterdir():
            if case.is_dir():pdf_checks(sorted((OUT/case.name).glob('*.pdf')))
    else:
        quick()
        if args.full:full()
