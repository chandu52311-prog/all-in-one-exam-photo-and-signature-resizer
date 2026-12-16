"""Export local editorial drafts as JSON to stdout. No network or database connection."""
import json
import re
from html import unescape
from pathlib import Path


def snapshot():
    html = Path('library.html').read_text(encoding='utf-8-sig')
    html = re.sub(r'<!-- library:start -->.*?<!-- library:end -->','',html,flags=re.S)
    for key,path,title,body in re.findall(
            r'<article class="panel" id="([^"]+)" data-path="([^"]+)">\s*<h2>(.*?)</h2>(.*?)</article>',html,re.S):
        exam,branch,subject,chapter = path.split('|')
        yield dict(kind='lesson',key=key,exam=exam,subject=subject,topic=unescape(title),
                   payload=dict(branch=branch,chapter=chapter,source_html=body.strip()))
    for file in sorted(Path('mocks/subjects').glob('*.json')):
        for test in json.loads(file.read_text(encoding='utf-8-sig')):
            yield dict(kind='assessment',key=test['slug'],exam=test['group'],subject=test['title'],
                       topic='Subject practice',payload={k:v for k,v in test.items() if k!='questions_json'})
            for q in test['questions_json']:
                yield dict(kind='question',key=q['id'],exam=test['group'],subject=q['section'],
                           topic=q.get('topic') or test['title'],payload=dict(question=q,assessment=test['slug']))


    registry=json.loads(Path('data/exam-patterns.json').read_text(encoding='utf8'))
    for code,exam in registry['exams'].items():
        for slug in (exam['fullPapers'] or exam.get('subjectPapers',[])):
            pattern=registry['patterns'][exam.get('paperPatterns',{}).get(slug,exam['pattern'])]
            yield dict(kind='assessment',key=slug,exam=code,subject=pattern['stage'],
                       topic=pattern.get('kind','Full practice'),payload=pattern)
            for q in json.loads(Path('data',slug+'.json').read_text(encoding='utf8')):
                yield dict(kind='question',key=q['id'],exam=code,subject=q['section'],
                           topic=q['topic'],payload=dict(question=q,assessment=slug))

    from hashlib import sha256
    raw=Path('js/pyq-hub.js').read_text(encoding='utf8')
    catalogue=json.JSONDecoder().raw_decode(raw.split('const COMPREHENSIVE_AUTHORITY_CATALOG = ')[1])[0]
    for authority,entry in catalogue.items():
        for branch,items in entry['subStreams'].items():
            for item in items:
                url=item['source']
                yield dict(kind='pyq',key=sha256(url.encode()).hexdigest(),exam=authority,
                           subject=branch,topic=item['exam'],payload=dict(item,permission='link only'))


if __name__ == '__main__':
    print(json.dumps(list(snapshot())))
