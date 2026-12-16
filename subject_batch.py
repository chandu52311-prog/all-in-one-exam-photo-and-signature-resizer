import json
import random
import re
import sys
from pathlib import Path
from recover_bank import ROOT
from review_queue import template
from catalog_snapshot import snapshot


def read(path):
    return Path(path).read_text(encoding='utf8')


def save(path,obj):
    Path(path).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf8')


def add(subject):
    title={'APTITUDE':'Quantitative aptitude','MATHS':'Mathematics','REASONING':'Reasoning',
           'ENGLISH':'English','GK':'General knowledge'}[subject]
    code='SUBJECT_'+subject
    slug='practice-'+code.lower()+'-01'
    dest=Path('data',slug+'.json')
    if dest.exists():
        raise ValueError('Preserve existing batch')
    original=json.loads(read(ROOT/'mocks'/'subjects'/(code+'.json')))[0]
    minutes=original['duration_mins']
    marks=int(original['questions_json'][0]['marks'])
    assert original['questions_json'][0]['negativeMarks']==marks/4
    rows=[]
    seen={template(x['payload']['question']['en']) for x in snapshot() if x['kind']=='question'}
    rng=random.Random(code)
    for number,line in enumerate(read(ROOT/(code+'-draft.txt')).splitlines(),1):
        topic,en,choices,explanation=line.split('|')
        options=choices.split(';')
        correct=options[0]
        rng.shuffle(options)
        assert template(en) not in seen and len(set(options))==len(options)==4
        seen.add(template(en))
        difficulty='Standard' if number<=10 else 'Hard' if number<=35 else 'Advanced'
        rows.append(dict(id=f'{code}-01-{number}',type='MCQ',section=title,topic=topic,
            en=en,options=options,key='ABCD'[options.index(correct)],marks=marks,
            difficulty=difficulty,review='Author checked · independent review pending',explanation=explanation))
    assert len(rows)==50==len(original['questions_json'])
    reg=json.loads(read('data/exam-patterns.json'))
    stage=title+' · advanced subject practice'
    reg['patterns'][slug]=dict(kind='Subject practice',stage=stage,questions=50,
        scope='Independent subject set. Historical timing and scoring. No official exam cycle.',
        minutes=minutes,marks=50*marks,value=marks,divisor=4,sectionMinutes=0,enabled=True,
        sections=[dict(name=title,questions=50,marks=50*marks)])
    reg['exams'][code]=dict(pattern=slug,fullPapers=[],subjectPapers=[slug])
    markup=read('mock.html')
    anchor='<p id="paperNotice"'
    assert markup.count(anchor)==1
    markup=markup.replace(anchor,f'''<h3>{stage}</h3>
<p>50 questions · {minutes} minutes · {marks*50} marks · +{marks} correct · −{marks/4:.2f} wrong. Independent subject set. Difficulty estimates are editorial and have not been calibrated against candidate results.</p>
<button class="action" data-exam="{code}" id="begin{code}">Start or resume {stage}</button>
'''+anchor)
    save(dest,rows)
    save('data/exam-patterns.json',reg)
    Path('mock.html').write_text(markup,encoding='utf8')
    count=sum(row['kind']=='question' for row in snapshot())
    tests='tests/test_release.py'
    Path(tests).write_text(re.sub(r'len[(]questions[)],\d+',f'len(questions),{count}',read(tests)),encoding='utf8')
    node='tests/local-library.test.js'
    dist=read(node)
    for kind in ['assessment','question']:
        n=sum(row['kind']==kind for row in snapshot())
        dist=re.sub(f"kind:'{kind}',n:[0-9]+",f"kind:'{kind}',n:{n}",dist)
    Path(node).write_text(dist,encoding='utf8')
    print(code,len(rows),count)


if __name__=='__main__':
    add(sys.argv[1])
