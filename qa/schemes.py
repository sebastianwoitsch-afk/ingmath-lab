"""Rechenschemata unter Wissen (360 px): Suche, alle zwölf neuen mit ihren Beispielen durchgerechnet, Auswahlschritte, Binomialtafel. Bilder nach /tmp/schemes."""
import re as _re
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/schemes'; os.makedirs(OUT, exist_ok=True)
NEW = {'half-the-gap': {}, 'three-questions': {'f': 'nein', 's': 'ja'}, 'both-sides': {}, 'sort-the-wash': {}, 'room-and-heater': {}, 'compare-numbers': {}, 'constant-runs': {}, 'meter-reading': {}, 'cut-at-zero': {}, 'two-thirds-box': {}, 'bracket-bounds': {}, 'swap-table': {}, 'coin-roll': {}, 'rope-sag': {}, 'peak-finder': {}, 'straight-handlebar': {}, 'edge-check': {}, 'vertex-profile': {}, 'taylor-table': {}, 'smooth-seam': {}, 'slope-table': {}, 'two-strips': {'kind': 'Bruch u : v'}, 'touch-line': {}, 'onion': {'f': 'Kosinus von …'}, 'zero-zero': {}, 'climb': {'kind': 'immer derselbe Faktor'}, 'sum-pairs': {}, 'endless': {}, 'race': {}, 'reach': {}, 'cross': {}, 'split': {}, 'mean': {}, 'middle': {}, 'triple': {'r': 'je mehr, desto mehr'}, 'stairs': {'from': 'm²', 'to': 'dm²'}, 'factors': {}, 'order': {}, 'peel': {}, 'ratio': {}, 'radical': {}, 'expect': {}, 'inverse': {'f': 'eˣ'}, 'domain': {}, 'moves': {}, 'testplan': {'s': 'p hat sich verändert', 'p': '0,4', 'n': '50'}}
async def main():
    async with async_playwright() as p:
        for theme in ('dark', 'light'):
            b, page = await new(p, theme)
            async def look(name):
                r = await page.evaluate(LOOK); check(r['w'] <= 360 and not r['over'] and not r['err'] and not r['raw'], f'{theme} {name}', r); await page.screenshot(path=f'{OUT}/{theme}-{name}.png')
            await page.get_by_role('button', name='Wissen', exact=True).last.click(); await page.wait_for_timeout(300); await page.get_by_role('tab', name='Rechenschemata').click(); await page.wait_for_timeout(300)
            check(await page.locator('[data-testid^="free-scheme-"]').count() == 101, '101 Schemata frei'); await look('00-liste')
            await page.get_by_label('Rechenschemata durchsuchen').fill('dreisatz'); await page.wait_for_timeout(150); check(await page.locator('[data-testid^="free-scheme-"]').count() == 1, 'Suche Dreisatz'); await page.get_by_label('Rechenschemata durchsuchen').fill('')
            for name, picks in NEW.items():
                await page.get_by_test_id(f'free-scheme-{name}').click(); await page.wait_for_timeout(200); run = page.get_by_test_id('scheme-runner')
                for f in await run.locator('[data-field]').all():
                    k = await f.get_attribute('data-field')
                    if k in picks: await f.select_option(picks[k]); continue
                    ex = (await f.get_attribute('placeholder') or '').replace('z. B. ', '')
                    if ex: await f.fill(ex)
                await look(f'{name}-1'); await run.get_by_role('button', name='Los geht’s').click(); await page.wait_for_timeout(120); n = 0; shown = set()
                while not await run.get_by_test_id('scheme-result').count() and n < 45:
                    right = run.locator('[data-scheme-option="right"]')
                    if await right.count():
                        if 'o' not in shown: shown.add('o'); await run.locator('[data-scheme-option="wrong"]').first.click(); check('passt noch nicht' in await run.inner_text(), f'{name}: falsche Antwort gemeldet'); await right.scroll_into_view_if_needed(); await look(f'{name}-2')
                        await right.click()
                    else:
                        t = run.get_by_text('Binomialtafel aufklappen')
                        if await t.count() and 't' not in shown: shown.add('t'); await t.click(); await page.wait_for_timeout(200); await look(f'{name}-tafel')
                        for _ in range(2): await run.get_by_test_id('scheme-value').fill('77777'); await run.get_by_test_id('scheme-check').click()
                        await run.get_by_role('button', name='Zeig mir den Wert').click()
                    n += 1
                res = run.get_by_test_id('scheme-result'); check(await res.count() == 1, f'{name} gelöst', (n, (await res.inner_text()) if await res.count() else '')); await res.scroll_into_view_if_needed(); await look(f'{name}-3')
                await page.get_by_role('button', name='Schließen').last.click(); await page.wait_for_timeout(200)
            check(not page.errs, 'keine Konsolenfehler', page.errs[:3]); await b.close()
    print('ALLES OK' if not bad else f'FEHLER: {len(bad)}')
asyncio.run(main())
