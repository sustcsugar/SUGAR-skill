from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'outputs'


def package_files():
    files = {name: OUTPUT / name for name in ('README.md', 'SUGAR.md', 'SUGAR.html')}
    for name in ('VERSION', 'docs/asset-policy.md', 'skills.json', 'vendor/manifest.json', 'tools/install.py', 'GLOSSARY.md', 'VOCABULARY.md'):
        files[name] = ROOT / name
    for topic in ('adr', 'issues', 'todos', 'specs'):
        for path in (ROOT / 'docs' / topic).glob('*.md'):
            if path.is_symlink():
                raise ValueError(f'Unexpected symlink: {path}')
            files[path.relative_to(ROOT).as_posix()] = path
    from install import registry
    allowed = ['skills/'+name for name in registry(ROOT)['skills']]
    allowed += ['examples/post-sim','examples/schedule','examples/sync-lab',
                'tests/test_kit.py','tests/test_plan.py','tests/test_records.py']
    for entry in allowed:
        base = ROOT / entry
        if base.is_symlink() or not base.exists():
            raise ValueError(entry)
        for path in ([base] if base.is_file() else base.rglob('*')):
            if path.is_symlink():
                raise ValueError(f'Unexpected symlink: {path}')
            if path.is_file() and '__pycache__' not in path.parts and path.name != '.DS_Store':
                files[path.relative_to(ROOT).as_posix()] = path
    return files
