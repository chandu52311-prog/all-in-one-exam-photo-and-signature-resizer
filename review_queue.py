"""Group private candidate stems for editorial triage. Never publishes or marks reviewed."""
from collections import defaultdict
import json
import re
import sqlite3
from recover_bank import ROOT


def template(stem):
    # Numeric variations can hide identical reasoning. Flag for inspection only.
    return ' '.join(re.findall(r'[a-z]+|#',re.sub(r'\d+(?:\.\d+)?','#',stem.casefold())))


if __name__=='__main__':
    groups=defaultdict(list)
    with sqlite3.connect((ROOT/'review-v2.sqlite').as_uri()+'?mode=ro',uri=True) as db:
        for n,signature,status in db.execute('select n,signature,decision from candidates order by n'):
            groups[template(json.loads(signature)[0])].append((n,status))
    queue=[]
    for key,items in groups.items():
        pending=[n for n,status in items if status=='pending']
        active=[n for n,status in items if status=='selected']
        if pending:
            queue.append(dict(stem=key,pending=pending,relatedPublished=active))
    queue.sort(key=lambda g:(bool(g['relatedPublished']),len(g['pending']),g['pending'][0]))
    (ROOT/'queue.json').write_text(json.dumps(queue,ensure_ascii=False),encoding='utf8')
    print(len(queue),'groups,',sum(len(g['pending']) for g in queue),'pending,',
          sum(len(g['pending']) for g in queue if g['relatedPublished']),'with a published template match')
