"""p51 (360 px): Lernfeld-Seite, Schätzen, „verrechnet“, Hilfe, Probe, Werkstatt, Feldrunde, Anpassen, Schalter, Große Aufträge, Riese, Wappen, zweite Jagdstufe. Bilder nach /tmp/field."""
import asyncio, json, os
_c = open('/home/claude/ingmath-lab/qa/city.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/field'; os.makedirs(OUT, exist_ok=True)
GR = ['signed', 'order', 'divisors', 'decimals', 'rounding', 'fraction-percent', 'percent', 'rule-of-three', 'powers-of-ten', 'units', 'quick-times', 'mean', 'nines', 'plausible', 'unit-check']
def grow(id, now): r = row('gr.' + id, 50, now + 9 * DAY, now); r['fsrs']['level'] = 4; return r
async def ex(page): return await page.evaluate("JSON.parse(localStorage.getItem('ingmath.session.v1')||'{}').exercise")
async def enter(page, latex):
    await page.locator('math-field').first.evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', latex)
    await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(300)
async def state(page): return await page.evaluate(READ)
async def task(page, gen, size, skill, level=4):
    """Startet genau diese Aufgabe über eine gespeicherte Sitzung."""
    item = {'skillId': skill, 'generatorId': gen, 'mode': 'scratchpad', 'difficulty': level, 'reason': 'practice', 'size': size}
    await page.evaluate("(i) => { localStorage.setItem('ingmath.session.v1', JSON.stringify({ v: 1, savedAt: Date.now(), items: [i, i], index: 0, results: [] })); localStorage.removeItem('ingmath.draft.v1'); }", item)
    await page.reload(); await page.wait_for_timeout(900)
    await page.get_by_role('button', name='Fortsetzen').first.click(); await page.wait_for_timeout(600)
    b = page.get_by_role('button', name='Kenne ich schon – zur Aufgabe')
    if await b.count(): await b.click(); await page.wait_for_timeout(250)
    return await ex(page)
async def main():
    async with async_playwright() as p:
        now = int(__import__('time').time() * 1000)
        for theme in ('dark', 'light'):
            b, page = await new(p, theme)
            dash = page.locator('nav button', has_text='Dashboard')
            # leer
            await dash.click(); await page.wait_for_timeout(300); await page.get_by_test_id('field-card-gr').click(); await page.wait_for_timeout(400)
            check(await page.get_by_test_id('field-empty').count() == 1, 'ohne geübte Skills: Hinweis statt Ringe'); await shot(page, f'{theme}-01-leer'); await page.go_back(); await page.wait_for_timeout(300)
            await page.evaluate(SEED, [[grow(i, now) for i in GR], {}]); await page.reload(); await page.wait_for_timeout(1200)
            await dash.click(); await page.wait_for_timeout(400); await shot(page, f'{theme}-02-dashboard'); await page.get_by_test_id('field-card-gr').click(); await page.wait_for_timeout(500)
            await shot(page, f'{theme}-03-feld'); await width_ok(page, 'Lernfeld')
            check(await page.get_by_test_id('ring-calc').count() == 1 and 'von 13' in await page.get_by_test_id('ring-help').inner_text(), 'drei Ringe')
            await page.get_by_test_id('field-all').click(); await page.wait_for_timeout(200); await page.get_by_test_id('field-list').scroll_into_view_if_needed(); await shot(page, f'{theme}-04-liste'); await width_ok(page, 'Liste')
            # Hilfe aus der Liste mit Beispielzahlen
            await page.locator('[data-cell="sign-turn"]').click(); await page.wait_for_timeout(300); await page.get_by_test_id('scheme-example').click(); await page.get_by_role('button', name='Los geht').click(); await page.wait_for_timeout(200); await shot(page, f'{theme}-05-hilfe')
            for _ in range(6):
                if await page.get_by_test_id('scheme-result').count(): break
                o = page.locator('[data-scheme-option="right"]')
                if await o.count(): await o.first.click()
                else:
                    for _i in range(2): await page.get_by_test_id('scheme-value').fill('1'); await page.get_by_test_id('scheme-check').click(); await page.wait_for_timeout(80)
                    await page.get_by_role('button', name='Zeig mir den Wert').click()
                await page.wait_for_timeout(150)
            await page.wait_for_timeout(400); await shot(page, f'{theme}-06-hilfe-fertig'); check('sign-turn' in (await state(page))['settings']['field']['helps'], 'ausprobierte Hilfe zählt')
            await page.go_back(); await page.wait_for_timeout(400); check('1' == (await page.get_by_test_id('ring-help').locator('text').first.text_content()).strip(), 'Ring Hilfen wächst')
            # Nächster Schritt
            await page.get_by_test_id('field-start').scroll_into_view_if_needed(); await page.get_by_test_id('field-start').click(); await page.wait_for_timeout(700); e = await ex(page); check(bool(e) and not e.get('size'), 'nächster Schritt startet kleine Aufgaben', e and e['generatorId'])
            # große Aufgabe: schätzen, verrechnen, Hilfe, Probe
            for _ in range(8):
                e = await task(page, 'gr.times-teens', 'big', 'gr.quick-times')
                if e.get('estimate'): break
            check(e['size'] == 'big' and bool(e.get('estimate')), 'große Aufgabe mit Schätzfrage', e['instruction']); await shot(page, f'{theme}-10-schaetzen'); await width_ok(page, 'Schätzen')
            await page.locator('[data-estimate="wrong"]').first.click(); await page.wait_for_timeout(200); check(await page.get_by_test_id('estimate-result').count() == 1, 'falsch geschätzt: nur ein Hinweis'); await shot(page, f'{theme}-11-geschaetzt')
            ans = int(e['table']['cells'][0][0]['answer']['num']); digits = str(ans); k = 1; near = int(digits[:k] + ('7' if digits[k] != '7' else '6') + digits[k+1:])
            wrongs = [m['value']['num'] / m['value']['den'] for m in e['table']['cells'][0][0].get('mistakes', [])]
            if near in wrongs: near = int(digits[:k] + '2' + digits[k+1:])
            await enter(page, str(near)); t = await page.locator('main, body').first.inner_text(); check('Weg richtig' in t and 'Dein Lernstand bleibt' in t, 'verrechnet: zweiter Versuch', [near, ans]); await shot(page, f'{theme}-12-verrechnet')
            await page.get_by_test_id('task-help').click(); await page.wait_for_timeout(300); await shot(page, f'{theme}-13-hilfe'); await page.go_back(); await page.wait_for_timeout(300)
            await enter(page, str(ans)); await page.get_by_test_id('proof').locator('summary').click(); await page.wait_for_timeout(200); await shot(page, f'{theme}-14-probe')
            a0 = (await state(page))['attempts']; await page.get_by_role('button', name='Weiter', exact=True).last.click(); await page.wait_for_timeout(900)
            s = await state(page); f = s['settings']['field']; check(f['done'].get('gr.times-teens', 0) & 2 and f['skills']['gr.quick-times']['big'] == 1 and s['attempts'] == a0 + 1, 'große Aufgabe verbucht', f['skills'].get('gr.quick-times'))
            # Werkstatt mit Rechner
            e = await task(page, 'gr.decimal-calc', 'shop', 'gr.decimals'); await shot(page, f'{theme}-15-werkstatt'); await width_ok(page, 'Werkstatt'); await page.get_by_test_id('task-calc').click(); await page.wait_for_timeout(400); await shot(page, f'{theme}-16-rechner'); await page.go_back(); await page.wait_for_timeout(300)
            check((await ex(page))['id'] == e['id'], 'Aufgabe bleibt nach dem Rechner stehen')
            # Auswahl mit großen Zahlen und Jagdaufgabe
            e = await task(page, 'gr.plausible-pick', 'big', 'gr.plausible'); await shot(page, f'{theme}-17-auswahl'); await width_ok(page, 'Auswahl')
            e = await task(page, 'gr.trap-zeros-half', 'big', 'gr.powers-of-ten'); await shot(page, f'{theme}-18-riese-aufgabe')
            e = await task(page, 'gr.unit-result', 'shop', 'gr.unit-check'); await shot(page, f'{theme}-19-kran'); await width_ok(page, 'Kran')
            # Feldrunde
            await page.evaluate("localStorage.removeItem('ingmath.session.v1')"); await page.reload(); await page.wait_for_timeout(900); await dash.click(); await page.get_by_test_id('field-card-gr').click(); await page.wait_for_timeout(300)
            await page.get_by_test_id('field-round-3').click(); await page.wait_for_timeout(700)
            sess = await page.evaluate("JSON.parse(localStorage.getItem('ingmath.session.v1')||'{}').items"); check(len(sess) == 3 and len({i['skillId'] for i in sess}) == 3, 'Feldrunde mit drei Skills', [i['generatorId'] for i in sess])
            for _ in range(8):
                if await page.get_by_text('Sitzung geschafft').count(): break
                if not await solve(page): await advance(page)
                await page.wait_for_timeout(200)
            check(await page.get_by_text('Sitzung geschafft').count() == 1, 'Feldrunde zu Ende gespielt'); await shot(page, f'{theme}-20-ende')
            await page.evaluate("localStorage.removeItem('ingmath.session.v1')"); await page.reload(); await page.wait_for_timeout(900)
            # Anpassen auf der Skill-Seite
            await dash.click(); await page.get_by_test_id('field-card-gr').click(); await page.wait_for_timeout(300); await page.get_by_test_id('field-all').click(); await page.get_by_test_id('field-list').locator('button', has_text='Rechenreihenfolge').first.click(); await page.wait_for_timeout(300)
            await page.get_by_test_id('size-picker').locator('summary').click(); await page.get_by_role('button', name='Werkstatt', exact=True).click(); await page.wait_for_timeout(200); await shot(page, f'{theme}-21-anpassen')
            check((await state(page))['settings']['field']['skills']['gr.order']['pin'] == 'shop', 'Größe von Hand gewählt')
            await page.get_by_role('button', name='Üben', exact=True).click(); await page.wait_for_timeout(800); e = await ex(page); check(e.get('size') == 'shop', 'gewählte Größe kommt sofort', e['instruction'][:80])
            # Schalter unter Mehr
            await page.evaluate("localStorage.removeItem('ingmath.session.v1')"); await page.reload(); await page.wait_for_timeout(900); await page.locator('nav button', has_text='Mehr').click(); await page.wait_for_timeout(300); sw = page.get_by_test_id('big-numbers'); await sw.scroll_into_view_if_needed(); await sw.click(); await page.wait_for_timeout(200); await shot(page, f'{theme}-22-schalter')
            s = await state(page); check(s['settings']['bigNumbers'] is False and s['settings']['field']['skills']['gr.order']['pin'] == 'shop', 'Schalter aus, Stand bleibt'); await dash.click(); await page.get_by_test_id('field-card-gr').click(); await page.wait_for_timeout(300); await page.get_by_test_id('field-all').click(); check(await page.get_by_test_id('field-list').get_by_text('Große Zahlen').count() == 0, 'ohne große Zahlen: nur kleine im Feld'); await page.go_back(); await page.wait_for_timeout(200)
            # Stadt
            f = (await state(page))['settings']['field']; f['skills'] = {**f['skills'], **{'gr.' + i: {'big': 4} for i in GR}}; await page.evaluate(SEED, [[], {'settings': {'bigNumbers': True, 'field': f}}]); await page.reload(); await page.wait_for_timeout(900)
            await stadt(page); await page.get_by_role('button', name='Stadt gründen').click(); await page.wait_for_timeout(900); await scenes(page)
            order = {'id': 'x', 'title': 'Der neue Speicher', 'district': 'gr', 'stages': [{'skillId': 'gr.order', 'final': False}, {'skillId': 'gr.percent', 'final': True}], 'done': 0, 'clean': True, 'earned': 0, 'size': 'big'}
            cr = (await state(page))['city'].get('creatures') or {}
            await page.evaluate(SEED, [[], {'city': {'orders': [order], 'creatures': {'gr/zero-lost': {'seen': now, 'hits': 1, 'at': 'gr.quick-times'}, 'gr/cut-off': {'seen': now, 'hits': 0, 'caught': now}}}}]); await page.reload(); await page.wait_for_timeout(900); await stadt(page); await scenes(page)
            check('crest-gr-bronze' in (await state(page))['city']['milestones'], 'Wappen in Bronze verliehen'); m = page.locator('[data-district="gr"]'); await m.scroll_into_view_if_needed(); await page.wait_for_timeout(300); await shot(page, f'{theme}-30-karte'); check(await page.get_by_test_id('map-giant').count() == 1 and await page.get_by_test_id('map-crest').count() == 1, 'Riese und Banner auf der Karte')
            await m.click(); await page.wait_for_timeout(500); await shot(page, f'{theme}-31-viertel'); await width_ok(page, 'Altstadt'); check(await page.get_by_test_id('crest').count() == 1 and await page.get_by_test_id('field-card-gr').count() == 1, 'Banner und Lernfeld im Viertel')
            g = page.locator('[data-house="gr.quick-times"]'); await g.scroll_into_view_if_needed(); await page.wait_for_timeout(200); check(await page.get_by_test_id('giant').count() == 1, 'Riese hinter dem Haus'); await page.wait_for_timeout(200); await shot(page, f'{theme}-32-riese'); await g.click(); await page.wait_for_timeout(300); await page.get_by_test_id('house-creature').click(); await page.wait_for_timeout(300); await shot(page, f'{theme}-33-riese-seite'); check(await page.get_by_test_id('giant-hint').count() == 1, 'Riese erklärt sich')
            await page.get_by_test_id('hunt').click(); await page.wait_for_timeout(800); e = await ex(page); check(e.get('size') == 'big' and e['generatorId'] == 'gr.trap-zero-lost', 'Jagd auf den Riesen', e['instruction']); await play(page); await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500); await scenes(page)
            back = page.get_by_role('button', name='Zur Stadtkarte')
            if await back.count(): await back.click(); await page.wait_for_timeout(300)
            await page.get_by_test_id('open-bestiary').click(); await page.wait_for_timeout(300); await page.locator('[data-creature="gr/cut-off"]').click(); await page.wait_for_timeout(300); await shot(page, f'{theme}-34-stufe2'); await page.get_by_test_id('hunt-big').click(); await page.wait_for_timeout(800)
            for _ in range(5):
                if await page.get_by_test_id('job-result').count(): break
                await solve(page)
            check(bool((await state(page))['city']['creatures']['gr/cut-off'].get('big')), 'zweite Jagdstufe geschafft'); await shot(page, f'{theme}-35-ergebnis'); await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500); await scenes(page)
            await page.get_by_test_id('crane').first.scroll_into_view_if_needed(); await shot(page, f'{theme}-36-auftrag'); await page.get_by_test_id('stage').first.click(); await page.wait_for_timeout(800); e = await ex(page); check(e.get('size') == 'big', 'Großer Auftrag mit großen Zahlen', e['instruction'][:80]); await shot(page, f'{theme}-37-auftrag-aufgabe')
            check(not page.errs, 'keine Konsolenfehler', page.errs[:4]); await b.close()
        print('ALLES OK' if not bad else f'FEHLER: {bad}')
asyncio.run(main())
