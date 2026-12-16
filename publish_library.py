"""Build a local HTML snapshot from reviewed Supabase records. No database writes."""
import os
import re
from datetime import datetime, timezone
from html import escape
from pathlib import Path
from urllib.parse import urlsplit
import requests


def safe_url(url):
    parts = urlsplit(url)
    if parts.scheme != 'https' or not parts.hostname or parts.username or parts.password:
        raise ValueError('Expected a public HTTPS URL')
    return escape(url, quote=True)


def render(row):
    slug = row['slug']
    if not re.fullmatch('[a-z][a-z0-9-]{1,60}', slug) or not row['reviewed_at'] or not row['published_at']:
        raise ValueError('Invalid or unreviewed record')
    fields = [row[k].strip() for k in ('exam','branch','subject','chapter','topic','body','material_type')]
    if any(not v or '|' in v for v in fields[:4]) or not all(fields):
        raise ValueError('Incomplete lesson')
    path = escape('|'.join(fields[:4]))
    topic, body, kind = map(escape, fields[4:])
    content = f'<p style="white-space:pre-wrap">{body}</p>'
    if row.get('source_url'):
        content += f'<a href="{safe_url(row["source_url"])}">Source</a>'
    if row.get('pdf_url') or kind == 'PDF':
        if not (row.get('permission') or '').strip() or not (row.get('attribution') or '').strip():
            raise ValueError('Missing PDF rights')
        content += f'<p><a href="{safe_url(row["pdf_url"])}">Read PDF</a> · {escape(row["attribution"])}</p>'
    return f'<article class="panel" id="lesson-{slug}" data-path="{path}"><h2>{topic}</h2><details><summary>{kind}</summary>{content}</details></article>'


def publish(url, key, page, *, local_test=False):
    url = url.rstrip('/')
    pattern = r'http://127\.0\.0\.1:[0-9]+' if local_test else r'https://[a-z0-9-]+\.supabase\.co'
    if not re.fullmatch(pattern, url):
        raise ValueError('Check the project URL')
    rows = []
    seen = set()
    while True:
        res = requests.get(url+'/rest/v1/study_materials',
                           headers={'apikey': key},
                           params={'select':'*','order':'published_at.desc,slug.asc','limit':100,'offset':len(rows)},
                           timeout=20, allow_redirects=False)
        res.raise_for_status()
        if res.status_code not in (200,206):
            raise ValueError('Unexpected database response')
        batch = res.json()
        if not isinstance(batch,list) or len(batch)>100:
            raise ValueError('Unexpected database response')
        if any(item['slug'] in seen for item in batch):
            raise ValueError('Repeated database page')
        seen.update(item['slug'] for item in batch)
        if not batch:
            break
        now = datetime.now(timezone.utc)
        for item in batch:
            times = [datetime.fromisoformat(item[k].replace('Z','+00:00')) for k in ('reviewed_at','published_at')]
            if not times[0] <= times[1] <= now:
                raise ValueError('Unexpected review or publication time')
        rows.extend(batch)
    if len({r['slug'] for r in rows}) != len(rows):
        raise ValueError('Duplicate lessons')

    start, end = '<!-- library:start -->', '<!-- library:end -->'
    prefix, rest = page.read_text(encoding='utf8').split(start)
    _, suffix = rest.split(end)
    temp = page.with_suffix('.html.tmp')
    temp.write_text(prefix+start+'\n'+'\n'.join(map(render,rows))+'\n'+end+suffix, encoding='utf8')
    temp.replace(page)
    return len(rows)


if __name__ == '__main__':
    count = publish(os.environ['SUPABASE_URL'], os.environ['SUPABASE_PUBLISHABLE_KEY'], Path('library.html'))
    print('Rendered', count, 'reviewed records')
