"""离线复制 SUGAR 技能。默认仅预览，明确 --apply 才写，已有路径绝不合并。"""
import argparse
import hashlib
import os
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]



def fingerprints(base):
    result = {}
    if base.is_symlink() or not base.is_dir():
        raise ValueError(f'不是普通目录 {base}')
    for f in base.rglob('*'):
        if f.is_symlink():
            raise ValueError(f'拒绝链接 {f}')
        if f.is_file() and f.name != '.DS_Store' and '__pycache__' not in f.parts:
            result[f.relative_to(base).as_posix()] = hashlib.sha256(f.read_bytes()).hexdigest()
    if 'SKILL.md' not in result:
        raise ValueError(f'缺少 SKILL.md {base}')
    return result


def main():
    home = Path(os.environ.get('CODEX_HOME') or Path.home() / '.codex')
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument('--dest', type=Path, default=home / 'skills', help='目标技能父目录')
    a.add_argument('--apply', action='store_true', help='实际复制并校验')
    args = a.parse_args()
    dest = args.dest.expanduser().resolve()
    source = ROOT / 'skills'
    if dest == source or source in dest.parents:
        raise ValueError('目标不得位于来源目录内')
    names = sorted(path.parent.name for path in source.glob('sugar-*/SKILL.md'))
    if not names:
        raise ValueError(f'没有可安装的 SUGAR 技能 {source}')
    pending = []
    for n in names:
        hashes = fingerprints(source / n)
        target = dest / n
        if target.is_symlink() or target.exists():
            if fingerprints(target) != hashes:
                raise ValueError(f'已有不同内容，不覆盖。请先另行保留旧版并核对路径 {target}')
            print('内容相同，跳过', target)
        else:
            pending.append((n, hashes))
            print('准备新建', target)
    if not args.apply:
        print('预览结束，未写入。')
        return
    dest.mkdir(parents=True, exist_ok=True)
    for n, hashes in pending:
        target = dest / n
        target.mkdir()
        for name in hashes:
            path = target / name
            path.parent.mkdir(parents=True, exist_ok=True)
            with (source / n / name).open('rb') as src, path.open('xb') as dst:
                shutil.copyfileobj(src, dst)
        if fingerprints(target) != hashes:
            raise ValueError(f'校验不一致，请检查新目录 {target}')
        print('已复制并校验', target)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError) as exc:
        print('已停止，若复制中断请核对先前新建的目录。', exc, file=sys.stderr)
        sys.exit(2)
