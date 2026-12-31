"""Lieferung 4a (360 px): Bank, Jahrmarkt, Handelsschiff, Scheine, Bewohner, Großprojekt, Klausurtermin, Rückkehr. Bilder nach /tmp/city4."""
import re
import asyncio, os
_c = open('/home/claude/ingmath-lab/qa/city3.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/city4'; os.makedirs(OUT, exist_ok=True)
async def etappe(page):
    for _ in range(16):
        if await page.get_by_test_id('job-result').count(): return
        await step(page)

async def main():
    async with async_playwright() as p:
        now = int(__import__('time').time() * 1000)
        for theme in ('dark', 'light'):
            b, page = await new(p, theme)
            ids = await page.evaluate("[...document.querySelectorAll('[data-skill]')].map(x => x.dataset.skill)")
            rows = [row(i, 45, now + (1 + k % 20) * DAY, now) for k, i in enumerate(ids)]
            await fresh(page, rows=rows); await stadt(page); await page.get_by_role('button', name='Stadt gründen').click(); await page.wait_for_timeout(900); await scenes(page)
            seen = (await city(page))['seen']
            await fresh(page, city={'coins': 400000, 'seen': seen}); await stadt(page); await scenes(page)
            c = await city(page); check(len(c.get('residents', {})) == 39, 'alle Bewohner eingezogen', len(c.get('residents', {})))
            await shot(page, f'{theme}-01-karte'); await page.get_by_test_id('open-bank').scroll_into_view_if_needed(); await shot(page, f'{theme}-02-kacheln'); await width_ok(page, 'Stadt')
            # Bank
            await tap(page, 'open-bank'); await scenes(page); await tap(page, 'rate-compound')
            r = page.locator('input[type=range]'); await r.nth(0).fill('13'); await r.nth(1).fill('100'); await page.wait_for_timeout(200); await shot(page, f'{theme}-03-bank'); await width_ok(page, 'Bank')
            await tap(page, 'deposit-go'); c = await city(page); d = c['bank']; check(d['days'] == 13 and d['kind'] == 'compound' and c['coins'] == 400000 - d['amount'], 'angelegt', d); await shot(page, f'{theme}-04-anlage')
            await tap(page, 'cancel'); await shot(page, f'{theme}-05-kuendigen'); await tap(page, 'cancel-sure'); check((await city(page))['coins'] == 400000, 'gekündigt ohne Zinsen')
            await back(page); await fresh(page, city={'bank': {'kind': 'fixed', 'amount': 1000, 'days': 7, 'start': now - 8 * DAY}}); await stadt(page); await scenes(page); check('bereit' in await page.get_by_test_id('open-bank').inner_text(), 'Kachel meldet Auszahlung')
            await tap(page, 'open-bank'); await tap(page, 'payout'); check((await city(page))['coins'] == 401140, '1 140 ausgezahlt', (await city(page))['coins']); await back(page)
            # Jahrmarkt über die Karte
            await page.locator('main').evaluate('e => e.scrollTo(0,0)'); await tap(page, 'map-fair'); await scenes(page); await shot(page, f'{theme}-06-jahrmarkt'); await width_ok(page, 'Jahrmarkt')
            booths = page.get_by_test_id('booth')
            # Rechenhilfe: Schritte bis zum Ende, Themenkarte liegt obenauf, danach geht es an derselben Stelle weiter
            for i in range(3):
                x = booths.nth(i); await x.get_by_test_id('open-coach').click()
                for _ in range(8):
                    if await x.get_by_test_id('coach-end').count(): break
                    await x.get_by_test_id('coach-value').fill('999'); await x.get_by_test_id('coach-check').click(); await x.get_by_test_id('coach-check').click()
                    tip = await x.get_by_test_id('coach-tip').inner_text()
                    if i == 0 and _ == 0: await x.scroll_into_view_if_needed(); await shot(page, f'{theme}-06b-hilfe')
                    for n in reversed(re.findall(r'\d+(?:,\d+)?', tip)):
                        await x.get_by_test_id('coach-value').fill(n); before = await x.locator('[data-testid=fair-coach] li').count(); await x.get_by_test_id('coach-check').click(); await page.wait_for_timeout(60)
                        if await x.locator('[data-testid=fair-coach] li').count() > before: break
                check(await x.get_by_test_id('coach-end').count() == 1, f'Rechenhilfe Bude {i + 1} bis zum Ende')
            await booths.nth(0).get_by_test_id('coach-end').scroll_into_view_if_needed(); await shot(page, f'{theme}-06c-ende'); await width_ok(page, 'Rechenhilfe')
            await booths.nth(0).get_by_text('Zum Nachlesen').click(); await page.wait_for_timeout(500); await shot(page, f'{theme}-06d-karte'); await back(page); await page.wait_for_timeout(300)
            check(await booths.nth(0).get_by_test_id('coach-end').is_visible(), 'nach der Themenkarte zurück an der Bude')
            for i, (v, s) in enumerate([('bad', '1'), ('fair', '0'), ('good', '1')]):
                x = booths.nth(i); await x.get_by_test_id(f'judge-{v}').click(); await page.wait_for_timeout(250)
                if i == 0: await shot(page, f'{theme}-07-einsatz')
                await x.get_by_test_id(f'stake-{s}').click(); await page.wait_for_timeout(300)
            await booths.nth(0).scroll_into_view_if_needed(); await shot(page, f'{theme}-08-aufgeloest'); await booths.nth(2).scroll_into_view_if_needed(); await shot(page, f'{theme}-09-aufgeloest')
            f = (await city(page))['fair']['rounds']; check(len(f) == 3 and all('result' in r for r in f.values()) and sum(r['result']['hours'] for r in f.values()) == 2, 'drei Buden, 2 Stadtstunden Einsatz', f)
            for i in range(3): print('   ', (await booths.nth(i).get_by_test_id('result').inner_text()).replace('\n', ' ')[:170])
            await back(page); await page.wait_for_timeout(200); check('morgen' in await page.get_by_test_id('open-fair').inner_text(), 'Kachel: morgen wieder')
            # Schiff
            await page.locator('main').evaluate('e => e.scrollTo(0,0)'); await tap(page, 'map-ship'); await scenes(page); await shot(page, f'{theme}-10-schiff'); await width_ok(page, 'Schiff')
            o = page.get_by_test_id('offer'); deals = [await o.nth(i).get_attribute('data-deal') for i in range(3)]; check(sorted(deals) == ['cheap', 'dear', 'normal'], 'günstig, normal, teuer', deals)
            for i in range(3): await o.nth(i).get_by_test_id('buy').click(); await page.wait_for_timeout(250)
            check(await page.get_by_test_id('bought').count() == 3, 'alle drei gekauft'); await shot(page, f'{theme}-11-gekauft'); await page.get_by_test_id('passes').scroll_into_view_if_needed(); await shot(page, f'{theme}-12-lager'); await back(page)
            # Bewohner
            await tap(page, 'open-people'); await scenes(page); await page.locator('[data-resident="st-otto"] button').first.click(); await page.wait_for_timeout(250); await shot(page, f'{theme}-13-bewohner'); await width_ok(page, 'Bewohner')
            await tap(page, 'grant'); await tap(page, 'grant'); check(await page.get_by_test_id('story').count() == 2, 'zwei Geschichten'); await shot(page, f'{theme}-14-geschichten')
            for d_ in ('fr', 'ns'): await page.locator(f'[data-resident^="{d_}-"]').nth(1).scroll_into_view_if_needed(); await shot(page, f'{theme}-15-{d_}')
            c = await city(page); check(c['residents']['st-otto']['wishes'] == 2 and c['stock'].get('fountain', 0) >= 1, 'Dankeschön im Lager', c.get('stock')); await back(page)
            await page.locator('[data-district="st"]').click(); await page.wait_for_timeout(500); await shot(page, f'{theme}-16-viertel'); await width_ok(page, 'Viertel'); await page.get_by_test_id('people').locator('button').nth(1).click(); await page.wait_for_timeout(300); check(await page.get_by_test_id('wish').count() == 1, 'Bewohner aus dem Viertel öffnen'); await back(page); await back(page)
            # Großprojekt mit Hinweis-Schein
            await page.get_by_test_id('take-big').scroll_into_view_if_needed(); await shot(page, f'{theme}-17-grossprojekt'); await tap(page, 'take-big'); c = await city(page); big = next(o for o in c['orders'] if o.get('big')); check(len(big['stages']) == 5, 'fünf Etappen')
            await fresh(page, city={'passes': {'hint1': [5, 5], 'hint2': [], 'hint3': [], 'insurance': [5]}}); await stadt(page); await scenes(page)
            await page.get_by_test_id('stage').first.click(); await page.wait_for_timeout(900); await shot(page, f'{theme}-18-etappe')
            used = False
            for _ in range(8):
                h = page.locator('button[aria-label="Hinweis"]')
                if await h.count():
                    await h.last.dispatch_event('pointerdown'); await page.wait_for_timeout(400)
                    if await page.get_by_test_id('use-pass').count():
                        await shot(page, f'{theme}-19-schein'); coins = (await city(page))['coins']; await tap(page, 'use-pass'); c = await city(page); used = c['coins'] == coins and len(c['passes']['hint1']) == 1
                        check(await page.get_by_text('Hinweis Stufe 1').count() >= 1 or used, 'Hinweis erscheint'); break
                if await page.get_by_test_id('job-result').count(): break
                await step(page)
            check(used, 'Hinweis-Schein eingelöst, keine Münzen')
            await etappe(page); await shot(page, f'{theme}-20-etappe-ende'); t = await page.get_by_test_id('job-result').inner_text(); print('   ', t.replace('\n', ' ')[:140]); await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500)
            # letzte Etappe, Versicherung mit Schein
            done = {**big, 'done': 4, 'earned': 100}; await fresh(page, city={'orders': [done], 'blueprints': 0}); await stadt(page); await scenes(page); await page.get_by_test_id('stage').first.click(); await page.wait_for_timeout(400)
            if await page.get_by_test_id('risk-1').is_enabled():
                await tap(page, 'risk-1'); check(await page.get_by_test_id('insurance-pass').count() == 1, 'Versicherungsschein wird angeboten'); await page.get_by_test_id('insure').scroll_into_view_if_needed(); await shot(page, f'{theme}-21-versicherung'); await tap(page, 'risk-0')
            for _ in range(5):
                await tap(page, 'begin-acceptance'); await page.wait_for_timeout(700); await etappe(page)
                if await page.get_by_test_id('big-gift').count(): break
                await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500); await scenes(page); await page.get_by_test_id('stage').first.click(); await page.wait_for_timeout(400)
            c = await city(page); check(await page.get_by_test_id('big-gift').count() == 1 and c.get('blueprints') == 1 and c.get('bigDone') == 1, 'Großprojekt fertig, Blaupause', (c.get('blueprints'), c.get('bigDone'))); await shot(page, f'{theme}-22-richtfest')
            if await page.get_by_test_id('job-result').count(): await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500); await scenes(page)
            await page.locator('main').evaluate('e => e.scrollTo(0,0)'); check(await page.get_by_test_id('wreath').count() == 1, 'Richtkranz'); await shot(page, f'{theme}-23-kranz')
            # Klausurtermin
            await page.get_by_test_id('town-hall').click(); await page.wait_for_timeout(300); await page.get_by_test_id('exam-date').scroll_into_view_if_needed(); await tap(page, 'exam-edit'); await page.get_by_test_id('exam-day').fill(__import__('datetime').date.fromordinal(__import__('datetime').date.today().toordinal() + 23).isoformat()); await tap(page, 'exam-ns'); await shot(page, f'{theme}-24-termin'); await width_ok(page, 'Termin'); await tap(page, 'exam-save')
            check('in 23 Tagen' in await page.get_by_test_id('exam-date').inner_text(), 'Termin steht', await page.get_by_test_id('exam-date').inner_text()); await shot(page, f'{theme}-25-termin'); await back(page)
            await fresh(page, city={'orders': [], 'offersTaken': {'day': '', 'ids': []}, 'bigWeek': ''}); await stadt(page); await scenes(page); await page.get_by_test_id('take-big').scroll_into_view_if_needed(); await shot(page, f'{theme}-26-auftraege')
            tt = await page.evaluate("[...document.querySelectorAll('[data-testid=order] ol li:last-child')].map(x => x.innerText)"); print('   ', tt)
            # Rückkehr
            rows2 = [row(i, 45, now - (3 + k % 9) * DAY, now) for k, i in enumerate(ids)]
            await fresh(page, rows=rows2); await stadt(page); await scenes(page); check(await page.get_by_test_id('comeback').locator('[data-comeback]').count() == 3, 'drei wichtigste Häuser'); await page.get_by_test_id('comeback').scroll_into_view_if_needed(); await shot(page, f'{theme}-27-rueckkehr'); await width_ok(page, 'Rückkehr')
            await tap(page, 'comeback-go'); await page.wait_for_timeout(600); await etappe(page); check(await page.get_by_test_id('next-stage').count() == 1, 'danach folgen zwei weitere Etappen')
            check(not page.errs, f'keine Fehler in der Konsole ({theme})', page.errs[:3]); await b.close()
    print('FEHLER' if bad else 'ALLES OK', bad)
if __name__ == '__main__': asyncio.run(main())
