"""Lieferung 3 (360 px): Wahrzeichen, Blaupausen, Universität, Labs, Expedition, Museum, Gestaltung, Gesetze-Training, Große Inspektion. Bilder nach /tmp/city3."""
import asyncio, os
_c = open('/home/claude/ingmath-lab/qa/city.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/city3'; os.makedirs(OUT, exist_ok=True)
async def fresh(page, **kw):
    await page.evaluate(SEED, [kw.pop('rows', []), kw]); await page.reload(); await page.wait_for_timeout(1300)
async def city(page): return (await page.evaluate(READ))['city']
async def back(page): await page.go_back(); await page.wait_for_timeout(350)
async def tap(page, id): await page.get_by_test_id(id).first.click(); await page.wait_for_timeout(400)
async def step(page):
    if await page.locator('math-field').count() or await page.locator('[aria-label="Antwortmöglichkeiten"]').count():
        try:
            if await solve(page): return
        except Exception as e: print('   solve', str(e)[:80])
    await advance(page)
async def station(page):
    """Eine Station, bis eine Truhe aufgeht (sonst wiederholen)."""
    for _ in range(6):
        for _ in range(16):
            if await page.get_by_test_id('job-result').count(): break
            await step(page)
        if await page.get_by_test_id('chest').count(): return True
        await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500); await scenes(page)
        await tap(page, 'open-trip'); await tap(page, 'station'); await page.wait_for_timeout(800)
    return False

async def main():
    async with async_playwright() as p:
        now = int(__import__('time').time() * 1000)
        for theme in ('dark', 'light'):
            b, page = await new(p, theme)
            ids = await page.evaluate("[...document.querySelectorAll('[data-skill]')].map(x => x.dataset.skill)")
            rows = [row(i, 45, now + (1 + k % 20) * DAY, now) for k, i in enumerate(ids)]
            await fresh(page, rows=rows); await stadt(page); await page.get_by_role('button', name='Stadt gründen').click(); await page.wait_for_timeout(900); await scenes(page)
            seen = (await city(page))['seen']
            # Blaupausen rückwirkend: Zeitalter 5 vor p17 erreicht
            await fresh(page, city={'age': 5, 'ages': {str(i): now for i in range(1, 6)}, 'coins': 400000, 'blueprints': 1, 'seen': seen + [f'age-{i}' for i in range(1, 6)]})
            await stadt(page); await scenes(page); c = await city(page)
            check(c['blueprints'] == 11, '10 Blaupausen nachträglich', c['blueprints'])
            await page.reload(); await page.wait_for_timeout(1000); await stadt(page); await scenes(page); check((await city(page))['blueprints'] == 11, 'nicht doppelt')
            # Rathaus
            await page.get_by_test_id('town-hall').click(); await page.wait_for_timeout(400); await page.get_by_test_id('blueprints').scroll_into_view_if_needed(); await shot(page, f'{theme}-01-rathaus'); await width_ok(page, 'Rathaus'); await back(page)
            # Wahrzeichen
            await tap(page, 'open-landmark'); await scenes(page); await shot(page, f'{theme}-02-wahrzeichen'); await width_ok(page, 'Wahrzeichen')
            for i in range(8): await tap(page, 'build-part') if await page.get_by_test_id('build-part').count() else None
            c = await city(page); check(c['landmarks'].get('0') == 8 and c['blueprints'] == 3 and 397900 < c['coins'] < 398100, 'Tontafelhaus für 2 000 Münzen und 8 Blaupausen', (c['landmarks'], c['blueprints'], c['coins']))
            await shot(page, f'{theme}-03-tontafelhaus'); check('Aktiv' in await page.get_by_test_id('benefit').inner_text(), 'Vorteil aktiv')
            await tap(page, 'landmark-4'); await tap(page, 'build-part'); await tap(page, 'build-part'); await tap(page, 'build-part'); await shot(page, f'{theme}-04-bruecke')
            check(await page.get_by_test_id('build-part').is_disabled(), 'ohne Blaupause geht nichts'); await back(page)
            await page.locator('main').evaluate('e => e.scrollTo(0,0)'); check('voll in 60' in await page.locator('main').inner_text(), 'Lager fasst 60 Stunden')
            # Universität
            await tap(page, 'open-university'); await scenes(page); await tap(page, 'path-granary'); await shot(page, f'{theme}-05-uni'); await width_ok(page, 'Universität'); await tap(page, 'learn')
            c = await city(page); check(c['research'] == {'0': 'granary'}, 'erforscht', c['research'])
            await tap(page, 'path-signs'); await tap(page, 'learn'); await tap(page, 'path-granary'); check(await page.get_by_test_id('learn').is_disabled(), 'nur einmal pro Woche umlernen'); await shot(page, f'{theme}-06-umlernen')
            # Labs
            await page.get_by_test_id('labs').get_by_role('button').click(); await page.wait_for_timeout(400); await page.locator('main button', has_text='interaktiv').first.click(); await page.wait_for_timeout(500)
            if theme == 'dark':
                sl = page.locator('input[type=range]').nth(1)
                for _ in range(3): await sl.press('ArrowRight'); await page.wait_for_timeout(700)
                await shot(page, f'{theme}-07-lab'); s = await page.evaluate(READ); check(not s['settings'].get('labsTried'), 'vor 30 s zählt das Lab nicht')
                await page.wait_for_timeout(29500); s = await page.evaluate(READ); check(len(s['settings'].get('labsTried', [])) == 1, 'Lab nach 30 s ausprobiert', s['settings'].get('labsTried')); await shot(page, f'{theme}-08-lab-fertig')
            await page.locator('button[aria-label="Zurück"]').click(); await page.wait_for_timeout(300)
            # Expedition
            await stadt(page); await scenes(page); await tap(page, 'open-trip'); await scenes(page); await tap(page, 'gear-12'); await shot(page, f'{theme}-09-expedition'); await width_ok(page, 'Expedition')
            await tap(page, 'start-trip'); await shot(page, f'{theme}-10-unterwegs')
            for i in range(3):
                await tap(page, 'station'); await page.wait_for_timeout(800)
                if i == 0: await shot(page, f'{theme}-11-aufgabe')
                ok = await station(page); check(ok, f'Truhe an Station {i + 1}'); await shot(page, f'{theme}-12-truhe{i + 1}')
                if i == 1: check('25 % Rabatt' in await page.get_by_test_id('chest').inner_text(), '25 % Rabatt')
                await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500); await scenes(page)
                if i < 2: await tap(page, 'open-trip')
            c = await city(page); check('trip' not in c and len(c['finds']) == 1 and c['vouchers'][0]['percent'] == 25, 'Expedition zu Ende: Fundstück und Rabatt', (c.get('finds'), c.get('vouchers')))
            await tap(page, 'open-museum'); await page.locator('[data-find="ybc7289"]').click(); await page.wait_for_timeout(200); await shot(page, f'{theme}-13-museum'); await width_ok(page, 'Museum'); await back(page)
            await tap(page, 'open-archive'); await scenes(page); await page.get_by_test_id('vouchers').scroll_into_view_if_needed(); await tap(page, 'voucher-25'); await shot(page, f'{theme}-14-rabatt'); await back(page)
            # Gestalten
            await page.locator('[data-district="fr"]').click(); await page.wait_for_timeout(500); await tap(page, 'edit'); await shot(page, f'{theme}-15-gestalten'); await width_ok(page, 'Gestalten')
            plots = page.locator('[data-plot]'); a = await plots.nth(0).get_attribute('data-house'); z = await plots.nth(5).get_attribute('data-house')
            await plots.nth(0).click(); await plots.nth(5).click(); await page.wait_for_timeout(300)
            check(await plots.nth(0).get_attribute('data-house') == z and await plots.nth(5).get_attribute('data-house') == a, 'Häuser getauscht', (a, z))
            for k, d in enumerate(['decor-park', 'decor-fountain', 'decor-pond']):
                await page.locator('[data-slot]').nth(k).click(); await page.wait_for_timeout(300)
                if k == 0: await shot(page, f'{theme}-16-schmuck'); await width_ok(page, 'Schmuck')
                await tap(page, d)
            await tap(page, 'edit'); await page.wait_for_timeout(200); check(await page.locator('[data-decor]').count() >= 3, 'Schmuck steht'); await shot(page, f'{theme}-17-viertel')
            await plots.nth(0).click(); await page.wait_for_timeout(400); await tap(page, 'look-open'); await tap(page, 'wall-mint'); await tap(page, 'roof-wine'); await page.get_by_test_id('look').scroll_into_view_if_needed(); await shot(page, f'{theme}-18-aussehen'); await width_ok(page, 'Aussehen')
            c = await city(page); check(c['looks'][z] == {'wall': 'mint', 'roof': 'wine'}, 'gestrichen', c['looks']); await back(page); await back(page)
            # Volle Stadt
            finds = ['ybc7289', 'plimpton', 'rhind', 'elements', 'sieve', 'polygon', 'zero', 'algebra', 'liber', 'abacus', 'bones', 'sliderule', 'equals', 'cubic', 'descartes', 'letters', 'bayes', 'galton', 'napier', 'briggs', 'euler', 'binary', 'lovelace', 'turing']
            ms = {k: now for k in ['first-house', 'first-stage', 'five-clear', 'first-chain', 'inspection', 'ten-creatures', 'first-creature', 'lane-three']}
            await fresh(page, city={'landmarks': {str(i): 8 for i in range(6)}, 'finds': {f: now for f in finds}, 'pages': 24, 'milestones': ms}); await stadt(page); await scenes(page)
            await page.locator('main').evaluate('e => e.scrollTo(0,0)'); await shot(page, f'{theme}-19-volle-stadt'); check(await page.get_by_test_id('figure').count() == 8, '8 Figuren'); check(await page.get_by_test_id('plaque').count() == 1, 'Ehrenplakette')
            await page.get_by_test_id('forecast').scroll_into_view_if_needed(); await shot(page, f'{theme}-20-sternwarte'); check(await page.get_by_test_id('forecast').locator('button').count() >= 1, 'Vorhersage')
            # Halbfertige Wahrzeichen auf der Karte
            await fresh(page, city={'landmarks': {'0': 3, '1': 4, '2': 5, '3': 2, '4': 4, '5': 1}, 'finds': {f: now for f in finds[:6]}}); await stadt(page); await scenes(page); await shot(page, f'{theme}-21-halb')
            await page.get_by_test_id('map-landmark-1').click(); await page.wait_for_timeout(300); check(await page.get_by_test_id('monument').count() == 1, 'Karte öffnet Wahrzeichen'); await back(page)
            # Gesetze-Training
            await page.get_by_test_id('town-hall').click(); await page.wait_for_timeout(300); check(await page.get_by_test_id('hall-laws').is_disabled(), 'ohne fällige Karten gesperrt'); await back(page)
            if theme == 'dark':
                await page.evaluate('''async (now) => { const db = await new Promise(r => { const q = indexedDB.open('ingmath-lab'); q.onsuccess = () => r(q.result); });
                  const tx = db.transaction('lawStates', 'readwrite'); for (const id of ['pr/product', 'pr/quotient', 'pr/power', 'pr/zero-exponent', 'pr/negative-exponent']) tx.objectStore('lawStates').put({ lawId: id, updatedAt: now, lastKind: 'complete', fsrs: { phase: 'review', stability: 5, difficulty: 5, due: now - 1000, lastReview: now - 9e8, reps: 3, lapses: 0, learningStep: 0 } }); await new Promise(r => { tx.oncomplete = r; }); db.close(); }''', now)
                await fresh(page, city={'lawCards': {'count': 9, 'day': '2000-01-01', 'ids': []}, 'blueprints': 0}); await stadt(page); await scenes(page); await page.get_by_test_id('town-hall').click(); await page.wait_for_timeout(300)
                t = await page.get_by_test_id('hall-laws').inner_text(); print('   ', t); check('fällig' in t, 'fällige Karten im Rathaus', t); await tap(page, 'hall-laws')
                for _ in range(12):
                    if (await city(page)).get('blueprints'): break
                    w = page.get_by_role('button', name='Weiter', exact=True)
                    if await w.count(): await w.last.click()
                    elif await page.get_by_role('button', name='Wahr', exact=True).count(): await page.get_by_role('button', name='Wahr', exact=True).click()
                    elif await page.locator('math-field').count():
                        await set_field(page, '1'); await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(300)
                    else: await page.locator('.space-y-2 button:enabled').first.click()
                    await page.wait_for_timeout(400)
                c = await city(page); check(c['blueprints'] == 1 and c['lawCards']['count'] == 0, 'zehnte Karte bringt die Blaupause', c['lawCards'])
                await page.locator('button[aria-label="Formelsammlung beenden"]').click(); await page.wait_for_timeout(300); check(await page.get_by_test_id('city').count() == 1, 'zurück in der Stadt')
            # Große Inspektion
            await page.get_by_test_id('town-hall').click(); await page.wait_for_timeout(300); await tap(page, 'hall-exam'); await shot(page, f'{theme}-22-inspektion')
            prints = (await city(page)).get('blueprints', 0)
            await page.get_by_role('button', name='30 min').click(); await page.get_by_role('button', name='Klausur starten').click(); await page.wait_for_timeout(600)
            await page.locator('button[aria-label="Klausur beenden"]').click(); await page.wait_for_timeout(200); await shot(page, f'{theme}-23-abgeben'); await page.get_by_role('button', name='Abgeben', exact=True).click(); await page.wait_for_timeout(400)
            c = await city(page); check(not c.get('inspection') and c.get('blueprints', 0) == prints, 'vorzeitig abgegeben: nichts'); await shot(page, f'{theme}-24-abgegeben')
            await page.get_by_role('button', name='Neue Simulation').click(); await page.get_by_role('button', name='30 min').click(); await page.get_by_role('button', name='Klausur starten').click(); await page.wait_for_timeout(600)
            # Uhr vorstellen: jede Aufgabe über eine Minute versucht, keine gelöst → durchgehalten, eine Blaupause
            await page.evaluate("() => { const d = Date.now.bind(Date); window.__off = 0; Date.now = () => d() + window.__off; }")
            for _ in range(6):
                await page.evaluate('window.__off += 70000'); await page.get_by_role('button', name='Überspringen', exact=False).click(); await page.wait_for_timeout(300)
            await page.wait_for_timeout(500); await shot(page, f'{theme}-25-ergebnis'); c = await city(page)
            check(c.get('blueprints', 0) == prints + 1 and c['inspection']['count'] == 1, 'durchgehalten: eine Blaupause', (prints, c.get('blueprints'))); check('Blaupause' in await page.get_by_test_id('inspection-result').inner_text(), 'Ergebnis nennt sie')
            check(not page.errs, f'keine Fehler in der Konsole ({theme})', page.errs[:3]); await b.close()
    print('FEHLER' if bad else 'ALLES OK', bad)
if __name__ == '__main__': asyncio.run(main())
