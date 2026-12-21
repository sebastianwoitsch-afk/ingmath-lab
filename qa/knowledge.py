"""Phase-4-Durchlauf: Wissen-Tab, Karte, Herleitung, Hinweis, Mini-Lektion."""
import asyncio, re, time
from playwright.async_api import async_playwright

URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'
OUT = '/home/claude/qa'


async def key(page, label):
    await page.locator(f'button[aria-label="{label}"]').last.dispatch_event('pointerdown')
    await page.wait_for_timeout(50)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        await page.goto(URL)
        await page.wait_for_timeout(1200)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click()
            await page.wait_for_timeout(300)

        # ── Wissen-Tab
        await page.get_by_role('button', name='Wissen').click()
        await page.wait_for_timeout(500)
        await page.screenshot(path=f'{OUT}/k1-list.png')
        await page.get_by_placeholder('Suchen').fill('Kehrwert')
        await page.wait_for_timeout(300)
        print('Suche „Kehrwert“:', await page.locator('main button.block').count(), 'Treffer')
        await page.get_by_placeholder('Suchen').fill('')
        await page.get_by_text('Gleiche Basis multiplizieren').first.click()
        await page.wait_for_timeout(600)
        await page.screenshot(path=f'{OUT}/k2-card-top.png')
        await page.mouse.wheel(0, 900)
        await page.locator('div.overflow-y-auto').last.evaluate('el => el.scrollTo(0, 820)')
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/k3-card-pitfall.png')
        # Folgerung öffnen → F2 → herleiten
        await page.locator('div.overflow-y-auto').last.evaluate('el => el.scrollTo(0, 99999)')
        await page.locator('button[aria-label="Karte schließen"]').click()
        await page.get_by_text('Negativer Exponent').first.click()
        await page.wait_for_timeout(500)
        await page.get_by_role('button', name='✍ Selbst herleiten').click()
        await page.wait_for_timeout(600)
        await page.screenshot(path=f'{OUT}/k4-derive-start.png')
        for i in range(6):
            if await page.get_by_text('Hergeleitet!').count():
                break
            for _ in range(3):
                await key(page, 'Hinweis')
            await page.get_by_role('button', name='In Eingabe übernehmen').click()
            await key(page, 'Prüfen')
            await page.wait_for_timeout(500)
        print('Herleitung F2 abgeschlossen:', await page.get_by_text('Hergeleitet!').count() == 1)
        await page.screenshot(path=f'{OUT}/k5-derive-done.png')
        await page.get_by_role('button', name='Zurück zur Karte').click()
        await page.locator('button[aria-label="Karte schließen"]').click()

        # ── Mini-Lektion: zwei frühere Fehler einspielen, dritten selbst machen
        await page.evaluate("""() => new Promise((res, rej) => {
            const r = indexedDB.open('ingmath-lab');
            r.onsuccess = () => { const db = r.result; const tx = db.transaction('bugEvents', 'readwrite');
              const s = tx.objectStore('bugEvents'); const now = Date.now();
              s.add({ patternId: 'core/product-multiplies-exponents', attemptId: 'seed1', skillIds: [], at: now - 86400000 });
              s.add({ patternId: 'core/product-multiplies-exponents', attemptId: 'seed2', skillIds: [], at: now - 3600000 });
              tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error); };
            r.onerror = () => rej(r.error); })""")
        await page.get_by_role('button', name='Training').click()
        await page.get_by_text('Gleiche Basis multiplizieren').first.click()
        await page.wait_for_timeout(800)
        mode = (await page.locator('header').first.inner_text()).split('\n')[1]
        print('Erste Aufgabe:', mode)
        if mode == 'Lückentext':  # neuer Skill: geführter Einstieg, dann Schmierblatt
            while await page.get_by_role('button', name='Diese Zeile zeigen').count():
                await page.get_by_role('button', name='Diese Zeile zeigen').click()
                await page.wait_for_timeout(150)
            await page.get_by_role('button', name='Weiter', exact=True).click()
            await page.wait_for_timeout(700)
            mode = (await page.locator('header').first.inner_text()).split('\n')[1]
            print('Zweite Aufgabe:', mode)
            while mode == 'Gesetzeskarte':  # Phase 6: eingestreute Gesetzeskarte beantworten
                if await page.get_by_role('button', name='Wahr', exact=True).count():
                    await page.get_by_role('button', name='Wahr', exact=True).click()
                elif await page.locator('math-field').count():
                    for _ in range(2):
                        await page.evaluate("document.querySelector('math-field').value='1'")
                        await key(page, 'Prüfen')
                        await page.wait_for_timeout(300)
                else:
                    await page.locator('button.rounded-xl.border').first.click()
                    for k in range(1, 6):
                        bb = page.locator('button.rounded-xl.border').nth(k)
                        if await bb.count() and await bb.is_enabled():
                            await bb.click()
                await page.wait_for_timeout(300)
                await page.get_by_role('button', name='Weiter', exact=True).click()
                await page.wait_for_timeout(700)
                mode = (await page.locator('header').first.inner_text()).split('\n')[1]
                print('Danach:', mode)
        # Hinweis Stufe 1 mit Eselsbrücke
        await key(page, 'Hinweis')
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/k6-hint-mnemonic.png')
        # falscher Schritt: Exponenten multiplizieren
        await key(page, 'Vorzeile übernehmen')
        start = await page.locator('math-field').evaluate('el => el.value')
        m = re.findall(r'([a-z])\^\{?(\d+)\}?', start)
        wrong = f"{m[0][0]}^{{{int(m[0][1]) * int(m[1][1])}}}" if len(m) >= 2 else start
        print('Start', start, '→ falsch', wrong)
        await page.locator('math-field').evaluate(f'el => {{ el.value = {wrong!r}; }}')
        await key(page, 'Prüfen')
        await page.wait_for_timeout(600)
        await page.screenshot(path=f'{OUT}/k7-bug.png')
        await page.get_by_role('button', name='Lösung zeigen').click()
        await page.get_by_role('button', name='Weiter').click()
        await page.wait_for_timeout(800)
        print('Mini-Lektion erschienen:', await page.get_by_text('Mini-Lektion').count() > 0)
        await page.screenshot(path=f'{OUT}/k8-lesson.png')
        await page.get_by_role('button', name='Kontrastaufgaben einfügen').click()
        await page.wait_for_timeout(600)
        dots = await page.locator('header span.rounded-full').count()
        print('Punkte in der Sitzung nach Einfügen:', dots)
        await page.screenshot(path=f'{OUT}/k9-after-lesson.png')
        sw = await page.evaluate('document.documentElement.scrollWidth')
        print('scrollWidth', sw, 'ERRORS', errors)
        await b.close()


asyncio.run(main())
