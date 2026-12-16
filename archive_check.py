"""Recover original metadata privately. Optional read-only public object inspection."""
import argparse
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from urllib.parse import quote
import hashlib
import json
import re

from recover_bank import git, REF, ROOT


def records():
    source=git('show',REF+':js/pyq-hub.js').decode('utf8')
    lines=source.splitlines()
    base=re.search(r'SUPABASE_STORAGE_BASE = "(https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/exam-papers)"',source)[1]
    index=json.loads(Path('data/pyq-review.json').read_text(encoding='utf8'))
    assert len(index)==407
    for entry in index:
        i=entry['legacyLine']-1
        row=dict(re.findall(r'(exam|year|shift|file): "([^"]*)"',lines[i]))
        assert len(row)==4 and row['file'].lower().endswith('.pdf') and '..' not in row['file']
        stream=next(l.split('"')[1] for l in reversed(lines[:i]) if '": [' in l)
        url=base+'/pyq/'+quote(row['file'],safe='/')
        yield dict(row,stream=stream,url=url,line=i+1,authority=entry['authority'],
                   rights='unresolved',identity='pending',completeness='pending')


def inspect(row):
    import requests
    import pymupdf
    path=ROOT/'objects'/hashlib.sha256(row['url'].encode()).hexdigest()
    result=dict(row)
    if path.exists():
        prior=json.loads(path.read_text(encoding='utf8'))
        if prior.get('status')=='parsed' and all(prior.get(k)==row[k] for k in ('url','file','line','stream','year','exam','shift')):
            return prior
    try:
        with requests.get(row['url'],timeout=(6,30),stream=True,allow_redirects=False) as response:
            result['http']=response.status_code
            if response.status_code!=200:
                return dict(result,status='http '+str(response.status_code))
            raw=bytearray()
            for chunk in response.iter_content(65536):
                raw.extend(chunk)
                if len(raw)>64*1024*1024:
                    return dict(result,status='exceeds inspection memory limit')
            result.update(size=len(raw),sha256=hashlib.sha256(raw).hexdigest())
            if not raw.startswith(b'%PDF-'):
                return dict(result,status='non-PDF response')
        with pymupdf.open(stream=raw,filetype='pdf') as doc:
            result.update(pages=len(doc),repaired=doc.is_repaired)
            if doc.needs_pass or not len(doc):
                return dict(result,status='locked or empty')
            texts=[]
            blank=[]
            for page in doc:
                scale=256/max(page.rect.width,page.rect.height)
                pix=page.get_pixmap(matrix=pymupdf.Matrix(scale,scale),colorspace=pymupdf.csGRAY)
                if min(pix.samples)>245:
                    blank.append(page.number+1)
                texts.append(' '.join(page.get_text().casefold().split()))
            text='\n'.join(texts)
            result.update(blankCandidates=blank,textChars=len(text),yearMentioned=row['year'] in text)
            if len(text.strip())>100:
                result['textSHA256']=hashlib.sha256(text.encode()).hexdigest()
            result['status']='parsed'
    except Exception as error:
        result['status']=type(error).__name__
    return result


def check_cached(rows):
    """Check the local evidence against rollback without issuing any requests."""
    saved=json.loads((ROOT/'inspection.json').read_text(encoding='utf8'))
    by_line={row['line']:row for row in saved}
    assert len(saved)==len(by_line)==len(rows)==len({x['url'] for x in rows})==407
    for row in rows:
        prior=by_line[row['line']]
        assert all(prior[k]==row[k] for k in ('url','file','line','stream','year','exam','shift','authority')), row['line']
        cache=ROOT/'objects'/hashlib.sha256(row['url'].encode()).hexdigest()
        assert prior==json.loads(cache.read_text(encoding='utf8')), row['line']
        if prior['status']=='parsed':
            assert prior['http']==200 and prior['pages']>0 and re.fullmatch('[a-f0-9]{64}',prior['sha256'])
    print('Records reconciled',len(saved),Counter(x['status'] for x in saved))
    for field in ('sha256','textSHA256'):
        groups={}
        for row in saved:
            if row.get(field):
                groups.setdefault(row[field],[]).append(row['line'])
        print(field,'matching rollback lines',[group for group in groups.values() if len(group)>1])


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--read-public',action='store_true')
    parser.add_argument('--sample',action='store_true')
    parser.add_argument('--check-cached',action='store_true')
    args=parser.parse_args()
    if args.check_cached:
        return check_cached(list(records()))
    assert not ROOT.resolve().is_relative_to(Path.cwd().resolve())
    (ROOT/'objects').mkdir(exist_ok=True,parents=True)
    rows=list(records())
    (ROOT/'catalogue.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
    print('Recovered',len(rows),'unique paths',len({x['url'] for x in rows}),flush=True)
    if not args.read_public:
        return
    import pymupdf
    pymupdf.TOOLS.mupdf_display_errors(False)
    pymupdf.TOOLS.mupdf_display_warnings(False)
    checked=[]
    # MuPDF document processing stays single threaded.
    with ProcessPoolExecutor(max_workers=3) as pool:
        for start in range(0,1 if args.sample else len(rows),6):
            batch=rows[:1] if args.sample else rows[start:start+6]
            for result in pool.map(inspect,batch):
                checked.append(result)
                path=ROOT/'objects'/hashlib.sha256(result['url'].encode()).hexdigest()
                path.write_text(json.dumps(result,ensure_ascii=False),encoding='utf8')
            if len(checked)%30==0:
                print(len(checked),Counter(x['status'] for x in checked),flush=True)
            if any(x.get('http')==429 for x in checked) or (len(checked)>=4 and all('http' not in x for x in checked)):
                break
    print('Checked',len(checked),Counter(x['status'] for x in checked))
    for field in ['sha256','textSHA256']:
        counts=Counter(x[field] for x in checked if field in x)
        print(field,'extra matches',sum(n-1 for n in counts.values()))
    if not args.sample:
        if len(checked)!=len(rows):
            raise RuntimeError('Incomplete inspection. Keeping the last complete index.')
        staging=ROOT/'inspection.pending.json'
        staging.write_text(json.dumps(checked,ensure_ascii=False,indent=2),encoding='utf8')
        staging.replace(ROOT/'inspection.json')


if __name__=='__main__':
    main()
