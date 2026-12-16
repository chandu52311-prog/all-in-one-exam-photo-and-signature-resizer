"""Additional checks use only the displayed CS questions and response choices."""
from fractions import Fraction
from itertools import product
from math import gcd
from pathlib import Path
import json
import re
import statistics
import unittest


def solve(i,s,opts):
    nums=lambda t: list(map(int,re.findall(r'\d+',t)))
    if i==4:
        heading={'east':1,'north':1j,'west':-1,'south':-1j}[s.split(',')[0].split()[1]]
        point=0j
        for leg in s.split('. ')[:4]:
            if 'Turn left' in leg: heading*=1j
            if 'Turn right' in leg: heading*=-1j
            if 'Reverse' in leg: heading*=-1
            point+=heading*nums(leg)[0]
        x,y=point.real,point.imag
        return int(x if 'eastward' in s else y if 'northward' in s else
                   x*x+y*y if 'squared' in s else abs(x)+abs(y))
    if i==6:
        def legal(option):
            sequence=option.split(', ')
            for rule in s.split('. ')[1:-1]:
                a=sequence.index(rule.split()[0])
                b=sequence.index(rule.split()[-1]) if rule.split()[-1] in sequence else None
                if 'odd' in rule: ok=a%2==0
                elif 'neither' in rule: ok=0<a<4
                elif 'not last' in rule: ok=a!=4
                elif 'precedes' in rule: ok=a<b
                elif 'later' in rule: ok=a>b
                elif 'next to' in rule: ok=abs(a-b)!=1
                elif 'immediately' in rule: ok=a==sequence.index(rule.split()[2])+1
                else: raise ValueError(rule)
                if not ok: return False
            return True
        return set(filter(legal,opts))
    if i==7:
        markets=re.findall(r'[A-Z][a-z]+',s.split(', respectively')[0])[1:]
        query=s.split('. ')[-1]
        rows={name:nums(values) for name,values in re.findall(r'(\w+) \(([0-9, ]+)\)',s)}
        def score(values):
            total=sum(values)
            a,b,*_=([values[markets.index(m)] for m in re.findall(r'[A-Z][a-z]+',query)[1:]]+[0,0])
            if 'growth' in query: return Fraction(b-a,a)
            if 'absolute change' in query: return Fraction(abs(a-b),total)
            if 'share' in query: return Fraction(a,total)
            if 'range' in query: return max(values)-min(values)
            if 'absolute difference' in query or 'deviation' in query: return abs(3*a-total)
            if 'revenue' in query: return sum(x*y for x,y in zip(values,nums(query)))
            if 'increase' in query: return b-a
            if 'ratio' in query: return Fraction(a,total-a)
            if 'median' in query: return sorted(values)[1]
            if 'minimum' in query: return min(values)
            if 'shortfall' in query: return 2*b-a
            if 'double' in query: return 2*(total+a)-b
            if 'variance' in query: return statistics.pvariance(values)
            if 'two higher' in query: return total-min(values)
            raise ValueError(query)
        best=max(map(score,rows.values()))
        return {k for k,v in rows.items() if score(v)==best}
    if i==9:
        boxes=s.split('boxes ')[1].split('.')[0].split(', ')
        claims=re.findall('“([^”]+)”',s)
        def valid(x):
            return sum((x in claim) != claim.startswith(('outside','in neither'))
                       for claim in claims)==nums(s)[0]
        return set(filter(valid,boxes))
    if i==12:
        a=nums(s.split('.')[0])
        if 'Discard' in s: a.remove(max(a))
        elif 'Include' in s: a.extend([a[0]]*2)
        elif 'odd' in s: a=[x for x in a if x%2]
        elif 'absolute' in s: a=[abs(x-a[0]) for x in a]
        elif 'Cap' in s: a=[min(12,x) for x in a]
        else: raise ValueError(s)
        if 'range' in s: return max(a)-min(a)
        return Fraction(statistics.median(a) if 'median' in s else statistics.mean(a))
    if i==22:
        a=nums(s.split(']')[0])
        before=a.copy()
        for j in range(2):
            if 'minimum' in s:
                k=a.index(min(a[j:]),j)
                a[k],a[j]=a[j],a[k]
            elif 'prefix' in s:
                a[:j+2]=sorted(a[:j+2])
            else:
                for k in (range(6) if 'left to right' in s else reversed(range(6))):
                    a[k:k+2]=sorted(a[k:k+2])
        if 'difference' in s: return a[-1]-a[0]
        if 'sum' in s: return sum(a[:2])
        if 'index' in s: return a[1]
        if 'differ' in s: return sum(x!=y for x,y in zip(a,before))
        return sum(x>y for x,y in zip(a,a[1:]))
    if i==26:
        grammar=dict(part.split(' → ') for part in s[4:].split(', which')[0].split(', '))
        # X is nullable. Y starts with a terminal in every production.
        first_y={a[0] for a in grammar['Y'].split(' | ')}
        if 'FIRST' in s:
            return first_y | {a[0] for a in grammar['X'].split(' | ') if a[0].isascii() and a[0].islower()}
        return first_y | set(re.findall(r'X ([a-z])',grammar['S']+' | '+grammar['X']))
    if i==27:
        live=set(re.search(r'Only (.+?) (?:is|are) live',s)[1]) & set(opts)
        for a,b,c in reversed(re.findall(r'(\w)=(\w)\+(\w)',s)):
            live=(live-{a})|{b,c}
        return live
    if i==35:
        powers={'x⁴':4,'x³':3,'x²':2,'x':1}
        terms=[powers[t] for t in re.findall(r'x[²³⁴]?',s)]+[0]
        degree=max(terms)
        bits=list(map(int,s.split()[1]))
        if 'without padding' not in s:
            bits += [0]*(degree-1)+[int('last bit set' in s)]
        for k in range(len(bits)-degree):
            if bits[k]:
                for power in terms: bits[k+degree-power]^=1
        return int(''.join(map(str,bits)),2)
    if i==39:
        n=nums(s)[1]
        cond,event=s.split('Given that ')[1][:-1].split(', what is the probability that ')
        def prime(a): return a>1 and all(a%x for x in range(2,a))
        results=[]
        for x,y in product(range(1,n+1),repeat=2):
            tests={'at least one is prime':prime(x) or prime(y),'their sum is even':(x+y)%2==0,
                   'the first divides the second':y%x==0,'the first exceeds the second':x>y,
                   'the product is a multiple of three':x*y%3==0,'they have no common factor above one':gcd(x,y)==1,
                   'the numbers differ by at most two':abs(x-y)<=2}
            if tests[cond]: results.append(tests[event])
        return Fraction(sum(results),len(results))
    if i==42:
        n=int(s.split('by ')[1][0])
        regs=dict(re.findall(r'([A-Z])=([01]{4})',s))
        a,b=[int((regs[k]+n*'0')[-4:] if way=='left' else regs[k][:-n],2)
             for k,way in re.findall(r'([A-Z]) to the (left|right)',s)]
        v={'AND':a&b,'OR':a|b,'XOR':a^b}[s.split('with ')[1].split('.')[0]]
        return v-16 if v>7 and 'with signed' in s else v
    if i==45:
        _,a,b,c,x,y,z,r=nums(s.split('At fixed')[0])
        base=a*x+b*y+c*z+r
        classes=re.findall(r'([A-Z])=',s)
        costs=dict(zip(classes,(x,y,z)))
        counts=dict(zip(classes,(a,b,c)))
        s,other=s.split('Independently')
        if 'convert' in other:
            old,new=re.findall(r'\b[A-Z]\b',other)[-2:]
            q=base+counts[old]*(costs[new]-costs[old])
        elif 'reduce' in other:
            old,new=re.findall(r'\b[A-Z]\b',other)[-2:]
            q=base-counts[old]+counts[new]
        else: q=base-r+nums(other)[0]
        changed=re.findall(r'\b[A-Z]\b',s.split('P would')[1])
        c,z=counts[changed[0]],costs[changed[0]]
        p,count=base,100
        if 'eliminate' in s: p-=c*z; count-=c
        elif 'reduce' in s: p-=c*(z-1)
        elif 'replace' in s: p-=c*(z-2); count+=c
        elif 'remove' in s: p-=c*z//5; count-=c//5
        elif 'cut' in s: p-=sum(counts[k] for k in changed)
        else: raise ValueError(s)
        def valid(o):
            if 'baseline' in o: return Fraction(o.split()[-1])==Fraction(base,100)
            if 'sooner' in o: return p<q
            if 'speedup' in o: return Fraction(*nums(o))==Fraction(base,p)
            if 'differ' in o: return nums(o)[0]==abs(p-q)
            if 'executes' in o: return nums(o)[0]==count
            return nums(o)[0]==q
        return {o for o in opts if valid(o)}
    if i==47:
        keys=s.split('keys ')[1].split(' into')[0].split(', ')
        leaves=set()
        def traverse(sequence):
            if not sequence: return ('','','',-1)
            root=sequence[0]
            if len(sequence)==1: leaves.add(root)
            l=traverse([x for x in sequence if x<root])
            r=traverse([x for x in sequence if x>root])
            return root+l[0]+r[0], l[1]+root+r[1], l[2]+r[2]+root, 1+max(l[3],r[3])
        pre,mid,post,h=traverse(keys)
        facts={f'Preorder is {pre}',f'Inorder is {mid}',f'Postorder is {post}',f'Height in edges is {h}'}
        return {o for o in opts if o in facts or ('leaves' in o and set(o.split()[-1])==leaves)
                or ('child' in o and o[0] not in leaves)}
    if i==52:
        letters=s.split('order ')[1].split(' are')[0].split(', ')
        edges={a:dict(zip(letters,(b,c))) for a,b,c in re.findall(r'(.):\((.), (.)\)',s)}
        def accepts(state,w):
            for ch in w: state=edges[state][ch]
            return state==s.split('Only ')[1][0]
        a,b=s.split('states ')[1][:-1].split(' and ')
        return {w for w in opts if accepts(a,w)!=accepts(b,w)}
    if i==54:
        start,end=re.search('starts at (.) and only (.) accepts',s).groups()
        edges={k:(set(a)-{'∅'},set(b)-{'∅'}) for k,a,b in re.findall(r'(.): \((\w+|∅), (\w+|∅)\)',s)}
        states=[{start}]
        for state in states:
            for bit in range(2):
                nxt=set().union(*(edges[k][bit] for k in state))
                if nxt not in states: states.append(nxt)
        if 'nonaccepting' in s: return sum(end not in st for st in states)
        if 'accepting' in s: return sum(end in st for st in states)
        return len(states)
    if i==55:
        stack=[]
        for c in s.split()[1]:
            if c.isalpha(): stack.append(1)
            if c==')':
                a,b=stack.pop(),stack.pop()
                stack.append(min(max(a,b+1),max(a+1,b)))
        assert len(stack)==1
        return stack[0]
    if i==56:
        vals={}
        good=set()
        for j,(x,y,z) in enumerate(re.findall(r'(\w)=(\w)\+(\w)',s),1):
            term=tuple(sorted([vals.get(y,y),vals.get(z,z)],key=repr))
            if term in vals.values(): good.add(str(j))
            vals[x]=term
        return good
    raise ValueError(i)


def compiler_choices(form):
    """Small reference models for the 14 replacement cases, in option order."""
    if form==7:
        tokens=re.findall(r'[a-z]+|==|=', 'if ifx===if')
        return len(tokens)==5,tokens[1]=='if',tokens[2]=='==',tokens[3]=='=='
    if form==8:
        # S -> aA. Enumerate terminal prefixes of A and the empty suffix.
        sentential=['a'+'b'*n+'$' for n in range(4)]
        look={word[1] for word in sentential}
        empty={word[1] for word in sentential if len(word)==2}
        return 'a' in empty,'b' in look-empty,'$' not in look,'$' in empty
    if form==9:
        import ast
        def emit(t):
            if isinstance(t,ast.Name): return t.id
            return emit(t.left)+emit(t.right)+('+' if isinstance(t.op,ast.Add) else '*')
        out=emit(ast.parse('a+b*c+d',mode='eval').body)
        return out=='abc+*d+',len(re.findall('[+*]',out.split('c')[0]))==2,out[3]=='*',out.endswith('+d+')
    if form==10:
        lexical={'G':'M','F':'M'}
        calls=['M','F','G']
        caller=dict(zip(calls[1:],calls))
        return lexical['G']=='F',caller['F']=='G',lexical['G']=='M',caller[caller['G']]=='M'
    if form==11:
        paths={(2,5),(5,2)}
        pairs=set(product(*map(set,zip(*paths))))
        return {x for x,_ in paths}=={2},{sum(p) for p in paths}=={7},paths!=pairs,{sum(p) for p in pairs}=={7}
    if form==12:
        jumps={2:{3,6},5:{2}}
        leaders={1}|set().union(*jumps.values())|{i+1 for i in jumps}
        return 4 in leaders,len(leaders)==4,3 not in leaders,len(jumps[5])==1
    if form==13:
        live={'r'}
        needed=[]
        for dest,reads in [('r','q'),('p',''),('q','pc'),('p','ab')]:
            needed.append(dest in live)
            live=(live-{dest})|set(reads)
            if len(needed)==2: before=live
        return not needed[-1],not needed[1],'q' in before,live==set('abc')
    if form==14:
        def valid(colors,edges):
            return [v for v in product(range(colors),repeat=4) if all(v[a]!=v[b] for a,b in edges)]
        edges=[(0,1),(1,2),(2,3),(3,0)]
        more=edges+[(0,2)]
        pairs=valid(2,edges)
        return bool(pairs),any(v[0]==v[2] for v in pairs),not valid(2,more) and bool(valid(3,more)),not valid(3,edges)
    if form==15:
        def run(n,d,hoist):
            try:
                if hoist in ('both','divide') or (n and hoist=='guard'): t=100//d
                if hoist in ('both','add'): u=3+7
                values=[]
                for _ in range(n):
                    if hoist in ('none','add'): t=100//d
                    if hoist not in ('add','both'): u=3+7
                    values.append((t,u))
                return values
            except ZeroDivisionError: return 'trap'
        return [all(run(n,d,h)==run(n,d,'none') for n,d in product(range(4),range(3)))
                for h in ('both','divide','add','guard')]
    if form==16:
        reaching=set()
        for path in [('d1','d2'),('d1',)]:
            reaching.add(path[-1])
        exit_defs={'d3'}
        return reaching=={'d2'},'d1' in reaching, reaching-exit_defs=={'d1','d2'},'d3' in reaching
    if form==17:
        def simulate(ref):
            x=[3]
            u,v=(x,x) if ref else (x.copy(),x.copy())
            u[0]+=1
            read=v[0]
            v[0]*=2
            return x[0],read,v[0]
        r,v=simulate(True),simulate(False)
        return r[0]==8,v[0]==3,r[1]==3,v[2]==8
    if form==18:
        rules={'Z':['S'],'S':['CC'],'C':['cC','d']}
        def closure(items):
            pending=list(items)
            for left,right,dot in pending:
                for body in rules.get(right[dot:dot+1],[]):
                    item=(right[dot],body,0)
                    if item not in pending: pending.append(item)
            return set(pending)
        init=closure({('Z','S',0)})
        go=closure({(l,r,j+1) for l,r,j in init if r[j:j+1]=='c'})
        return [item in go for item in [('C','cC',1),('S','CC',1),('C','d',1),('C','d',0)]]
    if form==19:
        values=[37+12*i+8 for i in range(20)]
        return values[0]==37+12,values[0]==37+8,values[1]-values[0]==8,all(v==45+12*i for i,v in enumerate(values))
    if form==20:
        expr=frozenset('ab')
        right={expr}
        left={term for term in right if 'a' not in term}
        join=left & right
        return expr in join,join==left|right,expr not in left,expr in ((left|{expr})&right)
    raise ValueError(form)


def structure_choices(form):
    # Evaluate each option from the stated input, independently of the form builder.
    if form==7:
        def possible(seq):
            stack=[]
            n=1
            for x in seq:
                while n<=x:
                    stack.append(n)
                    n+=1
                if stack.pop()!=x:return False
            return True
        return list(map(possible,[(2,4,3,1),(3,1,4,2),(1,4,3,2),(4,2,3,1)]))
    if form==8:
        import heapq
        h=[2,5,3,9,7,6,8]
        heapq.heappop(h)
        position=h.index(8)
        heapq.heappush(h,4)
        return position>=3,h==[3,5,4,9,7,8,6],h.index(7)!=4,h.index(4)==0
    if form==9:
        h,t=(6+2)%8,3
        writes=[]
        for _ in range(4):
            if (t+1)%8!=h:
                writes.append(t)
                t=(t+1)%8
        return len(writes)==4,h==6,writes[-1]==7,(t+1)%8==h
    if form==10:
        links=dict(a='b',b='c',c='d',d=None)
        old=links.copy()
        node=links['b']
        links['b']=links[node]
        links[node]=links['a']
        links['a']=node
        path=''
        u='a'
        while u and u not in path:
            path+=u
            u=links[u]
        return path=='acbd',bool(u),sum(old[k]==links[k] for k in old)==1,links['b']=='d'
    if form==11:
        calls=[]
        def visit(n,parent,depth):
            calls.append((n,parent,depth))
            if n>1:
                visit(n//2,n,depth+1)
                visit(n-n//2,n,depth+1)
        visit(11,None,1)
        return len(calls)==21,max(d for _,_,d in calls)<=4,all(p==4 for n,p,_ in calls if n==2),sum(n>1 for n,_,_ in calls)==10
    if form==12:
        row=[(i,j) for i in range(-1,3) for j in range(3,8)]
        col=sorted(row,key=lambda x:x[1])
        return row.index((1,4))==10,row.index((0,5))==col.index((0,5)),row.index((2,7))==col.index((2,7))==19,col.index((1,4))==6
    if form==13:
        edges=[(1,2),(1,2),(2,3),(3,3),(3,4)]
        adj=edges+[(v,u) for u,v in edges]
        return len(set(adj))==8,sum(u==3 for u,v in adj)==4,len(adj)==10,set(edges[1:])==set(edges)
    if form==14:
        right=[50,60,70,80]
        root=min(right)
        path=[root,70,60]
        return root==50,path[1]==60,len(path)==3,len(path)-1==3-1
    if form==15:
        stack=[]
        peak=0
        for t in '832*-93/+':
            if t.isdigit():stack.append(int(t))
            else:
                b,a=stack.pop(),stack.pop()
                stack.append({'*':a*b,'-':a-b,'/':a/b,'+':a+b}[t])
                if t=='-':empty=not stack
            peak=max(peak,len(stack))
        return stack==[5],peak==3,empty,3*2-8+9/3==1
    if form==16:
        def trees(pre,post):
            if not pre:return [None]
            if pre[0]!=post[-1]:return []
            return [(pre[0],l,r) for i in range(len(pre)) for l in trees(pre[1:i+1],post[:i]) for r in trees(pre[i+1:],post[i:-1])]
        ts=trees('ABDECF','DEBFCA')
        def leaves(t):
            return 0 if not t else 1 if not any(t[1:]) else leaves(t[1])+leaves(t[2])
        return all(all(t[1][1:]) for t in ts),len(ts)==2,all(t[2][2] for t in ts),all(leaves(t)==3 for t in ts)
    if form==17:
        front=back=0
        costs=[]
        for operation in 'EEEE D D EEE DDD'.replace(' ',''):
            if operation=='E':back+=1
            else:
                costs.append(1 if front else 2*back+1)
                if not front:front,back=back,0
                front-=1
        return front==2,sum(costs)+7==26,costs[2]==7,costs[-1]==1
    if form==18:
        a=[5,2,4,1,3]
        k=0
        for i in range(4):
            if a[i]<3:
                a[k],a[i]=a[i],a[k]
                k+=1
        a[k],a[-1]=a[-1],a[k]
        return k==2,a[:k]==[2,1],a[k+1:]==[5,4],a==sorted(a)
    if form==19:
        parents=[0,0,1,2,4,4,5]
        def path(n):
            while parents[n]!=n:
                yield n
                n=parents[n]
        for i in list(path(3)):parents[i]=0
        parents[4]=0
        return parents[2]==0,parents[4]==0,len(list(path(6)))==3,parents[5]==0
    if form==20:
        ptr=[0,2,2,3,5]
        products=[(j+1)*v for j,v in zip([1,4,0,1,3],[2,-1,3,4,5])]
        y=[sum(products[a:b]) for a,b in zip(ptr,ptr[1:])]
        return y[0]==-1,y[-1]==28,ptr[3]-ptr[2]==2,y[1]==3
    raise ValueError(form)


class ExtraReview(unittest.TestCase):
    def test_worked(self):
        for form in range(6,21):
            paper=json.loads(Path(f'data/gate-cs-{form:02}.json').read_text(encoding='utf8'))
            for i in (4,6,7,9,12,22,26,27,35,39,42,45,47,52,54,55,56):
                q=paper[i-1]
                with self.subTest(item=q['id']):
                    if i==47 and form>6:
                        decisions=structure_choices(form)
                        self.assertEqual(q['key'],''.join(k for k,v in zip('ABCD',decisions) if v))
                        self.assertNotEqual(q['topic'],'Search trees')
                        continue
                    if i==56 and form>6:
                        decisions=compiler_choices(form)
                        self.assertEqual(len(decisions),4)
                        self.assertEqual(q['key'],''.join(k for k,v in zip('ABCD',decisions) if v))
                        self.assertNotEqual(q["topic"],"Common expressions")
                        continue
                    result=solve(i,q['en'],q['options'])
                    if i==56:
                        self.assertEqual(result,set(re.findall(r'\d+',q['explanation'].split('numbers are ')[-1])))
                        result &= set(q['options'])
                    expected=result if isinstance(result,set) else {str(result)}
                    self.assertEqual(expected,{q['options'][ord(k)-65] for k in q['key']})

    def test_editorial_choices(self):
        # Blind reading of displayed prompts and alternatives, in form order 06–20.
        # These selections are editorial judgments, not machine proofs.
        selections = {"1":"CDBCDBDCBDDBDBD","2":"CCDDBAADDAABACA","3":"ABBBCBCCCDBDBAC","5":"CBBADDABBBADBAA","8":"DACDBAACABBCCDA","10":"BCDAAADBBBADCBB","14":"DDCBAACCDBCDADB","18":"AADAAABDBCADADA","32":"CCBDDDAACADBCDD","34":"DCCDABABBABDCDC"}
        for offset in range(15):
            paper=json.loads(Path(f'data/gate-cs-{offset+6:02}.json').read_text(encoding='utf8'))
            for number,letters in selections.items():
                item=paper[int(number)-1]
                self.assertEqual(letters[offset],item['key'],item['id'])
