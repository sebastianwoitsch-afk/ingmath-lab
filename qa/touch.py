"""Echte Berührungen (CDP): Der Finger auf „Prüfen“ darf nichts auslösen, was erst danach unter ihm erscheint.
Aufgaben aus /tmp/levels.json (qa/touch-dump.ts.txt als src/zz.dump.test.ts laufen lassen)."""
import re as _re
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/touch'; os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b, page = await new(p, 'light'); cdp = await page.context.new_cdp_session(page)
        await page.add_init_script("Math.random = () => 0.05")  # die Warum-Frage kommt immer
        async def tap(x, y, hold):
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]}); await page.wait_for_timeout(hold)
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        async def center(loc):
            r = await loc.bounding_box(); return r['x'] + r['width'] / 2, r['y'] + r['height'] / 2
        asked = ghost = 0
        for hold in (60, 130, 260, 450):
            for e in ALL:
                await show(page, e)
                await page.locator('math-field').first.evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', e['reference'][-1]['term']['latex'])
                x, y = await center(page.locator('button[aria-label="Prüfen"]').last)
                await tap(x, y, hold); await page.wait_for_timeout(700)
                if not await page.get_by_text('Warum durftest du das?').count(): continue
                asked += 1; picked = await page.get_by_text(_re.compile('^(Genau|Nicht ganz)\\.$')).count()
                moved = not await page.get_by_text('Warum durftest du das?').count() or not await page.locator('button[aria-label="Sitzung beenden"]').count()
                if picked or moved: ghost += 1; await page.screenshot(path=f'{OUT}/ghost-{hold}-{ghost}.png')
                else:
                    # eine bewusste Berührung danach muss weiter zählen
                    ox, oy = await center(page.locator('button', has=page.locator('span.w-8')).first); await tap(ox, oy, 60); await page.wait_for_timeout(250)
                    check(await page.get_by_text(_re.compile('^(Genau|Nicht ganz)\\.$')).count() == 1, f'bewusst getippt zählt ({hold} ms)', e['generatorId']) if hold in (60,) else None
        check(asked >= 15, 'Warum-Frage erschien', asked); check(ghost == 0, 'keine Antwort versehentlich ausgelöst', f'{ghost} von {asked}')
        check(not page.errs, 'keine Konsolenfehler', page.errs[:3]); await b.close(); print('ALLES OK' if not bad else f'FEHLER: {len(bad)}')
asyncio.run(main())
