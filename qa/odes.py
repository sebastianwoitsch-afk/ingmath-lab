"""Differenzialgleichungen (360 px): eigene Lösungswege Zeile für Zeile eintippen, falsche Zeilen, Probe, Hinweis, Lab. Bilder nach /tmp/odes.
Vorher /tmp/levels.json mit den Aufgaben des Moduls dg erzeugen (siehe levels-dump.ts.txt)."""
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/odes'; os.makedirs(OUT, exist_ok=True)
async def typ(page, latex):
    await page.locator('math-field').first.evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', latex)
    await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(350)
async def main():
    async with async_playwright() as p:
        for theme in ('light', 'dark'):
            b, page = await new(p, theme)
            pick = lambda g, d, m='scratchpad': next(e for e in ALL if e['generatorId'] == g and e['difficulty'] == d and e['mode'] == m)
            async def look(n): r = await page.evaluate(LOOK); check(r['w'] <= 360 and not r['over'] and not r['err'] and not r['raw'], f'{theme} {n}', r); await page.screenshot(path=f'{OUT}/{theme}-{n}.png')
            for g, d in (('dg.separate-lines', 1), ('dg.initial-lines', 4), ('dg.variation-lines', 1), ('dg.ansatz-lines', 2), ('dg.homogeneous-lines', 5)):
                e = pick(g, d); await show(page, e); await look(f'{g}-1-start')
                if g == 'dg.separate-lines': await typ(page, 'y=C'); await look(f'{g}-2-falsch')
                if g == 'dg.variation-lines': await typ(page, "C'(x)=x"); await look(f'{g}-2-falsch')
                if g == 'dg.initial-lines': await page.get_by_role('button', name='Hinweis').first.click(); await page.wait_for_timeout(300); await look(f'{g}-2-hinweis')
                for s in e['reference']:
                    await typ(page, s['term']['latex'])
                    if s is e['reference'][0] and g == 'dg.separate-lines' and await page.get_by_test_id('probe-button').count(): await page.get_by_test_id('probe-button').click(); await page.wait_for_timeout(250); await look(f'{g}-3-probe')
                done = await page.get_by_role('button', name='Weiter', exact=True).count(); check(done > 0, f'{theme} {g} gelöst', e['start']['latex']); await look(f'{g}-4-fertig')
            for m in ('bug-hunt', 'gap-fill', 'blitz'):
                await show(page, pick('dg.separate-lines', 3, m)); await look(f'modus-{m}')
            check(not page.errs, 'keine Konsolenfehler', page.errs[:4]); await b.close()
        print('ALLES OK' if not bad else f'FEHLER: {len(bad)} {bad}')
asyncio.run(main())
