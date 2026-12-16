"""Run from repository root with python -B tests/browser.py and Playwright Chromium."""
import base64
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), Quiet)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = 'http://127.0.0.1:%d/' % server.server_port
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    import json
    from pathlib import Path
    registry=json.loads(Path('data/exam-patterns.json').read_text(encoding='utf8'))
    for code,exam in registry['exams'].items():
        if code.startswith('GATE_') or not (exam['fullPapers'] or exam.get('subjectPapers',[])): continue
        for slug in (exam['fullPapers'] or exam.get('subjectPapers',[])):
            if sys.argv[1:] and slug not in sys.argv[1:]: continue
            p=registry['patterns'][exam.get('paperPatterns',{}).get(slug,exam['pattern'])]
            qs=json.loads(Path('data/'+slug+'.json').read_text(encoding='utf8'))
            suffix=slug.split('-')[-1]
            button='#begin'+code+('' if suffix=='01' else suffix)
            for width in (390,820,1440):
                page=browser.new_page(viewport={'width':width,'height':860}, reduced_motion='reduce')
                page.set_default_timeout(25000)
                errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)))
                page.on('dialog',lambda d:d.accept())
                page.add_init_script('const real=Date.now; window.offset=0; Date.now=()=>real()+window.offset')
                page.goto(base+'mock.html')
                page.fill('#paperSearch',p['stage'].split(' · ')[0])
                assert page.locator(button).is_visible()
                page.click(button)
                room=page.locator('#paperRoom')
                room.wait_for()
                assert room.locator('nav button').count()==len(qs)
                if code=='BANKING_IBPS_RRB_PO':
                    assert room.locator('time').inner_text().startswith(('00:25','00:24'))
                    assert room.locator('nav button').nth(40).is_disabled()
                if code=='SSC_GD':
                    assert '−0.25 for an error' in room.inner_text()
                if code=='SSC_CGL':
                    assert '−0.50 for an error' in room.inner_text()
                    name={390:'mobile',820:'tablet',1440:'desktop'}[width]
                    page.screenshot(path='screenshots/ssc-'+name+'.png')
                assert room.evaluate('e=>e.scrollWidth<=e.clientWidth')
                wrong=next(k for k in 'ABCD' if k!=qs[0]['key'])
                room.locator('input[value='+wrong+']').check()
                page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
                page.wait_for_function('!!navigator.serviceWorker.controller')
                page.reload()
                page.click(button)
                room.wait_for()
                page.context.set_offline(True)
                page.reload()
                page.click(button)
                room.wait_for()
                assert room.locator('input[value='+wrong+']').is_checked()
                page.context.set_offline(False)
                if width==390:
                    for i,q in enumerate(qs):
                        if i and p['sectionMinutes'] and q['section']!=qs[i-1]['section']:
                            assert room.locator('nav button').nth(i).is_disabled()
                            spans=p['sectionMinutes']
                            previous=next(j for j,part in enumerate(p['sections']) if part['name']==qs[i-1]['section'])
                            span=spans[previous] if isinstance(spans,list) else spans
                            page.evaluate('n=>window.offset+=n',span*60000)
                            page.wait_for_function('s=>document.querySelector("#paperRoom h2").textContent===s',arg=q['en'])
                            assert room.locator('nav button').nth(i-1).is_disabled()
                            if isinstance(spans,list):
                                assert room.locator('time').inner_text().startswith(('00:20','00:19'))
                        assert room.locator('h2').inner_text()==q['en'],i
                        room.locator('input[value='+q['key']+']').check()
                        if i+1<len(qs) and (not p['sectionMinutes'] or qs[i+1]['section']==q['section']):
                            room.locator('.advance').click()
                    room.get_by_text('Submit',exact=True).click()
                    expected=p['marks']
                else:
                    page.evaluate('n=>window.offset=n',p['minutes']*60000+1000)
                    expected=-p['value']/p['divisor']
                room.locator('details').first.wait_for()
                assert f"{expected:.2f} / {p['marks']}" in room.locator('h2').inner_text()
                assert room.locator('details').count()==len(qs) and not errors,errors
                assert 'Accuracy on attempts' in room.inner_text()
                toggle=room.get_by_text('Topic performance',exact=True)
                toggle.click()
                stats=room.locator('#topicStats li')
                assert stats.count()==len({q['topic'] for q in qs})
                assert ('100% on attempts' if width==390 else '1 incorrect') in stats.first.inner_text()
                toggle.click()
                assert room.locator('#topicStats').is_hidden()
                room.get_by_text('Return to tests',exact=True).click()
                page.reload()
                page.locator('#attemptHistory summary').click()
                assert page.locator('#attempts li').count()==1
                assert p['stage'] in page.locator('#attempts').inner_text()
                page.click('#eraseAttempts')
                assert page.locator('#attempts li').count()==0
                page.close()
                print(slug,width,'passed')
    browser.close()
server.shutdown()
