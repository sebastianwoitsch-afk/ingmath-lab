"""Matrizen (360 px): jede Aufgabe ansehen und lösen, Gauß-Blatt bedienen, Lab. Bilder nach /tmp/matrices.
Vorher /tmp/levels.json mit den Aufgaben des Moduls mx erzeugen (siehe levels-dump.ts.txt)."""
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/matrices'; os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        for theme in ('light', 'dark'):
            b, page = await new(p, theme)
            async def look(n, pic=True):
                r = await page.evaluate(LOOK); bad_ = r['w'] > 360 or r['over'] or r['err'] or r['raw']; check(not bad_, f'{theme} {n}', r)
                if pic or bad_: await page.screenshot(path=f"{OUT}/{theme}-{n.replace('/', '_')}.png")
            async def put(v):
                await page.locator('math-field').first.evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', str(v))
                await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(150)
            seen = set()
            for e in ALL:
                if e['mode'] != 'scratchpad' or os.environ.get('FAST'): continue
                key = (e['generatorId'], e['difficulty'])
                if key in seen or (theme == 'dark' and e['generatorId'] in {k[0] for k in seen}): continue
                first = e['generatorId'] not in {k[0] for k in seen}
                seen.add(key); await show(page, e); await look(f"{key[0]}@{key[1]}", first)
                if e.get('table'):
                    await fill(page, e); check(await page.get_by_role('button', name='Weiter', exact=True).count() > 0, f'{theme} {key} gelöst'); await look(f"{key[0]}@{key[1]}-fertig", first)
            print(theme, len(seen), 'Aufgaben')
            # Gauß-Blatt: falsch, richtig, tauschen, zurück, Tipp
            g = next(e for e in ALL if e['generatorId'].endswith('gauss') and e['difficulty'] == 4); m = g['table']['work']['matrix']
            await show(page, g); await page.get_by_role('button', name='Zeile II ändern').click(); await page.wait_for_timeout(150); await look('blatt-offen')
            new_ = [m[0][0] * y - m[1][0] * x for x, y in zip(m[0], m[1])]
            for v in new_[:3] + [new_[3] + 1]: await put(v)
            check(await page.get_by_text('4. Spalte stimmt es noch nicht').count() > 0, f'{theme} falsche Spalte genannt'); await look('blatt-falsch')
            await put(new_[3]); check(await page.get_by_text('stimmt.').count() > 0, f'{theme} Umformung erkannt'); await look('blatt-richtig')
            await page.get_by_role('button', name='Zeile II ändern').click(); await page.get_by_role('button', name='Mit III tauschen').click(); await page.wait_for_timeout(150)
            check('II und III tauschen' in await page.get_by_test_id('row-steps').inner_text(), f'{theme} getauscht'); await page.get_by_role('button', name='Zurück', exact=True).last.click(); await page.wait_for_timeout(100)
            check('tauschen' not in await page.get_by_test_id('row-steps').inner_text(), f'{theme} zurückgenommen')
            await page.get_by_role('button', name='Tipp: nächste Umformung').click(); await page.wait_for_timeout(200); await look('blatt-tipp')
            j = next(e for e in ALL if e['generatorId'].endswith('gauss-jordan')); await show(page, j); await page.get_by_role('button', name='Zeile I ändern').click(); await page.wait_for_timeout(150); await look('blatt-breit')
            await page.reload(); await page.wait_for_timeout(1200)
            await page.locator('nav button', has_text='Labs').click(); await page.wait_for_timeout(500)
            SET = "(e,v)=>{const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; s.call(e,v); e.dispatchEvent(new Event('input',{bubbles:true}));}"
            r = page.locator('input[type=range]')
            await page.get_by_text('Ein Quadrat mit einer Matrix verformen').first.click(); await page.wait_for_timeout(700); await look('warp')
            for name, vals, text in (('drehung', ('0', '-1', '1', '0'), 'dreht sich alles'), ('platt', ('1', '2', '0.5', '1'), 'plattgedrückt'), ('spiegel', ('2', '-2', '-2', '-2'), 'gespiegelt'), ('mal2', ('2', '0', '0', '2'), 'Jede Richtung bleibt stehen')):
                for i, v in enumerate(vals): await r.nth(i).evaluate(SET, v)
                await page.wait_for_timeout(300); await look(f'warp-{name}'); check(await page.get_by_text(text).count() > 0, f'{theme} {name}')
            check(not page.errs, 'keine Konsolenfehler', page.errs[:4]); await b.close()
        print('ALLES OK' if not bad else f'FEHLER: {len(bad)} {bad}')
asyncio.run(main())
