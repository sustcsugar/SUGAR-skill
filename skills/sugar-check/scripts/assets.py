"""Inventory project-local SUGAR assets. Removal requires an exact preview token."""
import argparse
import hashlib
import json
from pathlib import Path
import stat
import time

CATEGORIES = ('work', 'outputs', 'reports', 'cache', 'tmp')


def inventory(path):
    try:
        info = path.lstat()
    except FileNotFoundError:
        return
    if stat.S_ISLNK(info.st_mode) or getattr(info, 'st_file_attributes', 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT:
        return
    if stat.S_ISDIR(info.st_mode):
        for child in sorted(path.iterdir()):
            yield from inventory(child)
    elif stat.S_ISREG(info.st_mode):
        yield path, info


def token(path, info):
    digest = hashlib.sha256(str((path.absolute(), info.st_ino, info.st_mtime_ns)).encode())
    with path.open('rb') as source:
        for block in iter(lambda: source.read(65536), b''):
            digest.update(block)
    return digest.hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--file', type=Path)
    parser.add_argument('--apply', metavar='PREVIEW_SHA256')
    parser.add_argument('--days', type=int, default=30)
    args = parser.parse_args()
    if args.days < 0 or (args.apply is not None and not args.file):
        parser.error('Specify nonnegative days and select a file before applying')
    root = Path('.sugar')
    if root.is_symlink() or (root.exists() and root.resolve() != Path.cwd().resolve()/root):
        parser.error('Linked project settings')
    for category in CATEGORIES:
        for path, info in inventory(root/category):
            if args.file and path != args.file:
                continue
            days = int((time.time()-info.st_mtime)/86400)
            row = dict(path=str(path), bytes=info.st_size, ageDays=days, stale=days >= args.days)
            if args.file:
                if category not in ('cache','tmp') or len(path.parts) < 5 or info.st_nlink != 1:
                    parser.error('Select one disposable file under cache or tmp / skill / task')
                row['preview'] = token(path, info)
                if args.apply is not None:
                    if args.apply != row['preview']:
                        parser.error('Preview changed')
                    path.unlink()
                    row['removed'] = True
            print(json.dumps(row, ensure_ascii=False))
            if args.file:
                return
    if args.file:
        parser.error('No matching local file')


if __name__ == '__main__':
    main()
