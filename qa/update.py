"""Aktualisierung der PWA: alte Fassung ist offen (zwei Tabs), neue liegt auf dem Server. Aufruf: update.py ALT NEU [NEU2]"""
import asyncio, http.server, os, shutil, sys, threading, functools
from playwright.async_api import async_playwright
ROOT = '/tmp/pwa-root'; APP = ROOT + '/ingmath-lab'; U = 'http://localhost:4199/ingmath-lab/'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def put(src):
    shutil.rmtree(APP, ignore_errors=True); shutil.copytree(src, APP, ignore=shutil.ignore_patterns('.git'))
async def version(page):
    if await page.get_by_test_id('update-banner').count(): return '(alter Code, neue Version bereit)'
    return await page.evaluate("""async () => { const s=[...document.scripts].map(x=>x.src).find(x=>x.includes('index-')); const t=await (await fetch(s)).text(); return (t.match(/2\\.0\\.0-p[0-9.]+[0-9]/)||[])[0] }""")
async def main():
    os.makedirs(ROOT, exist_ok=True); put(sys.argv[1])
    srv = http.server.ThreadingHTTPServer(('localhost', 4199), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 360, 'height': 760}); errs = []
        a = await ctx.new_page(); await a.goto(U); await a.wait_for_timeout(5000); await a.get_by_text('Überspringen').click(); await a.wait_for_timeout(800)
        c = await ctx.new_page(); await c.goto(U); await c.wait_for_timeout(1500); print('Start', await version(a))
        for new in sys.argv[2:]:
            put(new); print('--- neu auf dem Server:', new)
            for i in range(1, 4):
                await a.reload(); await a.wait_for_timeout(6000)
                ban = a.get_by_test_id('update-banner'); n = await ban.count()
                print(f'Öffnen {i}:', await version(a), '| Leiste', n)
                if n:
                    await a.screenshot(path='/tmp/update.png'); await ban.get_by_role('button').click(); await a.wait_for_timeout(3000)
                    print('   nach „Jetzt laden“:', await version(a), '| Leiste', await a.get_by_test_id('update-banner').count())
        await b.close()
asyncio.run(main())
