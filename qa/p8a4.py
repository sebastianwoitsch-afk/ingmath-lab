"""2.0.0-p8a.4: Rechenvorteile, Probe, Es geht kürzer, fx-87DE X, Abkürzungskarten – 360 px."""
import asyncio
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/phase8a.py').read()
exec(_src[:_src.index('async def main')])


async def solve_until_set(page):
    """Mit Hinweisen lösen, aber vor der L-Zeile stoppen (für die Probe)."""
    for _ in range(8):
        hint = await page.locator('text=Zum Schluss die Lösungsmenge').count()
        if hint or await page.get_by_role('button', name='Weiter', exact=True).count():
            return True
        for _ in range(3):
            await key(page, 'Hinweis')
            await page.wait_for_timeout(120)
        btn = page.get_by_role('button', name='In Eingabe übernehmen')
        if not await btn.count():
            return False
        await btn.click()
        await key(page, 'Prüfen')
        await page.wait_for_timeout(500)
    return False


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        page.on('console', lambda m: errors.append(f'{m.type}: {m.text[:300]}') if m.type == 'error' and 'relative paths' not in m.text and not m.text.startswith('[    at') else None)
        await page.goto(URL)
        await page.wait_for_timeout(1300)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click()
            await page.wait_for_timeout(400)

        sp = lambda pg: pg.get_by_text('Schmierblatt', exact=True).count()

        import os
        ONLY = os.environ.get('ONLY')
        # 1 Rechenvorteile im Schmierblatt + Rechner-Sheet
        ok = await find_item(page, 'Rechenvorteile', sp, tries=8) if not ONLY else False
        print('Rechenvorteile Schmierblatt', ok, 'W', await width(page))
        if ok:
            await page.screenshot(path=f'{OUT}/p84-10-mental-task.png')
            print('  gelöst', await solve_by_hints(page))
            sheet = page.locator('[data-testid="calculator-sheet"] summary')
            print('  Rechner-Sheet', await sheet.count())
            if await sheet.count():
                await sheet.click()
                await page.wait_for_timeout(300)
                await page.locator('[data-testid="calculator-sheet"]').scroll_into_view_if_needed()
            await page.screenshot(path=f'{OUT}/p84-11-mental-calc.png')
            await end_session(page)

        # 1b Rechenvorteile im Blitz
        blitz = lambda pg: pg.locator('button.min-h-14').count()
        ok = await find_item(page, 'Rechenvorteile', blitz, tries=10) if not ONLY else False
        print('Rechenvorteile Blitz', ok)
        if ok:
            await page.screenshot(path=f'{OUT}/p84-12-mental-blitz.png')
            opts = page.locator('button.min-h-14')
            await opts.first.click()
            await page.wait_for_timeout(400)
            await page.screenshot(path=f'{OUT}/p84-13-mental-blitz-answer.png')
            await end_session(page)

        # 2 Probe bei Wurzelgleichungen
        ok = await find_item(page, 'Wurzelgleichungen', sp, tries=8) if ONLY in (None, 'probe') else False
        print('Wurzelgleichung', ok)
        if ok:
            await page.get_by_test_id('probe-button').click()
            await page.wait_for_timeout(300)
            await page.screenshot(path=f'{OUT}/p84-20-probe-start.png')
            print('  bis L', await solve_until_set(page))
            await page.get_by_test_id('probe-button').click()
            await page.wait_for_timeout(300)
            panel = page.get_by_test_id('probe-panel')
            print('  Probe-Panel', await panel.count(), (await panel.inner_text())[:200].replace('\n', ' ') if await panel.count() else '')
            if await panel.count():
                await panel.scroll_into_view_if_needed()
            await page.screenshot(path=f'{OUT}/p84-21-probe.png')
            print('  gelöst', await solve_by_hints(page))
            await page.screenshot(path=f'{OUT}/p84-22-probe-done.png')
            await end_session(page)

        # 3 Es geht kürzer: pq-Formel von Hand getippt, danach Vieta-Karte
        import re
        found = False
        for attempt in range(8):
            ok = await find_item(page, 'pq- und abc-Formel', sp, tries=4)
            if not ok:
                break
            lat = await page.evaluate("[...document.querySelectorAll('[data-latex]')].map(e=>e.dataset.latex)")
            m = None
            for l in lat:
                m = re.fullmatch(r'x\^\{?2\}?([+-]\d*)x([+-]\d+)=0', l.replace(' ', ''))
                if m:
                    break
            if not m:
                await end_session(page)
                continue
            g = m.group(1)
            pc = int(g + '1') if g in ('+', '-') else int(g)
            qc = int(m.group(2))
            disc = (pc / 2) ** 2 - qc
            if disc <= 0:
                await end_session(page)
                continue
            r1, r2 = -pc / 2 - disc ** 0.5, -pc / 2 + disc ** 0.5
            if r1 != int(r1) or r2 != int(r2):
                await end_session(page)
                continue
            h = f'-\\frac{{{pc}}}{{2}}'
            root = f'\\sqrt{{\\left(\\frac{{{pc}}}{{2}}\\right)^2-({qc})}}'
            lines = [
                f'x={h}+{root}\\lor x={h}-{root}',
                f'x={h}+\\sqrt{{{disc:g}}}\\lor x={h}-\\sqrt{{{disc:g}}}',
                f'x={h}+{disc ** 0.5:g}\\lor x={h}-{disc ** 0.5:g}',
                f'x={int(r1)}\\lor x={int(r2)}',
                f'L=\\left\\{{{int(r1)};{int(r2)}\\right\\}}',
            ]
            for l in lines:
                await set_field(page, l)
                await key(page, 'Prüfen')
                await page.wait_for_timeout(500)
            card = page.get_by_test_id('shortcut-card')
            print('  pq getippt, Weiter:', await page.get_by_role('button', name='Weiter', exact=True).count(), 'Karte:', await card.count())
            if await card.count():
                await card.locator('summary').click()
                await page.wait_for_timeout(300)
                await card.scroll_into_view_if_needed()
                await page.screenshot(path=f'{OUT}/p84-30-shortcut.png')
                print('Es geht kürzer:', (await card.inner_text())[:200].replace('\n', ' '))
                found = True
            else:
                await page.screenshot(path=f'{OUT}/p84-31-pq-typed.png')
            await end_session(page)
            if found or await page.get_by_role('button', name='Weiter', exact=True).count():
                break
        print('Shortcut-Karte gefunden', found)

        # 4 Wissen: Abkürzungen, A1, TB3
        await tab(page, 'Wissen')
        await page.get_by_role('button', name='⚡ Abkürzungen').click()
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/p84-40-filter.png')
        n = await page.locator('button:has-text("Zuhaltemethode")').count()
        print('Filter Abkürzungen: Zuhaltemethode', n)
        await page.locator('button:has-text("Zuhaltemethode")').first.click()
        await page.wait_for_timeout(600)
        await page.screenshot(path=f'{OUT}/p84-41-a1.png')
        await page.mouse.wheel(0, 500)
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/p84-42-a1-ways.png')
        print('A1 Breite', await width(page))
        await page.evaluate('history.back()')
        await page.wait_for_timeout(500)
        await page.get_by_role('button', name='Alle', exact=True).click()
        await page.fill('input[type="search"]', 'TB3')
        await page.wait_for_timeout(300)
        await page.locator('button:has-text("Quersumme")').first.click()
        await page.wait_for_timeout(600)
        await page.screenshot(path=f'{OUT}/p84-43-tb3.png')
        await page.evaluate('history.back()')
        await page.wait_for_timeout(500)

        # 5 Einstellungen und Dashboard
        await tab(page, 'Einstellungen') if await page.get_by_role('button', name='Einstellungen', exact=True).count() else None
        await page.screenshot(path=f'{OUT}/p84-50-settings.png', full_page=True)
        if await page.get_by_role('button', name='Fortschritt', exact=True).count():
            await tab(page, 'Fortschritt')
            await page.wait_for_timeout(600)
            print('Probe-Quote', await page.get_by_test_id('probe-quota').count())
            await page.screenshot(path=f'{OUT}/p84-60-dashboard.png')

        print('Fehler:', errors[:6])
        await b.close()


asyncio.run(main())
