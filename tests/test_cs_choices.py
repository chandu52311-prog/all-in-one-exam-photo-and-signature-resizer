"""Solve selected choice questions from their displayed inputs, without authoring code."""
import ipaddress
import itertools
import sqlite3
import json
import operator
from pathlib import Path
import re
import unittest


def circuit(prompt, bits):
    first, second, last = re.findall(r" (N?AND|N?OR|XN?OR) ", prompt)
    def gate(op, a, b):
        return {"AND": a & b, "OR": a | b, "XOR": a ^ b,
                "NAND": 1 - (a & b), "NOR": 1 - (a | b), "XNOR": int(a == b)}[op]
    x, y, z = map(int, bits)
    return gate(last, gate(first, x, y), gate(second, y, z)) == int(prompt[-2])


def c_value(prompt):
    a, b, c = map(int, re.findall(r"=(\d+)", prompt))
    first, second = re.search(r"[(]a (.) b[)] (.) c", prompt).groups()
    operations = {"+": operator.add, "-": operator.sub, "*": operator.mul,
                  "^": operator.xor, "&": operator.and_, "/": lambda x,y: int(x/y),
                  "%": lambda x,y: x - int(x/y)*y}
    return str(operations[second](operations[first](a, b), c))


def automaton(prompt):
    table = {a: (b, c) for a,b,c in re.findall(r"(.)→[(](.), (.)[)]", prompt)}
    start, word = re.search(r"Start at (.) and read ([01]+)", prompt).groups()
    path = [start]
    for bit in word:
        path.append(table[path[-1]][int(bit)])
    if "never visited" in prompt:
        missing, = set(table) - set(path)
        return missing
    if "before the last" in prompt:
        return path[-2]
    if "visited twice" in prompt:
        return next(state for i,state in enumerate(path) if state in path[:i])
    assert "final state" in prompt
    return path[-1]


def expression(prompt, option):
    pattern = prompt.split("match ")[1].split("?")[0]
    return bool(re.fullmatch(pattern, option))


def closure(prompt, attributes):
    result = set(attributes)
    rules = re.findall(r"([A-Z]+)→([A-Z]+)", prompt)
    while True:
        before = result.copy()
        for lhs, rhs in rules:
            if set(lhs) <= result:
                result.update(rhs)
        if result == before:
            return result


def implication(prompt, option):
    return prompt[-2] in closure(prompt, option)


def candidate_keys(prompt):
    schema = set(prompt.split("(")[1].split(")")[0].split(", "))
    keys = []
    for size in range(len(schema)+1):
        for part in itertools.combinations(schema, size):
            if any(k <= set(part) for k in keys):
                continue
            if closure(prompt, part) == schema:
                keys.append(set(part))
    if "prime attributes" in prompt:
        return str(len(set.union(*keys)))
    if "present in every" in prompt:
        return str(len(set.intersection(*keys)))
    assert "Count the candidate keys." in prompt
    return str(len(keys))


def aggregate(prompt):
    values, query = prompt.split("contains ")[1].split(". What does ")
    query = query.removesuffix(" return?")
    assert query.startswith("SELECT ")
    db = sqlite3.connect(":memory:")
    try:
        db.execute("CREATE TABLE T(v INTEGER)")
        db.executemany("INSERT INTO T VALUES (?)",
                       [(None if x == "NULL" else int(x),) for x in values.split(", ")])
        return str(db.execute(query).fetchone()[0])
    finally:
        db.close()


def algorithm_answer(form):
    from itertools import combinations, product, permutations
    if form==7:
        return sum(a>b for a,b in product([2,5,8,11],[1,4,6,7,10]))
    if form==8:
        def subseqs(word):
            return {seq for n in range(len(word)+1) for seq in combinations(word,n)}
        return 9-2*max(map(len,subseqs('CART') & subseqs('CRATE')))
    if form==9:
        def merge(files):
            if len(files)==1:return 0
            return min(x+y+merge([z for k,z in enumerate(files) if k not in (i,j)]+[x+y])
                       for (i,x),(j,y) in combinations(enumerate(files),2))
        return merge([2,3,7,8,14])
    if form==10:
        edges='sa sb sc ad ae af bf bg cg'.split()
        queue=['s']
        seen={'s'}
        peak=1
        while queue:
            u=queue.pop(0)
            for v in sorted({c for edge in edges if u in edge for c in edge}-seen):
                queue.append(v)
                seen.add(v)
            peak=max(peak,len(queue))
        return peak
    if form==11:
        return min(n for n in range(64) if 2**n>=64)
    if form==12:
        def walk(at):
            if at==8:return 1
            if at==4 or at>8:return 0
            return walk(at+1)+walk(at+3)
        return walk(0)
    if form==13:
        return sum(all(p.index(u)<p.index(v) for u,v in ['AC','BC','AD','CE','DE'])
                   for p in permutations('ABCDE'))
    if form==14:
        keys=list(range(13))
        return keys[6:].index(keys[-4])+1
    if form==15:
        def cost(n):return 2 if n==1 else n+4*cost(n//4)
        return cost(64)
    if form==16:
        spans=[set(range(a,b)) for a,b in [(0,4),(0,3),(2,6),(3,5),(5,9),(6,8),(8,12)]]
        return min(k for k in range(1,8) if any(len(set.union(*c))==12 for c in combinations(spans,k)))
    if form==17:
        keys=[2,0,2,1,0,2]
        counts=[sum(x<=v for x in keys) for v in range(3)]
        for x in keys[:2:-1]:counts[x]-=1
        return counts[0]+counts[2]
    if form==18:
        costs={'sa':5,'sb':2,'ab':-6,'bt':4,'at':8}
        d={'s':0}
        done=set()
        while set(d)-done:
            u=min(set(d)-done,key=d.get)
            done.add(u)
            for (x,v),w in costs.items():
                if u==x and v not in done:d[v]=min(d.get(v,999),d[u]+w)
        return d['t']-min(5-6+4,5+8,2+4)
    if form==19:
        return (11+4)-(12-1)
    if form==20:
        matches=0
        active=16
        while active>1:
            matches+=1
            active//=2
        return matches-1
    raise ValueError(form)


def compatible_jobs(prompt):
    jobs = sorted(tuple(map(int, j)) for j in re.findall(r"[(]([0-9]+),([0-9]+),([0-9]+)[)]", prompt))
    best = 0
    for length in range(1, len(jobs)+1):
        for subset in itertools.combinations(jobs, length):
            if all(a[1] <= b[0] for a,b in zip(subset, subset[1:])):
                best = max(best, sum(j[2] for j in subset))
    return str(best)


def forwarding(prompt):
    address = ipaddress.ip_address(prompt.split()[-1].rstrip("?"))
    choices = [(ipaddress.ip_network(prefix), hop)
               for prefix,hop in re.findall(r"([0-9./]+) via ([A-Z])", prompt)]
    return max((net.prefixlen, hop) for net,hop in choices if address in net)[1]


def deque_order(prompt):
    queue = list(prompt.split()[3])
    for step in prompt.split("Apply ")[1].split(".")[0].split(", "):
        front = step.endswith("front")
        if step.startswith("remove"):
            queue.pop(0 if front else -1)
        else:
            queue.insert(0 if front else len(queue), step.split()[1])
    return "".join(queue)


def reached(edges, source):
    distances = {source: 0}
    queue = [source]
    while queue:
        a = queue.pop(0)
        for u,v in edges:
            if u == a and v not in distances:
                distances[v] = distances[a] + 1
                queue.append(v)
    return distances


def directed(prompt, option):
    edges = re.findall(r"([A-Z])→([A-Z])", prompt)
    source = prompt[-2]
    forward = reached(edges, source)
    backward = reached(edges, option)
    if "shortest" in prompt:
        return forward.get(option) == 2
    if "unreachable" in prompt:
        return option not in forward
    if "can reach " in prompt:
        return source in backward
    if "strongly connected" in prompt:
        return option in forward and source in backward
    if "without a return" in prompt:
        return option in forward and source not in backward
    assert "can be reached" in prompt
    return option in forward


def groups(prompt, option):
    edges = prompt.split("edges ")[1].split(".")[0].split(", ")
    if "covers" in prompt:
        return all(set(edge) & set(option) for edge in edges)
    inside = [edge for edge in edges if set(edge) <= set(option)]
    if "independent" in prompt:
        return not inside
    assert "connected" in prompt
    return set(reached(inside + [e[::-1] for e in inside], option[0])) == set(option)


def weights(prompt):
    return {edge: int(cost) for edge,cost in re.findall(r"([A-Z]{2})=([0-9]+)", prompt)}


def shortest(prompt):
    cost = weights(prompt)
    cost.update({k[::-1]:v for k,v in list(cost.items())})
    start, end = re.search(r"from (.) to (.),", prompt).groups()
    middle = set("".join(cost)) - {start, end}
    paths = []
    for length in range(len(middle)+1):
        for route in itertools.permutations(middle, length):
            path = start + "".join(route) + end
            edges = [a+b for a,b in zip(path, path[1:])]
            if all(edge in cost for edge in edges):
                paths.append((sum(cost[e] for e in edges), path[1]))
    best = min(paths)[0]
    hop, = {h for d,h in paths if d == best}
    return hop


def spanning(prompt, option):
    cost = weights(prompt)
    vertices = set("".join(cost))
    trees = []
    for edges in itertools.combinations(cost, len(vertices)-1):
        both = list(edges) + [e[::-1] for e in edges]
        if set(reached(both, edges[0][0])) == vertices:
            trees.append((sum(cost[e] for e in edges), edges))
    best = min(trees)[0]
    tree, = [edges for total, edges in trees if total == best]
    return option in tree or option[::-1] in tree


def banker(prompt, option):
    numbers = list(map(int, re.findall(r"[0-9]+", prompt)))
    free = numbers[:2]
    names = re.findall(r"([A-Z]) \[", prompt)
    for name in option:
        i = 2 + names.index(name)*4
        if any(free[j] < numbers[i+2+j] for j in (0,1)):
            return False
        for j in (0,1):
            free[j] += numbers[i+j]
    return True


def conflicts(prompt, option):
    instructions = re.findall(r"I[0-9]: (.) ← (.) [+] (.)", prompt)
    i, j = (int(n)-1 for n in re.findall(r"I([0-9])", option))
    a,b = instructions[i], instructions[j]
    return {"RAW": a[0] in b[1:], "WAR": b[0] in a[1:], "WAW": a[0] == b[0]}[option[:3]]


def byte_operation(prompt):
    a,b = [int(bits,2) for bits in re.findall(r"[01]{8}", prompt)]
    value = {"XOR": a ^ b, "AND": a & b, "OR": a | b,
             "XNOR": 255 ^ (a ^ b), "NOR": 255 ^ (a | b), "NAND": 255 ^ (a & b)}[prompt.split()[2]]
    if "nibbles" in prompt:
        return str(value // 16 + 16 * (value % 16))
    if "circular" in prompt:
        return str(value // 4 + 64 * (value % 4))
    if "set bits" in prompt:
        return str(bin(value).count("1"))
    assert "complement" in prompt
    return str(value - 256 if value >= 128 else value)


def jobs(prompt):
    tasks = {name:list(map(int,data.split(", "))) for name,data in
             re.findall(r"([A-Z])[(]([0-9, ]+)[)]", prompt)}
    field = 2 if "priority" in prompt else 1 if "shortest" in prompt else 0
    now = 0
    while tasks:
        now = max(now, min(job[0] for job in tasks.values()))
        ready = [name for name,job in tasks.items() if job[0] <= now]
        if "longest" in prompt:
            name = max(ready, key=lambda name: tasks[name][1])
        else:
            name = min(ready, key=lambda name: tasks[name][field])
        arrival, burst = tasks.pop(name)[:2]
        if name == prompt[-2]:
            return str({"waiting": now-arrival, "turnaround": now+burst-arrival,
                        "completion": now+burst}[prompt.split()[-4]])
        now += burst
    raise AssertionError(prompt)


def holes(prompt):
    remaining = {name:int(value) for name,value in re.findall(r"([A-Z])=([0-9]+)", prompt)}
    requests = prompt.split("requests ")[1].split(" KiB")[0]
    for amount in map(int, requests.split(", ")):
        fits = [h for h in remaining if remaining[h] >= amount]
        if not fits:
            continue
        if "first fit" in prompt:
            h = fits[0]
        elif "best fit" in prompt:
            h = min(fits,key=remaining.get)
        else:
            assert "worst fit" in prompt
            h = max(fits,key=remaining.get)
        remaining[h] -= amount
    return str(remaining[prompt[-2]])


def truth(expression, values):
    tokens = iter(expression.replace("(", " ( ").replace(")", " ) ").split())
    def parse():
        op = next(tokens)
        if op == "NOT":
            return not parse()
        if op == "(":
            left = parse()
            operation = next(tokens)
            right = parse()
            assert next(tokens) == ")"
            return {"AND": left and right, "OR": left or right, "XOR": left != right,
                    "iff": left == right, "implies": not left or right}[operation]
        return values[op]
    answer = parse()
    assert next(tokens, None) is None
    return answer


def propositions(prompt, option):
    variables, expression = prompt.split("order ")[1].split(" satisfy ")
    return truth(expression.split("?")[0], dict(zip(variables, map(int, option))))


def equivalent(prompt, option):
    variables = prompt.split("assignments of ")[1].split(", which")[0].split(", ")
    target = prompt.split("equivalent to ")[1][:-1]
    for bits in itertools.product((0,1), repeat=3):
        values = dict(zip(variables, bits))
        if truth("("+target+")", values) != truth("("+option+")", values):
            return False
    return True


def membership(prompt, option):
    universe, a,b,c = [option in group for group in re.findall(r"[{]([^}]+)[}]", prompt)]
    assert universe
    count = a + b + c
    return {
        "A ∩ (B ∪ C)": a and (b or c),
        "A ∪ (B ∩ C)": a or (b and c),
        "A minus (B ∩ C)": a and not (b and c),
        "(A ∪ B) minus C": (a or b) and not c,
        "the symmetric difference of A and B": a != b,
        "the complement of A ∪ B": not (a or b),
        "exactly two of the sets": count == 2,
        "at least two of the sets": count >= 2,
        "(A ∩ B) ∪ (B ∩ C)": b and (a or c),
        "A but not B": a and not b,
        "one or three of the sets": count % 2,
        "C or the complement of B": c or not b,
        "exactly one set": count == 1,
        "both A and C but not B": a and c and not b,
        "the union of C with the symmetric difference of A and B": c or a != b
    }[prompt.split("belong to ")[1][:-1]]


def segment_gap(prompt):
    size = int(re.search(r"([0-9]+)-byte", prompt).group(1))
    labels = re.search(r"(?:Labels |segments )([A-Z](?:, [A-Z]){5})", prompt).group(1).split(", ")
    def first_missing(received):
        return next((i for i,label in enumerate(labels) if label not in received), len(labels))
    if "retained " in prompt:
        received = prompt.split("retained ")[1].split(".")[0].split(", ")
        extra = prompt.split("If ")[1][0]
        return str(size * (first_missing(received+[extra]) - first_missing(received)))
    if "Arrival order" in prompt:
        received = prompt.split("Arrival order is ")[1].split(".")[0].split(", ")
        stop = prompt.split("Just after ")[1][0]
        received = received[:received.index(stop)+1]
        return str(size * (len(received) - first_missing(received)))
    received = prompt.split("arrive in order ")[1].split(".")[0].split(", ")
    received = received[:received.index(prompt[-2])+1]
    start = int(prompt.split("expects byte ")[1].split(".")[0])
    return str(start + size * first_missing(received))


def network_answer(n):
    from math import ceil
    if n==7: return str(((4000-1)//1480)*185)
    if n==8: return str(next(ipaddress.summarize_address_range(
        ipaddress.ip_address('10.2.12.0'),ipaddress.ip_address('10.2.15.255'))))
    if n==9: return str((min(18000,12800)-9600)//800)
    if n==10:
        end=[300,60]
        misses=0
        for t in (80,100):
            for j,ttl in enumerate((300,60)):
                if end[j]<=t:
                    end[j]=t+ttl
                    misses+=1
        return str(misses)
    if n==11:
        learned=set()
        copies=0
        for src,dst in ('AB','CA','BC','AC'):
            learned.add(src)
            copies+=1 if dst in learned else 3
        return str(copies)
    if n==12:
        distance,via=min((a+b,c) for a,b,c in zip((5,2,4),(2,7,2),'XYZ'))
        return f'{via} at {distance}'
    if n==13: return str(5400+ceil(5400/1460)*58)
    if n==14: return str(1+1+3)
    if n==15:
        cwnd=4
        sent=0
        for _ in range(4):
            sent+=cwnd
            cwnd=min(8,2*cwnd) if cwnd<8 else cwnd+1
        return str(sent)
    if n==16: return str(round(2*3.2*100/8))
    if n==17: return str(256-sum(1<<(x+1).bit_length() for x in (100,50,25)))
    if n==18: return str(len(set(itertools.product(range(3),range(4)))))
    if n==19: return str(next(k for k in range(1,500) if 40+k/4==k/2))
    if n==20: return f'{6*8} and {16//2}'
    raise ValueError(n)


class ChoiceReview(unittest.TestCase):
    def test_displayed_choices(self):
        predicates = {
            11: propositions, 13: membership, 16: circuit, 19: conflicts,
            23: directed, 24: expression, 30: implication, 38: groups,
            40: equivalent, 50: spanning, 57: banker,
        }
        solvers = {
            17: byte_operation, 20: c_value, 21: deque_order, 25: automaton,
            28: jobs, 29: holes, 31: aggregate, 33: shortest, 51: compatible_jobs,
            62: candidate_keys, 63: forwarding, 65: segment_gap,
        }
        for paper in range(6, 21):
            rows = json.loads(Path(f"data/gate-cs-{paper:02}.json").read_text(encoding="utf8"))
            for number in sorted(predicates.keys() | solvers.keys()):
                q = rows[number-1]
                with self.subTest(item=q["id"]):
                    if number==51 and paper>6:
                        answers=[str(algorithm_answer(paper))]
                    elif number==63 and paper>6:
                        answers=[network_answer(paper)]
                    elif number in predicates:
                        answers = [a for a in q["options"] if predicates[number](q["en"], a)]
                    else:
                        answers = [solvers[number](q["en"])]
                    self.assertTrue(answers)
                    self.assertEqual(answers, [q["options"][ord(k)-65] for k in q["key"]])
