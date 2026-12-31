"""Komplexe Zahlen (360 px): Lösungswege Zeile für Zeile, falsche Zeilen, Probe, Schmierblatt, jede Werte- und Auswahlaufgabe, Lab, Karten. Bilder nach /tmp/complex.
Vorher /tmp/levels.json mit den Aufgaben des Moduls cx erzeugen (siehe levels-dump.ts.txt)."""
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/complex'; os.makedirs(OUT, exist_ok=True)
async def typ(page, latex):
    await page.locator('math-field').first.evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', latex)
    await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(350)
async def main():
    async with async_playwright() as p:
        for theme in ('light', 'dark'):
            b, page = await new(p, theme)
            pick = lambda g, d, m='scratchpad': next(e for e in ALL if e['generatorId'] == g and e['difficulty'] == d and e['mode'] == m)
            async def look(n, pic=True):
                r = await page.evaluate(LOOK); check(r['w'] <= 360 and not r['over'] and not r['err'] and not r['raw'], f'{theme} {n}', r)
                if pic or r['w'] > 360 or r['over'] or r['err'] or r['raw']: await page.screenshot(path=f"{OUT}/{theme}-{n.replace('/', '_')}.png")
            for g, d, wrong in (('cx.arith-lines', 1, 'i'), ('cx.arith-lines', 5, None), ('cx.divide-lines', 4, None), ('cx.quadratic-lines', 2, 'z=3'), ('cx.quadratic-lines', 5, None)):
                e = pick(g, d); await show(page, e); await look(f'{g}@{d}-1-start')
                if wrong: await typ(page, wrong); await look(f'{g}@{d}-2-falsch')
                for s in e['reference']:
                    await typ(page, s['term']['latex'])
                    if s is e['reference'][0] and d in (1, 2) and await page.get_by_test_id('probe-button').count(): await page.get_by_test_id('probe-button').click(); await page.wait_for_timeout(250); await look(f'{g}@{d}-3-probe')
                done = await page.get_by_role('button', name='Weiter', exact=True).count(); check(done > 0, f'{theme} {g} gelöst', e['start']['latex']); await look(f'{g}@{d}-4-fertig')
            for m in ('bug-hunt', 'gap-fill', 'blitz'):
                for g in ('cx.divide-lines', 'cx.quadratic-lines'): await show(page, pick(g, 3, m)); await look(f'modus-{m}-{g}')
            seen = set()
            for e in ALL:
                if e['mode'] != 'scratchpad' or e.get('reference'): continue
                key = (e['generatorId'], e['difficulty'])
                if key in seen or (theme == 'dark' and e['generatorId'] in {k[0] for k in seen}): continue
                seen.add(key); await show(page, e); first = e['difficulty'] == next(x['difficulty'] for x in ALL if x['generatorId'] == e['generatorId']); await look(f"{key[0]}@{key[1]}", first)
                if e.get('table'):
                    await fill(page, e); check(await page.get_by_role('button', name='Weiter', exact=True).count() > 0, f'{theme} {key} gelöst'); await look(f"{key[0]}@{key[1]}-fertig", first)
            print(theme, len(seen), 'Werte- und Auswahlaufgaben')
            check(not page.errs, 'keine Konsolenfehler', page.errs[:4]); await b.close()
        print('ALLES OK' if not bad else f'FEHLER: {len(bad)} {bad}')
asyncio.run(main())
