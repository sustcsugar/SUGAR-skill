"""Generate the offline handbook, website and package manifest."""
from hashlib import sha256
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote, urlsplit

from bs4 import BeautifulSoup
import markdown

from art.build import render
from release import ROOT, OUTPUT, package_files


GUIDE = ROOT / 'docs/guide/01.md'
RECORDS = ROOT / 'skills/sugar-decide/references/records.md'
SPEC_TEMPLATE = ROOT / 'skills/sugar-spec/assets/spec.md'


def write(path, content):
    path.write_bytes(content.encode('utf-8'))


def chapter(path, sections, public_sources):
    """Resolve links across the source documents inside a single HTML file."""
    html = markdown.markdown(path.read_text(encoding='utf-8'),
                             extensions=['tables', 'fenced_code', 'toc'])
    soup = BeautifulSoup(html, 'html.parser')
    key = sections[path]
    for heading in soup.find_all(re.compile('^h[1-6]$')):
        if heading.get('id'):
            heading['id'] = f'{key}-{heading["id"]}'
        heading.name = 'h' + str(min(6, int(heading.name[1]) + 1))
    for link in soup.find_all('a', href=True):
        url = urlsplit(link['href'])
        if url.scheme or url.netloc:
            continue
        target = (path.parent / unquote(url.path)).resolve() if url.path else path
        if target not in sections:
            # Keep evidence accessible in both standalone copies of the handbook.
            label = target.relative_to(ROOT).as_posix() if target.is_relative_to(ROOT) else url.path
            if target not in public_sources or target.suffix not in ('.md', '.py', '.txt', '.json'):
                link.replace_with(f'{link.get_text()}（{label}）')
                continue
            source_id = f'{key}-source-{sha256(label.encode()).hexdigest()[:12]}'
            if not soup.find(id=source_id):
                details = soup.new_tag('details', id=source_id)
                details.append(soup.new_tag('summary'))
                details.summary.string = label
                text = soup.new_tag('pre')
                text.string = target.read_text(encoding='utf8')
                details.append(text)
                soup.append(details)
            link['href'] = f'#{source_id}'
            continue
        fragment = f'-{url.fragment}' if url.fragment else ''
        link['href'] = f'#{sections[target]}{fragment}'
    for table in soup.find_all('table'):
        table.wrap(soup.new_tag('div', attrs={'class': 'table-wrap', 'tabindex': '0'}))
    return str(soup)


def schedule_examples():
    scenarios = [('许可正常', 'schedule/plan.json', 0),
                 ('许可待查', 'post-sim/blocked.json', 1),
                 ('假设 11:00 获得许可', 'post-sim/at-1100.json', 1),
                 ('改交离线简报', 'post-sim/offline.json', 0)]
    cards = []
    for name, sample, expected in scenarios:
        command = ['skills/sugar-implement/scripts/plan.py', f'examples/{sample}']
        result = subprocess.run([sys.executable, '-B', '-X', 'utf8', *command], cwd=ROOT,
                                capture_output=True, text=True, encoding='utf8')
        if result.returncode != expected:
            raise RuntimeError(f'排期演练失败 {sample}: {result.stderr}')
        report = markdown.markdown(result.stdout, extensions=['tables'])
        cards.append(f'<details><summary>{name}</summary><div class="table-wrap">{report}</div>'
                     f'<pre><code>python3 {" ".join(command)}</code></pre></details>')
    return ''.join(cards)


def main():
    OUTPUT.mkdir(exist_ok=True)
    version = (ROOT / 'VERSION').read_text(encoding='ascii').strip()
    if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version):
        raise ValueError('VERSION 应为 主版本.次版本.修订号')

    sections = {GUIDE: 'guide', RECORDS: 'records', SPEC_TEMPLATE: 'spec-template',
                ROOT/'GLOSSARY.md': 'glossary', ROOT/'VOCABULARY.md': 'vocabulary'}
    sections.update({
        ROOT/'skills/sugar-decide/assets/decision.md': 'adr-template',
        ROOT/'skills/sugar-review/assets/issue.md': 'issue-template',
        ROOT/'skills/sugar-implement-spec/assets/todo.md': 'todo-template',
    })
    for topic in ('adr', 'issues', 'todos', 'specs'):
        for path in sorted((ROOT/'docs'/topic).glob('*.md')):
            sections[path] = f'{topic}-{path.stem.lower()}'
    for i in range(1,17):
        source = {9: 'schedule/plan-guide.md',12:'lab/lab-guide.md'}.get(i,f'guide/{i:02}.md')
        sections[ROOT/'docs'/source] = f'c{i:02}'
    public_sources = {path for path in package_files().values() if not path.is_relative_to(OUTPUT)}
    bodies = {key: chapter(path, sections, public_sources) for path, key in sections.items()}
    page = render(version, bodies, schedule_examples())
    write(OUTPUT/'SUGAR.html', page)
    write(ROOT/'SUGAR-site/index.html', page)

    # Standalone Markdown in the release uses paths relative to the unpacked kit.
    notes = RECORDS.read_text(encoding='utf8')
    def release_link(match):
        label, href = match.groups()
        url = urlsplit(href)
        if url.scheme or not url.path:
            return match.group(0)
        path = (RECORDS.parent / url.path).resolve().relative_to(ROOT)
        return f'[{label}]({path.as_posix()}' + (f'#{url.fragment}' if url.fragment else '') + ')'

    notes = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', release_link, notes)
    guide = GUIDE.read_text(encoding='utf8')
    text = f'# SUGAR 工作手册\n\n**{version}　｜　讨论、实现与复盘**\n\n{guide}\n{notes}'
    write(OUTPUT/'SUGAR.md', text)
    readme = (ROOT/'docs/package-readme.md').read_text(encoding='utf8')
    write(OUTPUT/'README.md', readme.replace('{{VERSION}}', version))

    files = package_files()
    checks = [f'{sha256(path.read_bytes()).hexdigest()}  {name}\n'
              for name, path in sorted(files.items())]
    write(OUTPUT/'CHECKSUMS.sha256', ''.join(checks))
    print(f'SUGAR {version} · {len(files)} package files')


if __name__ == '__main__':
    main()
