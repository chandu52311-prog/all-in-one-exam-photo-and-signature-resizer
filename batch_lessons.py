from pathlib import Path
from html import escape
import re, sys, json

courses = ['6-002-circuits-and-electronics-spring-2007','6-061-introduction-to-electric-power-systems-spring-2011','6-003-signals-and-systems-fall-2011','16-30-feedback-control-systems-fall-2010']
subjects = ['','Engineering mathematics','Electric circuits','Electromagnetic fields','Signals and systems','Electrical machines','Power systems','Control systems','Measurements','Analog and digital electronics','Power electronics']


def render(batch):
    rows = Path('batches/'+batch+'.txt').read_text(encoding='utf8').splitlines()
    assert 25 <= len(rows) <= 50
    library = Path('library.html').read_text(encoding='utf8')
    index = Path('CURRICULUM.md').read_text(encoding='utf8')
    articles, entries = [], []
    seen = set()
    for row in rows:
        slug,n,chapter,title,diagram,theory,worked,trap,exercise,answer,revision = map(escape,row.split('|'))
        assert re.fullmatch('[a-z0-9-]+',slug) and slug not in seen
        seen.add(slug)
        assert min(map(len,[theory,worked,answer]))>55 and len(set(row.split('|')))==11
        external=n if n.startswith('X') else None
        if external:n='1'
        ch=n.startswith('H')
        if ch:n=n[1:]
        inst=n.startswith('I')
        if inst:n=n[1:]
        ce=n.startswith('V')
        if ce:n=n[1:]
        me=n.startswith('A')
        if me:n=n[1:]
        cs=n.startswith('C')
        if cs:n=n[1:]
        ec=n.startswith('E')
        if ec:
            n=n[1:]
        math_course=int(n[1:]) if n.startswith('M') else None
        if math_course is not None:
            n='1'
        subject=subjects[int(n)]
        course=courses[{'4':2,'5':1,'6':1,'7':3,'10':1}.get(n,0)]
        if math_course is not None:
            course=["18-06-linear-algebra-spring-2010","18-01sc-single-variable-calculus-fall-2010","18-02sc-multivariable-calculus-fall-2010","18-03sc-differential-equations-fall-2011","6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013"][math_course]
        branch,code='Electrical','EE'
        if ec:
            branch,code='Electronics','EC'
            subject={'3':'Electronic devices','4':'Analog circuits','5':'Digital circuits','7':'Communications','8':'Electromagnetics'}[n]
            course=["6-012-microelectronic-devices-and-circuits-fall-2009","6-004-computation-structures-spring-2017","6-450-principles-of-digital-communications-i-fall-2006","6-013-electromagnetics-and-applications-spring-2009"][{'3':0,'4':0,'5':1,'7':2,'8':3}[n]]
        if cs:
            branch,code='Computer science','CS'
            subject={'4':'Data structures','5':'Algorithms','6':'Theory of computation','8':'Operating systems','9':'Databases'}[n]
            course=["6-006-introduction-to-algorithms-fall-2011","6-046j-design-and-analysis-of-algorithms-spring-2015","6-033-computer-system-engineering-spring-2018","6-045j-automata-computability-and-complexity-spring-2011","6-830-database-systems-fall-2010"][{'4':0,'5':1,'6':3,'8':2,'9':4}[n]]
        if me:
            branch,code='Mechanical','ME'
            course={'0':'2-001-mechanics-materials-i-fall-2006','1':'2-003sc-engineering-dynamics-fall-2011','3':'2-51-intermediate-heat-and-mass-transfer-fall-2008','4':'2-25-advanced-fluid-mechanics-fall-2013'}[n]
            n='2' if n in ('0','1') else '3'
            subject={'2':'Applied mechanics and design','3':'Fluid mechanics and thermal sciences'}[n]
        if ce:
            branch,code='Civil','CE'
            course={'2':'1-050-solid-mechanics-fall-2004','3':'1-364-advanced-geotechnical-engineering-fall-2003','4':'1-060-engineering-mechanics-ii-spring-2006'}[n]
            subject={'2':'Structural engineering','3':'Geotechnical engineering','4':'Water resources engineering'}[n]
        if inst:
            branch,code='Instrumentation','IN'
            subject={'8':'Measurements','9':'Sensors and industrial instrumentation','10':'Communication and optical instrumentation'}[n]
            course={'8':'16-621-experimental-projects-i-spring-2003','9':'2-693-principles-of-oceanographic-instrument-systems-sensors-and-measurements-13-998-spring-2004','10':'2-71-optics-spring-2009'}[n]
            if slug in ('two-wire','iq-detect'):course='20-309-biological-engineering-ii-instrumentation-and-measurement-fall-2006'
        if ch:
            branch,code='Chemical','CH'
            subject={'2':'Process calculations','3':'Thermodynamics','4':'Fluid mechanics and mechanical operations','5':'Heat transfer','6':'Mass transfer','7':'Chemical reaction engineering'}[n]
            course={'2':'10-32-separation-processes-spring-2005','3':'10-40-chemical-engineering-thermodynamics-fall-2003','4':'10-302-transport-processes-fall-2004','5':'10-302-transport-processes-fall-2004','6':'10-32-separation-processes-spring-2005','7':'10-37-chemical-and-biological-reaction-engineering-spring-2007'}[n]
        exam='GATE'
        syllabus=f'https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/{code}_GATE2027_Syllabus.pdf'
        label=f'GATE 2027 {code} §{n}'
        resource=f'https://ocw.mit.edu/courses/{course}/'
        reference='MIT OpenCourseWare'
        if external:
            config=json.loads(Path('batches/references.json').read_text(encoding='utf8'))[external]
            exam,branch,subject,syllabus,label,resource,reference=map(escape,config)
        path='|'.join((exam,branch,subject,chapter))
        article=f'''<article class="panel" id="{slug}" data-path="{path}">
<h2>{title}</h2><details><summary>{chapter} · {title}</summary>
<figure style="margin:1em 0;padding:1em;border-left:3px solid #ffc143">{diagram}</figure>
<p>{theory}</p><h3>Worked example</h3><p>{worked}</p>
<p><strong>Common mistake</strong> · {trap}</p>
<h3>Try it</h3><p>{exercise}</p><details><summary>Check your reasoning</summary><p>{answer}</p></details>
<p><strong>Revision</strong> · {revision}</p>
<p><a href="{syllabus}">{label} · {subject}</a> · <a href="{resource}">{reference} · further study</a></p>
<p>Original example · Independent editorial review pending.</p></details></article>'''
        if article in library:
            continue
        assert f'id="{slug}"' not in library and f'<h2>{title}</h2>' not in library
        articles.append(article)
        entries.append(f'| {exam} | {branch} | {subject} | {chapter} | [{title}](library.html#{slug}) |')
    if articles:
        anchor=library.rindex('</article>')+len('</article>')
        assert 'id="lessons"' in library[:anchor] and '</div>' in library[anchor:]
        Path('library.html').write_text(library[:anchor]+'\n'+'\n'.join(articles)+library[anchor:],encoding='utf8')
        Path('CURRICULUM.md').write_text(index.replace('\n## Pending curriculum work','\n'.join(entries)+'\n\n## Pending curriculum work'),encoding='utf8')
    print(batch,len(rows),'validated,',len(articles),'added')


if __name__=='__main__':
    render(sys.argv[1])
