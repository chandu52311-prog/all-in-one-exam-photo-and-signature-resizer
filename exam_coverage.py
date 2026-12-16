"""Local assessment coverage and cross-paper screening. No publication or network calls."""
from collections import Counter, defaultdict
from pathlib import Path
from html import escape
import json
import re
from recover_bank import REF, git
from review_queue import template

LABELS = {
    'APPSC_GROUP_1':'Group I screening', 'APPSC_GROUP_2':'Group II screening',
    'TGPSC_GROUP_1':'Group I preliminary',
    'BANKING_IBPS_CLERK':'IBPS Clerk / CSA prelims', 'BANKING_IBPS_PO':'IBPS PO prelims',
    'BANKING_IBPS_RRB_PO':'IBPS RRB Officer Scale I prelims',
    'BANKING_SBI_PO':'SBI PO prelims','BANKING_SBI_CLERK':'SBI Junior Associate prelims',
    'POWER_PSU_EE':'Electrical · employer and post unresolved',
    'RRB_ALP':'Assistant Loco Pilot · CBT 1','RRB_NTPC':'NTPC Undergraduate · CBT 1',
    'RRB_GROUP_D':'Level 1 / Group D','RRB_TECHNICIAN':'Technician Grade I Signal',
    'RRB_RPF_SI':'RPF Sub-Inspector','RRB_RPF_CONSTABLE':'RPF Constable',
    'SSC_CGL':'CGL Tier I','SSC_CHSL':'CHSL Tier I','SSC_CPO':'CPO Paper I',
    'SSC_GD':'GD Constable','SSC_MTS':'MTS',
    'UPSC':'Civil Services prelims · GS II only','KERALA_AE':'KSEB Assistant Engineer · Electrical',
    'JEE_MAIN':'JEE Main Paper 1','NEET':'NEET UG'
}
BRANCHES={'CE':'Civil','EE':'Electrical','ME':'Mechanical','EC':'Electronics and Communication',
          'IN':'Instrumentation','CS':'Computer Science and Information Technology','CH':'Chemical'}
for branch,name in BRANCHES.items():
    LABELS['GATE_'+branch]=branch+' · '+name
    if branch in ('CE','EE','ME','EC'):
        LABELS['RRB_JE_'+branch]='JE · '+('Electronics' if branch=='EC' else name)+' and Allied · CBT 2'
        LABELS['SSC_JE_'+branch]='JE · '+{'CE':'Civil and Structural','EC':'EC historical entry · no confirmed JE equivalent'}.get(branch,name)+(' · Paper I' if branch!='EC' else '')
for key,name in zip(['GK','ENGLISH','MATHS','REASONING','APTITUDE'],
                    ['General knowledge','English','Mathematics','Reasoning','Quantitative aptitude']):
    LABELS['SUBJECT_'+key]=name+' practice'


def group(code):
    if code in ('UPSC','KERALA_AE','JEE_MAIN','NEET'):
        return 'Supplementary'
    first=code.split('_')[0]
    return {'BANKING':'Banking','SUBJECT':'Subject practice','POWER':'Power / PSU'}.get(first,first)


def structure(q):
    # Retain arithmetic signs and rename standalone identifiers consistently.
    variables={}
    parts=re.findall(r'\d+(?:\.\d+)?|[a-z]+|[+−*/÷×=^<>%-]',q.casefold())
    return tuple('#' if t[0].isdigit() else variables.setdefault(t,'v'+str(len(variables)))
                 if len(t)==1 and t.isalpha() else t for t in parts)


def build(original,reg,pairs,questions):
    source=git('show',REF+':js/mock-test.js').decode()
    zones=re.split(r'zone:\s*"([A-Z_]+)"',source)
    names={zone+'_'+name for zone,block in zip(zones[1::2],zones[2::2])
           for name in re.findall(r'"([A-Z0-9_]+)":\s*\{\s*qCount:',block)}
    names.update('SUBJECT_'+x for x in re.findall(r'^\s+(\w+):\s*\{ title:.*?stages: 20',source,re.M))
    assert names==set(original),names.symmetric_difference(original)
    assert set(reg['exams'])==set(LABELS)
    options=['<option value="">All timed papers</option>']
    lines=['# Examination coverage · local practice','',
           'Original options are matched against both the rollback JavaScript hierarchy and its 40 JSON files. Only playable papers count here. The review column records technical checks for specific papers. No independent academic approval or calibrated timing exists. Unavailable stages have no assumed score or time. See [source and blocker register](TASKS.md).','',
           '| Parent | Individual exam, branch or stage | Target | Playable | Left | Questions / min / marks | Standard / hard / advanced / unrated items | Rule source | Local review | Topic labels | Flagged pairs touching series |',
           '|---|---|---:|---:|---:|---|---|---|---|---:|---:|']
    coverage=[]
    seen=set()
    for parent in sorted({group(k) for k in LABELS}):
        options.append('<optgroup label="'+escape(parent)+'">')
        for k in sorted(key for key in LABELS if group(key)==parent):
            exam=reg['exams'][k]
            papers=exam.get('subjectPapers',exam['fullPapers'])
            assert not seen.intersection(papers)
            seen.update(papers)
            count=len(papers)
            availability=f'{count} available' if count else 'Unavailable'
            options.append(f'<option value="{k}">{escape(LABELS[k])} · {availability}</option>')
            diff=Counter()
            topics=Counter()
            ids=set()
            rules=[]
            sources=[]
            for slug in papers:
                pat=reg['patterns'][exam.get('paperPatterns',{}).get(slug,exam['pattern'])]
                rows=json.loads(Path('data/'+slug+'.json').read_text(encoding='utf8'))
                assert len(rows)==pat['questions'] and sum(q['marks'] for q in rows)==pat['marks']
                diff.update(q.get('difficulty','Unrated') for q in rows)
                topics.update(q['topic'] for q in rows)
                ids.update(q['id'] for q in rows)
                rules.append(f"{len(rows)} / {pat['minutes']} / {pat['marks']}")
                if 'subjectPapers' not in exam:
                    sources.append(f"[{pat['cycle']}]({pat['source']})")
            if topics:
                coverage.extend(['','### '+k,'',' · '.join(f'{t} ({n})' for t,n in sorted(topics.items()))])
            nflags=sum(bool(ids.intersection(pair.split(' and '))) for pair in pairs)
            distribution=' / '.join(str(diff[x]) for x in ['Standard','Hard','Advanced','Unrated'])
            target,left=(20,20-count) if k in original else ('—','—')
            review={'GATE_CS':'01–20 partial computational checks','GATE_EE':'02–03 NAT calculations',
                    'SSC_GD':'01 selected calculations','RRB_GROUP_D':'01 selected calculations','RRB_TECHNICIAN':'01 selected calculations','BANKING_IBPS_RRB_PO':'01 selected calculations','RRB_ALP':'01 selected calculations','BANKING_IBPS_CLERK':'02 selected calculations'}.get(k,'CBT tested' if count else 'Pending')
            src=' '.join(dict.fromkeys(sources)) or ('Subject only' if k.startswith('SUBJECT') else 'Pending')
            lines.append(f"| {parent} | {LABELS[k]} | {target} | {count} | {left} | {', '.join(dict.fromkeys(rules)) or '—'} | {distribution} | {src} | {review} | {len(topics)} | {nflags} |")
        options.append('</optgroup>')
    lines+=['','## Topic counts','','Observed labels measure exposure. Comparison against every official syllabus objective and independent difficulty assessment are still open.']+coverage
    buckets=defaultdict(list)
    for row in questions:
        q=row['payload']['question']
        opts=tuple(sorted(' '.join(str(o).casefold().split()) for o in q.get('options',[])))
        if opts:
            buckets['Options',opts].append(row['key'])
        buckets['Structure',structure(q['en'])].append(row['key'])
    lines+=['','## Further screening','','These groups share a mathematical or lexical structure or an unordered set of choices. Common numerical alternatives by themselves do not establish duplicate questions.']
    for kind in ['Structure','Options']:
        groups=[v for (k,_),v in buckets.items() if k==kind and len(v)>1]
        lines+=['',f'### {kind} · {len(groups)} groups','']+['- '+', '.join(v) for v in groups]
    Path('EXAM_COVERAGE.md').write_text('\n'.join(lines)+'\n',encoding='utf8')
    page=Path('mock.html').read_text(encoding='utf8')
    assert '<select id="examDirectory">' in page
    current=page.split('<select id="examDirectory">',1)[1].split('</select>',1)[0]
    if current != '\n'.join(options):
        raise ValueError('Directory options need updating')
