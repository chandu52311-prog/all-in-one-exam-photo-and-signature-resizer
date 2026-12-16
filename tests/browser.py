"""Run from repository root with python -B tests/browser.py and Playwright Chromium."""
import base64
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
    page = browser.new_page(reduced_motion='reduce')
    page.set_default_timeout(20000)
    errors = []
    page.on('pageerror', lambda exc: (errors.append(str(exc)),print(exc.stack[:400])))
    page.on('dialog', lambda d: (errors.append(d.message) if d.type=='alert' else None,d.accept()))
    for width in [1280, 768, 375]:
        page.set_viewport_size({'width':width,'height':850})
        page.goto(base)
        page.keyboard.press('Tab')
        assert page.locator(':focus').inner_text() == 'Skip to content'
        if width < 1000:
            if not page.locator('.navmenu').evaluate('d=>d.open'):
                page.locator('.navmenu summary').click()
            page.wait_for_selector('.navmenu[open] nav a')
        urls=page.locator('.navmenu nav a:visible' if width<1000 else '.mast > nav a:visible').evaluate_all('(a)=>a.map(x=>x.href)')
        assert len(urls)==6,(width,len(urls),page.locator(".mast").inner_text())
        for url in urls:
            assert page.goto(url).ok
            assert page.locator('h1').count()==1
            assert page.evaluate('document.body.scrollWidth<=innerWidth'),url
            assert page.locator('main').is_visible()
            assert not page.locator('button:visible').evaluate_all('(bs)=>bs.some(b=>!b.innerText.trim()&&!b.ariaLabel&&!b.title)')
        print('Navigation',width)
    page.goto(base+'library.html')
    page.fill('#search','reciprocals of quadratic')
    assert page.locator('#lessons article:visible').count()==1
    page.fill('#search','')
    page.locator('#filters select').first.select_option('GATE')
    assert page.locator('#lessons article:visible').count()==min(24,page.locator('#lessons [data-path^="GATE|"]').count())
    page.locator('#filters select').first.select_option('')
    page.get_by_role('button',name='Next',exact=True).click()
    page.locator('#rates summary').first.click()
    page.locator('#rates button').first.click()
    page.goto(base)
    page.click('#resume')
    page.wait_for_selector('#rates details[open]')
    assert page.locator('#rates button').first.get_attribute('aria-pressed')=='true'
    page.click('#rates button:nth-child(2)')
    page.click('#rates button:nth-child(3)')
    page.get_by_role('button',name='Revision tracker').click()
    assert page.locator('#lessons article:visible').count()==1
    assert '1 of' in page.inner_text('#progress')
    page.goto(base+'mock.html')
    page.fill('#testSearch','GATE')
    assert page.locator('[data-subject]:visible').count()>=7
    page.fill('#testSearch','')
    page.click('#chooseTest summary')
    page.click('#mockTestsGridContainer button')
    page.check('#policyAgreementCheckbox')
    page.click('#startCbtBtn')
    page.wait_for_selector('#mock-live-screen')
    page.evaluate('cbtSelectOpt(3);cbtSaveAndNext()')
    page.reload()
    page.click('#mockTestsGridContainer button')
    page.check('#policyAgreementCheckbox')
    page.click('#startCbtBtn')
    page.wait_for_selector('#mock-live-screen')
    assert '2 of' in page.inner_text('#mock-live-screen').lower(),page.inner_text('#mock-live-screen')[:190]
    page.evaluate('cbtSelectOpt(0);submitCBT()')
    page.wait_for_selector('#mock-result-screen')
    print('Result',page.inner_text('#mock-result-screen')[:90])
    summary=page.inner_text('#mock-result-screen')
    assert '0.75 / 5.00' in summary and summary.count('Solution & Analysis')==5, summary[:350]
    page.goto(base+'mock.html?subject=WORDS')
    page.click('#mockTestsGridContainer button')
    page.check('#policyAgreementCheckbox')
    page.click('#startCbtBtn')
    page.wait_for_selector('#mock-live-screen')
    page.evaluate('submitCBT()')
    assert 'PRUDENT' in page.inner_text('#mock-result-screen')
    page.goto(base+'iq.html')
    page.locator('[onclick*="startIQGame"]').first.click()
    page.wait_for_selector('#iq-arena-screen')
    page.fill('#arena-math-input',str(page.evaluate('arenaSession.levelQuestions[0].answer')))
    page.wait_for_function("document.querySelector('#dailyCount').textContent.includes('1 correct')")
    assert 'Review by section' in summary
    page.goto(base+'mock.html')
    page.click('#mockTestsGridContainer button')
    page.check('#policyAgreementCheckbox')
    page.click('#startCbtBtn')
    page.wait_for_selector('#practiceSection')
    page.select_option('#practiceSection',index=1)
    page.evaluate('cbtSelectOpt(0);cbtClearResponse();cbtToggleReview()')
    page.evaluate('''() => {const original=Date.now();Date.now=()=>original+3600000;}''')
    page.wait_for_selector('#mock-result-screen',timeout=5000)
    assert page.evaluate("!Object.keys(sessionStorage).some(k=>k.startsWith('er.practice.'))")
    page.goto(base+'resizer.html')
    page.set_input_files('#fileInput','og-image.png')
    page.wait_for_selector('#inputPreview')
    page.click('#generateBtn')
    page.wait_for_selector('#outputImg')
    print('JPEG',page.evaluate('[outputBlob.size,outputImg.naturalWidth,outputImg.naturalHeight]'))
    assert page.evaluate('outputBlob.size>=5000 && outputBlob.size<=600000 && outputImg.naturalWidth===350 && outputImg.naturalHeight===450')
    page.click('#tabSign')
    page.set_input_files('#fileInput','og-image.png')
    page.wait_for_selector('#inputPreview')
    page.click('#generateBtn')
    page.wait_for_selector('#outputImg')
    print('Signature',page.evaluate('[outputBlob.size,outputImg.naturalWidth,outputImg.naturalHeight]'))
    assert page.evaluate('outputBlob.size>=3000 && outputBlob.size<=300000 && outputImg.naturalWidth===480 && outputImg.naturalHeight===150')
    for cycle in ['ALP','JE','NTPCG','NTPCUG','LEVEL1','TECH25']:
        page.click(f'[data-exam={cycle}]')
        assert page.is_disabled('#tabPhoto')
        page.click('#generateBtn')
        page.wait_for_function('outputBlob && outputImg.naturalWidth===560')
        print(cycle,page.evaluate('[outputBlob.size,outputImg.naturalWidth,outputImg.naturalHeight]'))
        assert page.evaluate('outputBlob.size>=30000 && outputBlob.size<=49000 && outputImg.naturalHeight===320')
    page.click('[data-exam=CUSTOM]')
    page.locator('#customSpec input').first.fill('280')
    page.click('#generateBtn')
    page.wait_for_function('outputImg.naturalWidth===280')
    for exam,photo,sign in [('KERALAPSC',(150,200),(150,100)),('SBIJA25',(200,230),(140,60)),('RRB15',(200,230),(140,60)),('CSA16',(200,230),(140,60)),('IBPS16',(200,230),(140,60)),('TNPSC',(130,170),(230,75))]:
        page.click(f'[data-exam={exam}]')
        for mode,(width,height),low,high in [('Photo',photo,20000,50000),('Sign',sign,10000,20000)]:
            page.click('#tab'+mode)
            page.set_input_files('#fileInput','og-image.png')
            page.wait_for_selector('#inputPreview')
            page.click('#generateBtn')
            page.wait_for_function('outputBlob && outputImg.naturalWidth==='+str(width))
            size=page.evaluate('outputBlob.size')
            print(exam,mode,size)
            if exam=="KERALAPSC":low,high=1,30000
            assert low<=size<=high and page.evaluate('outputImg.naturalHeight')==height
    page.goto(base+'pdf.html')
    pdf = page.evaluate("""async()=>{
      const doc=await PDFLib.PDFDocument.create(), sheet=doc.addPage([1200,700]);
      sheet.drawText('ExamResizer sample',{x:30,y:650,size:22});
      const c=document.createElement('canvas'); c.width=1200;c.height=630;
      const ctx=c.getContext('2d');
      ctx.drawImage(await createImageBitmap(await (await fetch('/og-image.png')).blob()),0,0);
      const pixels=ctx.getImageData(0,0,1200,630);
      let seed=1; for(let i=0;i<pixels.data.length;i+=4) {seed=(Math.imul(seed,1664525)+1013904223)>>>0; pixels.data[i]+=seed>>>28;}
      ctx.putImageData(pixels,0,0);
      sheet.drawImage(await doc.embedPng(c.toDataURL()),{x:0,y:0,width:1200,height:630});
      return (await doc.saveAsBase64());
    }""")
    file={'name':'example.pdf','mimeType':'application/pdf','buffer':base64.b64decode(pdf)}
    print('Input PDF',len(file['buffer']))
    page.set_input_files('#pdfFileInput',file)
    page.evaluate('async()=>await PDFSuite.processCompress()')
    print(page.locator('#pdf-zone').inner_text()[480:1190])
    assert 'Target achieved: Yes' in page.inner_text('#pdf-zone')
    assert page.evaluate('!!PDFSuite.lastObjectUrl')
    for limit in [100,200,300]:
        if limit!=100:
            page.evaluate('n=>PDFSuite.setCompressLimit(n)',limit)
            page.set_input_files('#pdfFileInput',file)
            page.evaluate('async()=>await PDFSuite.processCompress()')
        stats=page.evaluate('''async()=>{
            const bytes=await (await fetch(PDFSuite.lastObjectUrl)).arrayBuffer();
            const doc=await PDFLib.PDFDocument.load(bytes);
            return [bytes.byteLength,doc.getPageCount(),doc.getPage(0).getWidth(),doc.getPage(0).getHeight()];
        }''')
        print('Verified PDF',limit,stats)
        assert stats[0]<=limit*1024 and stats[1:]==[1,1200,700]
    page.evaluate("PDFSuite.setTool('img2pdf')")
    page.set_input_files('#img2pdfInput','og-image.png')
    page.click('#pdf-process-btn')
    page.wait_for_function('!!PDFSuite.lastObjectUrl')
    assert page.url.endswith('#img2pdf')
    page.reload()
    assert page.locator('#img2pdfInput').count()==1
    page.evaluate("PDFSuite.setTool('merge')")
    page.set_input_files('#mergePdfInput',[file,dict(file,name='second.pdf')])
    page.click('#pdf-process-btn')
    page.wait_for_function('!!PDFSuite.lastObjectUrl')
    assert page.evaluate('async()=> (await PDFLib.PDFDocument.load(await (await fetch(PDFSuite.lastObjectUrl)).arrayBuffer())).getPageCount()')==2
    for tool, field in [('split','splitPdfInput'),('pdf2img','pdf2imgInput')]:
        page.evaluate('tool=>PDFSuite.setTool(tool)',tool)
        page.set_input_files('#'+field,file)
        page.click('#pdf-process-btn')
        page.wait_for_function('!!PDFSuite.lastObjectUrl')
        assert page.evaluate('async()=> (await fetch(PDFSuite.lastObjectUrl)).blob().then(b=>b.size>100)')
    page.goto(base+'pyq.html')
    page.set_input_files('#paperFile',file)
    page.wait_for_selector('#readerQuestionsBody canvas')
    page.keyboard.press('Escape')
    assert not page.locator('#pyqReaderModal').is_visible()
    for name in ['contact','about','terms-and-conditions','privacy-policy','disclaimer','admin']:
        assert page.goto(base+name+'.html').ok
        assert page.locator('h1').count()==1
    page.goto(base)
    page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    page.reload()
    assert page.evaluate('!!navigator.serviceWorker.controller')
    page.context.set_offline(True)
    assert page.goto(base+'library.html').ok
    page.context.set_offline(False)
    assert not errors,errors
    browser.close()
    print("Browser checks passed")
server.shutdown()
