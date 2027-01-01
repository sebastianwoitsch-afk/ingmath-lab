"""Alle Themenkarten öffnen, jeden Abschnitt und jedes Beispiel aufklappen, Breite, Formelfehler und Konsole prüfen."""
import asyncio, os
from playwright.async_api import async_playwright
URL='file:///home/claude/ingmath-lab/dist-single/index.html'
OUT='/tmp/sheets'; os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome')
        pg=await b.new_page(viewport={'width':360,'height':740})
        errs=[]; pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'relative paths' not in m.text and not m.text.startswith('[    at') else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('[data-testid=onboarding]', timeout=30000)
        await pg.get_by_role('button', name='Überspringen').click(); await pg.wait_for_timeout(400)
        await pg.get_by_test_id('three-dot').first.click(); await pg.wait_for_timeout(200)
        groups=[await x.get_attribute('data-testid') for x in await pg.locator('[data-testid^=menu-group-]').all()]; ids=[]
        for g in groups:
            await pg.get_by_test_id(g).click(); ids+=[(g,(await x.get_attribute('data-testid'))[11:]) for x in await pg.locator('[data-testid^=menu-sheet-]').all()]
        await pg.screenshot(path=f'{OUT}/menu.png'); await pg.get_by_role('button', name='Menü schließen').click(position={'x':10,'y':700})
        ids=[x for x in ids if os.environ.get('ONLY','') in x[1]]  # ONLY=vg/ prüft nur einen Bereich
        for g,sid in ids:
            await pg.get_by_test_id('three-dot').first.click(); await pg.get_by_test_id(g).click(); await pg.get_by_test_id(f'menu-sheet-{sid}').click()
            await pg.wait_for_selector('[data-testid=sheet-screen]'); await pg.wait_for_timeout(700)
            n=sid.replace('/','-')
            await pg.evaluate("document.querySelectorAll('[data-testid=sheet-life]').forEach(d=>d.open=true)")
            await pg.wait_for_timeout(300)
            fb=pg.locator('[data-testid=sheet-faded] > button'); clicks=0
            while await fb.count() and clicks<20: await fb.first.click(); clicks+=1
            r=await pg.evaluate("""()=>{const s=document.querySelector('[data-testid=sheet-screen] .overflow-y-auto');
              const wide=[...s.querySelectorAll('p,li,h4,button,summary,div')].filter(e=>{const o=getComputedStyle(e).overflowX; return e.clientWidth>0&&o==='visible'&&e.getBoundingClientRect().right>361&&!e.closest('.overflow-x-auto')}).slice(0,4).map(e=>e.className+' | '+e.textContent.slice(0,70));
              const clip=[...s.querySelectorAll('.math-static')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+3).map(e=>(e.scrollWidth-e.clientWidth)+'px '+e.dataset.latex.slice(0,90));
              const tab=[...s.querySelectorAll('table')].filter(t=>t.getBoundingClientRect().right>t.parentElement.getBoundingClientRect().right+2).map(t=>t.textContent.slice(0,50));
              const hash=(s.textContent.match(/# ?-?\\d/g)||[]).length;
              return {tab,clip, hash, sw:document.documentElement.scrollWidth, scroll:s.scrollWidth-s.clientWidth, h:s.scrollHeight, life:s.querySelectorAll('[data-testid=sheet-life]').length, mathErr:s.querySelectorAll('.ML__error').length, raw:(s.textContent.match(/\\\\\\(|\\*\\*/g)||[]).length, wide}}""")
            print(sid, r, 'aufgedeckt', clicks)
            # Vollbild der ganzen Karte
            h=min(r['h']+80,30000); await pg.set_viewport_size({'width':360,'height':h}); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'{OUT}/{n}.png'); await pg.set_viewport_size({'width':360,'height':740})
            await pg.get_by_role('button', name='Themenkarte schließen').click(); await pg.wait_for_timeout(300)
        print('Fehler', errs); await b.close()
asyncio.run(main())
