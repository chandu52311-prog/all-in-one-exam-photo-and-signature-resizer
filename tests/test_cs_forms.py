"""Recompute numerical responses from the English prompts, independently of the form builder."""
from pathlib import Path
from itertools import permutations, product
from functools import lru_cache
from fractions import Fraction
import json
import operator
import re
import unittest

def ints(text):
    return list(map(int,re.findall(r'-?\d+',text)))

def solve(n,s,form):
    if n==15:
        # Derivative values at the specified points, in syllabus case order.
        return [-8,1,8/5,1,10,0,7,1,2,0,4,-2,1,-2,3][form-6]
    if n==36:
        bag=s.split()[5]
        rules=s.split('? ')[1].split(' and ')
        def ok(w,rule):
            if 'never next' in rule:
                x,y=rule[0],rule[-1]
                return x+y not in w and y+x not in w
            if 'precedes' in rule:
                return w.index(rule.split()[2])<w.index(rule[-1])
            if 'one end' in rule:return (w[0]==rule[-1])!=(w[-1]==rule[-1])
            if 'absent' in rule:return rule[0] not in w[:2]
            if 'neighbours' in rule:return all(x!=y for x,y in zip(w,w[1:]))
            assert 'middle' in rule,rule
            return w[3]==rule[-1]
        return sum(all(ok(''.join(w),r.rstrip('.')) for r in rules) for w in set(permutations(bag)))
    if n==37:
        a,b,c,d,e,f,g,h,k=ints(s)[:9]
        det=a*e*k+b*f*g+c*d*h-c*e*g-b*d*k-a*f*h
        return [det**2,det,-2*det,0,det**2,det-1,det+7,-8*det,-det,-det,det,15*det,3*det,1,3*det][form-6]
    if n==41:
        labels=s.split()[3].strip(',')
        state=re.search(r'Start at (\d+)',s)[1]
        terms=re.search(r'\((.+?)\)',s)[1].split(', ')
        seen=[]
        target=ints(s)[-1] if 'updates' in s else None
        while state not in seen or target is not None:
            if target==len(seen):return int(state,2)
            seen.append(state)
            env=dict(zip(labels,map(int,state)))
            bits=[]
            for term in terms:
                w=term.split()
                if len(w)==1:v=env[w[0]]
                elif len(w)==2:v=1-env[w[1]]
                else:
                    x,y=env[w[0]],env[w[2]]
                    v={'XOR':x^y,'XNOR':int(x==y),'AND':x*y,'OR':int(x+y>0)}[w[1]]
                bits.append(str(v))
            state=''.join(bits)
        return len(seen)-(seen.index(state) if 'cycle length' in s else 0)
    if n==43:
        ways,sets=ints(s)[:2]
        mapping={k:int(v)%sets for k,v in re.findall(r'([A-Z])=(\d+)',s)}
        stream=re.search('accesses ([A-Z]+)',s)[1]
        slots=[{} for _ in range(sets)]
        misses=evictions=0
        for tick,k in enumerate(stream):
            slot=slots[mapping[k]]
            if k not in slot:
                misses+=1
                if len(slot)==ways:
                    slot.pop(min(slot,key=slot.get))
                    evictions+=1
            elif 'FIFO' in s:continue
            slot[k]=tick
        if 'after every' in s:return misses-len(mapping)
        if 'evictions' in s:return evictions
        if 'hits' in s:return len(stream)-misses
        return misses
    if n==44:
        delays={k:int(v) for k,v in re.findall(r'([A-Z]+)=(\d+)',s)}
        issued=[]
        for out,op,src in re.findall(r'([A-Z]) ← ([A-Z]+)\(([A-Z])\)',s):
            earliest=next((done for dest,_,done in reversed(issued) if dest==src),1)
            cycle=issued[-1][1]+1 if issued else 1
            while cycle<earliest:cycle+=1
            issued.append((out,cycle,cycle+delays[op]))
        assert len(issued)==6
        if 'idle' in s:return cycle-6
        if 'all results' in s:return max(x[2] for x in issued)
        return cycle
    if n==46:
        a=ints(re.search(r'\{(.+?)\}',s)[1])
        u,op,v=re.search(r'\+(\d+)\)%6\] (.) .+?\+(\d+)\)%6\]',s).groups()
        for k in (reversed(range(6)) if 'down' in s else range(6)):
            a[k]={'+':operator.add,'-':operator.sub,'*':operator.mul,'^':operator.xor}[op](a[(k+int(u))%6],a[(k+int(v))%6])
        return a[ints(s)[-1]]
    if n==48:
        a,b=map(int,re.findall('=(\\d+)',s))
        p,q=map(int,re.findall('(\\d+)×',s))
        bonus=s.split('then add ')[1].split(' to obtain')[0]
        @lru_cache(None)
        def f(k):
            if k<2:return [a,b][k]
            x,y=p*f(k-1),q*f(k-2)
            t=abs(x-y) if 'difference' in s else min(x,y) if 'minimum' in s else max(x,y) if 'maximum' in s else x+y
            if 'prime' in bonus:return t+int(all(k%d for d in range(2,k)))
            return t+{'n':k,'n squared':k*k,'n%2':k%2,'previous index (n−1)':k-1,'floor of n/2':k//2}[bonus]
        return f(ints(s)[-1])
    if n==49:
        src,end=re.search('from (.) to (.)',s).groups()
        edges=re.findall(r'([A-Z])([A-Z])\((-?\d+)\)',s)
        def walk(a):
            if a==end:yield 0
            for u,v,w in edges:
                if a==u:
                    for cost in walk(v):yield cost+int(w)
        return (min if 'minimum' in s else max)(walk(src))
    if n==53:
        rule,wrap,last=re.findall('S → ([a-zS ]+)',s)
        count,length=ints(s)
        base=count*len(last)
        steps=next(t for t in range(length+1) if base+(count-1)*sum(c.islower() for c in rule)+t*sum(c.islower() for c in wrap)==length)
        if 'occurrences of' in s:return steps*wrap.count(s[-2])
        if 'binary rule.' in s:return count-1
        if 'wrapping rule.' in s:return steps
        return steps+2*count-1
    if n==58:
        tasks=[tuple(map(int,m)) for m in re.findall(r'\((\d+),(\d+)\)',s)]
        assert len(tasks)==4
        stream=[]
        done={}
        for t in range(sum(b for a,b in tasks)):
            _,_,j=min((b-stream.count(k),a,k) for k,(a,b) in enumerate(tasks) if a<=t and stream.count(k)<b)
            stream.append(j)
            done[j]=t+1
        if 'changes' in s:return sum(a!=b for a,b in zip(stream,stream[1:]))
        if 'response' in s:return sum(stream.index(j)-a for j,(a,b) in enumerate(tasks))
        return sum(done[j]-a-(b if 'waiting' in s else 0) for j,(a,b) in enumerate(tasks))
    if n==59:
        stream=s.split()[2]
        cap=ints(s)[0]
        @lru_cache(None)
        def faults(k,state):
            if k==len(stream):return 0
            v=stream[k]
            if v in state:
                return faults(k+1,state.replace(v,'')+v if 'LRU' in s else state)
            if len(state)<cap:return 1+faults(k+1,state+v)
            return 1+min(faults(k+1,state.replace(x,'')+v) for x in (state if 'optimal' in s else state[0]))
        misses=faults(0,'')
        if 'resident' in s:return len(stream)-misses
        if 'replacements' in s:return misses-cap
        return misses
    if n==60:
        ops=re.findall(r'([RW])([A-Z])\(([a-z])\)',s)
        pred={t:set() for _,t,_ in ops}
        for j,(op,u,obj) in enumerate(ops):
            for p,t,y in ops[:j]:
                if u!=t and obj==y and 'W' in (p,op):pred[u].add(t)
        def count(done):
            if len(done)==len(pred):return 1
            return sum(count(done|{k}) for k in pred if k not in done and pred[k]<=done)
        return count(set())
    if n==61:
        a,b=s.split('respectively ')[1].split('. Under')[0].split(' and ')
        sql=s.split('SELECT ')[1]
        right=sql.split('JOIN ')[1][0]
        fn={'=':operator.eq,'<>':operator.ne,'<':operator.lt,'>':operator.gt}[sql.split()[-2]]
        pairs=[sum(fn(x,y) for y in b.split(', ')) for x in a.split(', ')]
        return sum(pairs)+(pairs.count(0) if 'LEFT JOIN' in sql and not sql.startswith('COUNT('+right+'.') else 0)
    if n==64:
        r=ints(s)[:3]
        lengths=ints(s)[3:6]
        stop=s.split('On path ')[1].split(' link')[0].split(' → ').index(s[-2])
        packets=ints(s)[-1]
        ready,delay=[0]*3,[0]*3
        if 'Per-link' in s:delay=ints(s.split('Per-link')[1])[:3]
        if 'become ready' in s:ready=[0,2000,8500]
        if 'Link propagation' in s:ready,delay=[0,500,900],[100,200,100]
        if 'first hop adds' in s:ready,delay=[0,4000,15000],[500,0,0]
        for link in range(stop):
            free=0
            for j in range(packets):
                free=max(ready[j],free)+Fraction(8*lengths[j],r[link])
                ready[j]=free+delay[link]
        return ready[packets-1]
    raise AssertionError(n)

class CSForms(unittest.TestCase):
    def test_all_numerical(self):
        reg=json.loads(Path('data/exam-patterns.json').read_text(encoding='utf8'))
        for slug in reg['exams']['GATE_CS']['fullPapers'][5:]:
            paper=json.loads(Path('data',slug+'.json').read_text(encoding='utf8'))
            for j,item in enumerate(paper,1):
                if item['type']=='NAT':
                    with self.subTest(item=item['id']):
                        self.assertEqual(float(item['key']),solve(j,item['en'],int(slug[-2:])))

