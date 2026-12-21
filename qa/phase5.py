"""Phase 5: Lückentext, Modul 2 (Schmierblatt, Labs, Wissen), Einstufungstest – 360 px."""
import asyncio
from playwright.async_api import async_playwright

URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'
OUT = '/home/claude/qa'


async def key(page, label):
    await page.locator(f'button[aria-label="{label}"]').last.dispatch_event('pointerdown')
    await page.wait_for_timeout(60)


async def width(page, tag):
    w = await page.evaluate('document.documentElement.scrollWidth')
    print(f'WIDTH {tag}', w)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        page.on('console', lambda m: errors.append(f'{m.type}: {m.text[:600]} ARGS {len(m.args)} @ {page.url[-20:]}') if m.type == 'error' and 'relative paths' not in m.text else None)
        await page.goto(URL)
        await page.wait_for_timeout(1200)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click()
            await page.wait_for_timeout(300)
        page.on('console', lambda m: print('CONSOLE', m.type, m.text[:300]) if m.type in ('error','warning') else None)
        print('PLACEMENT CARD', await page.get_by_text('Einstufungstest machen').count())
        await page.screenshot(path=f'{OUT}/p5-01-home.png', full_page=True)
        await width(page, 'home')

        # ── Lückentext
        tile = page.get_by_text('Lückentext', exact=True).first
        await tile.click()
        await tile.click()
        await page.wait_for_timeout(900)
        print('HEADER', (await page.locator('header').first.inner_text()).replace('\n', ' | '))
        await page.screenshot(path=f'{OUT}/p5-10-gapfill.png')
        # Vorzeile abschreiben → Hinweis „noch die Zeile darüber“
        await key(page, 'Vorzeile übernehmen')
        await key(page, 'Prüfen')
        await page.wait_for_timeout(500)
        print('COPY NOTE', await page.get_by_text('noch die Zeile darüber').count() + await page.get_by_text('unverändert').count())
        # Falscher Wert
        await page.evaluate("document.querySelector('math-field').value = '1'")
        await key(page, 'Prüfen')
        await page.wait_for_timeout(600)
        await page.screenshot(path=f'{OUT}/p5-11-gapfill-wrong.png')
        # alle Lücken zeigen
        for _ in range(6):
            btn = page.get_by_role('button', name='Diese Zeile zeigen')
            if not await btn.count():
                break
            await btn.click()
            await page.wait_for_timeout(200)
        await page.screenshot(path=f'{OUT}/p5-12-gapfill-done.png')
        print('DONE TEXT', await page.get_by_text('Zeile gezeigt').count() + await page.get_by_text('Zeilen gezeigt').count())
        await width(page, 'gapfill')
        await page.locator('button[aria-label="Sitzung beenden"]').click()
        await page.wait_for_timeout(250)
        if await page.get_by_role('button', name='Beenden', exact=True).count():
            await page.get_by_role('button', name='Beenden', exact=True).click()
        await page.wait_for_timeout(300)

        # ── Modul 2: Ausmultiplizieren üben
        await page.get_by_text('Binomische Formeln', exact=True).first.click()
        await page.wait_for_timeout(900)
        print('M2 HEADER', (await page.locator('header').first.inner_text()).replace('\n', ' | '))
        await page.screenshot(path=f'{OUT}/p5-20-m2-session.png')
        for _ in range(3):
            await key(page, 'Hinweis')
        await page.wait_for_timeout(300)
        btn = page.get_by_role('button', name='In Eingabe übernehmen')
        if await btn.count():
            await btn.click()
            await key(page, 'Prüfen')
            await page.wait_for_timeout(700)
        await page.screenshot(path=f'{OUT}/p5-21-m2-hint-step.png')
        await width(page, 'm2')
        await page.locator('button[aria-label="Sitzung beenden"]').click()
        await page.wait_for_timeout(250)
        if await page.get_by_role('button', name='Beenden', exact=True).count():
            await page.get_by_role('button', name='Beenden', exact=True).click()
        await page.wait_for_timeout(300)

        # ── Labs
        await page.get_by_role('button', name='Labs', exact=True).click()
        await page.wait_for_timeout(300)
        await page.get_by_text('Flächenmodell').first.click()
        await page.wait_for_timeout(600)
        await page.get_by_role('button', name='Formel selbst eingeben').click()
        await page.wait_for_timeout(400)
        await page.evaluate("document.querySelector('math-field').value='x^2+7x+12'")
        await key(page, 'Zeigen')
        await page.wait_for_timeout(500)
        await page.screenshot(path=f'{OUT}/p5-30-area.png', full_page=True)
        print('AREA TEXT', await page.locator('svg text').all_text_contents())
        await width(page, 'area')
        await page.get_by_role('button', name='Zurück').first.click()
        await page.wait_for_timeout(300)
        await page.get_by_text('Bruchgitter').first.click()
        await page.wait_for_timeout(600)
        await page.screenshot(path=f'{OUT}/p5-31-grid.png', full_page=True)
        await width(page, 'grid')
        await page.get_by_role('button', name='Zurück').first.click()
        await page.wait_for_timeout(300)

        # ── Wissen
        await page.get_by_role('button', name='Wissen', exact=True).click()
        await page.wait_for_timeout(300)
        await page.fill('input[aria-label="Wissenskarten durchsuchen"]', 'binomisch')
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/p5-40-search.png')
        await page.get_by_text('1. binomische Formel').first.click()
        await page.wait_for_timeout(600)
        await page.screenshot(path=f'{OUT}/p5-41-bi1.png', full_page=True)
        await width(page, 'bi1')
        await page.locator('button[aria-label="Karte schließen"]').click()
        await page.wait_for_timeout(300)

        # ── Einstufungstest
        await page.get_by_role('button', name='Training', exact=True).click()
        await page.wait_for_timeout(300)
        await page.get_by_text('Einstufungstest machen').click()
        await page.get_by_role('button', name='Einstufung starten').click()
        await page.wait_for_timeout(800)
        await page.screenshot(path=f'{OUT}/p5-50-placement.png')
        print('HINT BUTTON ENABLED?', await page.locator('button[aria-label="Hinweis"]').count())
        n = 0
        while await page.get_by_role('button', name='Kann ich (noch) nicht →').count() and n < 15:
            await page.get_by_role('button', name='Kann ich (noch) nicht →').click()
            await page.wait_for_timeout(250)
            n += 1
        print('PLACEMENT QUESTIONS', n)
        await page.screenshot(path=f'{OUT}/p5-51-placement-result.png', full_page=True)
        await page.get_by_role('button', name='Übernehmen').click()
        await page.wait_for_timeout(800)
        print('PLACEMENT CARD AFTER', await page.get_by_text('Einstufungstest machen').count())
        await page.get_by_role('button', name='Mehr', exact=True).click()
        await page.wait_for_timeout(300)
        print('SETTINGS', await page.get_by_text('Zuletzt eingestuft').count())
        await page.screenshot(path=f'{OUT}/p5-60-settings.png', full_page=True)

        print('ERRORS', errors)
        await b.close()

asyncio.run(main())
