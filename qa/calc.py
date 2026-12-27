"""Rechner (Nachbau fx-87DE X) auf 360 px: echte Tastenfolgen drücken, Anzeige vergleichen, Bilder nach /tmp/calc."""
import asyncio, os
_c = open('/home/claude/ingmath-lab/qa/city.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/calc'; os.makedirs(OUT, exist_ok=True)
bad = []
def check(ok, what, got=''):
    print('OK  ' if ok else 'FEHLER', what, got)
    if not ok: bad.append(what)
KEYS = {'S': '[aria-label=SHIFT]', 'A': '[aria-label=ALPHA]', '<': '[aria-label="Pfeil links"]', '>': '[aria-label="Pfeil rechts"]', '^': '[aria-label="Pfeil hoch"]', 'v': '[aria-label="Pfeil runter"]', 'X': '[aria-label="Variable x"]', 'CALC': '[aria-label=CALC]', 'OPTN': '[aria-label=OPTN]', 'MENU': '[aria-label=MENU],[aria-label=SETUP]'}
CASES = [
    ('Bruch und S⇔D', 'frac 1 v 3 > add frac 1 v 6 eq', '\\frac{1}{2}'), ('', 'sd', '0{,}5'), ('weiter mit Ans', 'mul 4 eq', '2'),
    ('Zahl wird Zähler', 'ac 7 frac 2 eq', '\\frac{7}{2}'), ('gemischt', 'S sd', '3\\,\\frac{1}{2}'),
    ('Wurzel', 'ac sqrt 7 2 eq', '6\\sqrt{2}'), ('≈', 'ac sqrt 2 S eq', '1{,}414213562'),
    ('sin 30°', 'ac sin 3 0 rp eq', '\\frac{1}{2}'), ('sin⁻¹', 'ac S sin 0 dot 5 rp eq', '30'),
    ('Hochzahl', 'ac 2 pow 1 0 > sub 2 4 eq', '1000'), ('x² nach Klammer', 'ac lp 2 add 3 rp sq eq', '25'),
    ('Rangfolge', 'ac 6 div 2 lp 1 add 2 rp eq', '1'), ('×10ˣ', 'ac 1 div 2 exp 3 eq', '\\frac{1}{2000}'),
    ('×10ˣ hoch', 'ac 1 dot 5 exp neg 3 S eq', '1{,}5\\times10^{-3}'),
    ('nCr', 'ac 5 S div 2 eq', '10'), ('Fakultät', 'ac 5 S inv eq', '120'), ('FACT', 'ac 1 0 1 4 eq S dms', '2\\times 3\\times 13^{2}'),
    ('STO', 'ac 5 sto neg', '5'), ('Speicher holen', 'ac 2 A neg eq', '10'), ('log Basis', 'ac logb 2 > 8 eq', '3'), ('10ˣ', 'ac S logb 3 eq', '1000'), ('log', 'ac S neg 1 0 0 rp eq', '2'),
    ('π', 'ac 2 S exp eq', '2\\pi'), ('Prozent', 'ac 2 0 S ans mul 5 0 eq', '10'), ('ENG', 'ac 1 2 3 4 5 eq eng', '12{,}345\\times10^{3}'),
    ('Grad Minuten', 'ac 2 dot 5 eq dms', "2^{\\circ}30'0''"), ('M+', 'ac 4 mplus ac 3 mplus ac A mplus eq', '7'),
    ('dritte Wurzel', 'ac S sqrt 2 7 eq', '3'), ('n-te Wurzel', 'ac S pow 4 > 8 1 eq', '3'), ('Betrag', 'ac S lp neg 3 > eq', '3'), ('e hoch', 'ac S ln 0 eq', '1'), ('x⁻¹', 'ac 4 inv eq', '\\frac{1}{4}'),
    ('Ans und Zahl', 'ac 6 eq ac ans 2 eq', '12'), ('nPr', 'ac 5 S mul 2 add 1 eq', '21'), ('log ohne Basis', 'ac logb > 1 0 0 eq', '2'), ('nach Bruch weiter', 'ac 4 inv eq', '\\frac{1}{4}'),
    ('Verlauf', 'ac ^ eq', '\\frac{1}{4}'),
]
async def main():
    async with async_playwright() as p:
        for theme in ('light', 'dark'):
            b, page = await new(p, theme)
            await page.get_by_test_id('three-dot').first.click(); await page.get_by_test_id('menu-calculator').click(); await page.wait_for_timeout(600)
            async def seq(s):
                for k in s.split():
                    sel = KEYS.get(k) or f'[data-calc-key="{k}"]'
                    await page.locator(sel).first.dispatch_event('pointerdown'); await page.wait_for_timeout(12)
                await page.wait_for_timeout(60)
            async def shown(): return await page.evaluate("""() => { const r = document.querySelector('[data-testid=calc-result]'); return (r.querySelector('[data-latex]')?.dataset.latex) ?? r.innerText }""")
            field = lambda: page.locator('[data-testid=calculator] math-field').evaluate('f => f.value')
            await page.screenshot(path=f'{OUT}/{theme}-0.png')
            r = await page.evaluate("() => { const c = document.querySelector('[data-testid=calculator]'); const k=[...c.querySelectorAll('button')].map(b=>b.getBoundingClientRect()); return {w: document.documentElement.scrollWidth, bottom: Math.max(...k.map(q=>q.bottom)), h: innerHeight, right: Math.max(...k.map(q=>q.right))} }"); check(r['w'] <= 360 and r['bottom'] <= r['h'] and r['right'] <= 360, f'{theme} passt aufs Handy', r)
            for name, s, want in CASES:
                await seq(s); got = await shown(); check(got == want, f'{theme} {name or s}', '' if got == want else (got, want, await field()))
                if name in ('Rangfolge', 'Bruch und S⇔D'): await page.screenshot(path=f'{OUT}/{theme}-{name[:5]}.png')
            await seq('ac sqrt A neg sq sub 4 A dms eq'); await page.screenshot(path=f'{OUT}/{theme}-1.png')
            # CALC: Formel mit Werten füllen
            await seq('ac 2 X sq add A neg CALC'); await page.screenshot(path=f'{OUT}/{theme}-calc.png'); await seq('1 eq 3 eq'); got = await shown(); check(got == '19', 'CALC', got)
            await seq('ac 1 div 0 eq'); got = await shown(); check('Math ERROR' in got, 'Math ERROR'); await page.screenshot(path=f'{OUT}/{theme}-err.png'); await seq('< del 2 eq'); got = await shown(); check(got == '\\frac{1}{2}', 'nach Fehler ändern', (got, await field()))
            await seq('ac S MENU'); await page.screenshot(path=f'{OUT}/{theme}-setup.png'); await seq('2 2'); check(await page.get_by_test_id('calc-unit').inner_text() == 'R', 'Bogenmaß'); await seq('ac cos S exp rp eq'); got = await shown(); check(got == '-1', 'cos π', (got, await field()))
            await seq('MENU'); await page.screenshot(path=f'{OUT}/{theme}-menu.png'); await seq('ac S sto'); await page.screenshot(path=f'{OUT}/{theme}-recall.png'); await seq('ac S'); await page.screenshot(path=f'{OUT}/{theme}-shift.png'); await seq('S A'); await page.screenshot(path=f'{OUT}/{theme}-alpha.png'); await seq('A S 9 1')
            check(await page.get_by_test_id('calc-unit').inner_text() == 'D', 'zurückgesetzt')
            await page.get_by_label('Rechner schließen').click(); await page.wait_for_timeout(200); check(await page.get_by_test_id('calculator').count() == 0, 'geschlossen')
            check(not page.errs, 'keine Konsolenfehler', page.errs[:3]); await b.close()
    print('ALLES OK' if not bad else f'{len(bad)} FEHLER: {bad}')
asyncio.run(main())
