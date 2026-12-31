"""Lieferung 4b (360 px): 65 Schemata mit Filter, alle Beispiele im Browser durchgerechnet, Minispiele. Bilder nach /tmp/city5."""
import asyncio, os
_c = open('/home/claude/ingmath-lab/qa/city3.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/city5'; os.makedirs(OUT, exist_ok=True)
NEW = ['flip', 'cover', 'ledger', 'pairs', 'away', 'horner', 'newton', 'line', 'peak', 'quarter', 'wave', 'seats', 'crate', 'hits', 'sigma', 'bell', 'carry', 'invert']

async def solve(page, name, theme):
    """Beispielwerte eintragen und jeden Schritt über „Zeig mir den Wert“ lösen."""
    row_ = page.get_by_test_id(f'archive-{name}'); await row_.scroll_into_view_if_needed(); await row_.get_by_role('button', name='Öffnen').click(); await page.wait_for_timeout(250)
    run = page.get_by_test_id('scheme-runner')
    for f in await run.locator('[data-field]').all():
        ex = (await f.get_attribute('placeholder') or '').replace('z. B. ', '')
        if ex: await f.fill(ex)
    await shot(page, f'{theme}-s-{name}-1'); await width_ok(page, name)
    await run.get_by_role('button', name='Los geht’s').click(); n = 0
    while await run.get_by_test_id('scheme-value').count() and n < 40:
        if await run.get_by_text('Φ-Tafel aufklappen').count() and n < 3: await run.get_by_text('Φ-Tafel aufklappen').click(); await page.wait_for_timeout(200); await shot(page, f'{theme}-s-{name}-tafel'); await width_ok(page, name + ' Tafel')
        for _ in range(2): await run.get_by_test_id('scheme-value').fill('77777'); await run.get_by_test_id('scheme-check').click()
        await run.get_by_role('button', name='Zeig mir den Wert').click(); n += 1
    res = run.get_by_test_id('scheme-result'); check(await res.count() == 1, f'{name} gelöst', n); await res.scroll_into_view_if_needed(); await shot(page, f'{theme}-s-{name}-2'); await width_ok(page, name + ' Ergebnis')
    await back(page)

async def main():
    async with async_playwright() as p:
        now = int(__import__('time').time() * 1000)
        for theme in ('dark', 'light'):
            b, page = await new(p, theme)
            ids = await page.evaluate("[...document.querySelectorAll('[data-skill]')].map(x => x.dataset.skill)")
            rows = [row(i, 45, now + (1 + k % 20) * DAY, now) for k, i in enumerate(ids)]
            await fresh(page, rows=rows); await stadt(page); await page.get_by_role('button', name='Stadt gründen').click(); await page.wait_for_timeout(900); await scenes(page)
            seen = (await city(page))['seen']
            await fresh(page, city={'coins': 100000, 'seen': seen}); await stadt(page); await scenes(page)
            check('13 von 101' in await page.get_by_test_id('open-archive').inner_text(), 'Kachel zählt freie Schemata')
            await tap(page, 'open-archive'); await scenes(page); await shot(page, f'{theme}-01-archiv'); await width_ok(page, 'Archiv')
            await tap(page, 'archive-filter-fn'); check(await page.locator('[data-testid^="archive-"]:not([data-testid^="archive-filter"])').count() == 8, 'Filter Verkehr zeigt 8'); await shot(page, f'{theme}-02-filter')
            await tap(page, 'archive-filter-all'); r = page.get_by_test_id('archive-bell'); await r.scroll_into_view_if_needed(); await shot(page, f'{theme}-03-teuerstes'); await r.get_by_role('button').click(); await page.wait_for_timeout(300)
            c = await city(page); check('bell' in c['schemes'] and c['coins'] == 96000, 'Glocke gekauft für 4 000', c['coins']); await back(page)
            await fresh(page, city={'schemes': {k: now for k in NEW}}); await stadt(page); await scenes(page); await tap(page, 'open-archive')
            for k in (NEW if theme == 'dark' else ['quarter', 'bell']): await solve(page, k, theme)
            await back(page)
            # Minispiele
            await page.get_by_test_id('open-games').scroll_into_view_if_needed(); await shot(page, f'{theme}-04-kachel'); before = await city(page); await tap(page, 'open-games'); await scenes(page); await shot(page, f'{theme}-05-spiele'); await width_ok(page, 'Spiele')
            await tap(page, 'play-claims'); await page.get_by_test_id('game-claims').wait_for(timeout=15000)
            for i in range(8):
                t = await page.get_by_test_id('game-claims').get_attribute('data-true'); v = t if i != 5 else ('false' if t == 'true' else 'true')
                await page.get_by_test_id(f'claim-{v}').click(); await page.wait_for_timeout(200); await shot(page, f'{theme}-06-frage{i}'); await width_ok(page, f'Frage {i}'); await tap(page, 'claim-next')
            await page.get_by_test_id('game-result').wait_for(); t = await page.get_by_test_id('game-result').inner_text(); check('7 von 8' in t and 'Lohn' in t, 'Runde ausgewertet', t.replace('\n', ' ')); await shot(page, f'{theme}-07-ergebnis')
            c = await city(page); check(c['coins'] > before['coins'], 'Lohn gutgeschrieben', c['coins'] - before['coins']); check(c['week'] == before['week'], 'kein Übungstag'); check(0 < sum(c['today']['skills'].values()) <= 8, 'zählt für Münzenjagd', c['today']['skills'])
            await page.get_by_role('button', name='Anderes Spiel').click(); await page.wait_for_timeout(200)
            for rnd in range(3):
                await tap(page, 'play-pairs' if rnd == 0 else 'play-again'); await page.get_by_test_id('game-pairs').wait_for(timeout=15000); await shot(page, f'{theme}-08-paare{rnd}'); await width_ok(page, 'Paare')
                if rnd == 0:
                    await tap(page, 'pair-l0'); await tap(page, 'pair-r1'); await shot(page, f'{theme}-09-daneben'); check('passt nicht' in await page.get_by_test_id('game-pairs').inner_text(), 'Fehlversuch gemeldet')
                for k in range(5): await tap(page, f'pair-r{k}'); await tap(page, f'pair-l{k}')
                await shot(page, f'{theme}-10-paare-fertig{rnd}'); await tap(page, 'pairs-done'); await page.get_by_test_id('game-result').wait_for()
            check('ohne Fehlversuch' in await page.get_by_test_id('game-result').inner_text(), 'fehlerfreie Runde'); await shot(page, f'{theme}-11-paare-ergebnis'); await back(page)
            await b.close()
    print('ALLES OK' if not bad else f'{len(bad)} FEHLER: {bad}')
asyncio.run(main())
