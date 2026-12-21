"""Eigene Aufgabe lösen – 360 px."""
import asyncio
from playwright.async_api import async_playwright

URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'
OUT = '/home/claude/qa'


async def set_field(page, latex, idx=0):
    await page.evaluate("([v,i]) => { const f=document.querySelectorAll('math-field')[i]; f.value=v; f.dispatchEvent(new Event('input',{bubbles:true})) }", [latex, idx])
    await page.wait_for_timeout(150)


async def width(page):
    return await page.evaluate('document.documentElement.scrollWidth')


async def solve(page):
    await page.get_by_role('button', name='Lösung anzeigen').click()
    await page.wait_for_selector('[data-testid=solution]', timeout=5000)
    await page.wait_for_timeout(300)
    return await page.locator('[data-testid=solution]').inner_text()


async def main():
    errors = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        await page.goto(URL)
        await page.wait_for_timeout(1500)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click()
            await page.wait_for_timeout(300)
        await page.get_by_role('button', name='Eigene Aufgabe lösen').click()
        await page.wait_for_timeout(600)
        await page.screenshot(path=f'{OUT}/solver-empty.png')
        assert await width(page) == 360, await width(page)

        # Beispiel antippen: quadratische Gleichung
        await page.locator('button:has(.ML__latex), button:has(math-span), button').filter(has_text='Gleichungssystem').count()
        await set_field(page, 'x^2-5x+6=0')
        t = await solve(page)
        print('QUAD:', t.replace('\n', ' | ')[:300])
        assert 'Weg 2' in t and 'Weg 1: Faktorisieren' in t
        await page.screenshot(path=f'{OUT}/solver-quad.png', full_page=False)
        tabs = page.get_by_role('tab', name='Weg 2', exact=False)
        await tabs.first.click()
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/solver-quad-way2.png')
        assert await width(page) == 360

        # Gesetzes-Chip öffnet Wissenskarte
        await page.get_by_role('button', name='Eingabe bearbeiten').click()
        await page.wait_for_timeout(200)
        await set_field(page, '\\sqrt{x+3}=x-3')
        t = await solve(page)
        print('ROOT:', t.replace('\n', ' | ')[:400])
        assert 'Probe' in t
        await page.screenshot(path=f'{OUT}/solver-root.png')

        # Formel umstellen mit Variablenwahl
        await set_field(page, 'U=R\\cdot I')
        await page.wait_for_timeout(200)
        await page.get_by_role('button', name='R', exact=True).first.click()
        t = await solve(page)
        print('FORMULA:', t.replace('\n', ' | ')[:200])

        # Term: Ziel wechseln
        await set_field(page, 'x^2+5x+6')
        await page.get_by_role('button', name='Faktorisieren', exact=True).click()
        t = await solve(page)
        print('FACTOR:', t.replace('\n', ' | ')[:200])

        # Zahlensystem
        await set_field(page, '2F_{16}')
        await page.get_by_role('button', name='Dual (2)', exact=True).click()
        t = await solve(page)
        print('HEX:', t.replace('\n', ' | ')[:200])
        await page.screenshot(path=f'{OUT}/solver-hex.png')

        # Dezimal
        await set_field(page, '3,5+1,25')
        t = await solve(page)
        print('DEC:', t.replace('\n', ' | ')[:200])

        # System
        await page.get_by_role('tab', name='Gleichungssystem').click()
        await page.wait_for_timeout(300)
        await set_field(page, '2x+y=7', 0)
        await set_field(page, 'x-y=2', 1)
        t = await solve(page)
        print('SYS:', t.replace('\n', ' | ')[:300])
        await page.screenshot(path=f'{OUT}/solver-system.png')

        # Wissenskarte über Chip
        chip = page.locator('[data-testid=solution] li button').first
        if await chip.count():
            await chip.click()
            await page.wait_for_timeout(500)
            await page.screenshot(path=f'{OUT}/solver-law.png')
            await page.go_back()
            await page.wait_for_timeout(400)
        # Zurück-Geste schließt den Löser
        await page.go_back()
        await page.wait_for_timeout(500)
        home = await page.get_by_role('button', name='Eigene Aufgabe lösen').count()
        print('BACK TO HOME:', home > 0)
        assert await width(page) == 360
        await b.close()
    print('ERRORS:', errors)

asyncio.run(main())
