"""Compose the standalone reading page with its project records."""
from pathlib import Path
from bs4 import BeautifulSoup

ART = Path(__file__).resolve().parent


def render(version, bodies, schedule):
    page = (ART/'page.html').read_text(encoding='utf8')
    records = []
    for key, body in bodies.items():
        if key in ('guide', 'records'):
            continue
        document = BeautifulSoup(body, 'html.parser')
        heading = document.find('h2')
        heading.name = 'summary'
        summary = heading.extract()
        records.append(f'<details id="{key}">{summary}<article>{document}</article></details>')
    return (page.replace('{{VERSION}}', version)
                .replace('<!--GUIDE-->', bodies['guide'])
                .replace('<!--RECORDS-->', bodies['records'])
                .replace('<!--EXAMPLES-->', ''.join(records))
                .replace('<!--SCHEDULE-->', schedule))
