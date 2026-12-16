"""Build a local, reproducible register without exposing review data or storage locations."""
from collections import Counter
from itertools import groupby
from pathlib import Path
import json
from recover_bank import ROOT, REF, git
import hashlib
import re
from catalog_snapshot import snapshot
from review_queue import template


def read(p):
    return json.loads(Path(p).read_text(encoding='utf8'))


def report():
    original={}
    for record in git('ls-tree','-r',REF,'mocks').decode().splitlines():
        metadata,name=record.split('\t')
        if not name.endswith('.json'):
            continue
        raw=(ROOT/name).read_bytes()
        digest=hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()
        assert digest==metadata.split()[2],name
        code=Path(name).stem
        assert code not in original,code
        original[code]=json.loads(raw)
    assert len(original)==40 and all(len(x)==20 for x in original.values())
    reg=read('data/exam-patterns.json')
    exams=reg['exams']
    assert set(original)<=set(exams)
    extras=sorted(set(exams)-set(original))
    subjects={code for code in original if 'subjectPapers' in exams[code]}
    assert len(subjects)==5
    full=sum(len(exams[k]['fullPapers']) for k in original if k not in subjects)
    subject_count=sum(len(exams[k]['subjectPapers']) for k in subjects)
    questions=[x for x in snapshot() if x['kind']=='question']
    pairs=[]
    seen=[]
    sets={}
    for item in questions:
        stem=template(item['payload']['question']['en'])
        words=set(stem.split())-set('# a an the of is and in to what find for'.split())
        if len(words)>3:
            for key,tokens in seen:
                if len(words&tokens)/len(words|tokens)>=.72:
                    pairs.append(key+' and '+item['key'])
            seen.append((item['key'],words))
        sets.setdefault(item['payload']['assessment'],[]).append(stem)
    assert len(sets)==len({tuple(sorted(x)) for x in sets.values()})
    assert len(questions)==len({s for rows in sets.values() for s in rows})
    from exam_coverage import build
    build(original,reg,pairs,questions)
    lines=['# Local practice inventory','',
           f'All 40 rollback JSON blobs match the private snapshot byte for byte. All 40 file stems remain registry IDs. No categories were removed, merged or renamed at ID level. {full}/700 historical exam papers plus {subject_count}/100 subject assessments count toward 800 playable sets. These are availability counts only.',
           '',f'Additional exam IDs outside the target: {", ".join(extras)}. These contribute {sum(len(exams[k]["fullPapers"]) for k in extras)} full papers. The 29 short exercises are also outside the target. Counting 35 original exam IDs plus four additions and omitting five subjects produced the earlier 39.',
           '', '| Category | Original sets × items | Current sets | Still needed | Questions / minutes / marks | Cycle or scope |',
           '|---|---:|---:|---:|---|---|']
    total=0
    for code,rows in sorted(original.items()):
        entry=reg['exams'][code]
        papers=entry.get('subjectPapers',entry['fullPapers'])
        n=len(papers)
        total+=n
        sizes=sorted({len(row['questions_json']) for row in rows})
        info='—'
        source='Pending'
        if n:
            p=reg['patterns'][entry['pattern']]
            info=f"{p['questions']} / {p['minutes']} / {p['marks']}"
            source='Independent subject practice' if 'subjectPapers' in entry else f"[{p['cycle']}]({p['source']})"
            for pattern_id in entry.get('paperPatterns',{}).values():
                alt=reg['patterns'][pattern_id]
                source+=f" / [{alt['cycle']}]({alt['source']})"
        lines.append(f"| {code} | 20 × {','.join(map(str,sizes))} | {n} | {20-n} | {info} | {source} |")
    lines+=['',f'Historical-category total **{total}/800**, with **{800-total} remaining**. The original files contain {sum(len(x["questions_json"]) for rows in original.values() for x in rows):,} occurrences.',
        '', 'Each independent subject set uses the historical time and marks. Each contains 10 standard, 25 hard and 15 advanced items. These are estimates. No measured difficulty or independent faculty approval is available for any set. The preserved full simulations have no calibrated distribution.',
        '', '### Other practice',
        '', '| Set | Questions | Minutes | Marks | Difficulty or cycle |','|---|---:|---:|---:|---|']
    for code in ['UPSC','KERALA_AE']:
        p=reg['patterns'][reg['exams'][code]['pattern']]
        lines.append(f"| {code} | {p['questions']} | {p['minutes']} | {p['marks']} | [{p['cycle']}]({p['source']}) |")
    for file in sorted(Path('mocks/subjects').glob('*.json')):
        for m in read(file):
            lines.append(f"| {m['title']} | {m['question_count']} | {m['duration_mins']} | {m['total_marks']} | {m['difficulty']} |")
    lines+=['','### Integrity checks','',
        f'{len(questions)} distinct normalised stems across {len(sets)} distinct question sets. Sorting each set before comparison catches shuffled copies. Numerical tokens are normalised before comparing stems.',
        '', 'The following pairs share at least 72% of their combined vocabulary after removing numbers and common words. This is a screening threshold, not proof of equivalence. Same-position CS 06–20 matches use shared authoring families and require method review even where inputs differ. Semantic overlap below the threshold is possible.','']
    by_id={x['key']:x['payload']['question'].get('topic','General') for x in questions}
    def same_family(pair):
        a,b=pair.split(' and ')
        return bool(re.fullmatch(r'CS(?:0[6-9]|1[0-9]|20)-[0-9]+',a)
                    and re.fullmatch(r'CS(?:0[6-9]|1[0-9]|20)-[0-9]+',b)
                    and a.split('-')[1]==b.split('-')[1])
    shared=sum(map(same_family,pairs))
    lines += [f'{shared} shared CS slot matches and {len(pairs)-shared} other matches. A flag is a review priority, not a duplicate verdict.', '']
    def pair_group(pair):
        a,b=pair.split(' and ')
        return ('Shared slot · ' if same_family(pair) else 'Other · ') + (by_id[a] if by_id[a]==by_id[b] else 'Cross-topic')
    for name,group in groupby(sorted(pairs,key=pair_group),key=pair_group):
        group=list(group)
        lines.extend([f'<details><summary>{name} ({len(group)} pairs)</summary>',''])
        lines.extend('- '+pair for pair in group)
        lines.extend(['','</details>',''])
    lines+=['','Every set was exercised with its stored answer key in Chromium. Automated correctness checks cover selected computations. Independent subject review of all keys, distractors and syllabus assignments remains pending.']
    Path('ASSESSMENTS.md').write_text('\n'.join(lines)+'\n',encoding='utf8')
    print('Matched sets',total,'remaining',800-total,'all local sets',len(sets),'flagged pairs',len(pairs))


if __name__=='__main__':
    report()
