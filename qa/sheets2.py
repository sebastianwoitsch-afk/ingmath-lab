"""Mini-Übungen mit Eingabe (alle 195 Fragen über die Oberfläche), Verweise zwischen den Karten, Seiten im Netz. 360 px, Bilder nach /tmp/sheets2."""
import asyncio, json, os, re, subprocess
from playwright.async_api import async_playwright
URL='file:///home/claude/ingmath-lab/dist-single/index.html'
OUT='/tmp/sheets2'; os.makedirs(OUT, exist_ok=True)
bad=[]
def check(ok, text, info=''):
    if not ok: bad.append(text)
    print('OK  ' if ok else 'FEHL', text, info)
WANT=json.load(open(os.path.join(os.path.dirname(__file__),'asks.json')))  # {karte: [ask, …]}, Kopie der Angaben aus den Karten
async def put(pg, latex):
    await pg.locator('math-field').last.evaluate("(e,v)=>{e.value=v; e.dispatchEvent(new Event('input'))}", latex)
    await pg.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await pg.wait_for_timeout(120)
async def width(pg, where):
    w=await pg.evaluate("[document.documentElement.scrollWidth, Math.max(...[...document.querySelectorAll('[data-testid=sheet-screen] .overflow-y-auto')].filter(e=>e.clientWidth).map(e=>e.scrollWidth-e.clientWidth))]")
    check(w[0]<=360 and w[1]<=0, f'Breite {where}', w)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome')
        for theme in ('dark','light'):
            ctx=await b.new_context(viewport={'width':360,'height':760}, has_touch=True, color_scheme=theme); pg=await ctx.new_page()
            errs=[]; pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'relative paths' not in m.text and not m.text.startswith('[    at') else None); pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_selector('[data-testid=onboarding]', timeout=30000)
            await pg.get_by_role('button', name='Überspringen').click(); await pg.wait_for_timeout(400)
            ids=list(WANT) if theme=='dark' else ['eq/quadratic','pr/logarithm']
            async def open_card(sid):
                await pg.get_by_test_id('three-dot').first.click(); await pg.wait_for_timeout(120)
                for g in await pg.locator('[data-testid^=menu-group-]').all():
                    if await pg.get_by_test_id(f'menu-sheet-{sid}').count(): break
                    await g.click(); await pg.wait_for_timeout(80)
                await pg.get_by_test_id(f'menu-sheet-{sid}').click(); await pg.wait_for_selector('[data-testid=sheet-screen]'); await pg.wait_for_timeout(350)
            for sid in ids:
                await open_card(sid); n=sid.replace('/','-')
                if theme=='dark' and sid in ('eq/quadratic','pr/powers'): await pg.screenshot(path=f'{OUT}/{n}-oben.png')
                for i,ask in enumerate(WANT[sid]):
                    q=pg.get_by_test_id(f'quiz-{i}'); await q.scroll_into_view_if_needed()
                    if ask.startswith('? '):
                        w=q.get_by_test_id('pick-wrong').first
                        if i%2==0: await w.click()
                        if sid in ('eq/absolute','eq/quadratic'): await pg.screenshot(path=f'{OUT}/{theme}-{n}-{i}-wahl.png')
                        await q.get_by_test_id('pick-right').click()
                    else:
                        if not await q.get_by_test_id('quiz-input').count(): await q.get_by_test_id('quiz-open').click(); await pg.wait_for_selector('math-field'); await pg.wait_for_timeout(200)
                        if i==0:
                            await put(pg,'12345'); check('Noch nicht' in await q.inner_text(), f'{sid}: falsche Eingabe gemeldet'); await pg.screenshot(path=f'{OUT}/{theme}-{n}-falsch.png'); await width(pg, sid)
                            vis=await q.locator('math-field').evaluate("e=>{const r=e.getBoundingClientRect(); const k=document.querySelector('button[aria-label=\"Prüfen\"]').getBoundingClientRect(); return r.top>60&&r.bottom<=k.top}"); check(vis, f'{sid}: Eingabefeld über der Tastatur sichtbar')
                        for part in re.split(r' (?=[@~])', ask)[0].split(' ; '): await put(pg, part.split(': ')[-1])
                    done=await q.get_attribute('class')
                    if 'border-ok' not in done: check(False, f'{sid} {i+1} nicht angenommen: {ask}', (await q.inner_text())[-120:])
                s=pg.get_by_test_id('quiz-summary'); check(await s.count()==1, f'{sid}: alle {len(WANT[sid])} gelöst', (await s.inner_text())[:40] if await s.count() else '')
                await s.scroll_into_view_if_needed(); await pg.screenshot(path=f'{OUT}/{theme}-{n}-fertig.png')
                check(await pg.locator('button[aria-label="Prüfen"]').count()==0, f'{sid}: Tastatur wieder weg')
                w=pg.get_by_test_id('cards-web'); await w.scroll_into_view_if_needed(); await pg.screenshot(path=f'{OUT}/{theme}-{n}-unten.png'); await width(pg, sid+' unten')
                await pg.get_by_role('button', name='Themenkarte schließen').click(); await pg.wait_for_timeout(150)
            # Verweise: hin und zurück, Stand bleibt erhalten
            await open_card('eq/exponential'); link=pg.get_by_test_id('card-link-pr/logarithm'); await link.scroll_into_view_if_needed(); await pg.screenshot(path=f'{OUT}/{theme}-link.png')
            sc="[...document.querySelectorAll('[data-testid=sheet-screen] .overflow-y-auto')].map(e=>e.scrollTop)"
            before=(await pg.evaluate(sc))[0]; await link.click(); await pg.wait_for_timeout(400); vis=pg.locator('[data-testid=sheet-screen]:visible'); check('Logarithmus' in await vis.locator('h2').inner_text(), 'Verweis im Text öffnet die Karte')
            await vis.get_by_test_id('cards-base').get_by_test_id('to-pr/powers').click(); await pg.wait_for_timeout(300); check('Potenzen' in await pg.locator('[data-testid=sheet-screen]:visible h2').inner_text(), 'Grundlage öffnet sich')
            await pg.go_back(); await pg.wait_for_timeout(300); check('Logarithmus' in await pg.locator('[data-testid=sheet-screen]:visible h2').inner_text(), 'Zurück-Geste: vorige Karte')
            await pg.go_back(); await pg.wait_for_timeout(300); after=(await pg.evaluate(sc))[0]; check(abs(after-before)<5, 'gleiche Stelle wie vorher', [before,after])
            a=pg.get_by_test_id('cards-web').locator('a').first; check(await a.get_attribute('target')=='_blank' and 'noopener' in await a.get_attribute('rel'), 'Netzseite öffnet eigenes Fenster')
            check(not errs, f'keine Fehler in der Konsole ({theme})', errs[:3]); await ctx.close()
        await b.close()
    print('ALLES OK' if not bad else f'FEHLER {bad}')
asyncio.run(main())
