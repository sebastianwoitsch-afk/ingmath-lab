"""p45 im Browser (360 px): alle neuen Aufgaben, Zeile übernehmen, Eselsbrücke, Merkzettel mit Druckbild, Vorwarnung. Bilder nach /tmp/personal."""
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/personal'; os.makedirs(OUT, exist_ok=True)
BUGS = """async ([bug, skills]) => { const name = (await indexedDB.databases())[0].name; const db = await new Promise((r) => { const q = indexedDB.open(name); q.onsuccess = () => r(q.result); }); const t = db.transaction('bugEvents', 'readwrite'); for (const h of [5, 30]) t.objectStore('bugEvents').add({ patternId: bug, attemptId: 'x' + h, skillIds: skills, at: Date.now() - h * 3600e3 }); await new Promise((r) => { t.oncomplete = r; }); db.close(); }"""
async def main():
    async with async_playwright() as p:
        for theme in ('light', 'dark'):
            b, page = await new(p, theme); await page.wait_for_timeout(600)
            pick = lambda g, d: next(e for e in ALL if e['generatorId'] == g and e['difficulty'] == d and e['mode'] == 'scratchpad')
            N = page.get_by_test_id('notes'); L = N.get_by_test_id('note-line')
            async def look(n): r = await page.evaluate(LOOK); check(r['w'] <= 360 and not r['over'] and not r['err'] and not r['raw'], f'{theme} {n}', r); await page.screenshot(path=f'{OUT}/{theme}-{n}.png')
            async def key(name): await N.locator(f'button[aria-label="{name}"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(120)
            async def line(v): await N.locator('math-field').evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', v); await key('Zeile'); await page.wait_for_timeout(150)
            for e in [e for e in ALL if e['generatorId'] not in ('fr.vieta', 'eq.pq')]: await show(page, e); await look(f"{e['generatorId']}-{e['difficulty']}")
            # Zeile übernehmen: Schmierblatt → Rechenzeile und → Wertefeld
            for g, d, v, want in (('fr.vieta', 1, '(x-2)(x-7)', 'x-7'), ('gr.nines-root', 1, 'r=5', '5')):
                await show(page, pick(g, d)); await page.get_by_test_id('open-notes').click(); await page.wait_for_timeout(300); await line(v); await L.first.get_by_role('button').first.click(); await page.wait_for_timeout(200); await look(f'zeile-{g}'); await N.get_by_test_id('note-use').click(); await page.wait_for_timeout(500)
                got = await page.locator('math-field').first.evaluate('(f) => f.value'); check(await N.count() == 0 and want in got and 'r=' not in got, f'{theme} {g} übernommen', got)
            # Auswahlaufgabe: kein Feld, also kein Knopf
            await show(page, pick('gr.unit-formula', 1)); await page.get_by_test_id('open-notes').click(); await page.wait_for_timeout(300); await line('a=b'); await L.first.get_by_role('button').first.click(); check(await N.get_by_test_id('note-use').count() == 0, f'{theme} Auswahl ohne Übernehmen')
            # Vorwarnung
            v = pick('fr.vieta', 3); await page.evaluate(BUGS, ['fr/vieta-sign', v['skills']]); await show(page, v); w = page.get_by_test_id('bug-warning'); await page.wait_for_timeout(500); check(await w.count() == 1, f'{theme} Vorwarnung'); await w.locator('summary').click(); await page.wait_for_timeout(150); await look('warnung')
            # Wissen: Eselsbrücke, Nadel, Merkzettel
            await page.evaluate("localStorage.removeItem('ingmath.session.v1')"); await page.reload(); await page.wait_for_timeout(600); await page.get_by_role('button', name='Wissen', exact=True).last.click(); await page.wait_for_timeout(300)
            await page.get_by_role('tab', name='Merkzettel').click(); await page.wait_for_timeout(200); await look('zettel-leer'); await page.get_by_role('tab', name='Karten').click()
            for q in ('Vieta', 'Einheitenprobe', 'Neunerprobe'):
                await page.get_by_label('Wissenskarten durchsuchen').fill(q); await page.get_by_role('button', name=('Mitte und Abstand' if q == 'x' else q)).last.click(); await page.wait_for_timeout(300)
                await page.get_by_test_id('pin').last.click()
                if q == 'Vieta':
                    o = page.get_by_test_id('own-note').last; await o.scroll_into_view_if_needed(); await o.get_by_role('button').click(); await o.get_by_label('Eigene Eselsbrücke').fill('Vorne Summe, hinten Produkt. In den Klammern drehen!'); await page.screenshot(path=f'{OUT}/{theme}-merksatz.png'); await o.get_by_role('button', name='Speichern').click(); await page.wait_for_timeout(250); check('hinten Produkt' in await o.inner_text(), f'{theme} Merksatz gespeichert')
                await page.screenshot(path=f'{OUT}/{theme}-karte-{q}.png'); await page.get_by_label('Karte schließen').last.click(); await page.wait_for_timeout(200)
            await page.get_by_role('tab', name='Rechenschemata').click(); await page.get_by_test_id('free-scheme-middle').click(); await page.wait_for_timeout(200); await page.get_by_test_id('pin').last.click(); await look('schema'); await page.get_by_role('button', name='Schließen').last.click()
            await page.get_by_role('tab', name='Merkzettel').click(); await page.wait_for_timeout(300); P = page.get_by_test_id('pin-entry'); check(await P.count() == 4, f'{theme} vier Einträge', await P.count()); await look('zettel')
            await P.nth(3).get_by_label('Nach oben').click(); await page.wait_for_timeout(250); check('Mitte und Abstand' in await P.nth(2).inner_text(), f'{theme} sortiert')
            await page.emulate_media(media='print'); await page.pdf(path=f'{OUT}/{theme}.pdf', format='A4'); await page.emulate_media(media='screen')
            await page.get_by_role('button', name='Abfragen').click(); await page.wait_for_timeout(150); await look('abfragen'); await P.first.get_by_role('button').click(); await page.wait_for_timeout(150); check('Summe' in await P.first.inner_text(), f'{theme} aufgedeckt')
            await page.reload(); await page.wait_for_timeout(600); await page.get_by_role('button', name='Wissen', exact=True).last.click(); await page.get_by_role('tab', name='Merkzettel').click(); await page.wait_for_timeout(300); check(await P.count() == 4, f'{theme} nach Neuladen da')
            # Tipp zeigt den eigenen Satz
            await show(page, pick('fr.vieta', 1)); await page.get_by_text('Tipp').last.dispatch_event('pointerdown'); await page.wait_for_timeout(400); check(await page.get_by_test_id('own-note-hint').count() == 1, f'{theme} Merksatz beim Tipp'); await look('tipp')
            check(not page.errs, 'keine Konsolenfehler', page.errs[:4]); await b.close()
        print('ALLES OK' if not bad else f'FEHLER: {len(bad)} {bad}')
asyncio.run(main())
