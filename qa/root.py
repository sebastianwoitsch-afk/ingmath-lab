"""Echte Berührungen: n-te Wurzel bei 1000 = x³ eintippen (langes Drücken und eigene Taste), Tipps, Reihenfolge beim schnellen Tippen.
Vorher qa/root-dump.ts.txt als src/zz.dump.test.ts laufen lassen (schreibt /tmp/root.json). Bilder nach /tmp/root."""
import re as _re
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/root'; os.makedirs(OUT, exist_ok=True); ROOT, PLAIN = json.load(open('/tmp/root.json'))
async def main():
    async with async_playwright() as p:
        b, page = await new(p, 'dark'); cdp = await page.context.new_cdp_session(page)
        async def ev(kind, pts): await cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': pts})
        async def pos(label):
            r = await page.locator(f'button[aria-label="{label}"]').last.bounding_box(); return {'x': r['x'] + r['width'] / 2, 'y': r['y'] + r['height'] / 2}
        async def tap(label, hold=50):
            q = await pos(label); await ev('touchStart', [q]); await page.wait_for_timeout(hold); await ev('touchEnd', []); await page.wait_for_timeout(60)
        async def value(): return await page.locator('math-field').last.evaluate('f => f.value')
        async def clear(): await page.locator('math-field').last.evaluate('f => { f.value = ""; f.dispatchEvent(new Event("input", { bubbles: true })); }')
        await show(page, ROOT)
        # Schritt 1 und 2: Bedeutung von x, Ansatz mit x rechts
        await page.get_by_text('die Kantenlänge des Tanks in dm').first.click(); await page.wait_for_timeout(300)
        await page.locator('[data-swipe=next]').click(); await page.wait_for_timeout(500)
        for k in ('1', '0', '0', '0', 'gleich', 'Variable x'): await tap(k)
        await tap('Quadrat', 600); await tap('3'); print('Ansatz', await value()); check('x^3' in (await value()).replace('{', '').replace('}', ''), 'x² lang gedrückt gibt xⁿ')
        await tap('Prüfen'); await page.wait_for_timeout(500)
        for t in range(1, 4):
            await tap('Hinweis'); await page.wait_for_timeout(300); body = await page.inner_text('body')
            check(f'Stufe {t} von 3' in body, f'Tipp Stufe {t}', _re.sub(r'\s+', ' ', body[body.index('Hinweis Stufe'):][:120]))
        await page.screenshot(path=f'{OUT}/tipp.png')
        # Weg 1: √ lange drücken
        await clear()
        for k in ('Variable x', 'gleich'): await tap(k)
        await tap('Wurzel', 600); await tap('3'); await tap('Cursor rechts')
        for k in '1000': await tap(k)
        v = await value(); check(v.replace('{', '').replace('}', '').replace(' ', '') == 'x=\\sqrt[3]1000', '√ lang gedrückt: dritte Wurzel', v)
        await page.screenshot(path=f'{OUT}/lang.png')
        # Weg 2: eigene Taste auf der Seite ⁿ√ ln
        await clear()
        for k in ('Variable x', 'gleich'): await tap(k)
        r = await page.locator('[data-keypad] button', has_text='ⁿ√ ln').first.bounding_box(); await ev('touchStart', [{'x': r['x'] + 15, 'y': r['y'] + 15}]); await ev('touchEnd', []); await page.wait_for_timeout(200)
        await page.screenshot(path=f'{OUT}/seite.png')
        await tap('n-te Wurzel'); await tap('3'); await tap('Cursor rechts')
        for k in '1000': await tap(k)
        v = await value(); check(v.replace('{', '').replace('}', '').replace(' ', '') == 'x=\\sqrt[3]1000', 'eigene Taste: dritte Wurzel', v)
        await tap('Prüfen'); await page.wait_for_timeout(700); body = await page.inner_text('body')
        check('Fertig gerechnet' in body, 'Zeile angenommen, weiter zur Antwort', _re.sub(r'\s+', ' ', body[:260])); await page.screenshot(path=f'{OUT}/fertig.png')
        # kurzes Tippen bleibt √ und 0, schnelles Tippen mit zwei Daumen behält die Reihenfolge
        await show(page, PLAIN); await clear()
        await tap('Wurzel'); v = await value(); check('sqrt[' not in v and 'sqrt' in v, 'kurz getippt bleibt √', v); await clear()
        await tap('1'); await tap('0', 600); await tap('5'); v = await value(); check('1{,}5' in v, '0 lang gedrückt gibt Komma', v); await clear()
        a, c = await pos('0'), await pos('7'); await tap('2')
        await ev('touchStart', [{**a, 'id': 1}]); await page.wait_for_timeout(60); await ev('touchStart', [{**a, 'id': 1}, {**c, 'id': 2}]); await page.wait_for_timeout(30); await ev('touchEnd', [{**c, 'id': 2}]); await ev('touchEnd', []); await page.wait_for_timeout(500)
        v = await value(); check(v == '207', 'zwei Daumen: Reihenfolge bleibt', v)
        check(not page.errs, 'keine Konsolenfehler', page.errs[:3]); await b.close(); print('ALLES OK' if not bad else f'FEHLER: {len(bad)}')
asyncio.run(main())
