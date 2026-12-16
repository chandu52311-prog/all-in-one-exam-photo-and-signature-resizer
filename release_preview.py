"""Validate and optionally materialise a new, local, public-only preview directory."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
import json
import re
import shutil
import tempfile

SITE='https://www.examresizer.me'
PAGES='index about contact disclaimer iq library mock pdf privacy-policy pyq resizer terms-and-conditions'.split()


class Tags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags=[]

    def handle_starttag(self,tag,attrs):
        self.tags.append((tag,dict(attrs)))


def assets():
    names=set("""manifest.json robots.txt sitemap.xml ads.txt sw.js favicon.png apple-touch-icon.png
        favicon-192.png favicon-512.png og-image.png site.css utilities.css brand.css
        data/exam-patterns.json vendor/lucide.min.js vendor/lucide-LICENSE
        vendor/pdf.min.js vendor/pdf.worker.min.js vendor/pdfjs-LICENSE vendor/tailwind-LICENSE
        vendor/pdf-lib/1.17.1/pdf-lib.min.js vendor/pdf-lib/1.17.1/LICENSE.md
        vendor/gema-wasm/0.13.0/gema_wasm.js vendor/gema-wasm/0.13.0/gema_wasm_bg.wasm
        vendor/gema-wasm/0.13.0/LICENSE-APACHE vendor/gema-wasm/0.13.0/LICENSE-MIT""".split())
    names.update(p+'.html' for p in PAGES)
    names.update('js/'+n+'.js' for n in 'app mock-test study results paper pyq-hub resizer iq-arena pdf-suite pdf-compression.worker'.split())
    mock=Path('mock.html').read_text(encoding='utf8')
    for code in re.findall(r'data-subject="([A-Z0-9_]+)"',mock):
        names.add('mocks/subjects/SUBJECT_'+code+'.json')
    exams=json.loads(Path('data/exam-patterns.json').read_text(encoding='utf8'))['exams']
    for entry in exams.values():
        for slug in entry['fullPapers']+entry.get('subjectPapers',[]):
            if not re.fullmatch(r'(gate|practice)-[a-z0-9_]+-[0-9]{2}',slug):
                raise ValueError('Unexpected paper filename')
            names.add('data/'+slug+'.json')
    return names


def check():
    names=assets()
    for name in names:
        path=Path(name)
        if not path.is_file() or path.resolve()!=Path.cwd()/name:
            raise ValueError('Missing or redirected asset '+name)
        if path.suffix in ('.js','.html','.json'):
            text=path.read_text(encoding='utf-8-sig')
            if any(token in text for token in ('sb_secret_', 'BEGIN PRIVATE KEY','service_role','review-v2.sqlite','/storage/v1/object/public/exam-papers')):
                raise ValueError('Private marker in '+name)
    listed=[e.text for e in ElementTree.parse('sitemap.xml').findall('.//{*}loc')]
    required=set()
    for page in PAGES:
        canonical=SITE+'/'+('' if page=='index' else page+'.html')
        required.add(canonical)
        doc=Tags()
        doc.feed(Path(page+'.html').read_text(encoding='utf8'))
        if [a.get('href') for t,a in doc.tags if t=='link' and a.get('rel')=='canonical'] != [canonical]:
            raise ValueError('Canonical mismatch '+page)
        if not any(a.get('name')=='description' and a.get('content') for t,a in doc.tags if t=='meta'):
            raise ValueError('Missing description '+page)
        for t,a in doc.tags:
            link=urlsplit(a.get('href') or a.get('src') or '')
            if link.netloc and link.hostname!='www.examresizer.me' or link.scheme in ('mailto','data','tel'):
                continue
            target=link.path.lstrip('/')
            if target and target not in names:
                raise ValueError('Missing reference '+page+' -> '+target[:70])
    if len(listed)!=len(required) or set(listed)!=required:
        raise ValueError('Sitemap mismatch')
    return names


if __name__=='__main__':
    names=check()
    out=Path(tempfile.mkdtemp(prefix='examresizer-local-preview-'))
    for name in sorted(names):
        dest=out/name
        dest.parent.mkdir(exist_ok=True,parents=True)
        shutil.copyfile(name,dest)
    print('Private local preview only',out.name,len(names),'assets')
