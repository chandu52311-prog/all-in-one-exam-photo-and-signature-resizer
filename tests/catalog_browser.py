"""End-to-end checks for each lesson, question, result and official archive entry."""
import json
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server=ThreadingHTTPServer(('127.0.0.1',0), Handler)
Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:%d/' % server.server_port
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':390,'height':844}, reduced_motion='reduce')
    page.set_default_timeout(25000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:(errors.append(d.message) if d.type=='alert' else None,d.accept()))
    page.goto(base+'library.html')
    topics=page.locator('#lessons article').evaluate_all('els=>els.map(e=>e.id)')
    assert len(topics)==len(set(topics))==500
    # Cold navigation, a filtered view, a same-fragment click and a cached reload.
    route=base+'library.html#logdec'
    current='#logdec > details[open]'
    page.goto('about:blank')
    page.goto(route)
    page.wait_for_selector(current)
    assert page.locator('#lessons article:visible').count()==24
    assert 'Page 7 of' in page.inner_text('body')
    assert 'halves the inferred' in page.locator(current).inner_text()
    page.locator('#logdec > details > summary').click()
    assert not page.locator(current).count()
    page.locator('#logdec a[href="#logdec"]').click()
    page.wait_for_selector(current)
    page.select_option('#filters select:first-of-type >> nth=0',label='GATE')
    page.fill('#search','no-such-lesson')
    page.goto(base+'library.html#'+topics[-1])
    page.wait_for_selector('#'+topics[-1]+' > details[open]')
    assert page.input_value('#search')==''
    assert page.locator('#filters select').first.input_value()==''
    page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    page.wait_for_function('!!navigator.serviceWorker.controller')
    page.context.set_offline(True)
    try:
        page.goto(route)
        page.reload()
        page.wait_for_selector(current)
    finally:
        page.context.set_offline(False)
    page.goto(base+'library.html')
    for slug in topics:
        page.goto(base+'library.html#'+slug)
        try:
            page.wait_for_selector('#'+slug+' > details[open]')
        except Exception:
            print('Failed route',slug,page.url,errors,page.evaluate('''id=>{
              const el=document.getElementById(id);
              return {hidden:el?.hidden,open:el?.querySelector('details')?.open,
                worker:navigator.serviceWorker.controller?.scriptURL,hash:location.hash,
                visible:[...document.querySelectorAll('#lessons article:not([hidden])')].map(e=>e.id)};
            }''',slug))
            raise
        nested=page.locator('#'+slug+' details details')
        assert nested.count() and nested.first.inner_text().strip()
        nested.first.locator('summary').click()
        assert len(nested.first.inner_text())>35
    print('Lessons',len(topics))
    page.goto(base+'mock.html')
    links=page.locator('a[data-subject]').evaluate_all('els=>els.map(e=>e.href)')
    assert len(links)==len(list(Path('mocks').rglob('*.json')))==len(set(links))
    count=0
    for url in links:
        code=url.split('subject=')[1]
        row=json.loads(Path('mocks/subjects/SUBJECT_'+code+'.json').read_text(encoding='utf8'))[0]
        page.goto(url)
        assert page.inner_text('#activeMockDomainTitle')==row['title']
        page.click('#mockTestsGridContainer button')
        page.check('#policyAgreementCheckbox')
        page.click('#startCbtBtn')
        page.wait_for_selector('#mock-live-screen')
        page.evaluate('''rows=>{
            for (const [i,q] of rows.entries()){
                const text=document.querySelector('#cbtQuestionText').textContent;
                const options=[...document.querySelectorAll('[data-opt-idx]')];
                if (text !== q.en || options.length!==q.options.length ||
                  !options.every((opt,k)=>opt.textContent.includes(q.options[k]))) throw Error(q.id);
                options[q.correct].click();
                if(!options[q.correct].querySelector('input').checked) throw Error('Answer '+q.id);
                if(i+1<rows.length) cbtSaveAndNext();
            }
            submitCBT();
        }''',row['questions_json'])
        count+=len(row['questions_json'])
        print(code,count)
        summary=page.locator('#mock-result-screen').text_content()
        assert '100.0%' in summary and all(q['explanation'] in summary for q in row['questions_json']),code
        assert page.evaluate('document.body.scrollWidth<=innerWidth'),code
    print('Tests',len(links),'questions',count)
    page.goto(base+'pyq.html')
    page.wait_for_selector('#authorityTabsNav button')
    page.select_option('#paperYear','2024')
    assert page.locator('#papersStackContainer a').count()>0
    assert all('2024' in s for s in page.locator('#papersStackContainer a').all_text_contents())
    page.fill('#paperQuery','absent-session')
    assert not page.locator('#papersStackContainer a').count()
    page.fill('#paperQuery','')
    page.select_option('#paperYear','')
    sources=set()
    for authority in page.locator('#authorityTabsNav button').all():
        authority.click()
        for stream in page.locator('#streamSubButtonsContainer button').all():
            stream.click()
            urls=page.locator('#papersStackContainer a').evaluate_all('els=>els.map(e=>e.href)')
            assert urls and all(u.startswith('https://') for u in urls)
            sources.update(urls)
    assert len([u for u in sources if u.endswith('.pdf')])==114
    assert 'https://ssc.gov.in/home/answer-key' in sources
    assert 'https://www.rrbcdg.gov.in/2024-06-ntpcug.php' in sources
    print('Official destinations',len(sources))
    page.goto(base+'iq.html')
    for i in range(6):
        page.locator('#iq-hub-screen [role=button]').nth(i).click()
        page.wait_for_selector('#iq-arena-screen')
        assert page.evaluate('arenaSession.levelQuestions.length===20')
        page.evaluate('returnToIQHub()')
    print('Drills',6)
    assert not errors,errors
    browser.close()
server.shutdown()
