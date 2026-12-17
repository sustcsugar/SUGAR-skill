"""Embed the same policy in raw folders, installs and standalone archives."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POLICY = (ROOT/'docs/asset-policy.md').read_text(encoding='utf8')
START, END = '<!-- SUGAR assets -->', '<!-- /SUGAR assets -->'


def without_policy(text):
    header, sep, body = text.partition('\n---\n')
    if not sep:
        raise ValueError('Missing front matter')
    if START in body or END in body:
        if not body.startswith(START) or body.count(START) != 1 or body.count(END) != 1 or END + '\n' not in body:
            raise ValueError('Invalid asset policy markers')
        body = body.split(END + '\n', 1)[1]
    return header + sep, body


def check(path, sync=False):
    text = path.read_text(encoding='utf8')
    header, body = without_policy(text)
    if text != header + POLICY + body:
        if not sync:
            raise ValueError(f'{path}: run python tools/asset_policy.py')
        path.write_text(header + POLICY + body, encoding='utf8')
    return (header + body).encode()


if __name__ == '__main__':
    for skill in (ROOT/'skills').glob('*/SKILL.md'):
        check(skill, sync=True)
