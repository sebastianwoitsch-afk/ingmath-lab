"""Vektoren (360 px): jede Aufgabe ansehen und lösen, Fehlerjagd, Lab. Bilder nach /tmp/vectors.
Vorher /tmp/levels.json mit den Aufgaben des Moduls vg erzeugen (siehe levels-dump.ts.txt)."""
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/vectors'; os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        for theme in ('light', 'dark'):
            b, page = await new(p, theme)
            async def look(n, pic=True):
                r = await page.evaluate(LOOK); bad_ = r['w'] > 360 or r['over'] or r['err'] or r['raw']; check(not bad_, f'{theme} {n}', r)
                if pic or bad_: await page.screenshot(path=f"{OUT}/{theme}-{n.replace('/', '_')}.png")
            seen = set()
            for e in ALL:
                if e['mode'] != 'scratchpad': continue
                key = (e['generatorId'], e['difficulty'])
                if key in seen or (theme == 'dark' and e['generatorId'] in {k[0] for k in seen}): continue
                first = e['generatorId'] not in {k[0] for k in seen}
                seen.add(key); await show(page, e); await look(f"{key[0]}@{key[1]}", first)
                if e.get('table'):
                    await fill(page, e); check(await page.get_by_role('button', name='Weiter', exact=True).count() > 0, f'{theme} {key} gelöst'); await look(f"{key[0]}@{key[1]}-fertig", first)
            print(theme, len(seen), 'Aufgaben')
            await page.reload(); await page.wait_for_timeout(1200)
            await page.locator('nav button', has_text='Labs').click(); await page.wait_for_timeout(500)
            SET = "(e,v)=>{const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; s.call(e,v); e.dispatchEvent(new Event('input',{bubbles:true}));}"
            r = page.locator('input[type=range]')
            await page.get_by_text('Kräfte am Haken').first.click(); await page.wait_for_timeout(700); await look('haken')
            for i, v in ((0, '5'), (1, '53'), (2, '5'), (3, '53'), (4, '8')): await r.nth(i).evaluate(SET, v)
            await page.wait_for_timeout(300); await look('haken-ruhig'); check(await page.get_by_text('Gleichgewicht').count() > 0, f'{theme} Gleichgewicht')
            await page.get_by_label('Zurück').first.click(); await page.wait_for_timeout(400)
            await page.get_by_text('Gerade und Ebene im Raum').first.click(); await page.wait_for_timeout(700); await look('raum')
            for i, v in ((0, '0.5'), (1, '-0.25'), (3, '-0.5'), (4, '0.25')): await r.nth(i).evaluate(SET, v)
            await page.wait_for_timeout(300); await look('raum-senkrecht'); check(await page.get_by_text('genau senkrecht').count() > 0, f'{theme} senkrecht')
            check(not page.errs, 'keine Konsolenfehler', page.errs[:4]); await b.close()
        print('ALLES OK' if not bad else f'FEHLER: {len(bad)} {bad}')
asyncio.run(main())
