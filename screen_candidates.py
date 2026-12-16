"""Read-only screening of recovered candidates. Never advances publication status."""
from collections import Counter
from math import gcd, isclose
from pathlib import Path
from statistics import mean
import json
import re
import sqlite3

from recover_bank import ROOT


def values(text):
    return [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', re.sub(r'(?<=\d),(?=\d{3}\b)', '', text))]


def recalculate(text):
    s=re.sub(r'^\[[^\]]+\]\s*','',text).lower()
    v=values(s)
    if s.startswith('find the difference between 2-year compound') and len(v)==4 and v[1]==2:
        return v[2]*(v[3]/100)**2
    if s.startswith('find the positive difference between compound') and len(v)==3:
        p,rate,years=v
        return p*((1+rate/100)**years-1-rate*years/100)
    if s.startswith('complete the arithmetic sequence') and len(v)>=3 and len(set(b-a for a,b in zip(v,v[1:])))==1:
        return 2*v[-1]-v[-2]
    if s.startswith('an article costing') and 'profit percentage' in s and len(v)==3:
        return (100+v[1])*(1-v[2]/100)-100
    if s.startswith('calculate the simple interest on') and len(v)==3:
        return v[0]*v[1]*v[2]/100
    if s.startswith('two trains') and 'towards each other' in s and len(v)==3:
        return v[0]/(v[1]+v[2])
    if s.startswith('find the average of') and len(v)==5:
        return mean(v)
    if s.startswith('find the sum of the first') and 'arithmetic progression' in s and len(v)==4:
        n,a,b,c=v
        if b-a==c-b:
            return n*(2*a+(n-1)*(b-a))/2
    if s.startswith(('pump a can empty','branch x processes')) and len(v)==2 and 'together' in s:
        return 1/(1/v[0]+1/v[1])
    if s.startswith('a triangle has base') and 'altitude' in s and len(v)==2:
        return v[0]*v[1]/2
    if s.startswith('calculate the kinetic energy of') and len(v)==2:
        return v[0]*v[1]**2/2
    if s.startswith('an item priced at') and 'discount' in s and len(v)==2:
        return v[0]*(1-v[1]/100)
    if s.startswith('a sum of') and 'how much does b receive' in s and len(v)==3:
        return v[0]*v[2]/(v[1]+v[2])
    if s.startswith('a shopkeeper buys a chair') and 'profit percentage' in s and len(v)==2:
        return 100*(v[1]/v[0]-1)
    if s.startswith('a rectangular hall') and 'floor area' in s and len(v)==2:
        return v[0]*v[1]
    if s.startswith('find the greatest common divisor') and len(v)==2 and all(x.is_integer() for x in v):
        return gcd(*map(int,v))


def screen():
    assert not ROOT.resolve().is_relative_to(Path.cwd().resolve())
    with sqlite3.connect((ROOT/'review-v2.sqlite').as_uri()+'?mode=ro',uri=True) as db:
        groups=json.loads((ROOT/'queue.json').read_text(encoding='utf8'))
        by_id={n:g for g in groups for n in g['pending']}
        out=[]
        for n,raw in db.execute("select n,payload from candidates where decision='pending' order by n"):
            q=json.loads(raw)
            g=by_id[n]
            flags=[]
            if len(g['pending'])>1 or g['relatedPublished']:
                flags.append('template overlap')
            options=q['options']
            if len(set(x.strip().casefold() for x in options))!=len(options):
                flags.append('repeated options')
            if len(q.get('explanation','').strip())<40:
                flags.append('short explanation')
            expected=recalculate(q['en'])
            status='needs review'
            if not 0<=q['correct']<len(options):
                flags.append('invalid key')
            elif expected is not None:
                actual=values(options[q['correct']])
                status='agrees within 0.005' if len(actual)==1 and isclose(expected,actual[0],abs_tol=0.00500001) else 'inspect precision or key'
            out.append(dict(id=n,flags=flags,calculation=status,expected=expected,decision='pending'))
    assert len(out)==len(by_id)
    (ROOT/'candidate-screen.json').write_text(json.dumps(out,indent=2),encoding='utf8')
    print(len(out),Counter(x['calculation'] for x in out),Counter(f for x in out for f in x['flags']))


if __name__=='__main__':
    screen()
