"""Lieferung 2b (360 px): jede geführte Aufgabe (Sachaufgabe, Verfahrenswahl) ganz durchspielen. Aufgaben aus /tmp/levels.json
(vorher qa/guided-dump.ts.txt als src/zz.dump.test.ts laufen lassen). Bilder nach /tmp/guided. Aufruf: guided.py <theme> <schritt> <versatz>"""
import re as _re
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/guided'; os.makedirs(OUT, exist_ok=True)
async def put(page, v):
    await page.locator('math-field').first.evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', v)
    await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(260)
async def pick(page, task, right=True):
    i = next(i for i, o in enumerate(task['options']) if bool(o['correct']) == right and (right or not o.get('longer')))
    await page.locator('[data-testid=choice-step] [role=listitem]').nth(i).click(); await page.wait_for_timeout(420)
async def main():
    async with async_playwright() as p:
        theme = sys.argv[1]; step = int(sys.argv[2]); off = int(sys.argv[3])
        b, page = await new(p, theme); n = 0; shot = set()
        for e in [x for x in ALL if x.get('guide')][off::step]:
            g = e['guide']; name = f"{e['generatorId']}@{e['difficulty']}"
            async def look(at):
                r = await page.evaluate(LOOK)
                if r['w'] > 361 or r['over'] or r['err'] or r['raw']: check(False, f'{name} {at}', r); await page.screenshot(path=f"{OUT}/x_{name}_{at}.png")
                key = (e['generatorId'], at)
                if key not in shot: shot.add(key); await page.screenshot(path=f"{OUT}/{theme}_{e['generatorId']}_{at}.png")
            try:
                await show(page, e)
                await pick(page, g['before'], False); await look('1falsch')
                long = [i for i, o in enumerate(g['before']['options']) if o.get('longer')]
                if long and n % 2: await page.locator('[data-testid=choice-step] [role=listitem]').nth(long[0]).click(); await page.wait_for_timeout(420); await look('1laenger')
                else: await pick(page, g['before']); await look('1richtig')
                await page.locator('[data-swipe=next]').click(); await page.wait_for_timeout(200)
                if g.get('setup'):
                    await put(page, g['setup']['mistakes'][0]['equation']['latex']); await look('2falsch')
                    parts = e['start']['latex'].split('\\land ')
                    await put(page, parts[0]);
                    if len(parts) > 1: await look('2halb'); await put(page, parts[1])
                    if await page.get_by_test_id('setup-step').count(): check(False, name + ' Ansatz nicht angenommen', e['start']['latex']); continue
                await look('3rechnen')
                if e.get('table'): await fill(page, e)
                elif g.get('after'): await put(page, e['reference'][-1]['term']['latex'])
                else: await page.get_by_role('button', name='Lösung zeigen').click(); await page.wait_for_timeout(200)
                await look('3fertig')
                await page.locator('[data-swipe=next]').click(); await page.wait_for_timeout(250)
                if g.get('after'):
                    await pick(page, g['after'], False); await look('4falsch'); await pick(page, g['after']); await look('4richtig')
                    await page.locator('[data-swipe=next]').click(); await page.wait_for_timeout(250)
                n += 1
            except Exception as x: check(False, name, str(x)[:200]); await page.screenshot(path=f"{OUT}/y_{name}.png")
        check(not page.errs, 'keine Konsolenfehler', page.errs[:4]); print(n, 'Aufgaben'); await b.close()
        print('ALLES OK' if not bad else f'FEHLER: {len(bad)}')
asyncio.run(main())
