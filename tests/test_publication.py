import copy
import json
from pathlib import Path
import re
import unittest
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
from validate_mocks import validate, fingerprint
from publish_library import render


def read(path):
    return Path(path).read_text(encoding='utf-8-sig')


class Publication(unittest.TestCase):
    def setUp(self):
        self.bank = [t for f in Path("mocks").rglob("*.json") for t in json.loads(read(f))]

    def test_release(self):
        report = validate(self.bank)
        self.assertEqual(report["repeated_questions"], 0)
        self.assertEqual(report["repeated_tests"], 0)
        for test in self.bank:
            self.assertNotIn('answer_verified',str(test))
            self.assertGreater(test['duration_mins'],0)
            self.assertGreater(test['question_count'],0)
            key=test['slug'].split('-')[1].upper()
            self.assertIn(f'data-subject="{key}" data-count="{test["question_count"]}" data-minutes="{test["duration_mins"]}"',read('mock.html'))
            for q in test['questions_json']:
                self.assertEqual((q['marks'],q['negativeMarks']),(1,.25))

    def test_keys(self):
        answers = {t['slug']:[q['options'][q['correct']] for q in t['questions_json']] for t in self.bank}
        self.assertEqual(answers['subject-mixed-mock-01'],
            [f'{22*14*14//7} sq.cm','11/28',f'₹{10701*.11**2:.2f}',f'{12*36/(12+36):.2f} hours',str(174*3+3)])
        self.assertEqual(answers['subject-words-mock-01'],['Judicious','Explicit','reduce','scarce','difficult'])

    def test_duplicates(self):
        original=self.bank[0]
        other=copy.deepcopy(original)
        other['slug']='other'
        for q in other['questions_json']:
            q['id']+='x'
            q['en']='[Mock #3]  '+q['en'].upper()
            q['options'].reverse()
            q['correct']=len(q['options'])-1-q['correct']
        report=validate([original,other])
        self.assertEqual(report['repeated_tests'],1)
        self.assertEqual(report['repeated_questions'],len(other['questions_json']))
        q=other['questions_json'][0]
        a=fingerprint(dict(q,circuit_svg='<svg x="1" y="2"/>'))
        self.assertEqual(a,fingerprint(dict(q,circuit_svg='<svg y="2" x="1"> </svg>')))
        self.assertNotEqual(a,fingerprint(dict(q,circuit_svg='<svg x="3" y="2"/>')))

    def test_malformed(self):
        for field,value in [('correct',-1),('correct',4),('marks',0),('negativeMarks',-1),('explanation','')]:
            t=copy.deepcopy(self.bank[0])
            t['questions_json'][0][field]=value
            with self.assertRaises(ValueError):
                validate([t])
        self.bank[0]['total_marks']=44
        with self.assertRaises(ValueError):
            validate(self.bank)

    def test_rights(self):
        rows=json.loads(read('data/pyq-review.json'))
        self.assertEqual(len(set(r['legacyLine'] for r in rows)),407)
        for row in rows:
            self.assertEqual(row['reviewStatus'],'withheld')
            self.assertTrue(row['authority'] and row['originalTitle'])
            self.assertIn('permission',row)
            self.assertIn('officialSourceUrl',row)
            self.assertIn(row['documentType'],['unknown','memory-based'])
        hub=read('js/pyq-hub.js')
        self.assertNotIn('Official Master Key Verified',hub)
        self.assertNotIn('supabase.co',hub)
        for url in re.findall("source:'([^']+)'",hub):
            self.assertIn(urlsplit(url).hostname,['gate2026.iitg.ac.in','www.upsc.gov.in'])

    def test_library_gate(self):
        row=dict(slug='example',exam='A',branch='B',subject='C',chapter='D',topic='E',
                 material_type='PDF',body='<unsafe>',reviewed_at='test',published_at='test',pdf_url='https://example.org')
        with self.assertRaises(ValueError):
            render(row)
        self.assertIn('&lt;unsafe&gt;',render(dict(row,permission='test',attribution='test')))
        with self.assertRaises(ValueError):
            render(dict(row,permission='test',attribution='test',pdf_url='javascript:alert()'))

    def test_links_and_index(self):
        canonical=set()
        titles=set()
        descriptions=set()
        for f in Path('.').glob('*.html'):
            html=read(f)
            for href in re.findall(r'(?:href|src)="([^"]+)"',html):
                url=urlsplit(href)
                if url.scheme:
                    continue
                path=Path(url.path.lstrip('/') or ('index.html' if url.path else f.name))
                self.assertTrue(path.is_file(),(f,href))
                if url.fragment:
                    self.assertIn('id="'+url.fragment+'"',read(path))
            if f.name=='admin.html':
                self.assertIn('noindex',html)
                continue
            if f.name=='terms.html':
                continue
            self.assertNotIn('Job Alerts',html)
            self.assertNotIn('adsbygoogle',html)
            dest='https://www.examresizer.me/'+('' if f.name=='index.html' else f.name)
            self.assertIn('rel="canonical" href="'+dest+'"',html)
            canonical.add(dest)
            titles.add(re.search('<title>(.*?)</title>',html)[1])
            descriptions.add(re.search('name="description" content="([^"]+)"',html)[1])
        self.assertEqual(len(titles),len(canonical))
        self.assertEqual(len(descriptions),len(canonical))
        self.assertEqual(canonical,{e.text for e in ET.parse('sitemap.xml').findall('.//{*}loc')})
        self.assertIn('Sitemap: https://www.examresizer.me/sitemap.xml',read('robots.txt'))
        self.assertIn(re.search('pub-[0-9]+',read('ads.txt'))[0],read('index.html'))

if __name__ == '__main__':
    unittest.main()
