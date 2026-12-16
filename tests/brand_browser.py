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
    for name,width,height in [('desktop',1440,960),('tablet',820,1180),('mobile',390,844)]:
        page = browser.new_page(viewport=dict(width=width,height=height),reduced_motion='reduce')
        page.goto(base,wait_until='networkidle')
        assert page.evaluate("document.body.scrollWidth<=innerWidth")
        assert page.evaluate("document.querySelector('.wordmark img').naturalWidth===192 && document.querySelector('footer img').naturalWidth===64")
        assert page.evaluate("""async()=> {
          const manifest=await (await fetch('/manifest.json')).json();
          for (const icon of manifest.icons) {
            const image=new Image();
            image.src=icon.src;
            await image.decode();
            if(image.naturalWidth+'x'+image.naturalHeight!==icon.sizes)return false;
          }
          return true;
        }""")
        page.screenshot(path='screenshots/'+name+'.png',full_page=True)
        print(name,width,page.evaluate("document.documentElement.scrollHeight"))
        page.close()
    browser.close()
server.shutdown()
