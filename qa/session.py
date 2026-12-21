"""Komplette adaptive Sitzung mit 4× CPU-Drosselung (≈ Mittelklasse-Handy) durchspielen."""
import asyncio, time
from playwright.async_api import async_playwright

URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'
OUT = '/home/claude/qa'


async def key(page, label):
    await page.locator(f'button[aria-label="{label}"]').last.dispatch_event('pointerdown')
    await page.wait_for_timeout(40)


async def solve_scratchpad(page):
    for _ in range(12):
        if await page.get_by_text('Geschafft').count():
            return True
        for _ in range(3):
            await key(page, 'Hinweis')
        btn = page.get_by_role('button', name='In Eingabe übernehmen')
        if not await btn.count():
            return False
        await btn.click()
        t = time.time()
        await key(page, 'Prüfen')
        await page.wait_for_function("() => !document.querySelector('button[aria-label=\"Prüfen\"]') || !document.querySelector('button[aria-label=\"Prüfen\"]').innerText.includes('…')")
        await page.wait_for_timeout(150)
        print(f'   Schritt geprüft in {1000*(time.time()-t):.0f} ms')
    return False


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 800}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        cdp = await ctx.new_cdp_session(page)
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        t0 = time.time()
        await page.goto(URL)
        await page.get_by_text('Sitzung starten').wait_for()
        print(f'Start bis bedienbar (4× gedrosselt): {1000*(time.time()-t0):.0f} ms')
        await page.get_by_text('Sitzung starten').click()
        for i in range(8):
            await page.wait_for_timeout(500)
            if await page.get_by_text('Sitzung geschafft').count():
                break
            mode = (await page.locator('header').first.inner_text()).split('\n')[1]
            print(f'Aufgabe {i+1}: {mode}')
            await page.screenshot(path=f'{OUT}/s{i+1}.png')
            if mode in ('Schmierblatt', 'Zielform-Challenge'):
                ok = await solve_scratchpad(page)
                if not ok:
                    await page.get_by_role('button', name='Lösung zeigen').click()
            elif mode == 'Bug-Hunt':
                lines = page.locator('ol li button')
                for j in range(1, await lines.count()):
                    await lines.nth(j).click()
                    await page.get_by_role('button', name='Diese Zeile ist falsch').click()
                    await page.wait_for_timeout(150)
                    if await page.get_by_text('Gefunden!').count():
                        break
                await page.get_by_role('button', name='Richtige Zeile zeigen').click()
            elif mode == 'Blitz-Diagnose':
                await page.locator('div.grid button').first.click()
            await page.get_by_role('button', name='Weiter', exact=True).click()
        await page.screenshot(path=f'{OUT}/s-done.png')
        print('Sitzung abgeschlossen:', await page.get_by_text('Sitzung geschafft').count() == 1)
        await page.get_by_role('button', name='Zurück').click()
        await page.get_by_role('button', name='Dashboard').click()
        await page.wait_for_timeout(300)
        print('Dashboard:', (await page.locator('main').inner_text())[:160].replace('\n', ' | '))
        await page.screenshot(path=f'{OUT}/s-dashboard.png', full_page=True)
        # Persistenz: neu laden
        await page.reload()
        await page.get_by_role('button', name='Dashboard').click()
        await page.wait_for_timeout(500)
        print('nach Reload:', (await page.locator('main').inner_text())[:60].replace('\n', ' | '))
        print('ERRORS', errors)
        await b.close()


asyncio.run(main())
