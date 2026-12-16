"""SUGAR 工作单的最小结构检查器。只读 check，仅 init 新建。"""
import argparse
import re
import sys
from pathlib import Path, PureWindowsPath

HEADER = '| AC | 行为与判据 | 决定 | 任务 | 证据 | 相对路径 | 状态 |'
ASSET = Path(__file__).resolve().parents[1] / 'assets' / 'case.md'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def check(path):
    root = path.resolve(strict=True)
    f = root / 'case.md'
    require(f.is_file() and not f.is_symlink(), '需要本目录的普通文件 case.md')
    s = f.read_text(encoding='utf-8-sig')
    for key in ['目标', '边界', '基线', '负责人', '阶段', '下一步']:
        found = re.findall('^' + key + '：(.+)$', s, re.M)
        require(len(found) == 1 and found[0].strip() not in ('', '待填'), '缺失或重复字段 ' + key)
        if key == '阶段':
            require(found[0].strip() in list('SUGAR'), '阶段须为 S/U/G/A/R 之一')
    parts = [s]
    for heading in ['## 决定', '## 验收', '## 记录']:
        last = parts.pop()
        require(last.splitlines().count(heading) == 1, '缺失或重复 ' + heading)
        parts.extend(last.split('\n' + heading + '\n', 1))
    require(len(parts) == 4, '章节顺序或换行错误')
    d_ids = set()
    for line in parts[1].strip().splitlines():
        if not line.strip():
            continue
        m = re.fullmatch(r'(D-[1-9][0-9]*) +(.+)', line)
        require(m and m[2].strip() not in ('', '待填') and m[1] not in d_ids, '决策需为唯一编号和说明 ' + line)
        d_ids.add(m[1])
    rows = parts[2].strip().splitlines()
    require(len(rows) >= 3 and rows[0] == HEADER and rows[1] == '|---'*7+'|', '保留模板表头、分隔行和验收行')
    ids, evidence, open_rows = set(), {}, []
    for row in rows[2:]:
        cols = [x.strip() for x in row.strip().split('|')]
        require(len(cols) == 9 and not cols[0] and not cols[-1] and all(cols[1:-1]), '每行七格，不得空格或内嵌竖线 ' + row)
        ac, criterion, d, ticket, e, loc, state = cols[1:-1]
        for token, prefix in [(ac, 'AC'), (ticket, 'T'), (e, 'E')]:
            require(re.fullmatch(prefix + '-[1-9][0-9]*', token), '非法编号 ' + token)
        require(ac not in ids and criterion != '待填', '重复 AC 或缺判据 ' + ac)
        ids.add(ac)
        require(d in d_ids, '未定义决定 ' + d)
        require(state in ('通过', '失败', '未验证'), '非法状态 ' + state)
        require(evidence.setdefault(e, loc) == loc, '相同证据号指向不同文件 ' + e)
        if loc != '-' or state != '未验证':
            rel = Path(loc)
            require(loc != '-' and not rel.is_absolute() and not PureWindowsPath(loc).anchor
                    and '..' not in rel.parts and '\\' not in loc, '证据需为工作目录内相对路径 ' + ac)
            proof = (root / rel).resolve(strict=True)
            require(root in proof.parents and proof.is_file() and proof.stat().st_size > 0, '证据越界、为空或非文件 ' + ac)
        if state != '通过':
            open_rows.append(ac + ' ' + state)
    print(f'{len(ids)} 条验收，{len(evidence)} 个证据编号。仅核结构与文件存在性，内容和基线需复核。')
    if open_rows:
        print('未闭合：' + '，'.join(open_rows))
    return int(bool(open_rows))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['init', 'check'])
    parser.add_argument('directory', type=Path)
    args = parser.parse_args()
    try:
        if args.action == 'check':
            return check(args.directory)
        data = ASSET.read_bytes()
        args.directory.mkdir(parents=True, exist_ok=False)
        with (args.directory / 'case.md').open('xb') as out:
            out.write(data)
        print('已新建工作单，请按模板填写。')
        return 0
    except (ValueError, OSError, RuntimeError) as exc:
        print('工作单错误：', exc, file=sys.stderr)
        return 2


if __name__ == '__main__':
    sys.exit(main())
