"""Run on loopback. Exercise mobile, tablet and desktop CS paper selection and submissions."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import json


class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass


def run(page,width):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:d.accept())
    page.goto(base+'mock.html')
    directory=page.locator('#examDirectory')
    assert directory.locator('optgroup option').count()==44
    assert directory.evaluate('e=>e.getBoundingClientRect().right<=innerWidth')
    for code in directory.locator('optgroup option').evaluate_all('items=>items.map(i=>i.value)'):
        directory.select_option(code)
        exam=registry['exams'][code]
        expected=exam.get('subjectPapers',exam['fullPapers'])
        visible=page.locator('#fullPaper button[id^=begin]:visible')
        assert visible.count()==len(expected),code
        if not expected:
            assert 'No full paper' in page.locator('#paperCount').inner_text()
    directory.select_option('')
    area=page.locator('#csForms')
    field=page.locator('#paperSearch')
    options=area.locator('button:visible')
    assert options.count()==20
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert options.evaluate_all('buttons=>buttons.every(b=>b.offsetHeight>=44 && b.scrollWidth<=b.offsetWidth)')
    for query in ['CS 6','CS 06','Computer Science 06','GATE CS Paper 6']:
        field.fill(query)
        assert options.count()==1 and options.first.get_attribute('id')=='beginCS06',query
    field.fill('CS 1')
    assert options.count()==1 and options.first.get_attribute('id')=='beginCS'
    field.fill('CS 21')
    assert not area.is_visible()
    assert '0 timed papers' in page.locator('#paperCount').inner_text()
    field.fill('CSA XVI')
    assert page.locator('#beginBANKING_IBPS_CLERK02').is_visible()
    assert not page.locator('#gateForms').is_visible()
    assert not page.locator('#subjectForms').is_visible()
    field.fill('GATE CS')
    assert not page.locator('#recruitmentForms').is_visible()
    assert options.count()==20
    area.evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
    assert options.first.evaluate("b=>getComputedStyle(b).color==='rgb(255, 245, 214)'")

    page.screenshot(path='screenshots/mock-cs-'+str(width)+'.png')
    room=page.locator('#paperRoom')
    for n,slug in enumerate(slugs,1):
        rows=json.loads(Path('data',slug+'.json').read_text(encoding='utf8'))
        if n==7:
            page.evaluate('''()=>{
              const saved={at:3,answers:Array(65).fill('A'),flags:Array(65).fill(false),
                           time:Array(65).fill(0),end:Date.now()+3000};
              sessionStorage.setItem('er.gate.cs.07.v7',JSON.stringify(saved));
              delete saved.flags;
              sessionStorage.setItem('er.gate.cs.07.v8',JSON.stringify(saved));
            }''')
        button=options.nth(n-1)
        button.focus()
        page.keyboard.press('Enter')
        room.wait_for()
        assert room.locator('h2').inner_text()==rows[0]['en']
        assert room.locator('time').inner_text().startswith(('02:59','03:00'))
        assert room.locator('nav button').count()==65
        assert room.evaluate('e=>e.scrollWidth<=e.clientWidth')
        # Grade a correct GA, an intentionally incorrect two-mark MCQ,
        # an incomplete MSQ and an intentionally wrong numerical response.
        room.locator('input[value='+rows[0]['key']+']').check()
        room.get_by_text('Clear',exact=True).click()
        assert room.locator('input:checked').count()==0
        room.locator('input[value='+rows[0]['key']+']').check()
        for kind in ('MCQ','MSQ','NAT'):
            j=next(i for i,q in enumerate(rows) if q['marks']==2 and q['type']==kind)
            room.locator('nav button').nth(j).click()
            if kind=='NAT':
                room.locator('input').fill(str(int(float(rows[j]['key']))+10))
            else:
                letter=rows[j]['key'][0] if kind=='MSQ' else next(x for x in 'ABCD' if x!=rows[j]['key'])
                room.locator('input[value='+letter+']').check()
        room.get_by_text('Submit',exact=True).click()
        assert '0.33 / 100' in room.locator('h2').inner_text()
        assert room.locator('details').count()==65
        if n==7:
            assert page.evaluate("JSON.parse(sessionStorage.getItem('er.gate.cs.07.v7')).at")==3
            assert page.evaluate("sessionStorage.getItem('er.gate.cs.07.v8')") is None
            room.get_by_text('Topic performance',exact=True).click()
            assert room.locator('#topicStats li').count()==len({q['topic'] for q in rows})
            assert '1 incorrect' in room.locator('#topicStats li').first.inner_text()
        room.get_by_text('Return to tests',exact=True).click()
        room.wait_for(state='hidden')
    assert page.locator('#attempts li').count()==20
    assert not errors,errors
    print(width,'selection, start, clear, negative and zero penalties, results, history passed')


if __name__=='__main__':
    registry=json.loads(Path('data/exam-patterns.json').read_text(encoding='utf8'))
    slugs=registry['exams']['GATE_CS']['fullPapers']
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        base='http://127.0.0.1:%d/'%server.server_port
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for width in (390,820,1440):
                page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
                run(page,width)
                page.close()
            browser.close()
        server.shutdown()
