"""Lieferung 2 (360 px): Nebelwesen, Bestiarium, Archiv, Schema, Hinweis kaufen, Risiko, Baustelle, Einspruch, Zeitwahl, Stadtfest. Bilder nach /tmp/city2."""
import asyncio, os
_c = open('/home/claude/ingmath-lab/qa/city.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/city2'; os.makedirs(OUT, exist_ok=True)
async def fresh(page, **kw):
    await page.evaluate(SEED, [kw.pop('rows', []), kw]); await page.reload(); await page.wait_for_timeout(1300)
async def city(page): return (await page.evaluate(READ))['city']
async def fail(page):
    """Aufgabe aufgeben bzw. falsch beantworten."""
    ex = await page.evaluate("JSON.parse(localStorage.getItem('ingmath.session.v1')||'{}').exercise")
    if ex and ex.get('choice'):
        wrong = [i for i, o in enumerate(ex['choice']['options']) if not o['correct']][0]; right = [i for i, o in enumerate(ex['choice']['options']) if o['correct']][0]
        await page.locator('[role=listitem]').nth(wrong).click(); await page.wait_for_timeout(150); await page.locator('[role=listitem]').nth(right).click()
    else:
        await page.get_by_role('button', name='Aufgeben', exact=True).click()
    await page.wait_for_timeout(300); await page.get_by_role('button', name='Weiter', exact=True).last.click(); await page.wait_for_timeout(700)
async def step(page):
    """Eine Aufgabe lösen, wenn es ein Eingabefeld gibt, sonst weiterklicken."""
    if await page.locator('math-field').count():
        try:
            if await solve(page): return
        except Exception as e: print('   solve', str(e)[:80])
    await advance(page)
async def leave_scenes(page): await scenes(page); await page.wait_for_timeout(300)

async def main():
    async with async_playwright() as p:
        now = int(__import__('time').time() * 1000)
        for theme in ('dark', 'light'):
            b, page = await new(p, theme)
            ids = await page.evaluate("[...document.querySelectorAll('[data-skill]')].map(x => x.dataset.skill)")
            await fresh(page, rows=[row(i, 45, now + 20 * DAY, now) for i in ids if i.split('.')[0] in ('pr', 'fr', 'eq')])
            await stadt(page); await page.get_by_role('button', name='Stadt gründen').click(); await page.wait_for_timeout(900)
            await shot(page, f'{theme}-01-szene')
            await leave_scenes(page); check(await page.get_by_test_id('party').count() == 1, 'Stadtfest nach den Szenen'); await shot(page, f'{theme}-02-karte'); await width_ok(page, 'Karte')
            c = await city(page); check(bool(c.get('creatures')) and c.get('party'), 'Wesen eingezogen, Fest vermerkt', list(c['creatures']))
            # Bestiarium
            await page.get_by_test_id('open-bestiary').click(); await page.wait_for_timeout(400); await shot(page, f'{theme}-03-bestiarium'); await width_ok(page, 'Bestiarium')
            n = await page.locator('[data-creature]').count(); check(n == 296, 'alle 296 Seiten', n)
            here = list(c['creatures'])[0]
            await page.locator('[data-state="unknown"]').first.click(); await page.wait_for_timeout(300); await shot(page, f'{theme}-04-unbekannt'); await page.go_back(); await page.wait_for_timeout(300)
            await page.get_by_test_id('creature-here').first.click(); await page.wait_for_timeout(300); await shot(page, f'{theme}-05-wesen')
            await page.get_by_test_id('hunt').click(); await page.wait_for_timeout(1000); await shot(page, f'{theme}-06-jagd')
            for _ in range(8):
                if await page.get_by_test_id('job-result').count(): break
                ex = await page.evaluate("JSON.parse(localStorage.getItem('ingmath.session.v1')||'{}').exercise")
                if ex and ex.get('choice'):
                    await page.locator('[role=listitem]').nth([i for i, o in enumerate(ex['choice']['options']) if o['correct']][0]).click(); await page.wait_for_timeout(200)
                    if _ == 0: await shot(page, f'{theme}-07-falle')
                    await page.get_by_role('button', name='Weiter', exact=True).last.click(); await page.wait_for_timeout(700)
                else: await step(page)
            await shot(page, f'{theme}-08-jagd-ende'); c2 = await city(page); check(c2['creatures'][here]['hits'] <= 2, 'höchstens 2 Treffer am Tag', c2['creatures'][here])
            await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500); await leave_scenes(page)
            # Archiv und Schema
            await page.get_by_test_id('open-archive').click(); await page.wait_for_timeout(400); await leave_scenes(page); await shot(page, f'{theme}-09-archiv'); await width_ok(page, 'Archiv')
            check(await page.locator('[data-testid^="archive-"]:not([data-testid^="archive-filter"])').count() == 101, '101 Schemata')
            await page.get_by_test_id('archive-denominators').get_by_role('button').click(); await page.wait_for_timeout(300)
            for k, v in dict(a='1', b='6', op='+', c='3', d='4').items(): await page.locator(f'[data-field="{k}"]').fill(v)
            await shot(page, f'{theme}-10-schema'); await page.get_by_role('button', name='Los geht').click(); await page.wait_for_timeout(200)
            await page.get_by_test_id('scheme-value').fill('10'); await page.get_by_test_id('scheme-check').click(); await page.wait_for_timeout(150); await shot(page, f'{theme}-11-schema-falsch')
            for v in ('24', '4', '18', '22', '2', '11', '12'): await page.get_by_test_id('scheme-value').fill(v); await page.get_by_test_id('scheme-check').click(); await page.wait_for_timeout(120)
            check('11' in await page.get_by_test_id('scheme-result').inner_text(), 'Schema rechnet zu Ende'); await shot(page, f'{theme}-12-schema-fertig')
            await page.go_back(); await page.wait_for_timeout(300); await page.go_back(); await page.wait_for_timeout(300)
            c = await city(page); check('denominators' in c.get('schemeUse', {}), 'Schema benutzt, Meilenstein', c['milestones'].get('first-scheme'))
            # Hinweis kaufen im Kleinauftrag (Schema-Leiste sichtbar)
            await page.locator('[data-district="fr"]').click(); await page.wait_for_timeout(400); await shot(page, f'{theme}-13-viertel')
            await page.locator('[data-house="fr.fraction-add"]').click(); await page.wait_for_timeout(300); await shot(page, f'{theme}-14-haus'); await page.get_by_test_id('small-job').click(); await page.wait_for_timeout(900)
            coins = (await city(page))['coins']; await shot(page, f'{theme}-15-schemaleiste'); check(await page.get_by_test_id('scheme-denominators').count() == 1, 'Schema steht über der Aufgabe')
            await page.locator('button', has_text='💡 Tipp').first.dispatch_event('pointerdown'); await page.wait_for_timeout(300)
            check(await page.get_by_test_id('hint-offer').count() == 1, 'Hinweis wird erst angeboten'); await shot(page, f'{theme}-16-angebot')
            if await page.get_by_test_id('hint-offer').count():
                await page.get_by_test_id('hint-offer').get_by_role('button', name='kaufen').click(); await page.wait_for_timeout(500); await shot(page, f'{theme}-17-gekauft')
                check((await city(page))['coins'] < coins, 'Hinweis bezahlt')
            await play(page); await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500)
            # Abnahme mit Risiko
            t = 'eq.pq'
            order = {'id': 'x', 'title': 'Die Kettenbrücke', 'district': 'eq', 'stages': [{'skillId': 'eq.linear', 'final': False}, {'skillId': t, 'final': True}], 'done': 1, 'clean': True, 'earned': 30}
            c = await city(page); c['houses'][t] = {'level': 4, 'builtAt': now}
            await fresh(page, city={'orders': [order], 'houses': c['houses'], 'coins': 5000}); await stadt(page); await leave_scenes(page)
            await page.get_by_test_id('stage').first.scroll_into_view_if_needed(); await page.get_by_test_id('stage').first.click(); await page.wait_for_timeout(300)
            await page.get_by_test_id('risk-2').click(); await page.wait_for_timeout(150); await shot(page, f'{theme}-18-risiko'); await width_ok(page, 'Abnahme')
            await page.get_by_test_id('begin-acceptance').click(); await page.wait_for_timeout(1000); await shot(page, f'{theme}-19-abnahme')
            check(await page.get_by_test_id('attempt').count() == 1, 'Versuchsanzeige'); st0 = (await page.evaluate(READ))['attempts']
            await fail(page)
            # mitten in der Abnahme hinaus: Das Risiko bleibt
            await page.get_by_role('button', name='Sitzung beenden').click(); await page.wait_for_timeout(300); await shot(page, f'{theme}-20-verlassen'); await page.get_by_role('button', name='Beenden', exact=True).click(); await page.wait_for_timeout(500)
            await page.evaluate("localStorage.removeItem('ingmath.session.v1')"); await page.reload(); await page.wait_for_timeout(1200); await stadt(page)
            txt = await page.get_by_test_id('stage').first.inner_text(); check('noch 2' in txt, 'Abnahme lässt sich nicht wegklicken', txt)
            await page.get_by_test_id('stage').first.click(); await page.wait_for_timeout(1000)
            await fail(page); await fail(page); await shot(page, f'{theme}-21-rueckschlag')
            c = await city(page); check(c['houses'][t]['level'] == 2 and c['sites'][t]['lost'] == 2, 'zwei Stufen verloren, Baustelle', c['sites'])
            check((await page.evaluate(READ))['attempts'] == st0, 'Lernstand unberührt')
            check('abc' in c.get('sales', []), 'passendes Schema zum halben Preis', c.get('sales'))
            await page.get_by_test_id('appeal').get_by_role('button').click(); await page.wait_for_timeout(400); await shot(page, f'{theme}-22-einspruch')
            c = await city(page); check(c['houses'][t]['level'] == 4 and not c['sites'] and len(c['protocol']) == 3, 'Einspruch stellt wieder her', len(c['protocol']))
            await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500); await leave_scenes(page)
            await page.get_by_test_id('town-hall').click(); await page.wait_for_timeout(300); await page.get_by_test_id('protocol').scroll_into_view_if_needed(); await shot(page, f'{theme}-23-protokoll'); await page.go_back(); await page.wait_for_timeout(300)
            # Baustelle
            c['houses'][t]['level'] = 3
            await fresh(page, city={'orders': [], 'houses': c['houses'], 'sites': {t: {'lost': 1, 'done': 0, 'since': now, 'bug': 'eq/pq-sign'}}}); await stadt(page); await leave_scenes(page)
            await page.locator('[data-district="eq"]').click(); await page.wait_for_timeout(400); await shot(page, f'{theme}-24-viertel-baustelle')
            await page.locator(f'[data-house="{t}"]').click(); await page.wait_for_timeout(300); await shot(page, f'{theme}-25-baustelle'); await page.get_by_test_id('rebuild').click(); await page.wait_for_timeout(900)
            for i in range(9):
                if await page.get_by_test_id('job-result').count(): break
                await step(page)
            await shot(page, f'{theme}-26-baustelle-ende'); c = await city(page); print('   nach Baustelle', c['houses'][t], c.get('sites'), c.get('rebuilt'))
            await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500); await leave_scenes(page)
            # Ausbau mit Gerüst
            c['houses']['eq.linear'] = {'level': 2, 'builtAt': now}; await fresh(page, city={'coins': 90000, 'sites': {}, 'houses': c['houses']}); await stadt(page); await leave_scenes(page); await page.locator('[data-district="eq"]').click(); await page.wait_for_timeout(300); await page.locator('[data-house="eq.linear"]').click(); await page.wait_for_timeout(300)
            if await page.get_by_test_id('build').count() and await page.get_by_test_id('build').is_enabled():
                await page.get_by_test_id('build').click(); await page.wait_for_timeout(900); await shot(page, f'{theme}-27-geruest'); check(await page.get_by_test_id('scaffold').count() == 1, 'Gerüst beim Ausbau'); await page.wait_for_timeout(1500)
            await page.go_back(); await page.wait_for_timeout(300); await page.go_back(); await page.wait_for_timeout(300)
            # 15 Minuten: Etappen nacheinander
            await page.get_by_test_id('time-15').click(); await page.wait_for_timeout(900); await play(page); await shot(page, f'{theme}-28-naechste')
            check(await page.get_by_test_id('next-stage').count() == 1, 'nächste Etappe wird angeboten')
            if await page.get_by_test_id('next-stage').count(): await page.get_by_test_id('next-stage').click(); await page.wait_for_timeout(900); check(await page.locator('button[aria-label="Sitzung beenden"]').count() == 1 and not await page.get_by_test_id('job-result').count(), 'zweite Etappe läuft')
            check(not page.errs, 'keine Fehler in der Konsole', page.errs[:3]); await b.close()
        # 3 Statuen, Fangnetz, goldene Seite
        b, page = await new(p)
        await fresh(page, rows=[row('ns.hex', 20, now + 9 * DAY, now)]); await stadt(page); await page.get_by_role('button', name='Stadt gründen').click(); await page.wait_for_timeout(700); await leave_scenes(page)
        crea = {k: {'seen': now, 'hits': 0, 'caught': now, **({'gold': now} if i % 3 == 0 else {})} for i, k in enumerate(['ns/digit-order', 'ns/exponent-from-one', 'ns/hex-letter', 'ns/groups-from-left', 'ns/ones-complement', 'ns/sign-bit-ignored','ns/carry-lost','ns/binary-point-decimal', 'core/root-of-sum', 'fr/vieta-sign', 'eq/pq-sign', 'st/path-add'])}
        await fresh(page, city={'creatures': crea, 'milestones': {'first-house': now, 'first-creature': now, 'ten-creatures': now, 'five-clear': now}}); await stadt(page); await leave_scenes(page); await shot(page, '30-statuen')
        await page.locator('[data-district="ns"]').click(); await page.wait_for_timeout(300); check(await page.get_by_test_id('statue').count() == 1, 'Statue im Botenviertel'); await shot(page, '31-botenviertel')
        await page.go_back(); await page.wait_for_timeout(300); await page.get_by_test_id('open-bestiary').click(); await page.wait_for_timeout(300); await page.locator('[data-creature="ns/sign-bit-ignored"]').scroll_into_view_if_needed(); await shot(page, '32-goldene'); await page.locator('[data-creature="ns/digit-order"]').click(); await page.wait_for_timeout(300); await shot(page, '33-gefangen')
        check(not page.errs, 'keine Fehler in der Konsole', page.errs[:3]); await b.close()
    print('FEHLER' if bad else 'ALLES OK', bad)
asyncio.run(main())
