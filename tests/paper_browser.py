"""Run from repository root with python -B tests/browser.py and Playwright Chromium."""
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
    all_forms=[s for k,e in registry['exams'].items() if k.startswith('GATE_') for s in e['fullPapers']]
    forms=sys.argv[1:] or all_forms
    assert forms and set(forms)<=set(all_forms)
    for slug in forms:
        _,stream,number=slug.split('-')
        code=stream.upper()+('' if number=='01' else number)
        rows=json.loads(Path('data/'+slug+'.json').read_text(encoding='utf8'))
        for width in [390,820,1440]:
            page=browser.new_page(viewport={'width':width,'height':860},reduced_motion='reduce')
            page.set_default_timeout(25000)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('requestfailed',lambda req:print('Request failed',req.url,req.failure))
            page.on('response',lambda res:print('HTTP error',res.status,res.url) if res.status>=400 else None)
            page.on('dialog',lambda d:d.accept())
            page.goto(base+'mock.html')
            if stream=='cs' and number!='01':
                page.fill('#paperSearch','GATE CS Paper '+number)
                assert page.locator('#begin'+code).is_visible() and page.locator('#beginCS').is_hidden()
                page.evaluate("sessionStorage.setItem('er.gate.cs.01.v4','untouched')")
            page.click('#begin'+code)
            room=page.locator('#paperRoom')
            try:
                room.wait_for()
            except Exception:
                print('Open failed',slug,width,page.locator('#paperNotice').inner_text(),errors)
                raise
            assert room.locator('nav button').count()==65
            clock=room.locator('time')
            h,m,s=map(int,clock.inner_text().split(':'))
            remaining=h*3600+m*60+s
            assert 10740<=remaining<=10800
            assert not room.locator('nav button:disabled').count()
            assert room.evaluate('e=>e.scrollWidth<=e.clientWidth')
            wrong=next(i for i,k in enumerate('ABCD') if k!=rows[0]['key'])
            room.locator('input').nth(wrong).check()
            room.get_by_text('Mark for review',exact=True).click()
            page.reload()
            page.click('#begin'+code)
            assert room.locator('input').nth(wrong).is_checked()
            assert '1 marked' in room.locator('output').inner_text()
            if width==390:
                for i,q in enumerate(rows):
                    assert room.locator('h2').inner_text()==q['en']
                    if q['type']=='NAT':room.locator('input').fill(q['key'])
                    else:
                        for letter in q['key']:room.locator('input[value='+letter+']').check()
                    if i<64:room.locator('.advance').click()
                room.get_by_text('Submit',exact=True).click()
                assert '100.00 / 100' in room.locator('h2').inner_text()
            else:
                page.evaluate('()=>{const now=Date.now();Date.now=()=>now+10801000}')
            room.locator('details').first.wait_for()
            if width!=390:
                assert '-0.33 / 100' in room.locator('h2').inner_text()
            assert room.locator('details').count()==65 and not errors,errors
            if stream=='cs':
                details=room.locator('details').evaluate_all('ds => ds.map(d=>d.textContent)')
                for result,q in zip(details,rows):
                    assert q['explanation'] in result and 'Key · '+q['key'] in result
            if stream=='cs' and number!='01':
                assert page.evaluate("sessionStorage.getItem('er.gate.cs.01.v4')")=='untouched'
                assert 'Paper '+number in room.locator('h2').inner_text()
                room.locator('details summary').last.click()
                assert rows[-1]['explanation'] in room.locator('details').last.inner_text()
            page.close()
            print(code,width,'passed')
    browser.close()
server.shutdown()
