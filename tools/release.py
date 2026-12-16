from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'outputs'


def package_files():
    files = {name: OUTPUT / name for name in ('README.md', 'SUGAR.md', 'SUGAR.html')}
    for name in ('VERSION', 'tools/install.py'):
        files[name] = ROOT / name
    for directory in ('skills', 'tests', 'examples'):
        for path in (ROOT / directory).rglob('*'):
            if path.is_symlink():
                raise ValueError(f'Unexpected symlink: {path}')
            if path.is_file() and '__pycache__' not in path.parts and path.name != '.DS_Store':
                files[path.relative_to(ROOT).as_posix()] = path
    return files
