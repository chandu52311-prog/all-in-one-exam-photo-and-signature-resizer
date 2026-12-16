import json
import re
import unittest
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit
from html import escape
from catalog_snapshot import snapshot
from review_queue import template

def read(file):
    return Path(file).read_text(encoding='utf-8-sig')

class Release(unittest.TestCase):
    def test_papers(self):
        exam=json.loads(read('data/exam-patterns.json'))['exams']
        active={name[5:]:p['fullPapers'] for name,p in exam.items() if name.startswith('GATE_') and p['fullPapers']}
        self.assertEqual(set(active),set('CE CH CS EE EC IN ME'.split()))
        for code,papers in active.items():
            self.assertIn('id="begin'+code+'"',read('mock.html'))
            for paper in papers:
                qs=json.loads(read('data/'+paper+'.json'))
                self.assertEqual(len(qs),65)
                self.assertEqual(Counter((q['section'],q['marks']) for q in qs),
                    {('GA',1):5,('GA',2):5,(code,1):25,(code,2):30})
                self.assertEqual(sum(q['marks'] for q in qs if q['math']),13)
                self.assertEqual({q['type'] for q in qs},{'MCQ','MSQ','NAT'})
                for q in qs:
                    self.assertGreater(len(q['explanation']),29)
                    if q['type']=='NAT':
                        self.assertTrue(abs(float(q['key']))<1e9)
                        self.assertEqual(q['options'],[])
                    else:
                        self.assertEqual(len(set(q['options'])),4)
                        self.assertRegex(q['key'],'^[ABCD]+$')
                        self.assertEqual(q['key'],''.join(sorted(set(q['key']))))
                        self.assertEqual(len(q['key'])>1,q['type']=='MSQ')
    def test_all_stems(self):
        questions=[x for x in snapshot() if x['kind']=='question']
        self.assertEqual(len(questions),3313)
        self.assertEqual(len(set(x['key'] for x in questions)),len(questions))
        stems=Counter(template(x['payload']['question']['en']) for x in questions)
        self.assertFalse([s for s,n in stems.items() if n>1])

    def test_batches(self):
        lessons=[x for x in snapshot() if x['kind']=='lesson']
        index={x['key']:x for x in lessons}
        self.assertEqual(len(index),len(lessons))
        register=read('CURRICULUM.md')
        seen=set()
        for batch in Path('batches').glob('*.txt'):
            lines=read(batch).splitlines()
            self.assertTrue(25<=len(lines)<=50)
            for line in lines:
                slug,section,chapter,title,*body=line.split('|')
                row=index[slug]
                self.assertEqual(row['topic'],title)
                self.assertEqual(row['payload']['chapter'],chapter)
                self.assertIn('library.html#'+slug+')',register)
                article=row['payload']['source_html']
                for text in body:
                    self.assertIn(escape(text),article)
                    self.assertNotIn(text,seen)
                    seen.add(text)
                if section.startswith('X'):
                    ref=json.loads(read('batches/references.json'))[section]
                    for pos in (3,5):
                        self.assertIn(escape(ref[pos]),article)
                    self.assertEqual(row['exam'],ref[0])
                else:
                    self.assertIn('https://ocw.mit.edu/',article)
                    self.assertIn('https://gate2027.iitm.ac.in/',article)
                self.assertIn('Independent editorial review pending',article)
    def test_kerala_sources(self):
        js=read('js/pyq-hub.js').split('const COMPREHENSIVE_AUTHORITY_CATALOG = ')[1]
        streams=json.JSONDecoder().raw_decode(js)[0]['KPSC']['subStreams']
        self.assertEqual(set(streams),{'Electrical','Civil'})
        for papers in streams.values():
            self.assertEqual(len(papers),1)
            self.assertEqual(papers[0]['permission'],'link only')
            for field in ('source','index'):
                self.assertIn(urlsplit(papers[0][field]).hostname,{'keralapsc.gov.in','www.keralapsc.gov.in'})

    def test_upsc_sources(self):
        js=read('js/pyq-hub.js').split('const COMPREHENSIVE_AUTHORITY_CATALOG = ')[1]
        papers=json.JSONDecoder().raw_decode(js)[0]['UPSC']['subStreams']['Civil Services']
        direct=[p for p in papers if p['source'].endswith('.pdf')]
        self.assertEqual(len({p['source'] for p in direct}),20)
        for p in direct:
            self.assertEqual(urlsplit(p['source']).hostname,'www.upsc.gov.in')
            self.assertIn(p['year'],p['index'])
            self.assertEqual(p['permission'],'link only')
