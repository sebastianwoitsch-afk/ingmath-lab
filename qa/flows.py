"""End-to-End-Durchlauf aller Modi im Smartphone-Viewport."""
import asyncio
from playwright.async_api import async_playwright

URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'
OUT = '/home/claude/qa'


async def key(page, label):
    await page.locator(f'button[aria-label="{label}"]').last.dispatch_event('pointerdown')
    await page.wait_for_timeout(60)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        page.on('console', lambda m: errors.append(f'{m.type}: {m.text[:200]}') if m.type == 'error' and 'relative paths' not in m.text and 'at ' not in m.text[:8] else None)
        await page.goto(URL)
        await page.wait_for_timeout(1200)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click()
            await page.wait_for_timeout(300)

        # ── Schmierblatt über einen Skill mit Variablen (Gleiche Basis multiplizieren)
        await page.get_by_text('Gleiche Basis multiplizieren').first.click()
        await page.wait_for_timeout(800)
        start = await page.locator('li').first.inner_text()
        print('START', start.replace('\n', ' '))
        mode = await page.locator('header').first.inner_text()
        print('MODE', mode.replace('\n', ' | '))
        await page.screenshot(path=f'{OUT}/10-session-start.png')
        print('HINT COUNT', await page.locator('button[aria-label="Hinweis"]').count(), await page.evaluate("document.querySelectorAll('button[aria-label=Hinweis]').length"))

        # falscher Schritt: Startzeile klonen, Faktor 7 anhängen
        await key(page, 'Vorzeile übernehmen')
        await key(page, '7')
        await key(page, 'Prüfen')
        await page.wait_for_timeout(700)
        await page.screenshot(path=f'{OUT}/13-wrong-step.png')
        ce = page.get_by_text('Mit Zahlen testen')
        if await ce.count():
            await ce.last.click()
            await page.wait_for_timeout(300)
            await page.screenshot(path=f'{OUT}/14-counterexample.png')
        # Hinweis-Leiter
        for _ in range(3):
            await key(page, 'Hinweis')
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/11-hints.png')
        btn = page.get_by_role('button', name='In Eingabe übernehmen')
        if await btn.count():
            await btn.click()
            await key(page, 'Prüfen')
            await page.wait_for_timeout(700)
        await page.screenshot(path=f'{OUT}/12-after-step.png')
        await page.locator('button[aria-label="Sitzung beenden"]').click()
        await page.wait_for_timeout(250)
        if await page.get_by_role('button', name='Beenden', exact=True).count():
            await page.get_by_role('button', name='Beenden', exact=True).click()

        # ── Bug-Hunt
        await page.get_by_text('Bug-Hunt', exact=True).first.click()
        await page.get_by_text('Bug-Hunt', exact=True).first.click()
        await page.wait_for_timeout(800)
        await page.screenshot(path=f'{OUT}/20-bughunt.png')
        lines = page.locator('ol li button')
        n = await lines.count()
        print('BUGHUNT lines', n)
        for i in range(1, n):
            await lines.nth(i).click()
            await page.get_by_role('button', name='Diese Zeile ist falsch').click()
            await page.wait_for_timeout(200)
            if await page.get_by_text('Gefunden!').count():
                print('BUGHUNT found at', i)
                break
        await page.screenshot(path=f'{OUT}/21-bughunt-found.png')
        await page.locator('button[aria-label="Sitzung beenden"]').click()
        await page.wait_for_timeout(250)
        if await page.get_by_role('button', name='Beenden', exact=True).count():
            await page.get_by_role('button', name='Beenden', exact=True).click()

        # ── Blitz
        await page.get_by_text('Blitz-Diagnose', exact=True).first.click()
        await page.get_by_text('Blitz-Diagnose', exact=True).first.click()
        await page.wait_for_timeout(800)
        await page.screenshot(path=f'{OUT}/30-blitz.png')
        opts = page.locator('div.grid button')
        if await opts.count():
            await opts.first.click()
            await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/31-blitz-answer.png')
        await page.get_by_role('button', name='Weiter', exact=True).click()
        await page.wait_for_timeout(400)
        await page.locator('button[aria-label="Sitzung beenden"]').click()
        await page.wait_for_timeout(250)
        if await page.get_by_role('button', name='Beenden', exact=True).count():
            await page.get_by_role('button', name='Beenden', exact=True).click()

        # ── Zielform-Challenge
        await page.get_by_text('Zielform-Challenge', exact=True).first.click()
        await page.get_by_text('Zielform-Challenge', exact=True).first.click()
        await page.wait_for_timeout(800)
        await page.screenshot(path=f'{OUT}/40-challenge.png')
        await page.locator('button[aria-label="Sitzung beenden"]').click()
        await page.wait_for_timeout(250)
        if await page.get_by_role('button', name='Beenden', exact=True).count():
            await page.get_by_role('button', name='Beenden', exact=True).click()

        # ── Labs
        await page.get_by_role('button', name='Labs').click()
        await page.wait_for_timeout(300)
        await page.get_by_text('Wurzel-Quadrat').first.click()
        await page.wait_for_timeout(500)
        await page.locator('input[type=range]').first.fill('6')
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/50-lab-root.png')
        await page.locator('button[aria-label="Zurück"]').click()
        await page.get_by_text('Faktor-Kette').first.click()
        await page.wait_for_timeout(400)
        await page.locator('input[type=range]').first.fill('1')
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/51-lab-chain.png')
        await page.locator('button[aria-label="Zurück"]').click()

        # ── Dashboard
        await page.get_by_role('button', name='Dashboard').click()
        await page.wait_for_timeout(400)
        await page.screenshot(path=f'{OUT}/60-dashboard.png', full_page=True)
        await page.get_by_role('button', name='Mehr').click()
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/70-settings.png')
        await page.get_by_role('button', name='Hell').click()
        await page.get_by_role('button', name='Training').click()
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/71-light.png')

        sw = await page.evaluate('document.documentElement.scrollWidth')
        print('scrollWidth', sw)
        print('ERRORS', errors)
        await b.close()


asyncio.run(main())
