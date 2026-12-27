"""Lieferung 1b (360 px): Rückwärtsaufgaben, Auswahl und Rechenwege aller Typen anzeigen, Rückwärtsaufgaben eintippen und abschließen.
Vorher qa/levels-dump.ts.txt als src/zz.dump.test.ts laufen lassen (schreibt /tmp/levels.json). Bilder nach /tmp/levels."""
import asyncio, json, os, sys
_c = open('/home/claude/ingmath-lab/qa/city.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/levels'; os.makedirs(OUT, exist_ok=True)
ALL = json.load(open('/tmp/levels.json'))
# Breite, Formelfehler, nackte Formeln im Text
LOOK = r'''() => { const w = document.documentElement.scrollWidth; const main = document.querySelector('main') || document.body;
  const over = [...main.querySelectorAll('p, li, button, td, th, h2, h3, div')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1 && !e.closest('.overflow-x-auto, [class*=overflow-x], .ML__latex, math-field, .katex, [class*=scroll]'); }).length;
  const text = main.innerText; return { w, over, err: document.querySelectorAll('.katex-error, .ML__error').length, raw: (text.match(/\\[a-zA-Z]+|\{,\}/g) || []).slice(0, 3) }; }'''
async def show(page, e):
    item = {'skillId': e['skills'][0], 'generatorId': e['generatorId'], 'mode': e['mode'], 'difficulty': e['difficulty'], 'reason': 'practice'}
    await page.evaluate("""([e, item]) => { localStorage.setItem('ingmath.session.v1', JSON.stringify({ v: 1, savedAt: Date.now(), items: [item, item], index: 0, results: [], exercise: e })); localStorage.removeItem('ingmath.draft.v1'); localStorage.removeItem('ingmath.guide.v1'); }""", [e, item])
    await page.reload(); await page.wait_for_timeout(650)
    await page.get_by_role('button', name='Fortsetzen').first.click(); await page.wait_for_timeout(450)
    b = page.get_by_role('button', name='Kenne ich schon – zur Aufgabe')
    if await b.count(): await b.click(); await page.wait_for_timeout(250)
async def fill(page, e):
    for row in e['table']['cells']:
        for c in row:
            if 'answerLatex' not in c or c.get('infinite'): continue
            await page.locator('math-field').first.evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', c['answerLatex'])
            await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(180)
async def main():
    async with async_playwright() as p:
        theme = sys.argv[1] if len(sys.argv) > 1 else 'light'; step = int(sys.argv[2]) if len(sys.argv) > 2 else 1; off = int(sys.argv[3]) if len(sys.argv) > 3 else 0
        b, page = await new(p, theme); n = 0
        for e in ALL[off::step]:
            name = f"{e['generatorId']}@{e['difficulty']}"
            try:
                await show(page, e); r = await page.evaluate(LOOK)
                if r['w'] > 361 or r['over'] or r['err'] or r['raw']: check(False, name + ' Anzeige', r); await page.screenshot(path=f"{OUT}/x_{name.replace('/', '_')}.png")
                t = e.get('table') or {}
                if t.get('solution') and not e.get('guide'):
                    await fill(page, e); r = await page.evaluate(LOOK)
                    done = await page.get_by_role('button', name='Weiter', exact=True).count()
                    if not done or r['w'] > 361 or r['over'] or r['err'] or r['raw']: check(False, name + ' Abschluss', [done, r]); await page.screenshot(path=f"{OUT}/y_{name.replace('/', '_')}.png", full_page=True)
                    elif n % 12 == 0: await page.screenshot(path=f"{OUT}/{theme}_{name.replace('/', '_')}.png", full_page=True)
                n += 1
            except Exception as x: check(False, name, str(x)[:150])
        check(not page.errs, 'keine Konsolenfehler', page.errs[:4]); print(n, 'Aufgaben'); await b.close()
        print('ALLES OK' if not bad else f'FEHLER: {len(bad)}')
asyncio.run(main())
