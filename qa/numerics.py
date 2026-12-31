"""Numerik (360 px): jede Aufgabe ansehen und lösen, Fehlerjagd, Lab. Bilder nach /tmp/numerics.
Vorher /tmp/levels.json mit den Aufgaben des Moduls nu erzeugen (siehe levels-dump.ts.txt)."""
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/numerics'; os.makedirs(OUT, exist_ok=True)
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
            await page.get_by_text('Die beste Gerade').first.click(); await page.wait_for_timeout(700); await look('labor')
            r = page.locator('input[type=range]')
            for i, v in ((0, '0.8'), (1, '1.5')): await r.nth(i).evaluate("(e,v)=>{const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; s.call(e,v); e.dispatchEvent(new Event('input',{bubbles:true}));}", v)
            await page.wait_for_timeout(300); await look('labor-beste')
            check(not page.errs, 'keine Konsolenfehler', page.errs[:4]); await b.close()
        print('ALLES OK' if not bad else f'FEHLER: {len(bad)} {bad}')
asyncio.run(main())
