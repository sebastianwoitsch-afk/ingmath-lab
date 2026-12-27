"""Freies Schmierblatt (360 px): öffnen, Zeilen anlegen, ändern, verschieben, löschen, Text, Prüfung, Zurück-Geste, Schema, Klausur. Bilder nach /tmp/notes.
Vorher /tmp/levels.json mit den Aufgaben der Bereiche fr und eq erzeugen (siehe levels-dump.ts.txt)."""
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/notes'; os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        for theme in ('light', 'dark'):
            b, page = await new(p, theme)
            pick = lambda g, d, m='scratchpad': next(e for e in ALL if e['generatorId'] == g and e['difficulty'] == d and e['mode'] == m)
            N = page.get_by_test_id('notes'); L = N.get_by_test_id('note-line')
            async def look(n): r = await page.evaluate(LOOK); check(r['w'] <= 360 and not r['over'] and not r['err'] and not r['raw'], f'{theme} {n}', r); await page.screenshot(path=f'{OUT}/{theme}-{n}.png')
            async def key(name): await N.locator(f'button[aria-label="{name}"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(120)
            async def line(v): await N.locator('math-field').evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', v); await key('Zeile'); await page.wait_for_timeout(150)
            tones = lambda: L.evaluate_all('(x) => x.map((e) => e.dataset.tone ?? "")')
            await show(page, pick('fr.vieta', 1)); await page.get_by_test_id('open-notes').click(); await page.wait_for_timeout(300); await look('1-leer')
            # über die eigenen Tasten: p · q = …
            await look('2-tasten')
            for k in ('Buchstabe p', 'mal', 'Buchstabe q', 'gleich', '1', 'Komma', '4', 'plus minus'): await key(k)
            v = await N.locator('math-field').evaluate('(f) => f.value'); check('p\\cdot q=1' in v and 'pm' in v, f'{theme} Tasten', v); await N.get_by_role('button', name='≈ abc').dispatch_event('pointerdown'); await page.wait_for_timeout(150); await look('2-tasten-abc')
            await N.locator('math-field').evaluate('(f) => { f.value = "" }')
            for x in ('p\\cdot q=14', 'p+q=9', 'p=2', 'q=7', '2+7=10', '(x+2)(x+7)', '(x-2)(x-7)'): await line(x)
            check(await L.count() == 7, f'{theme} sieben Zeilen'); check(set(await tones()) == {''}, f'{theme} ohne Prüfung keine Rückmeldung', await tones()); await look('3-zeilen')
            await N.get_by_test_id('note-check').click(); await page.wait_for_timeout(400); t = await tones(); check(t == ['ok', 'ok', 'muted', 'ok', 'bad', 'bad', 'ok'], f'{theme} Prüfung', t); await look('4-prüfung')
            await L.nth(4).get_by_role('button').first.click(); await page.wait_for_timeout(200); await look('5-ändern')
            await N.locator('math-field').evaluate('(f) => { f.value = "2+7=9" }'); await key('OK'); await page.wait_for_timeout(300); check((await tones())[4] == 'ok', f'{theme} geändert')
            await L.nth(6).get_by_role('button').first.click(); await N.get_by_role('button', name='Zeile nach oben').click(); await page.wait_for_timeout(300); check((await tones())[5] == 'ok', f'{theme} verschoben', await tones())
            await N.get_by_text('Löschen', exact=True).click(); await page.wait_for_timeout(200); check(await L.count() == 6, f'{theme} gelöscht')
            await N.get_by_text('Rückgängig').click(); await page.wait_for_timeout(200); check(await L.count() == 7, f'{theme} rückgängig')
            await N.get_by_test_id('note-words').click(); await N.get_by_label('Notiz in Worten').fill('Vorzeichen in den Klammern drehen'); await page.keyboard.press('Enter'); await page.wait_for_timeout(300); check(await L.count() == 8, f'{theme} Textzeile'); await look('6-text')
            await N.get_by_test_id('note-words').click(); await N.get_by_test_id('note-take').first.click(); await page.wait_for_timeout(200); v = await N.locator('math-field').evaluate('(f) => f.value'); check('x' in v, f'{theme} Aufgabe übernommen', v)
            await page.go_back(); await page.wait_for_timeout(300); check(await N.count() == 0 and await page.get_by_test_id('open-notes').count() == 1, f'{theme} Zurück-Geste führt zur Aufgabe')
            await look('7-aufgabe'); await page.reload(); await page.wait_for_timeout(600); await page.get_by_role('button', name='Fortsetzen').first.click(); await page.wait_for_timeout(400); await page.get_by_test_id('open-notes').click(); await page.wait_for_timeout(500); check(await L.count() == 8, f'{theme} nach Neuladen da')
            for g, d, m in (('fr.middle-distance', 1, 'scratchpad'), ('fr.middle-exists', 1, 'scratchpad'), ('eq.pq', 3, 'bug-hunt'), ('eq.pq', 3, 'gap-fill')):
                await show(page, pick(g, d, m)); await page.get_by_test_id('open-notes').click(); await page.wait_for_timeout(350); check(await L.count() == 0, f'{theme} {g} {m} leeres Blatt'); await look(f'8-{g}-{m}')
            # Rechenschema: im Bereich Wissen
            await page.evaluate("localStorage.removeItem('ingmath.session.v1')"); await page.reload(); await page.wait_for_timeout(600)
            await page.get_by_role('button', name='Wissen', exact=True).last.click(); await page.get_by_role('tab', name='Rechenschemata').click(); await page.wait_for_timeout(300); await page.get_by_test_id('free-scheme-middle').click(); await page.wait_for_timeout(250); await look('9-schema-karte')
            await page.locator('[data-field=b]').fill('-4'); await page.locator('[data-field=c]').fill('-12'); await page.get_by_test_id('scheme-runner').get_by_test_id('open-notes').click(); await page.wait_for_timeout(300)
            for x in ('(x-6)(x+2)', '(x+6)(x-2)'): await line(x)
            await page.wait_for_timeout(300); check(await tones() == ['ok', 'bad'], f'{theme} Schema', await tones()); await look('9-schema'); await page.go_back(); await page.wait_for_timeout(300); check(await page.locator('[data-field=b]').input_value() == '-4', f'{theme} Schema behält die Zahlen')
            await page.get_by_role('button', name='Schließen').last.click(); await page.wait_for_timeout(200)
            # Klausur: Blatt ja, Prüfung nein
            await page.get_by_role('button', name='Training', exact=True).last.click(); await page.wait_for_timeout(200); await page.get_by_text('Klausur-Simulation').first.click(); await page.wait_for_timeout(300); await page.get_by_role('button', name='Klausur starten').click(); await page.wait_for_timeout(500)
            await look('10-klausur'); await page.get_by_test_id('open-notes').click(); await page.wait_for_timeout(300); check(await N.get_by_test_id('note-check').count() == 0, f'{theme} Klausur ohne Prüfung'); await look('10-klausur-blatt')
            check(not page.errs, 'keine Konsolenfehler', page.errs[:4]); await b.close()
        print('ALLES OK' if not bad else f'FEHLER: {len(bad)} {bad}')
asyncio.run(main())
