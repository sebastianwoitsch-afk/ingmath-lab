"""Gesamtdurchlauf der übrigen Funktionen (360 px): Einführung, Einstufung, Gesetze-Training, Dashboard,
alle Wissenskarten, alle Labs, Einstellungen, Sicherung, Löser, Lexikon (jede Seite), Lerninhalte."""
import asyncio, json, os
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/phase8a.py').read()
exec(_src[:_src.index('async def main')])
_sw = open('/home/claude/qa/sweep_skills.py').read(); exec(_sw[_sw.index('\nasync def has_keypad'):_sw.index('\nasync def main')])

R = []


def rep(area, ok, detail=''):
    R.append({'area': area, 'ok': ok, 'detail': str(detail)[:300]})
    print(('OK  ' if ok else 'FEHL') + f' {area}: {detail}'[:400], flush=True)


async def overlays(page):
    return await page.locator('.fixed.inset-0.z-40').count()


async def back(page, n=1):
    for _ in range(n):
        await page.evaluate('history.back()')
        await page.wait_for_timeout(350)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=1, is_mobile=True, has_touch=True, accept_downloads=True)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        page.on('console', lambda m: errors.append(f'{m.type}: {m.text[:300]}') if m.type == 'error' and 'relative paths' not in m.text and not m.text.startswith('[    at') else None)
        await page.goto(URL)
        await page.wait_for_timeout(1500)

        # 1 Einführung komplett durchklicken
        steps = 0
        while await page.get_by_role('button', name='Weiter', exact=True).count() and steps < 20:
            await page.get_by_role('button', name='Weiter', exact=True).click(); await page.wait_for_timeout(300); steps += 1
        if await page.get_by_role('button', name='Los geht’s').count():
            await page.get_by_role('button', name='Los geht’s').click(); await page.wait_for_timeout(400)
        rep('Einführung', await page.get_by_role('button', name='Training', exact=True).count() > 0 and not errors, f'{steps} Seiten')

        # 2 Adaptive Sitzung (Tagesplan) mit 6 Aufgaben
        await tab(page, 'Training')
        if await page.get_by_role('button', name='Alle 3 aufnehmen').count():
            await page.get_by_role('button', name='Alle 3 aufnehmen').click(); await page.wait_for_timeout(300)
        start = page.get_by_role('button', name='Sitzung starten', exact=False)
        n_label = await start.first.inner_text() if await start.count() else '-'
        await start.first.click(); await page.wait_for_timeout(1200)
        kinds = []
        for _ in range(14):
            if not await page.locator('button[aria-label="Sitzung beenden"]').count():
                break
            if (await page.locator('header .text-sm').first.inner_text()).startswith('Fertig'):
                break
            k, how = await advance(page)
            kinds.append(f'{k}:{how}')
            if 'HÄNGT' in how:
                break
        done_txt = await page.get_by_text('Aufgaben sicher gelöst').count()
        rep('Tagesplan-Sitzung', done_txt > 0 and not any('HÄNGT' in x for x in kinds), f'{n_label} → {kinds}')
        await end_session(page)
        if await page.get_by_role('button', name='Zurück', exact=True).count():
            await page.get_by_role('button', name='Zurück', exact=True).click(); await page.wait_for_timeout(300)
        await tab(page, 'Training')
        due_txt = await page.locator('text=/fällig|Alles im Plan|Los geht/').first.inner_text()
        rep('Startseite nach Sitzung', True, due_txt)

        # 3 Trainingsmodi über die Modus-Kacheln
        for mode in ['Schmierblatt', 'Bug-Hunt', 'Blitz-Diagnose', 'Zielform', 'Lückentext']:
            await tab(page, 'Training')
            tile = page.locator('button.min-h-24', has_text=mode)
            if not await tile.count():
                rep(f'Modus {mode}', False, 'Kachel fehlt'); continue
            await tile.first.click(); await page.wait_for_timeout(200); await tile.first.click(); await page.wait_for_timeout(1200)
            head = await page.locator('header .text-sm').first.inner_text() if await page.locator('button[aria-label="Sitzung beenden"]').count() else '-'
            k, how = await advance(page) if head != '-' else ('-', 'keine Sitzung')
            rep(f'Modus {mode}', head != '-' and 'HÄNGT' not in how, f'{head} → {how}')
            await end_session(page)
            if await page.get_by_role('button', name='Zurück', exact=True).count():
                await page.get_by_role('button', name='Zurück', exact=True).click(); await page.wait_for_timeout(300)

        # 4 Einstufungstest
        await tab(page, 'Training')
        pl = page.get_by_role('button', name='Einstufungstest machen')
        if not await pl.count():
            await tab(page, 'Mehr')
            pl = page.get_by_role('button', name='Einstufungstest starten')
        if await pl.count():
            await pl.click(); await page.wait_for_timeout(800)
            await page.get_by_role('button', name='Einstufung starten').click(); await page.wait_for_timeout(1000)
            cnt = 0
            for _ in range(25):
                if await page.get_by_role('button', name='Übernehmen', exact=True).count():
                    break
                nb = page.locator('button', has_text='Kann ich')
                if await nb.count():
                    await nb.click(); cnt += 1
                elif await page.get_by_role('button', name='Weiter', exact=True).count():
                    await page.get_by_role('button', name='Weiter', exact=True).click()
                await page.wait_for_timeout(500)
            txt = (await page.locator('body').inner_text())[:240].replace('\n', ' | ')
            await page.screenshot(path='/home/claude/qa/scr-placement.png')
            ok = await page.get_by_role('button', name='Übernehmen', exact=True).count() > 0
            if ok:
                await page.get_by_role('button', name='Übernehmen', exact=True).click(); await page.wait_for_timeout(800)
            rep('Einstufungstest', ok and not errors, f'{cnt} Aufgaben „kann ich nicht“ · {txt}')
            for name in ['Fertig', 'Zum Training', 'Weiter', 'Zurück']:
                if await page.get_by_role('button', name=name, exact=True).count():
                    await page.get_by_role('button', name=name, exact=True).first.click(); await page.wait_for_timeout(400); break
            if await page.locator('button[aria-label="Einstufung beenden"], button[aria-label="Sitzung beenden"]').count():
                await back(page)
                if await page.get_by_role('button', name='Beenden', exact=True).count():
                    await page.get_by_role('button', name='Beenden', exact=True).click()
        else:
            rep('Einstufungstest', False, 'Knopf fehlt')

        # 5 Gesetze-Training
        await tab(page, 'Training')
        fs = page.locator('button', has_text='Formelsammlung')
        if await fs.count():
            await fs.first.click(); await page.wait_for_timeout(1000)
            n = 0
            for _ in range(6):
                if not await law_card(page):
                    break
                await page.get_by_role('button', name='Weiter', exact=True).last.click(); await page.wait_for_timeout(500); n += 1
            rep('Gesetze-Training', n > 0 and not errors, f'{n} Karten wiederholt')
            await page.screenshot(path='/home/claude/qa/scr-laws.png')
            await back(page)
            if await page.get_by_role('button', name='Beenden', exact=True).count():
                await page.get_by_role('button', name='Beenden', exact=True).click()
            await page.wait_for_timeout(400)
        else:
            rep('Gesetze-Training', False, 'kein fälliger Kartenstapel')

        # 6 Dashboard
        await tab(page, 'Dashboard')
        await page.wait_for_timeout(500)
        txt = (await page.locator('main, body').first.inner_text())[:300].replace('\n', ' | ')
        await page.screenshot(path='/home/claude/qa/scr-dashboard.png', full_page=True)
        rep('Dashboard', not errors and await width(page) <= 360, txt)

        # 7 Alle Wissenskarten (pro Modul erste Karte öffnen, dann „Nächste Karte“)
        await tab(page, 'Wissen')
        seen = set()
        bad = []
        modules = await page.locator('section h2, h3').all_inner_texts()
        first_cards = page.locator('button:has(span.w-9)')
        total = await first_cards.count()
        idx = 0
        while idx < total:
            await first_cards.nth(idx).scroll_into_view_if_needed()
            await first_cards.nth(idx).click(); await page.wait_for_timeout(300)
            title0 = await page.locator('header').last.inner_text()
            for _ in range(60):
                t = await page.locator('header').last.inner_text()
                if t in seen and _ > 0:
                    break
                seen.add(t)
                # Herleitung prüfen, falls vorhanden
                if await page.get_by_role('button', name='Herleitung', exact=False).count() and len(seen) % 5 == 0:
                    await page.get_by_role('button', name='Herleitung', exact=False).first.click(); await page.wait_for_timeout(300)
                    if await overlays(page) < 2:
                        bad.append(f'Herleitung {t[:30]}')
                    await back(page)
                if await width(page) > 360:
                    bad.append(f'breit {t[:30]}')
                clip = await page.evaluate("(() => { const el = document.querySelector('.fixed.inset-0.z-40 [class*=\"border-accent/30\"] .math-static'); return el ? el.scrollWidth - el.clientWidth : 0 })()")
                if clip > 2:
                    bad.append(f'abgeschnitten {t[:30]} ({clip}px)')
                nx = page.locator('button[aria-label="Nächste Karte"]')
                if not await nx.count():
                    break
                await nx.click(); await page.wait_for_timeout(120)
            await page.locator('button[aria-label="Karte schließen"]').last.click(); await page.wait_for_timeout(250)
            # zur ersten Karte des nächsten Moduls springen: Karten überspringen, deren Titel schon gesehen
            idx += 1
            while idx < total:
                code = (await first_cards.nth(idx).inner_text()).split('\n')[0]
                if not any(code in s for s in seen):
                    break
                idx += 1
        nlaws = len(seen)
        rep('Wissenskarten', not bad and not errors, f'{nlaws} Karten geöffnet; Probleme {bad[:5]}')

        # 8 Tafeln im Wissen
        for summ in ['kumulierte Binomialverteilung', 'Standardnormalverteilung', 'σ-Regeln', 'Hypothesentest']:
            d = page.locator('details summary', has_text=summ)
            if await d.count():
                await d.first.click(); await page.wait_for_timeout(200)
        rep('Tafeln', await width(page) <= 360 and not errors, 'vier Tafeln aufgeklappt')

        # 9 Alle Labs
        await tab(page, 'Labs')
        labs = page.locator('button:has(div)')
        names = [t.split('\n')[0] for t in await page.locator('main button, .px-4 button').all_inner_texts() if t.strip()]
        lab_btns = page.locator('.px-4 > div button')
        n = await lab_btns.count()
        lab_bad = []
        for i in range(n):
            await tab(page, 'Labs')
            bt = lab_btns.nth(i)
            name = (await bt.inner_text()).split('\n')[0]
            await bt.scroll_into_view_if_needed(); await bt.click(); await page.wait_for_timeout(500)
            sliders = page.locator('input[type=range]')
            ns = await sliders.count()
            for k in range(ns):
                s = sliders.nth(k)
                for v in ['min', 'max']:
                    await s.evaluate(f"(el) => {{ const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, el.{v}); el.dispatchEvent(new Event('input', {{bubbles:true}})); el.dispatchEvent(new Event('change', {{bubbles:true}})); }}")
                    await page.wait_for_timeout(60)
            nanv = await page.evaluate("document.body.innerText.includes('NaN') || document.body.innerText.includes('undefined') || document.body.innerText.includes('Infinity')")
            if nanv or await width(page) > 360:
                lab_bad.append(f'{name}: NaN/undefined' if nanv else f'{name}: breit')
                await page.screenshot(path=f'/home/claude/qa/scr-lab-{i}.png')
            await back(page)
        rep('Labs', not lab_bad and not errors, f'{n} Labs mit Reglern an Min/Max; Probleme {lab_bad}')

        # 10 Einstellungen
        await tab(page, 'Mehr')
        boxes = page.locator('input[type=checkbox]')
        nb = await boxes.count()
        for k in range(nb):
            await boxes.nth(k).click(); await page.wait_for_timeout(100); await boxes.nth(k).click(); await page.wait_for_timeout(100)
        ranges = page.locator('input[type=range]')
        for k in range(await ranges.count()):
            await ranges.nth(k).evaluate("(el) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(el, el.max); el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true})); }")
        seg = page.locator('[role="radiogroup"] button, .grid button')
        await page.get_by_role('button', name='Einführung ansehen').click(); await page.wait_for_timeout(300)
        intro = await page.get_by_role('button', name='Weiter', exact=True).count()
        for _ in range(20):
            if await page.get_by_role('button', name='Los geht’s').count():
                await page.get_by_role('button', name='Los geht’s').click(); break
            if await page.get_by_role('button', name='Weiter', exact=True).count():
                await page.get_by_role('button', name='Weiter', exact=True).click(); await page.wait_for_timeout(200)
        rep('Einstellungen', not errors and await width(page) <= 360, f'{nb} Schalter, Regler auf Max, Einführung {intro > 0}')

        # 11 Sicherung exportieren und wieder importieren
        try:
            async with page.expect_download(timeout=8000) as dl:
                await page.get_by_role('button', name='⬇ Als JSON exportieren').click()
            d = await dl.value
            path = '/tmp/ingmath-backup.json'
            await d.save_as(path)
            size = os.path.getsize(path)
            data = json.load(open(path))
            keys = list(data.keys())[:8]
            await page.locator('input[type=file]').set_input_files(path)
            await page.wait_for_timeout(900)
            msg = await page.locator('p.text-accent').last.inner_text() if await page.locator('p.text-accent').count() else '-'
            rep('Sicherung', size > 500 and not errors, f'{size} Bytes, Schlüssel {keys}; Import: {msg}')
        except Exception as e:
            rep('Sicherung', False, str(e)[:200])

        # 12 Lerninhalte öffnen und schließen
        await page.locator('button', has_text='Lerninhalte').first.click(); await page.wait_for_timeout(400)
        cnt = await page.locator('[data-testid="content-counts"]').inner_text()
        await page.get_by_role('button', name='Lerninhalte schließen').click(); await page.wait_for_timeout(300)
        rep('Lerninhalte', not errors, cnt)

        # 13 Löser: alle Beispiele
        await tab(page, 'Training')
        await page.screenshot(path='/home/claude/qa/scr-before-solver.png')
        await page.locator('button', has_text='Eigene Aufgabe lösen').first.click(timeout=5000); await page.wait_for_timeout(600)
        ex_sel = 'button.min-h-9.rounded-full'
        nex = await page.locator(ex_sel).count()
        solver_bad = []
        for k in range(nex):
            if k > 0:
                await page.get_by_role('button', name='Löser schließen').click(); await page.wait_for_timeout(300)
                await page.locator('button', has_text='Eigene Aufgabe lösen').first.click(); await page.wait_for_timeout(500)
            bt = page.locator(ex_sel).nth(k)
            lbl = (await bt.get_attribute('class')) and (await bt.inner_text()).strip()[:30]
            await bt.click(); await page.wait_for_timeout(300)
            await page.get_by_role('button', name='Lösung anzeigen').click(); await page.wait_for_timeout(1500)
            body = await page.locator('body').inner_text()
            if 'Lösungsweg' not in body and 'Weg 1' not in body:
                solver_bad.append(f'{k}:{lbl}')
                await page.screenshot(path=f'/home/claude/qa/scr-solver-{k}.png')
            if await width(page) > 360:
                solver_bad.append(f'{k} breit')
        rep('Löser', not solver_bad and not errors, f'{nex} Beispiele; ohne Lösungsweg: {solver_bad}')
        await page.get_by_role('button', name='Löser schließen').click(); await page.wait_for_timeout(300)

        # 14 Lexikon: jede Eintrags-, Bereichs- und Skill-Seite
        await tab(page, 'Wissen')
        await page.get_by_role('tab', name='Lexikon').click(); await page.wait_for_timeout(400)
        ids = list(dict.fromkeys([await x.get_attribute('data-entry') for x in await page.locator('[data-entry]').all()]))
        lex_bad = []
        for eid in ids:
            el = page.locator(f'[data-entry="{eid}"]').first
            await el.scroll_into_view_if_needed(); await el.click(); await page.wait_for_timeout(150)
            if not await page.locator('[data-testid="entry-page"]').count():
                lex_bad.append(eid)
            elif await width(page) > 360:
                lex_bad.append(eid + ' breit')
            await back(page)
        areas = [await x.get_attribute('data-area') for x in await page.locator('[data-area]').all()]
        nskill = 0
        for a in areas:
            await page.locator(f'[data-area="{a}"]').click(); await page.wait_for_timeout(300)
            links = [await x.get_attribute('data-skill-link') for x in await page.locator('[data-testid="area-page"] [data-skill-link]').all()]
            for sid in links:
                await page.locator(f'[data-testid="area-page"] [data-skill-link="{sid}"]').click(); await page.wait_for_timeout(150)
                if not await page.locator('[data-testid="skill-page"]').count():
                    lex_bad.append('skill ' + sid)
                nskill += 1
                await back(page)
            await back(page)
        rep('Lexikon', not lex_bad and not errors, f'{len(ids)} Einträge, {len(areas)} Bereiche, {nskill} Skill-Seiten; Probleme {lex_bad[:6]}')

        rep('Konsole', not errors, errors[:5])
        json.dump(R, open('/tmp/screens.json', 'w'), ensure_ascii=False, indent=1)
        await b.close()


asyncio.run(main())
