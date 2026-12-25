"""Denkfehler der Grundlagen (360 px): Rückmeldung, Tafeln in Aufgaben und unter Wissen, Auswahltypen. Vorher qa/basics-dump.ts.txt als src/zz.dump.test.ts. Bilder nach /tmp/basics."""
import re as _re
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/basics'; os.makedirs(OUT, exist_ok=True); B = json.load(open('/tmp/basics.json'))
async def main():
    async with async_playwright() as p:
        b, page = await new(p, 'dark')
        async def look(name):
            r = await page.evaluate(LOOK); check(r['w'] <= 360 and not r['over'] and not r['err'] and not r['raw'], name, r); await page.screenshot(path=f'{OUT}/{name}.png')
        async def put(v):
            await page.locator('math-field').first.evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', v)
            await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(500)
        await show(page, B['add']); fs = _re.findall(r'\\frac\{(\d+)\}\{(\d+)\}', B['add']['start']['latex']); print(B['add']['start']['latex'])
        import math; L = math.lcm(*[int(d) for _, d in fs]); wrong = _re.sub(r'\\frac\{(\d+)\}\{\d+\}', lambda m: f'\\frac{{{m[1]}}}{{{L}}}', B['add']['start']['latex'])
        await put(wrong); t = await page.inner_text('body'); check('Nur den Nenner erweitert' in t or 'Pizza' in t, 'Zählervergesser wird benannt', wrong); await look('zaehler')
        await show(page, B['unit']); print(B['unit']['instruction']); h = float(_re.search(r'(\d+)\{,\}(\d+)', B['unit']['instruction'])[0].replace('{,}', '.')); await put(str(int(h) * 60 + 50))
        t = await page.inner_text('body'); check('Hinter dem Komma' in t, 'Minutendezimaler wird erklärt'); await look('minuten')
        for key, name in (('unit', 'Vorsätze und Einheiten'), ('primes', 'Primzahlen und Teilbarkeit'), ('squares', 'Quadrat- und Kubikzahlen')):
            await show(page, B[key]); await page.get_by_role('button', name=name).click(); await page.wait_for_timeout(250); await look('tafel-' + key)
        await page.get_by_role('button', name='7 hoch 2 ist 49').click(); await page.wait_for_timeout(200); check('49' in await page.locator('math-field').first.evaluate('f => f.value'), 'Wert aus der Tafel übernommen')
        for i, e in enumerate(B['choices']):
            await show(page, e); k = next(j for j, o in enumerate(e['choice']['options']) if o.get('bug') or not o['correct'])
            await page.locator('button', has=page.locator('.katex, .ML__latex, .math-static')).nth(k).click(); await page.wait_for_timeout(350); await look(f'wahl-{i}')
        check(not page.errs, 'keine Konsolenfehler', page.errs[:3]); await b.close(); print('ALLES OK' if not bad else f'FEHLER: {len(bad)}')
asyncio.run(main())
