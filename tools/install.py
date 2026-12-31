"""仅从 skills/ 离线复制 SUGAR 英文技能。默认仅预览，明确 --apply 才写，更新先备份，目录不合并。"""
import argparse
import json
import re
import hashlib
import os
import shutil
import sys
import tempfile
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'skills/sugar-create-skill/scripts'))
from suite_dependencies import resolve_skills, personal_skills, canonical_destination, guard_skill_path, check_legacy_entry

def fingerprints(base):
    guard_skill_path(base)
    result = {}
    if base.is_symlink() or not base.is_dir():
        raise ValueError(f'不是普通目录 {base}')
    for f in base.rglob('*'):
        guard_skill_path(f)
        if f.is_symlink():
            raise ValueError(f'拒绝链接 {f}')
        if f.is_file() and f.name != '.DS_Store' and '__pycache__' not in f.parts:
            result[f.relative_to(base).as_posix()] = hashlib.sha256(f.read_bytes()).hexdigest()
    if 'SKILL.md' not in result:
        raise ValueError(f'缺少 SKILL.md {base}')
    return result


def registry(root):
    data = json.loads((root/'skills.json').read_text(encoding='utf8'))
    graph = data['skills']
    for name in [*graph, *data['bundles']]:
        if not re.fullmatch('[a-z0-9-]+', name):
            raise ValueError(name)
    for name in graph:
        if not (root/'skills'/name/'SKILL.md').is_file():
            raise ValueError('Missing skill '+name)
    resolve_skills(graph, graph, True)
    for names in data['bundles'].values():
        resolve_skills(graph, names)
    return data


def main():
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument('--dest', type=Path, default=personal_skills(), help='目标技能父目录')
    a.add_argument('--update', action='store_true', help='有差异时先备份，再完整替换')
    a.add_argument('--apply', action='store_true', help='实际复制并校验')
    a.add_argument('--skill', action='append', default=[])
    a.add_argument('--bundle', action='append', default=[])
    a.add_argument('--with-optional',action='store_true')
    args = a.parse_args()
    dest = canonical_destination(args.dest)
    guard_skill_path(dest)
    source = ROOT / 'skills'
    for protected in (source, ROOT / 'skills-zh'):
        if dest == protected or protected in dest.parents:
            raise ValueError('目标不得位于技能来源或中文对照目录内')
    data = registry(ROOT)
    roots = args.skill[:]
    for bundle in args.bundle:
        if bundle not in data['bundles']:
            raise ValueError(bundle)
        roots.extend(data['bundles'][bundle])
    names = resolve_skills(data['skills'], roots or data['skills'], args.with_optional)
    if not names:
        raise ValueError(f'没有可安装的 SUGAR 技能 {source}')
    pending = []
    for n in names:
        check_legacy_entry(n, dest)
        hashes = fingerprints(source / n)
        target = dest / n
        guard_skill_path(target)
        if target.exists():
            if fingerprints(target) != hashes:
                if not args.update:
                    raise ValueError(f'已有不同内容，请核对后用 --update 预览备份替换 {target}')
                pending.append((n, hashes, fingerprints(target)))
                print('准备备份更新', target)
            else:
                print('内容相同，跳过', target)
        else:
            pending.append((n, hashes, None))
            print('准备新建', target)
    if not args.apply:
        print('预览结束，未写入。')
        return
    dest.mkdir(parents=True, exist_ok=True)
    for n, hashes, old in pending:
        target=dest/n
        check_legacy_entry(n,dest)
        guard_skill_path(target)
        if old is not None and fingerprints(target)!=old:
            raise ValueError(f'预览后内容发生变化 {target}')
        if old is None and target.exists():
            raise ValueError(f'目标已出现 {target}')
        with tempfile.TemporaryDirectory(prefix='sugar-install-',dir=dest.parent) as tmp:
            stage=Path(tmp)/n
            shutil.copytree(source/n,stage)
            if fingerprints(stage)!=hashes or fingerprints(source/n)!=hashes:
                raise ValueError('源或暂存校验失败')
            backup=None
            if old is not None:
                backup=dest.parent/'sugar-backups'/(n+'-'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
                guard_skill_path(backup)
                backup.parent.mkdir(parents=True,exist_ok=True)
                target.rename(backup)
                if fingerprints(backup)!=old:
                    backup.rename(target)
                    raise ValueError('旧版备份校验失败')
            created_target = False
            try:
                # Create under the discovery directory so Windows ACLs inherit from it.
                # Renaming a private TemporaryDirectory would retain its restrictive ACL.
                target.mkdir()
                created_target = True
                for name in hashes:
                    output=target/name
                    output.parent.mkdir(parents=True,exist_ok=True)
                    with (stage/name).open('rb') as inp, output.open('xb') as out:
                        shutil.copyfileobj(inp,out)
                if fingerprints(target)!=hashes:
                    raise ValueError('安装结果校验失败')
            except Exception:
                if created_target and target.exists():
                    target.rename(Path(tmp)/'failed')
                if backup and not target.exists():
                    backup.rename(target)
                raise
        print('已复制并校验',target)
        if backup:
            print('旧版备份',backup)



if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError) as exc:
        print('已停止，若复制中断请核对先前新建的目录。', exc, file=sys.stderr)
        sys.exit(2)
