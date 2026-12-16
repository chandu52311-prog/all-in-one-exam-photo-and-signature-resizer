"""Independent release checks for subject exercises and lessons."""
import json
import math
import re
import unittest
from fractions import Fraction
from pathlib import Path
from urllib.parse import urlsplit
from validate_mocks import fingerprint


def read(path):
    return Path(path).read_text(encoding='utf-8-sig')


BANK = {p.stem[8:]:json.loads(read(p))[0] for p in Path('mocks/subjects').glob('*.json')}


class Catalog(unittest.TestCase):
    def test_numerical_keys(self):
        pi, exp, sqrt=math.pi, math.exp, math.sqrt
        # Reference quantities in the units requested in each original prompt.
        targets = {
          'CIVIL':[.6/1.6,5*2.1,164/.68,24*6/4,100*.18*2.7/.81,2*(.2/.1)**2,200*(1-exp(-1.15))],
          'CHEM':[math.log(2)/.06,1.4/2.4,900*2*.08/.001,.76/1.36,5*3*25,1-exp(-1)],
          'CS':[math.log2(32)-1,32-math.log2(4096),2+.05*40,2**4-2],
          'EC':[6*2,22*math.log2(16),63*.023,6.02*10+1.76,377/3],
          'EE':[1/(2*pi*sqrt(.1*.0001)),5*(1-exp(-1)),None,10*15-25,400/15*sqrt(3),1000/50,.5,2/20],
          'IN':[2*110e-6,100*(1+.00385*60),5000/2048,sqrt(1.5**2-1.48**2),1+15/2],
          'ME':[100*(1-311/611),32000/120,500*25/1000,54*2*54/.05/1000,70/25,40000/(pi*100)],
          'POWER':[(1000-974)/10,220**2/422,sqrt(121),sqrt(3)*9*.4*.8,230/5,120*50/12,2*pi*50*.18,14**2*.4,230*9*.8],
          'SCE':[8*4**2/8,1e-5*.4*2,20*40,5-2,1/2000],
          'SME':[100/200000,12e-6*2000*50,10*600*2*pi/60000,2*4.2*20,80],
          'SEE':[226/math.hypot(16,22),1000*.98,1/(2*pi*50*1e-5),4.44*50*100*.02],
          'SIGNALS':[10/2,1/(2*pi*.1),8*8,2**4,2*(20+5)],
          'BANK':[(1.05*1.07-1)*100,1500*.07*2,16*8/2,math.log(30250/25000,1.1),590/18,(20*62+30*72)/50],
          'SSC':[(1.14*.93-1)*100,177/93,40*(1-9/29),144/24+144/43,360/25],
          'RAIL':[360-30,2*(8+6),21*8**2/2,None,1120*.9],
          'LOGIC':[46+16,math.comb(6,2),2*4*3*2,1-.95*.92,None],
          'GA':[2/(1/38+1/56),13**2-2*16,5+8*4,pow(5,31,4),144,None,26,576/36],
        }
        for subject, values in targets.items():
            questions=BANK[subject]['questions_json']
            self.assertEqual(len(questions),len(values))
            for q,expected in zip(questions,values):
                if expected is None:
                    continue
                answer=q['options'][q['correct']].replace(',','').strip('₹')
                actual=float(re.match(r'[0-9.]+(?:e-\d+)?',answer)[0])
                self.assertTrue(math.isclose(actual,expected,rel_tol=.002,abs_tol=1e-9),
                                (subject,q['id'],actual,expected))

    def test_question_design(self):
        seen=set()
        for test in BANK.values():
            self.assertTrue(test['difficulty'] in ('Applied','Advanced','Foundation'))
            for q in test['questions_json']:
                prompt, choices, _=fingerprint(q)
                self.assertNotIn(prompt,seen)
                seen.add(prompt)
                self.assertGreater(len(q['explanation'].strip()),30)
                numeric=[]
                for choice in choices:
                    try:
                        numeric.append(Fraction(choice))
                    except (ValueError,ZeroDivisionError):
                        pass
                self.assertEqual(len(numeric),len(set(numeric)),q['id'])

    def test_sources(self):
        js=read('js/pyq-hub.js')
        catalog=json.JSONDecoder().raw_decode(js.split('const COMPREHENSIVE_AUTHORITY_CATALOG = ')[1])[0]
        sources=set()
        for branch, papers in catalog['GATE']['subStreams'].items():
            self.assertEqual({p['year'] for p in papers},set(map(str,range(2019,2027))) if branch in {'CE','CH','CS','EC','EE','IN','ME'} else {'2026'})
            for paper in papers:
                url=paper['source']
                self.assertEqual(urlsplit(url).hostname,'gate2026.iitg.ac.in')
                self.assertIn('/'+paper['year']+'/',url)
                self.assertTrue(url.split('/')[-1].upper().startswith(branch))
                self.assertEqual(paper['permission'],'link only')
                self.assertNotIn(url,sources)
                sources.add(url)
        self.assertEqual(len(sources),92)
        for r in json.loads(read('data/pyq-review.json')):
            if r['originalTitle'].startswith('GATE '):
                self.assertTrue(r['officialAlternatives'])
                self.assertTrue(set(r['officialAlternatives']) <= sources)
            self.assertEqual(r['reviewStatus'],'withheld')
            self.assertIsNone(r['permission'])

    def test_patterns(self):
        data=json.loads(read('data/exam-patterns.json'))
        self.assertEqual(data['exams']['GATE_EE']['fullPapers'],['gate-ee-01','gate-ee-02','gate-ee-03'])
        p=data['patterns']['gateEngineering2027']
        self.assertEqual((p['minutes'],p['questions'],p['marks']),(180,65,100))
        for key in ('questions','marks'):
            self.assertEqual(sum(x[key] for x in p['sections']),p[key])
        self.assertEqual([Fraction(p['types'][k]['wrongFraction'])*2 for k in ('MCQ','MSQ','NAT')],[Fraction(-2,3),0,0])
        self.assertTrue(p['enabled'])

    def test_template_and_transformer_answers(self):
        from review_queue import template
        from collections import Counter
        self.assertEqual(template('Find 13.5 V'),template('Find 28 V'))
        stems=Counter(template(fingerprint(q)[0]) for t in BANK.values() for q in t['questions_json'])
        self.assertEqual([s for s,n in stems.items() if n>1],[])
        q=BANK['TRAFO']['questions_json']
        answers=[x['options'][x['correct']] for x in q]
        self.assertEqual(answers[0],f'{.08*25/10:.2f} pu')
        self.assertEqual(answers[3],f'{100*(.02*.8+.04*.6):+.1f}%')
        self.assertEqual(answers[5],f'{10*(600//200)**2} Ω')

    def test_topic_routes(self):
        html=read('library.html')
        ids=re.findall(r'<article class="panel" id="([^"]+)" data-path="[^"]+">',html)
        self.assertGreater(len(ids),27)
        self.assertEqual(len(set(ids)),len(ids))
        for key in re.findall(r'href="/mock.html\?subject=(\w+)"',html):
            self.assertIn(key,BANK)
        subjects=re.findall(r'data-subject="(\w+)"',read('mock.html'))
        self.assertEqual(sorted(subjects),sorted(BANK))
        self.assertEqual(len(re.findall('<h1>',read('index.html'))),1)
