"""Denkfehler bei Gleichungen und Funktionen (360 px): neue Auswahltypen und Rückmeldungen im Schmierblatt. Vorher qa/equations-dump.ts.txt als src/zz.dump.test.ts. Bilder nach /tmp/equations."""
import re as _re, math
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/equations'; os.makedirs(OUT, exist_ok=True); B = json.load(open('/tmp/equations.json'))
async def main():
    async with async_playwright() as p:
        b, page = await new(p, 'light')
        async def look(name):
            r = await page.evaluate(LOOK); check(r['w'] <= 360 and not r['over'] and not r['err'] and not r['raw'], name, r); await page.screenshot(path=f'{OUT}/{name}.png', full_page=True)
        async def put(v):
            await page.locator('math-field').first.evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', v)
            await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(600); return await page.inner_text('body')
        await show(page, B['pure']); a, c = _re.match(r'(\d+)x\^\{2\}-(\d+)=0', B['pure']['start']['latex']).groups()
        await put(f'{a}x^2={c}'); w = math.sqrt(int(c)); t = await put(f'{a}x={int(w)}' if w % 1 == 0 else f'{a}x=\\sqrt{{{c}}}'); check('Beim Wurzelziehen' in t, 'Vorzahlschoner wird benannt', B['pure']['start']['latex']); await look('vorzahl')
        await show(page, B['quad']); L = B['quad']['start']['latex'].replace('{', '').replace('}', '')
        m = _re.match(r'x\^2([+-]\d*)x([+-]\d+)\\(ge|le)', L); q1 = m[1]; P = float(q1 + '1' if q1 in '+-' else q1); Q = float(m[2]); s = math.sqrt(P * P / 4 - Q); lo, hi = [int(round(-P / 2 + k * s)) for k in (-1, 1)]
        t = await put(f'x\\le {lo}\\lor x\\ge {hi}' if m[3] == 'le' else f'{lo}\\le x\\le {hi}'); check('Innen und außen' in t, 'Außenseiter wird benannt'); await look('aussen')
        for name, e in B['choices']:
            await show(page, e); await look(name + '-a'); k = next(j for j, o in enumerate(e['choice']['options']) if o.get('bug'))
            await page.locator('main button, button').filter(has=page.locator('.katex, .ML__latex, .math-static')).nth(k).click() if not e['choice']['options'][k]['text'].startswith('um') else await page.get_by_text(e['choice']['options'][k]['text'], exact=True).first.click()
            await page.wait_for_timeout(300); await look(name)
        check(not page.errs, 'keine Konsolenfehler', page.errs[:3]); await b.close(); print('ALLES OK' if not bad else f'FEHLER: {len(bad)}')
asyncio.run(main())
